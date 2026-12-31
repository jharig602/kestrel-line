import {EVENT,packEvent,unpackEvent} from '../shared/net/protocol.js';
import {BURN} from '../shared/tuning.js';
import assert from 'node:assert/strict';
import {THREE as T} from '../client/render/surface.js';
import {makeFx} from '../client/render/fx.js';

// Decal maps only need a drawing surface. Exercise the actual FX particle
// buffers, draw range and animated chest hierarchy without a WebGL device.
function effects(scene,mobile){
  const old=globalThis.document;
  const g={beginPath(){},arc(){},ellipse(){},moveTo(){},lineTo(){},stroke(){},fill(){},fillRect(){},
    createRadialGradient(){return {addColorStop(){}};}};
  globalThis.document={createElement:()=>({getContext:()=>g})};
  try{return makeFx(scene,mobile);}
  finally{if(old===undefined)delete globalThis.document;else globalThis.document=old;}
}
for(const mobile of [true,false]){
  const scene=new T.Scene(),fx=effects(scene,mobile),root=new T.Group(),chest=new T.Bone();
  const parent=new T.Group(),mesh=new T.SkinnedMesh();
  mesh.skeleton={bones:[null,chest]};
  scene.add(parent);parent.add(root);root.add(chest,mesh);
  root.position.set(41,9,54);chest.position.y=1;
  const p={root,mesh,age:mobile?-2.3:1.33,fall:0,sensed:false,z:1};
  const cloud=scene.children.find(o=>o.isPoints),{position,size,tint}=cloud.geometry.attributes;
  const focus=new T.Vector3(41,9,54),count=mobile?6:10;
  fx.storey=1;
  let now=500;
  function burn(x=41,z=1){
    const e=unpackEvent(packEvent({kind:EVENT.BURN,x,y:54,z}));
    fx.event(e,now,p);
  }
  function frame(n,visible=true,inSight=()=>true){
    if(visible!==null)fx.poseFlame(p,visible);
    fx.resolveFlames(now,inSight);
    fx.update(.016,focus,640);
    assert.equal(cloud.geometry.drawRange.count,n);
  }
  burn();
  burn();
  frame(count);
  for(let i=0;i<count;i++){
    assert(Math.abs(position.getX(i)-41)<.3&&Math.abs(position.getZ(i)-54)<.32);
    assert(position.getY(i)>10&&position.getY(i)<10.8);
    assert(size.getX(i)>0&&size.getX(i)<.26);
    assert(tint.getX(i)>tint.getY(i)&&tint.getY(i)>tint.getZ(i));
    assert(tint.getW(i)>=0&&tint.getW(i)<=1);
  }
  root.position.x+=2;now+=BURN.EVERY*1000-1;
  frame(count);assert(position.getX(0)>42.5); // follows the rig, no trail
  now++;frame(0);root.position.x-=2;
  burn();frame(count);frame(0,null);frame(0); // missing rig
  burn();frame(0,false);frame(0);
  burn();frame(0,1); // only fully visible poses
  burn();frame(0,true,()=>false);frame(0);
  burn();frame(count);frame(0,true,()=>false);frame(0);
  burn(41,0);frame(0);
  burn(41.9);frame(0);
  burn(41.1);fx.poseFlame({...p},false);frame(0); // ambiguous neighbour
  burn();now+=BURN.EVERY*1000;frame(0);
  for(const [obj,key,val] of [[root,'visible',false],[p,'sensed',true],[p,'fall',.1],[p,'z',0],[mesh,'visible',false],
    [mesh.material,'visible',false],[mesh.material,'colorWrite',false],[chest,'visible',false],
    [p,'age',NaN],[parent,'visible',false]]){
    const old=obj[key];
    burn();obj[key]=val;frame(0);
    obj[key]=old;
  }
  mesh.material.transparent=true;mesh.material.opacity=0;
  burn();frame(0);
  mesh.material.opacity=1;
  for(const obj of [mesh,chest,parent]){
    const owner=obj.parent;
    burn();obj.removeFromParent();frame(0);
    owner.add(obj);
  }
  burn();root.removeFromParent();frame(0);
  scene.add(root);root.rotation.z=-Math.PI/2;
  burn();frame(count);
  for(let i=0;i<count;i++){
    assert(position.getX(i)>41.95&&position.getY(i)<9.61);
  }
  fx.puff(0,0,0);burn();frame(count+2);
  frame(2,null);
  for(let i=0;i<size.count/2;i++)fx.puff(0,0,0);
  burn();frame(size.count);
  for(let i=0;i<size.count;i++)assert.equal(tint.getX(i).toFixed(1),'0.9');
  burn();
  fx.setMap({map:{marks:[]},floors:[{lamp:{value:null}}],mood:{snow:0}});
  frame(0);
  assert(cloud.material.depthTest&&!cloud.material.depthWrite);
}
console.log('Visible-only flames follow the posed rig, share the particle budget and clear on occlusion or reset.');
