import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Builder,THREE as T,matrixAt} from '../client/render/surface.js';
import {stations} from '../client/render/shelterKit.js';
import {PROJECTS} from '../shared/data/projects.js';
import {rooms} from '../client/render/shelterRooms.js';
import {joinery,lodgeDetails} from '../client/render/shelterJoinery.js';
import {makeRng} from '../shared/core/rng.js';
import {originalLevels,expansion} from '../client/render/shelterExpansion.js';

// Orthographic shelter camera at the smaller of the two game resolutions.
// Rasterise the kit at full buildout to catch a distinct but entirely hidden
// addition, such as a display tucked behind the press ram.
const source=readFileSync(new URL('../client/render/shelter.js',import.meta.url),'utf8');
const numbers=pattern=>source.match(pattern)[1].split(',').map(Number);
const [w]=numbers(/innerWidth<900\?(\d+):1870/),h=Math.round(w*760/1100);
const [span]=numbers(/const frame = ([0-9.]+),/);
const cam=new T.OrthographicCamera(-span/2,span/2,span*380/1100,-span*380/1100,.5,70);
cam.position.set(...numbers(/cam\.position\.set\(([^)]+)\)/));
cam.lookAt(...numbers(/cam\.lookAt\(([^)]+)\)/));
cam.updateMatrixWorld();
const v=new T.Vector3();
const fine=new T.CylinderGeometry(1,1,1,8),tube=new T.CylinderGeometry(1,1,1,16);
const stud=new T.SphereGeometry(1,7,4),orb=new T.SphereGeometry(1,14,9);
const b=new Builder();
const tools={
 box:(...a)=>b.box(...a),lit:(...a)=>b.box(...a),bar:(...a)=>b.limb(...a),light(){},shine(){},
 tube:(x,y,z,r,h,c)=>b.add(r<.082?fine:tube,matrixAt(x,y+h/2,z,r,h,r),c),
 round:(x,y,z,d,h,r,c,a=0,tilt=0)=>b.add(Math.max(d,h,r)<.121?stud:orb,
  tilt?new T.Matrix4().makeRotationX(tilt).scale(new T.Vector3(d,h,r)).setPosition(x,y,z):matrixAt(x,y,z,d,h,r,a),c)
};
const depth=new Float64Array(w*h).fill(Infinity),tag=new Uint16Array(w*h);
function draw(start,id){
 const positions=b.p,i=b.i;
 const vertices=new Map();
 function project(k){
  if(!vertices.has(k)){
   v.fromArray(positions,k*3).project(cam);
   vertices.set(k,[(v.x+1)*w*.5,(1-v.y)*h*.5,v.z]);
  }
  return vertices.get(k);
 }
 for(let n=start;n<i.length;n+=3){
  const [ax,ay,az]=project(i[n]),[bx,by,bz]=project(i[n+1]),[cx,cy,cz]=project(i[n+2]);
  const den=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);
  if(Math.abs(den)<1e-9)continue;
  const x0=Math.max(Math.ceil(Math.min(ax,bx,cx)),0),x1=Math.min(Math.max(ax,bx,cx),w-1);
  const y0=Math.max(Math.ceil(Math.min(ay,by,cy)),0),y1=Math.min(Math.max(ay,by,cy),h-1);
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
   const a=((by-cy)*(x-cx)+(cx-bx)*(y-cy))/den,p=((cy-ay)*(x-cx)+(ax-cx)*(y-cy))/den;
   if(a<0||p<0||a+p>1)continue;
   const z=a*az+p*bz+(1-a-p)*cz,index=y*w+x;
   if(z<depth[index]){depth[index]=z;tag[index]=id;}
  }
 }
}
const full=originalLevels(Object.fromEntries(PROJECTS.map(s=>[s.id,5])));
stations(tools,full);
rooms(tools,full,makeRng(711));
joinery(tools);
lodgeDetails(tools);
draw(0,0);
// The expansion appends each stage after the preceding geometry. Skip
// the old prefix already drawn, so only this tier earns pixel coverage.
let stages=0,minimum=Infinity;
const priorIndices=new Map();
for(let tier=3;tier<=5;tier++){
 const list=[];
 for(const {id} of PROJECTS){
  if(tier<=full[id])continue;
  const prior=priorIndices.get(id)??0;
  const start=b.i.length;
  expansion(tools,{[id]:tier});
  priorIndices.set(id,b.i.length-start);
  draw(start+prior,++stages);
  list.push([id,stages]);
 }
 const counts=new Uint32Array(stages+1);
 for(const index of tag)counts[index]++;
 for(const [id,key] of list){
  // The full-width shelving run needs enough visible area to read as
  // storage. Merely seeing the lids of crates behind another rack fails.
  const threshold=id==='shelves'?1500:id.startsWith('rn-')?100:125;
  minimum=Math.min(minimum,counts[key]);
  assert(counts[key]>=threshold,id+' tier '+tier+' visible pixels '+counts[key]);
 }
}
assert.equal(stages,62);
console.log('All',stages,'upgrades visible at',w,'×',h,'with at least',minimum,'new pixels each.');
