// Salvage, electronics and survey tools. Units are local drawing units.
// The independent loose-item span allows a key or coin to remain legible
// when the observer has no Scavenging glow.
import {turn} from './reservePickups.js';
import {vessel,stroke} from './retailPickups.js';
const ink=0x111c24,rubber=0x333c3f,iron=0x526576,zinc=0x9cabb1,silver=0xcad7d9;
const cream=0xf9efd3,paper=0xdcceac,brass=0xb77327,gold=0xf1b944,honey=0xffdf88;
const green=0x266b59,olive=0x687c4e,teal=0x197a7b,glass=0x57bfd5,ice=0xc7f4fb;
const navy=0x223b59,blue=0x29619c,oxide=0x842833,red=0xd44427,orange=0xf28a2d;
const walnut=0x6b382b,copper=0xba693d;
const both=[-1,1];
function around(n,draw){
 for(let i=0;i<n;i++){
   const a=i*2*Math.PI/n;
   draw(Math.cos(a),Math.sin(a),i);
 }
}
function plugs(k){
 // Twin hex flats, ribbed ceramic insulators, copper sealing washers.
 for(const x of [-16,16]){
   turn(k,[[-43,4,zinc],[-37,4,zinc],[-37,9,iron],[-18,9,zinc],
     [-17,13,copper],[-14,13,brass],[-14,12,silver],[-2,12,zinc],
     [-1,8,navy],[26,8,cream],[29,5,silver],[38,5,zinc],[40,4,silver]],10,x);
   for(let i=0;i<4;i++)turn(k,[[5*i+5,9,ice],[5*i+7,9,0xa8d5e6]],8,x);
   for(let i=0;i<4;i++)k.box(x,-20-4*i,8,14,1.8,2,silver);
   k.box(x,1,8,12,5,2,navy);
 }
 k.box(0,-9,0,62,16,14,navy,3);k.box(0,-9,7,8,12,4,glass,1);
}
function processor({box,disk,mark}){
 box(0,0,0,76,76,8,iron,4);
 for(const s of both)for(let j=-3;j<=3;j++){
   box(s*38,j*9,0,11,4,5,gold);box(j*9,s*38,0,4,11,5,gold);
 }
 box(0,0,5,58,58,7,ink,3);box(0,0,10,51,51,5,silver,5,'satin');
 mark(0,9,13,32,5,iron);
 for(let j=0;j<3;j++)mark(-4,-j*6,13,23-j*3,2.5,zinc);
 disk(18,-17,13,4,2,brass,8);
}
function dispensary(k){
 k.box(0,-12,0,14,78,10,copper,1);
 k.box(3,-21,5,4,57,2,honey);
 for(const [y,w] of [[-47,13],[-39,6],[-31,11]])k.box(-6-w*.5,y,0,w,7,10,gold);
 k.box(0,23,0,42,39,14,teal,7);
 k.loop(0,45,10,4,0,8,silver,12);
 k.mark(0,22,7.3,24,8,cream);k.mark(0,22,7.6,8,25,cream);
}
function hinge(k){
 for(const s of both){
   k.box(s*25,0,0,40,78,9,iron,6,'satin');
   for(const y of [-23,0,23]){
     k.disk(s*27,y,4.5,6,2,zinc,10);k.disk(s*27,y,5.6,3,1,ink,8);
   }
 }
 for(let j=-2;j<=2;j++)turn(k,[[-7.35,10,brass],[7.35,10,j%2?gold:brass]],10,0,j*15.6);
 for(const s of both)turn(k,[[-3,12,zinc],[3,12,silver]],10,0,s*41);
}
function broadcast(k){
 k.loop(0,21,21,9,0,11,gold,16);
 k.box(0,-17,0,14,61,11,gold,2);
 for(let j=0;j<3;j++)k.box(10,-43+j*7,0,j===1?10:20,7,11,brass);
 k.box(-2,-21,6,4,44,2,honey);
 k.box(0,4,5,37,12,6,red,3);
 for(const x of [-10,0,10])k.box(x,4,8,4,9,1.5,cream);
 k.loop(-18,38,11,3,4,4,silver);
}
function coupler(k){
 k.box(0,0,0,51,49,28,iron,6);
 for(const s of both){
   k.box(0,23*s,0,58,8,32,zinc,2);
   for(const x of [-13,13]){
     k.box(x,33*s,0,20,15,22,blue,2);
     k.box(x,45*s,0,13,13,14,cream,2);
     k.box(x,30*s,11,12,9,4,glass,1);
   }
 }
 k.box(0,0,14,36,25,3,gold,3);
 for(const y of [-6,0,6])k.mark(-2,y,16,23,2.7,ink);
}
function binoculars(k){
 k.box(0,2,0,58,31,19,copper,5);
 for(const x of [-23,23]){
   turn(k,[[-43,18,ink],[-40,19,zinc],[-32,19,rubber],[-30,19,teal],
     [-21,19,teal],[-16,17,ink],[9,17,green],[18,13,rubber],[21,12,silver],
     [30,12,iron],[31,13,ink],[39,13,rubber]],12,x);
   for(let j=0;j<4;j++)k.box(x,-12+j*5,16,20,2,2,ink);
   k.box(x,-28,18,14,4,2,glass);
 }
 turn(k,[[-7,9,iron],[7,9,ink]],12);
 for(let j=-1;j<=1;j++)k.box(4*j,0,9,2,13,3,zinc);
}
function joystick(k){
 k.box(0,0,0,75,71,17,rubber,9);k.box(0,0,8,69,65,7,orange,6);
 for(const s of both)for(const t of both)k.stud(26*s,24*t,12,2.6,iron);
 vessel(k,[[11,25,ink],[15,25,rubber],[16,18,iron],[19,18,ink],
   [21,12,rubber],[24,12,iron],[25,7,ink],[34,7,silver]],14);
 k.box(0,-4,38,21,33,13,ink,6);k.box(0,10,42,28,16,12,iron,4);
 k.disk(6,10,48,5,2,red);k.mark(-5,10,48.3,6,4,cream);
}
function breather(k){
 // The split rubber seal sits alongside a high-contrast respirator can.
 k.box(0,0,0,66,63,14,olive,12,'cloth');
 k.box(0,22,7,71,23,12,ink,6);
 for(const x of [-15,15]){
   k.box(x,22,13,24,17,5,glass,5,'glass');k.dash(x-6,20,x+3,27,16,3,ice);
 }
 k.loop(0,36,16,4,0,7,rubber);
 k.disk(0,-9,10,23,15,orange,16);k.disk(0,-9,18,19,4,iron,16);
 for(let i=-2;i<=2;i++)k.box(0,-9+i*6,20,30-i*i*3,3,2,ink);
 k.box(29,-6,6,11,17,10,red,2);
}
function battery(k){
 k.box(0,0,0,92,57,35,olive,5);
 k.box(0,0,15,92,58,10,rubber,4);k.box(0,0,20,76,37,3,olive,4);
 for(const s of both){
   k.disk(s*31,10,23,8,7,s<0?blue:red,12);
   k.mark(s*31,10,27,10,3,cream);if(s>0)k.mark(s*31,10,27.3,3,10,cream);
   k.box(s*17,-5,25,6,18,9,ink,2);
 }
 k.box(0,-11,29,39,9,6,cream,2);
 for(let i=0;i<4;i++)k.mark(0,2+i*4,22,15,2,zinc);
}
function tablet(k){
 k.box(0,0,0,109,76,11,0xb55437,7);
 for(const x of [-48,48])for(const y of [-30,30])k.box(x,y,1,18,18,17,ink,4,'rubber');
 k.box(0,0,6,85,65,4,ink,2);
 k.box(-2,0,8,72,54,2,teal,1,'glass');
 for(let j=-2;j<=2;j++)k.mark(-2,j*10,9.4,71,1,glass);
 for(let i=-2;i<=2;i++)k.mark(i*12,-2,9.8,1,48,glass);
 stroke(k,[[-34,-18],[-23,-6],[-12,-6],[5,18],[18,7],[31,21]],10.1,4,1,cream);
 k.disk(18,7,11,5,2,red);
 k.box(45,0,7,8,17,4,zinc,2);
}
function display(k){
 k.box(0,0,0,110,66,17,ink,6);
 for(const s of both)k.box(s*49,0,2,11,61,21,orange,3);
 k.box(-8,0,8,68,51,6,navy,3,'glass');
 k.mark(-8,0,11.3,61,1,zinc);
 stroke(k,[[-37,-6],[-25,-6],[-18,10],[-12,-16],[-4,14],[6,-6],[20,-6]],11.8,3,1,glass);
 for(const y of [-16,0,16])k.disk(35,y,10,6,7,y?zinc:red,10);
}
function level(k){
 k.box(0,0,0,113,26,16,gold,4);
 for(const s of both){
   k.box(0,s*11,8,108,3,3,silver);
   k.box(s*52,0,0,10,29,20,ink,2);
   k.disk(s*35,0,8,8,2,iron,10);k.disk(s*35,0,10,6,2,cream,10);
   k.dash(s*35-2,-5,s*35+2,5,11.5,3,teal);
 }
 k.box(0,0,8,39,18,3,ink,3);
 k.box(0,0,10,30,10,4,0xb5e152,3,'glass');
 for(const x of [-7,7])k.mark(x,0,12.2,2,10,green);
 k.disk(1,0,12,4,1,cream,8);
}
function transport(k){
 k.box(0,0,0,97,71,18,iron,5);k.box(0,0,9,87,61,3,ink,2);
 for(const s of both){
   const x=22*s;
   k.disk(x,9,13,21,7,zinc,16);k.disk(x,9,17,17,3,s<0?walnut:iron,16);
   k.disk(x,9,18,10,4,cream,10);
   around(3,(u,v)=>k.disk(x+5*u,9+5*v,20,2,1,ink,6));
   k.tape(x+s*17,3,x,-16,18,2,2,copper);
   k.disk(x,-17,17,4,5,gold,8);
 }
 k.box(0,-20,12,30,17,6,zinc,2);k.box(0,-16,17,41,4,3,copper);
 k.mark(0,-23,15.4,22,4,ink);
}
function grinder(k){
 k.loop(0,0,40,29,0,14,olive,24);
 k.loop(0,0,39,7,7,2,rubber,24);
 k.loop(0,0,26,13,7,2,cream,20);
 k.loop(0,0,14,6,0,21,zinc,16);
 around(12,(x,y,j)=>k.dash(x*32,y*32,x*38,y*38,8.4,j%3?2:4,iron));
 k.mark(0,-19,8.4,23,6,red);k.mark(0,19,8.5,26,5,ink);
}
function mat(k){
 k.box(0,0,0,88,60,8,iron,9,'cloth');
 for(let i=-3;i<=3;i++)k.box(0,i*8,4,85,7,4,i%2?navy:iron,2,'cloth');
 for(const s of both){
   k.box(s*34,0,3,6,57,8,gold,2);
   k.box(0,s*22,6,64,4,2,paper,1);
   for(let j=-4;j<=4;j++)k.box(s*47,j*6,1,11,3,4,j%2?cream:gold);
 }
 for(let j=-1;j<=1;j++){
   const x=j*18;
   stroke(k,[[x-8,0],[x,14],[x+8,0],[x,-14],[x-8,0]],7.5,3.5,2,cream);
 }
}
function bell(k){
 vessel(k,[[-6,37,walnut],[-4,41,walnut],[1,41,ink],[4,38,brass],[6,31,walnut],
   [8,31,ink],[10,35,brass],[12,35,honey],[17,31,gold],[26,27,brass],
   [32,21,gold],[35,15,honey],[36,7,gold],[41,4,zinc],[42,10,brass],[46,9,honey]],20);
 k.box(0,-35,7,27,6,3,gold,1);
}
function meter(k){
 k.box(0,0,0,54,97,23,iron,7);
 for(const y of [-43,43])k.box(0,y,0,55,16,26,gold,4);
 k.box(0,19,10,44,32,8,ink,4);k.box(0,19,14,36,24,2,0xb5d0ae,1,'glass');
 for(const x of [-10,0,10])k.mark(x,19,15.4,5,x===0?10:16,ink);
 k.disk(0,-11,13,11,5,red); k.mark(0,-11,16,11,4,cream);
 for(const s of both)k.box(s*12,-29,12,16,8,3,ink,2);
 k.box(10,50,0,16,8,15,ink,2);k.box(10,54,0,11,3,11,glass,1);
}
function smoke(k){
 turn(k,[[-43,22,ink],[-40,25,iron],[-36,25,ink],[-35,23,zinc],[-21,23,orange],
   [-19,23,ink],[9,23,iron],[21,23,orange],[22,25,cream],[25,25,ink],
   [25,15,rubber],[34,14,zinc],[35,13,ink]],14);
 k.box(0,-5,23,29,19,2,cream,2);
 for(const y of [-10,-5,0])k.mark(-2,y,24.3,19,2,ink);
 k.box(19,18,12,8,40,8,iron,2);k.box(11,36,11,24,7,9,silver,2);
 k.loop(-10,40,12,3,0,5,gold,14);
}
function tripod(k){
 for(let i=0;i<3;i++){
   const a=i*Math.PI*2/3+.32,x=Math.cos(a),y=Math.sin(a);
   k.tape(0,0,x*44,y*44,0,9,10,iron);k.tape(x*34,y*34,x*51,y*51,0,11,12,rubber);
   k.tape(x*28,y*28,x*34,y*34,5,11,3,cream);
 }
 k.disk(0,0,6,17,15,ink,12);k.box(0,0,19,43,35,15,blue,6);
 k.box(0,3,27,34,20,4,cream,4);k.disk(-5,3,29,8,5,ink,12);
 k.disk(-5,3,32,5,2,glass);k.mark(9,4,29.4,6,5,red);
}
function pan(k){
 vessel(k,[[-8,21,ink],[-6,24,iron],[5,30,orange],[9,32,orange],
   [10,33,ink],[12,32,ink],[11,29,cream],[6,27,paper],[-3,21,cream]],22,-18);
 k.box(18,0,4,22,9,6,zinc,1);k.box(39,0,4,39,12,9,ink,4);
 k.loop(59,0,6,3,4,7,rubber);
 k.disk(18,0,8,3,2,iron,8);
}
function rover(k){
 k.box(0,0,0,76,48,21,ink,6);
 for(const s of both){
   for(const x of [-29,0,29]){
     k.box(x,27*s,0,20,16,27,rubber,4);
     for(let j=-1;j<=1;j++)k.box(x+j*6,27*s,13,3,17,3,iron);
   }
   k.box(8,s*19,12,59,7,8,zinc,1);
 }
 k.box(0,0,12,73,36,9,orange,5);
 for(let j=0;j<4;j++)k.box(1+6*j,0,17,3,23,2,ink);
 k.box(-24,0,20,22,31,12,iron,3);
 k.disk(-24,0,27,11,7,ink);k.disk(-24,0,31,7,3,glass);
 k.mark(-26,2,33,5,3,ice);
 k.tape(29,-9,52,-16,18,5,5,zinc);k.tape(45,-14,60,-19,18,6,6,red);
}
function router(k){
 k.box(0,-10,0,85,55,21,rubber,4);
 k.box(0,-9,10,82,49,10,olive,5);
 for(let i=-3;i<=3;i++)k.box(8*i,-8,15,4,22,3,ink,1);
 for(const s of both){
   k.tape(31*s,16,45*s,51,1,7,8,ink);
   k.tape(31*s,14,35*s,24,1,10,11,zinc);
 }
 for(let i=-2;i<=2;i++)k.box(i*12,-27,16,6,4,3,i===1?glass:cream);
}
function bar(k){
 stroke(k,[[-43,-44],[-49,-38],[-47,-29],[37,31],[49,31]],0,15,14,oxide);
 k.tape(-32,-18,17,16,0,18,18,red);
 k.tape(-11,-4,4,6,9,16,2,cream);
 for(const y of [28,35])k.tape(43,y,59,y,0,5,9,zinc);
 k.tape(-45,-42,-34,-49,0,11,7,silver);
 for(let j=0;j<5;j++)k.tape(-35+5*j,-13+3.5*j,-28+5*j,-23+3.5*j,9,2,2,ink);
}
function wax(k){
 vessel(k,[[-10,32,ink],[-8,36,silver],[4,36,oxide],[5,37,zinc],
   [12,37,oxide],[14,35,silver],[14,30,oxide]],20);
 k.loop(0,0,27,2.5,14.5,1.5,gold,20);
 // Boot and block heel stamped into the lid.
 k.box(8,3,15,13,19,2,paper,2);
 k.box(0,-6,15,30,10,2,cream,4);
 k.box(-7,-11,15,15,3,2,gold);k.box(10,-12,15,8,5,2,gold);
 k.mark(0,17,14.5,22,4,cream);
}
function kettle(k){
 vessel(k,[[-22,24,ink],[-19,30,navy],[-13,34,blue],[6,34,0x86bfd6],
   [15,30,0xa5dfec],[19,24,navy],[22,20,silver],[25,13,ice],[26,5,navy]],18);
 k.panel([[-56,16],[-29,-9],[-20,1],[-51,28]],-2,14,0x8cc7dd,2);
 k.tape(-55,15,-52,27,0,6,17,navy);
 for(const s of both){
   k.box(31*s,1,15,8,11,13,zinc,2);
   k.tape(30*s,1,19*s,20,23,6,6,ink);
 }
 k.box(0,20,25,42,10,9,rubber,4);k.disk(0,0,28,7,7,ink);
}
function camera(k){
 k.box(0,-27,0,68,28,15,ink,5);k.box(0,-23,9,15,18,21,iron,3);
 k.box(0,8,2,57,51,19,olive,6);
 k.box(0,8,12,47,40,8,rubber,6);
 k.disk(0,8,16,18,6,zinc,16);k.disk(0,8,19,15,6,ink,16);
 k.disk(0,8,22,10,3,teal);k.disk(-3,10,24,4,2,ice);
 k.box(0,33,17,57,8,12,paper,3);
 for(const s of both)k.disk(23*s,-27,8,5,3,zinc,8);
}
function lark(k){
 turn(k,[[-50,10,copper],[-48,13,brass],[-45,13,honey],[-45,12,copper],[-30,12,teal],
  [-28,12,cream],[15,12,red],[16,13,paper],[25,13,cream],[27,12,teal],[38,12,teal],
  [39,14,zinc],[42,14,ink],[45,8,orange],[49,7,cream]],14);
 k.box(0,-6,12,15,32,2,cream,1);
 k.mark(0,-5,13.3,5,20,red);
 k.panel([[-6,0],[6,0],[0,8]],14,1,red);
 for(let i=-1;i<=1;i++)k.box(6*i,33,12-i*i,3,9,2,ink);
 k.loop(12,45,10,2,0,5,zinc,18);
 for(let j=-2;j<=2;j++)k.box(j*4,-34,Math.sqrt(144-j*j*16),1.6,7,1,copper);
 k.mark(0,-19,13.5,10,1.8,ink);
}
function heatsink(k){
 k.box(0,0,0,83,68,9,copper,3,'satin');
 for(let i=-4;i<=4;i++){
   k.box(i*8,0,13,5,63,24,i%2?copper:0xd78249,1,'satin');
   k.mark(i*8,0,25.3,2,61,honey);
 }
 for(const s of both){
   k.box(36*s,0,24,8,72,6,teal,1);
   for(const y of [-29,29])k.stud(36*s,y,27,3,silver);
 }
}
function bitcoin(k){
 vessel(k,[[-5,38,brass],[-4,41,gold],[4,41,brass],[6,39,honey],[6,33,gold],
   [5,31,brass]],28);
 around(20,(u,v)=>k.dash(34*u,34*v,38*u,38*v,6.4,2,brass));
 for(const x of [-8,2])k.box(x,0,6,4,52,2,honey);
 k.box(-9,0,7,8,39,4,gold);
 for(const y of [-9,9]){
   k.box(2,y,7,30,21,4,honey,6);
   k.box(2,y,9,14,9,2,brass,3);
 }
 k.mark(-9,0,9.3,5,36,cream);
}

