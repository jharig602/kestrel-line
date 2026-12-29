// Nothing left to shoot with: nobody strolls about in front of whoever is shooting at them. And locals who come together.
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
import { weapon } from '../shared/items/weapons.js';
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

for (const KIND of ['scav','contractor']) { const DRY='1', MAPS='checkpoint,resort'; const tally={}, line=[]; let n=0, strolls=0, close=0, killed=0, ran=0, hid=0;
for(const map of MAPS.split(',')) for(let seed=1;seed<=3;seed++){ const s=out(0,map,seed), {raid,p,does}=s, nav=navFor(raid.map);
 for(let r=0;r<2;r++){ let q; do q=randomPoint(nav,raid.rng); while(q.z||findPath(nav,p.actor,q)===null); Object.assign(p.actor,{x:q.x,y:q.y,z:0,vx:0,vy:0});
  const b=s.spare.find(x=>x.kind===KIND&&!x.used); if(!b) break; b.used=true; let at; for(let k=0;k<3000;k++){ const c=randomPoint(nav,raid.rng,{near:p.actor,range:12}); if(c&&c.z===0&&gap(c,p.actor)>7&&clearWalk(nav,p.actor,c)&&visibilityOf(raid.map,p.actor,{...b.actor,x:c.x,y:c.y,z:0})===SEEN.SEEN){at=c;break;} } if(!at) continue;
  Object.assign(b.actor,{x:at.x,y:at.y,z:0}); b.squad=0; b.leader=null; b.section=null; b.home=null; b.path=null; b.state='idle'; b.truce=new Map(); raid.world.actors.set(b.actor.id,b.actor); raid.drivers.set(b.actor.id,b); raid.bots=[b]; raid.world._order=null;
  if(+DRY){ const inv=b.actor.inv; for(const it of [...everyItem({inv})]) { if(['ammo','magazine'].includes(itemDef(it.id).type)) takeItem({inv},it.uid); } for(const w of [inv.equip.primary,inv.equip.sidearm]) if(w) w.mag=0; takeStock(b); }
  n++; let bad=0, tr=''; const full=JSON.stringify(b.actor.health.parts);
  for(let k=0;k<12*SIM.HZ&&b.actor.alive;k++){ for(const a of [p.actor]) for(const z of Object.values(a.health.parts)) { z.hp=z.max; z.bleed=0; z.fractured=false; } b.actor.health.parts.thorax.hp=b.actor.health.parts.thorax.max; b.actor.health.parts.head.hp=b.actor.health.parts.head.max; b.actor.health.blood=100;
   const see=b.actor.z===0&&visibilityOf(raid.map,p.actor,b.actor)===SEEN.SEEN; does.aim=Math.atan2(b.actor.y-p.actor.y,b.actor.x-p.actor.x)+Math.sin(k/9)*.09; const w=p.actor.weapon; if(w){w.mag=20;w.jam=0;} does.buttons=see&&k>20&&k%12<4?BTN.FIRE:0; s.step();
   if(k>SIM.HZ&&see&&!b.actor.noSprint){ const v=Math.hypot(b.actor.vx,b.actor.vy); tally[b.state]=(tally[b.state]||0)+1; if(v>.4&&v<3.3&&!b.target||b.target&&!canS(b)) bad++; } if(k%15===0) tr+=`${b.state}${see?'*':''}${Math.hypot(b.actor.vx,b.actor.vy).toFixed(0)} `; }
  if(bad>SIM.HZ*1.5) strolls++; line.push(`${map} ${seed} pluck ${b.pluck?.toFixed(2)} bad ${(bad/SIM.HZ).toFixed(1)}s | ${tr}`); raid.world.actors.delete(b.actor.id); raid.drivers.delete(b.actor.id); raid.bots=[]; raid.world._order=null; }
}
assert(n >= 6 && strolls <= n * 0.25, `${KIND}: ${strolls} of ${n} strolled about with an empty gun`); console.log(`${KIND}: ${n} with empty guns shot at, ${strolls} dawdled.`);
}
function canS(b){const w=b.actor.weapon; return !!w&&(w.mag>0||b.actor.reserve!==0);}
{ // Some locals come with a friend or two, most raids. Never more, and there are never more of them for it.
  let alone = 0, together = 0; for (let seed = 1; seed <= 12; seed++) { const { bots } = createRaid('mill', seed * 31, { populate: true }), locals = bots.filter((b) => b.kind === 'scav'); assert.equal(locals.length, 6);
    for (const b of locals) { const with_ = locals.filter((o) => b.squad && o.squad === b.squad); assert(with_.length <= 3); if (with_.length > 1) together++; else alone++; if (b.leader) assert(gap(b.actor, b.leader.actor) < 6 && b.leader.squad === b.squad); } }
  assert(alone > 12 && together > 24, `${alone} alone, ${together} together`); }
