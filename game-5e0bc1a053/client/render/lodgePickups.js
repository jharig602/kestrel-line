import {turn} from './reservePickups.js';
import {stroke,vessel} from './retailPickups.js';
const ink=0x172429,iron=0x4b565d,tin=0x91a5a9,steel=0xc2d1d3,cream=0xffefd2;
const red=0xd22c21,wine=0x842944,green=0x307757,mint=0x77d4a3,blue=0x355697;
const bronze=0xae7031,brass=0xf0b846,copper=0xe68046;
const sides=[-1,1];

function kettle(k){
 const {tape,box,disk}=k;
 vessel(k,[[-15,28,iron],[-11,35,tin],[-4,37,steel],[9,36,red],[20,31,red],[23,27,0xf34425],
   [23,21,ink],[26,21,tin],[29,17,steel],[30,11,tin]],20);
 disk(0,0,33,7,8,ink);
 tape(26,3,45,11,5,18,15,tin);tape(41,8,54,24,5,14,14,steel);
 tape(45,28,60,17,5,5,17,ink);tape(44,15,42,26,14,4,3,ink);
 stroke(k,[[-27,-11],[-45,-14],[-54,-7],[-53,17],[-43,23],[-25,14]],5,8,12,ink,'rubber');
 box(-53,5,5,10,25,14,iron,4);
}
function china(k){
 vessel(k,[[-5,25,cream],[-4,39,cream],[0,45,steel],[5,47,cream],[7,45,blue],[6,41,cream],
   [6,39,brass],[5,36,cream],[0,29,cream]],24);
 vessel(k,[[0,16,steel],[3,19,cream],[18,24,cream],[22,24,blue],[23,22,brass],[22,20,cream],
   [11,18,cream],[6,14,0xe0cdab]],20,-5,0);
 k.loop(23,0,11,4,15,6,cream);
 k.box(-5,-3,6.2,11,3,1,blue);
 for(const x of [-9,-5,-1])k.panel([[x-2,-2],[x+2,-2],[x,6]],6.2,1,blue);
}
function candle(k){
 turn(k,[[-42,16,bronze],[-40,19,brass],[-35,19,bronze],[-33,18,0xdc912c],[18,18,brass],
   [32,18,0xfed479],[36,16,cream],[34,11,brass],[33,6,0xda9c42]],16);
 k.tape(0,33,0,42,0,4,4,ink);k.tape(0,41,-4,46,0,3,3,iron);
 for(const [x,h] of [[-11,14],[-3,23],[10,10]])k.box(x,31-h/2,Math.sqrt(324-x*x),6,h,4,cream,2);
 for(const y of [-18,-14])k.tape(-15,y-2,15,y+2,17,3,4,bronze);
 k.disk(-1,-15,19,6,4,wine);
}
function jam(k){
 turn(k,[[-34,20,ink],[-32,26,wine],[-28,27,0x963859],[17,27,wine],
  [23,22,0x57253c],[26,21,iron],[27,26,bronze],[35,26,brass],[36,24,cream]],20);
 for(let i=-4;i<=4;i++)k.box(i*5,31,Math.sqrt(676-25*i*i),2,6,1,bronze);
 k.box(0,-5,26,37,33,3,cream,4);
 for(const s of sides)k.disk(s*5,-8,28,7,3,s>0?0x722458:0xab3568);
 k.tape(-5,-5,1,7,29,2,1,bronze);k.tape(0,5,10,6,29,5,1,green);
}
function stew(k){
 turn(k,[[-35,25,iron],[-34,28,steel],[-31,28,tin],[-30,27,iron],[-26,27,green],
   [-23,27,brass],[17,27,0xa63723],[22,27,brass],[30,27,green],[32,28,steel],[35,28,tin],[34,25,iron]],20);
 k.box(0,-2,26,41,29,4,0x722b1a,4);
 k.panel([[-9,-12],[9,-12],[16,0],[-16,0]],29,2,cream);
 for(let i=-1;i<=1;i++)k.tape(6*i,3,6*i+2,9,29,2,2,brass);
 for(let i=-1;i<=1;i++)k.box(i*9,25,Math.sqrt(729-i*i*81),6,3,1,cream);
}
function water(k){
 turn(k,[[-57,14,green],[-55,19,mint],[-49,20,green],[-41,19,mint],[-37,19,green],[-33,19,steel],
   [10,19,green],[14,19,steel],[22,20,mint],[29,19,0x4fb497],[37,13,mint],[39,10,green],
   [44,10,mint],[45,12,cream],[56,12,green],[57,11,mint]],16);
 k.disk(0,-12,18,15,3,cream);
 k.panel([[0,-22],[7,-15],[8,-11],[0,-1],[-7,-11],[-6,-17]],20,2,green);
 k.tape(-1,-20,2,-8,21.5,2,1,mint);
 for(let j=-2;j<=2;j++)k.box(j*4,50,Math.sqrt(144-j*j*16),1,8,1,mint);
}
function ammunition(k,id){
 // Deliberately leave a gap between lots so the necks remain countable.
 const cartridge=(x,y,r,h,body,shoulder)=>turn(k,[
  [-h,r,bronze],[2-h,r+1,body],[4-h,r+1,body],[5-h,r-1.5,bronze],
  [7-h,r-1.5,bronze],[8-h,r,body],...shoulder
 ],12,x,y);
 if(id==='300-core'){
  for(const s of sides)cartridge(s*18,s*5,15,54,brass,[[8,14,brass],[14,11,cream],[22,11,bronze],
    [24,10,ink],[32,9,copper],[34,8,ink],[53,1.4,iron]]);
 }else if(id==='57-core'){
  for(const x of [-22,0,22])cartridge(x,x*.22,9,34,tin,[[6,9,tin],[12,6,steel],[16,6,iron],
   [18,6,ink],[24,5,copper],[33,1,ink]]);
 }else if(id==='545-patrol'){
  for(const x of [-24,0,24])cartridge(x,x===0?-8:0,10,51,0x808355,[[12,9,0x838659],[17,6.4,brass],
    [24,6.4,0x6d7040],[25,6,red],[34,5,copper],[49,.8,copper]]);
 }else{
  for(const s of sides)cartridge(14*s,6*s,12,52,brass,[[13,11,brass],[22,8,cream],[27,8,bronze],
   [28,7.2,ink],[37,6.6,copper],[39,6,red],[53,1,red]]);
 }
}
export const lodgeModels={
 'l-kettle':[.456,-.19,kettle],'l-china':[.379,.27,china],'l-beeswax':[.328,.25,candle],
 'l-plum':[.331,-.17,jam],'l-stew':[.34,.17,stew],'l-mint':[.387,-.24,water],
 '300-core':[.368,.36,ammunition],'57-core':[.312,-.35,ammunition],
 '545-patrol':[.342,.11,ammunition],'68-trace':[.367,-.26,ammunition]
};
