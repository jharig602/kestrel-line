import assert from 'node:assert/strict';
import {activeSlot,selectCareer,startingCases,careers,planDeletion} from '../client/careers.js';
import {SAVE,FRIENDS,packSave} from '../client/backup.js';
import {useStore,newProfile,saveProfile} from '../server/profiles.js';
import {POSTMASTER} from '../shared/data/clothing.js';
import {archiveReport,forgetReports,reportDates} from '../client/ui/reportArchive.js';

const data=new Map();
let fail;
const store={
  get length(){return data.size;},key:i=>[...data.keys()][i]??null,
  getItem:k=>data.get(k)??null,removeItem:k=>data.delete(k),
  setItem(k,v){if(fail===k){fail=null;throw Error('quota');} data.set(k,String(v));}
};
useStore({read:f=>store.getItem(SAVE+f),write:(f,t)=>store.setItem(SAVE+f,t)});
const slots=()=>careers(store,''), active=()=>store.getItem(activeSlot(store,''));
const add=(name,side)=>{
  if(active())assert.equal(selectCareer(store,'',slots().next,true,side),null);
  const p=newProfile(name,startingCases(store,''),side);
  store.setItem(activeSlot(store,''),p.id);
  return p;
};
const first=add('Pine','viper'),second=add('Larch','hawk'),third=add('Fir','hawk');
second.wardrobe.owned.push(POSTMASTER.id);saveProfile(second);
const extra=['raids/'+second.id+'.json','raids/'+second.id+'.json.last','raids/'+second.id+'.2.json','clock/'+second.id+'.json'];
for(const k of extra)store.setItem(SAVE+k,'[]');
store.setItem(SAVE+'market.json','{}');
store.setItem(FRIENDS+second.id,'{}');
store.setItem('kestrel.before',packSave(store,second.id));
const before=new Map(data);
const review=planDeletion(store,'',2);
assert.deepEqual(data,before,'cancel is a no-op');
assert(!review.current && !review.shared);
fail='kestrel.unlockedCases.kestrel.token';
assert(review.remove().err);
assert.deepEqual(data,before,'quota failure rolls back');
assert.equal(review.remove().owner,second.id);
assert(![...data.keys()].some(k=>k.includes(second.id)));
assert(!store.getItem('kestrel.before'));
assert.deepEqual(slots().list.map(r=>r.n),[1,3]);
assert.equal(slots().next,2);
assert.equal(active(),third.id);
assert.equal(store.getItem(SAVE+'market.json'),'{}');
const replacement=add('Larch','viper');
assert(replacement.wardrobe.owned.includes(POSTMASTER.id));
assert(!startingCases(store,'?p=other').length);
assert(review.remove().err,'stale confirmation must not delete a replacement');
assert.equal(active(),replacement.id);
// A restored copy in a different player group keeps the underlying files.
store.setItem(activeSlot(store,'?p=shared'),first.id);
const shared=planDeletion(store,'',1);
assert(shared.shared);
assert.equal(shared.remove().owner,null);
assert.equal(careers(store,'?p=shared').list[0].player.name,'Pine');
assert.deepEqual(slots().list.map(r=>r.n),[2,3]);
assert.equal(planDeletion(store,'',2).remove().owner,replacement.id);
assert.equal(active(),third.id);
assert.equal(planDeletion(store,'',3).remove().owner,third.id);
assert(!active());
assert.equal(slots().list.length,0);
assert(startingCases(store,'').includes(POSTMASTER.id));
assert.equal(careers(store,'?p=shared').list.length,1);
store.setItem('kestrel.unlockedCases.kestrel.token','invalid');
assert.deepEqual(startingCases(store,''),[]);
for(const [i,p] of [first,second].entries())await archiveReport(p.id,100+i,{stats:{},detail:{}},[]);
await forgetReports(second.id);
assert.equal((await reportDates(second.id)).size,0);
assert.equal((await reportDates(first.id)).size,1);
console.log('Delete save: cancel, rollback, isolation, sparse slots, reuse, current, last and secure cases passed.');
