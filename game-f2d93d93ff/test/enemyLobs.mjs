// Enemies throw what is in their pockets, lean round corners like you do, and shoot at the part of you that shows.
import assert from 'node:assert/strict';
import { createRaid, joinRaid, tickRaid, acceptCommands } from '../server/raid.js';
import { newProfile } from '../server/profiles.js';
import { flushOut, screen } from '../server/ai/lobs.js';
import { takeStock } from '../server/ai/supplies.js';
import { coverFrom, sees } from '../server/ai/tactics.js';
import { makeItem } from '../shared/items/registry.js';
import { carriedGrids, consume, countCarried, stow } from '../shared/items/inventory.js';
import { floorsFromAscii } from '../shared/world/floors.js';
import { toss } from '../shared/sim/grenades.js';
import { BTN } from '../shared/sim/commands.js';
import { shoulderOf } from '../shared/sim/actor.js';
import { visibilityOf, SEEN } from '../shared/sim/vision.js';
import { makeRng } from '../shared/core/rng.js';
import { BOT, SIM } from '../shared/tuning.js';

const GREN = ['g-frag', 'g-smoke', 'g-flash'], W = 34, H = 18;
/** One contractor and one player on a floor with a short wall in it, and nobody else. */
function yard(seed, wall, bot, me) {
  const raid = createRaid('checkpoint', seed, { populate: true }); raid.nextWave = 0;
  const b = raid.bots.find((q) => q.kind === 'contractor' && !q.leader);
  for (const q of raid.bots) if (q !== b) { raid.world.actors.delete(q.actor.id); raid.drivers.delete(q.actor.id); }
  raid.bots = [b]; raid.containers.clear();
  const rows = Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => (wall(x, y) || !x || !y || x === W - 1 || y === H - 1 ? '#' : '.')).join(''));
  raid.map = raid.world.map = { ...raid.map, baseMap:null,land:null, w: W, h: H, floors: floorsFromAscii([rows]), basement: null };
  raid.map.grid=raid.map.floors[0].walls;
  const conn = { id: 1, rtt: 0, send() {}, close() {} }, p = joinRaid(raid, conn, 'You', { inv: newProfile('x').inv }); p.startTick = -9999;
  Object.assign(b.actor, { ...bot, z: 0 }); Object.assign(p.actor, { ...me, z: 0 }); Object.assign(b, { path: null, state: 'idle', target: null, job: null });
  for (const id of GREN) while (countCarried(b.actor.inv, id)) take(b, id);
  return { raid, bot: b, p, conn };
}
import {makeInvGrid} from '../shared/items/inventory.js';
const take = (b, id) => consume(carriedGrids(b.actor.inv), id, 1), give = (b, id) => { b.actor.inv.pockets=makeInvGrid(4,2); assert(stow({ inv: b.actor.inv }, makeItem(id), ['pockets', 'bag']) !== false); takeStock(b); };
const whole = (a) => { for (const q of Object.values(a.health.parts)) { q.hp = q.max; q.bleed = 0; q.blacked = q.fractured = false; } };
const t = (raid) => raid.world.tick * SIM.DT;

// --- one in a pocket is thrown once, near the corner somebody went behind, and is gone ---
{
  let n = 0, near = 0, empty = 0;
  for (let seed = 1; seed <= 8; seed++) for (const has of [true, false]) {
    const { raid, bot, p } = yard(seed, (x, y) => x === 18 && y > 3 && y < 10, { x: 8, y: 11, aim: 0 }, { x: 20, y: 9, aim: Math.PI });
    if (has) give(bot, 'g-frag'); raid.rng.chance = () => true;
    const at = { x: 20, y: 9, z: 0 }; bot.seen = { ...at, at: t(raid) - 2, vx: 0, vy: 0 }; bot.foe = { id: p.actor.id, x: 20, y: 9, hx: 20, hy: 9, at: t(raid) - 2, since: t(raid) - 2 }; bot.state = 'pin'; bot.until = t(raid) + 9;
    const went = flushOut(raid, bot, () => false);
    if (!has) { assert.equal(went, false, 'nothing to throw, nothing thrown'); empty++; continue; }
    if (!went) continue; n++;
    let g = null; for (let k = 0; k < 90 && !g; k++) { whole(p.actor); tickRaid(raid); g = raid.world.thrown?.[0]; }
    assert(g, 'it leaves the hand'); assert.equal(g.kind, 'frag'); assert.equal(countCarried(bot.actor.inv, 'g-frag'), 0, 'and the pocket');
    if (Math.hypot(g.x - 20, g.y - 9) < 5) near++;
    assert(Math.hypot(g.x - bot.actor.x, g.y - bot.actor.y) > 5, 'not at their own feet');
    assert.equal(flushOut(raid, bot, () => false), false, 'and not another straight after');
  }
  assert(n >= 5 && near >= n * 0.8, `${near} of ${n} landed near`); console.log(`Grenades: ${n} thrown, ${near} near enough to matter, ${empty} had none and threw none.`);
}

// --- it can kill you, and the report says who and what ---
{
  let end = null; const { raid, bot, p } = yard(5, () => false, { x: 8, y: 9, aim: 0 }, { x: 20, y: 9, aim: 0 }); raid.onEnd = (who, how) => { end = how; };
  give(bot, 'g-frag'); assert.equal(toss(raid.world, bot.actor, { kind: 'frag', angle: 0, distance: 12 }, bot.actor.inv), null); bot.actor.weapon.mag = 0; raid.bots = []; raid.drivers.delete(bot.actor.id);
  for (let k = 0; k < 90 && p.actor.alive; k++) tickRaid(raid);
  assert(!p.actor.alive, 'standing on one is the end');
  assert(end, 'the raid is over for them'); assert.equal(end.detail.by.name, bot.actor.name); assert.equal(end.detail.weapon, 'g-frag');
  console.log('Report: killed by an enemy grenade, with their name on it.');
}

