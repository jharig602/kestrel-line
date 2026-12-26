/**
 * The server, running in a Web Worker beside the page. client/solo.js is the other end.
 *
 * This is how the game works from a host that only serves files. The page still knows only
 * what the wire tells it: same messages, same fog, same prediction. What it cannot do is let
 * anybody else in.
 *
 * In:   { saves } once, then { open: true } for each connection, then wire text.
 * Out:  { ready }, wire text, { closed: reason }, and { file, text } whenever something is saved.
 */

import { useStore } from './profiles.js';
import { startHost } from './host.js';

let accept = null, pipe = null;

/** Enough of a ws socket for server/net.js. */
function makePipe() {
  const on = {};
  return {
    OPEN: 1, readyState: 1,
    on(event, fn) { on[event] = fn; },
    send(text) { postMessage(text); },
    hear(text) { on.message(text); },
    close(code, reason) {
      if (this.readyState !== 1) return;
      this.readyState = 3;
      on.close();
      if (pipe === this) { pipe = null; postMessage({ closed: reason || '' }); }
    },
  };
}

self.onmessage = ({ data }) => {
  if (typeof data === 'string') { pipe?.hear(data); return; }
  if (data.saves) {
    const files = new Map(data.saves);
    useStore({ read: (f) => files.get(f) ?? null, write: (file, text) => { files.set(file, text); postMessage({ file, text }); } });
    accept = startHost({ local: true });
    postMessage({ ready: true });
  }
  if (data.open) { pipe?.close(1000, 'reopened'); pipe = makePipe(); accept(pipe); }
};
