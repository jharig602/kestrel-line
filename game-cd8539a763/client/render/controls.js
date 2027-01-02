import { THREE, Builder, WALL_H } from './surface.js';
import { fixtures, circuitAt, circuitOff } from '../../shared/world/controls.js';

// Fixed rails and cabinet shells share the room's sector batches. Reuse one
// geometry per shutter width and one per switch position for the moving parts.
export function hardware(map,z,props,group,skin,disposables) {
  const cache=new Map(), moving=[], mat=skin();
  disposables.push(mat);
  function part(key,build) {
    if (!cache.has(key)) {
      const b=new Builder();
      build(b);
      const geo=b.build();
      cache.set(key,geo);
      disposables.push(geo);
    }
    return cache.get(key);
  }
  for (const d of fixtures(map).byId.values()) {
    if (d.z!==z) continue;
    const {x,y,horizontal:h,width:w,side}=d;
    const box=(along,up,out,length,height,depth,c)=>
      props.box(x+(h?along:out),up,y+(h?out:along),h?length:depth,height,h?depth:length,c);
    let mesh,on,off;
    if (d.kind==='door') {
      box(0,.012,0,w,.026,.21,'#535954');
      for (const sign of [-1,1]) {
        box(sign*(w/2-.037),0,0,.08,WALL_H,.34,'#273337');
        for (let n=0;n<3;n++) box(sign*(w/2-.04),1.34+n*.18,0,.09,.08,.36,'#ffb13c');
      }
      const geo=part(w,b=>{
        b.box(0,-1.82,0,w-.08,1.82,.17,'#354948');
        b.box(0,-.11,0,w,.12,.36,'#84978c');
        b.box(0,-.02,0,w-.16,.035,.09,'#e6aa50');
        for (let i=0;i<9;i++) b.box(0,-1.78+i*.19,0,w-.12,.155,.2,i%2?'#59716b':'#4b625d');
        b.box(0,-1.86,0,w-.05,.1,.24,'#19262b');
        b.box(0,-1.74,0,w-.12,.045,.218,'#e9a540');
        for (const s of [-1,1]) {
          b.box(0,-1.02,s*.118,.36,.2,.045,'#232d2b');
          b.box(0,-.96,s*.158,.24,.046,.064,'#c5c2a6');
        }
      });
      mesh=new THREE.Mesh(geo,mat);
      mesh.position.set(x,WALL_H,y);
      mesh.rotation.y=h?0:-Math.PI/2;
    } else {
      switchPanel(box,side);
      const lever=switchLever;
      on=part('on',b=>lever(b,true)); off=part('off',b=>lever(b,false));
      mesh=new THREE.Mesh(on,mat);
      mesh.position.set(x,0,y);
      mesh.rotation.y=h?(side>0?0:Math.PI):side*Math.PI/2;
    }
    mesh.castShadow=mesh.receiveShadow=true;
    group.add(mesh);
    moving.push({d,mesh,on,off});
  }
  return moving;
}

export function wireLights(map,z,lights) {
  for (const p of fixtures(map).panels) if (p.z===z)
    lights.push({x:p.x,y:p.y,z,mark:true,up:1.91,colour:[1,.75,.4],power:.72,r:5});
  for (const l of lights) if (!l.exit && !l.emergency) l.circuit=circuitAt(map,l)?.id;
}

// A switch only redraws the rectangle reached by its own lights. Re-evaluate
// contributions from neighbouring circuits there, preserving overlapping pools.
export function updateControls(level,dt,bakeLight) {
  const map=level.map;
  for (const [z,f] of level.floors.entries()) {
    if (f.revision!==map.revision) {
      const changed=map.changed || new Set(), dirty=[];
      for (const m of f.hardware) {
        const active=changed.has(m.d.id);
        if (m.on) m.mesh.geometry=active||map.outage?m.off:m.on;
        else {
          m.target=active?1:.085;
          if (m.active===undefined) m.mesh.scale.y=m.target;
          else if (m.active!==active) f.animating.add(m);
        }
        m.active=active;
      }
      f.refreshDoors?.(changed);
      let spotsChanged=false;
      const tint=f.glowing.geometry.attributes.tint;
      for (const [i,l] of f.lanterns.entries()) {
        const cut=circuitOff(map,l.circuit);
        if (cut===!!l.off) continue;
        l.off=cut;
        l.tint ??= tint.getW(i);
        tint.setXYZW(i,...(cut?[0,0,0]:l.colour),cut?0:l.tint);
        if(l.fixture && f.lampGlass){
          for(let k=l.lensStart;k<l.lensEnd;k++)f.lampGlass.setY(k,cut?0:1);
          f.lampGlass.needsUpdate=true;
        }
        if(l.spot)spotsChanged=true;
        else dirty.push(l);
      }
      if(spotsChanged)level.refreshSpots();
      if(spotsChanged||dirty.length)tint.needsUpdate=true;
      if (dirty.length) {
        bakeLight(map.baseMap,z,f.lanterns,f.mood,f.lamp.value,dirty);
      }
      f.revision=map.revision;
    }
    for (const m of f.animating) {
      const delta=m.target-m.mesh.scale.y;
      m.mesh.scale.y+=Math.sign(delta)*Math.min(Math.abs(delta),dt*5);
      if (Math.abs(delta)<.001) f.animating.delete(m);
    }
  }
}

export function switchPanel(box,side){
      box(0,0,-side*.13,.07,.9,.08,'#303638');
      box(0,.77,-side*.06,.76,1.03,.24,'#25333a');
      box(0,.83,side*.066,.66,.89,.062,'#b8b19a');
      box(0,.94,side*.109,.44,.55,.06,'#273336');
      box(0,1.76,0,.84,.07,.43,'#e7a332');
      for (let i=-1;i<=1;i++) box(i*.18,1.54,side*.114,.09,.086,.06,'#554e40');
}
export function switchLever(b,powered){
        b.box(0,powered?1.31:1.01,.19,.37,.12,.16,powered?'#5be6b0':'#f24831');
        b.box(0,1.84,0,.5,.075,.21,powered?'#5be6b0':'#ff533a');
      }
