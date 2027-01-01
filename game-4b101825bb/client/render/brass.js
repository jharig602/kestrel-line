import {quick} from './temporalInputs.js';
import { THREE } from './surface.js';
import { casePool } from '../ejection.js';
import { visibilityOf, SEEN } from '../../shared/sim/vision.js';

// Server sight includes foliage, shot exposure and equipment the remote
// actor doesn't replicate. Locally recheck geometry, smoke and the current
// aim between snapshots without trying to infer that hidden information.
export function inGunSight(map,viewer,actor){
  return !!actor.enemyGun && actor.perception===SEEN.SEEN && actor.alive &&
    visibilityOf(map,viewer,actor,true)===SEEN.SEEN;
}

// One instanced draw for the whole floor. Brass rims and dark open mouths
// share geometry with the coloured plastic hulls. No mesh per shot.
export function brassBatch(scene,mobile){
  const limit=mobile?36:96;
  const pool=casePool(limit,(c,...args)=>c.contact?.(c,...args));
  const transform=new THREE.Object3D();
  function batch(shell){
    const profile=[[0,-.5],[1.08,-.5],[1.08,-.43],[.94,-.41],[1,-.34],
      [1,-.22],[.98,.46],[.95,.5],[.76,.5],[.72,.34],[0,.32]];
    const geo=new THREE.LatheGeometry(profile.map(([x,y])=>new THREE.Vector2(x,y)),8);
    const colors=[];
    for(let i=0;i<geo.attributes.position.count;i++){
      const n=i%profile.length;
      const color=n>=9?0x281c10:n===2||n===7?0xffeda0:shell&&n>=5?0x9b2713:0xd6a048;
      colors.push(...new THREE.Color(color).toArray());
    }
    geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    const m=new THREE.InstancedMesh(geo,new THREE.MeshStandardMaterial({
      vertexColors:true,metalness:.28,roughness:.38
    }),limit);
    m.frustumCulled=false;m.count=0;scene.add(quick(m));return m;
  }
  const body=batch(false),hulls=batch(true);
  let listener,rig,impact;
  return {
    reset(){pool.reset();body.count=hulls.count=0;listener=rig=impact=null;},
    observe(a,map,climate,contact,person){
      listener=a;rig=person;impact=contact;
      pool.observe(a,map,climate);
      for(let i=pool.cases.length-1;i>=0&&!pool.cases[i].contact;i--)pool.cases[i].contact=contact;
    },
    teammate(person,a,map,climate){
      const {shots}=a.enemyGun||a.squadGun,id=person.look?.[2];
      if(!id)return;
      if(shots?.length)person.fire(id,shots.at(-1).locked);
      pool.teammate(person,a,id,shots,map,climate,impact);
    },
    update(dt,map,z,visible){
      pool.update(dt,map,listener,rig);
      body.count=hulls.count=0;
      for(const c of pool.cases){
        if(c.delay>0 || (c.z!==z && !(c.enemy && visible)))continue;
        if(c.remote && visible && !visible(c.x,c.y,c))continue;
        const m=c.shell?hulls:body;
        transform.position.set(c.x,c.h,c.y);
        transform.rotation.set(c.tilt,c.yaw,0,'YXZ');
        transform.scale.set(c.radius,c.length,c.radius);
        transform.updateMatrix();
        m.setMatrixAt(m.count++,transform.matrix);
      }
      if(body.count)body.instanceMatrix.needsUpdate=true;
      if(hulls.count)hulls.instanceMatrix.needsUpdate=true;
    }
  };
}
