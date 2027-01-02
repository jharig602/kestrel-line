/**
 * Two browsers talking to each other directly, so that friends can play from a page that is only files.
 *
 * Somebody has to introduce them. That is a small free public service, the PeerJS one: it is told a squad number and passes a
 * few messages across, and once the two have found each other it hears nothing more. What it and the friend do learn is the
 * address of the network you are on, as with any call. Nothing about who you are or what you have goes to the service.
 *
 * This file knows nothing of the game. client/solo.js decides what to say.
 */
import { checkOf } from './door.js';
import { NET } from '../shared/tuning.js';

const BROKER = 'wss://0.peerjs.com/peerjs?key=peerjs';
/**
 * The first two tell you your own address. The relay passes everything along when a direct line cannot be had, as between two
 * devices on one Wi-Fi that keeps them apart. A direct line is always taken if there is one: the relay is the user's own account
 * and only carries so much a month. Its login has to be in the page, so it is no secret and opens nothing else. All it sees is scrambled.
 */
const RELAY = 'global.relay.metered.ca';
const ICE = { iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }, { urls: [`turn:${RELAY}:80`, `turn:${RELAY}:80?transport=tcp`, `turns:${RELAY}:443?transport=tcp`], username: '4f35f4de17ebcfcdd092c17e', credential: 'LOl8RmQMdMYlZTDr' }] };
const named = (code) => `kestrel-line-${code}`;
const random = () => [...crypto.getRandomValues(new Uint8Array(12))].map((b) => b.toString(16).padStart(2, '0')).join('');

/** What the service passes along has to look like this, or it hangs up. */
const about = (id, what) => ({ type: 'data', connectionId: id, ...what });

/**
 * Small words while somebody is waiting to be let in: 'wait', 'no', 'yes', and 'gone' from the one who rang. On 'yes' they ring again and
 * are answered at once: a connection held open while somebody makes up their mind may not be there any more, as networks shut idle ones. The service knows no such
 * thing and hangs up on what it does not know, so they travel as a way to be reached that leads nowhere.
 */
const WORDS = ['wait', 'no', 'yes', 'gone'], word = (w) => ({ candidate: { candidate: '', sdpMid: w, sdpMLineIndex: 0 } });
const wordIn = (m) => { const c = m.payload?.candidate; return c && c.candidate === '' && WORDS.includes(c.sdpMid) ? c.sdpMid : null; };

/** One message may only be so long, and a save is longer. In pieces, all but the last marked as having more to come. */
export const PIECE = 12000;
export function pieces(text) { const out = []; for (let i = 0; i < text.length || !i; i += PIECE) out.push((i + PIECE < text.length ? '+' : '.') + text.slice(i, i + PIECE)); return out; }
/** The other end of that. `most()` is how long a message may get before they are cut off. */
export function gather(most, hear, tooLong) {
  let got = '';
  return (piece) => { if (typeof piece !== 'string') return; got += piece.slice(1); if (got.length > most()) { got = ''; tooLong(); return; } if (piece[0] === '.') { const t = got; got = ''; hear(t); } };
}

/** The line itself. Set `hear` and `ended`; `most` is how long a message it will take. `onBehind(yes)` when more is waiting to go out than the network takes, and when it has gone. */
export function line(pc, channel) {
  const answer = [pc.localDescription,pc.remoteDescription].find(d=>d?.type==='answer');
  const l = { hostFingerprint:printOf(answer?.sdp || ''), most: 1e7, hear: null, ended: null, open: true, behind: false, onBehind: null,
    say(text) { if (!l.open || channel.readyState !== 'open') return; for (const p of pieces(text)) channel.send(p); if (!l.behind && channel.bufferedAmount > NET.BEHIND) l.onBehind?.(l.behind = true); },
    /** Whatever has been said still gets there first. */
    async hangUp() { const until = performance.now() + 3000; while (channel.readyState === 'open' && channel.bufferedAmount && performance.now() < until) await new Promise((r) => setTimeout(r, 30)); await new Promise((r) => setTimeout(r, 150)); l.cut(); },
    cut() { if (!l.open) return; l.open = false; try { channel.close(); pc.close(); } catch { /* already gone */ } l.ended?.(); } };
  const take = gather(() => l.most, (t) => l.hear?.(t), () => l.cut());
  channel.bufferedAmountLowThreshold = NET.CAUGHT_UP; channel.onbufferedamountlow = () => { if (l.behind) l.onBehind?.(l.behind = false); };
  channel.onmessage = (e) => take(e.data); channel.onclose = () => l.cut();
  pc.onconnectionstatechange = () => { if (pc.connectionState === 'failed' || pc.connectionState === 'closed') l.cut(); };
  return l;
}

