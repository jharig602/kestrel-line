// Floor silhouettes. Local +Z faces the camera, and the broadest part of
// each body carries its marks so they survive the small raid projection.
import {turn} from './reservePickups.js';
import {vessel,stroke} from './retailPickups.js';

const ink=0x182328,coal=0x353d41,iron=0x5a6870,alloy=0xa0aeb0,silver=0xd2dfda;
const copper=0xad6239,bronze=0x965822,gold=0xe9ac47,lemon=0xffdb77,wood=0xcd935d;
const cream=0xf9ebce,bone=0xcebfa3,ox=0x711d2a,red=0xd84130,tangerine=0xff7c28;
const navy=0x213b5e,blue=0x2968a4,teal=0x167878,glass=0x7acae1,ice=0xd5f8ff,olive=0x495c3e;
const sides=[-1,1];
function around(n,fn){
 for(let j=0;j<n;j++){
  const a=j*2*Math.PI/n;
  fn(Math.cos(a),Math.sin(a),j);
 }
}
function cog({loop,tape},x,y,r,n){
 loop(x,y,r,r*.55,0,12,bronze,12);
 loop(x,y,r-1,r*.44,6,2,gold,12);
 loop(x,y,r*.52,r*.24,1,17,lemon,12);
 around(n,(c,s,i)=>tape(x+c*(r-2),y+s*(r-2),x+c*(r+5),y+s*(r+5),0,3.7*r/n,11,i%3?gold:lemon));
}
function gears(k){
 cog(k,-18,-7,26,14);cog(k,26,12,15,10);cog(k,21,-22,11,8);
}

