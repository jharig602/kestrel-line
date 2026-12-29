import { SIM } from '../shared/tuning.js';
import { EVENT,S2C } from '../shared/net/protocol.js';
import { bandAt,MINES,SNIPERS } from '../shared/world/border.js';
import { PART } from '../shared/items/body.js';
import { damagePart } from '../shared/sim/health.js';
import { makeSound,NOISE } from '../shared/sim/sound.js';
import { GRENADES } from '../shared/sim/throws.js';

function report(raid,a,mine,warning=false){
  const {world}=raid,{x,y,z}=a;
  const north=y<Math.min(x,raid.map.w-x,raid.map.h-y);
  const dx=north?.23:x<raid.map.w/2?1:-1,dy=north?1:.26;
  const shotX=x-dx*6,shotY=y-dy*6;
  if(mine){
    // A pressure mine detonates under the trespasser. Reuse the existing
    // replicated blast animation, without a second grenade damage pass.
    const start=world.tick-Math.ceil(GRENADES.frag.fuse*SIM.HZ);
    (world.thrown??=[]).push({kind:'frag',x,y,z,fromX:x,fromY:y,flight:.1,height:0,start,age:GRENADES.frag.fuse,burst:true,owner:-1});
    world.sounds.push(makeSound(NOISE.BLAST,x,y,z,64,-1,world.tick));
  }else{
    world.sounds.push(makeSound(NOISE.GUNSHOT,shotX,shotY,z,75,-1,world.tick));
    raid.events.push({kind:EVENT.SHOT,x:shotX,y:shotY,z,x2:x+(warning?.85:0),y2:y,tracer:true,shooterId:-1,first:true});
    if(warning)return;
  }
  // Fatal border hits bypass the squad revive grace period. A grazed
  // player can still get back across the line and treat the injury.
  const fatal=mine||a.perimeter.hit;
  if(fatal){a.health.mercy=false;a.health.grace=0;}
  const wound=damagePart(a.health,PART.THORAX,fatal?999:38,world.rng,{blunt:true});
  const info=raid.recordHit(raid,a,{ownerId:-1,shotX:mine?x:shotX,shotY:mine?y:shotY,dx,dy,blast:mine},x,y,true,
    {...wound,damage:wound.dealt});
  if(info.killed){
    Object.assign(a.killer,{name:mine?'Border mine':a.perimeter.sector?'Sector sniper':'Perimeter sniper',kind:mine?'landmine':'sniper',border:mine?'mine':a.perimeter.sector?'sector':'sniper'});
  }
}

// Only the host decides when to fire. A return to safety resets exposure.
// The outer collision limit lies beyond even a sprint through both hits.
export function stepBorder(raid){
  if(!raid.map.grid.border&&!raid.map.land)return;
  for(const a of raid.world.actors.values()){
    if(!a.alive||!a.health)continue;
    // A player scavenger carries a role-specific limit. It never alters
    // the shared grid or the hazards along the outer perimeter.
    const over=a.sector?a[a.sector.axis]-a.sector.edge:-1;
    const sector=over>=0;
    const cell=sector?SNIPERS:a.z===0?bandAt(raid.map.grid,a.x,a.y):0;
    if(!cell){a.perimeter=null;continue;}
    const kind=cell&3,depth=sector?over:cell>>2,mine=kind===MINES;
    if(!a.perimeter||a.perimeter.kind!==kind||a.perimeter.sector!==sector){
      a.perimeter={kind,sector,at:raid.world.tick,hit:false};
      raid.drivers.get(a.id)?.conn?.send({t:S2C.NOTE,text:(mine?'Minefield':sector?'Contractor zone · Sniper fire':'Sniper fire')+' · Turn back now'});
      if(!mine)report(raid,a,false,true);
    }
    const state=a.perimeter,seconds=(raid.world.tick-state.at)/SIM.HZ;
    if(mine){
      if(depth>=3||seconds>=1.6)report(raid,a,true);
    }else if(state.hit){
      if(depth>=8||seconds>=2.35)report(raid,a,false);
    }else if(depth>=4||seconds>=1.2){
      report(raid,a,false);state.hit=true;
    }
  }
}
