// The wardrobe supplies the shoe when the equipment slot is empty.
// Check both sides of the character, below the trouser cuff.
import assert from 'node:assert/strict';
import { kitLook } from '../client/render/studio.js';
import { shape } from '../client/render/people.js';
import { newWardrobe } from '../shared/data/clothing.js';

function shoes(boots, equipped, me=true, portrait=true) {
  const wardrobe=newWardrobe();
  wardrobe.on.feet=boots;
  const equip=equipped ? {feet:{id:equipped}} : {};
  const look=kitLook({inv:{equip},wardrobe});
  const {arrays:a}=shape(look,me,portrait);
  const foot=[];
  for (let i=0;i<a.position.length;i+=3) {
    if (a.position[i+1]>.10) continue;
    foot.push(...a.position.slice(i,i+3),...a.color.slice(i,i+3));
  }
  assert.ok(foot.length>0 && foot.every(Number.isFinite));
  return foot;
}
const issue=shoes('feet-issue');
assert.deepEqual(shoes(null),issue);
assert.deepEqual(shoes('feet-issue',null,false),issue);
assert.deepEqual(shoes('feet-issue',null,true,false),issue);
for (const id of ['feet-mountain','feet-ferry','feet-mill','feet-felt','feet-marsh'])
  assert.notDeepEqual(shoes(id),issue,id);
for (const id of ['wear-canvas-walkers','wear-felt-patrol-boots','wear-needle-soles','st-boots']) {
  const fitted=shoes('feet-issue',id);
  assert.notDeepEqual(fitted,issue,id);
  assert.deepEqual(shoes('feet-mountain',id),fitted,id+' must hide the wardrobe shoe');
  assert.deepEqual(shoes('feet-grid',id),fitted,id+' must hide patterned panels');
}
console.log('Default, missing, inspected, field and equipped footwear passed');
