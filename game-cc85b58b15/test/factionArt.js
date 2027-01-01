import assert from 'node:assert/strict';
import {DYES,newWardrobe,wornLook,mendWardrobe,wornPerks} from '../shared/data/clothing.js';
import {levelXp} from '../shared/data/traders.js';
import {buyClothes,wearClothes} from '../server/tailor.js';
import {operatorLook} from '../client/operatorLook.js';
import {shape} from '../client/render/people.js';
import {rosterLook} from '../client/render/rosterLook.js';
const v={wardrobe:newWardrobe(),xp:levelXp(15),money:90000,quests:{}};
v.wardrobe.owned=['dye-cedar'];
const h={...structuredClone(v),faction:'hawk'};
assert.deepEqual(wornLook(v),['#4a665d','#3a4d46','coat-issue','legs-issue','feet-issue']);
assert.equal(wornLook(h)[5],'hawk');
assert.deepEqual(wornPerks(h),wornPerks(v));
const brightness=c=>[.2126,.7152,.0722].reduce((y,w,i)=>y+w*(parseInt(c.slice(1+2*i,3+2*i),16)/255)**2.2,0);
for(const n of [0,1])assert.ok(Math.abs(brightness(wornLook(v)[n])-brightness(wornLook(h)[n]))<.006);
for(const d of DYES.filter(e=>e.faction==='hawk')){
  h.xp=levelXp(d.level-1);
  assert.match(buyClothes(h,d.id),/level/);
  h.xp=levelXp(d.level);
  assert.ok(buyClothes(v,d.id));
  assert.equal(buyClothes(h,d.id),null);
  for(const slot of ['coat','legs'])assert.equal(wearClothes(h,d.id,slot),null);
  assert.ok(wearClothes({...h,faction:'viper'},d.id,'coat'));
  const look=operatorLook(1,'pmc',h,{},null);
  assert.deepEqual(wornLook({...h,wardrobe:mendWardrobe(h.wardrobe)}),look[10]);
  assert.deepEqual(rosterLook({role:'contractor',wear:wornLook(h),gear:[]})[10],look[10]);
  assert.equal(look[10][6],d.pattern);
  for(const portrait of [true,false]){
    const {arrays}=shape(look,true,portrait);
    assert.ok(arrays.uv.includes(-({talon:2,reedbank:3,meridian:4})[d.pattern]));
    assert.ok(arrays.position.every(v=>Number.isFinite(v)&&Math.abs(v)<2));
  }
}
assert.equal(wearClothes(h,'dye-cedar','coat'),null);assert.equal(wornLook(h)[0],'#535042');
assert.equal(operatorLook(1,'scav',h,{},null)[10],null);
for(let i=0;i<9;i++){
  const look=operatorLook(1,'scav',h,{},null);look[9]=i;
  assert.ok(shape(look,i%2===0,true).arrays.position.every(Number.isFinite));
}
console.log('Passed faction dyes, access, appearance, UVs, bounds, Weasel variants and unchanged perks');
const kit={body:{id:'rig-scout'},backpack:{id:'bag-day'},helmet:{id:'helm-liner'}};
const sample=profile=>shape(operatorLook(1,'pmc',profile,kit,null),true,true).arrays.color;
const before=sample(v);
assert.notDeepEqual(sample(h),before);
assert.deepEqual(sample(v),before,'A blue cover must not recolour the next portrait');
