// Small provisions and recovered equipment. The centred, turned forms stay
// within one cached static floor mesh per item. No glass or light pass.
import {surveyTools} from './surveyPickups.js';
import {centrePickup,turn} from './reservePickups.js';
export const marketSpans={
 'l-triode':.302,'l-lemon':.344,'l-studio':.421,'l-sardines':.312,
 'l-apples':.353,'l-resistor':.317,'l-redlamp':.393
};
const ink=0x181e24,slate=0x40454c,iron=0x6c727a,steel=0xb9bcc1,ice=0xd9e5e1;
const copper=0xcf6527,bronze=0xa97132,gold=0xe9ae43,cream=0xffedc2;
const paper=0xd0b880,red=0xba251e,wine=0x761a18;
const blue=0x2b455c,green=0x37713e,yellow=0xffcf1b,sides=[-1,1];

function triode(k){
 turn(k,[[-32,17,ink],[-31,21,bronze],[-28,22,gold],[-24,22,bronze],[-21,20,ink],
  [-18,20,bronze],[19,20,0x60422e,'glass'],[26,19,bronze],[32,15,gold],[35,8,bronze],
  [36,4,copper],[42,3,gold],[45,1,bronze]],16);
 for(let i=-2;i<=2;i++){
  const x=i*7;
  k.box(x,-37,0,3,17,3,gold,.8);
  const z=Math.sqrt(400-x*x);
  k.box(x,0,z,3,35,1.9,i%2?steel:gold,.61);
  k.box(x,12,z+1.2,4,3,1.4,ink);
 }
 for(const s of sides)k.box(s*18,3,9,2,32,1.6,cream);
 // Old forecast clipping wrapped around the lower skirt.
 k.box(0,-13,20,31,11,4,cream,1);
 for(const x of [-10,-5,3,7])k.box(x,-13,22.2,2,5,.9,blue);
}

function lemonade(k){
 turn(k,[[-51,17,bronze],[-50,20,cream],[-45,21,0xf2b628],
  [-29,21,0xffd634,'glass'],[-27,21.5,gold],[9,21.5,green,'polymer'],[11,21,cream],
  [22,21,0xffca33],[30,17,0xf3d560],[39,9,0xf0db95],[46,9,ice,'glass'],
  [46,11,bronze],[50,11,gold],[52,9,bronze]],20);
 for(const x of [-8,-4,0,4,8])k.box(x,48,Math.sqrt(121-x*x),1,4,1,cream);
 k.box(0,-9,20,24,28,5,green,3);
 k.disk(-1,-10,23,11,1.3,cream);
 k.disk(-1,-10,24,9.5,1.7,yellow);
 for(let j=0;j<6;j++){
  const a=j*Math.PI/3;
  k.dash(-1,-10,8*Math.cos(a)-1,8*Math.sin(a)-10,25,.7,cream);
 }
 k.panel([[0,-1],[4,4],[11,4],[7,0]],24.2,1,0x92cf45);
 for(const [x,y] of [[-11,12],[-9,20],[-6,15]])k.disk(x,y,Math.sqrt(441-x*x),1.6,2,cream,7);
}

function microphone(k){
 turn(k,[[-47,22,iron],[-46,25,steel],[-42,25,ink],[-39,21,iron],[-34,8,steel],
  [-24,8,ink],[-21,13,bronze],[-16,15,iron],[-13,19,ink],[6,19,iron],
  [8,21,steel],[11,21,ink],[29,21,iron],[36,19,iron],[42,14,steel],
  [46,7,steel],[47,2,ice]],16);
 for(const s of sides){
  k.tape(0,-29,29*s,-8,2,5,5,steel);
  k.tape(29*s,-9,28*s,6,2,5,5,bronze);
  k.box(24*s,4,1,12,6,7,steel,1);
  k.disk(28*s,4,7,5,5,gold,10);
 }
 // Individual perforations over the curved grille.
 for(let j=0;j<4;j++)for(let i=-3;i<=3;i++){
  const x=5*i+(j%2)*1.4;
  k.box(x,14+4.6*j,Math.sqrt(441-x*x),2,2,1.4,slate);
 }
 for(let i=0;i<3;i++)k.box(0,-9+i*5,19,21,2,1,slate);
 k.box(8,24,19.7,5,3,.7,ink);
}

