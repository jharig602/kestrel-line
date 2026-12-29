// On maps with stairs you walk: people who work for you find you on any floor, and whoever falls on a flight is got up there.
import assert from 'node:assert/strict';
import { createRaid, tickRaid, joinRaid, raidAsk, acceptCommands, hire } from '../server/raid.js';
import { navFor, randomPoint, findPath, clearWalk } from '../server/ai/nav.js';
import { hostile } from '../server/ai/brain.js';
import { hiresOf } from '../server/ai/hires.js';
import { takeStock, reviver } from '../server/ai/supplies.js';
import { recordHit } from '../server/combat.js';
import { damagePart } from '../shared/sim/health.js';
import { visibilityOf, SEEN } from '../shared/sim/vision.js';
import { newProfile } from '../server/profiles.js';
import { stow, takeItem, everyItem } from '../shared/items/inventory.js';
import { makeItem, itemDef } from '../shared/items/registry.js';
import { BTN } from '../shared/sim/commands.js';
import { S2C, readSnapshot } from '../shared/net/protocol.js';
import { HIRE, SIM } from '../shared/tuning.js';

const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
/** You and so many who work for you on an empty map. */
function out(n, map = 'checkpoint', seed = 3) {
  const raid = createRaid(map, seed * 977, { populate: true }); tickRaid(raid);
  for (const b of raid.bots) { raid.world.actors.delete(b.actor.id); raid.drivers.delete(b.actor.id); } const spare = raid.bots; raid.bots = []; raid.world._order = null; raid.nextWave = 0; raid.queue = raid.incident = null;
  const conn = { id: 1, rtt: 40, sent: [], send(m) { this.sent.push(m); }, close() {} }, p = joinRaid(raid, conn, 'you', { inv: newProfile('x').inv }); p.exits = [];
  let seq = 0; const does = { mx: 0, my: 0, aim: p.actor.aim, buttons: 0 };
  const step = () => { acceptCommands(raid, conn, [{ seq: ++seq, ...does }]); tickRaid(raid); }, run = (s, till = () => false) => { for (let k = 0; k < s * SIM.HZ; k++) { step(); if (till()) return k * SIM.DT; } return null; };
  const team = Array.from({ length: n }, () => hire(raid, p, { level: 8 })); assert(team.every(Boolean)); run(0.2);
  /** Walk there, as you would. */
  const walk = (to, buttons, each) => { const path = findPath(navFor(raid.map), p.actor, to); assert(path); let i = 0; for (let k = 0; k < 120 * SIM.HZ && i < path.length; k++) { const q = path[i], a = p.actor, d = gap(q, a); if (q.z !== a.z) { does.mx = does.my = 0; does.buttons = BTN.USE; } else if (d < 0.35) { i++; continue; } else { does.mx = (q.x - a.x) / d; does.my = (q.y - a.y) / d; does.aim = Math.atan2(does.my, does.mx); does.buttons = buttons; } step(); each?.(); } does.mx = does.my = does.buttons = 0; };
  return { raid, p, conn, team, run, step, does, walk, spare };
}
const kit = (inv, on) => { for (const it of [...everyItem({ inv })].filter((q) => itemDef(q.id).revive)) takeItem({ inv }, it.uid); if (on) { inv.pockets.items = []; assert(stow({ inv }, makeItem('med-kick'), ['pockets', 'bag'])); } };
const fell = (raid, by, a, part = 'thorax') => { const was = a.health.alive, r = damagePart(a.health, part, 999, raid.rng); recordHit(raid, a, { ownerId: by.id, weaponId: 'carbine-line', ammoId: '545-standard', dx: 1, dy: 0, shotX: by.x, shotY: by.y }, a.x, a.y, was, { part, damage: r.dealt, killed: r.killed }); };
/** An enemy who does nothing but stand there, in plain view of the lot of you. */
function stranger(s, far = 9) {
  const b = s.spare.find((q) => q.kind === 'contractor' && !q.used), nav = navFor(s.raid.map); b.used = true;
  for (let k = 0; k < 4000; k++) { const q = randomPoint(nav, s.raid.rng, { near: s.p.actor, range: far + 3 }); if (!q || q.z !== s.p.actor.z || gap(q, s.p.actor) < far - 2 || !clearWalk(nav, s.p.actor, q) || !s.team.every((h) => clearWalk(nav, h.actor, q))) continue; Object.assign(b.actor, { x: q.x, y: q.y, z: q.z, weapon: null, inv: b.actor.inv }); b.actor.inv.equip.primary = b.actor.inv.equip.sidearm = null; s.raid.world.actors.set(b.actor.id, b.actor); s.raid.world._order = null; return b.actor; }
  throw new Error('nowhere to stand');
}

