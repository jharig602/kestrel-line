import assert from 'node:assert/strict';
import { ITEMS, makeItem } from '../shared/items/registry.js';
import { addToGrid, makeInventory, makeInvGrid, locate } from '../shared/items/inventory.js';
import { createMenuAudio, itemCue, receiptCue, lidCue, pageCue, directMove } from '../client/menuAudio.js';

const all = new Set(['click','bad']);
for (const d of Object.values(ITEMS)) {
  const key = itemCue(d);
  assert.equal(receiptCue('move',{to:{c:'stash'}},'move',d),key);
  assert.equal(receiptCue('quick',{},'move',d),key);
  all.add(key);
}
for (const [id,key] of Object.entries({
  'pistol-mk3':'pistol','smg-cutter':'longGun','9mm-ball':'rounds','mag-pistol-mk3':'magazine',
  'g-frag':'canister','med-bandage':'wrapper','key-suite':'keys','bag-sling':'cloth',
  'l-water':'bottle','doc-order':'paper','case-rounds':'shell','case-tags':'tagCase','mod-finch':'hardware'
})) assert.equal(itemCue(ITEMS[id]),key,id);
assert.equal(receiptCue('move',{to:{c:'equip'}},'move',ITEMS['smg-cutter']),'slingGun');
assert.equal(receiptCue('lockItem',{},'move',null,false),'lock');
assert.equal(receiptCue('lockItem',{},'move',null,true),'unlock');
assert.equal(receiptCue('collect',{action:'sell'}),'sale');
assert.equal(receiptCue('collect',{action:'fit'}),'parcel');
assert.equal(receiptCue('fleaBuy',{},'move'),'parcel');
assert.equal(receiptCue('fleaBuy',{},'cash'),'purchase');
for (const op of ['give','accept','finish','strip','fit','eat','load','unload','heal']) {
  assert.equal(receiptCue(op),undefined); // existing specialized cues
}
for (const op of ['trace','untrace','craft','recycle','upgrade','saveKit','applyKit','buy','sell','repair','exchange','insert','eject','saveBuild','applyBuild','wear','clothes','sort','teamMail','lockItem','insure','fleaList','crewStay','fitMail']) all.add(receiptCue(op));
for (const id of ['wallet','bag-sling','keyring','case-rounds']) {
  for (const open of [true,false]) all.add(lidCue(ITEMS[id],open));
}
for (const page of ['deploy','tasks','stats','stash','traders','flea','bivouac']) all.add(pageCue(page));

const ctx={inv:makeInventory(),loot:makeInvGrid(7,7)};
const ammo=makeItem('9mm-ball',{n:3}), spare=makeItem('9mm-ball',{n:2});
const bag=makeItem('bag-sling');
assert(addToGrid(ctx.inv.pockets,ammo));
assert(addToGrid(ctx.inv.secure,spare));
assert(addToGrid(ctx.loot,bag));
const source=locate(ctx,ammo.uid), target=locate(ctx,spare.uid).entry;
const move=to=>directMove(source,to,ITEMS[ammo.id],ctx);
assert.equal(move({c:'secure',x:target.x,y:target.y}),undefined);
assert.equal(move({c:'secure',x:1,y:1}),'rounds');
assert.equal(move({c:'loot'}),undefined);
assert.equal(move({c:'pack:'+bag.uid}),undefined);
assert.equal(directMove(locate(ctx,bag.uid),{c:'bag'},ITEMS[bag.id],ctx),undefined);
ctx.inv.equip.backpack=bag;
assert.equal(directMove({root:'bag'},{c:'equip'},ITEMS[bag.id],ctx),undefined);

let layers=0, buffers=0;
const dest={};
const ac={currentTime:0,state:'suspended',sampleRate:48000,
  createBuffer(ch,n){buffers++;const data=new Float32Array(n);return {data,getChannelData:()=>data};},
  createBufferSource(){return {connect(p){assert.equal(p,dest);},start(){
    assert.ok(this.buffer.data.every(x=>Number.isFinite(x)&&Math.abs(x)<1));
    assert.ok(this.buffer.data.some(x=>Math.abs(x)>.1)); layers++;
  }};}
};
const cue=createMenuAudio({
  place(pan,g,f,echo){assert.equal(pan,0);assert.equal(echo,0);assert.ok(g>0 && g<=.32);return dest;},
  play(key,p,{at,g,rate}){assert.equal(p,dest);assert.ok(at>=0 && at<.4 && g>0 && g<1 && rate>0);layers++;},
  tone(t,d,f,f2,g,p){assert.equal(p,dest);assert.ok(t+d<=ac.currentTime+.6 && f>0 && f2>0 && g>0);layers++;},
  hiss(t,d,{g,a},p){assert.equal(p,dest);assert.ok(g>0 && a<d && t+d<=ac.currentTime+.6);layers++;}
});
cue(null,'move');cue(ac,'unzip');assert.equal(layers,0);
ac.state='running';
for (const key of all) {
  ac.currentTime++;
  layers=0;cue(ac,key);
  assert.ok(layers>0 && layers<=12,key);
  const n=layers;
  ac.currentTime+=.02;cue(ac,key);assert.equal(layers,n,key);
}
ac.currentTime++;
cue(ac,'unzip');
assert.equal(buffers,3);
console.log(Object.keys(ITEMS).length,'items,',all.size,'cue routes, repeat handling, lid caching and timed moves passed');
