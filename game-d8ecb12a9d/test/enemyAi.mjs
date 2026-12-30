// Enemies live by the player's rules, use cover, and locals can lose their nerve. Each check is something you would notice in a raid.
import assert from 'node:assert/strict';
import { createRaid, joinRaid, tickRaid } from '../server/raid.js';
import { newProfile } from '../server/profiles.js';
import { onHurt } from '../server/ai/brain.js';
import { awayFrom, friendFor, sees } from '../server/ai/tactics.js';
import { takeStock, roundsLeft, canShoot } from '../server/ai/supplies.js';
import { navFor, randomPoint } from '../server/ai/nav.js';
import { makeItem, itemDef } from '../shared/items/registry.js';
import { everyItem, stow, takeItem } from '../shared/items/inventory.js';
import { mapIds } from '../shared/world/maps/index.js';
import { SIM, BOT, NEEDS } from '../shared/tuning.js';

const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), conn = () => ({ id: 1, rtt: 0, send() {}, close() {} });
const items = (b) => [...everyItem({ inv: b.actor.inv })], drop = (b, want) => { for (const it of items(b)) if (want(itemDef(it.id))) takeItem({ inv: b.actor.inv }, it.uid); takeStock(b); };
function alone(map, seed, keep) {
  const raid = createRaid(map, seed, { populate: true }); raid.nextWave = 0;
  const kept = raid.bots.filter(keep);
  for (const b of raid.bots) if (!kept.includes(b)) { raid.world.actors.delete(b.actor.id); raid.drivers.delete(b.actor.id); raid.squads.delete(b.actor.id); }
  raid.bots = kept; return raid;
}
const run = (raid, seconds, each) => { for (let i = 0; i < seconds * SIM.HZ; i++) { tickRaid(raid); if (each?.(i / SIM.HZ) === false) return; } };
const calm = (b) => Object.assign(b, { path: null, state: 'idle', until: 0, target: null, seen: null, errand: null, job: null });

// --- every round comes out of a pocket ---
{
  let fired = 0, dry = 0, tried = 0, reloads = 0;
  for (let seed = 1; seed <= 28; seed++) {
    const raid = alone('checkpoint', seed, (b) => b.kind === 'contractor' && !b.leader), bot = raid.bots[0]; raid.bots = [bot];
    for (const [id, a] of raid.world.actors) if (a !== bot.actor) raid.world.actors.delete(id);
    const p = joinRaid(raid, conn(), 'Target', { inv: newProfile('x').inv });
    // The population rolls change between builds. Give every seed a visible
    // target as in the cover test, away from the shooter's collision circle.
    let at;
    for(let k=0;k<32&&!at;k++){
      const q=randomPoint(navFor(raid.map),raid.rng,{near:bot.actor,range:9});
      if(q&&q.z===bot.actor.z&&gap(bot.actor,q)>2&&sees(raid,bot.actor,q))at=q;
    }
    if(!at)continue;
    drop(bot, (d) => d.type === 'weapon' && d.sidearm && bot.actor.inv.equip.primary?.id !== d.id);
    Object.assign(p.actor, { x: at.x, y: at.y, z: at.z }); p.startTick = -9999; tried++;
    const had = roundsLeft(bot); let shots = 0, was = false, held = 0;
    run(raid, 50, () => {
      for (const q of Object.values(p.actor.health.parts)) { q.hp = q.max; q.bleed = 0; q.blacked = q.fractured = false; }
      const w = bot.actor.weapon; if (w.justFired) shots++; if (w.reloading && !was) reloads++; was = !!w.reloading;
      held = w.mag === 0 && bot.actor.reserve > 0 && !bot.job ? held + 1 : 0; assert(held < 12 * SIM.HZ, 'a reload ends with a loaded gun');
      // Nobody opens a box here, so what they have can only go one way.
      assert.equal(w.loaded || 0, 0, 'loose rounds leave the pocket on the same tick');
      assert(bot.looting || roundsLeft(bot) <= had, 'rounds do not appear from nowhere');
      if (!bot.looting && !bot.passed.size) assert.equal(roundsLeft(bot) + shots, had, 'and every one fired is one fewer');
    });
    fired += shots; if (!canShoot(bot)) dry++;
  }
  assert(tried >= 10 && fired > 120 && reloads > 6, `they fought: ${fired} rounds, ${reloads} reloads in ${tried}`);
  console.log(`Ammunition: ${fired} rounds fired by ${tried} contractors, ${reloads} reloads, ${dry} ran dry; none came from nowhere.`);
}

