// A Weasel can arrive before the contractor. Both still have an unlock path.
import assert from 'node:assert/strict';
import { newProfile } from '../server/profiles.js';
import { ask } from '../server/session.js';
import { chooseSide } from '../shared/data/hawks.js';
import { levelXp } from '../shared/data/traders.js';
import { quest } from '../shared/data/quests.js';
import { mapDef, mapIds } from '../shared/world/maps/index.js';
import { mapTasks, tasksForMap } from '../client/ui/mapTasks.js';
import { setSide } from '../client/ui/mySide.js';

globalThis.document = { createElement: () => ({
  nodeType:1, children:[], setAttribute(){},
  append(...items){this.children.push(...items);},
  replaceChildren(...items){this.children=items;},
  get textContent(){return this.children.map(c=>c.textContent ?? c).join(' ');}
}) };
function panel(p,id){
  return mapTasks(p,tasksForMap(p,mapDef(id)),()=>{}).textContent;
}
function check(p,role,shared=false){
  const answers=[];
  ask({profile:p,send:m=>answers.push(m)}, {op:'deploy',map:'mall',ask:true,role,shared,i:1});
  assert.equal(answers.length,1);
  return answers[0].err;
}
for(const side of ['Hawk','Viper']){
  const p=newProfile('Tester');
  assert.equal(chooseSide(p,side.toLowerCase()),null);
  setSide(p);
  for(const id of mapIds()) assert.doesNotThrow(()=>panel(p,id),id);
  assert.match(panel(p,'tram'),/Reach level 2/);
  p.scav.xp=levelXp(8);
  for(const id of ['s1','s4','s8']) p.scav.quests[id]={s:'done'};
  assert.equal(check(p,'scav'),undefined);
  assert(panel(p,'mall').includes(side+' locked'));
  p.xp=levelXp(8);
  for(const id of quest('line05').after) p.quests[id]={s:'done'};
  assert.match(panel(p,'mall'),/Lost Property/);
  assert.match(check(p,'pmc'),/Lost Property/);
  p.quests.line05={s:'done'};
  p.xp=levelXp(8)-1;
  assert.match(panel(p,'mall'),/Reach level 8/);
  assert.match(check(p,'pmc'),/reach level 8/);
  p.xp++;
  assert.doesNotMatch(panel(p,'mall'),/locked/);
  for(const shared of [false,true]) assert.equal(check(p,'pmc',shared),undefined);
}
console.log('Lantern Arcades unlock panel and deployment passed for Hawks, Vipers and Weasels.');
