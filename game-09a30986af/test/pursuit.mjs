// You slip away from a team of contractors. They come after you by what there is to go by: noise and blood. With neither, they lose you.
// And a team in a bad way is likely to let you go.
import assert from 'node:assert/strict';
import { createRaid, tickRaid, joinRaid, acceptCommands } from '../server/raid.js';
import { navFor, randomPoint, findPath } from '../server/ai/nav.js';
import { sees } from '../server/ai/tactics.js';
import { onTheHeels } from '../server/ai/pursuit.js';
import { HUNT, SIM } from '../shared/tuning.js';
import { newProfile } from '../server/profiles.js';
import { BTN } from '../shared/sim/commands.js';

// They run to where you were a moment ago, and go carefully once they are near, or once it was a while ago.
{
  const world = { tick: 3000 }, t = world.tick * SIM.DT, hunt = { foe: 7, off: 0, clue: { x: 30, y: 0, z: 0, at: t - 5 } }, raid = { world, hunts: new Map([['s', hunt]]) };
  const bot = (x, more = {}) => ({ squad: 's', state: 'investigate', foe: { id: 7 }, actor: { x, y: 0, z: 0 }, ...more });
  assert(onTheHeels(raid, bot(0)), 'a way off, and just now: at a run'); assert(!onTheHeels(raid, bot(30 - HUNT.CAREFUL + 1)), 'nearly there: carefully');
  assert(!onTheHeels(raid, bot(0, { state: 'search' })), 'nobody runs round looking behind things'); assert(!onTheHeels(raid, bot(0, { foe: { id: 8 } })), 'somebody else is not their business');
  hunt.clue.at = t - HUNT.WARM - 1; assert(!onTheHeels(raid, bot(0)), 'long gone'); hunt.clue.at = t; hunt.off = t; assert(!onTheHeels(raid, bot(0)), 'called off');
}

const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), cases = process.argv[2] ? [process.argv[2]] : ['quiet', 'blood', 'noise', 'spent'], out = {};
const whole = (q, bleed = 0) => { for (const w of Object.values(q.health.parts)) Object.assign(w, { max: 9999, hp: 9999, bleed: 0, fractured: false }); if (bleed) Object.values(q.health.parts).at(-1).bleed = bleed; };
// 126 is plenty when the answer is clear. When it is close, it takes more to tell luck from a change: 64 of 126 once turned out to be 177 of 400.
const enough = (r) => r.n >= 126 && r.found / r.n > 0.45 ? 400 : 126;
for (const how of cases) {
  const r = out[how] = { n: 0, hunts: 0, off: 0, lost: 0, near: [], found: 0 };
  for (let seed = 1; seed <= (how === 'quiet' ? 800 : how === 'spent' ? 240 : 70) && r.n < (how === 'quiet' ? enough(r) : how === 'spent' ? 42 : 14); seed++) {
    const raid = createRaid('checkpoint', seed * 389, { populate: true, startMinute: 720, startDay: 172 }); tickRaid(raid);
    const conn = { id: 1, rtt: 0, send() {}, close() {} }, p = joinRaid(raid, conn, 'you', { inv: newProfile('x').inv }), a = p.actor, nav = navFor(raid.map);
    const team = [...Map.groupBy(raid.bots.filter((b) => b.kind === 'contractor' && b.squad && b.actor.alive), (b) => b.squad).values()].find((s) => s.length >= 3); if (!team) continue;
    for (const o of raid.bots) if (!team.includes(o)) o.actor.alive = false;
    a.x = a.y = 2; for (let k = 0; k < 90; k++) tickRaid(raid);
    const mark = team[0].actor; let at = null, away = null;
    for (let k = 0; k < 400 && !at; k++) { const q = randomPoint(nav, raid.rng, { near: mark, range: 24 }); if (q && q.z === mark.z && gap(q, mark) > 15 && sees(raid, q, mark)) at = q; }
    if (!at) continue;
    // Where you end up: out of their sight, some way off, and a real walk to get there.
    for (let k = 0; k < 600 && !away; k++) { const q = randomPoint(nav, raid.rng, { near: at, range: 34 }); if (!q || q.z !== at.z || gap(q, at) < 22 || team.some((b) => gap(b.actor, q) < 24 || sees(raid, b.actor, q))) continue; const path = findPath(nav, at, q); if (path && path.length < 90) away = { ...q, path }; }
    if (!away) continue;
    r.n++; let seq = 0, step = 0, hunted = false, seen = false, best = 99;
    for (let k = 0; k < 30 * 75; k++) {
      const leaving = k > 30 * 5, there = step >= away.path.length;
      whole(a, how === 'blood' && leaving ? 2 : 0); a.weapon.jam = 0; if (!leaving) a.weapon.mag = 20;
      for (const b of team) { whole(b.actor); if (how === 'spent') { b.actor.weapon.mag = 4; b.mags = 0; b.loose = 0; b.meds = 0; for (const w of Object.values(b.actor.health.parts)) w.hp = w.max * 0.35; } }
      // They are put on their way by hand, a walk at a time, so that every case is the same walk.
      if (!leaving) Object.assign(a, { x: at.x, y: at.y, z: at.z });
      else if (!there) { const q = away.path[step], d = gap(q, a), s = 2.6 / 30; if (d < s) { a.x = q.x; a.y = q.y; step++; } else { a.x += (q.x - a.x) / d * s; a.y += (q.y - a.y) / d * s; } a.vx = a.vy = 0; }
      const aim = Math.atan2(mark.y - a.y, mark.x - a.x), fire = !leaving ? k > 15 && k % 6 < 3 : how === 'noise' && k % 240 < 3;
      if (how === 'noise' && leaving && k % 240 === 0) a.weapon.mag = 5;
      acceptCommands(raid, conn, [{ seq: ++seq, mx: 0, my: 0, aim: leaving ? aim + Math.PI : aim, buttons: fire ? BTN.FIRE : leaving ? BTN.CROUCH || 0 : BTN.ADS }]);
      tickRaid(raid);
      const h = raid.hunts?.get(team[0].squad);
      if (h && !hunted) { hunted = true; r.hunts++; }
      if (there) { best = Math.min(best, ...team.map((b) => gap(b.actor, a))); if (!seen && team.some((b) => b.target === a.id)) { seen = true; r.found++; } }
      if (h?.off && !seen) { r[h.why === 'lost them' ? 'lost' : 'off']++; break; }
      if (seen) break;
    }
    r.near.push(best);
  }
  r.near = r.near.reduce((x, y) => x + y, 0) / r.near.length;
  console.log(`${how}: ${r.n} times, hunted ${r.hunts}, found you ${r.found}, lost you ${r.lost}, called it off ${r.off}, nearest they came ${r.near.toFixed(0)} m`);
}
if (cases.length === 4) {
  const { quiet, blood, noise, spent } = out, share = (r, k) => r[k] / r.n;
  assert(quiet.n >= 8 && blood.n >= 8, 'enough of them');
  // Measured over 210, standing still 20 to 30 m off: about 40%. Over 800 at v2.48: 42%.
  assert(share(quiet, 'found') < 0.5, 'no blood and no noise: more often than not you get away');
  assert(share(blood, 'found') > share(quiet, 'found') + 0.2, 'a blood trail is followed'); assert(share(noise, 'found') > share(quiet, 'found') + 0.2, 'and so is a noise');
  assert(share(spent, 'off') > share(quiet, 'off') + 0.3, 'hurt, no rounds and nothing for a wound: they are likely to let it go');
}
process.exit(0);
