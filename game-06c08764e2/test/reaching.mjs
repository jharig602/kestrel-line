// Pressing "use" the moment the words come up, while still walking: the page is a few steps ahead of the server, and hands go on reaching until it has caught up.
import assert from 'node:assert/strict';
import { createRaid, joinRaid, tickRaid, raidAsk, acceptCommands } from '../server/raid.js';
import { newProfile } from '../server/profiles.js';
import { makeItem } from '../shared/items/registry.js';
import { addToGrid } from '../shared/items/inventory.js';
import { canTouch } from '../shared/sim/vision.js';
import { sectorNav, indexOf, pointOf } from '../shared/world/nav.js';
import { clearWalk } from '../server/ai/nav.js';
import { ACTION, SIM } from '../shared/tuning.js';

/** Two friends on the Crossing, and nobody else. */
function pair() {
  const raid = createRaid('checkpoint', 11, { populate: false }), men = [1, 2].map((id) => {
    const notes = [], c = { id, rtt: 0, notes, send: (m) => { if (m.text) notes.push(m.text); }, close() {} }, inv = newProfile('x' + id).inv; addToGrid(inv.pockets, makeItem('med-kick'));
    const p = joinRaid(raid, c, 'P' + id, { inv, squad: 's', role: 'pmc', profileId: 'p' + id, perks: { money: 0 } }); return { p, a: p.actor, c, notes, seq: 0, ask: (m) => raidAsk(raid, c, m) };
  });
  const walk = (m, to) => { const d = Math.hypot(to.x - m.a.x, to.y - m.a.y) || 1; acceptCommands(raid, m.c, [{ seq: ++m.seq, mx: (to.x - m.a.x) / d, my: (to.y - m.a.y) / d, aim: 0, buttons: 0 }]); };
  return { raid, men, walk };
}
/** A spot a step out of reach of `to`, and the way to walk. */
function approach(raid, a, to) {
  const nav = sectorNav(raid.map, a.sector);
  for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) {
    const i = indexOf(nav, to.x + x, to.y + y, to.z), at = nav.main[i] && pointOf(nav, i), d = at && Math.hypot(at.x - to.x, at.y - to.y); if (!at || d < ACTION.REACH + 0.05 || d > ACTION.REACH + 0.35) continue;
    for (let k = 0; k < 16; k++) { const way = { x: at.x + Math.cos(k * Math.PI / 8), y: at.y + Math.sin(k * Math.PI / 8), z: at.z }; if (Math.hypot(way.x - to.x, way.y - to.y) < ACTION.REACH - 0.5 && canTouch(raid.map, way, to, ACTION.REACH) && clearWalk(nav, at, way)) return { at, way }; }
  }
  return null;
}
let tried = 0, came = 0;
{
  const { raid, men: [m], walk } = pair();
  for (const box of [...raid.containers.values()].filter((c) => !c.locked && !c.goods && c.kind !== 'safe' && !c.evidence)) {
    const from = approach(raid, m.a, box); if (!from) continue; if (++tried > 20) break;
    const start = () => { Object.assign(m.a, from.at, { vx: 0, vy: 0 }); m.p.action = null; m.p.open = null; m.p.almost = null; m.notes.length = 0; };
    // Once to see when they get there, and then again, pressing a third of a second before that: the page showed the words by then.
    start(); let there = 0; while (there < 40 && !canTouch(raid.map, m.a, box, ACTION.REACH)) { walk(m, from.way); tickRaid(raid); there++; }
    if (there >= 40) { tried--; continue; }
    start(); const press = Math.max(0, there - Math.round(SIM.HZ / 3)); let began = null;
    for (let i = 0; i < press; i++) { walk(m, from.way); tickRaid(raid); }
    if (!press) Object.assign(m.a, { vx: (from.way.x - from.at.x) * 2.6, vy: (from.way.y - from.at.y) * 2.6 });
    assert.equal(m.ask({ op: 'search', id: box.id }), null, 'not refused yet'); assert(!m.p.action, 'and nothing happens from too far off');
    for (let i = 0; i < 20 && began === null; i++) { walk(m, from.way); tickRaid(raid); if (m.p.action || m.p.open !== null) began = canTouch(raid.map, m.a, box, ACTION.REACH + 0.12); }
    assert(began !== null, m.notes.join());
    assert(began, 'only once it is really in reach'); came++;
  }
}
tried = Math.min(tried, 20); assert(tried > 8 && came === tried, `${came} of ${tried}`);
{
  // A friend on the ground, reached the same way, and nobody who never gets there.
  const { raid, men: [m, q], walk } = pair(), box = [...raid.containers.values()].find((c) => !c.goods && approach(raid, m.a, c)), from = approach(raid, m.a, box);
  for (let i = 0; i < 3; i++) tickRaid(raid);
  Object.assign(m.a, from.at); Object.assign(q.a, { x: box.x, y: box.y, z: box.z }); q.a.health.down = true;
  const spot = { x: q.a.x, y: q.a.y }, hold = () => Object.assign(q.a, spot, { vx: 0, vy: 0 });
  assert.equal(m.ask({ op: 'help', id: q.a.id }), 'Too far away', 'standing still is refused at once'); const go = () => Object.assign(m.a, { vx: (from.way.x - from.at.x) * 2.6, vy: (from.way.y - from.at.y) * 2.6 }); go();
  assert.equal(m.ask({ op: 'help', id: q.a.id }), null); assert(!m.p.action);
  for (let i = 0; i < 20 && !m.p.action; i++) { hold(); walk(m, from.way); tickRaid(raid); }
  assert.equal(m.p.action?.kind, 'lift', m.notes.join());
  m.p.action = null; Object.assign(m.a, from.at); m.notes.length = 0; go(); assert.equal(m.ask({ op: 'search', id: box.id }), null);
  for (let i = 0; i < Math.ceil(ACTION.CATCH_UP * SIM.HZ) + 2; i++) { hold(); Object.assign(m.a, from.at); tickRaid(raid); }
  assert.deepEqual(m.notes, ['Too far away'], 'said once, a moment later'); assert(!m.p.almost && !m.p.action);
}
console.log(`${came} of ${tried} boxes opened by pressing a step too early`);
