import assert from 'node:assert/strict';
import {mapIds,loadMap} from '../shared/world/maps/index.js';
import {raidMap,setOutage} from '../shared/world/controls.js';
import {THREE,Builder,matte,surface,U} from '../client/render/surface.js';
import {streetLife} from '../client/render/streetLife.js';
import {streetSites} from '../client/streetSites.js';
const skin=(o={},s={})=>surface(matte(o),{lamp:{value:null},...s});
U.uStorm.value.y=8;
let carts=0,cuts=0;
for(const reduced of [false,true])for(const id of mapIds()){
  globalThis.matchMedia=()=>({matches:reduced});
  const map=raidMap(loadMap(id)),sites=streetSites(map);
  assert.equal(sites,streetSites(map.baseMap));
  const group=new THREE.Group(),disposables=[],props=new Builder();
  const doors=map.fixtures.doors.map(d=>({d,mesh:new THREE.Group()}));
  const tick=streetLife(map,props,group,skin,doors,disposables,reduced);
  setOutage(map,'test');
  for(const site of sites){
    for(let i=0;i<85;i++)tick(.1,site);
    if(site.kind==='cart'){
      const m=group.children.find(m=>m.userData.kind==='cart');
      assert.equal(Math.hypot(m.position.x-site.x,m.position.z-site.y),reduced?0:4);
      carts++;
    }
  }
  for(const m of group.children){
    m.updateMatrix();
    assert.ok(m.matrix.elements.every(Number.isFinite));
    assert.ok(m.material.opacity>=0&&m.material.opacity<=1);
    if(m.material.emissive.getHex()===0xf45323)cuts++;
  }
  assert.equal(map.changed.size,0);
  for(const resource of disposables)resource.dispose();
}
assert.ok(carts>=2&&cuts>0);
console.log('Street ambience passes on all maps',carts,cuts);
