import { boltCycles, rifleBrass } from './rifleEffects.js';
// Local cosmetic effects only. Coordinates follow the simulation (x,y,floor)
// with height in world metres. The same contact drives the picture and sound.
import { WEAPONS } from '../shared/items/weapons.js';
import { matAtWorld } from '../shared/sim/grid.js';
import { MAT, isSolid } from '../shared/sim/materials.js';
import { ground, gunHeight } from '../shared/sim/anatomy.js';
import { surfaceAt } from '../shared/world/floors.js';
import { footSurface } from '../shared/world/day.js';

const hinged=new Set(['shotgun-farm','shotgun-heath','shotgun-twin','shotgun-stub']);
const bolt=new Set(['rifle-cirque','rifle-ash',...Object.keys(boltCycles)]);
export function mechanism(def){
  if(def.cylinder)return 'cylinder';
  if(hinged.has(def.id))return 'hinge';
  if(bolt.has(def.id))return 'bolt';
  if(def.shellTime && def.id!=='shotgun-weir')return 'pump';
  return 'auto';
}

const contacts={
  snow:[.02,.09],grass:[.09,.28],gravel:[.19,.36],wood:[.31,.60],
  metal:[.44,.71],tile:[.40,.69],road:[.31,.55],rock:[.33,.48]
};
const hitSurface=m=>m===MAT.SHEET || m===MAT.FENCE?'metal':m===MAT.TREE || m===MAT.PLYWOOD?'wood':'rock';
const fixed=1/120;
export function casePool(limit,hit,random=Math.random) {
  const cases=[],spent=new Map();
  let lag=0,opening=null;
  function reset(){cases.length=0;spent.clear();opening=null;lag=0;}
  function eject(a,map,climate,def,action,delay){
    if(cases.length>=limit)cases.shift();
    const loose=action==='hinge'||action==='cylinder';
    const shell=def.pellets>1, pistol=!!def.sidearm;
    const angle=a.aim+(loose?2.55:1.84)+(random()-.5)*(loose?1.6:.67);
    const speed=loose?.37+random()*.78:1.53+random()*1.12;
    const brass=rifleBrass[def.calibre];
    const radius=shell?.016:pistol?.009:(brass?.radius ?? .011);
    const length=shell?.091:pistol?.042:(brass?.length ?? .069);
    const c={x:a.x,y:a.y,z:a.z,h:gunHeight(map,a)-(loose?.16:0),
      vx:Math.cos(angle)*speed+(a.vx||0)*.38,vy:Math.sin(angle)*speed+(a.vy||0)*.38,
      vh:loose?-.32:1.1+random()*1.05,tilt:random()*3,spin:14+random()*23,
      yaw:angle,delay,life:11+random()*7,rest:false,bounces:0,
      def,shell,radius,length,climate};
    // Ejection port just off the shoulder. Don't start beyond a close wall.
    const dx=Math.cos(a.aim)*(loose?.19:.28)-Math.sin(a.aim)*.13;
    const dy=Math.sin(a.aim)*(loose?.19:.28)+Math.cos(a.aim)*.13;
    const g=map.floors[a.z].walls;
    for(let i=0;i<6;i++){
      if(isSolid(matAtWorld(g,c.x+dx/6,c.y+dy/6)))break;
      c.x+=dx/6;c.y+=dy/6;
    }
    cases.push(c);
  }
  // Called on weapon ticks, never on render frames. Retain only cases we
  // saw fired. A partially loaded weapon may simply have empty chambers.
  function observe(a,map,climate){
    const w=a?.weapon,def=WEAPONS[w?.id];
    if(!def || !map?.floors?.[a.z]){opening=null;return;}
    const key=w.uid||w.id, action=mechanism(def);
    if(!w.reloading || opening!==key)opening=null;
    if(action==='cylinder'||action==='hinge'){
      if(w.justFired)spent.set(key,Math.min(def.magSize,(spent.get(key)||0)+1));
      if(w.reloading>0 && !opening){
        const n=spent.get(key)||0;
        for(let i=0;i<n;i++)eject(a,map,climate,def,action,.075+i*.024);
        spent.delete(key);opening=key;
      }
    }else if(w.justFired){
      const delay=action==='bolt'?(boltCycles[def.id]?.eject ?? .42):action==='pump'?Math.min(.29,22/def.rpm):.018;
      eject(a,map,climate,def,action,delay);
    }
  }
  function advance(c,map,listener){
    const grid=map.floors[c.z].walls;
    c.vh-=9.81*fixed;
    c.h+=c.vh*fixed;
    c.tilt+=c.spin*fixed;c.yaw+=c.spin*fixed*.38;
    // Even on a long frame each substep is only a few centimetres.
    const x=c.x+c.vx*fixed,y=c.y+c.vy*fixed;
    let wall=matAtWorld(grid,x,c.y);
    if(isSolid(wall))c.vx*=-.43;
    else {c.x=x;wall=MAT.OPEN;}
    const m=matAtWorld(grid,c.x,y);
    if(isSolid(m)){wall=m;c.vy*=-.43;}else c.y=y;
    if(wall!==MAT.OPEN && !c.wall && listener?.z===c.z)hit(c,hitSurface(wall),.38,listener);
    c.wall=wall!==MAT.OPEN;
    const floor=ground(map,c)+c.radius;
    if(c.h>floor || c.vh>=0)return;
    c.h=floor;
    const surface=footSurface(map.id,surfaceAt(map,c.x,c.y,c.z),c.climate);
    const [bounce,slide]=contacts[surface]||contacts.road;
    if(listener?.z===c.z && c.bounces<3)hit(c,surface,Math.min(1,-c.vh/4.2),listener);
    c.vh*=-bounce*(c.shell?.73:1);
    c.vx*=slide;c.vy*=slide;c.spin*=.5;
    if(++c.bounces>=4 || c.vh<.38){
      c.rest=true;c.tilt=Math.PI/2;
    }
  }
  function update(dt,map,listener){
    if(!cases.length)return;
    lag+=Math.min(.2,Math.max(0,dt));
    const n=Math.floor(lag/fixed);lag-=n*fixed;
    for(let i=cases.length-1;i>=0;i--){
      const c=cases[i];
      if((c.life-=dt)<=0 || !map?.floors?.[c.z]){cases.splice(i,1);continue;}
      for(let j=0;j<n && !c.rest;j++){
        if(c.delay>0)c.delay-=fixed;
        else advance(c,map,listener);
      }
    }
  }
  return {cases,reset,observe,update};
}
