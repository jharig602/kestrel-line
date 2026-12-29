/**
 * A save from one device to another, straight across, with a number to type in. The same line friends use (client/peers.js), and
 * the same copy the save file holds (client/backup.js). It is a copy: the two do not stay in step after.
 *
 * The save is somebody's login, so whoever has it is asked before the two devices are even connected.
 */
import { answerTo, call } from './peers.js';
import { makeDoor } from './door.js';
import { newNumber } from '../shared/number.js';

const named = (code) => `save-${code}`;
const WHY = { nobody: 'No device is showing that number', service: 'Could not reach the service that introduces them. Try again in a moment', blocked: 'Could not get through. One of the networks is blocking it', refused: 'They said no', unanswered: 'Nobody pressed Send on the other one', stopped: 'Stopped' };

/** Wait for the other device. `ask(check)` puts the question up, see client/door.js. `onCode` shows the number, `onDone(err)` ends it. Returns a way to stop. */
export function sendSave(text, { onCode, ask, onDone }) {
  let at = null, over = false; const door = makeDoor({ show: ask }), lines = new Set();
  const end = (err) => { if (over) return; over = true; door.close(); at?.stop(); if (err !== undefined) onDone(err); }, stop = () => { end(); for (const l of lines) l.cut(); };
  (async () => {
    for (let n = 0; n < 4 && !over; n++) {
      const code = newNumber();
      try {
        at = await answerTo(named(code), { door, onLine: (l) => {
          l.most = 200; lines.add(l); l.ended = () => lines.delete(l);
          let sent = false;
          l.hear = (t) => { if (over) return; if (t === 'got' && sent) { l.hangUp(); end(null); } else if (t === 'want' && !sent) { sent = true; l.say(`s${text}`); } };
        } });
        if (over) at.stop(); else onCode(code); return;
      } catch (e) { if (e.message !== 'taken') { end(WHY.service); return; } }
    }
    end(WHY.service);
  })();
  return stop;
}

/** Fetch one. Resolves to its text, or throws why not in words. `onRing(check)` once they have been asked, `gone()` true gives up. */
export async function fetchSave(code, how) {
  let l; try { l = await call(named(code), how); } catch (e) { throw new Error(WHY[e.message] || WHY.blocked); }
  try {
    return await new Promise((yes, no) => {
      const slow = setTimeout(() => no(new Error('The other device stopped')), 60000); l.ended = () => { clearTimeout(slow); no(new Error('The other device stopped')); };
      l.hear = (t) => { clearTimeout(slow); if (t[0] !== 's') { no(new Error('That is not a save')); return; } l.say('got'); yes(t.slice(1)); }; l.say('want');
    });
  } finally { l.ended = null; l.hangUp(); }
}
