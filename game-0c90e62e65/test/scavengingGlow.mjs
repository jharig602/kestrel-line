import assert from 'node:assert/strict';
import {searchRank,lootAura} from '../client/render/lootAura.js';
import {trainingOf,SKILLS} from '../shared/data/training.js';
import {makeItem} from '../shared/items/registry.js';
import {locate,makeInventory} from '../shared/items/inventory.js';
import {S2C} from '../shared/net/protocol.js';
import {newProfile,perksOf} from '../server/profiles.js';
import {createRaid,joinRaid,raidAsk,tickRaid} from '../server/raid.js';

assert.equal(searchRank(),0);
assert.equal(searchRank({scavenge:NaN}),0);
assert.equal(searchRank({scavenge:-1}),0);
assert.equal(searchRank({scavenge:11}),10);
assert.equal(lootAura(0,.24,4),null);
for(let rank=1;rank<=10;rank++){
  const xp=SKILLS.scavenge.per*rank**2;
  assert.equal(searchRank(trainingOf({scavenge:xp-1})),rank-1);
  assert.equal(searchRank(trainingOf({scavenge:xp})),rank);
  for(const rarity of [0,1,2,3,4]){
    const tiny=lootAura(rank,.24,rarity),large=lootAura(rank,1.12,rarity);
    assert(tiny.opacity>large.opacity && tiny.opacity<.35);
    for(const span of [.24,.65,1.12]){
      const now=lootAura(rank,span,rarity),prev=lootAura(rank-1,span,rarity);
      if(prev)for(const k of ['width','depth','opacity'])assert(now[k]>prev[k]);
    }
  }
}
const raid=createRaid('checkpoint',437,{populate:false});
for(const [id,rank] of [[1,0],[2,10]]){
  const profile=newProfile('Runner'+id);
  profile.skills.scavenge=SKILLS.scavenge.per*rank**2;
  assert.equal(searchRank(perksOf(profile,'scav').training),0);
  const conn={id,send(m){if(m.t===S2C.WELCOME)this.welcome=structuredClone(m);}};
  const p=joinRaid(raid,conn,profile.name,{inv:makeInventory(),perks:perksOf(profile)});
  assert.equal(searchRank(conn.welcome.training),rank);
  const item=makeItem('l-pen',{fir:true});
  const {x,y,z}=p.actor;
  const key='pen-'+id;
  raid.ground.set(key,{id:key,item,x,y,z});
  assert.equal(raidAsk(raid,conn,{op:'search',id:key}),null);
  for(let j=0;j<120&&p.action;j++)tickRaid(raid);
  assert(!raid.ground.has(key));
  assert.equal(locate({inv:p.inv},item.uid).item.id,'l-pen');
}
console.log('Scavenging levels 0–10, rarity and size curves, role separation and tiny pickups at both extremes passed.');
