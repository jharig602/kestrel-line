// Field kit and salvage at raid scale. The broad face points along local +Z.
// No light or emissive treatment here. The search skill owns all glow.
import {turn} from './reservePickups.js';
import {vessel,stroke} from './retailPickups.js';
const ink=0x121a21,slate=0x303945,steel=0x626d7b,zinc=0xa2adb9,bright=0xd8e3ec;
const ivory=0xffefd0,parchment=0xd7c59f,navy=0x223857,blue=0x32659d,iris=0x64b6cc;
const russet=0x863a22,oak=0x51291e,amber=0xe58827,brass=0xaa692c,gold=0xf7bb4e;
const scarlet=0xbe3136,claret=0x722436,olive=0x596039,sage=0x8b9463;
const sides=[-1,1];
function around(n,draw){
 for(let i=0;i<n;i++){
   const a=i*2*Math.PI/n;
   draw(Math.cos(a),Math.sin(a),i);
 }
}
function stepper({box,disk}){
 box(0,0,0,78,94,22,steel,5);
 box(-5,0,11,58,84,5,ink,4);
 for(const s of sides){
   box(s*35,0,14,7,89,8,bright,1);
   box(-3,s*34,15,48,13,9,s>0?slate:blue,2);
   for(let i=-2;i<=2;i++){
     box(-3+i*9,s*28,18,4,12,4,gold);
     disk(-3+i*9,s*35,20,2.6,2,zinc,6);
   }
 }
 for(let i=0;i<6;i++)box(-25+i*8,0,18,4,40,10,i===5?zinc:steel,.7);
 box(44,0,1,12,82,19,zinc,2);
 for(let i=-4;i<=4;i++)box(45,i*9,10,11,4,3,slate);
}
function lever(k){
 stroke(k,[[-26,50],[6,50],[27,31],[35,-6]],4,7,11,zinc);
 k.box(-7,42,4,32,15,17,steel,3);
 k.disk(-13,42,14,5,4,gold,8);
 k.loop(4,32,12,2,18,3,bright,20);
 k.disk(-13,42,16,2,2,ink,8);
 k.tape(28,30,36,-5,10,1.5,1,bright);
 for(const x of [-6,1])k.box(x,43,13,2,6,1,slate);
 k.tape(-11,42,-4,37,17,3,3,zinc);
}
function pebble(k){
 turn(k,[[-46,15,slate],[-41,24,olive],[-29,32,olive],[-6,36,olive],
   [10,34,sage],[22,27,olive],[25,25,gold],[28,20,ivory],[31,17,steel],[39,15,zinc]],16);
 for(const [y,r] of [[-29,32],[-9,36],[10,34]]){
   turn(k,[[y-1,r+.6,ink],[y+1,r+.6,slate]],16);
 }
 for(const s of sides)for(const m of [1,2]){
   const pts=[[-41,24],[-29,32],[-6,36],[10,34],[22,27]];
   const a=s*m*Math.PI/8;
   for(let i=1;i<pts.length;i++){
     const [u,p]=pts[i-1],[v,q]=pts[i];
     const pt=(b,h,r)=>[(r+.4)*Math.sin(b),h,(r+.4)*Math.cos(b)];
     k.face([pt(a-.04,u,p),pt(a+.04,u,p),pt(a+.04,v,q),pt(a-.04,v,q)],ink);
   }
 }
 lever(k);
}
function rule(k){
 for(let i=0;i<3;i++){
   const y=17*i-26,x=i%2?5:0;
   k.box(x,y,0,105,16,11,parchment,2);
   k.box(x,y,5,102,13,2,ivory);
   for(let j=-7;j<=7;j++)k.mark(x+j*6,y+2,6.2,j%2?2:3,j%2?6:10,j===0?scarlet:slate);
   k.disk(x-48,y,6,3,2,brass,8);
 }
 k.tape(-48,9,46,45,8,15,7,navy);
 k.tape(-48,14,44,49,12,2,2,zinc);
 k.disk(-47,9,13,6,4,gold,10);
}
function log({box,mark}){
 box(0,0,0,77,102,16,russet,4,'cloth');
 box(0,0,5,75,97,12,parchment,3);
 box(0,0,12,78,102,5,0xb94d2c,3,'cloth');
 box(23,0,15,10,104,4,slate,1);
 box(-6,13,15,39,34,3,ivory,2);
 for(let j=0;j<3;j++)mark(-6,21-j*8,17,30,j===0?5:2,slate);
 for(let j=-4;j<=4;j++){
   box(-33,j*10,15,7,7,2,oak);
   box(-40,j*10,16,17,4,4,bright,.8);
   box(-47,j*10,4,3,4,25,zinc);
 }
}
function skylark(k){
 // The folded blades lie along either side of the fuselage on the ground.
 for(const s of sides)for(const t of sides){
   const x=44*s,y=31*t;
   k.tape(9*s,17*t,x,y,1,12,8,slate);
   k.tape(15*s,19*t,x,y,5,6,3,steel);
   vessel(k,[[-14,5,ink],[-8,6,slate],[-4,10,steel],[6,10,navy],[10,8,zinc]],10,x,y);
   for(const u of sides){
     k.tape(x,y,x+u*s*t*11,y+u*26,12,8,3,ink);
     k.tape(x+u*s*t*10,y+u*24,x+u*s*t*12,y+u*29,12,8,3,gold);
   }
   k.disk(x,y,14,5,4,zinc,8);
 }
 k.box(0,3,3,38,71,22,navy,8);
 k.box(0,10,14,31,52,7,steel,5);
 for(let i=0;i<4;i++)k.mark(0,14+i*5,18,19,2,ink);
 k.mark(0,-8,18,14,4,ivory);
 k.box(0,-34,-2,23,17,19,slate,4);
 k.disk(0,-36,8,8,5,ink,10);
 k.disk(-1,-37,11,5,2,iris,10);
 for(const s of sides)k.box(s*15,-26,10,7,7,6,gold,1);
}
function violin(k){
 // Joined oval bouts with a narrow waist, rolled purfling and paired f-holes.
 k.box(0,-17,-1,31,34,14,russet,5);
 for(const [y,r] of [[-36,27],[1,22]]){
   vessel(k,[[-9,r-2,oak,r*.8],[-7,r,russet,r*.85],[5,r,russet,r*.85],
     [6,r+1,gold,r*.88],[7,r-1,oak,r*.81],[9,r-3,amber,r*.76]],16,0,y);
 }
 k.box(0,34,2,9,56,9,russet,2);
 k.panel([[-7,-13],[7,-13],[4,51],[-4,51]],10,5,ink,1);
 k.panel([[-4,-56],[4,-56],[8,-32],[-8,-32]],10,5,oak,1);
 k.box(0,-25,11,23,4,9,ivory,1);
 for(const s of sides){
   stroke(k,[[17*s,-10],[13*s,-10],[14*s,-22],[10*s,-25]],9,3,2,oak);
   k.box(s*2,8,15,1.1,90,1.4,parchment);
   for(const y of [52,59])k.box(s*7,y+s,6,9,4,6,ink,1);
 }
 k.disk(0,65,4,6,10,brass,10);
 k.disk(-14,-45,10,8,4,slate,10);
}
function orders(k){
 k.box(-9,6,0,69,91,11,parchment,3);
 k.box(-7,8,6,71,91,4,ivory,2);
 k.box(-33,6,8,6,92,4,steel);
 k.box(7,-6,11,70,89,11,navy,3);
 k.box(5,8,17,45,32,3,parchment,2);
 for(let i=0;i<3;i++)k.mark(3,17-i*8,19,i===2?20:32,i===0?5:2,ink);
 for(const s of sides)k.tape(20,-21,20+s*9,-52,18,9,3,claret);
 vessel(k,[[17,16,claret],[21,16,scarlet],[22,12,claret],[24,9,scarlet]],12,20,-26);
 k.mark(20,-26,24.3,10,3,0xe75b42);
}
function arc(k){
 turn(k,[[-47,22,slate],[-44,25,zinc],[-41,25,slate],[-40,24,steel],
   [-11,24,steel],[-10,25,ink],[-7,25,iris],[5,25,bright],[7,25,ink],[9,24,zinc],
   [27,24,zinc],[30,23,bright],[33,16,steel],[39,16,zinc]],16);
 for(const y of [-34,-25,-16,14,23])for(const x of [-17,-9,0,9,17]){
   k.box(x,y,Math.sqrt(24**2-x*x),5,5,2,ink);
 }
 lever(k);
}
function key(k,id){
 const ward=id==='pass-freight-port-infirmary',metal=ward?zinc:brass;
 k.loop(-32,7,24,8,0,11,metal,ward?8:6);
 k.loop(-32,7,17,5,0,9,ward?gold:slate,8);
 k.box(22,9,0,68,12,9,zinc,2);
 k.box(22,12,4.5,64,3,2,bright);
 const cuts=ward?[10,17,9,18]:[17,21,13,18,12];
 cuts.forEach((h,i)=>k.box(50-i*9,4-h/2,0,6,h,8,bright,1));
 k.tape(-35,2,-40,-27,7,5,4,gold);
 k.box(-40,-33,5,31,28,9,ward?gold:slate,5);
 k.mark(-40,-33,10,18,15,ink);
 if(ward){
   k.mark(-40,-33,10.5,11,4,ivory);k.mark(-40,-33,11,4,11,ivory);
 }else for(const x of [-44,-37])k.mark(x,-33,10.5,3,10,zinc);
}
const smokeBands={
 'g-sapphire':[navy,blue,0x9acaed,25],
 'g-ochre':[0x8f5d2a,0xc88e42,ivory,23],
 'g-ruby':[claret,scarlet,0xf9c2a9,26]
};
function smoke(k,id){
 const [body,band,trim,r]=smokeBands[id];
 turn(k,[[-48,r-1,ink],[-46,r+1,zinc],[-43,r+1,bright],[-42,r,body],[-35,r,body],
   [-34,r+.7,steel],[-32,r+.7,zinc],[-31,r,body],[-4,r,body],[-3,r,trim],[10,r,band],
   [12,r,trim],[23,r,body],[24,r+1,slate],[27,r+1,zinc],[32,17,bright],[39,15,steel]],16);
 // Printed lot panel and scuffed side seam follow the rolled shell.
 for(let n=-3;n<=3;n++){
   const a=n*.118,b=a+.118;
   const corner=(t,y)=>[(r+.28)*Math.sin(t),y,(r+.28)*Math.cos(t)];
   k.face([corner(a,-21),corner(b,-21),corner(b,-7),corner(a,-7)],slate);
 }
 for(let j=0;j<3;j++)k.box(0,-10-j*4,r+.55,15-j*3,1.65,1,ivory);
 for(const x of [-16,-13,14])k.box(x,17,Math.sqrt(r*r-x*x),1.4,6,1.5,trim);
 k.box(-8,4,r,3,7,1,ink);
 k.box(-3,4,r,2,7,1,ink);
 k.box(4,4,r,6,7,1,trim);
 if(id==='g-ruby')turn(k,[[-26,r+.5,scarlet],[-23,r+.5,scarlet]],16);
 if(id==='g-ochre')turn(k,[[15,r+.5,ivory],[18,r+.5,ivory]],16);
 lever(k);
}
function ratchet(k){
 k.loop(-41,0,19,7,0,13,zinc,12);k.loop(-41,0,13,4,0,12,slate,12);
 k.tape(-26,0,52,0,0,13,10,zinc);k.mark(-2,1,5.5,42,4,bright);
 k.box(38,0,0,51,24,18,russet,4);k.box(15,0,0,7,25,18,steel,2);
 for(let i=0;i<5;i++)k.box(26+i*7,0,8,3,18,3,brass);
 k.disk(-23,1,6,4,4,ink,8);
}
function chatter(k){
 turn(k,[[-44,31,slate],[-41,34,zinc],[-38,34,steel],[-36,33,ink],
   [-12,33,slate],[-10,34,zinc],[-9,34,0x704886],[4,34,0xc08edf],[7,34,bright],
   [9,34,ink],[19,33,slate],[21,33,zinc],[29,15,steel],[31,13,ink],[42,13,0xbc80d4],
   [43,14,bright],[46,13,steel],[46,10,ink]],16);
 for(let i=0;i<3;i++)for(let j=-3;j<=3;j++){
   const x=j*8+(i%2)*3;
   const z=Math.sqrt(33**2-x*x);
   k.disk(x,-17-i*8,z,3,2,steel,8);
   k.disk(x,-17-i*8,z+1,2.1,1,ink,8);
 }
}
function lens(k){
 stroke(k,[[-21,35],[-21,53],[19,53],[19,36]],4,8,10,brass);
 k.box(0,53,8,42,6,5,gold,1);
 vessel(k,[[-11,38,slate],[-8,43,steel],[4,43,ink],[6,41,zinc],[10,38,slate],
   [11,28,ink],[15,26,iris],[15,21,bright],[14,19,navy],[17,14,0x234e64]],20);
 k.disk(-8,9,17,5,2,ivory,8);
 k.disk(-2,13,17,2,2,bright,8);
 for(let j=-3;j<=3;j++)k.mark(6*j,-32,11,2,4,j===0?scarlet:steel);
}
function dial(k,compass){
 const y=compass?-3:10;
 if(compass){
   k.loop(0,37,12,4,0,9,slate,12);
   k.box(0,30,0,20,10,13,gold,2);
 }else{
   k.box(0,-32,0,30,22,21,brass,4);
   k.box(0,-45,0,22,20,18,brass);
   for(let i=0;i<4;i++)k.box(0,-38-i*5,0,26,3,21,zinc,.6);
 }
 const frame=compass?brass:slate;
 vessel(k,[[-12,35,frame],[-10,39,frame],[7,39,frame],[9,37,compass?gold:zinc],
    [10,33,bright],[9,31,compass?ink:parchment],[9,28,compass?navy:ivory]],20,0,y);
 around(16,(x,v,i)=>{
   if(compass||i!==12)k.tape(28*x,y+28*v,(i%2?25:21)*x,y+(i%2?25:21)*v,10,3,1,compass?ivory:ink);
 });
 if(compass){
   k.panel([[-11,-24],[5,-5],[-4,-1]],12,3,ivory);
   k.panel([[10,20],[-4,-1],[5,-5]],12,3,scarlet);
 }else{
   k.tape(-14,22,0,y,11,6,3,ink);
   k.tape(0,y,20,26,11,4,3,scarlet);
   k.mark(0,-4,10,18,5,steel);
 }
 k.disk(0,y,13,5,5,gold,10);
}
function silk(k){
 // Overlapping fabric lobes secured beneath two cinch straps.
 for(let i=-3;i<=3;i++){
   const y=i%2?0:4;
   k.box(i*12,y,0,19,65-3*Math.abs(i),32-Math.abs(i)*3,i%2?parchment:ivory,7,'cloth');
 }
 for(const s of sides){
   k.box(s*23,1,0,12,71,34,russet,3,'cloth');
   k.box(s*23,-10,17,16,16,6,zinc,2);
   k.mark(s*23,-10,20.3,10,9,oak);
   k.mark(s*23,-10,20.7,3,11,bright);
 }
}
function injector(k){
 k.box(0,16,0,108,23,18,zinc,4);
 k.box(0,22,8,102,6,4,bright,1);
 k.mark(0,12,9.4,89,5,steel);
 for(const x of [-39,-13,13,39]){
   turn(k,[[-35,3,brass],[-28,5,gold],[-26,8,slate],[-21,9,steel],
     [-19,9,olive],[0,9,olive],[2,10,sage],[7,10,ink]],10,x);
   k.box(x,-8,8,9,13,6,sage,2);
   k.box(x,-7,11,5,8,2,ink);
 }
 for(const s of sides)k.disk(s*48,14,10,4,3,slate,8);
}
function projector(k){
 k.box(-8,-10,0,79,61,32,olive,5);
 k.box(-11,-8,15,71,50,6,sage,4);
 for(let i=0;i<4;i++)k.box(-24,-7-i*6,18,33,3,2,ink);
 k.box(42,-8,3,28,27,23,slate,3);k.box(56,-8,3,8,37,33,zinc,2);
 k.box(62,-8,3,5,30,27,navy,1);
 for(const x of [-30,12]){
   k.box(x,18,0,13,32,20,slate);
   vessel(k,[[-3,18,steel],[0,20,zinc],[15,20,steel],[19,20,bright],
     [19,16,zinc],[17,15,slate]],12,x,30);
   around(5,(a,b)=>k.disk(x+a*10,30+b*10,18,4,2,ink,6));
   k.disk(x,30,20,5,6,bright,8);
 }
 k.disk(10,-13,19,7,5,slate,10);
 k.disk(10,-13,22,4,3,gold,8);
}
function chain(k){
 k.box(0,-6,0,106,66,40,russet,7,'cloth');
 k.box(0,20,0,110,19,43,parchment,5,'cloth');
 k.box(0,22,20,102,8,6,ivory,2);
 stroke(k,[[-22,27],[-22,45],[22,45],[22,27]],3,8,10,ink);
 k.box(0,45,4,35,10,12,slate,2);
 for(const s of sides){
   k.box(s*35,-5,0,11,73,46,slate,3,'cloth');
   k.box(s*35,10,23,14,11,5,zinc,1);
   k.mark(s*35,10,26,8,5,ink);
 }
 k.box(0,-12,20,36,11,4,ink,1);
 k.box(0,-12,21,11,36,4,ink,1);
}
function brooch(k){
 vessel(k,[[-8,33,brass],[-5,40,gold],[4,38,brass],[7,26,ivory],
   [10,23,slate],[18,14,ink],[21,7,steel]],12);
 around(10,(a,b)=>{
   vessel(k,[[3,10,brass],[9,11,amber],[14,8,gold],[16,4,ivory]],8,33*a,33*b);
 });
 k.face([[-19,8,13],[-12,16,13],[-6,9,20]].reverse(),bright);
}
function pass(k){
 k.box(0,0,0,105,66,9,navy,5);
 k.box(0,18,4,98,11,2,ink);
 for(const x of [-39,-31])k.mark(x,18,5.3,4,8,gold);
 k.box(-24,-5,5,27,19,3,gold,3);
 for(const x of [-30,-19])k.mark(x,-5,7,3,18,oak);
 k.mark(-24,-5,7.3,25,2,brass);
 k.mark(-20,-22,5,43,3,ivory);
 k.tape(5,-30,38,30,6,12,3,gold);
 k.tape(0,-30,33,30,8,2,1,ivory);
 k.box(37,-18,5,21,16,3,ink,3);
 for(const x of [33,41])k.mark(x,-18,7,5,10,gold);
}
export const kit15Models={
 'supply-stepper-driver':[0.433,-.34,stepper],
 'g-pebble':[.344,-.63,pebble],
 'supply-folding-rule':[.458,.25,rule],
 'supply-weatherproof-log':[.407,-.39,log],
 'scout-skylark-recon-drone':[0.806,.32,skylark],
 'l-violin':[.678,-.84,violin],
 'supply-marching-orders':[.392,.19,orders],
 'g-arc':[.359,.49,arc],
 'pass-tunnels-barracks':[0.49,.35,key],
 'g-sapphire':[.377,-.43,smoke],
 'supply-ratchet-handle':[.432,-.68,ratchet],
 'g-chatter':[.361,-.18,chatter],
 'supply-observation-lens':[.401,.27,lens],
 'g-ochre':[.379,.62,smoke],
 'supply-pressure-gauge':[.392,-.38,k=>dial(k,false)],
 'supply-parachute-silk':[.463,.25,silk],
 'g-ruby':[.381,-.18,smoke],
 'supply-injector-rail':[.452,-.31,injector],
 'supply-officer-compass':[0.356,-.16,k=>dial(k,true)],
 'supply-film-projector':[.523,.19,projector],
 'supply-cold-chain-bag':[.494,-.18,chain],
 'supply-smoked-pearl-brooch':[.303,.18,brooch],
 'pass-freight-engine-control':[0.383,.33,pass],
 'pass-freight-port-infirmary':[0.41,-.51,key]
};
