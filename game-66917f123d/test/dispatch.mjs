import assert from 'node:assert/strict';
import { QUESTS, SCAV_QUESTS } from '../shared/data/quests.js';
import { levelXp } from '../shared/data/traders.js';
import { whose } from '../shared/data/sides.js';
import { itemDef, makeItem, itemsWhere } from '../shared/items/registry.js';
import { addToGrid, makeInvGrid, everyItem } from '../shared/items/inventory.js';
import { mapDef, loadMap } from '../shared/world/maps/index.js';
import { makeRng } from '../shared/core/rng.js';
import { accept, available, progress, settleHeld, handOver, turnIn, complete } from '../server/quests.js';
import { useStore, newProfile } from '../server/profiles.js';
import { fillContainer } from '../server/loot.js';
import { artwork } from '../client/ui/lootArt.js';

useStore({read(){},write(){}});
const profile=newProfile('Survey');
for(const t of Object.values(profile.traders)) t.rep=4;
const loot=itemsWhere(d=>d.sources);
const jobs=[...QUESTS,...SCAV_QUESTS].filter(q=>q.goals.some(g=>g.item&&itemDef(g.item).sources));
assert.equal(jobs.length,10);
assert.equal(loot.length,25);
const found=new Map();
for(const id of new Set(loot.map(d=>d.region))) {
  const map=loadMap(id);
  for(let seed=1;seed<=40;seed++) for(const c of map.containers) {
    const box=fillContainer(c,makeRng(seed),map.danger,null,{mapId:id,seed});
    for(const {item} of box.items) {
      const d=itemDef(item.id);
      if(!d.sources)continue;
      assert.equal(d.region,id);
      assert(!c.evidence && d.sources.includes(c.kind) && item.fir);
      found.set(item.id,item);
    }
  }
}
assert.deepEqual(loot.filter(d=>!found.has(d.id)).map(d=>d.id),[]);
const used=new Set();
for (const q of jobs) {
  const side=q.side||'contractor', who=whose(profile,side);
  assert(q.level>=6 && q.level<=10);
  // A job in the middle of a story waits for the part before it.
  for(const id of q.after)who.quests[id]={s:'done',g:[]};
  who.xp=levelXp(q.level)-1;
  assert(!available(profile,q));
  who.xp++;
  assert.equal(accept(profile,q.id),null,q.id);
  const held=[];
  profile.stash=makeInvGrid(12,12);
  for(const [i,g] of q.goals.entries()) {
    const map=mapDef(g.map);
    assert(map && map.level<=q.level,q.id);
    if(g.do==='give'){
      assert.equal(itemDef(g.item).region,g.map);
      assert.equal(artwork.get(g.item).file,'dispatch');
      assert(!used.has(g.item));
      used.add(g.item);
      assert(addToGrid(profile.stash,makeItem(g.item,{fir:false})));
      assert(handOver(profile,q.id,i));
      assert(addToGrid(profile.stash,found.get(g.item)));
      assert.equal(handOver(profile,q.id,i),null);
    }else{
      if(g.zone)assert(map.zones.some(z=>z.id===g.zone));
      for(let n=0;n<(g.n||1);n++)progress(profile,g.do,{map:g.map,zone:g.zone,zones:[g.zone],goal:[q.id,i],shots:0,seconds:60,worth:1e6},held,side);
    }
  }
  if(held.length)assert(!complete(profile,q));
  settleHeld(profile,held);
  assert(complete(profile,q));
  const cash=profile.money;
  assert.equal(turnIn(profile,q.id),null);
  assert.equal(profile.money,cash+q.reward.money);
  assert(turnIn(profile,q.id));
  const items=[...everyItem({stash:profile.stash})];
  for(const [id,n] of q.reward.items)assert(items.some(it=>it.id===id && (it.n||1)===n),id);
}
assert.equal(used.size,25);
console.log('All 25 regional finds recovered from real containers. Ten level gates, hand-ins, visits, rewards and duplicate turn-ins passed.');
