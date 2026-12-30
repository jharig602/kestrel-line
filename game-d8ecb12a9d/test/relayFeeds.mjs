import {hasRoomDetails} from '../shared/world/maps/roomPlans.js';
import assert from 'node:assert/strict';
import {loadMap} from '../shared/world/maps/index.js';
import {relayFeeds,yardAprons} from '../client/render/yardAprons.js';
import {relayBroadcast} from '../client/render/relayBroadcast.js';
import {localWorks} from '../client/render/districtDetails.js';
import {Builder} from '../client/render/surface.js';
const m=loadMap('relay'),q=m.zones.find(a=>a.id==='broadcast');
const {bits}=relayBroadcast(m,{q,count:4}),b=new Builder();
localWorks(b,m);
for(const part of [b,bits])for(const a of [part.n,part.p,part.c])assert(a.every(Number.isFinite));
const inside=(f,[x,y])=>x>=f.x&&y>=f.y&&x<f.x+f.w&&y<f.y+f.h;
for(const {path,van} of relayFeeds){
 const from=path[0],to=path.at(-1);
 const rack=point=>m.fittings.some(f=>f.kind==='battery'&&inside(f,point));
 assert(rack(to));
 if(van)assert(m.land.cover.some(f=>f.kind==='van'&&inside(f,from)));
 else{
   assert.equal(Math.floor(from[1]),q.y1+1);
   assert(m.grid.cells[q.y1*m.w+Math.floor(from[0])]);
 }
}
// All four ground passes restore the caller's drawing context.
for(const id of ['quarry','blackpine','resort','relay']){
 let depth=0,count=0;
 const ctx={save(){depth++},restore(){depth--}};
 for(const op of ['beginPath','fill','stroke','fillRect','arc','moveTo','lineTo'])ctx[op]=(...args)=>{
   assert(depth>0&&args.every(Number.isFinite));count++;
 };
 yardAprons(ctx,id);
 assert.equal(depth,0);
 if(hasRoomDetails(id))assert(count>30);else assert.equal(count,0);
}
console.log('Relay feed endpoints, shell and active and inactive yard surfaces verified.');
