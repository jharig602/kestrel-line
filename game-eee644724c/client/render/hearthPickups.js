// Personal finds. Brass, worn enamel and dyed cotton occupy separate
// surfaces so even the small props catch the moving scene lights.
import {turn,centrePickup} from './reservePickups.js';
import {surveyTools} from './surveyPickups.js';

export const hearthSpans={'l-candle':.32,'l-enamel':.32,'l-thread':.27,
  'l-pen':.28,'l-harmonica':.29,'l-brush':.35};
const ink=0x111a22,iron=0x53575c,silver=0xbcc6ca,brass=0xc38a34,gold=0xffce6b;
const brown=0x754622,tan=0xc98d54,cream=0xf6e7c4,blue=0x285da0;

function candle(k){
  turn(k,[[-39,17,brown],[-38,22,brass],[-35,22,gold],[-32,15,brown],[-28,14,brass],
    [-25,23,brass],[-17,32,brown],[-15,33,gold],[-14,30,brass],[-20,18,brown],
    [-20,13,brass],[-11,13,gold],[-11,11,brown],[28,11,cream],[30,9,0xfff4d4],[29,5,tan]]);
  k.loop(33,-9,13,4,0,6,gold,16);
  k.box(0,34,0,3,12,3,ink);
  for(const [x,len] of [[-7,18],[-2,9],[5,26]]){
    k.box(x,28-len*.5,10,4,len,4,0xfff8d9,1);
    k.disk(x,28-len,11,2.5,3,0xf5d899,8);
  }
}

function mug(k){
  turn(k,[[-35,25,ink],[-34,28,iron],[-31,29,blue],[-30,27,ink],
    [24,30,0x204275],[26,32,ink],[28,32,silver],[29,30,cream],
    [27,27,brown],[17,26,cream],[-18,24,0xc6b08a]],20);
  k.loop(35,1,20,6,0,8,0x1c3658,16);
  for(const y of [-15,17])k.box(30,y,0,16,8,10,blue,2);
  k.disk(4,25,30,5,1,brown);
  k.disk(7,27,30.6,4,1,ink);
  for(const [x,y,z] of [[-15,-28,24],[-11,-26,25],[12,14,27],[6,-31,28]])
    k.disk(x,y,z,1.8,1,tan,7);
}

function thread(k){
  turn(k,[[-40,28,brown],[-38,30,tan],[-33,30,brass],[-32,21,brown],[32,21,0x961523],
    [33,30,brown],[39,30,tan],[40,26,0xe7b070],[40,10,tan],[38,8,ink]],14);
  for(let i=0;i<11;i++){
    const c=[0xcd2731,0xab1528,0xec3642][i%3];
    turn(k,[[-3,20.5,c],[0,23,c],[3,20.5,0x891927]],10,0,i*5.6-28);
  }
  k.tape(-26,-35,25,34,23,2.3,2,silver);
  k.loop(27,36,4,1.65,23,2,silver,10);
  k.tape(18,-17,34,-26,9,2.2,2,0x9c1527);
}

function pen(k){
  turn(k,[[-28,5,gold],[-26,7,brass],[-23,7,ink],[-22,6,gold],[-20,7,ink],
    [4,8,0x392827],[5,9,brass],[9,9,gold],[10,9,brown],[45,9,ink],
    [46,9,brass],[48,8,gold],[51,6,brown],[52,4,gold]],16);
  k.panel([[-7,-36],[0,-54],[7,-36],[4,-27],[-4,-27]],0,4,gold,.6,'satin');
  k.mark(0,-43,2.3,1.2,17,brown);
  k.disk(0,-36,2.5,2.1,1,ink,8);
  // Rest the matching pen cap beside the exposed nib. Its broad gold
  // lip and clip catch light independently of the dark lacquer barrel.
  turn(k,[[-39,5,ink],[-38,8,gold],[-36,9,ink],[2,9,0x573221],
    [3,9,gold],[9,9,brass],[10,7,gold],[8,6,ink]],12,23);
  k.box(23,-19,9,4,32,3,brass,1);
  k.disk(23,-3,10,2.7,2,gold);
}

function harp(k){
  k.box(0,0,0,103,32,18,brown,3);
  for(const z of [-10,10])k.box(0,1,z,106,32,4,silver,3,'satin');
  k.box(0,3,12,84,22,6,iron,4,'satin');
  k.box(0,5,15,79,14,3,silver,3,'satin');
  for(const s of [-1,1])k.disk(s*47,1,12,3,2,brass,8);
  for(let j=0;j<10;j++){
    const x=-41.4+9.2*j;
    k.box(x,-16,0,7,3,13,ink);
    k.box(x,-17.6,j===3?1:-4,5,1,2,brass);
  }
  for(let j=0;j<5;j++)k.mark(7*j-14,4,16.74,4,10-Math.abs(j-2)*3,iron);
}

function brush(k){
  k.loop(0,41,10,5,0,9,blue);
  k.panel([[-27,0],[27,0],[8,18],[-8,18]],0,9,blue,1);k.box(0,26,0,16,22,9,blue,2);
  k.box(0,-27,0,58,44,14,tan,2);
  for(let i=0;i<14;i++){
    const x=-26+4*i,y=-51+(i*7%5);
    k.tape(x,y,x+.8,-21,7.6,3.66,3,[0xe0b985,0xc39564,0xf3d399][i%3]);
    if(i<4||i>11)k.tape(x,y,x+.3,y+5+i%3,9,3.7,1.3,blue);
  }
  k.box(0,-9,0,63,22,21,silver,2,'satin');
  for(const y of [-16,-3])k.box(0,y,11,62,2,2,iron);
  for(const x of [-24,24])k.disk(x,-10,11,2.8,2,brass,8);
}

const forms={'l-candle':[candle,.04,-.445],'l-enamel':[mug,Math.PI-.32,.045],'l-thread':[thread,.16,0],
  'l-pen':[pen,.65,0],'l-harmonica':[harp,-.27,-.23],'l-brush':[brush,.38,.08]};
export function hearthPickup(id){
  if(!Object.hasOwn(forms,id))return null;
  const k=surveyTools(),[model,a,b]=forms[id];
  model(k);
  return centrePickup(k,a,b);
}
