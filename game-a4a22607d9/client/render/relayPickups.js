// The same casing and controls appear on the floor and on the supply card.
import {turn} from './reservePickups.js';
import {vessel} from './retailPickups.js';
const ink=0x101b23,coal=0x34353a,iron=0x48545c,tin=0x94a4aa,steel=0xcad5d3;
const gold=0xefad43,bronze=0xa3642f,ivory=0xffedc8,orange=0xfb7b21,red=0xcd3722;
const pcb=0x17554b,cyan=0x3eb9ce,navy=0x27496f,blue=0x496bc4;
const sides=[-1,1];

function drive({box,stud,disk,tape}){
 box(0,0,0,72,95,18,ink,5);box(0,0,10,69,91,6,tin,4);
 box(0,-35,13,57,16,2,ivory,1);
 for(let j=0;j<10;j++)box(j*3-22,-35,14,1+j%2,11,1,ink);
 disk(0,12,13,30,3,iron,18);disk(0,12,15,26,3,steel,18);
 disk(0,12,17,9,3,coal);stud(0,12,19,4,gold);
 tape(23,-16,5,0,18,7,3,iron);stud(23,-16,18,6,bronze);
 for(const s of sides)for(const t of sides)stud(30*s,41*t,13,2,coal);
 box(-9,-48,0,39,6,10,coal);
 for(let j=0;j<7;j++)box(-24+5*j,-50,5,2,3,2,gold);
}
function board({box,loop,disk,panel}){
 box(0,0,0,114,57,7,pcb,3);box(-57,0,1,5,69,23,tin);
 box(0,2,-7,96,43,8,iron,4);
 box(-17,-32,0,53,10,4,gold);
 for(let j=0;j<12;j++)box(-41+j*4.3,-34,2,1,7,.8,bronze);
 box(0,3,8,101,45,12,ink,5);
 for(let j=0;j<4;j++)box(1,-11+j*8,14,15,3,2,tin);
 for(const x of [-24,26]){
   loop(x,3,21,3,15,5,iron,16);disk(x,3,17,6,5,gold);
   for(let i=0;i<8;i++){
     const a=i*Math.PI/4,p=(r,t)=>[x+r*Math.cos(a+t),3+r*Math.sin(a+t)];
     panel([p(4,0),p(17,.14),p(15,.68),p(5,.34)],16,3,steel);
   }
 }
 for(const s of sides)box(-61,s*14,4,9,17,13,steel,2);
}
function camera(k){
 const {box,stud}=k;
 box(0,0,0,99,61,24,tin,5);
 box(0,-3,10,97,45,7,ink,3,'rubber');
 box(-39,-3,14,15,45,12,iron,3,'rubber');
 box(-31,30,0,18,10,15,ink,3);
 box(26,22,13,29,10,3,ivory,1,'glass');
 for(let j=0;j<5;j++)box(16+j*5,22,15,1,8,1,tin);
 vessel(k,[[12,24,ink],[18,24,iron],[19,23,steel],[22,23,tin],[25,20,ink],[26,15,coal],[25,13,0x101a38],[26,11,navy],[28,6,0x1b4860]],20,5,-5);
 stud(0,0,28,3,cyan);stud(-22,21,13,4,red);
}
function diode(k){
 turn(k,[[-34,10,iron],[-32,13,tin],[-26,13,gold],[-22,11,bronze],[16,11,0x4e9db6,'glass'],[19,12,ink],[25,12,coal],[26,11,tin],[31,11,cyan,'glass'],[34,8,steel]],16);
 for(const y of sides){
   k.box(0,y*40,0,5,20,4,steel);k.box(y*8,y*49,0,18,5,4,tin);
 }
 k.box(-4,-3,10.3,3,33,2,steel,0,'glass');k.box(3,0,10.5,6,20,2,orange);
 k.box(3,-2,11.6,3,12,1,gold);
}
function capsule(k){
 turn(k,[[-36,13,bronze],[-34,22,gold],[-28,22,bronze],[-26,20,ink],[-11,20,iron],[-8,24,tin],
  [22,24,coal],[29,20,iron],[34,12,tin],[35,5,steel]],16);
 for(let i=-2;i<=2;i++){
   const x=i*8;
   for(let j=0;j<5;j++)k.box(x,-4+6*j,Math.sqrt(576-x*x),5,3,1,ink);
 }
 for(let i=-1;i<=1;i++)k.box(i*10,-44,0,4,19,4,gold,1);
 for(const h of [-7,23])k.box(0,h,23.5,8,2,2,steel);
}
function memory({box,mark}){
 for(const s of sides){
  const y=s*18;
  box(6*s,y,0,102,29,5,pcb,2);box(6*s,y-14,0,96,6,4,gold);
  for(let j=0;j<22;j++)box(6*s+j*4.2-44,y-15,2.3,.92,4,1,bronze);
  for(let j=0;j<6;j++){
   const x=6*s+j*15-37;
   box(x,y+1,4,12,18,6,ink);mark(x,y+5,7,6,2,tin);
  }
  box(6*s+15,y+1,7.7,27,12,1.3,ivory);
  for(const h of [-2,2])mark(6*s+13,y+1+h,8.4,18,1.6,coal);
 }
}
function radio({box,stud,mark}){
 box(0,-8,0,55,75,24,ink,7,'rubber');
 box(0,-8,12,49,69,7,navy,4);
 box(0,9,16,44,22,3,coal,3);
 box(0,10,18,39,15,2,0x70bd92,1,'glass');
 for(let i=0;i<4;i++){mark(i*8-12,10,19.4,6,10,ink);mark(i*8-12,10,19.6,3,6,0x81c091);}
 for(let i=0;i<4;i++)box(0,-5-i*4,16,36,2,2,ink);
 for(let j=-1;j<=1;j++)stud(j*13,-30,16,5,j?iron:orange);
 box(-14,48,0,8,47,10,ink,3);
 box(11,33,0,13,13,13,tin,2);
 box(-14,36,0,13,16,13,coal,2);
}
function crystal(k){
 turn(k,[[-31,17,ink],[-30,21,tin],[-23,21,gold],[-22,17,iron],[-4,17,tin],[0,16,steel],[4,13,navy],[33,13,blue,'glass'],[48,3,cyan,'glass']],8);
 for(const s of sides){
   k.box(s*9,-42,0,5,25,5,gold);
   k.box(s*8,15,10,3,19,2,cyan,1,'glass');
 }
 k.box(0,-13,17,17,8,2,navy,1);k.box(0,-13,18,11,3,1,ivory);
}
function bulb(k){
 turn(k,[[-46,6,ink],[-44,10,iron],[-38,15,bronze],[-17,15,gold],[-16,15,tin],[-8,15,ivory],
   [1,21,ivory],[13,28,ivory],[24,29,0xfff6de],[36,25,0xfff6de],[45,15,0xffffea],[48,7,ivory]],20);
 for(let i=0;i<4;i++)k.tape(-14,i*5-37,14,i*5-33,14.4,2,2,bronze);
 k.tape(-14,18,-12,31,25,4,2,0xfffdf3,'glass');
}
function shears({loop,tape,panel,stud}){
 for(const s of sides){
   loop(s*14,-32,13,5,0,8,s>0?gold:bronze);
   tape(s*13,-22,-s*1,1,s*2,7,5,iron);
 }
 panel([[-5,-4],[5,-4],[16,51],[7,35]],2.1,4,steel,.7);
 panel([[-15,49],[-6,-4],[5,-4],[-6,36]],-2.1,4,tin,.7);
 tape(4,0,15,48,4,1,1,ivory);stud(0,0,5,4,gold);
}
function diesel(k){
 const {box,loop,stud,tape}=k;
 loop(-28,9,17,7,0,8,steel,8);box(12,9,0,58,12,8,tin,1);
 box(12,12,4,55,2,1,steel);box(-9,9,0,6,22,10,coal,1);
 for(const [j,h] of [7,13,5,10,7].entries())box(5+j*8,4-h/2,0,6,h+2,8,tin,1);
 box(-11,-24,0,45,21,8,red,5);stud(-26,-24,4,4,ink);
 loop(-30,-11,11,3,4,4,gold);
 for(const s of sides)tape(-7,-24,-3,-24+s*7,4.5,3,2,ivory);
 box(2,-24,4.5,7,11,2,ivory);
}
export const relayModels={
 'supply-archive-drive':[.373,.21,drive],'supply-graphics-board':[.45,-.21,board],
 'supply-pocket-camera':[.394,.14,camera],'supply-glass-diode':[.373,-.48,diode],
 'supply-microphone-capsule':[.316,.07,capsule],'supply-memory-pair':[.365,.12,memory],
 'supply-radio-scanner':[.414,-.19,radio],'supply-relay-crystal':[.326,.18,crystal],
 'supply-milk-glass-bulb':[.352,.26,bulb,.238],'supply-thread-shears':[.35,.31,shears],
 'pass-freight-diesel-shop':[.321,-.26,diesel]
};