// The four ward patterns, bows and identification tabs are visible differences
// even when the stamped characters have shrunk to a single bright fleck.
function ward({loop,box,mark,disk},c,bow,bits){
 box(0,-9,0,13,73,10,c,2);
 mark(2,-14,5.3,3,58,bronze);
 bits.forEach((w,j)=>box(-5-w/2,-43+7*j,0,w,7,10,c));
 loop(0,29,bow,7,0,10,c,16);
}
function pump(k){
 ward(k,gold,19,[11,6,12,4]);
 k.box(0,13,0,30,12,12,teal,3);
 k.disk(0,13,6,4,2,cream);
 k.box(9,-14,0,7,30,9,bronze,1);
}
function records(k){
 ward(k,silver,16,[6,14,10]);
 k.box(9,27,6,44,28,5,ox,4);
 k.box(9,27,9,35,19,2,cream,2);
 for(const n of [0,1,2])k.mark(5,32-5*n,10.3,n===2?14:21,2,iron);
 k.disk(19,24,10.5,4,1.5,red,8);
}
function suite(k){
 ward(k,gold,15,[14,6,4,15]);
 k.panel([[5,18],[26,6],[47,18],[47,40],[26,52],[5,40]],6,8,bronze,2);
 k.disk(26,29,10,17,2,navy,16);
 k.loop(26,33,7,3,12,2,lemon);
 k.tape(32,32,26,17,12,4,2,lemon);
 k.stud(8,29,11,3,silver);
}
function archive(k){
 ward(k,alloy,15,[5,8,17,7]);
 k.box(0,27,1,49,35,13,coal,7,'rubber');
 k.box(0,27,7,43,25,3,silver,3);
 k.box(0,27,9,38,19,2,tangerine,2);
 k.mark(0,27,10.2,6,15,ink);
 for(const x of [-12,12])k.mark(x,27,10.3,3,14,ink);
 k.loop(0,48,10,5,0,8,silver);
}
function flare(k){
 turn(k,[[-53,12,ink],[-50,14,coal],[-38,14,iron],[-36,12,red],[26,12,red],[28,13,cream],[39,13,red],[40,14,ink],[49,14,tangerine],[52,12,lemon]]);
 k.box(0,1,10,19,37,5,cream,2);
 for(let i=0;i<5;i++)k.mark(-2,1-i*3,12.6,10,1,coal);
 k.panel([[-7,6],[7,6],[0,17]],12.8,.8,red);
 k.loop(13,47,10,3,3,5,silver);
}
function saw(k){
 const {tape,stud,box,panel}=k;
 stroke(k,[[-55,-14],[-50,18],[-39,27],[45,27],[56,16],[56,-16]],0,9,14,tangerine);
 box(6,27,0,63,11,15,iron,2);
 tape(-53,-14,56,-14,0,5,3,silver);
 for(let i=0;i<23;i++){
  const x=i*4-44;
  panel([[x,-16],[x+4,-16],[x,-19]],0,3,alloy);
 }
 for(const s of sides)stud(s*55,-14,7,4,coal);
 tape(-53,15,-70,-16,1,16,15,ink,'rubber');
 for(let i=0;i<5;i++)tape(-51-2.5*i,6-5*i,-61-2.5*i,12-5*i,9,2,2,iron);
 box(-70,-17,1,17,8,16,tangerine,2);
 for(const x of [-21,28])stud(x,27,7,2.5,silver);
}
function whisk(k){
 const {box,tape,disk}=k;
 box(0,40,0,59,18,18,red,7);box(0,26,0,15,18,11,alloy,2);
 cog(k,0,11,17,12);disk(0,11,9,6,4,iron);
 tape(0,11,26,0,12,6,5,silver);disk(26,0,16,7,13,red);
 for(const s of sides){
  const x=10*s;
  tape(x,1,x,-22,0,5,5,alloy);
  for(const a of [-1,1])stroke(k,[[x,-15],[x+a*8,-24],[x+a*8,-45],[x,-53]],0,3.7,4,silver);
  tape(x,-15,x,-52,1,3,4,iron);
 }
}
function sealant(k){
 turn(k,[[-55,15,iron],[-51,16,silver],[-48,16,blue],[13,16,blue],[15,17,cream],[19,17,alloy],[21,8,cream],[51,3,cream],[53,3,red]]);
 k.box(0,-14,13,24,44,6,cream,2);
 for(let j=0;j<3;j++)k.tape(-10,-12-j*8,10,-5-j*8,16.4,4,.8,teal);
 k.mark(0,-32,16.5,18,3,tangerine);
}
function cutter(k){
 const {box,tape,disk,stud}=k;
 stroke(k,[[-26,26],[-44,23],[-48,7],[-44,-18],[-28,-27],[12,-27],[22,-14]],0,14,20,red);
 for(const y of [-9,9]){
  disk(-31,y,0,10,21,iron);stud(-31,y,11,4,silver);
 }
 box(16,1,0,21,40,23,ox,5);box(38,0,0,34,10,10,iron,1);
 for(let j=0;j<6;j++)tape(28+4*j,-5,31+4*j,5,5,1.6,2,silver);
 box(58,0,0,14,36,19,coal,4);disk(0,0,0,12,16,silver,18);stud(0,0,8,5,ink);
 k.mark(16,0,11.7,9,18,cream);
}
function blood(k){
 const {box,tape,disk,mark}=k;
 box(0,0,0,66,87,10,bone,8);
 box(0,-4,0,59,69,19,ox,8);
 box(0,-4,10,43,36,2,cream,2);
 for(let j=0;j<9;j++)mark(-13+3*j,-13,11.3,1+j%2,9,coal);
 mark(5,2,11.3,17,4,red);mark(5,2,11.4,4,14,red);
 disk(0,36,5,5,1,ink);
 for(const x of [-12,12])box(x,-48,0,11,17,9,x<0?blue:red,3);
 stroke(k,[[12,-54],[35,-58],[44,-45],[44,18],[33,26]],0,4,5,red);
}
function shampoo(k){
 turn(k,[[-46,20,navy],[-42,21,teal],[18,21,teal],[29,17,glass],[31,10,teal],[34,10,navy],[35,13,cream],[47,13,cream],[48,12,gold]]);
 k.box(0,-5,17,32,38,8,cream,4);
 k.disk(0,0,21,10,1.4,teal,16);
 k.tape(-6,-4,6,5,22,3,1,lemon);
 k.mark(0,-17,21.3,22,2,navy);
}
function gauze(k){
 k.box(0,0,0,75,91,18,bone,6,'cloth');k.box(0,0,9,71,83,9,cream,4,'cloth');
 for(const s of sides){
  k.box(0,39*s,14,70,7,2,red);
  for(let i=0;i<6;i++)k.box(-29+i*11,43*s,8,3,8,3,bone);
 }
 k.disk(0,8,14,20,2,ox,16);k.mark(0,8,15.2,25,8,cream);k.mark(0,8,15.3,8,25,cream);
 for(let i=0;i<3;i++)k.mark(-4,-19-4*i,14,44-5*i,2,iron);
}