/** Our place at the service. Resolves once it has us down under `id`. */
function register(id, { hear, lost }) {
  return new Promise((yes, no) => {
    let there = false; const ws = new WebSocket(`${BROKER}&id=${id}&token=${random()}`), beat = setInterval(() => say({ type: 'HEARTBEAT' }), 5000);
    const say = (m) => { if (ws.readyState === 1) ws.send(JSON.stringify(m)); }, stop = () => { clearInterval(beat); clearTimeout(slow); ws.onclose = null; ws.close(); }, slow = setTimeout(() => { stop(); no(new Error('service')); }, 9000);
    ws.onmessage = (e) => {
      let m; try { m = JSON.parse(e.data); } catch { return; }
      if (m.type === 'OPEN') { there = true; clearTimeout(slow); yes({ say, stop }); } else if (m.type === 'ID-TAKEN') { stop(); no(new Error('taken')); } else if (there) hear(m);
    };
    ws.onclose = () => { clearInterval(beat); clearTimeout(slow); if (there) lost?.(); else no(new Error('service')); };
  });
}
const kinds = (s) => [...s].filter(Boolean).map((k) => k[0]).sort().join('') || '0';
const printOf = (sdp) => /a=fingerprint:(\S+ \S+)/i.exec(sdp)?.[1].toLowerCase() || '';
/** Ways to be reached can turn up before there is anybody to try them on. */
function routes() {
  let pc = null; const wait = [], add = (c) => pc.addIceCandidate(c).catch(() => {});
  const seen = new Set();
  return { seen, add(c) { if (!c) return; seen.add(/ typ (\w+)/.exec(c.candidate || '')?.[1]); if (pc) add(c); else if (wait.length < 60) wait.push(c); }, go(to) { pc = to; wait.splice(0).forEach(add); } };
}

/**
 * Be there for whoever has the number. `door` (client/door.js) says who comes in, and until it has, they are told nothing but to
 * wait: not even where we are. `onLine(line, from)` for each who does, and `onFail(why)` for one who was let in and never got here: which kinds of way
 * each side had to offer, and how it ended. No addresses. Throws 'taken' or 'service'.
 */
export async function answerTo(code, { door, onLine, onState, onFail, most = 12 }) {
  const calls = new Map(), due = new Map(), been = new Set(); let at = null, stopped = false;
  const hear = async (m) => {
    const from = String(m.src || ''), id = m.payload?.connectionId;
    if (m.type === 'CANDIDATE') { const c = calls.get(from); if (c?.id !== id) return; if (wordIn(m)) { if (wordIn(m) === 'gone') c.leave(); } else c.ways.add(m.payload.candidate); return; }
    if (m.type !== 'OFFER' || !from || typeof id !== 'string' || typeof m.payload.sdp?.sdp !== 'string') return;
    // Somebody we know, ringing again, has lost the line we think they are on. Anybody else gets one try at a time.
    const known = door.knows(from), was = calls.get(from), tell = (what) => at?.say({ type: 'CANDIDATE', dst: from, payload: about(id, word(what)) });
    if (was) { if (was.id === id) return; if (!known) { tell('no'); return; } was.end(); }
    if (!known && door.open) { tell('no'); return; }
    if (calls.size >= most) return;
    const ways = routes(), me = { id, ways }, gone = new Promise((r) => { me.leave = r; }); calls.set(from, me);
    let pc = null, l = null; const over = () => { if (calls.get(from) === me) calls.delete(from); pc?.close(); }; me.end = () => { if (l) l.cut(); else over(); };
    if (!known) { tell('wait'); if (!await door.ask(from, checkOf(m.payload.sdp.sdp), gone)) { tell('no'); over(); return; } if (stopped || calls.get(from) !== me) return; due.set(from, printOf(m.payload.sdp.sdp)); setTimeout(() => { if (due.delete(from) && !stopped) onFail?.('no second ring'); }, 40000); over(); tell('yes'); return; }
    if (stopped || calls.get(from) !== me) return;
    // The check number was read out for one key. The ring that follows has to come with the same one.
    if (due.has(from) && due.get(from) !== printOf(m.payload.sdp.sdp)) { tell('no'); over(); return; }
    const ours = new Set(); let told = false; const failed = () => { clearTimeout(slow); if (l || told) return; told = true; const how = pc?.iceConnectionState || '-'; over(); if (!stopped && (due.delete(from) || door.open && !been.has(from))) onFail?.(`${kinds(ours)}/${kinds(ways.seen)}/${how}`); };
    pc = new RTCPeerConnection(ICE); const slow = setTimeout(failed, 30000);
    pc.onconnectionstatechange = () => { if (pc.connectionState === 'failed') failed(); }; gone.then(failed);
    pc.onicecandidate = (e) => e.candidate && (ours.add(e.candidate.type), at.say({ type: 'CANDIDATE', dst: from, payload: about(id, { candidate: e.candidate }) }));
    pc.ondatachannel = ({ channel }) => { const go = () => { clearTimeout(slow); due.delete(from); been.add(from); l = line(pc, channel); onLine(l, from); const told = l.ended; l.ended = () => { over(); told?.(); }; }; if (channel.readyState === 'open') go(); else channel.onopen = go; };
    try { await pc.setRemoteDescription(m.payload.sdp); ways.go(pc); await pc.setLocalDescription(await pc.createAnswer()); at.say({ type: 'ANSWER', dst: from, payload: about(id, { sdp: pc.localDescription }) }); } catch { failed(); }
  };
  // The service lets go now and then. Those already in do not need it, but the next one will.
  const again = async () => {
    onState?.('waiting');
    for (let n = 0; !stopped; n++) { await new Promise((r) => setTimeout(r, Math.min(30000, 1500 * 2 ** n))); if (stopped) return; try { at = await register(named(code), { hear, lost: again }); if (stopped) at.stop(); else onState?.('live'); return; } catch { /* and again */ } }
  };
  at = await register(named(code), { hear, lost: again }); onState?.('live');
  return { stop() { stopped = true; for (const c of calls.values()) c.leave(); at.stop(); } };
}

