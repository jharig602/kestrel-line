import {stroke,vessel} from './retailPickups.js';
const ink=0x19232b,iron=0x4f5b61,tin=0x92a2a4,steel=0xd1e1e4,ivory=0xffebbd;
const gold=0xe1a341,rust=0x92481e,red=0xc73321,navy=0x275276,orange=0xfd741c;
const sides=[-1,1];

function collar({box,loop,stud}){
 loop(0,0,36,19,0,25,iron,20);loop(0,0,35,13,13,4,tin,20);
 loop(0,0,23,6,14,6,0xba7328,20);
 for(const s of sides){
   box(33*s,0,0,18,19,23,iron,2);
   box(33*s,0,12,17,3,2,ink);
   stud(33*s,5,13,3,steel);
 }
 for(let j=0;j<6;j++){
   const a=j*Math.PI/3+.52;
   stud(Math.cos(a)*29,Math.sin(a)*29,15,3.4,ink);
 }
}
function bearing(k){
 k.loop(0,0,39,7,0,19,iron,20);k.loop(0,0,39,5,10,2,steel,20);
 k.loop(0,0,22,8,0,18,tin,16);k.loop(0,0,22,5,10,3,steel,16);
 k.loop(0,0,33,12,-3,6,rust,16);
 for(let i=0;i<10;i++){
   const a=i*Math.PI/5;
   vessel(k,[[-4,4,iron],[4,6,gold],[9,5,gold],[11,3,ivory]],7,27*Math.cos(a),27*Math.sin(a));
 }
}
function handwheel({loop,tape,disk,stud}){
 loop(0,0,44,9,0,10,navy,24);loop(0,0,44,8,4,8,red,24);
 for(let i=0;i<5;i++){
   const a=i*Math.PI*.4;
   tape(0,0,39*Math.cos(a),39*Math.sin(a),2,8,9,red);
 }
 disk(0,0,2,13,14,red);disk(0,0,11,9,7,tin,6);stud(0,0,15,5,iron);
 tape(23,32,30,26,8.4,5,1,navy);
}
function sheave({box,disk,loop,tape,stud}){
 loop(0,0,40,31,-9,4,rust,24);
 loop(0,0,32,23,-1,14,ink,20);
 loop(0,0,39,30,7,4,0xc57c2e,24);
 loop(0,0,37,4,9,3,gold,24);
 for(let j=0;j<6;j++){
  const a=j*Math.PI/3;
  disk(24*Math.cos(a),24*Math.sin(a),9,6,2,ink,10);
 }
 for(const s of sides)tape(s*8,46,s*14,0,13,7,7,iron);
 box(0,44,12,21,7,8,tin,2);
 disk(0,0,6,15,22,iron);disk(0,0,19,10,7,steel,6);stud(0,0,23,4,rust);
}
function pliers({tape,disk,box,panel}){
 for(const s of sides){
   tape(-s*18,-46,s*4,13,2*s,9,7,tin);
   tape(-s*19,-48,-s*6,-11,0,14,13,red,'rubber');
   tape(-s*19,-47,-s*17,-42,0,15,14,ink);
   box(8*s,25,0,12,29,13,iron,3);box(s*9,34,7,9,11,2,steel);
   for(let i=0;i<3;i++)box(3*s,18+6*i,7,5,3,2,ink);
 }
 disk(0,7,5,13,9,iron);disk(0,7,10,7,4,steel,6);
 panel([[-2,6],[3,5],[3,8],[-2,9]],12,1,ink);
}
function punch({box,stud,tape,loop}){
 box(0,-11,0,29,75,13,iron,5);
 loop(0,-39,16,5,1,11,tin,12);
 box(-8,33,1,13,32,13,tin,3);
 box(2,41,4,24,13,13,steel,2);box(9,34,4,8,9,8,ink);
 tape(16,-40,0,21,11,12,10,0x984723);
 tape(19,-42,9,-10,12,15,11,rust);
 tape(16,-39,9,-12,18,3,2,ivory);
 box(0,16,9,27,20,15,tin,4);
 stud(0,17,18,6,iron);stud(0,17,20,4,gold);
}
function caliper({box,mark,panel,stud}){
 box(-12,0,0,14,105,7,tin,1);
 for(const [a,b] of [[45,1],[0,-1]]){
   box(-8,a,0,26,14,10,iron,2);
   box(11,a,0,30,10,8,steel,1);
   const y=a-b*4;
   panel([[24,y-1],[35,y-1],[25,y+6]],0,7,tin);
   box(-25,a,0,16,6,7,tin);
 }
 for(let j=0;j<19;j++)mark(-8,-47+j*5,3.6,j%4?4:8,1.5,ink);
 box(-12,0,6,23,20,8,0x347e7b,2);
 stud(-12,0,11,5,gold);box(-12,-48,4,13,5,3,red);
}
function saw({box,stud,panel,tape}){
 panel([[-11,-10],[7,-10],[10,40],[-2,64],[-11,60]],0,7,tin,1);
 for(let j=0;j<10;j++){
   const y=-8+j*5;
   panel([[6,y],[15,y+1],[6,y+5]],0,6,steel);
 }
 tape(-7,4,-5,59,3.6,3,1,steel);
 box(0,-33,0,29,66,15,orange,7,'rubber');
 box(-2,-35,7,17,50,5,ink,6,'rubber');
 for(let j=0;j<6;j++)tape(-9,-21-j*6,5,-18-j*6,10,2,1,iron);
 stud(0,-8,9,6,steel);stud(0,-8,12,3,ink);stud(1,-57,10,3,tin);
}
function spanner({box,loop,tape,disk,stud}){
 box(0,-6,0,18,74,11,iron,4);
 box(0,-8,5,10,52,3,tin,3);
 loop(0,-46,13,6,0,10,tin,12);
 box(1,26,0,37,23,14,tin,6);box(-14,40,0,13,27,14,tin,4);
 box(14,43,0,12,23,15,steel,3);box(7,36,0,22,9,15,iron,2);
 box(0,25,7,23,12,2,ink,2);
 for(let i=-2;i<=2;i++)tape(4*i-1,20,4*i+1,30,9,3,3,gold);
 disk(0,-10,7,6,2,navy,8);stud(0,-10,8,2,steel);
}
function rope({loop,box,tape}){
 for(let i=0;i<4;i++)loop(0,0,16+i*7,7,0,9,i===1?0xe8aa4b:orange,20);
 for(const s of sides){
   box(0,25*s,0,13,31,15,ink,2,'rubber');
   for(let j=-1;j<=1;j++)box(0,25*s+j*6,8,11,3,1,ivory);
 }
 tape(26,-23,43,18,8,6,7,orange);
 loop(41,23,10,4,9,5,tin,10);tape(39,13,50,21,11,4,4,navy);
}
function razor({box,tape,stud}){
 box(0,-12,0,15,77,13,tin,4);
 box(0,-11,7,11,58,3,ivory,3);
 for(let i=0;i<8;i++)tape(-6,-34+i*6,6,-30+i*6,9,2,1,iron);
 box(0,24,0,22,11,12,iron,2);box(0,37,0,57,24,14,steel,4);
 box(0,37,7,53,16,4,iron,2);
 for(let i=-1;i<=1;i++)box(0,37+i*5,9,49,3,2,steel);
 for(const s of sides)stud(24*s,37,9,3,ink);
}
function stamp(k){
 const {box,mark}=k;
 box(0,0,0,76,42,12,0x551f1a,3,'rubber');
 box(0,0,8,80,46,10,0x8a4123,4,'wood');
 vessel(k,[[12,16,rust],[16,17,gold],[19,12,rust],[23,10,0x743422],[32,16,rust],[38,16,0xad5326],[44,9,0xc57437]],14,0,0,'wood');
 for(const s of sides){
   box(s*27,0,13,12,33,2,ivory,2);
   for(let j=-2;j<=2;j++)mark(s*27,5*j,14,j===1?4:8,2,red);
 }
}
export const forgeModels={
 'l-axle':[.34,.17,collar],'l-bearing':[.31,.2,bearing],'l-wheel':[.436,-.19,handwheel],
 'l-sheave':[.377,.12,sheave],'l-pliers2':[.37,-.31,pliers],'l-punch':[.346,.25,punch],
 'l-caliper':[.402,.42,caliper],'l-saw':[.459,-.18,saw],'l-spanner':[.419,.34,spanner],
 'l-lanyard':[.39,-.21,rope],'l-razor':[.312,-.21,razor],'l-stamp':[.349,-.19,stamp]
};
