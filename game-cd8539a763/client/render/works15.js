// Finds from the relay, resort and workshops. Pose their broad identifying
// faces upward and use actual cutouts in bows, rims and cable loops.
import {turn} from './reservePickups.js';
import {vessel,stroke} from './retailPickups.js';

const ink=0x14222a,rubber=0x343a3d,iron=0x586671,steel=0x97afbf,nickel=0xd3e1e8;
const ivory=0xfff2d7,bone=0xdfc899,bronze=0x956329,brass=0xc78740,gold=0xf6be4d;
const navy=0x223f64,blue=0x326f9d,sky=0x89cbe3,glass=0x47bdd1,ice=0xcdf6ff;
const wine=0x873044,red=0xcd402c,orange=0xff8048,olive=0x667848,teal=0x197273;
const sides=[-1,1];
function cameo(k){
 vessel(k,[[-6,24,wine,32],[-4,28,nickel,36],[3,28,steel,36],[5,26,ivory,34],
   [5,24,wine,31],[8,18,0x9e4654,25]],20);
 k.loop(0,40,8,3,0,5,nickel);
 // Ivory bust in profile, tied hair and the ribbon over the shoulder.
 k.disk(-12,12,9,7,5,bone,10);
 k.panel([[-12,1],[-11,13],[0,20],[9,14],[13,4],[9,-3],[0,-7]].reverse(),12,7,ivory,2);
 k.panel([[8,3],[9,9],[16,2]].reverse(),12,4,ivory);
 k.box(-3,-9,11,11,12,6,bone,2);
 k.panel([[-15,-17],[-3,-11],[11,-15],[14,-21],[-12,-21]].reverse(),11,6,ivory,1);
 k.dash(-9,-13,1,-15,14.6,3,gold);
}
function opera(k){
 for(const x of [-24,24]){
   turn(k,[[-33,10,blue],[-33,17,navy],[-34,18,ink],[-34,20,bronze],[-31,21,gold],[-28,21,brass],[-27,18,teal],
     [-10,17,teal],[-7,17,gold],[7,15,brass],[9,15,gold],[10,11,bronze],
     [20,11,teal],[22,14,brass],[26,14,gold],[28,10,ink]],12,x);
   k.box(x-6,-33.8,8,8,1.8,4,sky,1);
   for(const y of [-21,-16])k.box(x,y,17,19,2,3,bronze);
 }
 k.box(0,3,0,29,8,9,gold,2);
 turn(k,[[-9,7,ink],[-6,9,gold],[5,9,brass],[8,6,ivory]],10);
 for(const j of [-4,0,4])k.box(j,1,9,2,9,2,ivory);
}
function pump(k){
 k.box(0,0,0,78,78,21,navy,7);
 for(const x of [-33,33])for(const y of [-33,33])k.disk(x,y,11,5,5,nickel,6);
 k.disk(0,0,16,33,16,blue,16);
 k.loop(0,0,30,6,26,6,nickel,16);
 k.disk(0,0,23,16,10,ink,12);
 k.disk(0,0,33,10,17,steel,8);
 k.mark(0,4,42,4,10,iron);
 for(const s of sides){
   k.box(s*41,0,2,17,28,21,iron,3);
   k.box(s*52,0,2,9,33,24,brass,2);
   k.box(s*19,-40,-2,13,13,16,steel,2);
 }
}
function injector(k){
 turn(k,[[-56,6,red],[-42,7,red],[-39,11,steel],[-36,14,ink],[-30,14,rubber],
   [-28,13,ivory],[19,13,orange],[21,14,ink],[29,14,rubber],[31,7,nickel],
   [45,7,iron],[46,13,ink],[50,13,orange]],14);
 k.box(0,-4,12,18,34,3,ivory,2);
 k.mark(0,-3,14,4,23,red);k.mark(0,3,14.3,13,4,red);
 for(let j=0;j<4;j++)k.mark(-6,-16+j*5,14,4,2,ink);
 k.box(0,27,0,41,6,8,iron,2);
}
function compressor(k){
 turn(k,[[-44,15,rubber],[-42,20,iron],[-36,24,olive],[33,24,olive],
   [38,22,olive],[42,15,iron]],14);
 for(const y of [-29,27]){
   turn(k,[[-3,25,ink],[3,25,iron]],12,0,y);
   k.box(0,y,-22,67,8,8,ink,2);
 }
 k.box(0,0,24,49,38,7,iron,2);
 k.box(-10,0,31,25,34,11,rubber,4);
 for(let j=-2;j<=2;j++)k.box(-10,6*j,37,24,3,3,steel);
 k.disk(13,9,30,11,9,ink,14);k.disk(13,9,35,9,2,ivory);
 k.dash(13,9,17,15,36.4,2,red);
 k.box(12,-11,31,13,12,10,red,2);
 for(const s of sides)k.disk(29*s,-27,-13,11,17,rubber,10);
}
function tickets(k){
 for(const [x,y,z,c] of [[-6,10,-2,red],[7,-11,3,blue]]){
   k.box(x,y,z,82,39,5,bone,3);
   k.box(x,y,z+2.7,80,37,2,ivory,2);
   k.box(x+29,y,z+4,20,35,1,c,1);
   for(let n=0;n<5;n++)k.mark(x+13,y-14+n*7,z+4.1,1.6,3,ink);
   k.mark(x-12,y+8,z+4,37,6,c);
   for(const t of [0,1])k.mark(x-15,y-3-t*7,z+4.2,t?20:31,3,ink);
   k.disk(x+29,y+5,z+4.7,5,1.4,ink,8);
   k.mark(x+29,y-9,z+4.7,12,4,ivory);
 }
}
function strainer(k){
 vessel(k,[[-17,12,iron],[-13,20,steel],[-3,26,nickel],[4,29,nickel],
   [4,25,steel],[0,24,iron],[-9,18,steel],[-13,10,ink]],16,0,13);
 for(let j=-2;j<=2;j++){
   const d=20-j*j;
   k.box(6*j,13,-4,1.5,d*2,1.8,nickel);k.box(0,13+j*6,-3,d*2,1.5,2,nickel);
 }
 k.loop(0,-43,8,3,2,4,nickel);k.box(0,-26,2,10,30,6,steel,2);
 k.box(0,-26,5,6,24,3,0xb55437,1);k.box(0,41,0,17,7,8,nickel,2);
}
function clot(k){
 k.box(0,0,0,69,84,13,navy,4,'cloth');
 k.box(0,0,7,63,65,7,sky,4,'cloth');
 k.mark(0,-16,11,51,14,ivory);
 for(let i=0;i<5;i++)k.box(-19+i*8,-16,11.5,i%2?3:5,10,1,navy);
 k.mark(0,11,11,28,9,red);k.mark(0,11,11.3,9,28,red);
 for(const y of [-36,36])for(let j=-3;j<=3;j++)k.box(8*j,y,7,3,6,2,steel);
}
function alarm(k){
 k.box(0,-4,0,50,67,29,ink,7);
 for(const y of [-28,20])k.box(0,y,0,54,10,31,iron,3);
 k.box(0,19,16,48,8,3,0x7bffd5,2);
 k.disk(0,-5,15,18,8,teal,16);
 for(let i=-2;i<=2;i++)k.box(0,-5+i*5,19,28-i*i*2,3,2,ink);
 for(const x of [-20,20])for(const y of [-28,20])k.disk(x,y,18,2.1,2,nickel,8);
 k.loop(-16,36,13,3,0,5,nickel,18);
 k.box(12,33,0,16,16,18,brass,3);k.box(12,44,0,9,8,11,teal,1);
}
function cards(k){
 for(let j=0;j<3;j++)k.box(j*7-7,j*7-7,j*4,77,51,5,[olive,bone,ivory][j],3);
 for(let j=0;j<4;j++)k.mark(-12,17-j*8,11,25,2,olive);
 k.loop(24,7,15,2.7,11,1,ink,16);k.loop(24,7,8,2,11,1,olive);
 for(const a of [0,1])k.mark(24,7,11.7,a?35:2,a?2:35,red);
 k.disk(-24,25,11,5,2,iron,8);k.disk(-24,25,12,2,2,nickel,8);
}
function scree(k){
 turn(k,[[-36,13,ink],[-30,21,iron],[-18,26,rubber],[2,26,rubber],[13,21,ink],
   [23,12,iron],[28,10,steel],[35,10,ink]],14);
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   k.box(13*i,-6+12*j,24-i*i*4-j*j*2,11,10,6,j===0?orange:iron,2);
 }
 k.box(0,34,0,31,7,12,nickel,1);
 k.loop(14,34,11,2.2,6,5,steel,18);
 k.disk(-7,34,7,3,3,brass,8);
 for(const x of [-13,0,13])k.box(x,-6,28-x*x/41,6,2,1,ink);
 stroke(k,[[-14,35],[-27,15],[-29,-13]],1,6,9,steel);
}
function sutures(k){
 k.box(0,0,0,87,56,11,olive,6,'cloth');
 k.box(0,0,6,79,49,4,ivory,3);
 k.box(-21,0,9,28,41,3,teal,3);
 k.loop(-21,0,12,3,11,2,nickel,14);
 for(const s of sides){
   k.loop(15+s*8,13,7,2.5,10,3,iron,10);
   k.tape(15+s*7,8,15-s*6,-19,10+s,3,2,steel);
 }
 k.disk(15,-3,12,3,2,iron,8);
 k.box(0,-13,13,79,6,2,red,1);
}

