import assert from 'node:assert/strict';
import {loadMap,mapIds} from '../shared/world/maps/index.js';
import {heightAt} from '../shared/world/maps/grades.js';
import {flights} from '../shared/world/flights.js';
import {navFor,findPath,indexOf} from '../shared/world/nav.js';
import {DECK} from '../shared/sim/deck.js';
import {galleryDeck,galleryRails} from '../client/render/gallery.js';
import {Builder} from '../client/render/surface.js';
let total=0;
for(const id of mapIds()){
 if(!loadMap(id).land?.entries||['tram','mall'].includes(id))continue;
 const m=loadMap(id),nav=navFor(m);
 const route=(...points)=>{
   const pts=points.map(([x,y,z=0])=>({x:x+.5,y:y+.5,z}));
   for(const [i,p] of pts.entries()){
     assert(nav.main[indexOf(nav,p.x,p.y,p.z)],id+' blocked '+JSON.stringify(p));
     if(i)assert(findPath(nav,pts[i-1],p)?.length,id+' path missing');
   }
 };
 const objects=m.fittings.filter(x=>x.roadside);
 assert(objects.length>20);
 total+=objects.length;
 for(const [x,X,v,r] of m.land.spans)for(let j=v-r;j<=v+r;j++)for(let i=x;i<X;i++){
    assert(m.land.overWater[j*m.w+i]&&m.floors[0].deck[j*m.w+i]!==DECK.NONE);
 }
 const a=m.land.heights;
 if(a){
   assert.equal(a.length,(m.w+1)*(m.h+1));
   for(let i=0;i<a.length;i++){
     if(i%(m.w+1))assert(Math.abs(a[i]-a[i-1])<.311,id+' slope X');
     if(i>m.w)assert(Math.abs(a[i]-a[i-m.w-1])<.311,id+' slope Y');
   }
   for(const q of m.zones.filter(q=>!q.z&&!q.openAir&&!q.id.startsWith('outer-'))){
     const h=heightAt(m,q.x0,q.y0);
     assert(Math.abs(heightAt(m,q.x1+1,q.y1+1)-h)<.01,id+' uneven '+q.id);
   }
 }
 if(id==='checkpoint'){
   const exit=m.extracts.find(e=>e.name==='East Exit');
   assert(!exit.require);
   route([163,42],[163,47],[161,88],[211,88],[231,78],[235,76]);
   const access=flights(m).list.filter(s=>s.lo===m.basement);
   assert.equal(access.length,2);
   for(const s of access)assert(m.zones.some(q=>['bakehouse','coach'].includes(q.id)&&s.x>q.x0&&s.x<q.x1&&s.y>q.y0&&s.y<q.y1));
 }
 if(id==='blackpine'){
  route([78,118],[79,121],[86,121],[86,129]);
  assert.equal(new Set(m.land.hides.map(q=>q.x+','+q.y)).size,9);
  for(const q of m.land.hides)assert(m.spawns.every(s=>Math.hypot(s.x-q.x,s.y-q.y)>=29));
 }
 if(id==='resort')route([60,88],[60,90],[60,98],[60,106],[60,108]);
 if(id==='mill')assert.equal(m.floors[0].deck[28*m.w+76],DECK.NONE);
 if(id==='freight')route([183,29],[202,29],[202,28,1],[202,44,1],[202,45],[220,45]);
 if(id==='tunnels'){
  route([120,56],[120,61],[136,61],[141,61],[146,57],[152,52]);
  for(let i=0;i<=10;i++){
   const x=141+i,y=61-Math.round(i*13/16);
   assert(nav.main[indexOf(nav,x+.5,y+.5,0)],'Bypass obstructed '+[x,y]);
  }
  const b=new Builder();galleryDeck(b,m.floors[1]);galleryRails(b);
  assert(b.p.every(Number.isFinite)&&b.p.length>12000);
 }
 console.log(id,objects.length,'roadside objects');
}
console.log(total,'total');
