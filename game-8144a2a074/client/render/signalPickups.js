// The local Y axis follows the long edge of the item. Keep face highlights
// in +Z, and the back plate flat so the raid model rests on the ground.
import {equipmentTools} from './equipment.js';
import {centrePickup,turn} from './reservePickups.js';
const ink=0x141d23,coal=0x333438,iron=0x52585c,tin=0x99a2a4,ice=0xd8e1dc;
const paper=0xffefc9,ochre=0xb98844,gold=0xedb141,rust=0x84451d,copper=0xdc743c;
const red=0xc33322,charry=0x611c19,hunt=0x368c33,wax=0x92bf43,orange=0xf89e17;
const sides=[-1,1];

export const signalSpans={
 '545-tracer':.354,'9mm-trace':.321,'762-soft':.362,'12g-field':.38,
 '556-tip':.339,'45-hp':.324,'357-flat':.308,'38-plus':.331,
 'l-dial':.375,'l-bondlock':.332,'l-beacon':.358,'l-tester':.33,'l-speaker':.409
};

function rounds(k,id){
 const round=(x,y,r,b,p)=>turn(k,[
   [b,r-.6,ochre],[b+1,r+1,gold],[b+3.8,r+1,ochre],[b+4,r-1.2,rust],
   [b+6,r-1.2,ochre],[b+7,r,gold],...p
 ],12,x,y);
 switch(id){
  case '545-tracer':
   for(const x of [-24,0,24])round(x,x===0?6:-2,10.8,-45,[
    [8,10,gold],[15,7.7,paper],[20,7.7,ochre],[21,7,rust],[27,6.8,copper],
    [29,6.5,hunt],[41,3.5,hunt],[49,.8,wax]]);
   break;
  case '9mm-trace':
   for(const x of [-26,0,26])round(x,x===0?10:-3,11.5,-26,[
    [7,11.2,gold],[9,11.2,ochre],[10,10.1,red],[14,10,copper],
    [22,7.1,copper],[25,4.5,0xf89862],[26,1.5,red]]);
   break;
  case '762-soft':
   for(const x of sides)round(x*17,x*4,13.6,-51,[
    [7,12.8,gold],[14,9.1,paper],[23,9,ochre],[24,8.2,rust],
    [33,7.4,copper],[47,3.3,copper],[50,1.9,tin]]);
   break;
  case '12g-field':
   for(const s of sides){
    turn(k,[[-43,16,ochre],[-42,18,gold],[-39,18,ochre],[-38,16,rust],
     [-20,16,gold],[-18,16.6,paper],[-17,16,red],[37,16,red,'polymer'],
     [42,15,0xdf4937],[43,12,red],[40,2.4,charry],[41,1,ink]],16,s*19,s*4);
    for(let i=-2;i<=2;i++){
     const a=i*.47;
     k.box(s*19+16*Math.sin(a),s*4+10,16*Math.cos(a),1,50,.9,0x9e201c);
    }
    for(let i=0;i<6;i++){
     const a=i*Math.PI/3,x=s*19,y=43+s*4;
     k.face([[x,y-2.4,0],[x+12*Math.sin(a),y+.18,12*Math.cos(a)],
      [x+12*Math.sin(a+.13),y+.18,12*Math.cos(a+.13)]],charry);
    }
   }
   break;
  case '556-tip':
   for(const s of sides)round(14*s,-3*s,11.5,-51,[
    [9,10.5,gold],[18,7.1,paper],[25,7.1,ochre],[26,6.7,rust],[36,6.4,copper],
    [44,4.1,copper],[45,4,hunt],[54,.8,wax]]);
   break;
  case '45-hp':
   for(const s of sides)round(18*s,0,16,-31,[
    [10,16,gold],[12,16,paper],[13,14,rust],[22,14,copper],[31,10,0xf39255],
    [32,7.5,red],[25,6.2,charry]]);
   break;
  case '357-flat':
   for(const x of [-24,0,24])round(x,x===0?-5:5,10.7,-36,[
    [15,10.6,gold],[17,10.7,paper],[18,9.6,ochre],[29,9.2,copper],
    [36,6.5,copper],[37,5.6,tin]]);
   break;
  case '38-plus':
   for(const s of sides)round(14*s,-s*5,12,-34,[
    [4,12,gold],[8,12,red],[11,12,ochre],[17,12,gold],[18,11,paper],
    [26,10.5,copper],[33,8.1,copper],[33,5.6,red],[28,5,charry]]);
   break;
 }
}

function meter({box,stud,tape,panel}){
 box(0,0,0,93,80,35,coal,6);
 box(0,0,16,89,78,6,ochre,4);
 box(0,7,19,72,49,4,ink,6);
 box(0,7,21,68,44,3,paper,4);
 box(0,-26,20,68,18,5,coal,2);
 for(const s of sides)for(const t of sides)stud(s*38,t*32,19.5,3.4,iron);
 for(let i=-6;i<=6;i++){
  const a=i*.139,v=36-(i%3===0?8:4);
  tape(Math.sin(a)*v,Math.cos(a)*v-14,Math.sin(a)*36,Math.cos(a)*36-14,23,1.7,1,i>3?red:ink);
 }
 for(const x of [12,15])tape(x,15,x+1.7,21,23.6,.8,1,iron);
 panel([[-1,-15],[1,-13],[-23,13]],24,1.5,red);
 stud(0,-14,24,5,ink);stud(0,-26,23,6,tin);
 tape(-2,-28,2,-24,25.7,1.6,.7,ink);
}

