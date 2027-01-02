import { headsetOf } from '../items/headsets.js';
import { wearEffect } from '../items/lineSupply.js';
import { FIRE_BOTTLE as FIRE, SIM } from '../tuning.js';
import { GRENADES, throwKinds, effectOf, trajectory, along, cloudRadius, obscured } from './throws.js';
import { consume, carriedGrids } from '../items/inventory.js';
import { wallsOf, indoors } from '../world/floors.js';
import { castRay, lineOfSight } from './grid.js';
import { makeSound, NOISE, CONTACT, landingSound } from './sound.js';
import { damagePart } from './health.js';
import { PART } from '../items/body.js';

export function toss(world,a,{kind,angle,distance},inv) {
  if (!throwKinds.includes(kind) || !Number.isFinite(angle) || !Number.isFinite(distance) || distance<1)
    return 'Choose a grenade and aim first';
  if (!a.alive || a.busy || a.weapon?.reloading || a.throwReady>world.tick) return 'Hands busy';
  if (inv && !consume(carriedGrids(inv),'g-'+kind,1)) return 'No '+kind+' grenades';
  a.throwReady=world.tick+Math.ceil(SIM.HZ*.95);
  const path=trajectory(world.map,a,angle,distance);
  (world.thrown ??= []).push({ ...path, kind, owner:a.id, start:world.tick, age:0, released:false });
  return null;
}

function burst(raid,g,practice,pulse=false) {
  const {world}=raid, {radius}=GRENADES[g.kind], grid=wallsOf(world.map,g.z);
  // The bang comes from the landing point and is audible even to the thrower.
  const effect=effectOf(g.kind);
  if(effect==='alarm')return;
  if(effect==='decoy'){
    world.sounds.push(makeSound(NOISE.GUNSHOT,g.x,g.y,g.z,38,-1,world.tick));
    return;
  }
  if(!pulse)world.sounds.push({...makeSound(NOISE.BLAST,g.x,g.y,g.z,effect==='smoke'?16:64,-1,world.tick),tag:({smoke:1,flash:2,fire:3,flare:4})[effect]||0});
  if(effect==='smoke'||effect==='flare')return;
  for (const a of world.actors.values()) {
    if (!a.alive || a.z!==g.z) continue;
    const dx=a.x-g.x,dy=a.y-g.y,d=Math.hypot(dx,dy);
    if (d>=radius || !lineOfSight(grid,g.x,g.y,a.x,a.y)) continue;
    const power=1-d/radius;
    if(!pulse)a.ears=Math.min(1,(a.ears||0)+power*1.4*(1-headsetOf(a.inv?.equip).guard));
    if(!pulse&&a.ears)a.ringIn=Math.max(a.ringIn||0,1+power*3);
    if (effect==='flash') {
      if (obscured(a,g,a.clouds)) continue;
      const facing=Math.cos(a.aim-Math.atan2(-dy,-dx));
      a.dazzled=Math.max(a.dazzled || 0,(.4+2.2*power)*(facing < 0 ? .36 : 1)*(1-wearEffect(a.inv?.equip,'eyes'))*(a.nvg?1.6:1));
      continue;
    }
    if (practice) { practice(a,power); continue; }
    if (!a.health) continue;
    const amount=(effect==='fire'?11:115)*power*(a.inv?.equip?.body?.durability > 0 ? .8 : 1);
    const wound=damagePart(a.health,PART.THORAX,amount,world.rng);
    raid.recordHit(raid,a,{ ownerId:g.owner, weaponId:g.device || 'g-'+g.kind, shotX:g.fromX, shotY:g.fromY,
      dx,dy,blast:true },a.x,a.y,true,{...wound,damage:wound.dealt});
  }
}

