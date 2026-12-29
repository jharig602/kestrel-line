import assert from 'node:assert/strict';
import { ITEMS,itemsWhere,fitsPart } from '../shared/items/registry.js';
import { appearance } from '../client/render/weaponMesh.js';
import { fieldModel } from '../client/ui/fieldModels.js';
import { gripShoe } from '../client/render/gripShoes.js';

// The isolated foregrip stops must be stable across reloads and at each
// level of detail. Test the projected skin at all polygon edge endpoints,
// where the linear cross-section can attain its minimum separation.
function profile(faces){
  const edges=[], levels=new Set();
  for(const {pts} of faces)for(let i=0;i<pts.length;i++){
    let [x,y]=pts[i],[u,v]=pts[(i+1)%pts.length];
    if(y>v){[x,u]=[u,x];[y,v]=[v,y];}
    levels.add(y);levels.add(v);
    edges.push([x,y,u,v,y===v?0:(u-x)/(v-y)]);
  }
  assert(edges.length);
  function boundary(side,h){
    let best=-Infinity;
    for(const [x,y,u,v,slope] of edges){
      if(h<y||h>v)continue;
      best=Math.max(best,side*(x+(h-y)*slope));
      if(h===v)best=Math.max(best,side*u);
    }
    return side*best;
  }
  return {levels,boundary};
}
function clearance(front,rear){
  let min=Infinity;
  for(const y of new Set([...front.levels,...rear.levels])){
    min=Math.min(min,front.boundary(-1,y)-rear.boundary(1,y));
  }
  return min;
}
const hosts=[
  'carbine-marker','carbine-line','rifle-drift','carbine-rime',
  'carbine-switch','carbine-spruce','smg-dart','carbine-slate',
  'carbine-larch','carbine-talus','carbine-summit','rifle-anvil',
  'rifle-sleet','carbine-rook','rifle-hail','carbine-basin'
];
let changed=0,checks=0,unaffected=0;
for(const gun of itemsWhere(d=>d.type==='weapon')){
  const id=gun.id;
  for(const part of itemsWhere(d=>d.slot==='grip'&&fitsPart(gun,d))){
    const key=part.id;
    const shoe=[];
    const displacement=gripShoe(id,key,0,-21,(...p)=>shoe.push(p));
    if(!displacement){assert.equal(shoe.length,0);unaffected++;continue;}
    assert(hosts.includes(id));changed++;
    assert(displacement>0&&displacement<=36);
    for(const [floor,studio] of [[false,false],[true,false],[false,true]]){
      const model=shape=>fieldModel(appearance(id,[key],shape),false,floor,studio);
      const mounted=model('out').filter(f=>f.part===key);
      const clamp=profile(mounted);
      for(const shape of ['standard','extended','reserve']){
        const faces=model(shape);
        assert.deepEqual(faces.filter(f=>f.part===key),mounted);
        const box=profile(faces.filter(f=>f.mag));
        const distance=clearance(clamp,box);
        assert(distance>1,id+' '+key+' '+shape+' '+distance);
        const shoe=faces.filter(f=>!f.part&&!f.mag&&f.color===0x272b2d);
        if(shoe.length)assert(clearance(profile(shoe),box)>1,id+' '+key+' rail '+shape);
        checks++;
      }
    }
  }
}
assert.equal(changed,147);
assert.equal(checks,9*changed);
console.log(changed,'grip stops,',checks,'magazine clearances,',unaffected,'unmodified factory stops passed');
