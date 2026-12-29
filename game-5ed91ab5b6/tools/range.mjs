// node tools/range.mjs [trials per target] [optional model ids...] > range.json
import { fileURLToPath } from 'node:url';
import { SIM, MOVE, BODY, BALLISTICS } from '../shared/tuning.js';
import { makeActor } from '../shared/sim/actor.js';
import { BTN } from '../shared/sim/commands.js';
import { stepWeapon, spreadOf, muzzleOf } from '../shared/sim/weapon.js';
import { makeProjectile, firstActorHit } from '../shared/sim/ballistics.js';
import { makeRng } from '../shared/core/rng.js';
import { makeHealth } from '../shared/sim/health.js';
import { resolveHit } from '../shared/rules/damage.js';
import { SKILLS, trainingOf, classOf, modelKey, classes } from '../shared/data/training.js';
import { WEAPONS } from '../shared/items/weapons.js';
import { ammo } from '../shared/items/ammo.js';
import { makeItem, itemsWhere, fitsPart, itemDef } from '../shared/items/registry.js';

export const ranges = [5,10,15,20,25,30,40,45];
const muzzle = muzzleOf(makeActor())[0];
const mean = values => values.reduce((a,b)=>a+b,0)/values.length;
const pct = x => Math.round(1000*x)/10;
// Uniform angular sample, unobstructed view of a stationary body at centre aim.
export const chance = (m,spread) => Math.min(1,Math.asin(BODY.RADIUS/(m-muzzle))/spread);
const ads = {buttons:BTN.ADS}, hip = {buttons:0};

export function pattern(id, level, mods={}, limit=Infinity, kind='player', ammoId=null) {
  const a = makeActor({kind}), w = a.weapon = makeItem(id), family = classOf(id);
  if(ammoId) w.ammoId=ammoId;
  w.mods = mods;
  w.mode = WEAPONS[id].modes.includes('auto') ? 'auto' : 'semi';
  a.food = a.water = 100;
  a.training = trainingOf({marksman:SKILLS.marksman.per*level**2,
    [family]:SKILLS[family].per*level**2, [modelKey(id)]:60*level**2});
  const shots = [];
  for (let tick=0; w.mag>0 && shots.length<limit; tick++) {
    if (tick>10000) throw Error('Cannot empty '+id);
    const press = w.mode==='auto' || (!w.triggerHeld && w.cooldown<=SIM.DT);
    if (!stepWeapon(a,{buttons:BTN.ADS|(press?BTN.FIRE:0)},SIM.DT)) continue;
    const still = spreadOf(a,ads,w.firedAmmo), loose = spreadOf(a,hip,w.firedAmmo);
    a.vy = MOVE.SPEED_ADS;
    shots.push({tick,still,loose,walk:spreadOf(a,ads,w.firedAmmo),round:w.firedAmmo});
    a.vy = 0;
  }
  return shots;
}

// Discard a part only when another choice is as good on every relevant axis.
// Empty is legal. For ties prefer the first choice, including the empty slot.
function candidates(id) {
  const slots = {};
  for (const part of itemsWhere(d=>d.type==='mod' && fitsPart({id},d)))
    (slots[part.slot] ||= [null]).push(part);
  const keys = ['spread','ads','recoil','moving','hip'];
  let sets = [{}];
  for (const [slot,options] of Object.entries(slots)) {
    const best = options.filter((p,i)=>!options.some((q,j)=>
      keys.every(k=>(q?.[k]||1)<=(p?.[k]||1)) &&
      (j<i || keys.some(k=>(q?.[k]||1)<(p?.[k]||1)))));
    sets = sets.flatMap(set=>best.map(p=>p ? {...set,[slot]:{id:p.id}} : set));
  }
  return sets;
}

function stats(shots,m) {
  const group = (axis,n) => mean(shots.slice(0,n).map(s=>chance(m,s[axis])));
  return [chance(m,shots[0].still),group('still',3),group('still',10),group('walk',3),group('loose',3)];
}

export function bestFit(id,level) {
  let high = -1, winner;
  for (const mods of candidates(id)) {
    const shots = pattern(id,level,mods,10);
    const score = mean(ranges.map(m=>{
      const [first,three,ten,walk,loose] = stats(shots,m);
      return .25*first + .35*three + .20*ten + .15*walk + .05*loose;
    }));
    if (score>high) { high=score; winner=mods; }
  }
  return winner;
}

// No terrain, jams, healing, bleed ticks, downing or input latency. Use the actual
// hit test and damage rolls. Between contacts only free flight and drag apply.
export function trials(shots,id,m,armored,n) {
  const target = makeActor({id:2,x:m,aim:Math.PI}), world = {actors:new Map([[2,target]])};
  const kit = armored===true ? {body:'rig-quay',helmet:'helm-patrol'} : armored || {};
  const pieces = Object.entries(kit).map(([slot,id])=>[slot,makeItem(id)]);
  target.loadout = Object.fromEntries(pieces);
  const times = [], def = WEAPONS[id], pellets = ammo(shots[0].round).single ? 1 : def.pellets;
  const p = makeProjectile({x:muzzle,y:0,angle:0,ownerId:1,ammoId:shots[0].round,velocityFactor:def.velocityFactor});
  for (let i=1;i<=n;i++) {
    // Pair shot angles and damage rolls across builds, levels and revisions.
    const seed = (Math.imul(i,2654435761)+m)>>>0;
    const angles = makeRng(seed), rolls = makeRng(seed^0x51ac3);
    target.health = makeHealth();
    for(const [,it] of pieces) if(it.maxDurability)it.durability=it.maxDurability;
    fire: for (const shot of shots) for (let k=0;k<pellets;k++) {
      const angle = (2*angles.next()-1)*shot.still;
      const hit = firstActorHit(world,muzzle,0,Math.cos(angle),Math.sin(angle),m+1,1);
      if (!hit) continue;
      p.dx=Math.cos(angle); p.dy=Math.sin(angle);
      let dist = hit.dist, t = shot.tick*SIM.DT;
      p.speed = p.muzzleSpeed;
      while (dist>0) {
        const step = Math.min(dist,p.speed*SIM.DT);
        t += step/p.speed;
        p.speed *= BALLISTICS.DRAG_PER_METRE**step;
        dist -= step;
      }
      resolveHit(target,p,rolls);
      if (!target.health.alive) { times.push(t); break fire; }
    }
  }
  times.sort((a,b)=>a-b);
  const median = times[Math.ceil(n/2)-1];
  return [median===undefined ? null : Math.round(median*1000),pct(times.length/n)];
}

function audit(n,ids) {
  if (!Number.isSafeInteger(n) || n<1) throw Error('Invalid trial count');
  const rows = [];
  for (const id of ids) {
    const gun = WEAPONS[id], family = classes[classOf(id)];
    for (const level of [1,10,0]) for (const built of [false,true]) {
      const mods = built ? bestFit(id,level) : {};
      const shots = pattern(id,level,mods), round = ammo(shots[0].round);
      const fit = Object.values(mods).map(m=>itemDef(m.id).name);
      const data = ranges.map(m=>[m,...stats(shots,m).map(pct),
        ...trials(shots,id,m,false,n),...trials(shots,id,m,true,n)]);
      rows.push({id,name:gun.name,family,level,built,fit,ammo:round.name,mag:shots.length,
        pellets:round.single?1:gun.pellets,data});
    }
    console.error(id);
  }
  console.log(JSON.stringify({n,rows}));
}
if (process.argv[1]===fileURLToPath(import.meta.url))
  audit(Number(process.argv[2]||600),process.argv.length>3?process.argv.slice(3):Object.keys(WEAPONS));
