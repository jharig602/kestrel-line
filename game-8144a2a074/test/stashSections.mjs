import assert from 'node:assert/strict';
import { makeRng } from '../shared/core/rng.js';
import { itemsWhere,makeItem } from '../shared/items/registry.js';
import { makeInvGrid,addToGrid,canPlace,everyItem } from '../shared/items/inventory.js';
import { arrangeSections,sections,sectionKind,sectionPlan } from '../shared/items/sections.js';
import { tidy,tidyPack } from '../shared/items/tidy.js';
import { consolidate } from '../shared/data/logistics.js';
import { logistics } from '../server/logistics.js';
import { newProfile,mend,saveProfile,loadProfile,forgetProfile,useStore } from '../server/profiles.js';
import { hello,ask } from '../server/session.js';
import { S2C } from '../shared/net/protocol.js';

const area=(kind,x,y,w,h)=>({kind,x,y,w,h});
const sort=p=>tidy(p)||consolidate(p)||tidy(p);
const rows=p=>p.stash.items.map(({item,x,y,r})=>[item.id,x,y,r]);
const setup=(w=10,h=18)=>Object.assign(newProfile('Quartermaster'),{insured:[],stash:makeInvGrid(w,h)});
const add=(p,id,opts)=>{const item=makeItem(id,opts);assert(addToGrid(p.stash,item));return item;};
const mark=(p,sections)=>logistics(p,{op:'stashSections',sections});
const cells=grid=>{
  const check=makeInvGrid(grid.w,grid.h);
  for(const e of grid.items){
    assert(canPlace(check,e.item,e.x,e.y,e.r),'valid, non-overlapping footprint');
    check.items.push(e);
    if(e.item.pack)cells(e.item.pack);
  }
};
for(const d of itemsWhere(()=>true))assert(sections.some(([k])=>k===sectionKind({id:d.id})),d.id);
{
  const p=setup(),layout=[area('weapon',8,0,2,4),area('armor',0,4,3,3),area('case',5,7,2,2),area('ammo',4,1,1,1)];
  const box=add(p,'case-rounds');add(p,'carbine-line');add(p,'rig-scout');add(p,'545-standard',{n:20});
  const before=structuredClone(p.stash);
  assert.equal(mark(p,layout),null);
  assert.deepEqual(p.stash,before);
  for(const invalid of [null,{},[null],[area('weapons',0,0,1,1)],[area('med',0,0,0,1)],[area('food',9,4,2,1)],
    [area('case',-1,1,1,1)],[area('med',1,1.5,1,1)],[...layout,...layout],Array(65).fill(layout[0])]){
    assert(mark(p,invalid));assert.deepEqual(p.logistics.sections,layout);
  }
  assert.equal(sort(p),null);cells(p.stash);
  // Its own box first, the section when that is full.
  assert.deepEqual(rows(p).sort(),[['carbine-line',8,0,1],['rig-scout',0,4,0],['case-rounds',5,7,0]].sort());
  assert.equal(p.stash.items.find(e=>e.item.id==='case-rounds').item.pack.items[0].item.id,'545-standard');
  const tin=p.stash.items.find(e=>e.item.id==='case-rounds').item;
  while(addToGrid(tin.pack,makeItem('9mm-ball',{n:60})));
  add(p,'556-ball',{n:20});sort(p);cells(p.stash);
  assert.deepEqual(rows(p).find(([id])=>id==='556-ball'),['556-ball',4,1,0]);
  const once=rows(p);sort(p);assert.deepEqual(rows(p),once);
  assert.equal(tidyPack(p,box.uid),null);assert.deepEqual(rows(p),once);
  assert.equal(mark(p,[]),null);sort(p);
  assert(p.stash.items.find(e=>e.item.id==='case-rounds').item.pack.items.some(e=>e.item.id==='545-standard'));
}
{
  // A section keeps its gear out of a trunk that takes anything, and medicine out of the scrap. Salvage does go in the crate.
  const p=setup();mark(p,[area('med',0,8,3,2),area('loot',0,11,4,3)]);
  add(p,'case-trunk');add(p,'case-junk');add(p,'med-bandage');add(p,'l-tape');sort(p);cells(p.stash);
  const crate=p.stash.items.find(e=>e.item.id==='case-junk').item;
  assert.deepEqual(rows(p).find(([id])=>id==='med-bandage').slice(1,3),[0,8]);
  assert.deepEqual(crate.pack.items.map(e=>e.item.id),['l-tape']);
}
{
  const p=setup(5,6);
  const fixed=add(p,'l-tape'),insured=add(p,'l-tape');
  p.logistics.locks=[fixed.uid];p.insured=[insured.uid];
  for(let i=0;i<3;i++)add(p,'med-bandage',{fir:!!i});
  for(const e of p.stash.items.slice(2))e.item.left=1;
  mark(p,[area('med',0,0,3,1),area('overflow',2,3,1,1)]);
  tidy(p);cells(p.stash);
  assert.deepEqual(rows(p).map(e=>e.slice(1,3)),[[0,0],[1,0],[2,0],[2,3],[0,5]]);
  mark(p,[area('med',0,0,3,1)]);tidy(p);
  assert.deepEqual(rows(p).slice(-2).map(e=>e.slice(1,3)),[[0,5],[1,5]]);
}
{
  const map=new Map();
  useStore({read:key=>map.get(key)??null,write:(key,v)=>map.set(key,v)});
  const p=setup(),messages=[],layout=[area('ammo',6,3,4,2)];
  delete p.logistics.sections;mend(p);assert.deepEqual(p.logistics.sections,[]);
  add(p,'545-standard',{n:8});saveProfile(p);
  const conn={id:'tester',rtt:0,send:m=>messages.push(structuredClone(m)),close(){}};
  hello(conn,{token:p.id});
  const send=(op,extras={})=>{
    messages.length=0;ask(conn,{op,...extras,i:1});
    const reply=messages.find(m=>m.t===S2C.ANSWER);
    assert(reply&&!reply.err,reply?.err);
    return messages.find(m=>m.t===S2C.PROFILE).p;
  };
  const saved=send('stashSections',{sections:layout});
  assert.deepEqual(saved.logistics.sections,layout);
  assert.equal(saved.stash.items[0].x,0);
  const sorted=send('sort');
  assert.deepEqual(rows(sorted),[['545-standard',6,3,0]]);
  forgetProfile(p.id);const back=loadProfile(p.id);
  assert.deepEqual(back.logistics.sections,layout);
  assert.deepEqual(rows(back),rows(sorted));
  back.stash.h+=8;mend(back);assert.deepEqual(back.logistics.sections,layout);
}
{
  // Stress dense, rotated layouts with anchors. Even if greedy repacking
  // fails, the fallback has to preserve every instance and its contents.
  const rng=makeRng(172),ids=['carbine-line','l-tape','helm-liner','rig-scout','pistol-mk3','bag-day','med-tin','smg-kite'];
  for(let round=0;round<100;round++){
    const p=setup(10,9);
    for(let i=0;i<65;i++)addToGrid(p.stash,makeItem(ids[Math.floor(rng.next()*ids.length)]));
    const entries=rng.shuffle([...p.stash.items]),anchors=entries.splice(0,round%5);
    const snapshot=structuredClone(anchors);
    const before=[...everyItem({stash:p.stash})].map(it=>it.uid).sort();
    p.stash.items=arrangeSections(p.stash,[area('weapon',2,0,6,4),area('armor',0,4,8,4),area('overflow',8,0,2,9)],anchors,entries);
    cells(p.stash);assert.deepEqual(anchors,snapshot);
    assert.deepEqual([...everyItem({stash:p.stash})].map(it=>it.uid).sort(),before);
  }
}
console.log('Stash sections passed, including save reload, server sorting, anchors, rotation, overflow and 100 packed layouts.');
