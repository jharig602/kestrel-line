// A team that stops to go through things: never all of them at once, and the rest keep watch, low and each their own way.
import assert from 'node:assert/strict';
import { createRaid, tickRaid } from '../server/raid.js';
import { driveBot } from '../server/ai/brain.js';
const log = console.log; let halts = 0, searched = 0; const at = new Map(); let busiest = 0, watch = 0, low = 0, ways = 0, looks = 0;
for (let seed = 1; seed <= 60 && halts < 20; seed++) {
  console.log = () => {}; const raid = createRaid('checkpoint', seed * 17, { populate: true, startMinute: 720, startDay: 172 }); console.log = log;
  const team = raid.sections[0]; if (!team || team.role === 'sniper') continue;
  raid.nextWave = 1e9; raid.queue = []; for (const b of raid.bots) if (b.section !== team) { raid.world.actors.delete(b.actor.id); raid.drivers.delete(b.actor.id); } raid.bots = [...team.members];
  let n = 0;
  for (let k = 0; k < 30 * 150; k++) {
    tickRaid(raid); const s = team.sweep; for (const b of team.members) { const now = b.state === 'loot' ? b.looting : null; if (now && at.get(b) !== now) searched++; at.set(b, now); } if (!s) continue; if (s.n !== n) { n = s.n; if (!s.hold) halts++; }
    if (s.over || k % 15) continue;
    const hands = team.members.filter((b) => b.state === 'loot'), rest = team.members.filter((b) => b.state === 'idle' && !b.path && b.post?.n === s.n);
    busiest = Math.max(busiest, hands.length / team.members.length);
    for (const b of rest) { watch++; if (b.actor.stance !== 2) low++; }
    if (rest.length > 1) { looks++; if (Math.abs(Math.sin((rest[0].look - rest[1].look) / 2)) > 0.38) ways++; }
  }
}
assert(halts >= 8, `${halts} stops`); assert(searched >= halts, `${searched} things gone through in ${halts} stops`); assert(busiest <= 0.5, `at most half of them busy (${busiest})`);
assert(low > watch * 0.8, `on a knee (${low} of ${watch})`); assert(ways > looks * 0.6, `not all looking the same way (${ways} of ${looks})`);

// Rounds still to put down at a place nobody remembers any more: that stopped a raid once.
console.log = () => {}; const raid = createRaid('checkpoint', 5, { populate: true, startMinute: 720, startDay: 172 }); console.log = log; tickRaid(raid);
const b = raid.bots.find((q) => q.kind === 'contractor'); Object.assign(b, { state: 'pin', volley: 4, seen: null, target: null, path: null, until: 1e9 }); b.actor.weapon.mag = 30; b.actor.weapon.reloading = 0; assert(driveBot(raid, b));
log(`Halts: ${halts} stops, ${searched} things gone through, ${Math.round(100 * low / watch)}% of the watch on a knee, looking different ways ${Math.round(100 * ways / looks)}% of the time. No crash with nobody to remember.`);
