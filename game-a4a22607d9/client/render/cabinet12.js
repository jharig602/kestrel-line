// Loose keepsakes use the silhouette of their story object, even where
// an older item ID still describes its former trade good.
import {vessel,stroke} from './retailPickups.js';
import {turn} from './reservePickups.js';
const ink=0x121c24,coal=0x303336,iron=0x525d66,tin=0x94a6a9,steel=0xd3e1e4;
const brass=0xb27532,gold=0xf3b843,honey=0xffdf86,amber=0xe87a20;
const oak=0x6e3620,bark=0x40241d,leather=0xa4562e,wheat=0xd49a51;
const cream=0xe9dcb7,white=0xfff5de,red=0xbf3424,wine=0x731f2d,rose=0xf7947a;
const night=0x24335d,blue=0x265591,cyan=0x48b7cb,ice=0xbbe4ec,teal=0x146463;
const both=[-1,1],tau=Math.PI*2;

function receiver({box,disk,stud,tape}){
 box(0,0,0,106,68,27,coal,7);
 box(0,0,13,104,66,6,brass,6);
 box(0,0,16,99,61,3,teal,5);
 box(-23,0,18,43,50,3,ink,6);
 for(let i=-3;i<=3;i++)box(-23,i*6,20,39-1.2*i*i,2,2,wheat);
 box(22,13,18,41,19,4,ink,2);
 box(22,13,21,36,14,3,0x86d4af,1,'glass');
 for(let i=0;i<9;i++)box(6+i*4,17,23,1,i%2?4:7,1,oak);
 tape(28,5,25,21,24,2,1,red);
 for(const x of [13,34]){
  disk(x,-11,20,10,7,ink);disk(x,-11,24,8,4,gold);
  tape(x,-11,x+2,-5,27,2,1,oak);
 }
 box(-29,36,0,21,6,16,iron,2);
 tape(-29,36,6,51,0,3,3,steel);
 box(23,35,0,17,5,13,red,2);
}
function cab(k){
 const {box,tape}=k;
 turn(k,[[-43,21,ink],[-41,25,brass],[-35,25,gold],[-31,19,brass],[-23,15,night],
 [-19,18,0x7751ab],[0,20,0xc688ed],[17,17,0xe7beff],[19,20,brass],[24,21,gold],
 [28,17,brass],[33,12,coal],[39,11,brass],[40,15,ink],[44,15,gold]],14);
 for(const s of both){
  tape(17*s,-30,24*s,24,4,5,6,brass);
  tape(15*s,-22,13*s,20,14,3,4,honey);
  tape(20*s,21,15*s,53,0,3,3,iron);
 }
 box(0,53,0,33,3,4,steel);
 box(0,31,13,16,4,4,ink,1);
 tape(-7,-13,-8,8,19,3,2,white);
}
function enamel(k){
 const {panel,stud,box}=k;
 const crest=[[0,-49],[40,-27],[40,37],[0,48],[-40,37],[-40,-27]];
 for(const [r,z,c] of [[1,0,brass],[.95,4,honey],[.87,6,teal]]){
  panel(crest.map(([x,y])=>[x*r,y*r]),z,z?3:11,c,1);
 }
 box(-6,0,8,47,12,3,white);
 panel([[5,-20],[29,0],[5,20]],8,3,white);
 for(const s of both){
  stud(0,s*33,8,3,iron);box(s*21,23,8,14,3,2,gold);
 }
 box(18,-27,7,7,2,1,brass);
}
function skillet(k){
 const {box,loop,disk}=k;
 box(0,45,2,16,63,8,ink,5);box(0,49,6,10,42,3,iron,4);
 loop(0,79,8,4,2,8,coal);
 box(0,-53,6,29,10,8,coal,4);
 vessel(k,[[0,39,ink],[4,41,coal],[12,47,iron],[14,47,ink],[14,43,tin],[5,38,coal]],20,0,-9);
 for(const x of [-10,10]){
  const wave=[[x-2,-36],[x+2,-24],[x-3,-8],[x+2,6],[x,18]];
  stroke(k,wave,8,15,5,wine);
  stroke(k,wave,11,13,3,red);
  stroke(k,wave.map(([a,b])=>[a-3,b]),13,4,2,rose);
  stroke(k,wave.map(([a,b])=>[a+4,b]),13,2,2,wheat);
 }
 for(const s of both)disk(5*s,25,9,3,4,steel,8);
}
function rye({box,dash}){
 box(0,0,0,101,52,25,oak,5);
 for(const z of [-8,-3,2,7,12])box(0,0,z,104,54,4,wheat,3);
 box(-9,0,0,43,57,31,leather,3);
 box(-9,0,16,36,45,2,cream,2);
 dash(-9,-16,-9,15,17.2,2,brass);
 for(const s of both){
  for(let j=-2;j<=1;j++)dash(-9,j*6,-9+s*9,j*6+6,17.3,4,oak);
  for(let j=0;j<12;j++){
   const x=(36+(j*7%13)-5)*s,y=-20+(j*13%40);
   dash(x,y,x+3*s,y+4,14.2,2,j%3?oak:cream);
  }
 }
}
function towel({box}){
 for(let j=0;j<3;j++)box(j*2-2,j*2-2,7*j,86,110,8,j===1?tin:cream,4,'cloth');
 box(2,2,18,85,109,3,white,3,'cloth');
 for(const s of both){
  for(const d of [-5,0,5]){
   box(s*31+d,2,20, d?2:8,106,1,night);
   box(2,s*40+d,20.7,83,d?2:8,1,night);
  }
  for(const n of [7,20]){
   box(n*s,2,20,3,105,.8,blue);box(2,n*s,20.6,82,3,.8,blue);
  }
 }
 for(let x=-37;x<=39;x+=5)box(x,-55,15,3,10+(x%3),4,cream);
}
function signalInk(k){
 const {box,disk}=k;
 box(0,0,0,80,80,29,cyan,14,'glass');
 box(0,0,15,76,76,9,0x1950a1,14,'glass');
 k.panel([[-17,-19],[0,-36],[17,-19],[0,-2]],21,3,honey);
 disk(0,-19,23,7,3,blue);
 vessel(k,[[18,24,night],[26,22,cyan],[29,18,night],[33,19,gold],[45,19,brass],[47,17,honey]],16,0,17);
 disk(0,17,48,13,3,gold);disk(0,17,50,7,2,honey);
 box(-29,7,20,4,34,2,ice,1);
}
function muffin(k){
 const {box,tape,stud,disk}=k;
 vessel(k,[[0,29,oak],[20,35,wheat],[21,40,oak],[30,42,leather],[39,37,amber],[45,26,wheat],[47,12,gold]],16);
 for(let i=0;i<10;i++){
  const t=i*tau/10,r=i%2?18:29;
  stud(r*Math.cos(t),r*Math.sin(t),i%2?45:42,5+i%3,0x482543);
 }
 for(const s of both)tape(25,-18,23+10*s,-56,45,13,3,blue);
 disk(25,-20,46,16,4,night);disk(25,-20,49,13,4,0x427ed4);stud(25,-20,53,8,gold);
 box(25,-20,56,2,8,1,oak);
}
function bear(k){
 const {disk,stud,tape}=k;
 const plush=(x,y,r,h,c)=>vessel(k,[[0,r*.63,oak],[7,r,c],[h*.8,r*.91,c],[h,r*.57,c]],12,x,y,'cloth');
 for(const s of both){
  plush(22*s,40,12,21,leather);disk(22*s,40,21,7,2,wheat);
  plush(30*s,-7,13,24,leather);plush(20*s,-36,16,27,oak);disk(20*s,-36,27,10,3,wheat);
 }
 plush(0,-12,25,31,leather);plush(0,22,29,38,wheat);
 for(const s of both){stud(11*s,27,39,4,ink);tape(0,0,11*s,-7,34,9,4,wine);}
 disk(0,14,40,10,4,cream);stud(0,16,44,5,ink);
 for(let i=0;i<4;i++)tape(13+i*3,42-i*2,8+i*3,37-i*2,34,1.7,2,steel);
}

