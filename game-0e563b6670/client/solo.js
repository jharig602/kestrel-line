/**
 * A socket to a server that lives in this browser. See server/local.js.
 *
 * The page owns the saves, because a worker has no localStorage: it hands them all over at
 * the start and writes down whatever comes back.
 */

import { inviteURL, parseInvite, signInvite, verifyInvite } from './invite.js';
import { startingCases } from './careers.js';
import { SAVE } from './backup.js';
import { answerTo, call, callerName } from './peers.js';
import { makeDoor } from './door.js';
import * as guess from './guess.js';
import { restSays } from '../shared/number.js';
import { BUILD } from './version.js';
import { longRaids } from '../shared/world/maps/longRaids.js';
const VERSION=BUILD+(longRaids?'-long':'');
import { theirs } from '../shared/data/saveFiles.js';

export const isSolo = () => 'solo' in document.documentElement.dataset;

let server = null, current = null, profileWriteFailed = false, failed = '', full = false, tell = () => {}, held = false;
/** Friends who are in our game: the number they rang, and a line to each. Or the friend whose game we are in. Never both. */
let hosting = null, away = null, nextGuest = 1;

/** Write one of our own files down. The page owns the saves, wherever the server is. */
function keep(file, text) {
  const log = file.startsWith('raids/');
  if (log && full) return;
  const profile = /^profiles\/[a-f0-9]+\.json$/.test(file);
  const put = () => {
    localStorage.setItem(SAVE + file, text);
    if (profile) profileWriteFailed=false;
    failed = '';
  };
  // Out of room: the spare copies of the raid log go before anybody's kit does.
  try { put(); } catch {
    for (const k of Object.keys(localStorage)) if (k.startsWith(`${SAVE}raids/`) && k.endsWith('.last')) localStorage.removeItem(k);
    try { put(); } catch {
      // A page of old raids found no room. The list they came from is about to be shortened: leave that as it is, or they are gone.
      if (profile) profileWriteFailed=true;
      full ||= /\.\d+\.json$/.test(file);
      if (!failed && !/^raids\/.*\.last$/.test(file)) tell(failed = 'cannot save');
    }
  }
}

function start(onStatus) {
  tell = onStatus;
  const saves = Object.keys(localStorage).filter((k) => k.startsWith(SAVE)).map((k) => [k.slice(SAVE.length), localStorage.getItem(k)]);
  const url=new URL('../server/local.js',import.meta.url);
  if(longRaids)url.searchParams.set('scale','long');
  const worker = new Worker(url, { type: 'module' });
  worker.onmessage = ({ data }) => {
    if (typeof data === 'string') current?.onmessage?.({ data });
    else if (data.to) { const g = hosting?.lines.get(data.to); g?.say(data.file ? `f${JSON.stringify([data.file, data.text])}` : `w${data.text}`); }
    else if (data.file) keep(data.file, data.text);
    else if (data.admitted) { const g = hosting?.lines.get(data.admitted); if (data.err) { hosting?.asking.trouble?.(`They could not join: ${data.err}`); refuse(g, data.err); } else { g?.say('c{"k":"in"}'); if (g) g.most = 64 * 1024; } }
    else if (data.left) { const g = hosting?.lines.get(data.left); if (g) { if (data.reason === 'out') g.forget(); g.say('c{"k":"bye"}'); g.hangUp(); } }
    else if ('closed' in data) { const s = current; current = null; s?.onclose?.({ reason: data.closed }); }
  };
  worker.onerror = () => onStatus('failed to start');
  worker.postMessage({ saves });
  return worker;
}

/** The game stops here and writes nothing more, so that the saves can be changed under it. The page has to be loaded again after. */
export function stopServer() {
  lobby=null;
  if (server) { server.onmessage = null; server.terminate(); } current = null;
  if (away) { const l = away.line; away = null; l?.cut(); }
  if (hosting) { hosting.door.close(); for (const l of hosting.lines.values()) l.cut(); hosting.at?.stop(); hosting = null; }
}

// --- friends in our game ----------------------------------------------------------------------

/** Both have to be running the very same game, or one would be told things it has no idea of. */
const refuse = (l, why) => { if (l) { l.say(`c${JSON.stringify({ k: 'no', why })}`); l.hangUp(); } };
const parsed = (t) => { try { return JSON.parse(t); } catch { return null; } };