// Brass and nickel key blanks. Leave the bits and hanging eyes open so
// their silhouettes still read without any pickup highlight.
function blade(k,metal,groove,teeth){
 k.box(0,-18,0,15,61,9,metal,2);
 k.box(-4,-20,4,3,51,2,groove);
 k.box(0,5,0,28,9,12,metal,2);
 for(const [i,n] of teeth.entries())if(n)k.box(6+n/2,-44+i*9,0,n+2,6,8,metal,1);
}
function library(k){
 blade(k,nickel,iron,[9,4,12]);
 k.box(0,20,0,55,34,11,navy,6);
 k.box(0,21,5,48,23,4,sky,3);
 for(const x of [-12,12]){
   k.disk(x,21,7,9,3,ink,10);
   k.disk(x,21,9,4,2,ivory,8);
 }
 k.box(0,14,8,23,3,2,ink);
 k.loop(0,42,10,4,0,6,steel);
}
function weather(k){
 blade(k,steel,navy,[11,0,7,4]);
 k.loop(0,46,10,4,0,6,nickel);
 k.disk(0,22,0,23,13,navy,16);
 k.disk(0,22,7,19,3,ice,16);
 for(let j=0;j<7;j++){
   const a=j*Math.PI/4;
   k.dash(Math.cos(a)*12,22+Math.sin(a)*12,Math.cos(a)*17,22+Math.sin(a)*17,9,3,blue);
 }
 k.tape(-5,15,8,34,9,4,1,red);k.disk(0,22,10,4,2,ink,8);
}
function cellar(k){
 blade(k,gold,bronze,[14,6,15]);
 k.loop(0,24,21,7,0,10,brass,16);
 for(const s of sides)k.loop(s*15,21,11,5,0,11,gold,10);
 // Ox-blood leather fob stitched around a brass eyelet.
 k.box(-23,-9,2,26,45,8,wine,6);
 k.loop(-22,6,5,2,7,3,gold,8);
 k.box(-23,-14,6,10,20,3,ivory,3);
 k.box(-23,-3,6,5,10,3,ivory,1);
 k.mark(-23,-14,8,10,7,wine);
}
function patrol(k){
 blade(k,nickel,iron,[5,13,6,8]);
 k.box(0,23,0,43,40,14,wine,8);
 k.disk(0,23,7,17,4,red);
 k.box(0,23,10,9,26,2,ivory);k.box(0,23,10.3,26,9,2,ivory);
 k.loop(-19,41,12,4,0,6,nickel);
}
function badge(k,c,trim){
 k.box(0,0,0,64,92,10,c,5);
 k.box(0,30,5,63,12,2,trim);
 k.box(0,37,6,24,7,3,ink,2);
 k.loop(0,45,10,3,8,4,steel);
 k.mark(0,-32,5.5,54,15,ivory);
 for(let i=0;i<8;i++)k.mark(-21+i*6,-32,6,i%3?2:4,11,ink);
}
function snowcat(k){
 badge(k,navy,sky);
 k.box(-2,-11,7,49,16,4,ink,6);
 for(const x of [-17,-2,13])k.disk(x,-11,9,5,2,sky,8);
 k.box(-5,1,7,40,9,4,orange,2);
 k.panel([[-11,4],[12,4],[7,19],[-10,19]],7,4,orange);
 k.panel([[-6,7],[7,7],[4,16],[-6,16]],9,2,ice);
 k.tape(19,-3,26,-3,7,4,3,steel);k.box(25,-6,8,5,19,3,nickel);
}
function boiler(k){
 badge(k,wine,brass);
 k.disk(0,0,6,21,3,ink,16);
 k.loop(0,0,19,5,9,4,orange,16);
 for(let j=0;j<3;j++){
   const x=Math.cos(j*Math.PI/3)*16,y=Math.sin(j*Math.PI/3)*16;
   k.tape(-x,-y,x,y,9+j*.25,4,3,orange);
 }
 k.disk(0,0,11,6,4,gold,6);
}
function exchange(k){
 badge(k,blue,ivory);
 stroke(k,[[-26,12],[-11,12],[-11,-7],[12,-7],[12,10],[26,10]],7,7,4,sky);
 for(const s of sides)k.box(s*22,11,8,5,16,4,nickel);
 k.disk(-3,-3,8,17,4,navy,14);
 k.loop(-3,-3,14,4,11,3,ivory);
 k.tape(-3,-3,6,6,12,5,3,ivory);
 k.disk(-3,-3,13,5,3,orange,8);
}
function cable(k){
 for(const [r,z,col] of [[40,0,iron],[30,0,steel],[35,8,rubber]]){
   k.loop(0,0,r,10,z,10,col,20);
 }
 for(let j=0;j<16;j++){
   const a=j*Math.PI/8,x=Math.cos(a),y=Math.sin(a);
   k.tape(26*x-2*y,26*y+2*x,34*x+2*y,34*y-2*x,13,3,2,steel);
 }
 for(const s of sides)k.box(0,s*30,5,13,24,21,gold,2);
 k.box(-36,-21,5,12,38,10,rubber,3);
 k.box(-36,-39,5,15,14,14,brass,2);k.box(-36,-49,5,10,7,8,nickel);
 k.box(36,25,6,10,33,10,iron,2);
 for(const x of [34,39])k.box(x,45,6,3,12,4,orange);
}
function reflector(k){
 k.box(0,0,-18,56,47,10,navy,3);
 vessel(k,[[-15,15,iron],[-8,26,steel],[7,44,nickel],[10,45,navy],
   [12,41,steel],[4,33,ice],[-4,23,sky],[-9,12,blue]],20);
 // The focus sits above the bowl on three stays.
 for(let i=0;i<3;i++){
   const t=2*Math.PI*i/3,x=Math.cos(t),y=Math.sin(t);
   const stay=(r,z)=>[[r*x-y*2,r*y+x*2,z-2],[r*x+y*2,r*y-x*2,z-2],
     [r*x+y*2,r*y-x*2,z+2],[r*x-y*2,r*y+x*2,z+2]];
   k.join(stay(5,24),stay(43,10),navy,'satin');
 }
 k.disk(0,0,22,9,12,ink,12);k.disk(0,0,29,6,3,orange,10);
}
function plasma(k){
 k.box(0,6,0,64,78,10,ice,6);
 k.box(0,0,5,56,59,10,brass,7);
 k.box(0,1,9,52,52,5,gold,6);
 k.box(0,36,5,21,6,2,navy,2);
 k.box(-5,4,12,32,35,2,ivory,3);
 k.mark(-5,10,13.5,19,6,red);k.mark(-5,10,13.8,6,18,red);
 k.mark(-5,-6,13.5,22,3,navy);
 for(let j=0;j<6;j++)k.mark(19,-18+j*7,12,j%2?5:10,2,ink);
 for(const s of sides)k.box(s*12,-38,0,11,18,10,s>0?blue:sky,2);
 stroke(k,[[-12,-46],[-12,-53],[20,-53],[39,-37],[39,-17]],0,5,5,steel);
 k.box(39,-16,0,8,15,9,navy,2);
}
function lens(k){
 vessel(k,[[-18,34,ink],[-16,40,bronze],[-8,43,brass],[-4,40,ink],
   [1,37,orange],[6,34,gold],[2,31,bronze],[11,27,orange],[14,25,gold],
   [9,22,bronze],[18,19,orange],[20,17,gold],[15,14,bronze],[23,11,gold],[25,6,ivory]],20);
 for(const s of sides){
   k.box(s*42,0,-6,12,20,14,iron,3);
   k.disk(s*42,0,2,4,4,nickel,6);
 }
}
function crane(k){
 // A glazed figurine lying on its side. Long legs and stepped wing tips
 // project clear of the cobalt plinth and raised serpentine neck.
 k.box(1,-40,-2,63,12,17,navy,4);
 k.box(1,-34,-2,57,4,16,gold,1);
 for(const x of [-7,8])k.tape(x,-34,x+4,-6,1,4,8,bronze);
 vessel(k,[[-11,16,sky,8],[-6,25,ice,15],[5,25,ivory,15],[12,19,ivory,11]],14,-3,0);
 k.panel([[-40,-10],[-17,-5],[2,12],[-19,11]],6,10,navy,1);
 k.panel([[-34,0],[-10,-9],[10,-5],[11,7],[-13,9]],13,5,sky,1);
 for(const j of [0,1,2])k.tape(-23+j*4,4-j*4,3,4-j*4,16,2,2,ivory);
 stroke(k,[[16,1],[24,14],[14,30],[19,39]],2,10,13,ivory);
 for(const [x,y] of [[24,14],[14,30]])k.disk(x,y,2,5,13,ivory,8);
 k.disk(22,39,3,9,15,ivory,12);
 k.disk(19,44,9,5,5,red,8);k.disk(25,40,11,2,2,ink,8);
 k.panel([[28,35],[46,32],[28,42]],4,6,bronze);
}

