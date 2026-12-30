import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { HUSHED, WEAPONS, gunTag } from '../shared/items/weapons.js';
import { makeItem, itemDef, fitsPart, fitsMag } from '../shared/items/registry.js';
import { AMMO } from '../shared/items/ammo.js';
import { TRADERS } from '../shared/data/traders.js';
import { makeRng } from '../shared/core/rng.js';
import { makeKit } from '../server/loot.js';
import { GUNS, shot, hushed, blast } from '../client/synth.js';
import { reportMix } from '../client/reports.js';
import { fieldModel, partModel } from '../client/ui/fieldModels.js';
import { raster } from '../client/ui/armory.js';

const names=['carbine-rook','carbine-basin','smg-spur','smg-kite','shotgun-boar',
  'rifle-rampart','rifle-ash','rifle-hail','revolver-torch','revolver-bison'];
assert.deepEqual(Object.keys(WEAPONS).slice(50,60),names);
const stock=TRADERS.find(t=>t.id==='vessel').stock;
const tier=id=>stock.find(group=>group.includes(id))?.[0]||Infinity;
const distinct=new Set();
const draw=gun=>Buffer.from(raster(fieldModel(gun),200,100,.3,.12)).toString('base64');
for(const id of names) {
  const gun=makeItem(id), def=WEAPONS[id];
  assert(tier(id)<=4 && tier(gun.ammoId)<=tier(id));
  assert.equal(AMMO[gun.ammoId].calibre,def.calibre);
  if(def.cylinder || def.shellTime) assert(!gun.magazine);
  else for(const prefix of ['mag-','long-','reserve-']) {
    assert(tier(prefix+id)<=tier(id));
    const mag=makeItem(prefix+id);
    assert(fitsMag(gun,mag));
    assert(!fitsMag(makeItem('carbine-line'),mag));
  }
  distinct.add(draw(gun));
}
assert.equal(distinct.size,10);
for (const [part,pair] of [['mod-mantle',names.slice(0,2)],['mod-finch',names.slice(2,4)]]) {
  assert(partModel(part).length>0);
  for (const id of Object.keys(WEAPONS)) {
    const gun=makeItem(id), item=makeItem(part);
    assert.equal(fitsPart(gun,item),pair.includes(id));
    if(!pair.includes(id))continue;
    const bare=draw(gun);
    gun.mods[itemDef(part).slot]=item;
    assert.notEqual(draw(gun),bare);
  }
}
const rng=makeRng(99), seen=new Set();
for(const kind of ['scav','contractor','guard'])for(let i=0;i<650;i++) {
  const inv=makeKit(kind,rng);
  for(const gun of [inv.equip.primary,inv.equip.sidearm]) if(gun) {
    assert.equal(AMMO[gun.ammoId].calibre,WEAPONS[gun.id].calibre);
    seen.add(gun.id);
  }
}
assert.deepEqual(names.filter(id=>!seen.has(id)),[]);
const bank=readFileSync(new URL('../client/reports.mp3',import.meta.url));
assert(bank.length>50000 && bank.length<100000);
function peak(x){
  let max=0;
  for(const v of x) max=Math.max(max,Math.abs(v));
  assert(max>0 && max<=1);
  return max;
}
for(const [id,w] of Object.entries(WEAPONS)) {
  assert(gunTag(id,false)<HUSHED && gunTag(id,true)===gunTag(id,false)+HUSHED);
  const a=reportMix(w,GUNS[id].burn,0,1,false), b=reportMix(w,GUNS[id].burn,1,.2,true);
  assert(a.start!==b.start && b.start+.65<=2.61);
  assert(b.rate>0 && a.fade>b.fade && a.gain>b.gain);
  assert(peak(hushed(44100,rng,id))<peak(shot(44100,rng,id))*.35);
}
for(const rate of [32000,44100,48000]) {
  const a=blast(rate,makeRng(14));
  assert.deepEqual(a,blast(rate,makeRng(14)));
  assert.notDeepEqual(a,blast(rate,makeRng(12)));
  assert(peak(a)>.9);
  assert(peak(a.slice(0,rate*.095))>peak(a.slice(rate*.75)));
}
console.log('Ten new loadouts, field models, kit drops, two fitted parts, all gun voices and blast envelopes passed.');