/** Be there for whoever types in this code, or stop when it is null. `onState` hears waiting, live, taken or failed. */
export async function hostSquad(code, onState, asking = {}) {
  if (hosting?.code === code || !hosting && !code) return;
  if (hosting) { const h = hosting; hosting = null; h.door.close(); h.at?.stop(); for (const [n, l] of h.lines) { l.say('c{"k":"over"}'); server?.postMessage({ gone: n }); l.hangUp(); } }
  if (!code) return;
  const me = hosting = { proofs:new Map(asking.proofs || []), asking, code, at: null, lines: new Map(), door: makeDoor({ ...asking, open: true }) }; onState('waiting');
  const onLine = (l, from) => {
    if (hosting !== me) { l.cut(); return; }
    l.forget = () => { me.proofs.delete(from); me.door.forget(from); };
    const n = nextGuest++; let knocked = false, came = false, turned = false; me.lines.set(n, l); l.most = 7e6;
    l.onBehind = (on) => server?.postMessage({ behind: n, on });
    l.ended = () => { me.lines.delete(n); server?.postMessage({ gone: n }); if (!came && !turned && hosting === me) asking.trouble?.('They connected, but were gone before they could join. Ask what their screen says'); };
    l.hear = async (t) => {
      if (t[0] === 'w') { if (came) server.postMessage({ from: n, text: t.slice(1) }); return; }
      const m = t[0] === 'c' ? parsed(t.slice(1)) : null; if (!m) return;
      if (m.k === 'knock') { if (m.v !== VERSION) { turned = true; asking.trouble?.('They have a different version of the game. Both of you: load the page again, then try once more'); refuse(l, 'You two have different versions of the game. Both load the page again'); } else {
        let signature;
        if (m.nonce) {
          try { signature=await signInvite(asking.identity,m.nonce,l.hostFingerprint); }
          catch { turned=true; refuse(l,'This invite is no longer available. Ask for a new link.'); return; }
        }
        if (hosting!==me || !l.open) return;
        knocked = true; l.proof = me.proofs.get(from) || made();
        l.say('c'+JSON.stringify({k:'come',proof:l.proof,signature,
          inviteKey:asking.identity?.key, temporary:!!asking.identity?.temporary}));
      } }
      if (m.k === 'hi' && knocked && !came) { came = true; me.proofs.set(from,l.proof); server.postMessage({ guest: n, id: m.id, files: m.files }); }
      if (m.k === 'bye') { l.forget(); server.postMessage({ gone: n }); }
    };
  };
  try { const at = await answerTo(code, { door: me.door, onLine, onFail: (why) => { if (hosting === me) asking.trouble?.(`Could not connect to them (${why}). If you are on the same Wi-Fi, try one of you on mobile data`); }, onState: (s) => { if (hosting === me) onState(s); } }); if (hosting === me) me.at = at; else at.stop(); }
  catch (e) { if (hosting === me) { hosting = null; onState(e.message === 'taken' ? 'taken' : 'failed'); } }
}
export const guestsHere = () => hosting?.lines.size || 0;

// --- us in a friend's game --------------------------------------------------------------------

export const memberInvite=code=>away?.code===code ? away.line?.sharedInvite : null;
export const temporaryInvite=code=>hosting?.code===code && !!hosting.asking.identity?.temporary;
export const isAway = () => (away ? away.code : null);
const WHY = { nobody: 'No squad has that code', service: 'Could not reach the service that introduces you. Try again in a moment', blocked: 'Could not get through to them. If you are on the same Wi-Fi, try one of you on mobile data', refused: 'That squad is full, or you were taken out of it', unanswered: 'They did not answer', stopped: 'Stopped' };
const reply = (l, ks, ms) => new Promise((yes, no) => { const slow = setTimeout(() => no(new Error('No answer from them')), ms); const done = (f, x) => { clearTimeout(slow); l.hear = null; f(x); };
  l.ended = () => done(no, new Error('They hung up'));
  l.hear = (t) => { const m = t[0] === 'c' ? parsed(t.slice(1)) : null; if (m?.k === 'no') done(no, new Error(String(m.why).slice(0, 120))); else if (ks.includes(m?.k)) done(yes, m); }; });
