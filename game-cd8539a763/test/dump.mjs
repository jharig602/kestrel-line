import assert from 'node:assert/strict';
import {makeInventory,makeInvGrid,addToGrid,everyItem,EQUIP_SLOTS,WEAPON_SLOTS,fitsSlot} from '../shared/items/inventory.js';
import {ITEMS,makeItem} from '../shared/items/registry.js';
import {planDump,dump,dumpRules,kitNeeds,supplyOf,SUPPLIES} from '../shared/items/dump.js';
import {hello,ask} from '../server/session.js';
import {S2C} from '../shared/net/protocol.js';
import {useStore,loadProfile} from '../server/profiles.js';
const setup=()=>({inv:makeInventory(),stash:makeInvGrid(10,18)});
const put=(grid,id,opts)=>{const it=makeItem(id,opts);assert(addToGrid(grid,it));return it;};
const items=p=>[...everyItem(p)].map(i=>i.uid).sort();
const commit=(p,rules,squad=false)=>{
  const before=structuredClone(p),plan=planDump(p,rules,squad);
  assert.deepEqual(p,before);
  assert.equal(dump(p,{rules,squad,ids:plan.moved.map(it=>it.uid)}),null);
  return plan;
};
for(const secondary of [false,true]) {
 const p=setup(),v=p.inv,eq=v.equip;
 eq.primary=makeItem('carbine-line');
 eq.secondary=makeItem('pistol-mk3');
 eq.backpack=makeItem('bag-line');v.bag=makeInvGrid(6,5);
 eq.body=makeItem('rig-scout');eq.body.pack=makeInvGrid(3,1);
 const mag=put(eq.body.pack,'mag-carbine-line',{mag:19});
 mag.layers=[['545-standard',10],['545-ap',9]];
 const wrong=put(eq.body.pack,'mag-smg-pipit',{mag:14});
 const ammo=put(v.bag,'545-standard',{n:59});
 put(v.bag,'545-ap',{n:50});
 put(v.bag,'mag-carbine-line',{mag:3});
 put(v.bag,'762-standard',{n:22});
 put(v.bag,'9mm-ball',{n:32});
 put(v.bag,'med-defib');
 put(v.pockets,'med-bandage');put(v.pockets,'l-radio');
 put(v.secure,'l-honey');
 const before=items(p);
 commit(p,{secondary,ammo:1,mags:1,food:0},true);
 const kept=[...everyItem({inv:p.inv})];
 assert.equal(!!p.inv.equip.secondary,secondary);
 assert(kept.some(it=>it.uid===ammo.uid));
 assert(!kept.some(it=>it.uid===wrong.uid));
 assert(kept.some(it=>it.id==='med-defib'));
 assert.deepEqual(kept.find(it=>it.uid===mag.uid),mag);
 for(const id of ['545-ap','9mm-ball','762-standard','l-radio','l-honey'])assert(!kept.some(it=>it.id===id));
 assert.deepEqual(items(p),before);
 commit(p,{all:true});
 assert.deepEqual([...everyItem({inv:p.inv})],[]);
 assert.deepEqual(items(p),before);
}
const p=setup();
p.stash=makeInvGrid(1,1);
put(p.stash,'9mm-ball',{n:55});
put(p.inv.pockets,'9mm-ball',{n:9});
put(p.inv.secure,'l-honey');
assert.equal(planDump(p,{secure:true}).blocked.length,1);
const copy=structuredClone(p);
assert(dump(p,{rules:{all:true},ids:[]}));
assert.deepEqual(p,copy);
p.stash.items[0].item.n=50;
assert.equal(commit(p,{all:true}).blocked.length,1);
assert.equal(p.stash.items[0].item.n,59);
assert.equal(p.inv.secure.items.length,1);
const loaded=setup();
loaded.inv.equip.backpack=makeItem('bag-day');
loaded.inv.bag=makeInvGrid(5,4);
put(loaded.inv.bag,'l-screws');
loaded.stash=makeInvGrid(3,3);
const prior=items(loaded);
commit(loaded,{all:true});
assert.deepEqual(items(loaded),prior);
assert.equal(loaded.inv.bag,null);
assert.equal(loaded.stash.items[0].item.pack.items.length,1);
assert.equal(dumpRules({ammo:-1}).ammo,2);
// Keep kit takes nothing off you, whatever slots there are. Everything does (the owner's report, 2026-12-31: ears, eyes, hands and feet were packed away).
{
 const q=setup(),worn=EQUIP_SLOTS.filter(s=>!WEAPON_SLOTS.includes(s));
 for(const s of worn)q.inv.equip[s]=makeItem(Object.keys(ITEMS).find(id=>fitsSlot(s,ITEMS[id])&&(s!=='eyes'||ITEMS[id].kind!=='night')));
 assert(worn.length>=8);
 const kept=planDump(q,{}).ctx.inv.equip,off=planDump(q,{all:true}).ctx.inv.equip;
 for(const s of worn){assert(kept[s],s+' was taken off');assert(!off[s],s+' stayed on');}
}
// Every medical item, and everything eaten or drunk, has a setting of its own kind, whatever is added later.
for(const d of Object.values(ITEMS))if(d.type==='med'||d.eat)assert(supplyOf(d.id),d.id+' has no setting');
for(const [id,kind] of [['med-dressings','light'],['aid-harbor-clamp','heavy'],['aid-rigging-splint','splint'],['med-survival','repair'],
 ['aid-emergency-plasma','heal'],['aid-numbroot-tabs','pain'],['med-dawn','stim'],['med-defib','revive'],['l-stew','food'],['l-brandy','drink']])assert.equal(supplyOf(id).id,kind,id);
{
 const q=setup(),v=q.inv,ids=['med-dressings','aid-harbor-clamp','aid-rigging-splint','med-surgery','med-field','aid-numbroot-tabs','med-stim','l-stew','l-water'];
 v.equip.backpack=makeItem('bag-freight');v.bag=makeInvGrid(8,8);
 for(const id of ids){put(v.bag,id);put(v.bag,id);}
 put(v.bag,'med-kick');put(v.bag,'l-radio');put(v.bag,'l-radio');
 const left=rules=>[...everyItem({inv:planDump(q,rules).ctx.inv})].map(i=>i.id);
 for(const id of ids)assert.equal(left({}).filter(x=>x===id).length,1,id);
 for(const s of SUPPLIES)assert(!left({[s.id]:0}).some(id=>supplyOf(id)?.id===s.id),s.id);
 assert.equal(left({light:99}).filter(x=>x==='med-dressings').length,2);
 assert(!left({revive:1}).includes('med-kick'));
 assert([...everyItem({inv:planDump(q,{},true).ctx.inv})].some(i=>i.id==='med-kick'));
 assert.equal(left({always:['l-radio']}).filter(x=>x==='l-radio').length,2);
}
{
 const q=setup(),kinds=needs=>needs.map(n=>[...everyItem({stash:q.stash})].find(i=>i.uid===n.uids[0]).id);
 for(const id of ['med-bandage','med-dressings','med-dressings','med-kick','l-radio','l-stew','l-rusks'])put(q.stash,id);
 assert.deepEqual(kinds(kitNeeds(q,{})),['med-dressings','l-stew']);
 assert.deepEqual(kinds(kitNeeds(q,{cheap:true})),['med-bandage','l-rusks']);
 assert(kinds(kitNeeds(q,{},true)).includes('med-kick'));
 assert.equal(kitNeeds(q,{light:99,food:0})[0].n,1);
 assert.deepEqual(kinds(kitNeeds(q,{always:['med-bandage','l-radio'],food:0})),['med-bandage','l-radio']);
 put(q.inv.pockets,'med-bandage');
 assert.deepEqual(kinds(kitNeeds(q,{})),['l-stew']);
}
assert.deepEqual(dumpRules({always:['no-such-thing',4,'l-radio','l-radio','constructor']}).always,['l-radio']);
const files=new Map();
const store={read:k=>files.get(k),write:(k,v)=>files.set(k,v)};
useStore(store);
const c={id:'Dump',close(){},send(m){if(m.t===S2C.ANSWER)this.err=m.err;}};
hello(c,{name:'Dump'});
const rules={all:true},ids=planDump(c.profile,rules).moved.map(i=>i.uid);
ask(c,{op:'dump',i:1,rules,ids:[]});assert(c.err);
ask(c,{op:'dump',i:2,rules,ids});assert(!c.err);
useStore(store);
assert.equal([...everyItem({inv:loadProfile(c.profile.id).inv})].length,0);
console.log('Dump rules, magazines, stash capacity, overflow, stale requests and persistence passed.');