// --- medicine, food and water are things in a pocket too ---
{
  const raid = alone('checkpoint', 3, (b) => b.kind === 'scav'), bot = raid.bots[0], h = bot.actor.health; raid.bots = [bot];
  for (const [id, a] of raid.world.actors) if (a !== bot.actor) raid.world.actors.delete(id);
  const legs = Object.keys(h.parts).find((k) => /thigh|quad|calf|leg/i.test(k)) || Object.keys(h.parts).at(-1), quiet = () => { bot.alarmAt = bot.hurtAt = bot.rattledAt = -999; bot.actor.food = bot.actor.water = 100; };
  drop(bot, (d) => d.fixes || d.eat); quiet(); h.parts[legs].bleed = 1; calm(bot);
  run(raid, 14, quiet); assert.equal(h.parts[legs].bleed, 1, 'nothing to dress it with, so it goes on bleeding');
  assert(stow({ inv: bot.actor.inv }, makeItem('med-bandage'), ['pockets', 'bag']) !== false); takeStock(bot); calm(bot);
  const n = () => items(bot).filter((it) => it.id === 'med-bandage').reduce((k, it) => k + it.left, 0), was = n(); assert(was);
  let posed = false; run(raid, 20, () => { quiet(); posed ||= bot.job?.kind === 'heal'; return h.parts[legs].bleed ? undefined : false; });
  assert.equal(h.parts[legs].bleed, 0, 'with one, they stop and see to it'); assert(posed); assert.equal(n(), was - 1, 'and that is one use of it gone');

  const w = () => items(bot).filter((it) => it.id === 'l-water').reduce((k, it) => k + (it.left ?? itemDef(it.id).uses ?? 1), 0);
  bot.passed = new Set(raid.containers.keys()); bot.actor.water = 20; bot.actor.food = 100; calm(bot);
  run(raid, 8, () => { bot.alarmAt = -999; }); assert(bot.actor.water < 20, 'thirsty, with nothing to drink, stays thirsty');
  stow({ inv: bot.actor.inv }, makeItem('l-water'), ['pockets', 'bag']); takeStock(bot); const full = w(); calm(bot);
  run(raid, 25, () => { bot.alarmAt = -999; return bot.actor.water < 25 ? undefined : false; });
  assert(bot.actor.water > 25 && w() < full, 'with a bottle, they drink from it');
  const before = bot.actor.food; run(raid, 30); assert(bot.actor.food < before && before - bot.actor.food < NEEDS.FOOD * 30 * NEEDS.RUNNING * 1.5, 'and food runs down for them as it does for you');
}

// --- nerve ---
assert(BOT.RUNS >= 0.1 && BOT.RUNS <= 0.45, 'a small chance that they run, and most dig in');
BOT.RUNS = 1; // from here on, how they do it when they do
{
  let ran = 0, hidden = 0, stood = 0, brave = 0, n = 0;
  for (let seed = 1; seed <= 108; seed++) for (const pluck of [0.2, 1.3]) {
    const raid = alone(['checkpoint', 'freight', 'mill'][seed % 3], seed, (b) => b.kind === 'scav'), bot = raid.bots[0], a = bot.actor; raid.bots = [bot];
    for (const [id, o] of raid.world.actors) if (o !== a) raid.world.actors.delete(id);
    const from = randomPoint(navFor(raid.map), raid.rng, { near: a, range: 12 }); if (!from || from.z !== a.z || gap(from, a) < 5 || !awayFrom(raid, bot, from, BOT.RUN)) continue;
    calm(bot); Object.assign(bot, { pluck, courage: pluck, courageAt: raid.world.tick * SIM.DT });
    const shooter = { ...a, ...from, id: 999, kind: 'player', team: 9, vx: 0, vy: 0, health: { down: false } };
    onHurt(raid, bot, Math.atan2(from.y - a.y, from.x - a.x), shooter);
    if (pluck > 1) { brave++; if (bot.state === 'flee') stood--; stood++; continue; }
    n++; if (bot.state === 'flee') ran++; else continue;
    const d = gap(a, from); let shot = false; run(raid, 16, () => { shot ||= a.weapon?.justFired; return bot.state === 'flee' ? undefined : false; });
    assert(!shot, 'nobody shoots while running for it'); if (gap(a, from) > d + 4 && !sees(raid, a, from)) hidden++;
  }
  // Over a hundred of them on three maps it is six in ten. The rest were out of sight already or had nowhere to run to.
  assert(n >= 20 && ran >= n * 0.45, `one hit is enough for a timid one, unless the only way out is down the barrel (${ran}/${n})`); assert(hidden >= ran * 0.75, `and they get right away (${hidden}/${ran})`);
  assert(brave && stood === brave, 'and not enough for a bold one');
  console.log(`Nerve: ${ran} of ${n} timid locals ran for it, ${hidden} out of sight; all ${brave} bold ones stayed.`);
}

