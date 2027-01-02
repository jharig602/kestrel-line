import assert from 'node:assert/strict';
import {questsFor} from '../shared/data/quests.js';
import {stepFacts} from '../client/ui/stepFacts.js';
import {mapIds} from '../shared/world/maps/index.js';
import {hasItem} from '../shared/items/registry.js';
import {newProfile} from '../server/profiles.js';
let jobs=0,steps=0;
const p=newProfile('Field');
for(const side of ['contractor','scav'])for(const q of questsFor(side)){
  jobs++;
  for(const g of q.goals){
    steps++;
    for(const inv of [null,p.inv]){
      const f=stepFacts(q,g,p,inv);
      assert(f.place&&f.when&&!JSON.stringify(f).includes('undefined'),q.id);
      if(f.site)assert(mapIds().includes(f.site.map));
      if(f.item)assert(hasItem(f.item));
      for(const row of f.sources)assert(mapIds().includes(row.id)&&!row.text.includes('%'));
    }
  }
}
console.log(jobs+' jobs and '+steps+' field guides checked at base and in a raid.');
