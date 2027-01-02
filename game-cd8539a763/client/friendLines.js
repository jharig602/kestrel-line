/**
 * Friends you do not need a code for. Each of us has an address of our own with the service that introduces people (client/peers.js),
 * and a key that proves it is ours. Friends know each other's address and key. While two of them have the game open there is a
 * line between them, and over that goes who is in a raid, who has room, and "come and join us". Nothing in between can read it.
 *
 * Whoever opens the game rings everybody they know, so nobody has to keep asking. Both have to have said yes: somebody who is
 * not on the list can ask, once, and is told nothing else. What a friend sends is only ever words to show or an invite to press.
 *
 * This file knows nothing of the page. `io` is how to ring and to be rung, so that a test needs no network.
 */
import { newCode, LONG, SIGNS } from '../shared/number.js';
import { signInvite, verifyInvite } from './invite.js';

export const MOST_FRIENDS = 40, ADDRESS = LONG * 2;
const ASKS = 5, NAME = 24, AGAIN = 600000, AT_ONCE = 4, HELLO = 20000, BOTH = 15000;
const algorithm = { name: 'ECDSA', namedCurve: 'P-256' };
const text64 = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes))).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
const nonce = () => [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join('');
/** A name is shown on our own screen and comes from theirs. */
export const cleanName = (t) => String(t ?? '').replace(/[\p{C}\p{Zl}\p{Zp}]/gu, '').trim().slice(0, NAME) || 'Somebody';
const signs = (t, n) => typeof t === 'string' && t.length === n && [...t].every((c) => SIGNS.includes(c));
export const validCard = (c) => !!c && signs(c.code, ADDRESS) && typeof c.key === 'string' && /^B[A-Za-z0-9_-]{86}$/.test(c.key);
const validInvite = (i) => !!i && signs(i.code, LONG) && typeof i.key === 'string' && /^B[A-Za-z0-9_-]{86}$/.test(i.key);
export const cardLink = (card, href) => { const u = new URL(href); u.search = ''; u.hash = `friend=${card.code}.${card.key}`; return u.href; };
export function readCard(text, href) {
  try {
    const u = new URL(String(text).trim().replace(/^<([^<>]+)>$/, '$1'), href), home = new URL(href), m = /^#friend=([A-Z2-9]+)\.([A-Za-z0-9_-]+)$/.exec(u.hash);
    const card = m && u.origin === home.origin && u.pathname === home.pathname && { code: m[1], key: m[2] }; return validCard(card) ? card : null;
  } catch { return null; }
}

/** What is kept: our own address and key, and who we know. `state` is 'yes', or 'asked' for as long as they have not said so too. */
export async function openBook(store) {
  let book = null; try { book = JSON.parse(store.get() || 'null'); } catch { /* start again */ }
  if (!validCard(book?.me) || !book.me.jwk) {
    const pair = await crypto.subtle.generateKey(algorithm, true, ['sign', 'verify']);
    book = { me: { code: newCode() + newCode(), key: text64(await crypto.subtle.exportKey('raw', pair.publicKey)), jwk: await crypto.subtle.exportKey('jwk', pair.privateKey) }, list: [] };
    store.set(JSON.stringify(book));
  }
  const seen = new Set([book.me.code]);
  book.list = (Array.isArray(book.list) ? book.list : []).filter((f) => validCard(f) && !seen.has(f.code) && seen.add(f.code)).slice(0, MOST_FRIENDS)
    .map((f) => ({ code: f.code, key: f.key, name: cleanName(f.name), state: f.state === 'yes' ? 'yes' : 'asked' }));
  const privateKey = await crypto.subtle.importKey('jwk', book.me.jwk, algorithm, false, ['sign']);
  return { card: { code: book.me.code, key: book.me.key }, identity: { code: book.me.code, privateKey }, list: book.list, save() { store.set(JSON.stringify(book)); } };
}

/** `io.answer(address, onLine)` resolves to { stop }, `io.call(address)` to a line. `on` hears change(), asked(name), invited(friend, invite), joining(friend) and lost(friend, why). */
export async function friendLines({ book, io, name, status, invite, on = {}, later = (f, ms) => setTimeout(f, ms) }) {
  const lines = new Map(), asks = new Map(), ringing = new Set(); let at = null, stopped = false, elsewhere = false;
  const find = (card) => book.list.find((f) => f.code === card.code && f.key === card.key);
  const change = () => on.change?.(), put = () => { book.save(); change(); };
  const say = (l, m) => l.say(JSON.stringify(m));
  /** What has come and not been read yet waits its turn: the next word can be here before we have finished with the last. */
  function listen(l) {
    const box = []; let take = null; l.most = 2000;
    l.hear = (t) => { let m = null; if (t.length < 2000) try { m = JSON.parse(t); } catch { /* not ours */ } if (!m || typeof m !== 'object' || box.length > 20) return l.cut(); if (take) take(m); else box.push(m); };
    l.next = () => new Promise((yes, no) => { if (box.length) return yes(box.shift()); const slow = setTimeout(() => { take = null; no(new Error('slow')); l.cut(); }, HELLO); l.ended = () => { clearTimeout(slow); no(new Error('gone')); }; take = (m) => { clearTimeout(slow); take = null; yes(m); }; });
    l.each = (f) => { take = f; for (const m of box.splice(0)) f(m); };
  }

  /** Both are who they say they are and both have said yes. */
  function open(f, l, theyRang) {
    const was = lines.get(f.code);
    // Two who open the game at once ring each other. The line that whoever has the lower address began is the one that stays, and both
    // work that out alike. Any other time the new line is right: whoever rings again has lost the old one, and we have not noticed yet.
    if (was) {
      if (was.mine === !!theyRang && performance.now() - was.since < BOTH && !theyRang !== book.card.code < f.code) { l.ended = null; l.hangUp(); return; }
      was.l.ended = null; was.l.hangUp(); was.want?.(null);
    }
    const row = { l, mine: !theyRang, since: performance.now(), is: was?.is || null, want: null }; lines.set(f.code, row);
    l.ended = () => { if (lines.get(f.code) !== row) return; lines.delete(f.code); row.want?.(null); change(); if (!stopped) later(() => ring(f), 4000); };
    l.each((m) => {
      if (m.k === 'is') { row.is = { at: ['menu', 'squad', 'raid'].includes(m.at) ? m.at : 'menu', map: typeof m.map === 'string' ? m.map.slice(0, 20) : null, n: Number(m.n) || 0, room: !!m.room }; const n = cleanName(m.name); if (n !== f.name) { f.name = n; book.save(); } change(); }
      else if (m.k === 'join') { const i = invite(); say(l, i ? { k: 'come', code: i.code, key: i.key } : { k: 'full' }); if (i) on.joining?.(f); }
      else if (m.k === 'come' && row.want && validInvite(m)) row.want({ code: m.code, key: m.key });
      else if (m.k === 'full') row.want?.(null);
      else if (m.k === 'invite' && validInvite(m)) on.invited?.(f, { code: m.code, key: m.key });
      else if (m.k === 'end') { drop(f); }
    });
    say(l, { k: 'is', name: name(), ...status() }); change();
  }
  function drop(f) { const row = lines.get(f.code); lines.delete(f.code); book.list.splice(0, book.list.length, ...book.list.filter((q) => q !== f)); if (row) { row.l.ended = null; row.l.hangUp(); } put(); }

  async function rung(l) {
    listen(l);
    try {
      const hi = await l.next(); if (hi.k !== 'hi' || !validCard(hi) || typeof hi.nonce !== 'string' || hi.code === book.card.code) return l.cut();
      const mine = nonce(); say(l, { k: 'hey', nonce: mine, sig: await signInvite(book.identity, hi.nonce, l.hostFingerprint) });
      const me = await l.next(); if (me.k !== 'me' || !await verifyInvite(hi, mine, l.hostFingerprint, me.sig)) return l.cut();
      const f = find(hi);
      if (f) { if (f.state !== 'yes') { f.state = 'yes'; book.save(); } say(l, { k: 'yes' }); open(f, l, true); return; }
      say(l, { k: 'wait' }); l.ended = null; l.hangUp();
      if (me.ask && (asks.has(hi.code) || asks.size < ASKS)) { const fresh = !asks.has(hi.code), who = cleanName(me.name); asks.set(hi.code, { code: hi.code, key: hi.key, name: who }); if (fresh) on.asked?.(who); change(); }
    } catch { l.cut(); }
  }
  async function ring(f) {
    if (stopped || elsewhere || lines.has(f.code) || ringing.has(f.code) || !book.list.includes(f)) return; ringing.add(f.code);
    try {
      const l = await io.call(f.code); listen(l); const mine = nonce();
      say(l, { k: 'hi', code: book.card.code, key: book.card.key, nonce: mine });
      const hey = await l.next(); if (hey.k !== 'hey' || typeof hey.nonce !== 'string' || !await verifyInvite(f, mine, l.hostFingerprint, hey.sig)) { l.cut(); return; }
      say(l, { k: 'me', name: name(), ask: f.state === 'asked', sig: await signInvite(book.identity, hey.nonce, l.hostFingerprint) });
      const r = await l.next(); if (r.k !== 'yes' || stopped || !book.list.includes(f)) { l.ended = null; l.cut(); return; }
      if (f.state !== 'yes') { f.state = 'yes'; book.save(); } open(f, l, false);
    } catch { /* not there just now */ } finally { ringing.delete(f.code); }
  }
  /** A few at a time: each one is a call to a free service that others use too. */
  const all = () => { const left = [...book.list]; for (let n = 0; n < AT_ONCE; n++) (async () => { while (left.length && !stopped) await ring(left.shift()); })(); };
  /** Our own place. Taken means the game is open somewhere else as us: that one has the friends. */
  async function sit() { try { const place = await io.answer(book.card.code, rung); if (stopped) place.stop(); else { at = place; elsewhere = false; all(); } } catch (e) { elsewhere = e.message === 'taken'; if (!stopped) later(sit, elsewhere ? 5000 : 30000); } change(); }
  await sit(); const round = () => later(() => { if (stopped) return; all(); round(); }, AGAIN); round();

  return {
    card: book.card, get elsewhere() { return elsewhere; },
    list: () => book.list.map((f) => ({ code: f.code, name: f.name, state: f.state, on: lines.has(f.code), is: lines.get(f.code)?.is || null })).sort((a, b) => b.on - a.on || a.name.localeCompare(b.name)),
    asks: () => [...asks.values()].map(({ code, name: n }) => ({ code, name: n })),
    /** Ask somebody by their card, or say yes to one who asked. Returns what is wrong, or nothing. */
    add(card, called = 'New friend') {
      if (!validCard(card)) return 'That is not a friend link'; if (card.code === book.card.code) return 'That is your own link'; if (find(card)) return 'You already have them';
      if (book.list.length >= MOST_FRIENDS) return `${MOST_FRIENDS} friends is the most there is room for`;
      const f = { code: card.code, key: card.key, name: cleanName(called), state: 'asked' }; book.list.push(f); put(); ring(f); return null;
    },
    accept(code) { const a = asks.get(code); if (!a) return 'They are not asking any more'; asks.delete(code); return this.add(a, a.name); },
    refuse(code) { asks.delete(code); change(); },
    remove(code) { const f = book.list.find((q) => q.code === code); if (!f) return; const row = lines.get(code); if (row) say(row.l, { k: 'end' }); drop(f); },
    /** We are somewhere else now, or there is more or less room. */
    moved() { for (const { l } of lines.values()) say(l, { k: 'is', name: name(), ...status() }); },
    invite(code, i) { const row = lines.get(code); if (!row || !validInvite(i)) return false; say(row.l, { k: 'invite', code: i.code, key: i.key }); return true; },
    /** The way into their squad, or null. */
    join(code) { const row = lines.get(code); if (!row) return Promise.resolve(null); row.want?.(null); return new Promise((yes) => { const slow = setTimeout(() => done(null), 10000), done = (x) => { clearTimeout(slow); if (row.want === done) row.want = null; yes(x); }; row.want = done; say(row.l, { k: 'join' }); }); },
    again: all,
    stop() { stopped = true; at?.stop(); for (const { l } of lines.values()) { l.ended = null; l.cut(); } lines.clear(); },
  };
}
