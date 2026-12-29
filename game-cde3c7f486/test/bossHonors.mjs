import assert from 'node:assert/strict';
import { BOSSES,patrol,bossLocation,tourDays } from '../shared/data/threat.js';
import { mapDef } from '../shared/world/maps/index.js';
import { pinBalance } from '../shared/data/honors.js';
import { wornPerks } from '../shared/data/clothing.js';
import { wearClothes } from '../server/tailor.js';
import { newProfile,useStore,saveProfile,loadProfile,mend } from '../server/profiles.js';
import { settleContracts } from '../server/contracts.js';

const files=new Map(),store={read:k=>files.get(k)??null,write:(k,v)=>files.set(k,v)};
useStore(store);
const ids=Object.keys(BOSSES);
for(let i=0;i<5;i++)for(const id of ids){
  const t=i*tourDays;
  assert(patrol(mapDef(bossLocation(id,t)),t).some(post=>post.role==='boss'&&post.id===id));
}
let p=newProfile('Hunter');
delete p.bosses;
p.last={stats:{kills:[{kind:'boss',boss:'reed'},{kind:'boss',boss:'fake'}]}};
mend(p);
assert.deepEqual(p.bosses,['reed']);
function hunt(targets,guards){
  settleContracts(p,{role:'scav',bossCredit:new Set(targets),guardCredit:guards},{how:'killed',stats:{}});
  saveProfile(p);useStore(store);p=loadProfile(p.id);
}
hunt(['reed','reed','unknown'],11);
assert.deepEqual(p.bosses,['reed']);
assert(!p.wardrobe.owned.includes('legs-nine'));
hunt(['warden','echo'],1);
assert(p.wardrobe.owned.includes('feet-nine'));
assert(p.wardrobe.owned.includes('legs-nine'));
hunt(ids.filter(id=>id!=='flint'),0);
assert(!p.wardrobe.owned.includes('coat-nine'));
hunt(['flint'],0);
assert.deepEqual(p.bosses,ids);
for(const slot of ['coat','feet','legs'])assert.equal(wearClothes(p,slot+'-nine'),null);
assert.equal(wornPerks(p).carry,3);
const balance=pinBalance(p.wardrobe);
hunt(ids,10);
assert.equal(pinBalance(p.wardrobe),balance);
assert.equal(p.wardrobe.owned.filter(id=>id==='coat-nine').length,1);
console.log('Boss roster, both twins, five rotations, migration, permanent unlocks and duplicate credits passed.');
