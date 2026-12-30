import {stops} from '../../shared/world/maps/cordon.js';
export function lanePaint(g,map,P){
 g.save();g.scale(P,P);g.lineJoin='round';g.lineCap='butt';
 const chalk='#e6e5d6df',kerb='#d9d6bc',black='#282c32',sides=[-1,1];
 function line(points,c,width,d=[]){
   g.setLineDash(d);g.strokeStyle=c;g.lineWidth=width;g.beginPath();
   points.forEach(([x,z],j)=>j?g.lineTo(x,z):g.moveTo(x,z));g.stroke();
 }
 const arrow=(x,z,a=0)=>{
  g.save();g.translate(x,z);g.rotate(a);g.fillStyle=chalk;g.fillRect(-1.76,-.14,2.36,.28);
  g.beginPath();g.moveTo(.45,-.59);g.lineTo(1.92,0);g.lineTo(.45,.59);g.fill();g.restore();
 };
 for(const {kind,r,points} of map.land.lines){
   if(kind!=='road')continue;
   const path=points.map(([x,y])=>[x+.5,y+.5]);
   g.save();g.beginPath();g.rect(0,0,110,144);g.rect(110,0,130,51);g.rect(110,93,130,51);g.clip();
   line(path,'#d5d4bc7f',2*r+.77);line(path,'#44484eec',2*r+.35);
   if(r>=3)line(path,kerb,.137,[2.2,2.7]);g.restore();
 }
 // Cut a stone forecourt into the old market road.
 g.fillStyle='#908778ce';g.fillRect(54,42,22,10);
 for(let j=0;j<13;j++)line([[54,42+j*.8],[76,42+j*.8]],'#4e4c474a',.043);
 for(let j=0;j<6;j++)line([[56+j*3.5,42],[56+j*3.5,52]],'#cdc4b594',.086);
 g.strokeStyle='#dfc698';g.lineWidth=.21;g.strokeRect(54.66,42.7,20.6,8.55);
 g.beginPath();g.arc(65,47,2.06,0,Math.PI*2);g.stroke();
 // Smooth divergence and lane islands through the crossing.
 for(let j=0;j<=8;j++){
   const z=52.5+j*4;
   const pts=[];
   for(let i=0;i<=128;i++){
     const q=Math.max(0,Math.min(1,i/28,(128-i)/22)),u=q*q*(3-2*q);
     pts.push([106+i,72+(j-4)*.85+(z-72-(j-4)*.85)*u]);
   }
   line(pts,j===0||j===8?kerb:chalk,j===0||j===8?.23:.155,j%2?[2.2,2.2]:[]);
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
 for(let j=0;j<33;j++)line([[127+j*.87,100.81],[127.43+j*.87,101.51]],'#edc45e',.28);
 g.restore();
}
