import assert from 'node:assert/strict';
import {tollPost} from '../client/render/tollPost.js';
import {loadMap,mapIds} from '../shared/world/maps/index.js';
import {tollSite} from '../server/toll.js';
let sites=0;
for(const id of mapIds()){
  const map=loadMap(id),site=tollSite(map,5);
  if(!site)continue;
  sites++;
  const post=tollPost(map,site);
  assert.equal(post.children.length,3);
  const [kit,...fire]=post.children;
  assert(kit.castShadow&&kit.receiveShadow);
  for(const m of post.children){
    assert(m.material.defines.FOGGED);
    for(const a of Object.values(m.geometry.attributes))assert(a.array.every(Number.isFinite));
  }
  const bases=fire.map(m=>m.position.clone());
  for(const t of [0,16,500,12345,3600000]){
    post.userData.flicker(t);
    fire.forEach((m,i)=>{assert(m.position.equals(bases[i]));assert(m.scale.y>.4&&m.scale.y<1.6);});
  }
  for(const m of post.children){m.geometry.dispose();m.material.dispose();}
}
assert(sites>=7);console.log(sites+' road districts, three batches per toll, rooted fire, finite geometry');