export function fireLife(sheltered,{rain=0,snow=0}={}) {
  if(sheltered)return FIRE.INDOORS;
  return FIRE.DRY-Math.min(1,Math.max(rain,snow))*(FIRE.DRY-(rain>snow?FIRE.RAIN:FIRE.SNOW));
}
export function stepThrows(raid,practice) {
  const {world}=raid;
  if (!world.thrown?.length && !world.resolvingFlash) return;
  world.resolvingFlash=false;
  const clouds=[];
  for (const g of world.thrown) {
    g.age=(world.tick-g.start)*SIM.DT;
    // Only toss() sets this flag. Device pulses share the same effects
    // array but never passed through a thrower's hands. Emit after tick reset.
    if (g.released===false) {
      g.released=true;
      world.sounds.push(makeSound(NOISE.THROW,g.fromX,g.fromY,g.z,8,g.owner,world.tick));
    }
    // Placed sensors, beacons and smoke pots get a short set-down
    // without a throw. Remote drone detonations never hit the ground.
    if ((g.released || g.tool) && !g.landed && g.age>=g.flight) {
      g.landed=true;
      const shell=g.tool ? CONTACT.DROP : effectOf(g.kind)==='frag' ? CONTACT.FRAG : CONTACT.CAN;
      world.sounds.push(landingSound(world,g,shell,g.blocked));
    }
    const since=g.age-GRENADES[g.kind].fuse;
    if (since<0) continue;
    const effect=effectOf(g.kind);
    if(g.kind==='bottle' && g.life==null) {
      const f=world.map.floors[g.z];
      const inside=f.basement||indoors(f,g.x,g.y,f.w);
      g.life=fireLife(inside,raid.murk?.look(world.tick*SIM.DT,raid.squallEnd));
    }
    if(since>=(g.life??GRENADES[g.kind].life))continue;
    if(!g.burst){
      g.burst=true;g.next=world.tick;
      burst(raid,g,practice);
    }else if((effect==='fire'||effect==='decoy') && world.tick-g.next>=SIM.HZ*(effect==='fire'?.5:1)){
      g.next=world.tick;
      burst(raid,g,practice,true);
    }
    if(effect==='alarm' && !g.triggered){
      const grid=wallsOf(world.map,g.z);
      for(const a of world.actors.values()){
        if(!a.alive || a.id===g.owner || a.z!==g.z || Math.hypot(a.vx,a.vy)<.2 ||
            Math.hypot(a.x-g.x,a.y-g.y)>GRENADES[g.kind].radius || !lineOfSight(grid,g.x,g.y,a.x,a.y))continue;
        g.triggered=true;
        world.sounds.push({...makeSound(NOISE.POWER,g.x,g.y,g.z,36,-1,world.tick),tag:1});
        break;
      }
    }
    if (effect==='smoke' && cloudRadius(since)>0) clouds.push({ x:g.x,y:g.y,z:g.z,radius:cloudRadius(since) });
  }
  world.thrown=world.thrown.filter(g=>g.age<GRENADES[g.kind].fuse+(g.life??GRENADES[g.kind].life));
  for (const a of world.actors.values()) {
    a.clouds=clouds;
    if (a.dazzled>0) {
      a.dazzled=Math.max(0,a.dazzled-SIM.DT);
      world.resolvingFlash ||= a.dazzled>0;
    }
  }
}

// Send the current visible point only. Other players cannot learn the
// thrower's origin, future landing point or identity from this effect.
export function throwView(world,me) {
  if (!world.thrown?.length && !me.dazzled) return null;
  const items=[],grid=wallsOf(world.map,me.z);
  for (const g of world.thrown) {
    if (g.z!==me.z) continue;
    const p=along(g,g.age/g.flight);
    if (Math.hypot(p.x-me.x,p.y-me.y)>40 || !lineOfSight(grid,me.x,me.y,p.x,p.y)) continue;
    if (effectOf(g.kind)!=='smoke' && obscured(me,p,me.clouds)) continue;
    items.push({ ...p,...(g.tool?{tool:g.tool}:{}),kind:g.kind,age:g.age,...(g.life?{life:g.life}:{}) });
  }
  return items.length || me.dazzled ? {items,flash:me.dazzled || 0} : null;
}

export function evade(world,a,cmd) {
  if (a.dazzled>0) return true;
  if (!world.thrown?.length) return false;
  for (const g of world.thrown) {
    if (g.burst || g.z!==a.z || !['fire','frag','flash'].includes(effectOf(g.kind)) || g.age<g.flight*.8) continue;
    const p=along(g,g.age/g.flight), d=Math.hypot(a.x-p.x,a.y-p.y);
    if (d>GRENADES[g.kind].radius+.65) continue;
    const grid=wallsOf(world.map,a.z);
    if (!lineOfSight(grid,a.x,a.y,p.x,p.y) || obscured(a,p,a.clouds)) continue;
    const away=Math.atan2(a.y-p.y,a.x-p.x);
    let best=-1;
    for (const turn of [0,.8,-.8,1.5,-1.5]) {
      const angle=away+turn,x=Math.cos(angle),y=Math.sin(angle);
      const score=castRay(grid,a.x,a.y,x,y,3).dist+.7*Math.cos(turn);
      if (score>best) { best=score; cmd.aim=angle; cmd.mx=x; cmd.my=y; }
    }
    return true;
  }
  return false;
}
