// Local display coordinates for the equipment locker. Each variant has a
// distinct silhouette and finish. +Z faces the overhead camera.
import {equipmentTools} from './equipment.js';
import {centrePickup,turn} from './reservePickups.js';
const ink=0x141c23,iron=0x46525c,tin=0x919da1,ice=0xdde5df,cream=0xffefc1;
const shade=0x754320,gold=0xe3a342,brass=0xbc7b30,copper=0xca7139;
const blue=0x214a91,red=0xbf3329,black=0x292829;
const sides=[-1,1];
export const lockerSpans={
  '20g-slug':.36,'300-ball':.34,'l-capacitor':.28,'l-relay':.29,'38-lead':.31,
  '762x25-ball':.32,'68-ball':.36,'9mm-hollow':.31,'338-ap':.37
};

function pair(k,id){
  for(const x of [-18,18]){
    const y=x<0?3:-3;
    if(id==='20g-slug'){
      turn(k,[[-40,14,shade],[-39,17,gold],[-36,17,brass],[-35,15,shade],[-23,15,gold],
        [-22,14.4,cream],[29,14.4,blue,'polymer'],[32,14.4,0x497cc0],[34,13,blue],
        [34,10,0x85b1de],[31,9,ink],[32,6,tin]],16,x,y);
      for(let i=-2;i<=2;i++){
        const u=i*.48;
        k.box(x+14.44*Math.sin(u),y+3,14.44*Math.cos(u),1.15,49,.76,0x305cab);
      }
      continue;
    }
    const hollow=id==='9mm-hollow',ap=id==='338-ap',large=id==='68-ball',r=hollow?15:ap?13:large?12:14;
    const c=ap?tin:gold,lip=ap?ice:brass,base=hollow?-35:-47;
    const profile=[[base,4,lip],[base,6,shade],[base+.3,r,lip],[base+2,r+1.5,c],
      [base+4.5,r+1.5,lip],[base+5,r-1.6,shade],[base+8,r-1.6,lip],[base+9,r,c]];
    if(hollow)profile.push([10,15,c],[12,14,cream],[13,13.6,shade],[24,13,copper],
      [33,10,0xe28b57],[34,9,copper],[34,7.4,red],[28,6.8,0x5e1919]);
    else if(ap)profile.push([8,12.5,c],[15,9,ice],[21,9,iron],[22,8,black],
      [33,7.7,black],[45,5.8,iron],[53,2.6,ink],[54,1,ink]);
    else if(large)profile.push([7,11.6,c],[14,8.5,cream],[20,8.5,lip],[21,7.7,0x356758],
      [24,7.7,0x356758],[33,6.3,copper],[43,3.9,0xe6944f],[51,.7,copper]);
    else profile.push([1,13.2,c],[10,9.7,cream],[17,9.7,brass],[19,9,copper],
      [30,8,copper],[41,4.5,0xda8456],[48,.96,copper]);
    turn(k,profile,16,x,y);
  }
}

function triplet(k,short){
  for(const x of [-25,0,25]){
    const r=short?11:9.6;
    const profile=[[-34,r-1,brass],[-33,r+1,gold],[-30,r+1,brass],[-29,r-1,shade],
      [-27,r-1,brass],[-26,r,cream],[7,r-.3,gold]];
    if(short)profile.push([9,10,brass],[10,9.6,copper],[19,9.1,copper],[24,6.5,0xd2956b],[26,3,shade]);
    else profile.push([14,6.3,cream],[21,6.3,brass],[22,5.5,shade],[29,5,copper],
      [37,2.9,0xe19761],[43,.95,copper]);
    turn(k,profile,12,x,x===0?10:0);
  }
}

function capacitor(k){
  for(const s of sides)k.box(s*8,-39,0,3,24,3,tin,.8);
  turn(k,[[-30,17,ink],[-29,22,blue],[-26,22,0x3e6aba],[-24,20,blue],
    [-20,22,ink],[36,22,blue,'polymer'],[39,22,0x458cd4],[40,19,blue],
    [40,17,ink],[39,15,ice]],20);
  k.box(-14,8,16,5,55,2,0x749dd4,1);
  k.box(0,10,21,20,28,3,0x13366d,3);
  k.panel([[1,22],[9,22],[0,11],[-7,11]],22.9,.4,ice);
  k.panel([[-4,11],[7,11],[-3,-1]],22.9,.4,ice);
  for(const y of [-12,-7])k.box(0,y,22,16,2,.6,0x78b0ec);
}

function relay({box,stud,panel,tape}){
  box(0,0,0,75,86,14,iron,6);
  box(0,0,7,72,83,5,red,5);
  for(const s of sides)for(const t of sides){
    stud(s*27,t*32,9,5,shade);stud(s*27,t*32,10,3.8,tin);
    tape(s*27-2,t*32-2,s*27+2,t*32+2,12.6,1.1,.45,ink);
  }
  for(const [r,z,c] of [[24,11,shade],[21,14,tin],[16,17,brass],[12,19,ink]])stud(0,0,z,r,c);
  panel([[-7,-4],[5,-5],[20,26],[8,29]],24,13,iron,2,'satin');
  tape(-2,0,13,27,31,5,3,tin,'satin');
  stud(14,27,31,8,ice);
  box(0,-32,10,17,5,1.3,ink,1);
  for(let i=0;i<4;i++)box(-11+i*6,-27-i%2*6,10.8,3,2,.7,tin);
}

export function lockerPickup(id){
  if(!Object.hasOwn(lockerSpans,id))return null;
  const k=equipmentTools();
  switch(id){
    case 'l-capacitor':capacitor(k);return centrePickup(k,-.12,0);
    case 'l-relay':relay(k);return centrePickup(k,-.12);
    case '38-lead':case '762x25-ball':triplet(k,id==='38-lead');break;
    default:pair(k,id);
  }
  return centrePickup(k,id==='68-ball'?.46:id==='300-ball'?-.22:id==='9mm-hollow'?Math.PI-.22:0,0);
}
