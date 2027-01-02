import {relayModels} from './relayPickups.js';
import {retailPickup} from './retailPickups.js';
// Supply miniatures. Face coordinates match the armory and the worker skin.
import {equipmentTools} from './equipment.js';
import {lineById} from '../../shared/items/lineSupply.js';
import {fittingModel} from './fittingModels.js';
import {paintIndex} from './supplyPaint.js';
import {bigFindModel} from './bigFindModels.js';
const iron=0x303b42,black=0x132027,silver=0xbfcace,gold=0xe2ad58,ivory=0xf2e3c2,glass=0x52b8c4,red=0xbd4339;
const palette=[[0xbf784b,0x257271],[0x566e83,0xe5ad45],[0x294f74,ivory],[0x6b7951,0xedeac9],
 [0x863845,silver],[0xb55437,iron],[0x8cc7dd,0x263e5e],[0xe88736,0x303532],[0x34495c,0xc6b998],[0x8a3d33,0xe3d6b4],[0x563545,0xd9b475]];
export function supplyPaint(id){return palette[paintIndex[id]?.[0]??0];}
const cache=new Map();
export function supplyView(d){
 if(d.id==='l-staghead')return [.13,.14];
 if(d.id==='l-mortar')return [-.28,.45];
 if(d.type==='mod')return [.54,.30];
 if(d.type==='drone')return [.45,.6];
 if(d.type==='key')return [-.23,.20];
 return [d.w>d.h?.20:.32,.24];
}
export function supplyModel(id){
 if(id==='g-bottle') {
   if(!cache.has(id)) {
     const {box,tape,faces}=equipmentTools();
     const body=0x354d3a;
     box(0,-9,0,33,57,31,body,7);
     box(0,18,0,25,13,23,body,5);
     box(0,31,0,11,20,11,body,3);
     box(0,41,0,15,6,15,iron,2);
     box(0,-10,0,34,21,32,0xc1a070,7);
     box(0,-15,0,35,5,33,0xbd4c27,6);
     for(const side of [-1,1]){
       tape(-6,-11,0,-2,18*side,2.5,2,red);
       tape(0,-2,6,-11,18*side,2.5,2,red);
       tape(-6,-11,6,-11,18*side,2.5,2,red);
     }
     tape(-3,41,11,47,0,6,5,ivory);tape(11,47,23,33,0,5,5,ivory);
     cache.set(id,faces);
   }
   return cache.get(id);
 }
 const d=lineById[id];if(!d)return bigFindModel(id);
 if(!cache.has(id)){
   const [c,a]=supplyPaint(id);
   const faces=d.type==='mod'?fittingModel(d,c,a):retailPickup(relayModels,id)||miniature(d,c,a);
   if(!faces.length)throw Error('No model for '+id);
   cache.set(id,faces);
 }
 return cache.get(id);
}
function miniature(d,c,a){
 const kit=equipmentTools(),{box,panel,tape,faces}=kit;
 const [district,i]=paintIndex[d.id];
 const sides=[-1,1];
 const boxy=(x,y,w,h,col,z=0,depth=12,r=3)=>box(x,y,z,w,h,depth,col,r);
 const line=(x,y,u,v,w,col,z=10,depth=5)=>tape(x,y,u,v,z,w,depth,col);
 const poly=(pts,col,z=0,depth=10,bevel=1)=>{
   const area=pts.reduce((v,[x,y],k)=>{const [u,t]=pts[(k+1)%pts.length];return v+x*t-u*y;},0);
   panel(area>0?pts:[...pts].reverse(),z,depth,col,bevel);
 };
 const circle=(x,y,r,col,z=10,depth=6,n=14)=>panel(Array.from({length:n},(_,k)=>{
   const t=2*Math.PI*k/n;return [x+r*Math.cos(t),y+r*Math.sin(t)];
 }),z,depth,col,Math.min(1.4,r*.26,depth*.3),'satin');
 const around=(n,x,y,r,fn)=>{for(let k=0;k<n;k++){const t=k*Math.PI*2/n;fn(x+r*Math.cos(t),y+r*Math.sin(t),k);}};
 const repeat=(n,fn)=>{for(let k=0;k<n;k++)fn(k);};
 const rib=(x,y,n,pitch,h,col,z=10)=>repeat(n,k=>boxy(x+k*pitch,y,2.6,h,col,z,3,0));
 const vent=(x,y,n,w,col=black,z=12)=>repeat(n,k=>boxy(x,y-k*5,w,2.4,col,z,3,0));
 const rim=(x,y,r,col,z=10)=>{circle(x,y,r,col,z);circle(x,y,r*.69,black,z+4,3);};
 const lens=(x,y,r,z=12)=>{rim(x,y,r,iron,z);circle(x,y,r*.56,glass,z+6,3);circle(x-2,y+2,r*.39,0x214356,z+8,2);circle(x-r*.2,y+r*.26,r*.12,ivory,z+10,2,8);};
 const gear=(x,y,r,col=gold,z=10)=>{around(12,x,y,r,(u,v)=>line(x,y,u,v,r*.24,col,z,7));rim(x,y,r*.84,col,z+2);circle(x,y,r*.39,silver,z+6);circle(x,y,r*.21,black,z+10);};
 const dial=(x,y,r,z=12)=>{circle(x,y,r,iron,z);circle(x,y,r*.84,ivory,z+4);around(12,x,y,r*.68,(u,v)=>circle(u,v,r*.06,black,z+8,2,6));line(x,y,x+r*.47,y+r*.4,2.5,red,z+9);line(x,y,x-r*.35,y+r*.22,3,black,z+9);circle(x,y,r*.12,gold,z+11);};
 const grip=(x,y,w,h,col)=>{boxy(x,y,w,h,col,0,16,5);vent(x,y+h*.28,Math.max(2,Math.floor(h/8)),w*.78,iron,10);};
 const screen=(x,y,w,h,z=11)=>{boxy(x,y,w,h,black,z,5);boxy(x,y,w-5,h-5,0x306478,z+3,3);line(x-w*.27,y-h*.25,x+w*.05,y+h*.26,3,glass,z+5);};
 const handle=(x,y,w,h,col,z=0)=>{for(const s of sides)boxy(x+s*w/2,y+h/2,6,h+4,col,z,8);boxy(x,y+h,w+4,6,col,z,8);};
 const bottle=(x,y,w,h,col,lid=a,z=0)=>{boxy(x,y,w,h,col,z,w*.75,w*.26);boxy(x,y+h*.55,w*.52,h*.22,lid,z,w*.51,2);boxy(x,y,w*.91,h*.32,ivory,z+w*.37,3);boxy(x,y,w*.72,h*.09,c,z+w*.37+2,2,0);};
 const label=(x,y,w,h,z=12)=>{boxy(x,y,w,h,ivory,z,3);vent(x,y+h*.2,2,w*.7,iron,z+2);};
 const page=(x,y,w,h,col,z=0)=>{boxy(x,y,w,h,col,z,7);boxy(x-w*.39,y,5,h,iron,z+5,4);label(x+w*.06,y+h*.13,w*.59,h*.38,z+6);};
 const cross=(x,y,u,col,z)=>{boxy(x,y,u*.33,u,col,z,3,0);boxy(x,y,u,u*.33,col,z,3,0);};
 const clamp=(x,y,r,col)=>{rim(x,y,r,col);line(x+r*.7,y-r*.7,x+35,y-35,8,col);};
 const gem=(x,y,r,col,z=8)=>{circle(x,y,r,gold,z,8,8);around(8,x,y,r*.87,(u,v,k)=>{
   const t=(k+1)*Math.PI/4;kit.face([[u,v,z+5],[x+r*.87*Math.cos(t),y+r*.87*Math.sin(t),z+5],[x-4,y+3,z+r*.8]],k===2?ivory:col,'glass');
 });};
 const speaker=(x,y,r)=>{rim(x,y,r,silver);around(8,x,y,r*.45,(u,v)=>circle(u,v,2,iron,16,3,6));};
 const bird=()=>{for(const s of sides){poly([[0,0],[s*39,31],[s*28,0],[s*5,-13]],ivory,5);for(let k=0;k<3;k++)line(s*(8+k*6),-5,s*(17+k*7),15,3,silver,11);}
   poly([[-6,11],[6,17],[10,-5],[0,-26],[-9,-5]],a,11);circle(0,15,8,ivory,15);line(2,14,16,11,4,gold,19);};
 const optics=(col)=>{for(const s of sides){const x=s*18;boxy(x,0,29,48,col,0,21,8);boxy(x,26,18,14,iron);lens(x,-9,14,13);}boxy(0,6,21,12,iron);circle(0,6,6,silver);};
 const shears=(col)=>{for(const s of sides){rim(s*14,-24,12,col);line(s*9,-17,-s*19,34,5,silver,8+s*3); }circle(0,-1,5,gold,15);};
 const chip=(x,y,w,h,z=10)=>{boxy(x,y,w,h,black,z,6);for(const s of sides)rib(x-w*.4,y+s*h/2,5,w*.2,5,gold,z+1);};
 const radio=()=>{boxy(0,-6,45,59,c,0,23,7);boxy(-14,32,5,41,iron);screen(0,6,35,22,13);vent(0,-13,4,24,black,14);circle(16,20,5,a,14);};
 // Die-stamped decimal plates. Short bars stay legible on the larger inspection view.
 function number(value,x,y,z){
  const bars=[[-2,4,2,4],[2,4,2,0],[2,0,2,-4],[-2,-4,2,-4],[-2,0,-2,-4],[-2,4,-2,0],[-2,0,2,0]];
  for(const [j,n] of String(value).padStart(2,'0').split('').entries()){
   const X=x+(j-.5)*7;
   for(const k of ['012345','12','01643','01623','5612','05623','056432','012','0123456','012356'][n]){
     const [u,v,w,h]=bars[k];line(X+u,y+v,X+w,y+h,1.25,black,z,1);
   }
  }
 }
 if(d.type==='key'){
   if(d.id==='pass-checkpoint-courtyard-apartments'){
     // Fluted brass apartment key and a clipped porcelain number tag.
     const bronze=0xaa6930,teal=0x1a645e;
     boxy(13,7,60,12,gold,0,6,1.4);
     boxy(11,9,60,2.4,bronze,3.1,1,0);
     boxy(11,5,58,1.3,ivory,3.1,1,0);
     for(const [j,h] of [6,11,7,4,9].entries())
       boxy(39-j*6,2-h*.5,5,h+1,gold,0,6,.65);
     boxy(-13,7,6,19,bronze,0,7,1);
     circle(-26,7,17,bronze,0,7,10);
     circle(-26,7,14,gold,3,4,10);
     circle(-27,7,10,teal,5,2,10);
     for(const x of [-31,-27,-23])boxy(x,7,1.6,9,ivory,6.5,1,0);
     circle(-38,2,4,iron,4,3);
     poly([[-16,-4],[6,-4],[11,-11],[11,-25],[6,-31],[-16,-31],[-21,-25],[-21,-11]],bronze,0,5);
     boxy(-5,-17,28,23,teal,3,3,2);
     boxy(-4,-17,18,18,ivory,5,2,2);
     boxy(-4,-17,3.2,12,iron,6,2,0);
     boxy(-6,-12,5,2,iron,6,2,0);
     boxy(-4,-23,9,2,iron,6,2,0);
     circle(-16,-11,2.6,gold,5,3,8);
     line(-38,2,-32,-11,2.7,silver,7,2);
     line(-32,-11,-16,-11,2.7,silver,7,2);
   }else if(d.id.startsWith('pass-tram-')){
     // Five different bits, each tagged with its old enamel drawer plate.
     const brass=0xb98139, plate=[0x31534b,0x8a3d33,0x354867,0x694c36,0x966223][i];
     boxy(10,7,64,10,brass,0,6,1);
     boxy(14,9,54,2,gold,3,1,0);
     for(let k=0;k<5;k++){
       const h=6+(i*5+k*3)%8;
       boxy(39-k*5,3-h/2,4,h+2,gold,0,6,1);
     }
     circle(-25,7,17,brass,0,8,8+i*2);
     circle(-25,7,12,plate,4,4,8+i*2);
     circle(-25,7,6,gold,7,4);
     line(-38,3,-26,-18,2,gold,6,3);
     boxy(-14,-21,35,19,brass,6,4,3);
     boxy(-14,-21,31,15,plate,9,3,2);
     boxy(-11,-21,21,12,ivory,11,2,1);
     number([4,9,17,6,11][i],-11,-21,13);
     circle(-26,-21,2,gold,12,2);
   }else if(i<3){
     const x=-25+i*3;
     boxy(7,2,64,11,silver,0,6,1);boxy(10,3,55,2,ivory,4,1,0);
     for(let j=0;j<5;j++){const h=6+((district+2)*(j+1)+i*3)%10;boxy(35-j*6,-h/2,4,h+6,silver,0,6,1);}
     circle(x,2,18,c,0,9,6+i*2);circle(x,2,13,a,6,4,6+i*2);
     rim(x-6,2,4,iron,9);line(x-7,2,x-11,-16,3,gold,13);
     boxy(x-6,-23,22,21,a,15,6,4);number(5*district+i+1,x-6,-23,20);
   }else{
     boxy(0,0,83,53,c,0,5,4);boxy(0,14,80,9,black,4,2);
     line(7,-24,34,24,i===3?9:15,a,6);boxy(-23,-4,20,14,gold,6,4);
     rib(-28,-4,2,10,14,iron,9);boxy(-23,-4,20,1,iron,9,2);
     boxy(-15,-18,34,4,ivory,5,2);boxy(30,-14,17,13,a,9,3);number(5*district+i+1,30,-14,12);
     for(let k=0;k<=district;k++)boxy(-34+6*k,14,3,6,a,6,2,0);
   }
 }else if(d.type==='loot'){
   switch(d.id.slice(d.id.indexOf('-')+1)){
    case 'graphics-board':
      boxy(0,0,82,49,a,0,7);boxy(-42,1,6,63,silver);boxy(8,-26,42,6,gold);
      for(const x of [-17,17]){rim(x,1,17,black);around(7,x,1,12,(u,v)=>line(x,1,u,v,6,iron,16));circle(x,1,5,c,20);}break;
    case 'socket-processor':
      boxy(0,0,56,57,a);boxy(0,0,40,41,silver,9,8,5);for(const s of sides)rib(-22,s*29,10,5,6,gold);vent(0,5,3,22,c,14);break;
    case 'archive-drive':boxy(0,0,79,45,iron);circle(-14,0,19,silver);rim(-14,0,7,c,16);line(-16,7,20,-11,5,ivory,20);chip(26,6,15,20);break;
    case 'mesh-router':boxy(0,-10,83,27,c,0,24);for(const s of sides)line(s*31,-4,s*39,34,5,iron,0);rib(-30,-9,6,8,6,glass,14);break;
    case 'pocket-camera':boxy(0,0,64,40,c,0,23);lens(7,0,22,16);boxy(-19,22,15,8,iron);boxy(-21,11,10,7,ivory,13);break;
    case 'survey-tablet':boxy(0,0,77,50,c);screen(0,2,63,39);circle(34,1,3,a);break;
    case 'memory-pair':for(const s of sides){boxy(4*s,14*s,78,22,a);repeat(5,k=>chip(-24+12*k+4*s,14*s,9,11));boxy(4*s,14*s-10,70,3,gold,9,2);}break;
    case 'panel-display':boxy(0,0,85,53,iron);screen(0,0,76,46);boxy(0,-32,10,17,silver);boxy(0,-41,46,5,c);break;
    case 'copper-heat-sink':boxy(0,0,65,53,0x9c5935);rib(-28,1,12,5,63,0xd88a51,12);for(const y of [-18,18])boxy(0,y,70,5,silver,15);break;
    case 'tape-transport':boxy(0,0,78,52,c);for(const s of sides)rim(s*19,4,15,silver);boxy(0,-16,44,7,a,9);break;
    case 'relay-crystal':gem(0,5,27,glass);boxy(0,-22,51,11,c);rib(-12,-30,4,8,18,gold);break;
    case 'battery-bank':boxy(0,0,41,69,c,0,24,8);rib(-12,22,4,8,5,a,14);boxy(0,35,16,7,iron);break;
    case 'microphone-capsule':grip(0,-12,21,43,iron);circle(0,16,19,silver,0,23);vent(0,26,5,24,iron,13);break;
    case 'portable-printer':boxy(0,-6,82,42,c,0,34,9);boxy(0,20,62,31,ivory);vent(0,30,3,41,iron);boxy(0,-12,61,7,black,19);label(0,-20,49,17,23);break;
    case 'radio-scanner':radio();break;
    case 'control-joystick':boxy(0,-24,63,20,c,0,29);line(0,-15,-9,22,11,iron);circle(-9,21,15,a,10,16);circle(20,-20,6,red,16);break;
    case 'glass-diode':boxy(0,2,49,26,glass,0,18,10);boxy(-12,2,8,27,ivory,11);for(const s of sides)line(s*23,2,s*42,2,4,silver,0);break;
    case 'fiber-coupler':boxy(0,0,47,22,c);for(const s of sides){boxy(s*25,0,14,32,a);boxy(s*37,0,12,15,gold);}break;
    case 'stepper-driver':boxy(0,0,53,61,a);chip(-6,6,27,35);rib(11,0,4,4,58,silver);boxy(-6,-21,29,9,c,9);break;
    case 'film-projector':boxy(0,-8,62,48,c,0,29);for(const x of [-18,15])gear(x,26,17,silver);boxy(36,-2,26,20,iron);boxy(50,-2,7,26,a);vent(-11,-6,4,29,black,16);break;

    case 'juniper-toothpaste':poly([[-11,-29],[11,-29],[18,34],[-18,34]],ivory);boxy(0,-33,19,14,a);line(-11,-4,11,11,14,c);rib(-13,31,7,4,6,silver);break;
    case 'hotel-shampoo':bottle(0,0,34,61,c);boxy(7,42,24,5,iron);break;
    case 'laundry-powder':boxy(0,0,50,63,c,0,24);boxy(0,33,44,7,a);around(5,0,3,11,(x,y)=>circle(x,y,7,ivory,16));circle(0,3,7,glass,19);break;
    case 'enamel-pan':line(9,-1,57,8,12,a,0);circle(-14,0,31,c,2,16);circle(-14,0,27,ivory,11,3);break;
    case 'milk-glass-bulb':circle(0,11,24,ivory,0,28);boxy(0,-11,28,24,ivory);boxy(0,-29,21,20,iron);vent(0,-21,4,26,gold);break;
    case 'cedar-brush':boxy(0,3,76,22,0xab693c,0,21,6);rib(-32,-14,14,5,18,ivory,0);boxy(0,12,57,12,a);break;
    case 'baking-scale':boxy(0,-12,57,43,c,0,27);dial(0,-11,20,16);boxy(0,18,74,14,silver,0,30,5);break;
    case 'darning-kit':boxy(0,-6,72,46,c);for(const s of [-1,0,1]){boxy(s*21,-6,14,31,[ivory,red,a][s+1],10);for(const y of [-23,10])boxy(s*21,y,19,5,gold,10);}break;
    case 'shoe-wax':circle(0,0,32,c,0,20);circle(0,0,26,gold,11);circle(0,0,22,a,15);label(0,0,32,13,19);break;
    case 'pocket-mirror':circle(0,2,33,c);circle(0,2,27,silver,15);line(-14,-11,10,16,6,ivory,20);circle(0,-33,6,gold);break;
    case 'stoneware-mug':rim(24,1,17,a,0);boxy(-5,0,47,56,c,3,31,9);boxy(-5,26,49,6,ivory,7,33);break;
    case 'hand-crank-whisk':grip(0,24,18,34,c);for(const s of sides){line(0,9,15*s,-20,4,silver);line(15*s,-20,0,-39,4,silver);}line(0,9,0,-39,3,a);break;
    case 'scented-oil':bottle(0,-8,42,37,a,gold);boxy(0,23,11,24,iron);circle(0,35,8,c);break;
    case 'braided-mat':for(let k=0;k<6;k++)boxy(0,0,82-10*k,58-9*k,k%2?c:a,k*4,5,8);break;
    case 'check-tea-towel':boxy(0,0,51,64,ivory);for(let k=-2;k<=2;k++){boxy(k*10,0,4,63,c,8,2);boxy(0,k*12,50,4,a,9,2);}break;
    case 'clothes-pegs':for(const s of sides){line(11*s,31,20*s,-31,13,0xc18d59,3);circle(s*15,0,7,silver);}break;
    case 'thread-shears':shears(a);break;
    case 'kitchen-timer':dial(0,0,29);boxy(0,30,18,10,c);for(const s of sides)boxy(15*s,-28,10,9,a);break;
    case 'stove-kettle':handle(0,13,39,23,iron);line(-19,-11,-46,20,17,c,0);boxy(4,-5,59,50,c,0,35,17);boxy(4,21,39,8,a);circle(4,27,5,black);break;
    case 'porcelain-vase':poly([[-13,-32],[13,-32],[27,-6],[14,13],[-14,13],[-27,-6]],ivory,0,26,5);boxy(0,22,23,22,ivory);boxy(0,34,31,6,gold);gem(0,-8,11,c,14);break;

    case 'thrust-bearing':rim(0,0,34,silver);around(12,0,0,26,(x,y)=>circle(x,y,5,iron,16));rim(0,0,20,c,16);break;
    case 'welding-hood':poly([[-27,24],[-15,36],[22,31],[29,0],[16,-35],[-19,-29]],iron,0,29,4);boxy(0,11,46,26,c,16);screen(0,11,38,20,21);vent(0,-10,3,24,black,17);break;
    case 'hydraulic-pump':boxy(0,-13,59,32,c,0,30);boxy(-16,9,19,28,silver);line(-17,20,39,34,7,iron);dial(15,6,17,16);boxy(-32,-13,16,16,gold);break;
    case 'air-compressor':boxy(0,-9,80,34,c,0,29,14);for(const s of sides)rim(s*22,-27,9,iron);boxy(-7,18,35,23,silver);vent(-7,25,4,31);dial(22,17,12);break;
    case 'brass-gear-set':gear(-13,-8,25);gear(20,16,17);gear(-20,26,12);break;
    case 'locking-clamp':for(const s of sides){line(8*s,0,s*15,-35,9,c);line(s*8,0,-s*18,23,7,silver);line(-s*18,23,-s*4,29,8,iron);}circle(0,6,7,gold,14);break;
    case 'cold-chisel':grip(0,-14,18,43,c);poly([[-6,7],[6,7],[12,37],[-12,37]],silver);boxy(0,33,25,6,ivory);boxy(0,5,31,7,a);break;
    case 'bench-vise':boxy(-3,-22,62,12,iron);boxy(-5,-5,65,20,c);for(const s of sides){boxy(s*21,9,17,29,c);boxy(s*19,24,24,6,silver);}boxy(34,-5,29,9,silver);line(43,-23,43,16,5,silver);break;
    case 'ratchet-handle':line(-8,24,9,-33,11,silver,0);line(2,-8,9,-35,16,c);rim(-8,24,15,silver);boxy(-8,24,10,10,iron,16);break;
    case 'spirit-level':boxy(0,0,92,23,c);for(const x of [-31,0,31]){circle(x,0,10,iron);boxy(x,0,x?7:16,x?16:7,0xbed663,15);circle(x,0,2,ivory,20);}break;
    case 'pipe-cutter':rim(0,12,23,c);gear(0,21,10,silver,16);boxy(0,-14,11,36,silver);boxy(0,-31,34,10,iron);break;
    case 'spindle-chuck':circle(0,0,33,iron,0,33);around(3,0,0,23,(x,y)=>line(x,y,x*.32,y*.32,14,silver,21,12));rim(0,0,9,gold,20);break;
    case 'calibration-block':boxy(0,0,78,41,silver,0,24);rib(-34,15,15,5,7,iron,14);repeat(4,k=>rim(-28+17*k,-3,4+2*k,c,15));break;
    case 'chain-hoist':gear(-5,13,22,c);repeat(5,k=>rim(16,12-k*10,7,silver,9+k%2*4));line(-10,0,-10,-31,5,iron);line(-10,-31,4,-22,6,gold);break;
    case 'sealant-tube':bottle(0,-10,28,52,c,iron);poly([[-6,21],[6,21],[2,42],[-2,42]],ivory);break;
    case 'rivet-box':boxy(0,-7,66,43,c,0,27);repeat(6,k=>{const x=k*10-25;boxy(x,15+k%2*5,6,26,silver);circle(x,26+k%2*5,5,iron);});label(0,-7,37,17,16);break;
    case 'hacksaw-frame':handle(0,-14,78,35,c);boxy(0,-14,84,4,silver);line(-39,5,-50,-24,15,iron);repeat(15,k=>boxy(-35+k*5,-17,2,3,silver));break;
    case 'gate-hinge':for(const s of sides){boxy(s*19,0,30,58,c);for(const y of [-18,0,18])rim(20*s,y,5,iron);}repeat(3,k=>boxy(0,21*k-21,14,20,silver,7));break;
    case 'folding-rule':for(let k=0;k<3;k++){line(-36,-20+14*k,36,-20+14*k,11,ivory,k*4);rib(-29,-18+14*k,12,5,4,iron,5+k*4);}line(-35,8,25,35,11,c,15);circle(-35,8,4,gold,20);break;
    case 'grinding-wheel':rim(0,0,34,iron);rim(0,0,24,c,15);rim(0,0,12,silver,20);around(8,0,0,28,(x,y)=>line(x,y,x*.85-y*.38,y*.85+x*.38,3,silver,15));break;
    case 'banked-blood':handle(0,24,14,13,silver);boxy(0,-2,47,57,ivory,0,22,9);boxy(0,-6,42,42,0x872a35,12,4,6);boxy(-8,-34,7,14,iron);label(4,5,24,15,16);cross(-8,-12,13,ivory,16);break;
    case 'suture-scissors':shears(silver);line(-19,34,-13,37,4,silver);break;
    case 'oxygen-bottle':bottle(0,-8,31,65,c,silver);dial(9,30,9);boxy(-8,37,18,5,a);cross(0,-8,12,red,17);break;
    case 'specimen-rack':repeat(5,k=>bottle(k*14-28,3,12,43,[c,red,a,glass,c][k],iron));for(const y of [-23,8])boxy(0,y,77,7,silver,10);break;
    case 'centrifuge-rotor':circle(0,0,34,silver,0,23);around(8,0,0,23,(x,y)=>rim(x,y,8,c,14));gear(0,0,12,iron,15);break;
    case 'sterile-drapes':repeat(4,k=>boxy(k%2*4,-21+k*13,68,16,k%2?ivory:c,0,27,6));boxy(-11,0,15,56,a,16);cross(-11,0,12,red,20);break;
    case 'glass-pipettes':repeat(3,k=>{const x=k*16-16;boxy(x,0,7,49,glass);boxy(x,26,13,24,k===1?red:c,0,12,6);vent(x,10,4,5,ivory);line(x,-25,x+4,-37,3,silver);});break;
    case 'portable-suction-unit':handle(11,10,36,23,iron);boxy(11,-8,48,44,c,0,26);dial(10,-2,13,16);bottle(-23,-8,24,37,glass);line(-24,13,-12,30,4,iron);break;
    case 'pulse-reader':boxy(0,0,41,63,c,0,21,9);screen(0,9,31,24,12);line(3,16,8,6,3,red,18);circle(0,-14,7,ivory,13);break;
    case 'cold-chain-bag':handle(0,17,33,19,iron);boxy(0,-3,71,49,c,0,28,8);boxy(0,14,76,11,ivory,0,33);cross(0,-6,22,a,16);for(const s of sides)boxy(s*25,0,7,48,iron,18);break;
    case 'rescue-blankets':for(const s of sides){boxy(s*15,0,28,63,silver,0,23,9);vent(15*s,23,10,18,ivory,13);}boxy(0,0,62,22,c,15);cross(0,0,17,red,20);break;
    case 'glass-syringe-set':repeat(3,k=>{const x=18*k-18;boxy(x,2,13,35,glass);vent(x,14,5,8,ivory);boxy(x,25,6,17,silver);boxy(x,33,14,5,c);boxy(x,-26,2,24,silver);});break;
    case 'exam-light':line(-27,-28,-15,28,6,silver);line(-15,28,20,13,6,iron);boxy(-26,-29,27,6,c);circle(18,12,23,c);around(6,18,12,12,(x,y)=>circle(x,y,5,ivory,16));circle(18,12,5,glass,16);break;
    case 'wound-staples':boxy(0,-10,67,25,c);repeat(7,k=>handle(-26+k*8,0,6,17,silver));cross(0,-10,15,ivory,12);break;
    case 'radiograph-film':boxy(0,0,55,66,0x163243);line(0,24,-2,-27,5,silver);for(const s of sides)repeat(7,k=>line(0,20-6*k,s*(19-Math.abs(3-k)*2),13-6*k,3,glass));boxy(18,-25,11,6,ivory,8);break;
    case 'dental-mirror':line(12,-35,0,5,10,c);line(0,4,-10,23,4,silver);circle(-10,23,16,iron);circle(-10,23,13,silver,15);line(-16,19,-5,29,4,ivory,20);break;
    case 'fluid-warmer':boxy(0,0,44,62,c,0,25);screen(0,14,33,17,14);vent(0,0,5,27,red,14);handle(0,24,13,18,iron);break;
    case 'diagnostic-lens':clamp(-9,8,25,silver);lens(-9,8,21,16);cross(24,-24,11,c,16);break;
    case 'railway-chronometer':rim(0,34,10,gold);dial(0,-3,30);dial(0,-17,9,24);break;
    case 'smoked-pearl-brooch':around(10,0,0,24,(x,y)=>gem(x,y,8,c));gem(0,0,20,iron);break;
    case 'old-fare-coins':repeat(4,k=>{const x=(k%2)*29-14,y=k<2?-13:13;circle(x,y,18,k%2?gold:silver,k*5);number(10+k,x,y,k*5+5);});break;
    case 'cut-topaz':gem(0,0,31,0xe59022);break;
    case 'gold-cufflinks':for(const s of sides){line(s*23,12,s*16,-20,6,gold);boxy(s*16,-18,25,8,gold);gem(s*21,9,17,a,16);}break;
    case 'platinum-band':rim(0,-4,28,silver);gem(0,21,13,glass,16);break;
    case 'painted-miniature':boxy(0,0,53,65,gold);boxy(0,0,45,57,c,8);poly([[-20,-21],[-1,9],[18,-21]],a,14);circle(-11,14,6,ivory,16);break;
    case 'silver-tea-strainer':clamp(-11,9,26,silver);rib(-24,9,7,4,26,silver,16);vent(-11,21,6,27,silver,17);break;
    case 'porcelain-crane':bird();for(const s of sides)line(s*4,-14,s*6,-35,3,gold);break;
    case 'pearl-hairpin':for(const s of sides)line(7*s,18,s*4,-37,4,gold);around(6,0,17,13,(x,y)=>circle(x,y,7,ivory,14));gem(0,17,9,c,19);break;
    case 'brass-opera-glasses':optics(gold);line(31,8,46,-39,5,gold);break;
    case 'amber-comb':boxy(0,11,79,19,0xc9812c);rib(-35,-7,15,5,28,gold,0);gem(0,11,8,c);break;
    case 'gilded-pen':boxy(0,4,14,62,c);boxy(0,17,19,36,gold);poly([[-6,-25],[6,-25],[0,-40]],gold);boxy(6,12,5,33,ivory,9);break;
    case 'opal-earrings':for(const s of sides){rim(18*s,22,11,gold);line(s*18,13,s*18,-8,5,gold);gem(18*s,-12,16,glass,14);}break;
    case 'ivory-glass-cameo':circle(0,0,32,gold);circle(0,0,27,c,15);circle(-3,6,12,ivory,20);poly([[-12,-4],[-2,3],[15,-15],[-13,-15]],ivory,21);break;
    case 'crystal-decanter':bottle(0,-9,46,44,glass,gold);gem(0,28,13,ivory);rib(-15,-9,6,6,32,silver,20);break;


    case 'encoded-receiver':radio();boxy(11,31,6,32,silver);chip(-5,-15,22,14,17);break;
    case 'observation-lens':lens(0,0,32);handle(0,24,26,11,c);break;
    case 'patrol-map-folio':for(const s of [-1,0,1]){boxy(s*26,3*s,26,58,s===0?ivory:c);line(s*26-12,-5-s*9,s*26+12,8-s*8,4,a);}cross(21,-10,12,red,14);break;
    case 'armored-cable':repeat(4,k=>rim(0,k*4-5,35-k*3,iron,k*5));line(12,-11,29,21,8,c,22);boxy(31,23,17,18,silver,24);break;
    case 'unit-cipher-wheel':gear(0,0,34,c);around(10,0,0,22,(x,y)=>circle(x,y,3,ivory,18));gear(0,0,16,gold,19);break;
    case 'listening-dish':circle(-4,5,31,silver);circle(-4,5,24,c,15);line(-4,5,28,24,5,iron,23);circle(28,24,7,a,23);for(const s of sides)line(-4,0,s*19,-32,6,iron,1);break;
    case 'recon-film':rim(-16,0,23,iron);boxy(15,0,55,35,c,0,6);for(const s of sides)rib(0,s*14,7,6,5,ivory);screen(18,0,29,21);break;
    case 'weatherproof-log':page(0,0,49,65,c);boxy(15,0,6,69,a,12);vent(-19,25,11,11,silver,12);break;
    case 'signal-reflector':boxy(0,0,61,48,iron);for(const s of sides)line(s*24,-17,s*6,16,13,silver);rim(0,0,7,a,15);break;
    case 'officer-compass':rim(0,30,9,iron);rim(0,0,29,c);around(12,0,0,17,(x,y)=>circle(x,y,1.6,ivory,17));poly([[-7,-14],[3,4],[9,16],[-4,1]],red,20);circle(0,0,4,gold,26);break;
    case 'field-switchboard':boxy(0,0,83,55,c,0,28);repeat(4,k=>{rim(17*k-26,12,7,iron,16);rib(17*k-29,-10,2,6,15,silver,16);});line(-27,11,6,-21,4,a,23);break;
    case 'marching-orders':page(-6,4,43,61,ivory);page(7,-3,46,58,c,9);circle(18,-18,10,red,19);break;
    case 'beacon-coil':boxy(0,0,39,64,iron,0,24);repeat(9,k=>boxy(0,20-5*k,48,4,0xd4864c,0,31));boxy(0,35,12,13,glass);break;
    case 'range-card-set':for(const k of [-1,0,1]){page(k*7,k*7,67,41,ivory,k*9);cross(k*7+19,k*7-9,11,c,k*9+11);}break;
    case 'optical-sensor':boxy(0,-5,44,55,c,0,26);lens(0,9,19,16);rib(-12,-21,5,6,7,gold,14);break;
    case 'parachute-silk':repeat(6,k=>boxy(k*11-28,0,14,51-Math.abs(k-3)*4,ivory,0,22,7));for(const s of sides){boxy(s*17,0,9,55,c,13);kit.buckle(s*17,-7,19,13);}break;
    case 'ignition-plugs':repeat(3,k=>{const x=k*21-21;boxy(x,6,12,38,ivory);boxy(x,25,7,12,silver);boxy(x,-14,14,32,iron);vent(x,-8,5,14,silver);boxy(x,-2,19,10,c,12);});break;
    case 'truck-alternator':circle(0,0,31,silver,0,32);around(10,0,0,23,(x,y)=>line(x*.75,y*.75,x*1.2,y*1.2,7,iron,17));gear(0,0,16,c,20);for(const s of sides)rim(s*29,19,8,silver);break;
    case 'canister-oil-filter':boxy(0,0,46,64,c,0,37,11);boxy(0,25,48,9,silver,0,41);rib(-16,-22,7,5,16,iron,19);label(0,5,32,17,21);break;
    case 'starter-battery':boxy(0,-3,78,47,iron,0,31);boxy(0,21,82,11,c,0,34);for(const s of sides)boxy(25*s,30,12,12,s>0?red:silver);cross(23,0,14,red,17);boxy(-23,0,14,4,ivory,17);break;
    case 'clutch-disc':rim(0,0,34,iron);gear(0,0,22,silver,16);around(6,0,0,27,(x,y)=>circle(x,y,3,gold,15));break;
    case 'fan-belt':for(const s of sides)rim(19*s,0,22,iron);for(const s of sides)boxy(0,19*s,40,7,iron,10);rib(-14,19,8,4,5,c,15);break;
    case 'mirror-housing':boxy(-5,0,67,43,c,0,21,14);boxy(-5,0,58,35,silver,12,6,11);line(21,-12,42,-27,10,black);line(-19,-10,-4,10,5,ivory,17);break;
    case 'starter-motor':boxy(-6,-5,59,34,iron,0,28,9);boxy(-7,17,43,15,c);gear(30,-5,15,silver);for(const s of sides)boxy(-7+s*19,-5,6,38,silver,14);break;
    case 'pressure-gauge':dial(0,8,27);boxy(0,-25,16,26,gold);vent(0,-19,4,19,iron);break;
    case 'radiator-core':boxy(0,0,79,48,iron);rib(-30,0,16,4,44,silver);for(const s of sides)boxy(s*37,1,11,56,c,10);boxy(24,26,12,14,gold);break;
    case 'brake-shoe':repeat(9,k=>{let t=k*.36-1.44;line(-15+34*Math.cos(t),34*Math.sin(t),-15+19*Math.cos(t),19*Math.sin(t),12,iron,0,19);circle(-15+22*Math.cos(t),22*Math.sin(t),4,silver,11);});break;
    case 'axle-boot':repeat(6,k=>boxy(0,25-k*10,22+k*7,11,iron,0,21+6*k,5));boxy(0,-29,62,8,silver,0,55);break;
    case 'fuel-cap':circle(0,0,32,iron,0,27,10);circle(0,0,25,c,16);boxy(0,0,48,12,silver,22);rim(0,0,8,black,29);break;
    case 'injector-rail':boxy(0,12,86,18,silver);repeat(4,k=>{boxy(-31+k*21,-6,13,27,c);boxy(-31+k*21,-22,7,12,gold);});break;
    case 'tail-lamp':boxy(0,0,80,42,iron,0,22,8);boxy(-10,0,53,37,red,11);boxy(27,0,17,37,gold,11);vent(0,10,5,64,0xf39a62,18);break;

    case 'first-crossing-die':circle(0,0,28,silver,0,24,8);circle(0,0,22,c,15,6,8);handle(0,-9,24,18,gold,20);boxy(0,-8,34,5,gold,21);break;
    case 'last-customs-seal':circle(0,18,16,c);boxy(0,0,13,28,gold);boxy(0,-17,44,15,iron);boxy(0,-26,49,7,red);break;
    case 'ivory-glass-falcon':bird();gem(0,-3,6,glass,19);break;
    case 'courier-zero-badge':poly([[-29,25],[29,25],[20,-13],[0,-31],[-20,-13]],gold);rim(0,4,17,c);number(0,0,4,18);break;
    case 'brass-tide-clock':dial(0,0,30);gem(0,19,6,glass,25);boxy(0,-25,62,7,gold);break;
    case 'captain-s-star-chart':page(0,0,68,50,0x203852);around(8,0,0,19,(x,y)=>{circle(x,y,3,gold,16);line(0,0,x,y,1,silver,15);});break;
    case 'founders-press-plate':boxy(0,0,72,50,gold);boxy(0,0,63,41,c,9);rib(-22,-3,6,9,23,ivory,15);poly([[-30,8],[30,8],[0,19]],gold,18);break;
    case 'flood-year-medal':for(const s of sides)line(0,-2,s*14,33,16,s>0?c:a,0);gem(0,-11,19,glass);break;
    case 'fireline-silver-axe':line(-22,-28,14,26,9,0x9e5e31);poly([[-7,25],[6,32],[35,16],[19,-6]],silver);circle(9,20,5,gold);break;
    case 'blackpine-amber-cone':repeat(6,k=>{let n=4-Math.floor(Math.abs(k-2.5));repeat(n,j=>gem((j-(n-1)/2)*11,24-9*k,8,k%2?0xd78329:0xbc5321,2*k));});break;
    case 'midwinter-music-box':boxy(0,10,59,41,c);rib(-21,12,8,6,21,gold);boxy(0,-14,69,26,0x713b28,4,35);kit.buckle(0,-13,24,15,gold);gear(34,-5,11);break;
    case 'gondola-no-one':handle(0,16,20,18,iron);boxy(0,-3,57,46,c,0,26,9);for(const s of sides)screen(s*13,4,22,23,14);number(1,0,-16,16);break;
    case 'redwater-star-ruby':gem(0,0,31,0xc81d4e);around(6,0,0,14,(x,y)=>line(0,0,x,y,2,ivory,32));break;
    case 'prospector-s-platinum-dial':gear(0,0,32,silver);dial(0,0,21,19);break;
    case 'prototype-aurora-lens':lens(0,0,29);around(6,0,0,26,(x,y)=>circle(x,y,4,gold,22));break;
    case 'lost-station-reel':circle(0,0,31,silver);around(5,0,0,19,(x,y)=>circle(x,y,9,black,16));rim(0,0,8,gold,17);break;
    case 'surveyor-s-deep-compass':rim(0,0,32,gold);around(8,0,0,21,(x,y)=>line(x,y,x*.4,y*.4,3,silver,17));line(-12,-16,12,16,6,red,23);gem(0,0,7,glass,27);break;
    case 'tunnel-charter':page(0,0,42,54,ivory);for(const y of [-26,26])boxy(0,y,54,9,gold);circle(8,-12,10,red,12);break;
    case 'hawksgate-toll-bell':poly([[-31,-24],[-24,-15],[-19,12],[-9,25],[9,25],[19,12],[24,-15],[31,-24]],0xb98a3c,0,26,3);boxy(0,-25,70,7,0xe0b55c,4,30,2);line(-20,-8,20,-8,3,0x7f5a22,15);line(-17,4,17,4,3,0x7f5a22,15);rim(0,33,8,0xe0b55c);circle(0,-33,7,0x4a3a2a,2,16);break;
    case 'lantern-matinee-token':circle(0,0,38,gold,0,9,32);circle(0,0,34,0x563545,9,4,32);around(8,0,0,28,(x,y)=>line(0,0,x,y,5,gold,14,4));circle(0,0,11,ivory,18);break;
    case 'tram-seventeen-bell':circle(0,-4,30,0xb98a3c,22);rim(0,-4,30,0xe0b55c);circle(0,-4,18,0xd9ab52,27);gem(0,-4,6,0xf2e3c2,31);boxy(0,30,44,10,0x8a3d33,4,26,2);line(-10,30,10,30,3,0xe3d6b4,18);
      boxy(0,13,19,12,0xe3d6b4,31,3,2);number(17,0,13,34);
      for(const s of sides){circle(s*16,30,3,gold,17);line(s*23,7,s*19,-11,2,0xa6713f,26);}
      break;
    case 'sealed-border-dossier':boxy(0,0,70,46,c);for(const s of sides)line(s*33,20,0,-1,4,ivory);circle(0,-3,11,red,17);break;
    case 'postmaster-s-gold-punch':boxy(0,-20,56,14,iron);line(-22,-18,20,29,10,gold);line(20,29,29,20,14,c);boxy(0,-6,16,22,gold);break;
    default:throw Error('Missing loot miniature '+d.id);
   }
   if(d.origin){
     boxy(0,-36,68,13,0x533928,0,34);boxy(3,-36,31,12,gold,18,3);number(i+1,3,-36,21);gem(-24,-34,7,c,18);
   }

 }else if(d.type==='wearable'){
   switch(d.kind){
    case 'ears':
      handle(0,0,54,31,iron);boxy(0,31,33+i*3,8,c);for(const s of sides){
        boxy(20*s,-5,14,33+i,black,0,23,7);boxy(30*s,-5,14+i,26+3*i,c,0,27,6);
        boxy(29*s,6,9,21+i*3,a,16);circle(29*s,6,3,iron,22);
      }line(-30,-8,-15,-30,3,iron,19);line(-15,-30,3,-30,3,iron,19);boxy(3,-30,14,8,black,19);break;
    case 'face':
      if(i===4){boxy(0,4,61,71,c,0,24,21);boxy(0,13,43,20,black,14,4,9);}
      if(i<2)for(const s of sides)line(s*19,9,s*34,-31,s<0?12:8,c,1);
      poly([[-35,12],[0,i===4?6:22],[35,12],[25,-12],[0,-30],[-25,-12]],c,14,16,4);
      for(const s of sides)line(s*29,8,0,-9-i*2,5,a,24);
      if(i===2||i===3)for(const x of i===2?[0]:[-17,17]){rim(x,-5,14,iron,27);vent(x,1,4,15,silver,33);}break;
    case 'smart':
      boxy(0,7,82,7,iron);for(const s of sides){const x=s*19;
        boxy(x,0,35,22+i*2,black,4,15,5);boxy(x,0,31,17+i*2,[0x6c9c9f,0x3d858d,0x58b7b8][i],12,5,5);
        line(x-10,-5,x+2,6,2,silver,16);boxy(38*s,3,6,13,a,12);boxy(38*s,-3,4,4,0x8ce1d4,17);
      }break;
    case 'eyes':
      boxy(0,6,84,7+i*2,c);for(const s of sides){const x=s*19;
        boxy(x,0,37,25+i*5,iron,4,17,9);boxy(x,0,32,19+i*5,[glass,0x233341,0x956438,0x4b7e86][i],13,5,7);
        line(x-11,-6,x+2,8,3,silver,16);boxy(38*s,3,6,11,a,10);
      }break;
    case 'night': {
      // The unaided inventory preview must agree with both the count on
      // the wearable and the number of optical paths in the sight.
      const count=d.tubes||[1,2,4][i],r=count===4?11:15;
      const coating=[0x53a77c,0x44a8b7,0x8cc8b3][i];
      const width=count===1?36:count*2*r;
      handle(0,3,28,21,black,-8);
      boxy(0,13,width,9,c,0,19);
      boxy(0,19,23,11,iron,1,17);
      rib(-6,20,3,6,5,a,10);
      if(count===1){
        line(-9,12,7,2,8,iron);
        boxy(-13,-3,13,25,c,0,28,5);
        rim(-13,-2,6,black,15);
      }
      for(let k=0;k<count;k++){
        const outer=count===4&&(k===0||k===3);
        const x=count===1?8:(k-(count-1)/2)*(2*r+1),y=outer?0:-4;
        const z=outer?11:16;
        circle(x,y,r,black,-12,8);
        circle(x,y,r*.92,c,0,24);
        circle(x,y,r,iron,z,9);
        circle(x,y,r*.91,a,z+4,3);
        circle(x,y,r*.82,black,z+6,3);
        circle(x,y,r*.65,coating,z+8,3);
        faces.at(-1).material='glass';
        circle(x-r*.23,y+r*.23,r*.12,ivory,z+10,1,8);
      }
      break;
    }
    case 'hands':
      for(const s of sides){const x=s*13,y=-s*4,z=16*s;
        boxy(x,y,34,36,c,z,15,8);line(x+s*10,y-9,x+s*24,y+14,11,c,z);
        repeat(4,k=>boxy(x-12+k*8,y+18,8,27-Math.abs(k-1)*4-i*2,c,z,13,4));
        boxy(x,y-22,31,14,iron,z);boxy(x+s*4,y-22,18,7,a,z+8);rib(x-11,y+7,4,7,8+i,iron,z+9);
      }break;
    case 'feet':
      boxy(-17,7,40,34+i*10,c,0,29,9);boxy(0,-12,78,29,c,0,30,12);boxy(-17,22+i*5,43,11,iron,0,32);
      boxy(24,-16,29,18,iron,0,31,7);boxy(0,-25,83,9,black,0,33);rib(-37,-30,10,8,7,iron,0);
      repeat(4+i,k=>line(-12+k*4,14+4*i-k*6,3+k*4,10+4*i-k*6,3,a,17));break;
   }
 }else if(d.type==='case'){
   const w=57+d.w*8,h=35+10*d.h;
   handle(0,h/2-3,27,13,iron);boxy(0,0,w,h,c,0,28,7);boxy(0,0,w+2,5,iron,0,29);
   for(const s of sides){
     for(const t of sides)boxy(s*(w/2-6),t*(h/2-6),15,14,silver,0,31);
     boxy(s*(w/2-12),0,6,h,iron,15);kit.buckle(s*(w/2-12),5,20,13,gold);
   }
   boxy(0,0,37,32,black,17,5);const mark=(x,y,u,v,b=4)=>line(x,y,u,v,b,ivory,22);
   switch(i){
    case 0:rib(-8,0,4,5,19,ivory,22);mark(-11,6,10,6);break;
    case 1:circle(0,-3,9,ivory,22);mark(-3,7,9,9);break;
    case 2:rim(0,3,10,ivory,22);mark(-11,-9,11,-9);break;
    case 3:boxy(0,0,17,23,ivory,22,3);vent(0,6,3,12,iron,25);break;
    case 4:rim(-6,5,7,ivory,22);mark(-3,2,10,-11);mark(5,-5,10,0);break;
    case 5:mark(-7,-11,-7,11);mark(4,-11,4,11);rib(-12,6,3,5,9,ivory,22);break;
    case 6:repeat(4,k=>mark(-10,8-k*5,10,8-k*5));break;
    case 7:chip(0,0,22,16,23);boxy(0,0,15,11,ivory,27);break;
    case 8:mark(-9,-10,7,7,5);mark(-1,11,12,1,6);break;
    case 9:circle(0,2,11,ivory,22);mark(-13,-4,13,-4);boxy(5,-9,17,6,black,26);break;
    case 10:mark(-14,3,14,3);mark(-12,-3,-6,3);mark(1,2,4,-7);break;
    case 11:gem(0,0,13,a,22);break;
   }
 }else if(d.type==='med'){
   const w=d.w>1?85:53,h=d.h>1?82:60;
   if(i===14){boxy(0,0,48,62,silver);repeat(8,k=>circle(k%2?11:-11,21-14*Math.floor(k/2),6,k===7?iron:ivory));boxy(0,0,6,62,c,9);}
   else if(i>=13&&i<=17){
     bottle(0,-4,20+(i%3)*7,42+2*i%7,c,a);cross(0,-4,12,red,17);
     if(i===15||i===16){boxy(0,29,9,16,silver);boxy(0,37,26,6,a);boxy(0,-33,3,19,silver);}
     else circle(0,27,8,iron);
   }else{
     const rescue=i>=8,tab=rescue?0xff6332:a;
     boxy(0,0,w,h,c,0,24,rescue?8:4);boxy(0,7,w-5,h*.56,c,13,8,5);
     for(const s of sides){const x=s*(w/2-9);boxy(x,0,7,h+2,iron,17,5);boxy(x,-h*.23,9,10+(d.w||1)*3,tab,22,5);}
     if(rescue)handle(0,h/2-3,w*.49,15,iron);
     cross(0,9,21,ivory,20);number(i+1,0,-13,25);boxy(0,-13,18,11,ivory,22,3);
     if(i===1)rim(22,-11,14,ivory,24);
     if(i===2||i===5||i===6){line(-30,-21,-17,29,6,silver,27);rim(-30,-21,8,silver,28);}
     if(i===3||i===4)for(const s of sides)boxy(s*25,0,10,79,silver,0,16);
     if(i===8)bottle(22,-4,19,37,red,silver,24);
     if(i===19)screen(22,6,29,22,26);
   }
 }else if(d.type==='grenade'){
   const col=parseInt(d.throwable.colour.slice(1),16),w=[39,49,38,38,38,36,42,45,40,30][i],h=i<2?47:61;
   boxy(0,-5,w,h,black,0,w*.8,i<2?17:6);
   for(const s of sides)boxy(0,-5+s*(h/2-6),w+1,6,iron,0,w*.8+1);
   if(i<2)rib(-w*.31,-5,4,w*.2,37,iron,w*.4);
   if(i===5||i===7)vent(0,-13,3,21,silver,w*.4);
   boxy(0,3,w+2,13,col,0,w+2);boxy(0,h/2,22,16,iron);rim(17,h/2+3,9,silver,10);
   line(-11,h/2+5,-w*.55,11,6,silver);line(-w*.55,11,-w*.54,-11,6,silver);
 }else if(d.type==='drone'){
   if(d.model==='moth'){
     for(const s of sides)for(const t of sides){
       line(0,0,s*36,t*21,8,a,0);rim(s*36,t*21,16,c,4);
       line(s*46,t*27,s*26,t*15,4,silver,12);circle(s*36,t*21,4,a,16);
     }
     boxy(0,0,24,40,c,0,19,8);lens(0,-12,10,13);
   }else{
     boxy(0,0,74,34,c,0,29,7);for(const s of [-1,0,1]){rim(s*26,-15,14,black,17);circle(s*26,-15,7,silver,22);}
     boxy(9,20,8,28,iron);lens(9,31,13);line(-21,4,-29,35,4,a);
   }
 }else if(d.type==='utility'){
   switch(d.action){
    case 'glass':optics(c);break;
    case 'range':boxy(0,0,43,68,c,0,24);screen(0,12,35,25,14);circle(0,-12,9,a,14);lens(0,33,8);break;
    case 'sensor':for(const s of [-1,0,1])line(0,11,s*29,-31,6,iron,0);boxy(0,17,42,30,c);speaker(0,17,13);break;
    case 'camera':boxy(0,6,54,44,c,0,28,8);lens(0,6,22,17);boxy(0,-22,9,19,iron);boxy(0,-30,45,8,a);break;
    case 'wedge':poly([[-41,-14],[41,-14],[41,17]],iron,0,26,3);rib(5,-4,6,6,13,c,14);boxy(38,0,8,35,a,0,30);break;
    case 'breach':line(-39,-23,34,23,10,silver);line(-24,-14,9,7,13,c);line(31,22,48,14,10,iron);line(-38,-23,-53,-19,9,iron);break;
    case 'marker':boxy(0,-13,35,47,iron,0,25);boxy(0,18,29,27,0xff6540,0,22,7);vent(0,26,4,31,gold,14);circle(0,-9,7,c,14);break;
    case 'screen':boxy(0,-8,54,49,c,0,39,9);boxy(0,18,47,10,silver,0,34);rim(0,30,12,iron);vent(0,-3,3,41,ivory,21);break;
   }
 }
 return faces;
}
