import { leverCycles, boltCycles, pumpCycles, firingCycle, caseProfiles } from './rifleEffects.js';
// Local cosmetic effects only. Coordinates follow the simulation (x,y,floor)
// with height in world metres. The same contact drives the picture and sound.
import { RELEASE, CYCLE, reloadTime } from './reloadMotion.js';
import { reloadFactor, rackDelay } from '../shared/sim/weapon.js';
import { WEAPONS } from '../shared/items/weapons.js';
import { matAtWorld } from '../shared/sim/grid.js';
import { MAT, isSolid } from '../shared/sim/materials.js';
import { ground, gunHeight } from '../shared/sim/anatomy.js';
import { surfaceAt } from '../shared/world/floors.js';
import { footSurface } from '../shared/world/day.js';


export function mechanism(def){
  if(def.cylinder)return 'cylinder';
  if(!firingCycle(def.id))return 'hinge';
  if(leverCycles[def.id])return 'lever';
  if(boltCycles[def.id])return 'bolt';
  if(pumpCycles[def.id])return 'pump';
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
  let lag=0,opening=null,peers=new WeakMap(),frame=0;
  function reset(){cases.length=0;spent.clear();peers=new WeakMap();opening=null;lag=0;}
  function eject(a,map,climate,def,action,delay,peer){
    if(cases.length>=limit)cases.shift();
    const loose=action==='hinge'||action==='cylinder';
    const profile=caseProfiles[def.calibre];
    const shell=profile?.hull ?? (def.pellets>1);
    const angle=a.aim+(loose?2.55:1.84)+(random()-.5)*(loose?1.6:.67);
    const speed=loose?.37+random()*.78:1.53+random()*1.12;
    const radius=profile?.radius ?? (shell?.016:def.sidearm?.009:.011);
    const length=profile?.length ?? (shell?.091:def.sidearm?.042:.069);
    const c={side:angle-a.aim,speed,
      vh:loose?-.32:(action==='lever'?1.84:1.1)+random()*1.05,tilt:random()*3,spin:14+random()*23,
      delay,life:48+random()*22,rest:false,bounces:0,
      def,shell,radius,length,climate};
    position(c,a,map,loose);
    if(peer){
      c.remote=true;c.enemy=!!peer.a.enemyGun;c.source=peer;c.contact=peer.contact;
    }else c.key=a.weapon.uid||def.id;
    c.loose=loose;
    cases.push(c);
  }
  function position(c,a,map,loose,port){
    c.x=a.x;c.y=a.y;c.z=a.z;
    c.h=gunHeight(map,a)-(loose?.16:0);
    c.yaw=a.aim+c.side;
    c.vx=Math.cos(c.yaw)*c.speed+(a.vx||0)*.38;
    c.vy=Math.sin(c.yaw)*c.speed+(a.vy||0)*.38;
    // Ejection port just off the shoulder. Don't start beyond a close wall.
    const socket=port && Math.hypot(port.x-a.x,port.z-a.y)<1.2;
    if(socket)c.h=port.y;
    const dx=socket?port.x-a.x:Math.cos(a.aim)*(loose?.19:.28)-Math.sin(a.aim)*.13;
    const dy=socket?port.z-a.y:Math.sin(a.aim)*(loose?.19:.28)+Math.cos(a.aim)*.13;
    const g=map.floors[a.z].walls;
    const steps=Math.max(6,Math.ceil(Math.hypot(dx,dy)*12));
    for(let i=0;i<steps;i++){
      if(isSolid(matAtWorld(g,c.x+dx/steps,c.y+dy/steps)))break;
      c.x+=dx/steps;c.y+=dy/steps;
    }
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
        // The action opens at the end of the initial wrist roll. A dry
        // trigger adds time at the tail, not during opening.
        const rack=rackDelay(w);
        const openingTime=Math.max(0,w.reloading-rack)*reloadFactor(a)*RELEASE/(rack?CYCLE:1);
        for(let i=0;i<n;i++)eject(a,map,climate,def,action,openingTime+i*.024);
        spent.delete(key);opening=key;
      }
    }else if(w.justFired){
      const delay=firingCycle(def.id).eject;
      eject(a,map,climate,def,action,delay);
    }
  }
  // Shared by the raid and range. The shooter owns the port and spent
  // chambers. Only the listener owns the stereo position of a contact.
  function teammate(rig,a,id,shots,map,climate,contact){
    const def=WEAPONS[id];
    if(!def || !map?.floors?.[a.z])return;
    let peer=peers.get(rig);
    if(!peer || peer.id!==id || peer.frame<frame-1 || peer.a.z!==a.z){
      peer={rig,id,spent:0};
      peers.set(rig,peer);
    }
    peer.a=a;peer.frame=frame;peer.contact=contact;
    const action=mechanism(def);
    const loose=action==='hinge'||action==='cylinder';
    if(shots)for(const shot of shots){
      if(shot.tick<=(peer.last??-1))continue;
      peer.last=shot.tick;
      if(loose)peer.spent=Math.min(def.magSize,peer.spent+1);
      else eject(a,map,climate,def,action,firingCycle(id).eject,peer);
    }
    const pose=a.gesture;
    if(peer.spent && (pose?.kind==='shell'||pose?.kind==='reload') && reloadTime(pose)>=RELEASE){
      for(let i=0;i<peer.spent;i++)eject(a,map,climate,def,action,fixed+i*.024,peer);
      peer.spent=0;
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
  function update(dt,map,listener,rig){
    const current=frame++;
    if(!cases.length)return;
    lag+=Math.min(.2,Math.max(0,dt));
    const n=Math.floor(lag/fixed);lag-=n*fixed;
    for(let i=cases.length-1;i>=0;i--){
      const c=cases[i];
      if((c.life-=dt)<=0 || !map?.floors?.[c.z]){cases.splice(i,1);continue;}
      // Stop queued extractions when the rig disappears or changes gun.
      // Enemy cases also expire with sight so they cannot keep drawing
      // or generating contacts once the shooter has left the view.
      const peer=c.source;
      if(peer && (peer.frame!==current || peers.get(peer.rig)!==peer || peer.a.z!==c.z)){
        cases.splice(i,1);continue;
      }
      if(!peer && c.loose && c.delay>0 && listener){
        const w=listener.weapon;
        if(!w?.reloading || (w.uid||w.id)!==c.key){
          // Cancelled before the case cleared. Keep it for the next opening.
          spent.set(c.key,Math.min(c.def.magSize,(spent.get(c.key)||0)+1));
          cases.splice(i,1);
          continue;
        }
      }
      for(let j=0;j<n && !c.rest;j++){
        if(c.delay>0){
          c.delay-=fixed;
          // A walking shooter can move several steps during a manual cycle.
          // Release at the current port, once, before the first visible frame.
          if(c.delay<1e-8){
            c.delay=0;
            const w=listener?.weapon;
            if(peer){
              position(c,peer.a,map,c.loose,peer.rig.port?.(peer.id));
              if(!c.enemy)c.source=null;
            }else if(w && (w.uid||w.id)===c.key && map.floors[listener.z])
              position(c,listener,map,c.loose,rig?.port?.(w.id));
          }
        }else advance(c,map,listener);
      }
    }
  }
  return {cases,reset,observe,teammate,update};
}
