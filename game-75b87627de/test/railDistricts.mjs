import assert from 'node:assert/strict';
import {loadMap} from '../shared/world/maps/index.js';
import {lanePaint} from '../client/render/lanePaint.js';
import {streetPaint} from '../client/render/quayside.js';
import {roadLines} from '../client/render/roadwork.js';
import {equipment} from '../client/render/outdoors.js';
import {cargo} from '../client/render/railPort.js';
import {streetFurniture} from '../client/render/crossingKit.js';
import {cinemaSeats} from '../client/render/aurora.js';
import {materials,furniture} from '../client/render/specimen.js';
import {Builder} from '../client/render/surface.js';
import {fieldWear} from '../client/render/fieldWear.js';
import {hardwareUV,hardwareFinish} from '../client/render/hardwareFinish.js';

assert.equal(materials[13],'ceramic');assert.equal(materials[25],'logs');
assert(fieldWear.includes('cell==13.'));
for(const part of [hardwareUV,hardwareFinish])assert(part.includes('cell==25.'));
const counts={};
let rails=0;
globalThis.Path2D=class {
 lineTo(x,y){assert(Number.isFinite(x+y));}
};
for(const [id,paint,base] of [['checkpoint',lanePaint,3.64],['freight',streetPaint,3.92],['tunnels',roadLines,3.69]]){
 const map=loadMap(id);
 const lines=map.land.lines.filter(l=>l.kind==='rail');
 let depth=0,segments=0;
 const g=new Proxy({
  save(){depth++},restore(){depth--},
  stroke(){if(this.lineWidth===base)segments++},
  setLineDash(d){assert(d.every(a=>a>0&&Number.isFinite(a)))}
 },{get:(obj,k)=>obj[k]??(()=>{})});
 paint(g,{...map,land:{...map.land,lines}},id==='tunnels'?null:1);
 assert.equal(depth,0);
 assert.equal(segments,lines.length,id);
 rails+=segments;
}
assert.equal(rails,6);
for(const id of ['checkpoint','freight','quarry','tunnels']){
 for(const f of loadMap(id).fittings){
  const kind=f.venue==='cinema'?'cinema':f.kind;
  const draw=kind==='cinema'?cinemaSeats:kind==='wagon'&&id==='freight'&&!f.venue?cargo:
    !f.roadside?null:kind==='concrete'?streetFurniture:['drill','hoist','excavator'].includes(kind)?equipment:null;
  if(!draw)continue;
  const b=new Builder();b.profile=furniture[f.kind];draw(b,f);
  const g=b.build();g.computeBoundingBox();
  const {min,max}=g.boundingBox;
  assert(b.i.length&&b.p.every(Number.isFinite),kind);
  assert(min.y>=-.003&&min.y<.045&&max.y> .6,[kind,min.y,max.y]);
  assert(min.x>=f.x&&min.z>=f.y&&max.x<=f.x+f.w&&max.z<=f.y+f.h,[kind,min.x,min.z,max.x,max.z]);
  counts[kind]=(counts[kind]||0)+1;
 }
}
assert.deepEqual(counts,{cinema:8,concrete:5,wagon:6,hoist:6,excavator:6,drill:5});
console.log('Railway paths',rails,counts);