/** A name to ring by. Whoever let it in knows it again, so it is kept for as long as the visit lasts and goes to nobody else. */
export const callerName = () => `kestrel-guest-${random()}`;
const ANSWERED = 60000;

/**
 * Ring a number. Resolves to a line, or throws 'nobody', 'service', 'blocked', 'refused', 'unanswered' or 'stopped'.
 * `onRing(check)` once they are being asked; without it we do not wait for that. `gone()` true gives up.
 */
export async function call(code, { as = callerName(), onRing, gone, tries = 9 } = {}) {
  const key = await RTCPeerConnection.generateCertificate({ name: 'ECDSA', namedCurve: 'P-256' }); let l = await dial(code, { as, onRing, gone, key });
  for (let n = 0; !l; n++) {
    // The service may still have us down from a moment ago, and a second try costs nobody anything.
    await new Promise((r) => setTimeout(r, n ? 700 : 150));
    try { l = await dial(code, { as, gone, key }); } catch (e) { if (n >= Math.min(tries, { blocked: 1, service: 5, nobody: 2 }[e.message] || 0)) throw e; }
  }
  return l;
}
/** One ring. Null if they have said yes: they are expecting the next one. */
async function dial(code, { as, onRing, gone = () => false, key }) {
  const pc = new RTCPeerConnection({ ...ICE, certificates: [key] }), ways = routes(), channel = pc.createDataChannel('game'), id = `dc_${random()}`; let at = null, heard = false, rung = false, watch;
  const tell = (what) => at?.say({ type: 'CANDIDATE', dst: named(code), payload: about(id, word(what)) });
  try {
    return await new Promise((yes, no) => {
      const quiet = setTimeout(() => { if (!heard) fail('nobody'); }, 8000); let slow = setTimeout(() => fail('blocked'), 22000);
      watch = setInterval(() => { if (gone()) fail('stopped'); }, 300);
      const fail = (why) => { clearTimeout(quiet); clearTimeout(slow); no(new Error(why)); };
      const hear = async (m) => {
        if (m.type === 'EXPIRE' || m.type === 'LEAVE') { if (!heard) fail('nobody'); return; }
        if (m.payload?.connectionId !== id) return;
        const w = wordIn(m);
        if (w === 'no') { fail('refused'); return; }
        if (w === 'yes') { heard = true; clearTimeout(quiet); clearTimeout(slow); pc.close(); yes(null); return; }
        if (w === 'wait') { if (rung) return; rung = true; if (!onRing) { fail('refused'); return; } clearTimeout(quiet); clearTimeout(slow); slow = setTimeout(() => fail('unanswered'), ANSWERED); onRing(checkOf(pc.localDescription.sdp)); return; }
        if (m.type === 'CANDIDATE') ways.add(m.payload.candidate);
        if (m.type === 'ANSWER' && !heard) { heard = true; clearTimeout(slow); slow = setTimeout(() => fail('blocked'), 22000); try { await pc.setRemoteDescription(m.payload.sdp); ways.go(pc); } catch { fail('blocked'); } }
      };
      channel.onopen = () => { clearTimeout(quiet); clearTimeout(slow); yes(line(pc, channel)); };
      pc.onconnectionstatechange = () => { if (pc.connectionState === 'failed') fail('blocked'); };
      register(as, { hear, lost: () => { if (!heard) fail('service'); } }).then(async (a) => {
        at = a; pc.onicecandidate = (e) => e.candidate && at.say({ type: 'CANDIDATE', dst: named(code), payload: about(id, { candidate: e.candidate }) });
        await pc.setLocalDescription(await pc.createOffer()); at.say({ type: 'OFFER', dst: named(code), payload: about(id, { label: 'game', reliable: true, serialization: 'raw', sdp: pc.localDescription }) });
      }).catch(() => fail('service'));
    });
  } catch (e) { if (rung && !heard) tell('gone'); pc.close(); throw e; } finally { clearInterval(watch); at?.stop(); }
}
