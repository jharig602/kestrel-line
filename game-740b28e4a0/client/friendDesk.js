/** Friends, tied to this game: who we are, where we are, and how to get into each other's squad. The lines are client/friendLines.js. */
import { FRIENDS } from './backup.js';
import { answerTo, call } from './peers.js';
import { makeDoor } from './door.js';
import { friendLines, openBook, readCard } from './friendLines.js';

const at = (code) => `friend-${code}`;
/** The one who answered needs to hear that a line has ended, whoever listens to it by then. */
function own(l) {
  const f = { hostFingerprint: l.hostFingerprint, hear: null, ended: null, say: (t) => l.say(t), cut: () => l.cut(), hangUp: () => l.hangUp(), set most(n) { l.most = n; }, get most() { return l.most; } };
  l.hear = (t) => f.hear?.(t); l.ended = () => f.ended?.(); return f;
}
const io = {
  answer: (code, onLine) => answerTo(at(code), { door: makeDoor({ open: true }), most: 60, onLine: (l) => onLine(own(l)) }),
  call: async (code) => own(await call(at(code), { tries: 0 })),
};

/**
 * `where()` is { at, map, n, room }, `way()` the invite to the squad we are in or null, `gather()` makes one if there is none and
 * resolves to its invite, `go(invite)` joins one and resolves to { err }. `say(text, kind)` tells the player, `redraw()` the page.
 */
export function makeFriends({ store, id, name, where, way, gather, go, say, redraw, offer }) {
  let desk = null, waiting = new Map(), told = '';
  const ready = (async () => {
    const book = await openBook({ get: () => store.getItem(FRIENDS + id), set: (t) => store.setItem(FRIENDS + id, t) });
    desk = await friendLines({ book, io, name, status: where, invite: way, on: {
      change: () => redraw(),
      asked: (who) => { say(`${who} wants to be friends. Answer on the Squad page`, 'good'); },
      invited: (f, invite) => { waiting.set(f.code, { invite, until: Date.now() + 300000 }); say(`${f.name} invites you to their squad`, 'good'); offer(f, () => api.take(f.code)); redraw(); },
      joining: (f) => say(`${f.name} is joining you`, 'good'),
    } }); redraw(); return true;
  })().catch(() => false);
  const invited = (code) => { const w = waiting.get(code); if (w && w.until < Date.now()) waiting.delete(code); return waiting.get(code)?.invite || null; };
  const api = {
    ready, get on() { return !!desk; }, get elsewhere() { return !!desk?.elsewhere; }, get card() { return desk?.card || null; },
    list: () => (desk?.list() || []).map((f) => ({ ...f, invited: !!invited(f.code) })), asks: () => desk?.asks() || [],
    knows: (card) => !!desk?.list().some((f) => f.code === card?.code),
    add: (card, who) => desk?.add(card, who) ?? 'Not ready yet. Try again in a moment', accept: (code) => desk.accept(code), refuse: (code) => desk.refuse(code), remove: (code) => desk.remove(code),
    read: (text) => readCard(text, location.href),
    async invite(code) { const i = way() || await gather(); return i ? desk.invite(code, i) ? null : 'They are not here any more' : 'Could not start a squad. Try again in a moment'; },
    async take(code) { const i = invited(code); waiting.delete(code); redraw(); return i ? (await go(i)).err || null : 'That invitation has run out'; },
    async join(code) { const i = invited(code) || await desk.join(code); if (!i) return 'There is no room with them just now'; waiting.delete(code); return (await go(i)).err || null; },
    /** Something about us changed. Only said when it did. */
    moved() { const now = JSON.stringify([name(), where()]); if (desk && now !== told) { told = now; desk.moved(); } },
    again: () => desk?.again(), stop: () => desk?.stop(),
  };
  return api;
}
