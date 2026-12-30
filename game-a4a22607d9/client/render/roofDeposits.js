// Small, sloped roof fittings shed snow before the slate clears. Sample
// their own curved surfaces. Each vertex rises from beneath the surface as
// the local pack deepens, so the edges move during a partial thaw.
import {Builder,THREE} from './surface.js';
import {lift} from './grade.js';

export function depositGrid(model,rows,columns,loop,point){
  const b=model.deposit??=Object.assign(new Builder(),{load:[]});
  const start=b.p.length/3, stride=loop?columns:columns+1;
  for(let i=0;i<=rows;i++)for(let j=0;j<stride;j++){
    const {base,depth}=point(i/rows,j/columns);
    const [x,y,z]=base;
    b.p.push(x,y,z);
    b.load.push(depth);
    b.n.push(0,1,0);
    const light=.92+.035*Math.cos(6*x-4*z);
    b.c.push(.82*light,.93*light,light);
    b.uv.push(j/columns,i/rows);
    if(i===rows||j===columns)continue;
    const a=start+i*stride+j,c=start+i*stride+(j+1)%stride;
    b.i.push(a,c,a+stride,c,c+stride,a+stride);
  }
}

// One additional mesh per affected building. Reuse its buffers and the
// roof material. Use the regional 0–64 pack scale between weather ticks.
export function fitDeposit(map,b,material){
  const geo=lift(map,b).build();
  const p=geo.attributes.position;
  p.setUsage(THREE.DynamicDrawUsage);
  const mesh=new THREE.Mesh(geo,material);
  mesh.castShadow=mesh.receiveShadow=true;
  mesh.matrixAutoUpdate=false;
  const base=new Float32Array(p.count);
  for(let i=0;i<p.count;i++)base[i]=p.getY(i);
  // Fresh powder is independent of packed snow. At most 5 cm in 32
  // steps keeps the largest single-step rise below 1.6 mm.
  const steps=32;
  let previous=-1;
  function settle(pack,fresh=0){
    const depth=Math.round(Math.min(64,Math.max(0,pack))*4);
    const dust=Math.round(Math.min(1,Math.max(0,fresh))*steps);
    const state=depth*(steps+1)+dust;
    if(previous===state)return;
    previous=state;
    const amount=(1-Math.exp(-depth/92))/(1-Math.exp(-64/23));
    const powder=dust/steps;
    mesh.visible=depth>0||dust>0;
    for(let i=0;i<p.count;i++){
      // Respect the authored falloff at finial collars and shedding edges.
      // Always return to the lifted roof, even after repeated snowfalls.
      const load=b.load[i];
      p.setY(i,base[i]+amount*load+powder*Math.min(.05,.25*load));
    }
    p.needsUpdate=true;
    geo.computeVertexNormals();
    if(geo.boundingBox)geo.computeBoundingBox();
    geo.computeBoundingSphere();
  }
  settle(0);
  return {mesh,settle};
}
