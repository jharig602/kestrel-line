// Verify the live v244 renderer, including the positions sampled by makeSights.
import assert from 'node:assert/strict';
import {ITEMS} from '../shared/items/registry.js';
import {foundWear} from '../shared/items/foundWear.js';
import {wearFinish} from '../client/render/wearFinish.js';
import {supplyModel} from '../client/render/supplyModels.js';
import {gearReady} from '../client/ui/lootArt.js';
import {THREE} from '../client/render/surface.js';
import {makePerson,initPeople,forgetPeople} from '../client/render/people.js';

for(const id in foundWear)assert.equal(wearFinish(id).id,id,'original wearable '+id);
const night=['wear-lampwick-mono','wear-snowblind-twin','wear-starling-array'];
for(const id of night){
  const preview=supplyModel(id);
  const fronts=preview.filter(f=>f.material==='glass');
  assert.equal(fronts.length,ITEMS[id].tubes,id);
  assert(preview.every(f=>f.pts.flat().every(Number.isFinite)));
}
const ir=['fit-nocturne-ir-laser','fit-umbral-ir-lamp'];
for(const id of ir){
  assert(ITEMS[id].ir);
  assert(gearReady(id),'portrait works before sheets are ready');
  assert.equal(supplyModel(id).filter(f=>f.lens).length,1);
}
const scene=new THREE.Scene();
initPeople([0]);
const weapons=['carbine-line','shotgun-sluice','shotgun-thresher','shotgun-plover',
  'pistol-needle','smg-stoker','carbine-bearing','rifle-lantern'];
for(const id of weapons){
  const look=parts=>[3,'player',id,'helm-breaker',null,null,null,1,parts,14,null,null,['l-headset','l-scarf',night[2],'l-mittens','st-boots']];
  const p=makePerson(scene,look(ir),{me:true});
  const {mesh}=p,{position,skinIndex,uv}=mesh.geometry.attributes;
  for(const [stance,aim,nvg] of [[2,0,true],[1,1.2,false],[0,-2.1,true]]){
    p.update({x:11,y:4,z:0,stance,aim,vx:.5,vy:.2,alive:true,nvg},.25);
    scene.updateMatrixWorld(true);
    for(const slot of ['light','laser']){
      const lens=p.lens(slot);
      const m=p.mounts[slot];
      assert(m.every(Number.isFinite)&&m[0]<p.tip);
      // Derive the rim from the skinned gun vertices independently of the
      // mount calculation and verify it stays centred as the operator turns.
      const centre=new THREE.Vector3();
      let count=0;
      for(let j=0;j<position.count;j++){
        if(skinIndex.getX(j)!==3||uv.getX(j)!==3)continue;
        if(Math.abs(position.getX(j)-m[0])>.00001)continue;
        if(Math.abs(position.getZ(j)-m[2])>.025)continue;
        const point=new THREE.Vector3().fromBufferAttribute(position,j);
        centre.add(mesh.localToWorld(mesh.applyBoneTransform(j,point)));
        count++;
      }
      assert(count>=8,id+' '+slot+' glass missing');
      assert(centre.divideScalar(count).distanceTo(lens)<.00001,id+' '+slot+' origin drift');
    }
  }
  p.dress(look([]));
  assert.equal(p.lens('light'),null);
  assert.equal(p.lens('laser'),null);
  p.remove();
}
forgetPeople();
console.log('Original wear IDs, 1/2/4 preview glass counts and both IR emitters track the fitted glass on eight weapons.');
