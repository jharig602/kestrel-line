// Archive miniatures. Printed details and the sepia group photograph
// are opaque vertex colours on the floor geometry, never a decal pass.
import {equipmentTools} from './equipment.js';
import {centrePickup,turn} from './reservePickups.js';

const paper=0xf3e4bd,kraft=0xc89a5e,leather=0x784722,sepia=0x564131;
const ink=0x17212a,iron=0x46525b,steel=0x9badae,tin=0xb9b7a9,red=0xaa302a,brass=0xe2aa52;
const disc=(x,y,r,n=12)=>Array.from({length:n},(_,i)=>{
  const a=i*2*Math.PI/n;return [x+r*Math.cos(a),y+r*Math.sin(a)];
});
function roll(k){
  // Roll the edge back inside the tube so the opening survives a turn.
  turn(k,[[-48,12,sepia],[-51,15,leather],[-51,18,paper],[-49,19,kraft],
    [-45,19,paper],[44,18,paper],[48,17,kraft],[48,14,paper],[45,12,sepia]],20);
  for(const y of [-4,0,4])turn(k,[[-2,18,sepia],[0,21,leather],[2,19,kraft]],12,0,y);
  k.box(6,0,20,11,11,7,leather,3);
  for(const s of [-1,1]){
    k.tape(8,0,27,12*s,18,4,3,kraft);
    k.tape(26,12*s,37,11*s,18,4,3,leather);
  }
  k.box(0,-30,18,16,18,2,0xe1bd7f,1);
  for(let i=0;i<3;i++)k.box(0,-25-i*5,19.2,12-i*2,1.6,.3,leather);
}

function photo({box,face}){
  const print=(x,y,z,w,h,c)=>box(x,y,z,w,h,.2,c);
  const dot=(x,y,z,r,c)=>face(disc(x,y,r,8).map(([a,b])=>[a,b,z]),c);
  box(0,0,0,100,72,3.8,kraft,3);
  box(0,0,2,99,71,1.6,paper,2);
  print(0,2,3,90,58,0xb39876);
  print(0,17,3.2,78,21,0xefe0bb);
  for(let i=-2;i<=2;i++)print(16*i,17,3.4,2,22,sepia);
  print(0,17,3.44,79,2,sepia);
  // Two uniforms, four guests and a candlelit cake at the centre.
  for(let i=0;i<6;i++){
    const x=-35+14*i,y=i%2?1:4,c=i===1||i===4?ink:sepia;
    print(x,y-12,3.7,13,18,c);
    dot(x,y-4,3.9,6.5,c);dot(x,y+4,4,5.6,sepia);
    dot(x,y+3,4.23,4.1,0xebca9b);
    if(c===ink){print(x,y+7,4.4,13,4,c);print(x,y-8,4,2,7,brass);}
  }
  print(0,-20,4.5,89,14,leather);
  print(0,-14,4.7,89,5,kraft);
  print(0,-13,4.9,18,10,paper);print(0,-14,5.2,18,2,sepia);
  for(const x of [-5,0,5])print(x,-5,5.3,1.8,6,brass);
  box(29,31,3.2,23,8,1,0xcdba8c);
}

function tape({box,panel}){
  box(0,0,0,100,68,16,ink,5);
  box(0,1,7,97,63,5,iron,4);
  box(0,6,10,85,38,2,brass,3);
  for(const y of [19,-8])box(0,y,11.2,72,2,.3,paper);
  box(0,5,11,63,23,2,ink,7);
  box(0,5,12.1,15,12,.6,sepia);
  box(-3,5,12.55,3,11,.6,red);
  panel([[-38,-32],[38,-32],[32,-16],[-32,-16]],10,5,ink,1);
  for(const s of [-1,1]){
    const x=20*s;
    panel(disc(x,5,9),12.2,2,steel,.7,'satin');
    panel(disc(x,5,5),13.3,1.2,ink);
    for(const y of [-27,27])panel(disc(44*s,y,2,8),10,2,tin,.5);
    for(const u of [10,26])panel(disc(u*s,-24,3,8),12.8,1,iron);
  }
}

function packet({box,panel,tape},order){
  box(0,0,0,97,65,9,order?iron:leather,3);
  for(let i=0;i<3;i++)box(i-1,i,5+i*1.4,95,61,1.3,i===1?kraft:paper,1);
  if(order){
    const blue=0xb1c9cd;
    box(0,0,9,98,62,2,blue,2);
    box(0,14,11,98,35,2,0xd6e3e3,2);
    box(0,-3,12,95,2,1,iron);
    box(-10,-16,10.3,2,24,.44,steel);
    panel(disc(24,13,14,18),12.41,.65,red);
    panel(disc(24,13,11.7,18),12.85,.45,paper);
    panel(disc(24,16,6),13.35,.5,red);
    panel(disc(24,16,3),13.7,.5,paper);
    tape(28,16,23,5,13.7,3,.55,red);
    for(let j=0;j<3;j++)box(-26,19-j*6,12.4,22+j*4,2,.46,iron);
  }else{
    box(3,-4,10,95,57,3,kraft,2,'cloth');
    panel([[-43,22],[-8,-4],[8,-4],[49,22]],12,1.4,0xdcae6d);
    panel(disc(4,-5,14,18),13.7,4,red,1);
    panel(disc(4,-5,10),15.9,1.3,0x762522);
    for(let j=-1;j<=1;j++)tape(j*5,-10,j*5+6,0,17,2,1,red);
    box(-23,23,13,21,12,5,iron,1);
    for(const s of [-1,1])tape(-23+5*s,26,-23+9*s,40,14,2,2,steel);
    box(-23,40,14,19,2,2,steel);
  }
}

export function recordPickup(id){
  const k=equipmentTools();
  let angle=-.18;
  switch(id){
    case 'doc-roll':roll(k);angle=.81;break;
    case 'doc-photo':photo(k);break;
    case 'doc-tape':tape(k);angle=-.12;break;
    case 'doc-manifest':case 'doc-order':packet(k,id==='doc-order');break;
    case '45-ball':
      for(const x of [-21,21])turn(k,[[-39,16,leather],[-37,19,brass],[-34,19,kraft],
        [-33,16,sepia],[-30,16,leather],[-29,18.5,brass],[11,18,brass],[13,17,paper],
        [14,16,leather],[19,16,0xb46238],[31,13,0xbd7546],[37,9,0xcf8055],[39,5,kraft]],16,x,x>0?4:0);
      angle=0;break;
    default:return null;
  }
  return centrePickup(k,angle);
}