async function ring(code, how) {
  let l; try { l = await call(code, how); } catch (e) { throw Object.assign(new Error(WHY[e.message] || WHY.blocked), { final: e.message === 'refused', nobody: e.message === 'nobody' }); }
  const nonce=how.invite ? made() : undefined;
  l.say(`c${JSON.stringify({ k: 'knock', v: VERSION, nonce })}`); try { const m = await reply(l, ['come'], 10000);
    if (how.invite && !await verifyInvite(how.invite,nonce,l.hostFingerprint,m.signature))
      throw Object.assign(new Error('Could not verify the host. Ask for a fresh invite.'),{final:true});
    if (how.proof && how.proof !== m.proof) throw Object.assign(new Error('The original lobby is gone. Join manually.'),{final:true});
    // Guests can pass on the public invitation even after joining by code.
    // Rebuild on our own origin and never copy a URL supplied by a peer.
    const key=how.invite?.key || m.inviteKey;
    if (typeof key==='string' && key.length===87) {
      const url=inviteURL({code,key});
      if (parseInvite(url)?.code===code) l.sharedInvite={url,temporary:m.temporary===true};
    }
    l.proof = m.proof; } catch (e) { l.cut(); throw e; } return l;
}
/**
 * Take our character to a friend's game. Our own server puts everything away first, and theirs is told a made-up name: the real
 * one is our login, and is changed for it in everything that leaves here and back again in everything that arrives.
 * `me` is where the login is kept. `onRing(check)` once they are being asked, `gone()` true if we no longer want to. Says why not, or null. The connection moves over by itself after.
 */
