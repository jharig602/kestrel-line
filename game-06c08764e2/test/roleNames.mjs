import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {newProfile,useStore,saveProfile,loadProfile} from '../server/profiles.js';
import {SIDES,sideOf} from '../shared/data/raidlog.js';
import {mailItems} from '../shared/data/haul.js';
import {goalText} from '../shared/data/quests.js';
import {makeItem,itemDef} from '../shared/items/registry.js';
import {KIND_NAME} from '../client/kinds.js';

// The displayed faction names change independently of stored and transmitted IDs.
const files=new Map();
useStore({read:k=>files.get(k),write:(k,v)=>files.set(k,v)});
let p;
if(process.argv[2]){
  p=JSON.parse(readFileSync(process.argv[2],'utf8'));
}else{
  p=newProfile('Contractor');
  p.scav.xp=530;p.scav.rep=3;p.xp=1800;
  p.sides.contractor.raids=4;p.sides.scav.raids=2;
  p.quests.v2={s:'active',g:[3]};
  p.scav.quests.s1={s:'active',g:[0]};
  p.haul=[makeItem('l-scav-tags'),makeItem('l-tags')];
}
files.set('profiles/'+p.id+'.json',JSON.stringify(p));
const loaded=loadProfile(p.id);
for(const k of ['name','id','xp','sides','quests','scav','haul','inv','stash'])assert.deepEqual(loaded[k],p[k],k);
saveProfile(loaded);
assert.equal(loaded.name,'Contractor','Preserve an old callsign even when it matches a role');
assert.deepEqual(mailItems(loaded,Date.now()).slice(0,2).map(m=>[m.source,itemDef(m.item.id).name]),[['Roughneck','Roughneck Tag'],['Roughneck','Viper Tag']]);
for(const [role,side,name] of [['pmc','contractor','Viper'],['scav','scav','Roughneck']]){
  assert.equal(sideOf({role}),side);
  assert.equal(SIDES[side],name);
  assert.equal(KIND_NAME[side],name);
  assert(goalText({do:'kill',who:side,n:2}).includes(name+'s'));
}
console.log('Both role IDs, ranks, progress, inventory, mail, tags, quest targets and saved callsign passed.');
