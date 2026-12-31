import { equipmentDrain } from '../items/outfit.js';
import { games } from '../data/diversions.js';
// A throwaway raid world. No connection, profile mutations, drops or raid record.
import { toss, stepThrows } from '../sim/grenades.js';
import { makeActor } from '../sim/actor.js';
import { makeHealth } from '../sim/health.js';
import { makeWorld, addActor, stepWorld } from '../sim/world.js';
import { compileMap } from '../world/floors.js';
import { capacityOf, itemDef, makeItem } from '../items/registry.js';
import { skillLevel, trainingOf, rangeBonus, gunXP } from '../data/training.js';
import { sanitiseCommand } from './commands.js';
import { weapon } from '../items/weapons.js';
import { everyItem, carriedWeight, WEAPON_SLOTS } from '../items/inventory.js';
import { switchAction, advanceSwitch } from '../sim/weapon.js';
import { spareLocations } from '../items/magazines.js';
import { BODY, SIM, MOVE } from '../tuning.js';
import { EVENT } from '../net/protocol.js';
import { MAT } from '../sim/materials.js';
import { onFire, onSegment, onProjectileEvent } from '../sim/shots.js';

const start = { x:8.5, y:14.5 };
export const targetModes = level => ['Paper', 'Deadeye', 'Switchback', ...(level ? ['Steel'] : []), ...(level >= 2 ? ['Moving','20 s drill'] : []), ...(level >= 3 ? ['Fast movers'] : []), ...(level >= 4 ? ['60 s drill'] : []), ...(level >= 5 ? ['Lit movers'] : [])];

export function yard(level) {
  const w=level ? 65 : 40, h=29;
  const rows=Array.from({length:h},(_,y)=>Array.from({length:w},(_,x)=>
    x===0 || y===0 || x===w-1 || y===h-1 ? 'R' : '.'));
  function rect(x,y,width,height,c) {
    for(let i=y;i<y+height;i++) rows[i].fill(c,x,x+width);
  }
  for(const y of [2,25]) {
    rect(2,y,w-4,2,'n');
    for(let x=3;x<w-2;x+=5) rect(x,y,1,1,'t');
  }
  for(const x of [6,22,w-6]) for(const y of [6,21]) rect(x,y,3,2,'o');
  for(const y of [9,18]) rect(10,y,1,2,'w');
  for(const y of [10,17]) rect(26,y,2,2,'s');
  if(level) for(const y of [7,19]) rect(44,y,2,3,'b');
  rect(w-3,5,1,19,'#');
  rect(2,9,1,11,'w');
  return compileMap({id:'practice', name:'Bivouac Range', light:'dusk',
    zones:[{id:'line',name:'Firing line',x0:4,y0:8,x1:6,y1:20,surface:'metal',z:0}],
    floors:[rows.map(row=>row.join(''))]});
}

export function rangeGuns(profile,chosen) {
  const guns=[...everyItem(profile)].filter(i=>itemDef(i.id).type==='weapon');
  const loaner=!guns.length;
  if(loaner) guns.push(makeItem('carbine-line'));
  return { guns, loaner, index:Math.max(0,guns.findIndex(i=>i.uid===chosen?.uid)) };
}

function copyGun(item) {
  const gun=structuredClone(item);
  delete gun.needsRack; delete gun.dryFire;
  if(gun.magazine===null) gun.magazine={id:itemDef(gun.id).magId};
  // Practice tops up beneath the player's chosen firing order.
  if(gun.layers) gun.layers[0][1]+=capacityOf(gun)-gun.mag;
  return Object.assign(gun,{mag:capacityOf(gun),cooldown:0,reloading:0,triggerHeld:false,
    jam:0,recoil:0,loaded:0,sinceShot:999,justFired:false,swapPending:false});
}

