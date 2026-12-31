import {clipRoads,roadLayout} from './roadLayout.js';
import {MAT} from '../../shared/sim/materials.js';
import {stops} from '../../shared/world/maps/cordon.js';
export function lanePaint(g,map,P){
 g.save();g.scale(P,P);clipRoads(g,map);g.lineJoin='round';g.lineCap='butt';
 const chalk='#e6e5d6df',kerb='#d9d6bc',black='#282c32',sides=[-1,1];
 function line(points,c,width,d=[]){
   g.setLineDash(d);g.strokeStyle=c;g.lineWidth=width;g.beginPath();
   points.forEach(([x,z],j)=>j?g.lineTo(x,z):g.moveTo(x,z));g.stroke();
 }
 const arrow=(x,z,a=0)=>{
  g.save();g.translate(x,z);g.rotate(a);g.fillStyle=chalk;g.fillRect(-1.76,-.14,2.36,.28);
  g.beginPath();g.moveTo(.45,-.59);g.lineTo(1.92,0);g.lineTo(.45,.59);g.fill();g.restore();
 };
 for(const {kind,r,points} of roadLayout(map)){
   if(kind!=='road')continue;
   const path=points.map(([x,y])=>[x+.5,y+.5]);
   // The highway's generic paint stops at the east bridge joint.
   const end=points[0][0]===0&&points[0][1]===72?105:110;
   g.save();g.beginPath();g.rect(0,0,end,144);g.rect(110,0,130,51);g.rect(110,93,130,51);g.clip();
   line(path,'#d5d4bc7f',2*r+.77);line(path,'#44484eec',2*r+.35);
   if(r>=3)line(path,kerb,.137,[2.2,2.7]);g.restore();
 }
 // Cut a stone forecourt into the old market road.
 g.fillStyle='#908778ce';g.fillRect(54,42,22,10);
 for(let j=0;j<13;j++)line([[54,42+j*.8],[76,42+j*.8]],'#4e4c474a',.043);
 for(let j=0;j<6;j++)line([[56+j*3.5,42],[56+j*3.5,52]],'#cdc4b594',.086);
 g.strokeStyle='#dfc698';g.lineWidth=.21;g.strokeRect(54.66,42.7,20.6,8.55);
 g.beginPath();g.arc(65,47,2.06,0,Math.PI*2);g.stroke();
 // Follow riverBridge's 6.30 m between edge stripes. Add a divider
 // only once the new outer lane has room, never eight lanes on a span.
 for(let j=-4;j<=4;j++){
   const edge=Math.abs(j)===4,pts=[];
   for(let x=105;x<=134;x++){
     const q=(x-105)/29,u=q*q*(3-2*q);
     const half=3.15+12.85*u,spacing=3.15+.85*u;
     if(!edge && half-Math.abs(j)*spacing<2.65)continue;
     pts.push([x,72.5-4*u+(edge?Math.sign(j)*half:j*spacing)]);
   }
   line(pts,edge?kerb:chalk,edge?.23:.155,j%2||j===0?[2.2,2.2]:[]);
 }
 // Keep the full path for dash phase in the plaza and far approach.
 for(let j=0;j<=8;j++){
   const z=52.5+j*4;
   const pts=[];
   for(let i=0;i<=128;i++){
     const q=Math.max(0,Math.min(1,i/28,(128-i)/22)),u=q*q*(3-2*q);
     pts.push([106+i,72+(j-4)*.85+(z-72-(j-4)*.85)*u]);
   }
   g.save();g.beginPath();g.rect(134,0,map.w-134,map.h);g.clip();
   line(pts,j===0||j===8?kerb:chalk,j===0||j===8?.23:.155,j%2?[2.2,2.2]:[]);
   g.restore();
   if(j>0&&j<8)for(const x of [134,163,196])arrow(x,z-2);
 }
 for(const bank of stops)for(const [x,z] of bank){
   const points=[[x-6,z+.5],[x-3,z-.39],[x+3,z-.39],[x+6,z+.5],[x+3,z+1.39],[x-3,z+1.39],[x-6,z+.5]];
   line(points,kerb,.146);
   line([[x-5,z+1.4],[x-5,z+3.69]],chalk,.32);
 }
 for(const s of sides)line([[119,81+s*2.39],[133,88.5+s*2.39],[205,88.5+s*2.39],[220,84.5+s*2.39],[236,76.5+s*2.39],[241,76.5+s*2.39]],kerb,.18);
 for(let j=0;j<=12;j++){
   const x=52+j*1.96;
   line([[x,43],[x,51.36]],'#41393055',.053);
 }
 // A worn crossing through the gap between the tow truck and patrol car.
 // Keep the broken centreline clear and the ends off the parked vehicles.
 for(let i=0;i<10;i++){
   const z=68.27+i*.92;
   const inset=i<5?0:.44;
   line([[61.24+inset,z],[63.91+inset,z]],i%3?'#dfdac6ac':'#d3cfbb94',.42);
 }
 for(const x of [10,30,47,87])for(const s of sides)arrow(x,72.5+s*2.1,s>0?0:Math.PI);
 for(const {x,y,w,h,kind,motor} of map.fittings)if(motor&&(kind==='sedan'||kind==='van'||kind==='semi')&&!(x>104&&y>49&&y<90)){
   if(y>66&&y<76)continue;
   for(const s of sides){
    if(w>h)line([[x-.34,y+h/2+s*(h/2+.35)],[x+w+.52,y+h/2+s*(h/2+.35)]],chalk,.12);
    else line([[x+w/2+s*(w/2+.35),y-.4],[x+w/2+s*(w/2+.35),y+h+.49]],chalk,.12);
   }
 }
 // The north weigh deck is outside the enclosed booth. The broken
 // pedestrian strip ends at the south door, not inside the scale room.
 for(const s of sides){
   line([[131,92.95+s*1.49],[155,92.95+s*1.49]],kerb,.15);
   line([[136,92.95+s*.93],[153,92.95+s*.93]],'#15191aa1',.29);
   line([[136,92.95+s*.93],[153,92.95+s*.93]],'#acac99b5',.17,[.23,.14]);
 }
 for(const x of [134,154])line([[x,91.6],[x,94.37]],chalk,.26);
 arrow(140,92.95);arrow(149,92.95);
 for(let j=0;j<7;j++)line([[140+j*1.03,105.22],[140.51+j*1.03,105.91]],'#edc45e',.26);

 // A planting well is centred on the actual cell, not a speculative
 // landmark. Only the four trees near live lanes need a tapered island.
 for(const [u,v,angle] of [[55,49],[62,49],[69,49],[75,49],[78,43],[54,43],
   [5,81,1.76],[74,107,.57],[157,92,0],[181,93,0],[201,93,0]]){
   if(map.floors[0].walls.cells[v*map.w+u]!==MAT.TREE)continue;
   g.save();g.translate(u+.5,v+.5);
   if(angle!=null){
     g.rotate(angle);
     const island=[[-2.42,0],[-1.03,-1.06],[1.03,-1.06],[2.42,0],[1.03,1.06],[-1.03,1.06],[-2.42,0]];
     line(island,'#2d3029',.36);g.fillStyle='#787768';g.fill();
     line(island,kerb,.18);
     for(const s of sides)line([[s*1.36,-.58],[s*2.12,0],[s*1.36,.58]],'#edba53',.16);
   }
   for(const [r,c] of [[.99,'#30352c'],[.91,'#b9aa8d'],[.78,'#433827']]){
     g.fillStyle=c;g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.fill();
   }
   for(let j=0;j<12;j++){
     const a=j*Math.PI/6,b=Math.cos(a),d=Math.sin(a);
     line([[.45*b,.45*d],[.84*b,.84*d]],'#252925',.077);
   }
   g.restore();
 }
 const rail=map.land.lines.find(l=>l.kind==='rail').points;
 line(rail,'#594f4382',3.64,[.84,.62,2.32,.24]);
 line(rail,black,3.16);line(rail,'#857869',2.96,[.34,.38]);
 line(rail,'#4a3c30',2.83,[.224,.496]);
 for(const s of sides){
   const track=rail.map(([x,z])=>[x,z+s*.85]);
   line(track,'#171b1b',.419,[.209,.511]);
   line(track,'#965738',.184);
   line(track,'#d2cab2',.079);
 }
 // Flangeways at the North Gate. Keep the rails visible either side
 // of each timber infill panel. A car is stopped across this crossing.
 g.save();g.translate(130.8,5+(130.8-117)/48);g.rotate(Math.atan2(1,48));
 for(const v of [-1.52,0,1.52]){
   const h=v?.87:1.22;
   g.fillStyle='#635847';g.fillRect(-3.1,v-h/2,6.2,h);
   for(let i=-3;i<=3;i+=.5)line([[i,v-h/2],[i,v+h/2]],'#2a2622',.05);
 }
 line([[-3,3.6],[3,3.6]],chalk,.34);
 for(const s of sides)line([[s*2.7,3.5],[s*2.7,12]],kerb,.16);
 line([[-1.05,5.5],[1.05,7.4]],chalk,.21);line([[1.05,5.5],[-1.05,7.4]],chalk,.21);
 g.restore();
 g.restore();
}
