/**
 * The server, running in a Web Worker beside the page. client/solo.js is the other end.
 *
 * This is how the game works from a host that only serves files. The page still knows only what the wire tells it: same
 * messages, same fog, same prediction. Friends can be let in too: the page has a line to each of them and passes along what they say.
 *
 * In:   { saves } once, then { open: true } for each connection, then wire text. { shut: true } to put everything away.
 * Out:  { ready }, wire text, { closed: reason }, and { file, text } whenever something is saved.
 * And for the n-th friend, in: { guest: n, id, files }, { from: n, text }, { gone: n }, { behind: n, on } when their line cannot keep up.
 *                         out: { admitted: n, err }, { to: n, text }, { to: n, file, text }, { left: n, reason }.
 */

import { useStore } from './profiles.js';
import { startHost } from './host.js';
import { encode, C2S } from '../shared/net/protocol.js';
import { makeGuests } from './guests.js';
import { inSquad } from './squads.js';
import { raidWith } from './matchmaker.js';

let accept = null, pipe = null, guests = null;
const visitors = new Map();

/** Enough of a ws socket for server/net.js. `out` sends text, `over` hears that it has closed. */
function makePipe(out, over, remote = false) {
  const on = {};
  return {
    OPEN: 1, readyState: 1, remote,
    on(event, fn) { on[event] = fn; },
    send(text) { out(text); },
    hear(text) { on.message(text); },
    close(code, reason) {
      if (this.readyState !== 1) return;
      this.readyState = 3;
      on.close();
      over(this, reason || '');
    },
  };
}
const own = () => makePipe((text) => postMessage(text), (me, reason) => { if (pipe === me) { pipe = null; postMessage({ closed: reason }); } });

function letIn({ guest: n, id, files }) {
  const err = visitors.has(n) ? 'Already here' : guests.admit(id, files);
  postMessage({ admitted: n, err }); if (err) return;
  const p = makePipe((text) => postMessage({ to: n, text }), (me, reason) => { visitors.delete(n); guests.flush(id); postMessage({ left: n, reason }); }, true);
  visitors.set(n, { pipe: p, id }); const conn = accept(p);
  conn.guest = true;
  conn.flushSave = () => guests.flush(id);
  // Who they are is settled here, whatever they say later.
  p.hear(encode({ t: C2S.HELLO, token: id }));
}

/** A guest who is in no squad of ours and in no raid has no business here. Their page goes home by itself; this is for one that does not. */
const SWEEP = 2500, IDLE = 4;
export function sweep() { for (const v of [...visitors.values()]) { v.idle = inSquad(v.id) || raidWith(v.id) ? 0 : (v.idle || 0) + 1; if (v.idle >= IDLE) v.pipe.close(1000, 'out'); } }

self.onmessage = ({ data }) => {
  if (typeof data === 'string') { pipe?.hear(data); return; }
  if (data.saves) {
    guests = makeGuests(new Map(data.saves), (file, text) => postMessage({ file, text }), (id, file, text) => { for (const [n, v] of visitors) if (v.id === id) postMessage({ to: n, file, text }); });
    useStore(guests.store);
    accept = startHost({ local: true });
    postMessage({ ready: true });
  }
  if (data.saves) setInterval(sweep, SWEEP).unref?.();
  if (data.open) {
    pipe?.close(1000, 'reopened');
    pipe = own();
    const conn = accept(pipe);
    conn.localOwner = true;
    conn.startingCases = data.cases;
    conn.startingSide = data.side;
  }
  if (data.shut) { for (const v of [...visitors.values()]) v.pipe.close(1000, 'ended'); if (pipe) pipe.close(1000, 'moved'); else postMessage({ closed: 'moved' }); }
  if (data.guest) letIn(data);
  // One of them sending rubbish is their trouble and nobody else's.
  if (data.from) { const v = visitors.get(data.from); try { v?.pipe.hear(data.text); } catch (e) { console.error('[guest]', e); v.pipe.close(1000, 'error'); } }
  if (data.behind) { const v = visitors.get(data.behind); if (v) v.pipe.behind = !!data.on; }
  if (data.gone) visitors.get(data.gone)?.pipe.close(1000, 'gone');
};
