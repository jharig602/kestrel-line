import assert from 'node:assert/strict';
import { HONORS, SPECIAL, FINISHES, pinBalance } from '../shared/data/honors.js';
import { quest } from '../shared/data/quests.js';
import { owns, wornPerks } from '../shared/data/clothing.js';
import { newProfile, saveProfile, loadProfile, useStore } from '../server/profiles.js';
import { buyClothes, wearClothes } from '../server/tailor.js';
const m=new Map(),store={read:k=>m.get(k)??null,write:(k,v)=>m.set(k,v)};
useStore(store);
const p=newProfile('Runner');
assert.equal(pinBalance(p.wardrobe),0);
p.quests.v1={s:'done',g:[4,1]};
p.money=9999999;
const shop=[...SPECIAL.filter(c=>c.pins),...FINISHES];
for(const c of [...SPECIAL,...FINISHES]){
  assert(!owns(p,c));
  assert(buyClothes(p,c.id));
  assert(wearClothes(p,c.id,'coat'));
}
p.stats.out=1;
saveProfile(p);saveProfile(p);
assert.deepEqual(p.wardrobe.medals,['out']);
assert.equal(pinBalance(p.wardrobe),3);
assert.equal(wearClothes(p,'feet-runner'),null);
assert.equal(wornPerks(p).stamina,.95);
assert.equal(buyClothes(p,FINISHES[0].id),null);
assert(buyClothes(p,FINISHES[0].id));
assert.equal(pinBalance(p.wardrobe),0);
assert.equal(p.money,9999999);
for (const c of SPECIAL.filter(c=>c.job)){
  assert(quest(c.job));
  p.quests[c.job]={s:'active',g:[]};
  saveProfile(p);assert(!owns(p,c));
  p.quests[c.job].s='done';
  saveProfile(p);assert(owns(p,c));
  assert.equal(wearClothes(p,c.id),null);
}
p.stats.streak=3;
saveProfile(p);
p.stats.streak=0;
saveProfile(p);
useStore(store);
const back=loadProfile(p.id);
assert(back.wardrobe.medals.includes('streak'));
assert(owns(back,FINISHES[0]));
assert(back.wardrobe.medals.includes("contract"));
assert.equal(pinBalance(back.wardrobe),8);
assert(HONORS.reduce((n,a)=>n+a.pins,0)>=shop.reduce((n,c)=>n+c.pins,0));
assert.equal(new Set(HONORS.map(a=>a.id)).size,HONORS.length);
console.log(HONORS.length,'achievements,',shop.length,'pin purchases, quest gates, reward persistence and no double credit passed.');