function sensor(k){
 const {box,disk,stud}=k;
 box(0,0,0,90,64,17,0x1b6753,5);box(-33,0,11,17,43,9,ink,2);
 for(let j=0;j<6;j++)box(-33,15-j*6,16,14,2,3,alloy);
 for(const s of sides)for(const t of sides)stud(39*s,26*t,9,3,gold);
 vessel(k,[[6,25,iron],[16,25,coal],[19,25,alloy],[20,20,silver],[22,19,ink],[21,16,teal],[20,13,navy],[23,7,glass]],20,4);
 disk(-2,7,22,6,1.8,ice);disk(34,-10,11,4,6,red);
 for(let j=0;j<7;j++)box(47,18-6*j,0,10,3,4,gold);
}
function timer(k){
 vessel(k,[[-19,31,ox],[-13,40,red],[4,41,red],[6,40,silver],[10,38,cream],[12,35,cream]],22);
 around(12,(c,s,i)=>k.tape(27*c,27*s,34*c,34*s,12.6,i%3?2:4,1,i%3?ink:red));
 k.disk(0,0,13,21,7,ox,18);k.disk(0,0,17,19,6,red,18);
 k.tape(-12,-9,17,13,23,12,10,cream);
 k.tape(13,10,21,16,27,4,3,ink);
}
function film(k){
 const {disk,loop,box}=k;
 box(25,-14,0,65,39,14,coal,2);
 for(const s of sides)for(let i=0;i<6;i++)box(13+8*i,-14+s*15,7,4,4,1.5,bone);
 disk(-17,0,0,37,15,ink,20);disk(-17,0,9,37,4,alloy,20);
 around(6,(c,s)=>disk(-17+23*c,23*s,11,8,2,ink,10));
 loop(-17,0,10,5,12,5,gold,16);disk(-17,0,12,5,3,coal);
 k.mark(41,-14,7.3,23,8,tangerine);
}
function calibration(k){
 k.box(0,0,0,92,64,18,iron,5);
 for(let j=0;j<4;j++){
  const x=j*21-31.5;
  k.box(x,0,10+j*3,19,58,6+j*6,[alloy,silver,gold,copper][j],2);
  k.disk(x,12,13+j*6,4+j,2,ink);
  for(let n=0;n<=j;n++)k.mark(x,-8-n*4,13.2+j*6,12,2,coal);
 }
}
function cipher(k){
 vessel(k,[[-9,40,bronze],[2,44,gold],[4,41,cream],[5,33,bone],[7,32,bronze],[9,29,navy],[11,21,teal],[12,18,gold]],24);
 around(20,(c,s,j)=>k.tape(34*c,34*s,40*c,40*s,5,3,1,j%5?ink:red));
 around(12,(c,s,j)=>k.tape(21*c,21*s,27*c,27*s,10,4,2,j%3?lemon:cream));
 k.panel([[-5,-8],[5,-8],[0,32]],14,3,red);
 k.disk(0,0,16,8,5,bronze);k.disk(0,0,19,5,2,lemon);
}
function darning(k){
 const {box,tape}=k;
 box(0,0,0,92,73,13,ox,7,'cloth');box(0,0,7,85,66,4,bone,5,'cloth');
 [red,navy,cream].forEach((c,i)=>{
  const x=i*19-29;
  box(x,0,15,16,38,15,c,4,'cloth');
  for(const y of [-21,21])box(x,y,15,18,5,16,wood,1);
  for(let j=0;j<7;j++)tape(x-7,j*5-16,x+7,j*5-13,23,1,1,bone);
 });
 box(29,-1,11,18,27,6,teal,2);
 for(const x of [25,33]){
  tape(x-4,-22,x+3,23,15,2,2,silver);k.stud(x+3,23,15,3,red);
 }
}
function receiver(k){
 const {box,disk,mark}=k;
 box(0,0,0,88,63,28,ink,6);box(0,0,14,81,57,7,olive,3);
 box(-4,12,18,65,17,3,coal,1);
 box(-8,12,20,51,12,2,ice);
 for(let i=0;i<7;i++)mark(-30+i*7,9,21.3,2,i%2?3:6,ink);
 mark(-16,12,21.7,2,13,red);
 for(let i=0;i<5;i++)box(-18,-22+i*5,18,32,2.5,1.6,ink,1);
 for(const x of [10,30]){
  disk(x,-12,19,9,5,alloy);disk(x,-12,22,7,6,ink);
  mark(x,-8,25.3,2,6,cream);
 }
 box(-32,35,0,11,11,14,alloy,3);
 k.tape(-32,40,-50,71,0,5,6,silver);
 k.stud(-50,71,0,4,ink);
}
function mirror(k){
 const {disk,loop,box,tape}=k;
 disk(-26,1,0,26,10,bronze,18);disk(-26,1,5,24,3,ox,18);
 disk(-26,1,7,15,3,gold,14);disk(-26,1,9,12,2,ox);
 around(6,(c,s)=>tape(-26,1,-26+11*c,1+11*s,11,3,2,lemon));
 disk(26,0,0,26,10,bronze,18);disk(26,0,5,23,2,glass,18);
 loop(26,0,25,3,6,3,gold,18);
 tape(13,-8,36,12,6.5,6,1,ice);tape(21,-13,38,2,6.6,2,1,ice);
 box(0,0,0,8,19,12,lemon,2);
}
function vase(k){
 turn(k,[[-48,15,navy],[-45,17,alloy],[-42,16,cream],[-30,24,cream],[-22,27,blue],[-10,29,cream],[3,28,cream],[17,19,cream],[23,12,navy],[37,10,cream],[44,17,cream],[48,17,gold],[48,14,navy],[38,8,iron]],20);
 k.tape(0,-21,0,9,27.4,3,3,teal);
 around(6,(c,s)=>k.tape(2*c,2*s-6,13*c,13*s-6,28,5,2,blue));
 k.disk(0,-6,29,4,3,gold);
}
function bearing(k){
 k.loop(0,0,43,11,0,17,iron,24);k.loop(0,0,42,8,8,3,silver,24);
 k.loop(0,0,20,9,0,18,alloy,20);k.loop(0,0,34,15,-5,6,ink,20);
 around(9,(c,s)=>vessel(k,[[-2,5,iron],[1,6,alloy],[6,4,silver],[8,2,ice]],8,26*c,26*s));
}
function cartridges(k,id){
 const hollow=id==='50-hp';
 k.box(0,0,0,82,78,18,hollow?ox:olive,3);
 k.box(-14,0,9,49,75,4,cream,2);
 k.mark(-14,19,11.4,46,19,hollow?red:navy);
 k.mark(-14,19,11.8,30,6,cream);
 for(let i=0;i<4;i++)k.mark(-14,-7-i*5,11.6,36-3*i,2,ink);
 k.box(26,0,9,30,72,6,ink,2);
 for(const y of [-22,0,22]){
  vessel(k,[[11,9,bronze],[16,9,hollow?gold:alloy],[17,8,copper],[22,hollow?7:5,copper],[23,hollow?5:2,hollow?ink:lemon]],10,26,y);
 }
}
function chisel(k){
 k.panel([[-18,-54],[18,-54],[10,-29],[-10,-29]],0,13,iron,3);
 k.box(0,9,0,20,76,13,iron);
 k.box(0,10,0,23,58,21,red,4);
 k.tape(-13,-51,13,-51,6,5,2,silver);
 k.box(0,49,0,26,10,18,silver,3);
 k.box(0,33,10.5,19,7,2,lemon,1);
 for(let i=0;i<5;i++)k.box(0,i*9-9,10.5,20,3,1.4,ox,1);
}
function cap(k){
 vessel(k,[[-11,30,coal],[-6,33,ink],[1,33,iron],[3,38,ink],[12,38,coal],[14,33,red],[14,28,ox]],20);
 around(14,(c,s)=>k.tape(31*c,31*s,41*c,41*s,9,6,9,ink));
 k.box(0,0,18,55,15,14,red,5);
 k.mark(0,0,25.4,30,6,cream);
 for(const s of sides)k.tape(20*s,3,23*s,6,25,2,1,alloy);
 k.loop(43,0,9,4,1,7,alloy);
}
function pegs(k){
 for(const x of [-26,0,26]){
  for(const s of sides)k.tape(x+s*4,-40,x+s*7,40,0,9,15,x?wood:bone);
  k.box(x,-4,8,22,13,4,iron,1);
  for(let j=0;j<4;j++)k.mark(x-8+j*5,-4,10.4,2,12,silver);
  k.box(x,-22,7,13,7,3,bronze);
 }
 k.box(0,24,9,76,10,4,red,1,'cloth');
}
function filter(k){
 vessel(k,[[-38,27,navy],[-34,34,blue],[17,34,blue],[19,36,ink],[21,35,silver],[22,28,coal],[24,25,silver]],20);
 k.loop(0,0,32,4,22,5,ink,20);k.disk(0,0,24,11,2,iron);
 k.disk(0,0,25,9,1,ink);
 around(8,(c,s)=>k.disk(c*18,s*18,24.5,4,2,ink,8));
}
function blankets(k){
 for(let i=0;i<3;i++){
  k.box(-2+i*2,0,i*11,89,63,12,i===1?alloy:gold,5);
  k.box(-2+i*2,-27,i*11,81,12,10,i===1?silver:copper,3);
 }
 for(const s of sides)k.box(s*27,0,11,9,68,37,tangerine,2,'cloth');
 k.box(0,0,29,35,41,3,cream,2);
 k.mark(0,4,30.7,22,7,red);k.mark(0,4,30.8,7,22,red);
 k.mark(0,-13,30.8,27,3,iron);
}
function gauge(k){
 k.loop(0,44,11,4,0,8,bronze);
 vessel(k,[[-10,38,bronze],[-7,41,gold],[5,41,bronze],[9,39,gold],[9,36,lemon],[6,33,coal],[6,32,cream]],24);
 around(24,(c,s,i)=>k.tape((i%3?27:24)*c,(i%3?27:24)*s,31*c,31*s,7,i%3?1.4:3,1,i%6?ink:red));
 k.disk(0,-12,7,9,1.4,alloy);k.disk(0,-12,8,7,1.4,navy);
 k.tape(-8,-6,21,17,9,4,2,ink);k.tape(4,-6,-15,20,11,2,2,red);
 k.stud(0,0,12,4,gold);
}
function pipettes(k){
 k.box(0,0,0,78,97,12,teal,6);
 k.box(0,0,6,70,90,5,navy,2);
 for(const x of [-24,-8,8,24]){
  k.box(x,-3,11,8,59,7,glass,2,'glass');
  k.tape(x,-31,x,-42,11,3,4,ice);
  k.box(x,27,12,14,9,11,bone,2);
  k.box(x,36,12,12,14,12,x<0?red:blue,4,'rubber');
  for(let i=0;i<5;i++)k.mark(x-1,-21+i*7,14.7,5,1.5,ice);
 }
 k.box(0,-3,16,77,10,4,alloy,2);
}
export const benchModels={
 'supply-brass-gear-set':[.388,-.13,gears],
 'key-pump':[.357,.67,pump],
 'pass-mill-mill-records':[.36,-.74,records],
 'l-signal':[.427,-.4,flare],
 'key-suite':[.361,.39,suite],
 'supply-hacksaw-frame':[.526,-.41,saw],
 'supply-hand-crank-whisk':[.435,.42,whisk],
 'supply-sealant-tube':[.397,-.56,sealant],
 'supply-pipe-cutter':[.456,.36,cutter],
 'supply-banked-blood':[.383,-.27,blood],
 'supply-hotel-shampoo':[.332,.35,shampoo],
 'aid-stopline-gauze':[.36,-.31,gauze],
 'supply-optical-sensor':[.39,.19,sensor],
 'supply-kitchen-timer':[.337,-.2,timer],
 'supply-recon-film':[.359,.18,film],
 'supply-calibration-block':[.348,-.18,calibration],
 'supply-unit-cipher-wheel':[.376,-.12,cipher],
 'supply-darning-kit':[.374,.22,darning],
 'supply-encoded-receiver':[.421,-.17,receiver],
 'supply-pocket-mirror':[.368,.32,mirror],
 'pass-quarry-core-archive':[.384,-.42,archive],
 'supply-porcelain-vase':[.393,.48,vase],
 'supply-thrust-bearing':[.367,-.2,bearing],
 '762x25-steel':[.356,.18,cartridges],
 'supply-cold-chisel':[.414,-.47,chisel],
 'supply-fuel-cap':[.352,-.27,cap],
 '50-hp':[.341,-.11,cartridges],
 'supply-clothes-pegs':[.382,.24,pegs],
 'supply-canister-oil-filter':[.34,-.05,filter],
 'supply-rescue-blankets':[.437,.21,blankets],
 'l-barometer':[.372,-.1,gauge],
 'supply-glass-pipettes':[.394,-.24,pipettes]
};