export const works15Models={
 'supply-ivory-glass-cameo':[0.352,0.26,cameo],
 'supply-brass-opera-glasses':[0.39,-0.28,opera,-.129],
 'supply-hydraulic-pump':[0.53,0.32,pump],
 'aid-bellrush-injector':[0.435,-0.65,injector],
 'supply-air-compressor':[0.54,0.37,compressor],
 'l-ticket':[0.38,0.16,tickets],
 'supply-silver-tea-strainer':[0.416,-0.41,strainer],
 'aid-cinder-clot':[0.36,0.26,clot],
 'g-whistler':[0.34,-0.36,alarm],
 'supply-range-card-set':[0.38,0.24,cards],
 'g-scree':[0.35,0.25,scree],
 'aid-wayfarer-sutures':[0.39,-0.32,sutures],
 'pass-relay-tape-library':[0.412,-0.41,library],
 'pass-relay-snowcat-shed':[0.37,0.25,snowcat],
 'supply-armored-cable':[0.48,-0.29,cable],
 'supply-signal-reflector':[0.49,0.15,reflector],
 'aid-emergency-plasma':[0.4,-0.27,plasma],
 'pass-relay-weather-lab':[0.453,0.51,weather],
 'pass-resort-wine-cellar':[0.38,-0.33,cellar],
 'l-lens':[0.41,0.26,lens],
 'pass-resort-ski-patrol':[0.365,-0.59,patrol],
 'pass-resort-boiler-room':[0.37,0.39,boiler],
 'supply-porcelain-crane':[0.39,-0.19,crane],
 'pass-mill-pump-exchange':[0.37,-0.28,exchange],
};