// --- fetching a friend: two of them come back, and it is never more than two ---
{
  let fetched = 0, back = 0, most = 0, tries = 0;
  for (let seed = 1; seed <= 90 && back < 6; seed++) {
    const raid = alone(mapIds()[seed % mapIds().length], seed, (b) => b.kind === 'scav'), [bot, ...rest] = raid.bots, a = bot.actor;
    const from = randomPoint(navFor(raid.map), raid.rng, { near: a, range: 14 }); if (!from || from.z !== a.z || gap(from, a) < 6 || !friendFor(raid, bot, from)) continue;
    tries++; calm(bot); Object.assign(bot, { pluck: 0.1, courage: 0.1, courageAt: raid.world.tick * SIM.DT }); for (const b of rest) b.pluck = b.courage = 1.2;
    onHurt(raid, bot, Math.atan2(from.y - a.y, from.x - a.x), { ...a, ...from, id: 999, kind: 'player', team: 9, vx: 0, vy: 0, health: { down: false } });
    if (bot.state !== 'rally') continue;
    let met = false, near = false;
    run(raid, 70, () => {
      const pair = raid.bots.filter((b) => b.posse); most = Math.max(most, pair.length); met ||= pair.length === 2;
      if (met) near ||= pair.some((b) => gap(b.actor, from) < 14) ;
      return near ? false : undefined;
    });
    if (met) fetched++; if (near) back++;
  }
  assert(fetched >= 4, `some of them find a friend (${fetched} of ${tries})`); assert(back >= fetched * 0.6, `and the two come back (${back})`); assert.equal(most, 2, 'two, and no more');
  console.log(`Friends: ${fetched} pairs met, ${back} came back together, never more than ${most}.`);
}

// --- shot at in the open, a contractor gets behind something ---
{
  let n = 0, safe = 0;
  for (let seed = 1; seed <= 288; seed++) { // two in three of them do; 72 raids came out anywhere from 58 to 72 per cent
    const raid = alone('freight', seed, (b) => b.kind === 'contractor' && !b.leader), bot = raid.bots[0], a = bot.actor; raid.bots = [bot];
    for (const [id, o] of raid.world.actors) if (o !== a) raid.world.actors.delete(id);
    let from = null; for (let k = 0; k < 60 && !from; k++) { const q = randomPoint(navFor(raid.map), raid.rng, { near: a, range: 15 }); if (q && q.z === a.z && gap(q, a) > 8 && sees(raid, a, q)) from = q; }
    if (!from) continue; n++; calm(bot);
    onHurt(raid, bot, Math.atan2(from.y - a.y, from.x - a.x), { ...a, ...from, id: 999, kind: 'player', team: 9, vx: 0, vy: 0, health: { down: false } });
    run(raid, 5, () => { if (!sees(raid, a, from)) { safe++; return false; } });
  }
  assert(n >= 50 && safe >= n * 0.6, `${safe} of ${n} were out of sight inside five seconds`);
  console.log(`Cover: ${safe} of ${n} contractors shot at in the open were out of sight within five seconds.`);
}
