// Every catalogue item must have its own silhouette, even under identical dye and raid gear.
import assert from 'node:assert/strict';
import { shape } from '../client/render/people.js';
import { newWardrobe, wornLook, CLOTHES, WEAR_SLOTS, DYES } from '../shared/data/clothing.js';
import { materials } from '../client/render/cloth.js';

const wardrobe = newWardrobe();
for (const [slot] of WEAR_SLOTS) {
  const before = wardrobe.on[slot], silhouettes = [];
  for (const c of CLOTHES.filter(piece=>piece.slot===slot)) {
    wardrobe.on[slot]=c.id;
    const wear=wornLook({wardrobe});
    const look=[4,'contractor','carbine-line','helm-breaker','rig-revetment','bag-day',null,1,[],24,wear];
    const {arrays:a}=shape(look,false);
    assert(a.position.length>0 && a.position.every(Number.isFinite),c.name);
    assert(a.color.every(Number.isFinite) && a.color.length===a.position.length,c.name);
    assert(a.index.every(i=>i<a.position.length/3),c.name);
    assert(a.skinIndex.every(i=>i<10) && a.skinWeight.length===a.position.length/3*4,c.name);
    assert(!silhouettes.some(v=>v.length===a.position.length && v.every((n,i)=>n===a.position[i])),c.name);
    silhouettes.push(a.position);
    assert.match(materials(c.id).panel,/^#[a-f0-9]{6}$/i);
  }
  wardrobe.on[slot]=before;
}
for (const d of DYES) {
  wardrobe.dye.coat=d.id;
  const [coat,legs]=wornLook({wardrobe});
  assert.equal(coat,d.colour || '#4a665d'); assert.equal(legs,'#3a4d46');
}
console.log('Tailor passed', CLOTHES.length, 'garments in raid gear and',DYES.length,'dyes.');
