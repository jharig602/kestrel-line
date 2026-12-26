/**
 * A save from one device to another, straight across, with a number to type in. The same line friends use (client/peers.js), and
 * the same copy the save file holds (client/backup.js). It is a copy: the two do not stay in step after.
 *
 * The number is short and the save is somebody's login, so whoever has it is asked before anything is sent.
 */
import { answerTo, call } from './peers.js';

const named = (code) => `save-${code}`;
const WHY = { nobody: 'No device is showing that number', service: 'Could not reach the service that introduces them. Try again in a moment', blocked: 'Could not get through. One of the networks is blocking it' };

/** Wait for the other device. `ask()` resolves true to send. `onCode` shows the number, `onDone(err)` ends it. Returns a way to stop. */
export function sendSave(text, { onCode, ask, onDone }) {
  let at = null, over = false, busy = false; const lines = new Set();
  const end = (err) => { if (over) return; over = true; at?.stop(); if (err !== undefined) onDone(err); }, stop = () => { end(); for (const l of lines) l.cut(); };
  (async () => {
    for (let n = 0; n < 4 && !over; n++) {
      const code = String(Math.floor(crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32 * 90000) + 10000);
      try {
        at = await answerTo(named(code), { onLine: (l) => {
          l.most = 200; lines.add(l); l.ended = () => lines.delete(l);
          l.hear = async (t) => {
            if (t === 'got') { l.hangUp(); end(null); return; }
            if (t !== 'want' || busy || over) return; busy = true;
            const yes = await ask(); busy = false; if (over) return; if (yes) l.say(`s${text}`); else { l.say('no'); l.hangUp(); }
          };
        } });
        if (over) at.stop(); else onCode(code); return;
      } catch (e) { if (e.message !== 'taken') { end(WHY.service); return; } }
    }
    end(WHY.service);
  })();
  return stop;
}

/** Fetch one. Resolves to its text, or throws why not in words. `onWait` once they have been asked. */
export async function fetchSave(code, onWait) {
  let l; try { l = await call(named(code)); } catch (e) { throw new Error(WHY[e.message] || WHY.blocked); }
  try {
    return await new Promise((yes, no) => {
      const slow = setTimeout(() => no(new Error('Nobody pressed Send on the other one')), 120000); l.ended = () => { clearTimeout(slow); no(new Error('The other device stopped')); };
      l.hear = (t) => { clearTimeout(slow); if (t[0] !== 's') { no(new Error('They said no')); return; } l.say('got'); yes(t.slice(1)); }; l.say('want'); onWait?.();
    });
  } finally { l.ended = null; l.hangUp(); }
}
