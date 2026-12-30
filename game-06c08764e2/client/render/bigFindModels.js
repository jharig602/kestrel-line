// The big finds (shared/items/bigFinds.js) and the two safes that come with a station. Same tools and coordinates as the supply miniatures. First versions: Graphics may redo any of them.
import {equipmentTools} from './equipment.js';
import {itemDef} from '../../shared/items/registry.js';
const iron=0x3a454d,black=0x161e24,silver=0xb9c4ca,steel=0x74828b,brass=0xc99a45,gold=0xe8b84e,ivory=0xefe2c4,copper=0xb8683a,green=0x5a6847,red=0xa8362f,wood=0x6b4229,dark=0x412718,glass=0x63b6c6;
const cache=new Map();

export function bigFindModel(id){
  const make=models[id]||gifts[id]||(id.startsWith('safe-')&&(k=>safe(k,id.startsWith('safe-arms'),Number(id.slice(-1)))));if(!make)return null;
  if(!cache.has(id)){const k=tools();make(k);cache.set(id,k.faces);}
  return cache.get(id);
}
function tools(){
  const kit=equipmentTools(),{box:raw,panel,tape,faces}=kit,sides=[-1,1];
  const box=(x,y,w,h,col,z=0,d=12,r=3)=>raw(x,y,z,w,h,d,col,r);
  const line=(x,y,u,v,w,col,z=10,d=5)=>tape(x,y,u,v,z,w,d,col);
  const poly=(pts,col,z=0,d=10,b=1)=>{const a=pts.reduce((v,[x,y],k)=>{const [u,t]=pts[(k+1)%pts.length];return v+x*t-u*y;},0);panel(a>0?pts:[...pts].reverse(),z,d,col,b);};
  const disc=(x,y,r,col,z=10,d=6,n=18)=>panel(Array.from({length:n},(_,k)=>[x+r*Math.cos(2*Math.PI*k/n),y+r*Math.sin(2*Math.PI*k/n)]),z,d,col,Math.min(1.4,r*.2),'satin');
  const ring=(n,x,y,r,f)=>{for(let k=0;k<n;k++){const t=k*Math.PI*2/n;f(x+r*Math.cos(t),y+r*Math.sin(t),k);}};
  const times=(n,f)=>{for(let k=0;k<n;k++)f(k);};
  return {faces,sides,box,line,poly,disc,ring,times};
}
function safe({box,disc,line,ring,sides,times},arms,level){
  const col=arms?0x44584f:0x4a5468,trim=level===5?gold:silver;
  box(0,0,58,84,black,0,46,4);box(0,0,52,78,col,22,8,3);box(0,0,40,64,arms?0x374940:0x3d4658,27,3,2);
  for(const s of sides)box(-27,s*26,5,13,trim,24,8,1);
  ring(4,12,4,11,(u,v)=>line(12,4,u,v,3.4,trim,33,4));disc(12,4,6,trim,32,7);disc(12,24,6,black,30,4);disc(12,24,4,ivory,33,2);
  times(level,k=>box(-14,24-k*8,12,4,trim,30,2,0));
  if(arms)line(-20,-24,8,-24,4,trim,30,3);else box(-7,-24,18,14,trim,30,3,4);
}
const models={
  'l-genhead':({box,disc,ring,times,sides})=>{
    box(0,-34,70,9,iron,0,46);disc(0,2,34,steel,-2,40,24);disc(0,2,27,copper,20,8,24);ring(10,0,2,20,(x,y)=>disc(x,y,4,dark,25,5,8));disc(0,2,11,silver,25,8);disc(0,2,5,black,31,6);
    for(const s of sides)box(s*25,-27,9,16,iron,0,40);box(0,37,28,13,green,0,28);times(3,k=>disc(-8+k*8,37,2.4,brass,15,4,8));
  },
  'l-outboard':({box,disc,line,poly,ring})=>{
    box(0,34,34,38,red,0,32,9);box(0,33,35,7,ivory,0,33);box(0,14,28,7,black,0,29);box(0,-8,13,42,silver,0,15);line(-6,20,-34,28,6,black,0,7);disc(-35,28,5,black,-3,10,10);
    poly([[-9,-25],[13,-25],[9,-45],[-3,-49],[-11,-37]],steel,0,12);ring(3,-16,-36,10,(x,y)=>line(-16,-36,x,y,8,brass,0,3));disc(-16,-36,4,iron,1,7,10);box(-13,6,12,26,iron,0,24);
  },
  'l-regulator':({box,disc,line,poly,ring,sides})=>{
    box(0,-4,38,82,wood,0,24,3);poly([[-23,35],[23,35],[12,47],[0,51],[-12,47]],dark,0,26);box(0,-46,44,8,dark,0,27);box(0,-15,24,46,black,12,3);
    disc(0,20,17,brass,11,5,24);disc(0,20,14.5,ivory,15,3,24);ring(12,0,20,11.5,(x,y)=>disc(x,y,1.1,black,18,2,6));line(0,20,6,27,2,black,19,2);line(0,20,-8,23,1.6,black,20,2);
    line(0,2,0,-25,1.8,brass,16,2);disc(0,-28,7,gold,15,4);for(const s of sides){line(s*7,2,s*7,-12,1,brass,16,1);box(s*7,-16,5,11,brass,15,4,1);}
  },
  'l-blade':({poly,box,times,line})=>{
    poly([[-9,-34],[9,-34],[13,-5],[9,28],[2,49],[-4,44],[-7,16],[-11,-8]],silver,0,7,2);poly([[-2,-32],[7,-32],[10,-5],[6,26],[1,42],[0,8]],steel,5,3,1);
    box(0,-41,23,8,iron,0,20);times(3,k=>box(0,-47-k*3.4,20-k*4,3,steel,0,20,0));line(-5,-26,6,-26,2,red,8,2);
  },
  'l-xray':({box,disc,line,sides,times})=>{
    box(0,-20,78,38,ivory,0,42,5);box(0,-20,80,5,iron,0,43);for(const s of sides)box(s*28,-9,9,12,brass,20,5);box(0,-16,30,16,black,21,3);box(-3,-16,20,11,glass,23,2);disc(24,-28,6,red,21,4);
    line(-24,0,-24,38,6,steel,0,7);line(-24,38,10,38,6,steel,0,7);box(14,33,24,20,iron,0,24,5);disc(14,22,9,black,0,12);times(3,k=>box(14,39-k*5,17,2,silver,13,2,0));
  },
  'l-sigrack':({box,disc,sides,times})=>{
    box(0,0,76,86,black,0,34,3);for(const s of sides)box(s*35,0,6,88,steel,14,8,1);
    times(5,k=>{const y=33-k*16.5;box(0,y,61,14,k%2?green:iron,17,5,1);disc(-20,y,4.6,k%2?glass:ivory,21,3);disc(-7,y,3,brass,21,4,10);times(4,j=>disc(5+j*6,y+2.5,1.5,j===k%4?red:silver,21,3,8));box(14,y-3.4,22,2,black,21,1,0);});
    for(const s of sides)box(s*35,47,9,9,silver,0,20);
  },
  'l-mortar':({disc,ring,box,line})=>{
    disc(0,0,43,green,0,9,8);ring(8,0,0,34,(x,y)=>line(0,0,x,y,5,iron,7,7));disc(0,0,16,steel,9,9);disc(0,0,8,black,15,6);ring(8,0,0,37,(x,y)=>disc(x,y,3,iron,6,4,8));box(0,-43,24,8,iron,2,8);box(0,43,24,8,iron,2,8);
  },
  'l-staghead':({poly,disc,line,sides,box})=>{
    poly([[-25,-12],[-21,-39],[0,-50],[21,-39],[25,-12],[0,-3]],dark,-9,8,2);poly([[-15,-37],[15,-37],[17,-11],[11,4],[-11,4],[-17,-11]],0x7d5433,0,22,4);
    poly([[-9,10],[9,10],[7,-14],[4,-25],[-4,-25],[-7,-14]],0x93673f,13,20,3);box(0,-23,9,6,black,27,10,2);for(const s of sides){disc(s*6,-1,2,black,30,5,8);poly([[s*8,5],[s*23,11],[s*12,-1]],0x7d5433,10,6,1);
      line(s*4,10,s*18,24,4,ivory,12,4);line(s*18,24,s*29,45,3.4,ivory,12,4);line(s*13,19,s*8,33,2.8,ivory,13,3);line(s*21,30,s*15,44,2.6,ivory,13,3);line(s*23,34,s*37,38,2.6,ivory,13,3);line(s*16,22,s*31,24,2.6,ivory,13,3);}
  },
  'l-bullion':({box,poly,sides,times})=>{
    box(0,-9,92,42,dark,-6,18,2);box(0,-9,84,34,black,4,4,1);for(const s of sides){box(s*49,-9,7,17,iron,0,12);}
    times(6,k=>{const x=-27+(k%3)*27,y=k<3?-17:0;poly([[x-12,y-7],[x+12,y-7],[x+9,y+7],[x-9,y+7]],k%2?gold:0xf0c763,6,12,2);box(x,y,10,3,brass,18,1,0);});
  },
  'l-altarpiece':({box,poly,disc,line,ring})=>{
    box(0,0,96,70,brass,-3,8,2);box(0,0,86,60,0x2b2530,2,4,1);box(0,-20,86,20,0x3e4a35,5,2,0);disc(0,9,15,gold,5,2,24);disc(0,9,7,0xe9c6a0,8,2,16);poly([[-13,-26],[13,-26],[8,3],[-8,3]],0x234c86,8,2,.5);
    for(const [x,c] of [[-29,red],[29,0x2f6b58]]){disc(x,4,5,0xe9c6a0,8,2,14);poly([[x-9,-26],[x+9,-26],[x+5,0],[x-5,0]],c,8,2,.5);ring(8,x,4,8,(u,v)=>disc(u,v,1,gold,7,2,6));}line(-41,-29,-20,28,1,0x1b171f,8,1);
  },
  'l-cipherengine':({box,disc,times})=>{
    box(0,-4,92,58,wood,-4,22,3);box(0,-4,84,50,black,7,6,2);times(5,k=>{disc(-28+k*14,15,6.4,silver,10,14,20);disc(-28+k*14,15,4,brass,23,3,12);box(-28+k*14,24,5,3,ivory,13,3,0);});
    times(3,r=>times(9-r,k=>disc(-28+r*3.5+k*7,-3-r*8,2.7,ivory,11,5,10)));box(35,10,9,18,red,11,5,1);box(0,30,66,6,brass,8,5,1);
  },
  'l-racingsled':({box,line,times,sides})=>{
    for(const s of sides){line(s*13,-46,s*13,36,3.4,silver,-9,4);line(s*13,36,s*8,49,3.4,silver,-6,4);times(4,k=>box(s*13,-34+k*21,3,3,iron,-4,10,0));}
    times(5,k=>box(-10+k*5,-4,4,72,k%2?wood:0x8a5a36,3,5,1));times(3,k=>box(0,-32+k*26,32,5,dark,0,5,1));box(0,-8,17,30,red,8,6,4);box(0,37,34,5,brass,2,6,2);
  },
  'l-crossingbell':({poly,disc,box,line})=>{
    poly([[-37,-31],[37,-31],[31,-22],[23,-6],[20,15],[13,27],[-13,27],[-20,15],[-23,-6],[-31,-22]],brass,0,48,8);box(0,-29,78,7,0xa87a30,0,53,3);box(0,-12,48,3,gold,21,6,0);box(0,16,38,3,gold,18,8,0);
    disc(0,-39,8,iron,0,14);line(0,-36,0,-28,4,iron,0,5);box(0,31,14,8,iron,0,14);box(0,40,48,9,dark,0,17);box(0,2,20,9,0x8d6526,22,4,1);
  },
  'l-meteorite':({poly,disc,line})=>{
    poly([[-36,-24],[-11,-37],[21,-33],[38,-11],[33,16],[12,34],[-17,31],[-38,9]],0x4a3a36,0,44,9);poly([[-23,-15],[-5,-25],[17,-20],[24,-4],[17,14],[-7,20],[-23,7]],0x5f4a42,17,15,6);
    for(const [x,y,r] of [[-10,3,6],[9,-10,5],[12,8,3.5],[-13,-14,3.5],[2,14,3]]){disc(x,y,r,0x2c2322,30,3,12);disc(x,y,r*.5,0xd0713a,32,2,8);}line(-27,18,-9,29,3,silver,17,3);line(20,-25,31,-7,2.6,silver,17,3);
  },
};
// The second shelf of keepsakes: a wrapped present each, in its own colours, until Graphics has made the real ones.
const wraps={'st-tape':[gold,black],'st-teapot':[red,ivory],'st-squeezebox':[0x7b2f45,gold],'st-puck':[black,silver],'st-snowshoe':[silver,0x2f5f8a],'st-marionette':[0x8a4f7d,gold],'st-chess':[ivory,black],
  'st-goggles':[0xd06a2c,black],'st-rooster':[brass,red],'st-chilli':[0xb3261e,0x3f7a3a],'st-trout':[0x3d7f8c,silver],'st-gnome':[0x3f7a3a,red],'st-comet':[0x26345c,ivory],'st-gloves':[red,gold],
  'st-owl':[0x5b4a78,brass],'st-mirrorball':[0x8fb4c9,0x8a4f7d],'st-parrot':[0x2f8f5b,gold],'st-theremin':[wood,glass]};
const gifts=Object.fromEntries(Object.entries(wraps).map(([id,[paper,ribbon]])=>[id,({box,disc,line,sides})=>{
  const {w,h}=itemDef(id),W=w*30,H=h*30;
  box(0,0,W,H,paper,0,26,3);box(0,0,7,H+1,ribbon,1,27,0);box(0,0,W+1,7,ribbon,1,27,0);
  for(const s of sides){line(0,0,s*11,8,5,ribbon,15,4);line(s*11,8,s*12,-1,4,ribbon,15,4);line(s*12,-1,0,0,4,ribbon,15,4);}disc(0,0,4,ribbon,17,5,10);
}]));
export const bigFindIds=Object.keys(models);
