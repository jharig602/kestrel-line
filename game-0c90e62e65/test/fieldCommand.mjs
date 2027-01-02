// Named NPC looks sampled from populated raids. Exercise the complete rig.
import assert from 'node:assert/strict';
import {BOSSES} from '../shared/data/threat.js';
import {commandDress} from '../client/render/fieldCommand.js';
import {wearPatrol} from '../client/render/patrolKit.js';
import {Builder,THREE as T} from '../client/render/surface.js';
import {makePerson,initPeople,BONE_COUNT,forgetPeople} from '../client/render/people.js';
import {makeRng} from '../shared/core/rng.js';
import {baseCloth} from '../shared/data/fabric.js';
import {STANCE} from '../shared/sim/actor.js';

const packets=[
  ["forester",[97,"boss","carbine-larch",null,"rig-linesman","bag-line","forester",1,["mod-reflex"],3766181345,null,null,[null,null,null,null,null]]],
  ["warden",[263,"boss","rifle-drift","helm-breaker","rig-revetment","bag-portage","warden",1,[],239795928,null,null,[null,null,null,null,null]]],
  ["switcher",[220,"boss","carbine-marker","helm-patrol","rig-linesman","bag-day","switcher",1,["mod-reflex"],2003541387,null,null,[null,null,null,null,null]]],
  ["concierge",[352,"boss","smg-cutter",null,"rig-quartermaster","bag-line","concierge",1,["mod-reflex"],2041156984,null,null,[null,null,null,null,null]]],
  ["reed",[187,"boss","smg-tug",null,"rig-quay","bag-courier","reed",1,[],2904751552,null,null,[null,null,null,null,null]]],
  ["flint",[188,"boss","shotgun-bell",null,"rig-quay","bag-courier","flint",1,[],1399551889,null,null,[null,null,null,null,null]]],
  ["echo",[17,"boss","rifle-signal","helm-patrol","rig-revetment","bag-day","echo",1,["mod-reflex"],1527348856,null,null,[null,null,null,null,null]]],
  ["assay",[169,"boss","rifle-pike","helm-breaker","rig-quartermaster","bag-freight","assay",1,[],3958466493,null,null,[null,null,null,null,null]]],
  ["provost",[211,"boss","rifle-boulder",null,"rig-revetment","bag-day","provost",1,[],1846203377,null,null,[null,null,null,null,null]]],
  ["floorwalker",[1,"boss","smg-tug",null,"rig-quartermaster","bag-courier","floorwalker",1,[],1846203377,null,null,[null,null,null,null,null]]],
  ["motorman",[1,"boss","shotgun-patrol",null,"rig-stoker","bag-courier","motorman",1,[],1846203377,null,null,[null,null,null,null,null]]],
  ["registrar",[1,"boss","rifle-registrar",null,"rig-quartermaster","bag-line","registrar",1,[],2652441447,null,null,[null,null,null,null,null]]]
];
assert.deepEqual(packets.map(([id])=>id).sort(),Object.keys(BOSSES).sort());
assert.equal(commandDress('guard'),undefined);
assert.equal(commandDress('scav'),undefined);
assert.equal(commandDress('contractor'),undefined);

// Match the fitted item positions verbatim. Keep real headgear,
// harness and pack on the same joints as the rest of the field cast.
function checkKit(attributes,look){
  for(const slot of [3,4,5]){
    const id=look[slot];
    if(!id)continue;
    const b=new Builder(),bone=slot===3?2:1;
    b.hang=()=>{};
    wearPatrol(b,id,bone,slot===5&&!!look[4]);
    const item=new Float32Array(b.p),body=attributes.position;
    const start=Buffer.from(body.buffer).indexOf(Buffer.from(item.buffer))/12;
    assert(start>=0&&Number.isInteger(start),look[6]+' lost '+id);
    for(let i=start;i<start+item.length/3;i++){
      assert.equal(attributes.skinIndex[i*4],bone);
      assert.equal(attributes.skinWeight[i*4],1);
    }
  }
}
const scene=new T.Scene(),vertex=new T.Vector3();
const at={x:0,y:0,z:0,aim:1.04,vy:0,stance:STANCE.STAND,alive:true,perception:2};
let vertices=0,triangles=0;
initPeople([0]);
for(const [cut,look] of packets){
  assert.equal(look[1],'boss');assert.equal(look[6],cut);
  assert(commandDress(cut),cut);
  if(cut==='warden')assert.equal(look[5],'bag-portage');
  const r=makeRng(look[9]),dye=new T.Color(baseCloth(look[1],look[6],r)[0]);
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
  checkKit(a,look);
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
console.log('Eleven district bosses, four poses each, depth and shadows.',vertices,'vertices',triangles,'triangles');