export async function visit(code, me, { onRing = () => {}, gone = () => false, invite } = {}) {
  if (away || !server) return 'Not now'; if (guestsHere()) return 'You have friends in your own squad. End that one first';
  const s0 = guess.rest(); if (s0) return restSays(s0);
  const as = callerName(); let l; try { l = await ring(code, { as, onRing, gone, invite }); } catch (e) { if (e.nobody) { guess.wrong(); if(invite)return 'This squad is offline. Ask the host to start it, then try again.'; } return e.message; }
  guess.right();
  if (gone() || away || !server) { l.say('c{"k":"bye"}'); l.hangUp(); return 'Stopped'; }
  await hostSquad(null);
  const s = current; await new Promise((done) => { current = { onclose: done }; server.postMessage({ shut: true }); }); server.terminate(); server = null;
  away = { code, me, as, id: made(), proof:l.proof, line: l, misses: 0 }; s?.onclose?.({ reason: 'moved' }); return null;
}
const made = () => [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join('');

/** Back to our own. Whatever they still have of ours is asked for first. */
export async function goHome(why = '') {
  const a = away; if (!a || a.leaving) return; a.leaving = true; lobby=null;
  if (a.line?.open) { const l = a.line; await new Promise((done) => { const slow = setTimeout(done, 3000); a.done = () => { clearTimeout(slow); done(); }; l.say('c{"k":"bye"}'); }); }
  const s = a.socket; away = null; a.line?.cut(); a.home?.(why); s?.onclose?.({ reason: 'moved' });
}
export function onHome(fn) { homeward = fn; }
let homeward = () => {};

function awaySocket(onStatus) {
  const a = away, socket = { send: (text) => a.line?.say(`w${text.replaceAll(a.me(), a.id)}`), close() { a.line?.cut(); } }; tell = onStatus; a.home = homeward; a.socket = null;
  (async () => {
    await null;
    await onlyWindow(onStatus);
    try {
      if (!a.line?.open) a.line = await ring(a.code, { as: a.as, proof:a.proof });
      const l = a.line, real = a.me(), files = [];
      for (const k of Object.keys(localStorage)) { const f = k.slice(SAVE.length); if (k.startsWith(SAVE) && theirs(f, real)) files.push([f.replace(real, a.id), localStorage.getItem(k).replaceAll(real, a.id)]); }
      l.say(`c${JSON.stringify({ k: 'hi', id: a.id, files })}`);
      // What they send back straight away counts as well, so listen for everything from the start.
      await new Promise((yes, no) => {
        const slow = setTimeout(() => no(new Error('No answer from them')), 20000);
        l.ended = () => { clearTimeout(slow); no(new Error('They hung up')); a.done?.(); if (away === a && a.socket === socket && !a.leaving) { a.socket = null; socket.onclose?.({ reason: '' }); } };
        l.hear = (t) => {
          if (away !== a) return;
          if (t[0] === 'w') { socket.onmessage?.({ data: t.slice(1).replaceAll(a.id, real) }); return; }
          if (t[0] === 'f') { mine(a, real, parsed(t.slice(1))); return; }
          const m = parsed(t.slice(1));
          if (m?.k === 'in') { clearTimeout(slow); a.since = null; a.misses=0; a.socket = socket; yes(); }
          if (m?.k === 'no') { clearTimeout(slow); a.misses = 99; no(new Error(String(m.why).slice(0, 120))); }
          if (m?.k === 'bye') { if (a.leaving) a.done?.(); }
          if (m?.k === 'over') goHome(String(m.why || 'The squad has been ended').slice(0, 120));
        };
      });
      socket.onopen();
    } catch (e) {
      if (away !== a || a.leaving) return;
      a.line?.cut(); if (e.final) a.misses = 99;
      a.since ??= performance.now(); a.misses++;
      if (a.misses > 50 || performance.now() - a.since > 60000) { a.socket = socket; goHome(a.misses > 50 ? e.message : 'Lost touch with them. You are back in your own game'); } else socket.onclose?.({ reason: '' });
    }
  })();
  return socket;
}
/** One of our files, back from their game. Only what is ours, and only if it can be read. */
function mine(a, real, got) {
  const [f, text] = Array.isArray(got) ? got : []; if (typeof f !== 'string' || typeof text !== 'string' || !theirs(f, a.id)) return;
  const file = f.replace(a.id, real), t = text.replaceAll(a.id, real), v = parsed(t);
  if (!v || typeof v !== 'object' || file.startsWith('profiles/') && (v.id !== real || !v.inv || !v.stash)) return;
  keep(file, t); if (/^(profiles|raids)\/[a-f0-9]+\.json$/.test(file)) keep(`${file}.last`, t);
}
/** Closing the page with friends in it ends the raid for them too. */
if (typeof window !== 'undefined') {
  window.addEventListener('beforeunload', (e) => { if (guestsHere() && !reloading) e.preventDefault(); });
  window.addEventListener('pagehide', () => { const resume = rememberLobby(); hosting?.at?.stop(); for (const l of hosting?.lines.values() || []) { if (!resume) l.say('c{"k":"over","why":"They closed the game"}'); l.cut(); } away?.line?.cut(); });
}

/**
 * A browser short of room throws away what sites have stored, unless asked not to. Firefox puts the question to
 * the person, so there it waits until they press something about saving.
 */
export function keepSaves(asked = false) {
  if (!navigator.storage?.persist || !asked && /Firefox/.test(navigator.userAgent)) return;
  navigator.storage.persisted().then((yes) => yes || navigator.storage.persist()).catch(() => {});
}

/**
 * One window at a time. Each window would run its own server on its own copy of the save,
 * and the last one to write would quietly undo the other. A second window waits its turn.
 */
const onlyWindow = (onStatus) => new Promise((go) => {
  if (!navigator.locks) { go(); return; }
  // A page being reloaded holds on for a moment, so do not complain at once.
  if (held) { go(); return; }
  const slow = setTimeout(() => onStatus('open in another tab'), 1500);
  navigator.locks.request('kestrel-line', () => { clearTimeout(slow); held = true; go(); return new Promise(() => {}); });
});

export function localSocket(onStatus) {
  if (away) return awaySocket(onStatus);
  const socket = { send: (text) => server.postMessage(text), close() { current = null; } };
  (async () => {
    await null;                    // let the caller attach its handlers, as a real socket would
    if (!server) { await onlyWindow(onStatus); server = start(onStatus); keepSaves(); }
    current = socket;
    server.postMessage({ open: true, cases: startingCases(localStorage, location.search) });
    socket.onopen();
  })();
  return socket;
}

// Save a one-use ticket only on navigating away from a lobby. No profiles or
// inventory in the ticket. Each guest verifies the returning host before hi.
const REJOIN='kestrel.rejoin';
let lobby=null, consent=null, reloading=false;
export function consentRefresh(code) { consent=code; }
let checking=null;
function clearUpdate(){
  if (!checking) return;
  clearTimeout(checking.timeout);
  checking.cover.remove();
  checking=null;
}
function checkUpdate(sq,toast,safe,reply) {
  if (reloading) return;
  const job=sq?.update;
  if (!job) {
    if(checking) toast('Squad update stopped. Check that everyone is in the lobby and can save and reach the same update.','bad',8500);
    clearUpdate();
    return;
  }
  if (job.stage==='reload') {
    if (!checking?.ok || checking.code!==sq.code || checking.n!==job.n || !lobby || !safe()) return;
    reloading=true;
    checking.cover.textContent='Updating squad · Rejoining after reload…';
    // Send guests through first while their host can still deliver the message.
    setTimeout(()=>location.reload(),away?500:1400);
    return;
  }
  if (job.stage!=='check' || checking?.n===job.n) return;
  if (!lobby || !safe() || failed) { reply(job.n,null); return; }
  const cover=document.createElement('dialog');
  cover.className='squad-updating';
  cover.textContent='Squad update · Checking saves…';
  cover.oncancel=e=>e.preventDefault();
  document.body.append(cover);cover.showModal();
  const check=checking={code:sq.code,n:job.n,cover};
  check.timeout=setTimeout(()=>{if(checking===check && !reloading) clearUpdate();},18000);
  (async()=>{
    let build=null;
    try {
      const id=localStorage.getItem(lobby.slot);
      const save=parsed(localStorage.getItem(SAVE+'profiles/'+id+'.json'));
      if (profileWriteFailed || !id || save?.id!==id || !save.inv || !save.stash || !rememberLobby())
        throw Error('Cannot verify save and rejoin ticket');
      sessionStorage.removeItem(REJOIN);
      const page=await fetch(location.href,{cache:'reload',signal:AbortSignal.timeout(6500)});
      if (page.ok) build=(await page.text()).match(/(game-[a-f0-9]{10})\/client\/main\.js/)?.[1] || null;
    } catch {}
    if (checking!==check) return;
    check.ok=!!build && !profileWriteFailed && !failed && safe() && lobby?.code===check.code;
    cover.textContent='Squad update · Waiting for other players…';
    reply(check.n,check.ok ? build : null);
  })();
}
export function trackLobby(sq,slot,toast,safe,reply) {
  const was=lobby;
  lobby=sq && !sq.going && !sq.members.some(m=>m.raid) ? {code:sq.code,map:sq.map,role:sq.role,slot,refresh:sq.refresh} : null;
  if (reply) checkUpdate(sq,toast,safe,reply);
  if(!lobby?.refresh && !reloading) consent=null;
  if(lobby?.refresh==='vote' && !was?.refresh && away) toast('Squad refresh requested. Open Deploy to accept or decline.','good',12000);
  if(!reloading && lobby?.refresh==='now' && consent===lobby.code) {
    reloading=true;
    const code=consent;
    setTimeout(async()=>{
      if(lobby?.code!==code || consent!==code) { reloading=false; return; }
      try { await fetch(location.href,{cache:'reload',signal:AbortSignal.timeout(4000)}); } catch {}
      if(lobby?.code===code && consent===code) location.reload();
      else reloading=false;
    },away?400:1300);
  }
}
function rememberLobby() {
  if(!lobby || failed) return false;
  const state=away ? {as:away.as,id:away.id,proof:away.proof} : {proofs:[...(hosting?.proofs || [])]};
  try { sessionStorage.setItem(REJOIN,JSON.stringify({...lobby,...state,at:Date.now()})); return true; }
  catch { return false; }
}
export function recoverLobby(slot) {
  try {
    const t=parsed(sessionStorage.getItem(REJOIN)); sessionStorage.removeItem(REJOIN);
    if(!t || t.slot!==slot || !localStorage.getItem(slot) || performance.getEntriesByType('navigation')[0]?.type!=='reload' ||
       !(Date.now()-t.at>=0 && Date.now()-t.at<90000) || !/^[A-Z2-9]{8}$/.test(t.code)) return null;
    if(!t.as) return Array.isArray(t.proofs) ? t : null;
    if(/^kestrel-guest-[a-f0-9]{24}$/.test(t.as) && [t.id,t.proof].every(x=>/^[a-f0-9]{32}$/.test(x)))
      away={code:t.code,as:t.as,id:t.id,proof:t.proof,misses:0,me:()=>localStorage.getItem(slot)};
  } catch {}
  return null;
}