// --- a gun off a dead player can come jammed, and is seen to ---
{
  const { raid, bot, p } = yard(4, () => false, { x: 8, y: 9, aim: 0 }, { x: 20, y: 9, aim: 0 }); bot.actor.weapon.jam = 9; let fired = false;
  for (let k = 0; k < 20 * SIM.HZ && !fired; k++) { whole(p.actor); Object.assign(p.actor, { x: 20, y: 9 }); tickRaid(raid); fired = bot.actor.weapon.justFired; }
  assert(fired, 'a stoppage is cleared, and they shoot again');
}

// --- hurt and leaving, smoke goes between them first ---
{
  const { raid, bot, p } = yard(3, (x, y) => x === 5 && y > 3 && y < 9, { x: 9, y: 10, aim: 0 }, { x: 21, y: 10, aim: Math.PI }); give(bot, 'g-smoke');
  bot.seen = { x: 21, y: 10, z: 0, at: t(raid), vx: 0, vy: 0 }; let after = 0; assert(screen(raid, bot, () => { after++; }));
  let hidden = false; for (let k = 0; k < 120 && !hidden; k++) { whole(p.actor); bot.actor.health.parts.thorax.hp = 60; bot.actor.x = 9; bot.actor.y = 10; tickRaid(raid); hidden = visibilityOf(raid.map, { ...p.actor, aim: Math.PI }, bot.actor) === SEEN.NONE; }
  assert(hidden && after === 1, 'and you cannot see them behind it'); assert.equal(countCarried(bot.actor.inv, 'g-smoke'), 0); console.log('Smoke: thrown between the two, and nothing to be seen through it.');
}

// --- leaning: the feet stay behind the wall ---
{
  let n = 0, lean = 0, out = 0;
  for (let seed = 1; seed <= 12; seed++) {
    const { raid, bot } = yard(seed, (x, y) => x > 9 && x < 12 && y > 5 && y < 12, { x: 8, y: 11, aim: 0 }, { x: 25, y: 9, aim: Math.PI }), threat = { x: 25, y: 9, z: 0 };
    // Test the same corners when a district's container or spawn layout
    // changes the number of draws during population of the discarded map.
    raid.rng = makeRng(seed);
    bot.skill = { ...bot.skill, craft: 1.4 }; const c = coverFrom(raid, bot, threat, 6); if (!c?.peek) continue; n++;
    if (!c.peek.lean) continue; lean++;
    assert(!sees(raid, c.peek, threat), 'standing there, nothing shows');
    Object.assign(bot.actor, { x: c.peek.x, y: c.peek.y, aim: Math.atan2(threat.y - c.peek.y, threat.x - c.peek.x) });
    bot.nook = { hide: { ...c }, peek: c.peek, from: threat, lean: true, until: t(raid) + 20 }; bot.state = 'pin'; bot.until = t(raid) + 5; bot.look = bot.actor.aim; bot.seen = { ...threat, at: t(raid) - 100, vx: 0, vy: 0 };
    for (const [id, o] of raid.world.actors) if (o !== bot.actor) o.x = 30, o.y = 2;
    let most = 0; for (let k = 0; k < 20; k++) { tickRaid(raid); most = Math.max(most, Math.abs(bot.actor.peek)); }
    if (most > 0.2 && Math.hypot(bot.actor.x - c.peek.x, bot.actor.y - c.peek.y) < 0.3) out++;
  }
  assert(lean >= 4 && out >= lean * 0.7, `${out} of ${lean} leaned out`); console.log(`Leaning: ${lean} of ${n} corners were good for it, ${out} leaned without moving their feet.`);
}

// --- and you, leaning, are harder to hit than in the open, but not safe ---
{
  const share = {};
  for (const lean of [true, false]) {
    let shots = 0, hits = 0;
    for (let seed = 1; seed <= 128; seed++) {
      const { raid, bot, p, conn } = yard(seed, (x, y) => x === 5 && y < 6, { x: 17, y: 8, aim: Math.PI }, { x: 4.6, y: 5.72, aim: 0 }); let seq = 0;
      for (const q of Object.values(p.actor.health.parts)) q.max = 999; // one good round to the head would end the count
      for (let k = 0; k < 400; k++) {
        whole(p.actor); bot.actor.x = 17; bot.actor.y = 8; bot.path = null; bot.actor.weapon.mag = Math.max(bot.actor.weapon.mag, 10); Object.assign(p.actor, { x: 4.6, y: lean ? 5.72 : 7 });
        acceptCommands(raid, conn, [{ seq: ++seq, mx: 0, my: 0, aim: 0, buttons: BTN.ADS }]); tickRaid(raid); if (bot.actor.weapon.justFired) shots++;
      }
      if (lean) assert(shoulderOf(p.actor) !== p.actor); hits += p.fight.taken;
    }
    share[lean] = hits / shots; assert(shots > 60);
  }
  assert(share.true > 0.05, `leaning is not magic (${share.true.toFixed(2)})`); assert(share.true < share.false * 0.75, `and is worth doing (${share.true.toFixed(2)} against ${share.false.toFixed(2)})`);
  console.log(`Leaning players: ${Math.round(share.true * 100)}% of rounds hit, against ${Math.round(share.false * 100)}% standing beside the wall.`);
}
