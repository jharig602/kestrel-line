/**
 * A socket to a server that lives in this browser. See server/local.js.
 *
 * The page owns the saves, because a worker has no localStorage: it hands them all over at
 * the start and writes down whatever comes back.
 */

import { SAVE } from './backup.js';

export const isSolo = () => 'solo' in document.documentElement.dataset;

let server = null, current = null, failed = '', full = false;

function start(onStatus) {
  const saves = Object.keys(localStorage).filter((k) => k.startsWith(SAVE)).map((k) => [k.slice(SAVE.length), localStorage.getItem(k)]);
  const worker = new Worker(new URL('../server/local.js', import.meta.url), { type: 'module' });
  worker.onmessage = ({ data }) => {
    if (typeof data === 'string') current?.onmessage?.({ data });
    else if (data.file) {
      const log = data.file.startsWith('raids/');
      if (log && full) return;
      const put = () => { localStorage.setItem(SAVE + data.file, data.text); failed = ''; };
      // Out of room: the spare copies of the raid log go before anybody's kit does.
      try { put(); } catch {
        for (const k of Object.keys(localStorage)) if (k.startsWith(`${SAVE}raids/`) && k.endsWith('.last')) localStorage.removeItem(k);
        try { put(); } catch {
          // A page of old raids found no room. The list they came from is about to be shortened: leave that as it is, or they are gone.
          full ||= /\.\d+\.json$/.test(data.file);
          if (!failed && !/^raids\/.*\.last$/.test(data.file)) onStatus(failed = 'cannot save');
        }
      }
    } else if ('closed' in data) { const s = current; current = null; s?.onclose?.({ reason: data.closed }); }
  };
  worker.onerror = () => onStatus('failed to start');
  worker.postMessage({ saves });
  return worker;
}

/** The game stops here and writes nothing more, so that the saves can be changed under it. The page has to be loaded again after. */
export function stopServer() { if (server) { server.onmessage = null; server.terminate(); } current = null; }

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
  const slow = setTimeout(() => onStatus('open in another tab'), 1500);
  navigator.locks.request('kestrel-line', () => { clearTimeout(slow); go(); return new Promise(() => {}); });
});

export function localSocket(onStatus) {
  const socket = { send: (text) => server.postMessage(text), close() { current = null; } };
  (async () => {
    await null;                    // let the caller attach its handlers, as a real socket would
    if (!server) { await onlyWindow(onStatus); server = start(onStatus); keepSaves(); }
    current = socket;
    server.postMessage({ open: true });
    socket.onopen();
  })();
  return socket;
}