function sardines({box,panel,stud,loop,tape}){
 box(0,0,0,69,94,22,blue,11);
 box(0,0,11,71,96,6,gold,11);
 box(0,0,14,65,90,4,bronze,8);
 // Three fish in the opened end. Roll the lid back onto its key.
 for(let j=-1;j<=1;j++){
  const x=j*19,s=j===0?-1:1,y=-9;
  panel([[x-4,y-30],[x+5,y-30],[x+9,y-16],[x+8,y+12],[x+3,y+28],
    [x-4,y+28],[x-8,y+9],[x-8,y-19]],17,6,j?steel:0x96afa4,2,'satin');
  tape(x-3,y-15,x+3,y+18,20.4,2,1,iron);
  stud(x,y-21*s,20,2.4,ink);
  for(const t of sides)tape(x,y+21*s,x+6*t,y+31*s,19.8,5,3,iron);
 }
 box(0,35,16,61,19,7,bronze,3);
 box(0,26,23,65,17,14,gold,6);
 box(0,26,30,55,3,1,cream);
 loop(0,39,9,3,26,5,steel);
 for(const s of sides)for(let i=-2;i<=2;i++)box(33*s,14*i,0,4,5,16,steel);
}

function apples({box,loop,tape,panel}){
 panel([[-39,-47],[39,-47],[31,12],[-31,12]],0,26,0xb9854f,5,'cloth');
 box(0,12,0,74,45,26,bronze,4);
 for(const [x,y,z] of [[18,28,14],[-16,24,19],[3,15,23],[23,-27,17],[-16,-24,17]]){
  loop(x,y,16,10,z,6,wine);
  loop(x,y,14.5,10,z+3,3,0xffbf60);
 }
 box(0,-4,18,78,12,13,paper,4);
 for(const s of sides)tape(s*31,0,s*37,23,16,7,7,0xcd9a63);
}

function wire(k){
 turn(k,[[-37,28,ink],[-36,31,steel],[-31,31,iron],[-30,24,ink],[-27,25,bronze],
  [29,25,copper],[30,30,ink],[31,32,steel],[36,32,iron],[37,29,steel],
  [37,13,steel],[35,10,ink],[30,10,slate]],20);
 for(let j=0;j<12;j++){
  const y=-25+j*4.6;
  for(let i=-4;i<4;i++){
   const p=(t,h)=>[25.6*Math.sin(t),y+h,25.6*Math.cos(t)];
   const a=i*.34,b=a+.34;
   k.face([p(a,0),p(b,0),p(b,2),p(a,2)],j%3?0x9f4017:gold);
  }
 }
 k.tape(-19,21,15,-12,26.3,2.5,2,0xff9f42);
 k.tape(15,-12,31,-19,26,2.5,2,copper);
 k.tape(31,-19,39,-13,26,2,2,gold);
}

function lantern({box,tape,disk,loop,stud}){
 box(0,-7,0,64,69,38,slate,7);
 box(0,-7,14,63,66,17,red,6);
 box(0,-41,0,71,9,41,ink,4);
 box(0,27,0,70,8,41,bronze,3);
 box(0,34,0,40,7,24,iron,2);
 for(const s of sides){
  tape(24*s,30,19*s,52,0,4,5,iron);
  stud(26*s,21,23,3.6,steel);
  box(32*s,-8,7,7,34,20,steel,2);
 }
 box(0,52,0,41,4,5,steel,1);
 box(0,40,0,26,6,16,ink,2);
 disk(0,-9,23,29,7,ink,16);
 loop(0,-9,28,5,27,6,gold,16);
 disk(0,-9,29,23,8,0x940c14,16);
 disk(0,-9,33,19,6,0xeb251b,14);
 disk(0,-9,36,10,3,0xff5132);
 tape(-14,3,-8,7,35.8,2,1.5,cream);
}

const marketModels={
 'l-triode':[triode,.16],'l-lemon':[lemonade,-.27],'l-studio':[microphone,.19,-.047],
 'l-sardines':[sardines,.44],'l-apples':[apples,-.12],
 'l-resistor':[wire,-.84],'l-redlamp':[lantern,-.17]
};
export function marketPickup(id){
 if(!Object.hasOwn(marketModels,id))return null;
 const k=surveyTools(),[illustratePickup,angle,tilt]=marketModels[id];
 illustratePickup(k);
 return centrePickup(k,angle,tilt);
}
