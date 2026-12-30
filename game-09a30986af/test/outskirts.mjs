import assert from 'node:assert/strict';
import {mapIds,loadMap} from '../shared/world/maps/index.js';
import {country} from '../client/render/country.js';
import {approach,yard} from '../client/render/outlands.js';
import {shoreline} from '../client/render/perimeter.js';
import {Builder} from '../client/render/surface.js';
import {bandAt,boundarySites} from '../shared/world/border.js';
import {lift} from '../client/render/grade.js';
const hash=(x,y)=>{const r=Math.sin(127.1*x+311.7*y)*43758.5453;return r-Math.floor(r)};
for(const id of mapIds()){
 const m=loadMap(id),{w,h}=m,land=new Builder(),f=m.floors[0];
 const arrays=[f.deck,m.grid.cells,f.surface,m.land.heights,m.grid.border?.field].filter(Boolean);
 const original=arrays.map(a=>a.slice()),signs=boundarySites(m);
 const outside=(x,y)=>x<0||y<0||x>=w||y>=h;
 const sides=[0,0,0,0];
 let trunks=0,plants=0,rocks=0;
 function add(kind,x,y,a){
  assert(Number.isFinite(a));
  if(!outside(x,y))return;
  assert(approach(m,x,y)>=.9,id+' plant in road');
  assert(!yard(m,x,y),id+' plant on concrete');
  if(bandAt(m.grid,x,y))assert.equal(kind,'grass');
  if(kind==='tree')trunks++;
  if(kind==='stone')rocks++;
  plants++;
  sides[y<0?0:x>=w?1:y>=h?2:3]++;
 }
 const {sheet,shorelineWater}=country(m,{add,tree:(...p)=>add('tree',...p)},hash,land);
 assert(plants>100,id);
 assert(sides.every((n,i)=>n>0||id==='freight'&&i===0));
 const bank=new Builder();
 shoreline(m,bank,{add},new Builder(),hash,shorelineWater);
 for(const g of [sheet,land,bank]){
  lift(m,g);
  for(const values of [g.p,g.n,g.uv,g.c])assert(values.every(Number.isFinite),id);
  assert(g.i.every(i=>i>=0&&i*3<g.p.length));
 }
 for(let i=0;i<land.p.length;i+=3){
  const x=land.p[i],y=land.p[i+2];
  assert(outside(x,y),id+' scenery crossed grid');
  assert(!bandAt(m.grid,x,y),id+' obstacle in signed strip at '+x+','+y);
 }
 let asphalt=0;
 for(let i=0;i<sheet.p.length/3;i++){
  const x=sheet.p[3*i],y=sheet.p[3*i+2];
  if(x>1&&y>1&&x<w-1&&y<h-1)assert(sheet.uv[i*2+1]>=0);
  if(sheet.uv[2*i+1]<0){assert.equal(sheet.uv[2*i],0);asphalt++}
  if(id==='freight'&&x>=w-1&&y>12&&y<99)assert(sheet.uv[2*i+1]<-1);
  if(id==='mill'&&x===34&&y<=1&&y>=-5)assert(sheet.uv[2*i+1]<-.87);
 }
 if(id==='mill')assert(!shorelineWater(34,0));
 if(['freight','checkpoint','mill','resort','relay'].includes(id))assert(asphalt>45);
 for(const [i,a] of arrays.entries())assert.deepEqual(a,original[i]);
 assert.deepEqual(boundarySites(m),signs);
 assert(land.i.length/3<75000);
 console.log(id,{trunks,plants,rocks,sides,triangles:land.i.length/3});
}