function pitlamp(k){
 turn(k,[[-49,18,iron],[-46,22,brass],[-39,22,gold],[-35,19,brass],[-26,19,ink],[-22,16,gold],
 [-18,14,amber],[4,14,honey],[6,19,brass],[9,19,gold],[10,15,ink],[36,15,coal],[39,19,brass],[43,19,gold],[46,10,oak]],16);
 k.loop(0,53,10,3,0,5,brass);
 for(const s of both)k.box(15*s,-5,7,3,62,4,gold);
 for(let i=0;i<6;i++)k.box(0,13+i*4,15,20,1,1,tin);
 for(let i=-2;i<=2;i++)k.box(4*i,23,15.4,1,23,1,iron);
 k.box(-5,-7,14,4,17,2,white,2);
}
function morse({box,stud,disk,tape}){
 box(0,0,0,112,61,13,bark,6);box(0,0,7,109,57,6,oak,5);
 box(-12,0,11,68,45,5,brass,5);
 for(const s of both){
  disk(-40,s*16,15,8,5,gold);stud(-40,s*16,20,5,iron);
  tape(-34,s*14,-16,s*6,15,5,4,honey);
  box(-4,s*11,18,14,12,14,gold,3);
 }
 box(0,0,24,83,9,7,gold,2);
 box(-4,0,28,7,39,6,tin,1);stud(-4,0,31,6,ink);
 disk(35,0,28,16,9,ink);disk(35,0,33,12,5,coal);
 stud(-29,0,29,6,honey);
}
function spool(k){
 turn(k,[[-32,34,oak],[-31,38,wheat],[-24,38,brass],[-23,27,oak],[23,27,leather],[24,38,oak],[31,38,wheat],[32,34,brass]],16);
 for(let i=-5;i<=5;i++)k.tape(-24,i*4-1,24,i*4+1,26,3.1,3,i%3?0xe57f41:0xb45325);
 k.box(0,0,29,10,47,3,cream,1);
 stroke(k,[[19,-10],[42,-12],[54,3],[46,19]],13,3,4,amber);
}
function scale(k){
 const {box,disk,tape}=k;
 box(0,-12,0,77,78,16,night,10);
 box(0,-14,9,69,65,13,iron,9);
 disk(0,-17,16,28,7,tin,18);disk(0,-17,20,25,4,cream,18);
 for(let i=-4;i<=4;i++){
  const x=Math.sin(i*.55),y=Math.cos(i*.55);
  tape(17*x,17*y-17,23*x,23*y-17,23,2,1,ink);
 }
 tape(0,-17,12,-3,24,3,2,red);disk(0,-17,25,4,2,ink);
 box(0,20,0,68,18,16,iron,4);
 k.panel([[-35,14],[35,14],[55,50],[-55,50]],7,16,tin,3);
 box(0,49,15,111,6,6,steel,2);
}
function oil(k){
 turn(k,[[-38,13,night],[-29,23,teal],[-15,26,teal],[5,25,0x3e978d],[15,13,teal],[18,11,honey],[20,11,gold],[30,8,coal],[32,7,tin],[36,11,oak],[45,10,leather],[49,5,wheat]],16);
 k.box(0,-13,25,35,17,3,cream,2);
 k.tape(-13,-13,13,-13,27,6,2,oak);
 k.tape(-14,-23,-10,0,21,3,3,ice);
 for(const s of both)k.box(5*s,25,8,2,8,1,iron);
}
function mug(k){
 k.loop(38,0,19,6,19,10,night,14);
 vessel(k,[[0,25,oak],[4,30,wheat],[8,31,cream],[13,32,blue],[39,34,0x82aec9],[43,34,cream],
 [45,33,white],[45,29,cream],[42,29,wheat],[38,29,bark],[37,25,0x351d14]],20);
 stroke(k,[[-19,8],[-14,15],[-7,18]],40,3,1,wheat);
}
function samples(k){
 k.box(0,0,0,93,71,20,tin,5);k.box(0,0,10,87,65,5,coal,4);
 for(let i=-2;i<=2;i++){
  const x=i*16,c=i%2?0x058974:teal;
  k.box(x,0,13,14,60,5,ink,3);
  k.box(x,-4,17,11,46,9,ice,4,'glass');
  k.box(x,-17,22,10,18,2,i?night:blue,3);
  k.box(x,2,22,11,16,3,white);
  k.box(x,21,18,13,11,13,c,2);
  k.box(x-3,-9,24,1,28,1,steel);
  for(let j=0;j<i+3;j++)k.box(x-3+j*1.45,2,24,1,8,1,ink);
 }
}
function core(k){
 k.box(-10,0,2,79,63,16,night,4);k.box(-10,0,11,78,61,4,iron,3);
 k.box(-10,0,14,51,46,3,cream);
 for(let i=-1;i<=1;i++)k.box(-10,i*12,16,34,4,1,ink);
 k.box(-10,21,17,76,8,2,amber);
 for(const x of [36,50])turn(k,[[-24,6,brass],[-22,6,gold],[-20,5,oak],[-18,6,brass],[7,6,honey],[9,6,brass],[10,5,ink],[19,5,coal],[25,2,tin]],10,x);
}
function powder(k){
 k.box(0,0,0,77,92,31,cream,5);
 k.box(0,0,16,75,91,3,0x77a4c7,3);
 k.box(0,40,19,76,8,2,night);
 k.box(0,-36,19,76,9,2,iron);
 for(let i=0;i<6;i++){
  const a=i*tau/6;
  k.disk(19*Math.cos(a),19*Math.sin(a),20,10,4,i%2?white:cream);
 }
 k.disk(0,0,23,11,6,teal);k.disk(0,0,26,9,2,cyan);
}
function crown(k){
 k.box(0,-12,0,79,28,14,wine,6);
 for(const x of [-20,20])k.disk(x,7,1,19,9,wine);
 for(let i=-2;i<=2;i++){
  const x=i*17,y=42-6*Math.abs(i),u=x*1.34;
  k.panel([[x-12,-10],[x+12,-10],[u,y]],4,13,gold,1.4);
  k.stud(u,y,8,5,honey);
  k.disk(x*1.13,5,11,6,4,i%2?blue:red);
 }
 k.box(0,-15,10,87,12,6,brass,3);
 k.box(0,-22,13,85,6,4,honey,2);
 for(let i=-3;i<=3;i++)k.stud(i*12,-15,14,4,i%2?cream:teal);
}
function snowScene(k){
 for(const s of both){
  const x=s*11,y=s*5;
  k.box(x,-14,38,4,11,3,oak);
  for(let i=0;i<3;i++){
   const r=13-i*2,b=y-12+i*10;
   k.panel([[x-r,b],[x+r,b],[x,b+14]],38+i,3,night);
   k.panel([[x-r+1,b+3],[x+r-1,b+3],[x,b+14]],39+i,3,white);
  }
 }
 k.box(0,-19,39,43,7,4,white,3);
 for(const [x,y] of [[-23,11],[23,12],[-9,23],[2,26],[0,6]])k.stud(x,y,38,2,white);
}
function globe(k){
 k.disk(0,-38,4,16,8,bark);
 k.box(0,-42,12,72,20,27,oak,5);
 k.box(0,-47,25,76,7,5,brass,2);
 k.box(0,-39,26,31,7,4,honey,2);
 vessel(k,[[0,26,night],[12,37,blue],[25,39,cyan],[32,35,ice],[36,31,blue]],20,0,0,'glass');
 snowScene(k);
}
function salts(k){
 turn(k,[[-38,17,teal],[-35,23,ice],[17,23,0x29a49f],[24,15,tin],[26,19,ice],[37,19,white]],16);
 k.box(0,-9,22,34,33,4,night,4);
 for(let j=0;j<3;j++)k.box(0,j*6-18,24,24-j*4,2,2,white);
 k.box(0,2,24,18,4,2,cream);
 for(let x=-12;x<=12;x+=4)k.box(x,31,Math.sqrt(361-x*x),2,8,1,tin);
}
function clock(k){
 k.loop(0,44,9,3,2,6,brass);
 vessel(k,[[-11,36,ink],[-8,42,coal],[4,42,iron],[8,39,brass],[8,34,honey],[6,33,cream]],24);
 for(let i=0;i<12;i++){
  const a=tau*i/12,x=Math.sin(a),y=Math.cos(a);
  k.tape(25*x,25*y,31*x,31*y,7,i%3?2:4,1,ink);
 }
 k.tape(0,0,-17,11,8,5,2,ink);k.tape(0,0,18,18,10,3,2,ink);
 k.tape(-4,5,14,-21,12,1.6,1,red);k.stud(0,0,13,4,brass);
}
function paste(k){
 k.panel([[-19,-48],[19,-48],[13,28],[-13,28]],0,18,cream,3);
 k.box(0,-46,0,41,6,14,tin,1);
 k.box(0,29,0,21,11,18,white,3);
 k.box(0,40,0,23,15,22,tin,2);
 k.tape(-13,-15,12,3,10,15,2,wine);
 k.tape(-10,-8,11,7,12,3,2,rose);
 for(let i=-2;i<=2;i++)k.box(4*i,40,11,1,12,1,ice);
}
function scent(k){
 k.box(0,-8,0,66,63,31,night,9,'glass');
 k.box(0,-8,16,57,55,7,blue,8,'glass');
 k.box(-24,-10,20,4,35,2,cyan,1);
 k.box(0,26,0,22,13,26,gold,3);
 k.box(0,39,0,45,20,30,brass,8);
 k.box(0,42,15,27,8,5,gold,3);
 k.box(0,30,13,34,4,3,honey,1);
 k.box(0,-10,20,33,32,3,night,3);
 for(const y of [-16,-4])k.loop(0,y,7,2,22,2,gold,10);
}
function key(k,id){
 const hotel=id.includes('resort'),c=hotel?white:steel;
 const r=hotel?21:20;
 k.loop(-31,0,r,10,0,8,hotel?0xfd6276:0x61c5fc,6);
 k.box(12,0,0,67,17,8,c,2);
 k.box(10,3,4,59,3,2,white);
 k.box(-11,0,0,6,19,10,c,1);
 for(let i=0;i<4;i++){
  const h=(hotel?[4,11,7,12]:[10,5,12,6])[i];
  k.box(17+i*7,-4-h*.5,0,6,h,8,c);
 }
 k.loop(-48,0,9,2,6,3,steel,12);
 if(hotel){
  k.panel([[-77,0],[-62,-23],[-49,0],[-62,23]],0,6,steel,1);
  k.stud(-62,0,3,8,red);
 }else{
  k.box(-58,-4,0,25,48,6,cyan,3);
  k.box(-58,-11,4,18,21,2,white);
  for(let i=0;i<3;i++)k.box(-58,-16+5*i,6,10,2,2,ink);
 }
}
function chocolate(k){
 k.box(0,0,0,92,58,13,bark,3);
 for(let i=-1;i<=1;i++)for(const j of both){
  k.box(29*i,14*j,8,27,25,9,oak,4);
  k.box(29*i,14*j,13,17,16,2,0x55251c,2);
 }
 k.box(-38,0,2,23,61,24,steel,2);
 k.box(-42,0,3,17,62,26,red,2);
 k.box(-37,0,16,3,59,1,honey);
 k.panel([[-27,-26],[-10,-19],[-27,3]],15,2,white);
}
function orders(k){
 k.box(0,0,0,101,66,11,blue,2);
 for(const s of both)k.tape(0,3,48*s,-30,6,3,1,teal);
 k.panel([[-49,32],[-2,-4],[49,32]],7,2,ice);
 k.box(0,0,9,102,3,2,teal);
 k.box(0,0,9,3,67,2,teal);
 vessel(k,[[9,11,wine],[11,14,red],[14,12,wine],[15,10,red],[13,8,wine]],13);
 k.tape(-6,3,1,-3,15,3,2,rose);k.tape(1,-3,6,5,15,3,2,rose);
}
function ampoule(k){
 turn(k,[[-47,10,ink],[-44,14,iron],[-36,14,coal],[-34,14,steel],[-31,14,amber],[-5,14,gold],
 [4,14,amber],[16,13,gold],[19,13,coal],[22,13,tin],[24,13,coal],[32,11,amber],[34,12,steel],[44,12,coal],[47,9,iron]],14);
 k.box(1,-16,13,15,16,3,white,1);
 k.box(1,-16,15,12,4,2,red);k.box(1,-16,15,4,12,2,red);
 k.tape(-7,-39,-7,6,13,2,2,ice);
}
function honeyJar(k){
 turn(k,[[-37,20,oak],[-32,26,amber],[-26,26,brass],[13,26,gold],[21,19,honey],[24,18,oak],[25,26,cream],[32,20,wheat],[37,21,white]],12);
 k.box(0,-5,25,31,28,4,cream,4);
 for(const s of both){
  k.stud(s*6,-1,27,5,tin);k.tape(0,29,s*18,16,21,3,3,oak);
 }
 k.disk(0,-6,29,6,3,amber,8);k.box(0,-7,31,12,3,1,bark);
 k.box(-17,-8,20,3,24,3,honey);
}
function rangefinder(k){
 k.box(0,0,0,112,65,35,tin,6);
 k.box(0,-2,16,113,47,10,ink,4,'rubber');
 k.box(0,24,17,109,16,6,steel,3);
 k.box(33,23,21,25,12,3,ink,2);
 k.box(32,23,23,15,7,2,teal);
 for(const s of both)k.box(38*s,35,4,18,11,21,iron,2);
 k.stud(-40,16,21,5,red);
 for(let j=0;j<5;j++)k.box(-49+j*4,-6,21,2,29,2,iron);
 vessel(k,[[19,29,iron],[23,29,steel],[25,26,ink],[36,26,coal],[39,24,tin],[39,20,ink],[36,16,night],[38,11,teal],[39,7,night]],18,5,-5);
 k.stud(0,1,40,4,cyan);
}
function egg(k){
 vessel(k,[[0,25,brass,30,-5],[6,33,gold,44,1],[17,36,teal,48,2],[28,32,cyan,43,2],[33,30,blue,34]],18);
 // Three snow-covered buildings and the lit clock tower behind them.
 for(const x of [-15,0,15]){
  const y=x?0:10;
  k.box(x,y/2-8,34,14,17+y,3,x?teal:brass);
  k.panel([[x-10,y],[x+10,y],[x,y+(x?9:16)]],35,3,white);
  for(const s of both)k.box(x+s*3,-9,36,3,6,2,honey);
 }
 k.stud(0,4,36,4,honey);
 k.box(0,-17,35,43,5,3,ice,2);
 for(const s of both){
  k.tape(10*s,-27,23*s,-19,35,3,3,gold);
  k.tape(9*s,25,19*s,14,35,3,3,gold);
 }
 k.box(0,-41,10,41,10,14,brass,3);
 k.box(0,-44,18,52,7,9,gold,2);
 k.loop(0,55,7,3,11,6,brass);
 k.box(0,45,12,12,10,10,gold,2);
}
function kestrel(k){
 k.box(0,-32,9,43,16,18,oak,3);k.box(0,-29,18,38,4,4,brass);
 for(const s of both){
  const wing=[[4,2],[45,24],[68,31],[49,-5],[14,-12]].map(([x,y])=>[s*x,y]);
  k.panel(s===1?wing.reverse():wing,9,9,brass,2);
  for(let j=0;j<5;j++)k.tape(s*(11+j*6),4+j*3,s*(15+j*10),-10+j*4,15,4,3,j%2?wheat:oak);
  k.tape(5*s,6,64*s,29,17,4,4,honey);
  k.tape(4*s,-10,8*s,-29,12,6,5,brass);
 }
 vessel(k,[[0,10,oak,24],[12,15,brass,25],[24,8,wheat,16]],12);
 k.disk(1,20,21,11,13,brass);
 k.panel([[7,26],[5,17],[18,19]],26,4,gold);
 k.stud(3,23,29,3,ink);
}
export const cabinetModels={
 'st-mask':[.425,-.16,receiver],
 'st-medal':[.443,.34,cab,-.074],
 'st-cookie':[.421,.33,enamel],
 'st-bacon':[.531,-.82,skillet],
 'l-rye':[.381,.24,rye],
 'supply-check-tea-towel':[.438,-.23,towel],
 'st-mug':[.326,.32,signalInk],
 'st-muffin':[.357,.21,muffin],
 'st-bear':[.441,.28,bear],
 'l-pitlamp':[.43,-.47,pitlamp],
 'st-shades':[.428,.19,morse],
 'st-wolf':[.396,-.32,spool],
 'supply-baking-scale':[.46,.11,scale],
 'supply-scented-oil':[.34,.24,oil],
 'supply-stoneware-mug':[.359,-.45,mug],
 'l-culture':[.38,.12,samples],
 '10mm-core':[.349,.26,core],
 'supply-laundry-powder':[.428,-.24,powder],
 'st-crown':[.37,-.2,crown],
 'st-globe':[.382,.23,globe],
 'l-salts':[.343,-.51,salts],
 'l-railclock':[.419,-.22,clock],
 'supply-juniper-toothpaste':[.34,.38,paste],
 'l-scent':[.33,-.24,scent],
 'pass-resort-north-loft':[.369,-.42,key],
 'pass-relay-monitoring-room':[.364,.32,key],
 'l-chocolate':[.357,-.33,chocolate],
 'l-orders':[.398,.15,orders],
 'med-dawn':[.343,-.55,ampoule],
 'l-honey':[.362,.23,honeyJar],
 'l-camera':[.442,-.21,rangefinder],
 'l-egg':[.345,.19,egg],
 'l-kestrel':[.465,-.12,kestrel]
};