export const gearModels={
 'supply-ignition-plugs':[.415,.47,plugs],
 'supply-socket-processor':[.328,-.32,processor],
 'pass-checkpoint-dispensary':[.369,-.78,dispensary],
 'supply-gate-hinge':[.367,.29,hinge],
 'key-relay':[.365,.92,broadcast],
 'supply-fiber-coupler':[.339,.41,coupler],
 'tool-glass':[.413,-.29,binoculars],
 'supply-control-joystick':[.372,.37,joystick],
 'l-rescuer':[.412,.18,breather],
 'supply-battery-bank':[.43,.26,battery],
 'supply-survey-tablet':[.522,.16,tablet],
 'supply-panel-display':[.548,-.23,display],
 'supply-spirit-level':[.518,.55,level],
 'supply-tape-transport':[.422,-.2,transport],
 'supply-grinding-wheel':[.461,.21,grinder],
 'supply-braided-mat':[.497,-.35,mat],
 'l-bell':[.339,.13,bell],
 'tool-range':[.384,-.51,meter],
 'tool-screen':[.379,.66,smoke],
 'tool-sensor':[.458,.28,tripod],
 'supply-enamel-pan':[.538,-.41,pan],
 'scout-bore-survey-rover':[.631,.24,rover],
 'supply-mesh-router':[.475,.41,router],
 'tool-breach':[.602,.27,bar],
 'supply-shoe-wax':[.308,.16,wax],
 'supply-stove-kettle':[.463,.23,kettle],
 'tool-camera':[.395,-.31,camera],
 'g-lark':[.41,-.68,lark],
 'supply-copper-heat-sink':[.392,.18,heatsink],
 'l-btc':[.306,-.35,bitcoin]
};