function sealed({box,tape,stud}){
 for(let i=0;i<10;i++){
   const a=i*Math.PI/10,b=(i+1)*Math.PI/10;
   tape(20*Math.cos(a),18+20*Math.sin(a),20*Math.cos(b),18+20*Math.sin(b),0,10,9,tin);
   tape(20*Math.cos(a),18+20*Math.sin(a),20*Math.cos(b),18+20*Math.sin(b),4.8,3,1,ice);
 }
 for(const s of sides)tape(s*20,19,s*20,1,0,10,9,tin);
 box(0,-14,0,66,49,23,iron,6);box(0,-14,12,60,42,4,0x574138,4);
 for(const x of sides)for(const y of sides)stud(x*24,-14+y*15,14,3,tin);
 stud(0,-10,14,7,ink);box(0,-19,15,7,14,2,ink);
 for(const y of [14,19])tape(13,y,29,y-2,5.3,3,3,ochre);
 tape(28,16,43,7,5,3,3,gold);
 box(45,-9,5,20,36,5,red,4);stud(44,4,7,3.6,gold);
 box(45,-10,7.8,13,11,1,paper);
 for(let i=0;i<3;i++)box(41+i*4,-10,8.6,1,8,1,ink);
}

function avalanche({box,tape,stud}){
 box(14,43,0,11,24,11,ink,4);
 box(0,0,0,59,84,25,ink,9);box(0,0,11,55,80,11,orange,8);
 box(0,10,17,44,43,3,coal,6);
 for(let i=0;i<3;i++)for(const s of sides)tape(s*(6+i*4),-5+i*8,0,1+i*10,19,2,1.5,0xffeb61);
 box(-4,-25,17,31,14,3,ink,3);box(-4,-25,19,26,10,2,tin,1);
 box(-13,-25,20.3,5,8,1,red);stud(16,-25,18,5,red);
 for(let i=0;i<4;i++)for(const s of sides)box(29*s,12-i*8,0,4,5,18,iron,2);
}

function multimeter({box,stud,tape}){
 box(0,0,0,59,91,20,0xe38f16,7);box(0,0,9,50,81,8,coal,4);
 box(0,24,13,44,21,4,ink,2);box(0,24,15,41,18,2,0xabc8b0,1);
 for(let i=0;i<4;i++){
   box(-13+i*8.5,24,16.3,6,12,1,ink);
   box(-13+i*8.5,24,17,3,8,.9,0x99b2ac);
 }
 for(let i=0;i<12;i++){
   const a=i*.49-2.67;
   tape(17*Math.sin(a),17*Math.cos(a)-7,20*Math.sin(a),20*Math.cos(a)-7,13.9,1.5,2.1,i>8?gold:ice);
 }
 stud(0,-7,14,15,iron);stud(0,-7,18,13,ink);
 tape(-7,2,7,-16,21,8,5,iron);
 tape(-6,1,-3,-3,24,2,1,paper);
 for(let i=-1;i<=1;i++){
  stud(i*14,-33,14,5.4,i===0?tin:red);stud(i*14,-33,15.6,3.1,ink);
 }
}

function speaker({box,stud,face,join}){
 box(0,0,0,83,84,37,ink,7);box(0,0,18,79,80,4,coal,5);
 for(const x of sides)for(const y of sides)stud(x*32,y*32,20,3.6,tin);
 let last;
 for(const [r,z,c] of [[36,20,iron],[35,24,ink],[31,25,coal],[28,22,ink],
  [26,21,0xff954b],[13,20.1,0xbc4e19],[11,24,ink],[8,28,coal],[4,30,iron]]){
   const p=Array.from({length:20},(_,i)=>[Math.cos(i*Math.PI/10)*r,Math.sin(i*Math.PI/10)*r,z]);
   if(last)join(last,p,c);
   last=p;
 }
 face(last,iron);
 for(const s of sides)box(s*42,0,-2,3,39,12,iron,1);
}

const special={'l-dial':meter,'l-bondlock':sealed,'l-beacon':avalanche,'l-tester':multimeter,'l-speaker':speaker};
const angle={'545-tracer':.18,'9mm-trace':-.21,'762-soft':.42,'12g-field':-.14,
 '556-tip':-.38,'45-hp':Math.PI+.21,'357-flat':.06,'38-plus':Math.PI-.26,
 'l-dial':-.08,'l-bondlock':.19,'l-beacon':.19,'l-tester':-.23,'l-speaker':.14};
export function signalPickup(id){
 if(!Object.hasOwn(signalSpans,id))return null;
 const kit=equipmentTools();
 if(special[id])special[id](kit);else rounds(kit,id);
 return centrePickup(kit,angle[id]);
}
