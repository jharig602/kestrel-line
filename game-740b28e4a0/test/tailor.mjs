// Every catalogue item must have its own silhouette, even under identical dye and raid gear.
import assert from 'node:assert/strict';
import { shape, BONE_COUNT } from '../client/render/people.js';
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
    assert(a.skinIndex.every(i=>i<BONE_COUNT) && a.skinWeight.length===a.position.length/3*4,c.name);
    assert(!silhouettes.some(v=>v.length===a.position.length && v.every((n,i)=>n===a.position[i])),c.name);
    silhouettes.push(a.position);
    assert.match(materials(c.id).panel,/^#[a-f0-9]{6}$/i);
  }
  wardrobe.on[slot]=before;
}
for (const d of DYES) {
  wardrobe.dye.coat=d.id;
  const [coat,legs]=wornLook({wardrobe,faction:d.faction});
  assert.equal(coat,d.colour || '#4a665d'); if(!d.faction)assert.equal(legs,'#3a4d46');
}
console.log('Tailor passed', CLOTHES.length, 'garments in raid gear and',DYES.length,'dyes.');

// A career can change cuts without dropping its starting supplies or buying twice.
import { newProfile, saveProfile, loadProfile, useStore } from '../server/profiles.js';
import { levelXp } from '../shared/data/traders.js';
import { buyClothes, wearClothes } from '../server/tailor.js';
import { wornPerks } from '../shared/data/clothing.js';
const files=new Map(), store={read:k=>files.get(k),write:(k,v)=>files.set(k,v)};
useStore(store);
let player=newProfile('Miller');
player.quests.line01={s:'done',g:[1,3]};
player.money=2000000;
const packed=p=>p.inv.pockets.items.map(e=>e.item.uid).sort();
const original=packed(player);
for(const [set,dye,cut,carry] of [['ferry','teal',[6,2],1],['mill','silt',[4,4],3]]){
  for(const [slot] of WEAR_SLOTS){
    const id=slot+'-'+set, item=CLOTHES.find(c=>c.id===id),before=player.money;
    player.xp=levelXp(item.level)-1;
    assert(buyClothes(player,id));
    player.xp++;
    assert.equal(buyClothes(player,id),null);
    assert(buyClothes(player,id));
    assert.equal(player.money,before-item.price);
    assert.equal(wearClothes(player,id),null);
  }
  assert.equal(buyClothes(player,'dye-'+dye),null);
  assert.equal(wearClothes(player,'dye-'+dye,'coat'),null);
  const look=wornLook(player);
  saveProfile(player);useStore(store);player=loadProfile(player.id);
  assert.deepEqual(wornLook(player),look);
  assert.deepEqual([player.inv.pockets.w,player.inv.pockets.h],cut);
  assert.deepEqual(packed(player),original);
  assert.equal(wornPerks(player).carry,carry);
}
console.log('Outfit gates, prices, perks, pocket changes and persistence passed.');