// Keeping up, over a long walk with a floor in it, and nobody in your line.
for (const map of ['checkpoint', 'mill', 'tunnels']) {
  const s = out(2, map), { raid, p, team } = s, nav = navFor(raid.map), far = [], stand = [];
  for (let leg = 0; leg < 3; leg++) { let to; do to = randomPoint(nav, raid.rng); while (gap(to, p.actor) < 25 || !findPath(nav, p.actor, to)); s.walk(to, leg === 1 ? BTN.SPRINT : 0, () => { if (raid.world.tick % 10 === 0) for (const b of team) far.push(b.actor.z === p.actor.z ? gap(b.actor, p.actor) : 12); }); s.run(10); for (const b of team) stand.push(b.actor.z === p.actor.z ? gap(b.actor, p.actor) : 99); }
  far.sort((a, b) => a - b); assert(stand.every((d) => d < 7), `${map}: beside you when you stop (${stand.map((d) => d.toFixed(1))})`); assert(far[Math.floor(far.length * 0.9)] < 18, `${map}: near you on the way (${far[Math.floor(far.length * 0.9)].toFixed(1)})`);
  assert(team.every((b) => !hostile(raid, b.actor, p.actor) && !hostile(raid, p.actor, b.actor)));
}
import { flights, flightAt } from '../shared/world/flights.js';
for (const MAP of ['checkpoint','freight']) {
const put=(a,q)=>{ a.x=q.x;a.y=q.y;a.z=q.z;a.vx=a.vy=0;a.stairHeight=0; };
let n=0, ok=0, times=[], bad=[], life=0, lifeOk=0, onStair=0, stairOk=0;
for(let seed=1;seed<=1;seed++){ const s=out(2,MAP,seed), {raid,p,conn,team}=s, nav=navFor(raid.map); 
  for(let k=0;k<4;k++){ let q; for(let j=0;j<3000;j++){ q=randomPoint(nav,raid.rng,{}); if(q&&q.z!==p.actor.z&&(k%2?q.z>0:true)) { const path=findPath(nav,p.actor,q); if(path&&path.length<130) break; } q=null; } if(!q) continue;
    const from={x:p.actor.x,y:p.actor.y,z:p.actor.z}; put(p.actor,q); for(const b of team) if(!b.actor.alive) { console.log('dead',seed,k,b.actor.health.causeOfDeath); process.exit(1);} n++; const w=s.run(75,()=>team.every(b=>b.actor.z===p.actor.z&&gap(b.actor,p.actor)<8)); if(w!==null){ok++;times.push(w);} else bad.push([seed,k,from,q,team.map(b=>[b.actor.x.toFixed(1),b.actor.y.toFixed(1),b.actor.z,b.state,b.path?.length,b.step,!!flightAt(raid.map,b.actor.x,b.actor.y,b.actor.z)].join())]); if(w===null) for(const b of team) put(b.actor,q); }
  // Somebody who falls on a flight of stairs.
  const list=flights(raid.map).list||[]; for(const f of list.slice(seed*3,seed*3+2)){ const b=team[1], a=team[0]; const at={x:f.x,y:f.y,z:f.lo}; put(b.actor,at); const near=randomPoint(nav,raid.rng,{near:{x:f.x-f.dx*5,y:f.y-f.dy*5,z:f.lo},range:3}); if(!near) continue; put(p.actor,near); put(a.actor,near); for(const m of [a,b]) for(const it of [...everyItem({inv:m.actor.inv})].filter(i=>itemDef(i.id).revive)) takeItem({inv:m.actor.inv},it.uid); stow({inv:a.actor.inv},makeItem('med-kick'),['pockets','bag']); takeStock(a); takeStock(b); b.falls=0; s.run(.3); damagePart(b.actor.health,'thorax',999,raid.rng); s.run(.2); if(!b.actor.health.down){ continue; } onStair++; const was=[b.actor.x.toFixed(1),b.actor.y.toFixed(1),b.actor.z,!!flightAt(raid.map,b.actor.x,b.actor.y,b.actor.z)].join(); const w=s.run(35,()=>!b.actor.health.down); if(w!==null&&b.actor.alive) stairOk++; else { console.log('not lifted',was,a.state,a.actor.x.toFixed(1),a.actor.y.toFixed(1),a.actor.z,b.actor.alive); break;} }
}
assert.equal(ok, n, `${MAP}: ${JSON.stringify(bad[0])}`); assert(n >= 3 && onStair && stairOk === onStair, `${MAP}: ${stairOk} of ${onStair} got up on the stairs`);
console.log(`${MAP}: followed to ${n} places, ${onStair} got up on the stairs.`);
}
