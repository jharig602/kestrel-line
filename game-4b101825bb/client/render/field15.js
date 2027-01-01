// Field pickups 73–96. Model +Z faces the player. The back is a bearing
// surface, including on the instruments that normally stand upright.
import {turn} from './reservePickups.js';
import {vessel,stroke} from './retailPickups.js';
const black=0x151c20,graphite=0x34434c,steel=0x718593,silver=0xc5d2d6,ice=0xe8f4ef;
const walnut=0x582c20,oak=0x9f4c2c,brass=0xb47c32,gold=0xf2b948,gleam=0xffe2a1;
const paper=0xf6ebcf,red=0xb72e25,orange=0xf57e29,moss=0x647740,emerald=0x127254;
const indigo=0x354069,blue=0x176496,sky=0x73d2eb,aqua=0x25a2a5,wine=0x742739;
const sides=[-1,1];
function cross(k,x,y,z,r,c){
 k.mark(x,y,z,2*r,.62*r,c);k.mark(x,y,z+.33,.62*r,2*r,c);
}
function ticks(k,x,y,z,r,n,c){
 for(let i=0;i<n;i++){
  const t=i*Math.PI*2/n,u=Math.cos(t),v=Math.sin(t);
  const inner=r*(i%3?.84:.68);
  k.dash(x+u*inner,y+v*inner,x+u*r,y+v*r,z,i%3?1.5:2.7,c);
 }
}
// Ward and quarry key blanks share a milled channel. The bows, tags,
// shoulders and cuts differ, so no two rely on a tint change alone.
function blank(k,metal,bits){
 k.box(0,-17,0,13,61,10,metal,1,'satin');
 k.box(-3,-19,5,2.6,53,1,metal===silver?steel:brass);
 k.box(0,3,0,25,7,11,metal,2);
 bits.forEach((w,i)=>k.box(5+w/2,-41+i*10,0,w,7,10,metal,1));
}
function paymaster(k){
 blank(k,gold,[13,7,14]);
 k.loop(0,24,21,7,0,11,brass,16);
 for(const x of sides)k.loop(x*13,25,10,4,1,12,gold);
 k.box(0,23,2,14,25,10,gold,4);
 k.disk(0,24,9,9,5,wine);k.mark(0,24,12,10,3,gleam);
 k.loop(0,46,8,3,0,7,silver);
}
function dust(k){
 blank(k,silver,[7,9,5,9]);
 k.panel([[-18,6],[18,6],[23,26],[12,42],[-12,42],[-23,26]],0,14,wine,2);
 k.box(0,24,7,32,27,3,red,5);cross(k,0,24,9,11,paper);
 k.loop(0,45,9,3,0,8,silver);
}
function ward(k){
 blank(k,silver,[5,12,9]);
 k.box(0,20,0,33,29,12,sky,6);
 k.loop(0,38,13,5,0,10,blue);
 k.box(-17,11,1,10,32,11,blue,3);
 k.mark(0,21,6.3,17,17,paper);k.mark(1,22,6.7,9,4,blue);
 k.mark(4,18,7,3,8,blue);
}
function trail(k){
 blank(k,brass,[10,6,8,10]);
 k.loop(0,26,23,9,0,13,moss,8);
 k.tape(-16,10,16,41,3,7,10,gleam);
 k.tape(-21,27,13,0,1,6,9,brass);
 k.disk(-4,21,10,6,4,orange,8);
 k.box(0,3,3,27,8,10,graphite,2);
}
function germination(k){
 blank(k,gold,[6,11,4]);
 k.loop(0,38,12,5,0,9,brass);
 k.disk(0,20,0,21,14,emerald,10);
 k.panel([[-14,15],[-8,16],[0,9],[0,7],[-11,9]],8,3,gleam);
 k.panel([[-2,12],[0,24],[15,32],[11,18]],8,3,0xbddd79,1);
 k.dash(-6,5,11,26,10,2,paper);
}
function screener(k){
 blank(k,silver,[12,8,9,6]);
 k.box(-4,23,0,36,36,15,graphite,3);
 k.box(-4,21,8,27,22,3,orange,2);
 for(const x of [-10,-4,2])k.mark(x,21,10,3,16,black);
 k.loop(14,38,11,4,1,9,steel);
 k.box(-4,2,0,32,7,13,silver,1);
}
function pass(k,bunk){
 const c=bunk?moss:orange;
 k.box(0,0,0,96,59,10,bunk?emerald:walnut,5);
 k.box(0,0,5,92,54,2,c,3);
 k.mark(0,19,6.25,91,7,black);
 k.mark(-23,-2,6.3,34,27,paper);
 if(bunk){
  for(const y of [-9,1]){
   k.mark(-23,y,6.65,28,4,indigo);k.mark(-31,y+3,7,8,4,steel);
  }
  k.mark(-36,-2,7,3,21,indigo);
  k.loop(46,21,12,3,2,6,brass);k.box(41,3,9,7,32,7,brass,2);
 }else{
  for(const x of [-31,-15])k.disk(x,-9,7,4,1.6,black,8);
  k.mark(-23,-3,7,26,8,graphite);k.mark(-16,3,7,10,8,graphite);
  k.box(30,3,9,19,12,5,gold,2);k.mark(30,4,12,3,10,brass);
 }
 for(let j=0;j<8;j++)k.mark(-1+j*5,-13,6.4,j%3?2:4,11,black);
 k.mark(6,5,6.4,14,4,paper);
}
function rack(k){
 k.box(0,-21,0,96,13,15,graphite,3);
 for(const s of sides)k.box(s*45,1,0,7,56,16,steel,1);
 for(let j=0;j<5;j++){
  const x=-32+16*j;
  turn(k,[[-19,4,silver],[-15,6,ice],[1,6,j%2?orange:aqua],[16,6,sky],[17,7,silver],[25,7,j%2?red:blue]],8,x);
  k.box(x,9,6,10,9,2,paper);
 }
 k.box(0,-6,7,94,6,5,silver,1);k.box(0,19,-4,94,5,7,steel);
}
function lamp(k){
 turn(k,[[-37,22,walnut],[-34,25,red],[-27,25,wine],[-24,17,red],[-18,14,brass],
  [-16,17,orange],[4,17,gleam],[13,13,gold],[15,19,brass],[19,19,red],[24,12,wine],[30,10,red]],12);
 for(const s of sides){
  stroke(k,[[s*21,-29],[s*24,13],[s*13,24]],2,5,8,red);
  stroke(k,[[s*20,15],[s*20,35],[s*11,45],[0,47]],0,3,4,graphite);
  k.disk(s*21,14,7,4,3,brass,8);
  k.tape(s*14,-18,-s*13,13,18,2.3,3,walnut);
 }
 k.box(0,-30,25,17,8,3,paper,1);
 k.mark(0,-30,27,3,6,red);
 // Back rails let the lantern lie flat on a shelf.
 for(const x of sides)k.box(10*x,-6,-22,5,52,6,wine,1);
}
function radiator(k){
 k.box(0,0,0,101,57,12,graphite,3);
 for(let j=-8;j<=8;j++)k.box(j*4.8,0,6,2.8,54,3,j%2?steel:silver);
 for(const y of [-22,-9,4,17])k.box(0,y,8,85,2,2,brass);
 for(const s of sides){
  k.box(s*47,0,0,14,65,20,oak,3);
  k.box(s*47,34*s,0,10,12,11,brass,1);
  k.box(s*47,41*s,0,14,6,14,black,1);
  for(let i=-2;i<=2;i++)k.box(s*45,i*12,10,8,4,3,gold);
  k.box(0,28*s,4,86,5,8,steel);
 }
}
function serum(k){
 turn(k,[[-42,9,blue],[-39,14,sky],[-33,14,indigo],[8,14,aqua],[15,9,ice],[20,8,sky],[21,11,silver],[28,11,graphite],[32,8,blue],[39,8,silver]],12);
 k.box(0,-8,13,22,28,4,paper,3);
 for(const y of [-9,-1])stroke(k,[[-7,y-4],[0,y+1],[7,y-4]],15.3,3,1,blue);
 k.box(0,24,10,9,8,3,sky);
 for(const s of sides)k.box(s*8,-6,-10,6,58,8,indigo,2);
}
function vial(k){
 turn(k,[[-31,14,walnut],[-28,19,orange],[-20,19,oak],[5,19,orange],[14,12,gold],[18,10,brass],
  [19,15,graphite],[30,15,emerald],[32,14,aqua]],12);
 for(let i=-2;i<=2;i++)k.box(i*5,25,15-i*i,2,10,2,sky);
 k.box(0,-8,18,29,21,3,paper,3);
 k.panel([[-11,-10],[2,0],[9,-2],[-4,-10]],20,1,emerald);
 k.mark(0,-14,20,19,3,oak);
}
function staples(k){
 k.box(0,0,0,90,48,9,indigo,4);
 k.box(-23,0,5,34,43,4,paper,2);cross(k,-23,0,7.2,12,red);
 k.box(18,0,5,42,32,6,graphite,3);
 for(let j=0;j<6;j++){
  const x=j*6;
  k.box(x,0,10,3.6,31,4,silver);
  for(const y of [-14,14])k.box(x,y,13,3,4,5,ice);
 }
 k.box(39,0,9,5,36,4,sky);
}
function music(k){
 k.box(0,0,0,84,64,18,walnut,6);k.box(0,0,8,79,57,7,oak,5);
 k.box(0,0,12,68,49,4,black,3);
 for(const s of sides){
  k.box(s*38,0,12,5,55,5,brass,1);
  for(const y of [-26,26])k.disk(s*36,y,16,4,4,gold,8);
 }
 // A pinned brass drum opposite a fan of tuned steel teeth.
 const drum=k.faces.length;
 turn(k,[[-23,8,brass],[-20,10,gold],[19,10,brass],[23,8,gold]],12,-10);
 for(const point of new Set(k.faces.slice(drum).flatMap(f=>f.pts)))point[2]+=17;
 for(const y of sides)k.box(-10,y*22,16,22,4,9,brass,1);
 for(let j=-3;j<=3;j++){
  k.box(-10+j%3*4,j*5,26.4,4,2,3,gleam);
  k.box(12+Math.abs(j),j*5,16,22-Math.abs(j)*2,3,4,silver);
 }
 k.box(24,0,16,6,42,6,gold,1);
 k.box(46,2,2,14,6,7,brass,1);
 k.loop(55,3,9,4,3,6,gold,10);
 k.box(0,-31,10,14,9,6,gold,2);
}
function reader(k){
 k.box(0,0,0,57,84,22,wine,8);
 k.box(0,5,11,51,67,8,red,6);
 k.box(0,14,15,44,36,5,black,4);
 stroke(k,[[-19,12],[-10,12],[-6,19],[0,3],[5,24],[10,12],[19,12]],18,3,1,0x67f3af);
 for(const x of [-14,0,14])k.disk(x,-17,16,5,3,x===0?paper:graphite,8);
 k.box(0,-36,3,25,7,16,silver,1);
 k.box(0,-44,2,18,12,13,graphite,2);
}
function dish(k){
 k.box(0,-37,-3,15,49,17,graphite,4);
 for(let j=0;j<4;j++)k.box(0,-36-j*6,-1,17,3,17,steel,1);
 vessel(k,[[-12,12,graphite],[-8,25,moss],[0,37,steel],[8,43,silver],[11,43,ice],
  [11,39,steel],[3,32,graphite],[-4,19,steel],[-7,7,graphite]],20);
 for(let i=0;i<3;i++){
  const a=i*2*Math.PI/3;
  k.tape(0,0,40*Math.sin(a),40*Math.cos(a),11,3,3,ice);
 }
 k.disk(0,0,4,5,24,black);k.disk(0,0,17,9,5,gold);
 k.box(0,0,-12,27,29,3,graphite,3);
}
function battery(k){
 k.box(0,0,0,99,62,34,graphite,4);
 k.box(0,0,17,102,64,7,black,3);
 for(const s of sides){
  k.disk(s*37,17,22,11,6,s===1?red:blue,10);
  k.disk(s*37,17,26,6,5,silver,8);
  k.mark(s*37,0,21,10,3,s===1?orange:ice);
  k.box(s*24,4,24,6,34,7,steel,2);
 }
 k.mark(37,0,21.4,3,10,orange);
 k.box(0,18,25,51,8,7,steel,2);
 k.box(0,-12,22,60,20,3,gold,1);
 for(let j=-2;j<=2;j++)k.mark(j*10,-13,24,6,10,black);
}
function refill(k){
 k.box(0,0,0,74,77,13,indigo,7,'cloth');
 for(const x of [-21,0,21]){
  k.box(x,4,7,17,60,13,paper,4);
  k.box(x,34,8,13,12,9,x?blue:red,2);
  k.mark(x,20,14,14,7,x?aqua:orange);
 }
 k.box(0,-15,14,73,37,9,blue,4,'cloth');
 for(const s of sides)k.box(s*29,-15,18,6,38,4,sky,1);
 cross(k,0,-15,19,12,paper);
}
function clock(k){
 k.loop(0,45,11,4,0,8,brass,14);
 k.box(0,36,0,17,8,15,gold,2);
 vessel(k,[[-10,31,walnut],[-7,35,brass],[4,35,gold],[8,33,gleam],[9,29,brass],[7,28,paper]],24);
 ticks(k,0,0,8,25,12,black);
 k.dash(0,0,-14,10,8.5,4,black);k.dash(0,0,11,19,9.1,3,indigo);
 k.disk(0,-13,8,6,1,brass,10);k.dash(0,-13,3,-16,9,1.4,red);
 k.disk(0,0,10,4,2,red,10);
}
function cufflinks(k){
 for(const s of sides){
  const x=22*s,y=6*s;
  k.box(x,y-13,0,11,44,10,brass,4);
  k.box(x,y-31,0,32,9,11,gold,4);
  vessel(k,[[-5,14,brass],[2,19,gold],[8,19,gleam],[10,15,brass],[12,12,indigo]],10,x,y);
  k.panel([[x-9,y],[x,y-10],[x+9,y],[x,y+10]],13,2,gold,.6);
  k.disk(x,y,15,4,3,ice,8);
 }
}
function pen(k){
 turn(k,[[-51,1.2,black],[-40,6,gold],[-37,5,gleam],[-30,7,walnut],[-26,8,gold],
  [15,8,brass],[17,10,gleam],[22,10,gold],[24,10,black],[47,10,indigo],[51,7,gold]],10);
 k.box(0,33,10,4,29,3,gold,1);k.disk(0,20,12,3,2,gleam,8);
 k.box(-2,-3,8,2,34,1,gleam);
 // Fitted leather sleeve under the pen with inset velvet and a clasp.
 k.box(0,-1,-10,30,110,8,walnut,5,'cloth');
 k.box(0,-1,-6,23,104,2,wine,3,'cloth');
 for(const x of sides)k.box(x*14,-1,-5,2,99,5,brass);
 k.box(0,-5,7,29,10,4,oak,2);
 k.disk(0,-5,10,3,2,gold,8);
}
function trauma(k){
 k.box(0,0,0,105,68,24,oak,10,'cloth');k.box(0,0,12,99,63,10,orange,8,'cloth');
 for(const s of sides){
  k.box(s*45,0,16,12,49,11,red,4);
  k.box(s*30,0,17,10,68,8,graphite,1);
  k.box(s*30,-8,22,16,15,5,silver,3);
  k.mark(s*30,-8,25,10,7,black);
  k.box(s*19,39,0,7,16,8,black,1);
 }
 k.box(0,45,0,42,6,8,black,2);
 k.box(0,0,18,39,38,6,paper,5);cross(k,0,0,21.4,14,red);
}
function responder(k){
 k.box(0,0,0,78,91,24,graphite,8);
 k.box(0,0,13,73,85,11,emerald,7);
 k.box(0,18,19,56,32,5,paper,5);
 cross(k,-13,18,22,11,red);
 for(const y of [11,18,25])k.mark(12,y,22,18,3,graphite);
 for(const s of sides){
  k.box(17*s,-18,19,28,35,7,gold,5);
  k.box(17*s,-18,24,12,25,8,black,3);
  k.box(41*s,0,2,9,48,17,graphite,2);
 }
}
export const field15Models={
 'pass-mill-paymasters-office':[0.435,.41,paymaster],
 'pass-quarry-dust-clinic':[0.401,-.58,dust],
 'supply-specimen-rack':[0.518,.19,rack],
 'pass-mill-recovery-ward':[0.39,-.83,ward],
 'pass-quarry-haul-garage':[0.411,.33,k=>pass(k,false)],
 'l-lamp':[0.453,-.27,lamp],
 'supply-radiator-core':[0.602,.18,radiator],
 'aid-long-haul-serum':[0.407,-.32,serum],
 'pass-blackpine-trail-garage':[0.397,.8,trail],
 'supply-wound-staples':[0.424,.28,staples],
 'l-musicbox':[0.463,-.17,music],
 'aid-second-wind-vial':[0.375,.26,vial],
 'pass-blackpine-germination-lab':[0.409,-.49,germination],
 'supply-pulse-reader':[0.419,.29,reader],
 'supply-listening-dish':[0.544,-.64,dish],
 'supply-starter-battery':[0.569,.23,battery],
 'aid-clinic-refill-kit':[0.469,-.3,refill],
 'supply-railway-chronometer':[0.401,.28,clock],
 'aid-transit-trauma-pack':[0.555,.15,trauma],
 'supply-gold-cufflinks':[0.362,-.31,cufflinks],
 'supply-gilded-pen':[0.402,-.76,pen],
 'pass-blackpine-crew-dormitory':[0.409,-.23,k=>pass(k,true)],
 'pass-quarry-screen-controls':[0.394,.64,screener],
 'aid-triage-responder':[0.514,.32,responder]
};
