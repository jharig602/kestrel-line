import { THREE, Builder, matrixAt } from './surface.js';
import { evidenceSites, PERSONAL_REQUESTS } from '../../shared/world/evidenceSites.js';
import { west } from './personalWest.js';
import { east } from './personalEast.js';
import { north } from './personalNorth.js';

const art={...west,...east,...north}, layouts=new WeakMap();
const requests=new Set(PERSONAL_REQUESTS.map(q=>q.id));
export function personalSites(world){
  const map=world.baseMap||world;
  if(!layouts.has(map)){
    const sites=new Map();
    if(map.land?.entries)for(const [id,{box,at}] of evidenceSites(map).sites){
      if(!requests.has(id)||!art[id])continue;
      const [name,draw]=art[id];
      sites.set(box.id,{id,box,at,name,draw});
    }
    layouts.set(map,sites);
  }
  return layouts.get(map);
}

const hub=new THREE.CylinderGeometry(.5,.5,1,20);
const axes={y:hub,z:hub.clone().rotateX(Math.PI/2),x:hub.clone().rotateZ(Math.PI/2)};
// Static plinths share the floor batch. The removable geometry is a separate
// floor child, so taking a piece never rebuilds a room or alters its collision.
export function buildPersonal(base,{box:c,draw}){
  const part=new Builder(),X=c.x,Z=c.y;
  let b=base;
  const add=(g,x,y,z,w,h,d,color,finish=5,angle=0)=>{
    const uv=b.uv.length;
    b.add(g,matrixAt(X+x,y,Z+z,w,h,d,angle),color,.18);
    b.finish(uv,finish);
  };
  const point=([x,y,z])=>[X+x,y,Z+z];
  draw({
    k:(Math.floor(X)*7+Math.floor(Z)*13+c.z)%6,add,
    box(x,y,z,w,h,d,color,finish=42,angle=0){
      const uv=b.uv.length;
      b.box(X+x,y,Z+z,w,h,d,color,angle,.18);
      b.finish(uv,finish);
    },
    disc(x,y,z,d,h,color,axis='y',finish=5){
      add(axes[axis],x,y,z,axis==='x'?h:d,axis==='y'?h:d,axis==='z'?h:d,color,finish);
    },
    rod(a,end,width,color){b.limb(point(a),point(end),width,color);},
    item(fn){b=part;fn();b=base;}
  });
  return part;
}
