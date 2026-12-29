// The same ten NPC packets as the uniform, coat and workwear inspections.
// Source map, seed and original raid index are recorded with the boards.
import assert from 'node:assert/strict';
import {THREE as T} from '../client/render/surface.js';
import {makePerson,initPeople,BONE_COUNT,forgetPeople} from '../client/render/people.js';
import {makeRng} from '../shared/core/rng.js';
import {baseCloth} from '../shared/data/fabric.js';
import {STANCE} from '../shared/sim/actor.js';

const packets=[
  ["contractor",[48,"contractor","rifle-drift","helm-signals","rig-scout","bag-line",null,0,["mod-scope"],2952372974,null,null,[null,null,null,null,null]]],
  ["contractor",[32,"contractor","carbine-marker",null,"rig-scout","bag-sling",null,0,["mod-brake"],566845403,null,null,[null,null,null,null,null]]],
  ["guard",[266,"guard","carbine-marker","helm-signals","rig-linesman","bag-day",null,1,[],614755275,null,null,[null,null,null,null,null]]],
  ["guard",[416,"guard","rifle-kestrel",null,"rig-linesman","bag-day",null,1,[],2204268841,null,null,[null,null,null,null,null]]],
  ["parka",[422,"scav","shotgun-farm",null,null,null,null,1,[],1452626703,null,null,[null,null,null,null,null]]],
  ["puffer",[204,"scav","smg-rattle",null,null,null,null,1,[],4068207356,null,null,[null,null,null,null,null]]],
  ["anorak",[398,"scav","shotgun-farm",null,null,null,null,1,[],11657900,null,null,[null,null,null,null,null]]],
  ["jumper",[175,"scav","smg-cutter",null,null,null,null,1,[],1023672711,null,null,[null,null,null,null,null]]],
  ["overalls",[23,"scav","shotgun-boar",null,null,null,null,1,[],2447153298,null,null,[null,null,null,null,null]]],
  ["long",[9,"scav","smg-rattle",null,null,null,null,1,["mod-brake"],2354919663,null,null,[null,null,null,null,null]]]
];
const scene=new T.Scene(),vertex=new T.Vector3();
const at={x:0,y:0,z:0,aim:1.04,vy:0,stance:STANCE.STAND,alive:true,perception:2};
const cuts=['parka','puffer','anorak','jumper','overalls','long'];
let vertices=0,triangles=0;
initPeople([0]);
for(const [cut,look] of packets){
  const r=makeRng(look[9]),dye=new T.Color(baseCloth(look[1],null,r)[0]);
  if(look[1]==='scav'){
    for(let i=0;i<6;i++)r.next();
    assert.equal(r.pick(cuts),cut);
  }
  const p=makePerson(scene,look,{me:false});
  const {mesh}=p,geo=mesh.geometry;
  assert.equal(p.ghost,null);
  assert.equal(p.root.children.filter(x=>x.isSkinnedMesh).length,1);
  assert(mesh.isSkinnedMesh && mesh.castShadow && mesh.receiveShadow && mesh.material.depthTest);
  const a=Object.fromEntries(Object.entries(geo.attributes).map(([k,v])=>[k,v.array]));
  const n=geo.attributes.position.count;
  vertices+=n;triangles+=geo.index.count/3;
  assert(geo.index.array.every(i=>i<n));
  for(const [k,w] of Object.entries({position:3,normal:3,color:3,uv:2,skinWeight:4,skinIndex:4})){
    assert.equal(a[k].length,n*w);
    assert(a[k].every(Number.isFinite),k+' '+cut);
  }
  assert(a.skinIndex.every(i=>i<BONE_COUNT));
  const joints=new Set();
  let coat=0;
  for(let i=0;i<n;i++){
    const k=i*3,j=i*4,c=a.color,w=a.skinWeight,d=a.normal;
    assert(Math.abs(Math.hypot(d[k],d[k+1],d[k+2])-1)<1e-5,cut+' normal');
    assert(Math.abs(w[j]+w[j+1]+w[j+2]+w[j+3]-1)<1e-5,cut+' weights');
    for(let t=j;t<j+4;t++)if(w[t]>0)joints.add(a.skinIndex[t]);
    if(Math.abs(c[k]-dye.r)+Math.abs(c[k+1]-dye.g)+Math.abs(c[k+2]-dye.b)<.0001)coat++;
  }
  assert(coat>100,cut+' lost its original uniform palette');
  for(let i=0;i<14;i++)assert(joints.has(i),cut+' missing joint '+i);
  for(const [stance,vx] of [[STANCE.STAND,0],[STANCE.STAND,4],[STANCE.CROUCH,1],[STANCE.PRONE,0]]){
    for(let i=0;i<9;i++)p.update({...at,vx,stance},.05);
    scene.updateMatrixWorld(true);
    for(let j=0;j<n;j++){
      mesh.getVertexPosition(j,vertex);
      assert(vertex.lengthSq()<12,cut+' vertex outside rig');
    }
  }
  p.update({...at,perception:1},.04);
  assert(mesh.material.depthTest && !mesh.castShadow);
  p.update(at,.04);
  assert(mesh.material.depthTest && mesh.castShadow);
  p.remove();
}
forgetPeople();
console.log('Field cast, 10 NPCs, 6 scav cuts, four poses each, depth and shadows.',vertices,'vertices',triangles,'triangles');