export function practice(profile,selected,mode='Paper',seed=Date.now()) {
  const level=profile.stations.range || 0;
  if(!targetModes(level).includes(mode)) throw new Error('Upgrade the range first');
  const map=yard(level), world=makeWorld({map,seed});
  const raid={world,practice:true,players:new Map(),events:[]};
  const inv=structuredClone(profile.inv), equip=inv.equip;
  const hand=WEAPON_SLOTS.find(s=>selected.uid===equip[s]?.uid) || (itemDef(selected.id).sidearm ? 'sidearm' : 'primary');
  equip[hand]=selected;
  for (const slot of WEAPON_SLOTS) if(equip[slot]) equip[slot]=copyGun(equip[slot]);
  const actor=addActor(world,makeActor({id:1,...start,weapon:equip[hand],health:makeHealth()}));
  actor.hand=hand;
  actor.training=trainingOf(profile.skills);
  const bonus=rangeBonus(profile);
  let swapping=null;
  const access=()=>{ actor.magSource=spareLocations(inv,actor.weapon)[0]?.root || null; };
  access();
  actor.loadout={body:equip.body,helmet:equip.helmet};
  actor.bagBulk=equip.backpack ? itemDef(equip.backpack.id).bulk : 0;
  const kg=carriedWeight(inv);
  const stamina=1-skillLevel(profile.skills?.endurance || 0,'endurance')*.035;
  actor.burden=(1+Math.max(0,kg-MOVE.FREE_KG-skillLevel(profile.skills?.strength || 0,"strength"))*MOVE.DRAIN_PER_KG)*stamina*equipmentDrain(equip);
  const challenge=games.find(g=>g.name===mode && g.id!=='drive');
  const lights=mode==='Switchback' || mode==='Lit movers', precise=mode==='Deadeye';
  const seconds=mode==='60 s drill'?60:lights || mode==='20 s drill'?20:0, timed=seconds>0, moving=!['Paper','Steel','Deadeye','Switchback'].includes(mode), quick=mode==='Fast movers'?1.9:1, steel=mode!=='Paper';
  const targets=[];
  for(const distance of challenge ? [8] : level ? [10,25,50] : [10,25]) {
    // Stagger rows so a near plate doesn't catch every shot at a far one.
    const offsets=challenge ? [-3.5,0,3.5] : distance===10 ? [-5,0,5] : distance===25 ? [-7,2.5,7] : [-2.5,4,7.5];
    for(const offset of offsets) {
      const a=addActor(world,makeActor({id:targets.length+2,x:start.x+distance,y:start.y+offset}));
      targets.push({a,distance,base:a.y,flash:0});
    }
  }
  const score={gains:{},reloads:0,shots:0,hits:0,points:0,metres:0,left:timed?seconds:null,ended:false};
  let firstTick=null, finishAt=Infinity, next=1;
  if(lights) targets.forEach((t,i)=>t.lit=i===next);
  const hooks={
    onFire(a,cmd) {
      if(firstTick===null) firstTick=world.tick;
      score.shots++;
      if(precise && score.shots===10) finishAt=world.tick+Math.ceil(.3*SIM.HZ);
      const from=world.projectiles.length;
      onFire(raid,a,cmd);
      // Pellets of a single shell share a score, even across simulation ticks.
      const group={best:0,id:a.weapon.id};
      for(let i=from;i<world.projectiles.length;i++) world.projectiles[i].group=group;
    },
    onSegment:onSegment(raid),onProjectileEvent:onProjectileEvent(raid),
    onActorHit(target,p) {
      const plate=targets.find(t=>t.a===target);
      if(!plate) return;
      if (!p.group.best && (!lights || plate.lit)) gunXP(score.gains,p.group.id,'hit',bonus);
      if(lights) {
        if(!plate.lit || p.group.best) return;
        p.group.best=1;
        score.hits++; score.points++;
        plate.lit=false;
        next=(next+1+Math.floor(world.rng.next()*2))%targets.length;
        targets[next].lit=true;
      }
      const off=Math.abs((target.x-p.x)*p.dy-(target.y-p.y)*p.dx);
      const points=Math.max(1,10-Math.floor(10*off/BODY.RADIUS));
      if(!p.group.best) score.hits++;
      if(!lights) score.points+=Math.max(0,points-p.group.best);
      p.group.best=Math.max(points,p.group.best);
      score.metres=Math.round(Math.hypot(target.x-p.shotX,target.y-p.shotY)+.45);
      plate.flash=world.tick+6;
      const event={x:p.x,y:p.y,z:0,dir:Math.atan2(-p.dy,-p.dx),mine:true};
      raid.events.push({...event,kind:EVENT.HIT,blocked:steel,practice:true},
        {...event,kind:EVENT.IMPACT,mat:steel?MAT.SHEET:MAT.PLYWOOD,strength:1});
    },
  };
  return { actor,world,inv,kg,mode,targets,score,steel,challenge,
    toss(args) {
      if (score.ended) return 'Drill complete';
      return swapping ? 'Changing weapons' : toss(world,actor,args);
    },
    get swapping() { return swapping; },
    switchTo(slot) {
      if(!WEAPON_SLOTS.includes(slot) || !equip[slot] || slot===actor.hand) return;
      if(swapping || score.ended) return;
      actor.weapon.reloading=0;
      swapping=switchAction(actor,slot,equip[slot]);
      actor.busy=actor.changingMag=true;
    },
    toggleMode() {
      const w=actor.weapon, modes=weapon(w.id).modes;
      w.mode=modes[(modes.indexOf(w.mode)+1)%modes.length];
    },
    tick(cmd) {
      if(score.ended) return [];
      if(moving) for(const [i,t] of targets.entries())
        t.a.y=t.base+1.8*Math.sin(world.tick*SIM.DT*1.45*quick+i*2);
      raid.events.length=0;
      const gun=actor.weapon, before=gun.mag;
      stepWorld(world,a=>a===actor && (!precise || score.shots<10) ? cmd : null,SIM.DT,hooks);
      if (gun.mag>before) {
        score.reloads++;
        gunXP(score.gains,gun.id,weapon(gun.id).shellTime?'shell':'mag',bonus);
      }
      if(swapping && advanceSwitch(actor,swapping,SIM.DT,slot=>{
        actor.hand=slot; actor.weapon=equip[slot]; actor.weapon.cooldown=0; access();
      })) {
        swapping=null;
        actor.busy=actor.changingMag=false;
      }
      if(world.tick>=finishAt) score.ended=true;
      stepThrows(raid, a => {
        const plate=targets.find(t=>t.a===a);
        if (plate) { plate.flash=world.tick+8; score.plates=(score.plates || 0)+1; }
      });
      if(timed && firstTick!==null) {
        score.left=Math.max(0,seconds-(world.tick-firstTick)*SIM.DT);
        score.ended=score.left===0;
      }
      for(const e of raid.events) {
        e.mine=true;
        if(e.kind===EVENT.IMPACT) e.strength ??= 1;
      }
      return raid.events;
    },
  };
}

// Both clocks interpret each input identically, including changes between ticks.
export function drillInput(sim,[op,y,aim,buttons]) {
  if (op==='mode') sim.toggleMode();
  else if (op==='swap') sim.switchTo(y);
  else if (op==='throw') return sim.toss({kind:y,angle:aim,distance:buttons});
  else if (typeof op==='number') return sim.tick(sanitiseCommand({mx:op,my:y,aim,buttons},sim.world.tick));
}
