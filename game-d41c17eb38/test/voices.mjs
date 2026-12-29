import assert from 'node:assert/strict';
import { dispatches, greeting } from '../shared/data/dispatches.js';
import { questsFor } from '../shared/data/quests.js';
import { TRADERS } from '../shared/data/traders.js';
import { TAILOR } from '../shared/data/clothing.js';
import { MAREN } from '../shared/data/quests.js';

for(const who of [...TRADERS,TAILOR,MAREN]){
  const side=who.id==='maren'?'scav':'contractor';
  const rows=dispatches[who.id];
  assert.ok(rows.length>=3 && !rows.at(-1)[0]);
  const p={quests:{},scav:{quests:{}}};
  const mine=side==='scav'?p.scav.quests:p.quests;
  for(const [id,line] of [...rows].reverse()) {
    if(id){
      assert.ok(questsFor(side).some(q=>q.id===id),id);
      mine[id]={s:'active'};
      assert.notEqual(greeting(p,who),line);
      mine[id].s='done';
    }
    assert.equal(greeting(p,who),line);
  }
}
console.log('Seven contacts, including the independent canteen progression.');
