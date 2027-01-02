// Loose garage parts, field supplies and small valuables. Keep the profile,
// colour code and stamped marks of each item's inventory portrait.
import {vessel,stroke} from './retailPickups.js';
import {turn} from './reservePickups.js';
const ink=0x111b22,coal=0x272b35,iron=0x4a5661,slate=0x667783,tin=0x93a8b3,steel=0xd1dce2;
const cream=0xf2e6cc,white=0xfffcef,honey=0xffdb7e,gold=0xeda43b,brass=0xb7702a,copper=0xd98b53;
const rust=0x97472e,wine=0x80232b,red=0xd83325,oak=0x794329,tan=0xb67243,leather=0x8f5636;
const navy=0x164368,teal=0x167977,sky=0x72dce3,pine=0x435634,green=0x089464;
const pair=[-1,1],tau=2*Math.PI;
function circle(n,part){
 for(let j=0;j<n;j++){
  const a=tau*j/n;
  part(Math.cos(a),Math.sin(a),j);
 }
}
function ammunition(k,id){
 const wide=id==='50-ball',p=wide?11:8;
 k.box(-10,0,0,78,74,36,ink,4);
 for(const s of pair){
  k.box(-10,29*s,18,78,13,4,brass,1);
  k.box(-10,34*s,20,76,3,2,honey);
 }
 // Raised stencil numerals on the black carton, plus a loose round.
 const segs=[[-4,10,4,10],[5,10,5,0],[5,0,5,-10],[-4,-10,4,-10],[-5,0,-5,-10],[-5,10,-5,0],[-4,0,4,0]];
 const text=wide?['02563','012345']:['01236','02563','012'];
 text.forEach((chars,j)=>{
  const x=-9+17*(j-(text.length-1)/2);
  for(const s of chars){
   const [a,b,c,d]=segs[s];k.tape(x+a,b+4,x+c,d+4,19,3,2,cream);
  }
 });
 k.mark(-11,-16,18.4,45,4,copper);
 turn(k,[[-38,p,brass],[-36,p+1,honey],[-34,p-1,brass],[-31,p-1,oak],[-30,p,gold],
   [15,p,copper],[16,p,honey],[17,p*.84,brass],[24,p*.84,oak],[33,p*.63,rust],[39,wide?5:2,copper]],12,38);
 k.box(38,-20,-11,p*2-4,19,14,ink,2);
}
function beaconCoil(k){
 k.box(0,0,0,46,84,46,ink,6);
 for(const s of pair)k.box(0,s*34,0,58,11,55,iron,3);
 for(let j=-4;j<=4;j++){
  k.box(0,j*6.6,0,63,6,56,j%2?copper:brass,2);
  k.box(0,j*6.6+1,28,60,2,2,honey);
 }
 turn(k,[[39,9,slate],[43,10,tin],[48,8,teal],[52,5,sky]],10);
 for(const x of [-15,15])k.box(x,-45,0,6,12,7,gold);
}
function axle(k){
 // Hollow bellows with broad mounting flanges and a steel retaining band.
 const profile=[[-39,34,iron],[-37,37,steel],[-32,37,tin],[-31,35,coal]];
 for(let j=0;j<5;j++){
  const y=-31+12*j,r=34-j*4;
  profile.push([y+4,r-8,ink],[y+9,r,iron],[y+11,r,slate]);
 }
 profile.push([34,11,ink],[36,12,tin],[40,12,steel],[40,8,iron],[35,8,ink]);
 turn(k,profile);
 k.box(0,-35,36,12,7,4,iron,1);k.mark(1,-35,38.5,4,6,cream);
}
function starter(k){
 k.box(-8,-5,0,66,44,38,coal,10);
 k.box(-12,19,1,44,16,32,0xb85330,4);
 for(const x of [-36,16])k.box(x,-4,0,6,52,42,tin,1);
 for(let i=-2;i<=2;i++)k.box(i*8-9,-6,19,3,32,2,iron);
 k.box(26,-4,0,24,24,22,slate);
 k.disk(36,-5,10,17,13,iron);
 circle(10,(x,y)=>k.tape(36+13*x,-5+13*y,36+21*x,-5+21*y,14,6,6,steel));
 k.loop(36,-5,12,5,19,5,tin);k.disk(36,-5,18,7,3,ink);
 for(const s of pair)k.box(s*14-10,28,0,6,9,9,brass);
}
function ampoule(k){
 turn(k,[[-48,9,brass],[-45,12,honey],[-38,12,brass],[4,12,0xbc6815],[6,12,gold],
 [15,12,cream],[22,7,steel],[24,6,honey],[27,5,tan],[31,6,cream],[46,4,tin],[49,2,white]]);
 k.tape(-4,-38,-4,9,11.4,3,1.6,white,'glass');
 k.tape(-2,30,-2,46,5,2,1,white);
 k.mark(3,10,12.3,9,3,red);
}
function brooch(k){
 for(const s of pair)for(const t of pair){
  const wing=[[4,6],[22,14],[43,17],[54,13],[55,6],[48,0],[30,-3],[11,0]];
  const shape=wing.map(([x,y])=>[x*s,(y+5+(t>0?.31:.12)*x)*t]);
  if(s*t>0)shape.reverse();
  k.panel(shape,0,8,gold,1);
  k.panel(shape.map(([x,y])=>[s*29+(x-s*29)*.82,t*16+(y-t*16)*.73]),4,3,green,.5);
  k.tape(13*s,t*11,44*s,t*(t>0?26:16),6,2,1,honey);
 }
 for(let j=0;j<8;j++){
  const x=-j*j*.31,y=-7-j*6;
  k.disk(x,y,0,6-j*.35,8,brass,6);
  k.stud(x,y,4,4-j*.22,green);
 }
 k.disk(0,8,3,10,11,gold);k.disk(0,8,10,7,6,teal,8);
 for(const s of pair)k.stud(s*5,19,2,4,honey);
}
function mirror(k){
 const p=[[-38,-10],[-26,-25],[21,-23],[39,-11],[39,8],[28,24],[-24,24],[-39,10]];
 k.panel(p,0,23,wine,4);
 k.panel(p.map(([x,y])=>[x*.91,y*.89]),11,6,ink,1);
 k.panel(p.map(([x,y])=>[x*.83,y*.79]),14,3,steel,.7,'glass');
 k.tape(-26,-8,-7,17,16,6,1,white);k.tape(-15,-12,1,11,16,2,1,white);
 k.tape(25,-14,57,-36,0,16,18,coal);k.box(55,-35,0,14,15,17,iron,3);
}
function rotor(k){
 vessel(k,[[0,36,iron],[4,41,slate],[21,42,tin],[24,40,steel],[24,34,tin]],20);
 circle(8,(u,v)=>{
  k.disk(29*u,29*v,24,9.6,3,copper,10);
  k.disk(29*u,29*v,25.8,6.7,1,ink,10);
 });
 k.disk(0,0,25,14,6,iron,8);k.loop(0,0,9,3,29,5,steel,10);
}
function antibiotic(k){
 turn(k,[[-37,20,oak],[-33,23,brass],[23,23,oak],[28,19,copper],[29,14,brass],
 [34,13,oak],[34,20,iron],[45,20,pine],[47,18,0x808f6b]]);
 turn(k,[[-26,23.4,cream],[-20,23.4,cream],[-15,23.4,pine],[15,23.4,cream]]);
 for(let i=-2;i<=2;i++)k.box(i*6,39,Math.sqrt(400-i*i*36),2,9,2,coal);
 k.box(0,0,23.5,16,5,2,green);k.box(0,0,23.7,5,16,2,green);
 k.tape(-10,18,-8,26,21.4,4,2,honey);
}
function belt(k){
 for(const s of pair){
  k.loop(s*22,0,26,7,0,17,ink,16);
  k.loop(s*22,0,25,2,8,2,slate,16);
  k.box(0,s*21,0,48,8,15,coal);
 }
 k.box(0,20,0,21,12,19,pine,1);
 for(let j=-2;j<=2;j++)k.mark(j*4,20,9.7,2,8,honey);
}
// Bow shapes and tags mirror the three inventory keys. The safe key has
// the engraved R, and the two reserve keys carry the stamped locker tag.
function key(k,id){
 const safe=id==='key-registry',ranger=id.startsWith('pass-blackpine');
 const metal=safe?gold:steel,n=safe?16:ranger?6:10;
 k.box(17,0,0,68,14,10,metal,2);
 k.box(15,3,5,65,3,2,safe?honey:white);
 for(let i=0;i<4;i++){
  const d=(safe?[6,12,6,9]:ranger?[7,13,11,5]:[11,5,9,13])[i];
  k.box(11+i*11,-6-d/2,0,7,d+2,9,metal);
 }
 k.loop(-32,0,25,8,0,12,safe?gold:ranger?cream:copper,n);
 if(safe){
  k.disk(-32,0,1,18,9,navy,16);
  stroke(k,[[-38,-11],[-38,11],[-26,11],[-24,6],[-26,1],[-37,1]],7,4,3,white);
  k.tape(-33,1,-23,-11,7,4,3,white);
 }else{
  const c=ranger?cream:teal;
  k.loop(-32,0,19,5,5,4,ranger?gold:tin,n);
  k.tape(-34,-14,-43,-37,6,4,4,gold);
  k.disk(-43,-40,3,15,10,c,8);
  k.mark(-43,-40,8.5,14,9,ink);
  for(const x of [-49,-46,-41,-37])k.mark(x,-41,9,1.5,6,c);
 }
}
function film(k){
 k.box(-4,-3,0,73,97,7,0x354b57,4);
 k.box(2,2,5,74,96,5,0x142d42,4);
 k.box(2,4,8,4,71,2,steel);
 for(let i=-3;i<=3;i++){
  const x=29-3*Math.abs(i),y=10*i;
  for(const s of pair){
   k.tape(2,y+6,s*x,y-3,8.4,4,2,sky);
   k.tape(s*x,y-3,s*x*.92,y-9,8.4,3,2,teal);
  }
 }
 k.box(25,-36,9,18,9,2,white);k.mark(27,-36,10.3,10,4,ink);
}
function rivets(k){
 k.box(0,-11,0,86,57,38,0xb75522,5);
 for(let i=0;i<6;i++){
  const x=-34+i*13.5,y=30+i%2*7;
  k.box(x,y-10,0,9,31,10,tin,1);
  k.disk(x,y+5,1,7,11,iron,10);k.stud(x,y+5,6,4,steel);
 }
 k.box(0,13,9,87,8,22,0xef8e30,1);
 k.box(0,-9,19,56,27,4,cream,4);
 for(const s of pair)k.mark(0,-9+s*5,21.3,36,4,ink);
 k.box(0,-33,19,84,3,2,brass);
}
function wayfinder(k){
 turn(k,[[-47,17,ink],[-42,20,coal],[-38,20,tin],[-36,17,iron],[1,17,ink],[3,21,coal],
 [8,21,iron],[10,19,brass],[12,19,0xff7009],[34,17,0xff8b0a],[38,14,gold],[39,10,honey]]);
 k.box(-17,-17,6,7,34,12,iron,2);
 for(let j=-2;j<=2;j++){
  const x=j*6;
  k.tape(x,12,x*.84,35,Math.sqrt(18**2-x*x),3,3,j===-1?white:honey,'glass');
 }
 for(let j=0;j<6;j++)k.box(0,-30+j*5,16,14,2,2,slate);
}
function wedge(k){
 // A single sloping rubber tread over a solid wedge.
 const left=[[-48,-21,0],[45,-21,0],[45,-21,33],[-48,-21,6]],right=left.map(([x,y,z])=>[x,-y,z]);
 k.face(left,rust);k.face([...right].reverse(),iron);k.join(right,left,coal);
 for(let j=0;j<13;j++){
  const x=-42+6.5*j;
  k.box(x,0,7+(x+48)*27/93,4,45,4,j%3?slate:tin,1);
 }
 k.box(33,0,36,24,12,6,leather,2);k.stud(27,0,40,4,gold);
 k.loop(50,0,9,4,37,5,copper,10);
}
function clutch(k){
 k.loop(0,0,49,15,0,13,coal,18);
 k.loop(0,0,44,2,7,2,iron,18);
 k.loop(0,0,35,25,0,9,slate,18);
 circle(8,(x,y,j)=>{
  k.stud(41*x,41*y,7,3,gold);
  k.tape(15*x,15*y,36*x,36*y,7,8,5,steel);
  if(j%2===0){
   k.tape(24*x+9*y,24*y-9*x,24*x-9*y,24*y+9*x,10,9,5,ink);
   for(const d of [-6,-2,2,6])k.tape(20*x+d*y,20*y-d*x,28*x+d*y,28*y-d*x,13,2,2,copper);
  }
 });
 k.loop(0,0,17,9,8,17,steel,12);k.loop(0,0,11,4,15,7,iron,8);
}
function folio(k){
 k.box(0,0,0,110,75,10,oak,4,'cloth');
 for(const j of [-1,0,1]){
  k.box(j*35,j*3,6,34,68,7,j===0?cream:tan,2);
  for(let i=-3;i<=3;i++)k.mark(35*j,3*j+i*9,9.8,28,1,0xb49264);
 }
 stroke(k,[[-49,-15],[-21,7],[4,-3],[23,11],[50,19]],11,4,2,teal);
 k.box(27,-10,11,22,7,3,red);k.box(27,-10,11.2,7,22,3,red);
 k.box(-40,18,10,14,18,2,navy);k.mark(-40,18,11.3,2,13,cream);
 k.panel([[-44,19],[-36,19],[-40,26]],12,1,white);
}
function tailLamp(k){
 k.box(0,0,0,110,56,29,coal,9);
 k.box(-10,0,11,85,53,17,wine,5);
 k.box(39,0,12,23,52,17,gold,6);
 for(let j=-3;j<=3;j++){
  k.box(-10,7*j,20,76,4,3,j%2?red:0xf0644d,1,'glass');
  k.box(39,7*j,21,16,4,3,j%2?cream:honey,1,'glass');
 }
 k.tape(-43,22,22,22,21,2,2,cream);
 for(const s of pair)k.stud(-11+s*36,0,21,2,steel);
}
function brake(k){
 // A crescent band with a machined inner web and raised fasteners.
 const point=(i,r)=>[r*Math.cos(i*.225),r*Math.sin(i*.225)];
 for(let i=-6;i<6;i++){
  k.panel([point(i,26),point(i,50),point(i+1,50),point(i+1,26)],0,19,coal);
  k.panel([point(i,20),point(i,34),point(i+1,34),point(i+1,20)],0,25,iron);
  k.panel([point(i,46),point(i,50),point(i+1,50),point(i+1,46)],10,3,rust);
 }
 for(let i=-5;i<=5;i++){
  const [x,y]=point(i,24);
  k.disk(x,y,13,4,3,steel,8);
 }
}
function lamp(k){
 k.box(-29,-42,0,39,10,13,tan,2);
 k.tape(-29,-40,-20,35,0,9,12,steel);
 k.tape(-20,35,22,20,0,9,12,iron);
 k.stud(-20,35,6,6,copper);
 vessel(k,[[-7,20,coal],[0,27,tan],[9,28,copper],[12,25,honey],[11,22,iron]],16,22,13);
 circle(6,(x,y)=>k.disk(22+15*x,13+15*y,13,6,4,white,8));
 k.disk(22,13,14,6,5,sky);
}
function alternator(k){
 vessel(k,[[0,33,ink],[4,38,tin],[12,38,iron],[14,35,copper],[20,35,brass],[22,38,tin],[32,38,slate],[38,34,steel]]);
 for(const s of pair){
  k.tape(20*s,12,38*s,22,15,14,26,tin);
  k.loop(38*s,22,10,5,16,30,steel,10);
 }
 circle(10,(x,y)=>k.tape(18*x,18*y,31*x,31*y,38,8,3,coal));
 k.disk(0,0,40,18,8,ink);k.disk(0,0,44,16,7,0xe88736);
 k.disk(0,0,48,10,5,slate);k.disk(0,0,51,6,4,steel,6);
}
function clamp(k){
 for(const s of pair){
  k.tape(s*9,-11,-s*21,22,s*3,10,6,steel);
  k.tape(-s*21,22,-s*23,35,s*3,8,7,iron);
  k.tape(-s*25,34,-s*11,41,s*3,10,8,coal);
  k.tape(s*8,-8,s*18,-53,0,13,15,0xb55437,'rubber');
  k.tape(s*10,-16,s*17,-49,8,3,2,copper);
  k.box(s*18,-53,0,13,5,15,iron);
 }
 k.disk(0,0,0,12,16,brass);k.disk(0,0,9,8,4,honey,8);
 k.tape(-5,-2,5,2,11,2,1,oak);
}
function chuck(k){
 k.loop(0,0,43,29,0,31,coal,18);
 k.loop(0,0,42,4,14,6,iron,18);
 k.loop(0,0,15,5,16,5,gold);
 circle(3,(x,y)=>{
  k.tape(x*13,y*13,x*37,y*37,17,22,9,tin);
  k.tape(x*13,y*13,x*29,y*29,24,18,6,steel);
  for(let j=0;j<3;j++){
   const h=15+5*j;
   k.tape(h*x-9*y,h*y+9*x,h*x+9*y,h*y-9*x,27,2,2,slate);
  }
 });
}
function hood(k){
 const face=[[-24,-49],[24,-49],[43,10],[34,39],[15,49],[-16,49],[-34,39],[-43,10]];
 k.panel(face,0,35,ink,7);
 k.panel(face.map(([x,y])=>[x*.93,y*.94]),12,24,0x37434b,5);
 k.box(0,15,24,68,38,11,slate,4);
 k.box(0,15,30,58,31,7,ink,4);
 k.box(0,15,34,49,22,3,0x154154,1,'glass');
 k.tape(-19,7,1,24,36,4,1,sky,'glass');
 for(const s of pair){
  k.stud(s*31,15,30,2,tin);
  k.box(s*36,3,2,9,12,17,0xef9245,2);
 }
 for(let j=0;j<4;j++)k.box(0,-10-j*8,24,38-j*3,4,2,ink);
}
function signet(k){
 k.loop(0,0,41,10,0,22,brass,20);
 k.loop(0,0,40,5,11,4,gold,20);
 for(const s of pair){
  k.tape(31*s,11,23*s,32,0,18,25,gold);
  for(let j=0;j<3;j++)k.loop((35-j*3)*s,8+j*6,4,2,14,3,honey,8);
 }
 k.box(0,29,1,51,36,38,gold,9);
 k.box(0,29,18,45,31,9,honey,7);
 k.box(0,29,22,40,26,8,wine,6,'glass');
 k.box(0,29,25,30,19,5,0xbc132f,5,'glass');
 k.tape(-14,30,0,37,28,3,1,0xff838e);
}
function card(k){
 k.box(0,0,0,111,69,11,tan,7);
 k.box(0,15,5.8,104,13,2,ink,2);
 k.box(-30,-8,6,25,17,3,gold,2);
 for(const s of pair)k.mark(-30+7*s,-8,8,2,16,oak);
 k.mark(-30,-8,8,23,2,oak);
 k.mark(-23,-25,6,48,4,cream);
 k.tape(9,-34,40,34,7,13,4,teal);
 k.box(37,-19,7,23,16,4,teal,3);
 for(let i=0;i<4;i++)k.mark(30+i*4,-19,9.3,i%2?2:1,11,ink);
}
function brush(k){
 k.box(0,6,0,105,32,25,oak,6);
 k.box(0,8,9,100,27,10,tan,5);
 k.box(0,21,2,77,13,17,brass,4);
 k.box(0,23,11,67,7,4,honey,2);
 for(let j=-8;j<=8;j++){
  const x=5.5*j;
  k.box(x,-19+j%2,-2,5,24,12,j%3?cream:0xd4bc9d,1);
  k.box(x,-18,5,3,21,2,j%2?white:cream);
 }
 for(const y of [4,8,12])k.mark(0,y,14.4,y*4+30,1,leather);
}
export const kitModels={
 '357-jacket':[.358,.19,ammunition],
 'supply-beacon-coil':[.371,-.37,beaconCoil],
 'supply-axle-boot':[.386,.62,axle,-.316],
 'supply-starter-motor':[.464,-.32,starter],
 'aid-lantern-pain-ampoule':[.335,.48,ampoule],
 'l-brooch':[.34,-.24,brooch],
 'supply-mirror-housing':[.398,.36,mirror],
 'supply-centrifuge-rotor':[.403,.44,rotor],
 '50-ball':[.372,-.25,ammunition],
 'aid-bitterleaf-antibiotic':[.349,-.38,antibiotic],
 'supply-fan-belt':[.424,.22,belt],
 'key-registry':[.363,.56,key],
 'supply-radiograph-film':[.406,-.46,film],
 'supply-rivet-box':[.391,.35,rivets],
 'tool-marker':[.408,-.4,wayfinder],
 'tool-wedge':[.421,.44,wedge],
 'supply-clutch-disc':[.475,-.21,clutch],
 'pass-checkpoint-motor-pool':[.366,-.42,key],
 'supply-patrol-map-folio':[.471,.33,folio],
 'supply-tail-lamp':[.463,.47,tailLamp],
 'supply-brake-shoe':[.409,-.71,brake],
 'supply-exam-light':[.466,.51,lamp],
 'supply-truck-alternator':[.454,-.21,alternator],
 'supply-locking-clamp':[.413,.44,clamp],
 'supply-spindle-chuck':[.382,.23,chuck],
 'supply-welding-hood':[.441,-.34,hood],
 'l-ring':[.304,.56,signet],
 'pass-blackpine-ranger-map-room':[.364,.33,key],
 'pass-checkpoint-print-archive':[.361,-.39,card],
 'supply-cedar-brush':[.388,.26,brush]
};
