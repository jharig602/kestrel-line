import {infraredFittings} from './infraredFittings.js';
import { atlas } from './finchArmory.js';
import { sulfur } from './waspArmory.js';
import { cairnSupply } from './cairnFittings.js';
import { anvilSupply } from './anvilFittings.js';
import { stampSupply } from './stampFittings.js';
import { meadow } from './longspurArmory.js';
import { carriageSupply } from './carriageFittings.js';
import { canterSupply } from './canterFittings.js';
import { buskerSupply } from './buskerFittings.js';
import { hollowSupply } from './hollowFittings.js';
import {equipmentTools} from './equipment.js';
// Work in receiver-local millimetres. Each mount owns fresh vertices because
// the weapon builder scales them for pistols and offsets them into the gun.
const black=0x151c21,rail=0x333d42,steel=0x8a999f,amber=0xe4a149;
export function fittingModel(d,c,a,L=132,compact=false){
 const kit=equipmentTools(),model=infraredFittings[d.id]|| (d.id==='fit-atlas-brace'?atlas:d.id==='fit-sulfur-laser'?sulfur:d.id==='fit-meadow-beam'?meadow:cairnSupply[d.id]||anvilSupply[d.id]||stampSupply[d.id]||carriageSupply[d.id]||canterSupply[d.id]||buskerSupply[d.id]||hollowSupply[d.id]);
 if(model){
   if(infraredFittings[d.id]||model===atlas||model===sulfur||cairnSupply[d.id]||anvilSupply[d.id])kit.compact=compact;
   model(kit,L,c,a);
   return kit.faces;
 }
 const {box,face,join,stud,tape,faces}=kit;
 const i=d.variant;
 function tube(x,y,l,r,col,z=0,mat='satin'){
   const ring=u=>Array.from({length:12},(_,k)=>[u,y+Math.cos(k*Math.PI/6)*r,z+Math.sin(k*Math.PI/6)*r]);
   const start=ring(x),end=ring(x+l);
   const first=faces.length;join(start,end,col,mat);
   const round=[y,z,r];for(let j=first;j<faces.length;j++)faces[j].round=round;
   face(end,col,mat);face(start.reverse(),col,mat);
 }
 function lens(x,y,r,col,z=0){
   tube(x,y,3,r,black,z);tube(x+3,y,.8,r*.79,col,z,'glass');
   faces[faces.length-2].lens=[y,z,r*.79];
   tube(x+3.9,y+r*.29,.3,r*.15,0xf8f3cd,z+r*.24,'glass');
 }
 const base=(x,w)=>{box(x,0,0,w,9,21,black,2);box(x,4,0,w-3,3,23,steel);for(const s of [-1,1])stud(x+s*(w/2-6),0,11,2.3,steel);};
 switch(d.slot){
 case 'optic':{
   const y=i<4?18:20+i*.5,r=[14,10,15,11,14,15,11,15,16,18,19,21][i],l=[9,27,13,37,44,57,31,74,86,103,112,131][i];
   const z=i===6?16:0,end=l*.65;
   base(9,Math.min(l+22,60));box(9,y/2,z/2,22,y,17+z,rail,3);
   tube(end-l,y,l,r*.73,rail,z);tube(end-l,y,l*.25,r*.84,c,z);tube(end-l*.26,y,l*.26,r,c,z);
   lens(end,y,r,i%2?0x64bdce:0xdb894b,z);tube(end-l-1,y,2,r*.67,black,z);
   stud(8,y,z+r*.8,5,a);box(7,y+r*.74,z,10,8,10,black,2);
   if(i===2)box(4,y+r,z,19,4,33,c,2);
   if(i===7){tube(9,y+18,27,7,black);lens(36,y+18,7,amber);}
   if(i>=4)for(const s of [-1,1]){tube(7+s*l*.19,y,5,r*.8,black,z);tube(7+s*l*.19,y,1.4,r*.83,a,z);}
   if(d.variable)box(-6,y+r,z,6,16,8,a,2);
   break;
 }
 case 'muzzle':{
   const l=[53,72,84,98,109,37,65,43,90,78][i],r=[11,14,13,12,15,12,9,12,9,14][i];
   tube(0,0,l,r,i===6||i===8?rail:c);tube(0,0,9,r+1,rail);tube(9,0,2,r+1,a);
   for(let j=0;j<[2,8,4,1,6,4,2,3,3,9][i];j++){
     if(i<5||i%2===0)tube(13+j*(i===1?6:8),0,3,r+.6,black);
     else box(14+j*(i===5?5:7),0,0,3,r*1.32,2*r+.6,black);
   }
   tube(l-4,0,5,r+.3,rail);tube(l+1,0,1,r*.6,black);break;
 }
 case 'grip':{
   const len=[30,45,73,58,29,68,31,46,56][i];
   base(len/2,len);
   if(i>=7){
     for(const s of [-1,1]){
       const x=len+(i===7?45:72);
       tape(12,-8,x,-16+s*5,s*10,8,11,rail);box(x,-16+s*5,s*10,13,14,15,c,3);
     }
   }else if(i===0||i===6||i===4){
     const y=i===4?-25:-47;
     tape(14,-3,i===0?5:20,y,0,18,20,c);
     for(let j=0;j<(i===4?3:6);j++)box(14+(i===0?-1:1)*j,-11-j*6,0,20,3,21,rail,1);
     if(i===6)box(20,y,0,39,11,24,a,4);
   }else{
     box(len/2,-11,0,len,18,24,c,4);
     for(let j=0;j<len/10;j++)tape(j*9+3,-6,j*9+8,-16,13,3,3,i===5?a:black);
     if(i===1||i===3)tape(5,-10,len-4,-27,0,12,21,rail);
   }
   stud(10,-6,12,4,steel);break;
 }
 case 'stock':{
   const h=[41,52,45,49,38,43,47,55,50][i];
   tube(6,-5,L-5,7,rail);box(6,1-h/2,0,13,h,25,black,4);
   box(14,1-h/2,0,6,h-3,24,c,2);
   if([0,4,7].includes(i)){
     tape(14,-h+7,L-13,-9,0,i===7?16:8,14,c);
     if(i===4)stud(L-11,-6,10,10,steel);
     if(i===7)tube(18,-h+8,L*.35,6,rail);
   }else{
     const w=L*(.34+i*.037);box(14+w/2,-10,0,w,23,22,c,4);
     tape(15,-h+6,w+3,-16,0,12,21,c);
     for(let k=0;k<4;k++)box(23+8*k,-10,12,4,10,3,rail,1);
     if(i>=3)box(15+w/2,6,0,w,6+i,25,i===3?a:rail,4);
     if(i===8)box(27,-h+9,0,36,13,32,black,3);
   }
   for(let j=0;j<5;j++)box(2,-5-j*7,0,6,3,26,rail);
   stud(18,-7,13,4,a);break;
 }
 case 'laser':
 case 'light':{
   const beam=d.slot==='light',r=beam?10+i:6+i*.45,l=beam?38+i*6:28+i*4;
   const col=beam?0xffefc7:parseInt(d.dot.slice(1),16);
   box(10,4,0,29,12,17,rail,3);tube(-9,0,l,r*.82,beam?c:black);
   tube(l-20,0,11,r,rail);lens(l-9,0,r,col);
   for(let k=0;k<=i;k++)tube(-6+4*k,0,2,r*.95,black);
   stud(8,1,r,4,col);tube(l-18,0,2,r+.45,beam?a:col);break;
 }
 }
 return faces;
}
