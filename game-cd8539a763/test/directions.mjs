// Under every step of every job there is a line that says where to go and what to do there, and it agrees with the step.
import assert from 'node:assert/strict';
import { QUESTS, SCAV_QUESTS, goalText } from '../shared/data/quests.js';
import { directions, wayTo, partOf } from '../shared/data/directions.js';
import { WHERE_FOUND } from '../shared/data/whereFound.js';
import { itemDef } from '../shared/items/registry.js';
import { mapDef } from '../shared/world/maps/index.js';
import { objectivePlace } from '../shared/world/floors.js';

let n = 0;
for (const q of [...QUESTS, ...SCAV_QUESTS]) for (const [i, g] of q.goals.entries()) {
  const id = `${q.id}/${i}`, t = directions(g); n++;
  assert(t.length > 20 && t.length < 400, id + ' has directions: ' + t);
  assert(!/undefined|null|NaN|\[object|  |\s\.|\.\./.test(t), id + ': ' + t);
  if (g.zone) assert(t.includes(wayTo(g.map, g.zone)) && wayTo(g.map, g.zone), id + ' says where on the map the place is');
  if (g.secs) assert(t.includes(String(g.secs)), id + ' says how long');
  if (g.within) { assert(t.includes(g.within + ' minutes'), id + ' says by when'); }
  if (g.do === 'visit' || g.do === 'plant' || g.do === 'event') assert(/get out alive/.test(t), id + ' says that it only counts once you are out');
  if (g.do === 'give' && !g.item.startsWith('proof-') && !/tags/.test(g.item)) assert(WHERE_FOUND[g.item + (g.map ? '@' + g.map : '')] || WHERE_FOUND[g.item], id + ': run tools/whereFound.mjs --write for ' + g.item);
  const line = goalText(g, (x) => itemDef(x).name, (m) => mapDef(m).name, (m, z) => objectivePlace(mapDef(m), z));
  assert(!/\bthe the\b/i.test(line), id + ': ' + line);
  // A letter may not promise another time than the step allows.
  if (g.within) { const words = { 18: 'eighteen', 20: 'twenty' }[g.within]; assert(!/within (\w+) minutes/.test(q.text) || q.text.includes(`within ${words} minutes`), id + ': the letter and the step agree on the time'); }
}
assert.equal(partOf({ w: 100, h: 100 }, { x: 10, y: 10 }), 'the north-west of the map');
assert.equal(partOf({ w: 100, h: 100 }, { x: 50, y: 50 }), 'the middle of the map');
console.log('Passed', n, 'quest steps, each with its directions.');
