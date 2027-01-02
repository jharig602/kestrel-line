import assert from 'node:assert/strict';
import {SMART_GLASSES,smartTier} from '../shared/items/smartGlasses.js';
import {makeItem,itemDef} from '../shared/items/registry.js';
import {makeInventory,fitsSlot} from '../shared/items/inventory.js';
import {wearEffect} from '../shared/items/lineSupply.js';
import {nightSight} from '../shared/sim/beams.js';
import {TRADERS} from '../shared/data/traders.js';
import {loadMap} from '../shared/world/maps/index.js';
import {searchable} from '../shared/world/furniture.js';
import {smartFind} from '../server/loot.js';
import {shape} from '../client/render/people.js';
import {smartReadout,terrainRange,drawSmartGlasses} from '../client/ui/smartHud.js';
import {navFor,pointOf,clearWalk} from '../shared/world/nav.js';
import {makeGrid} from '../shared/sim/grid.js';
import {MAT} from '../shared/sim/materials.js';
const map=loadMap('checkpoint'),nav=navFor(map);
const p=nav.open.map(i=>pointOf(nav,i)).find(q=>!q.z&&clearWalk(nav,q,{...q,x:q.x+8}));
const inv=makeInventory(),me={...p,aim:0,weapon:{mag:17},clouds:[]};
const state={map,inv,me,view:{w:850,h:480,weather:{wind:4.2,fog:0},unproject:()=>[me.x+6,me.y]},cursor:{x:420,y:240},mates:[{x:me.x+5,y:me.y,z:0,how:0}],tracked:{x:me.x,y:me.y+8,z:0}};
assert.equal(smartReadout(state),null);
for(const d of SMART_GLASSES){
 const it=makeItem(d.id),def=itemDef(d.id);inv.equip.eyes=it;
 assert.equal(smartTier(inv.equip),d.tier);assert(fitsSlot('eyes',it));assert(!fitsSlot('face',it));
 assert.equal(wearEffect(inv.equip,'eyes'),0);assert.equal(nightSight(inv.equip),null);
 assert(TRADERS.find(t=>t.id==='marchetti').stock.some(row=>row[0]>=3&&row.includes(d.id)));
 assert.equal(def.rarity,d.tier===1?2:3);
 const read=smartReadout(state);assert.equal(read.range,6);assert.equal(read.rounds,d.tier>=2?17:undefined);
 assert.equal(!!read.squad,d.tier>=2);assert.equal(!!read.objective,d.tier>=2);assert.equal(!!read.wind,d.tier===3);
 const {arrays}=shape([1,'player','carbine-line','helm-brakeman',null,null,null,1,[],0,null,null,[null,null,d.id,null,null]],true);
 for(const v of Object.values(arrays))if(ArrayBuffer.isView(v))assert(v.every(Number.isFinite));
}
assert.equal(terrainRange(map,{...me,dazzled:1},[me.x+6,me.y]),null);
const walls=makeGrid(70,10),demo={grid:walls,floors:[{walls}]},eye={x:5.5,y:4.5,z:0,clouds:[]};
assert.equal(terrainRange(demo,eye,[35.5,4.5],{}),30);
assert.equal(terrainRange(demo,eye,[35.5,4.5],{fog:.95}),null);
assert.equal(terrainRange(demo,{...eye,whiteout:true},[35.5,4.5],{}),null);
assert.equal(terrainRange(demo,{...eye,clouds:[{x:12,y:4.5,z:0,radius:4}]},[35.5,4.5],{}),null);
walls.cells[4*70+10]=MAT.CONCRETE;
assert.equal(terrainRange(demo,eye,[35.5,4.5],{}),5);
const found=new Set();
for(const id of ['relay','mall','garrison']){
 const m=loadMap(id),drops=[];
 for(let seed=1;seed<=250;seed++)for(const c of searchable(m)){
    const it=smartFind(c,{map:m,mapId:id,seed});if(it){drops.push(it);found.add(it);}
 }
 assert(drops.length>0,id);
}
assert.equal(found.size,3);
assert(searchable(map).every(c=>!smartFind(c,{map,mapId:'checkpoint',seed:9})));
const text=[],ctx={save(){},restore(){},fillRect(){},strokeRect(){},beginPath(){},rect(){},clip(){},moveTo(){},lineTo(){},stroke(){},fill(){},measureText(s){return {width:s.length*6}},fillText(s){text.push(s)}};
drawSmartGlasses(ctx,state);assert(text.some(t=>t.includes('17 rd')));assert(text.some(t=>t.includes('Wind')));
state.bagOpen=true;assert.equal(smartReadout(state),null);
console.log('Smart glasses: three tiers, slot and trade, targeted stock, model, range and fog restrictions, independent HUD and no NV/flash bonus passed.');
// Edge aiming on narrow screens should never chop off the magazine count.
state.bagOpen=false;
for(const [w,h] of [[568,320],[844,390],[360,740],[1440,900]]){
  Object.assign(state.view,{w,h});
  for(const [x,y] of [[0,0],[w,h],[w/2,95],[w/2,h/2]]){
    state.cursor={x,y};state.tools={range:24};
    const rects=[];
    drawSmartGlasses({...ctx,strokeRect(...r){rects.push(r)}},state);
    assert.equal(rects.length,2);
    const [strip,range]=rects;
    assert(strip[1]>89);
    for(const [l,t,width,height] of rects)assert(l>=0&&t>=0&&l+width<=w&&t+height<=h);
    assert(range[1]+range[3]<=strip[1]||range[1]>=strip[1]+strip[3]||
      range[0]+range[2]<=strip[0]||range[0]>=strip[0]+strip[2]);
  }
}
