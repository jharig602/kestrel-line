// Alpine Bar. Staved cask ends frame the door. Two glazed eyebrow
// dormers sit on the slate hip below a stone oven chimney.
import {box,envelope,sides,slope} from './blackpineJoinery.js';
import {faces,disk,iron,cream,frost} from './depotFabric.js';
import {board,light,hip} from './basinDetails.js';
import {lintel,wedge} from './millJoinery.js';
import {flue} from './resortTimber.js';

const oak='#5b341f',umber='#8a4828',wine='#743128',brass='#bf9552',plaster='#d3b589';
function cask(b,x,z){
  disk(b,x,1.214,z+.174,1.526,.231,iron);
  disk(b,x,1.214,z+.298,1.362,.091,umber);
  disk(b,x,1.214,z+.363,1.219,.067,brass);
  for(let i=-2;i<=2;i++){
    const length=2*Math.sqrt(.574**2-(i*.217)**2);
    box(b,x+i*.217,1.214-length/2,z+.399,.202,length,.049,i%2?umber:'#a1623a');
  }
  disk(b,x,1.033,z+.484,.213,.165,iron);
  box(b,x,.829,z+.563,.119,.283,.121,brass);
}
function dormer(model,x,H,z){
  const b=model.bits,J=H-1.396;
  // Deck falls away toward the street. The backs of both dormers
  // are buried in the slate and their snow loads follow the shed pitch.
  const Z=z+3.584;
  for(const s of sides)wedge(b,x+s*1.467,J-1.17,Z,.176,3.278,J+.698,0,-.117,oak);
  box(b,x,J-1.109,Z+1.564,3.018,1.751,.199,oak);
  box(model.panes,x,J-.625,Z+1.689,2.643,.954,.066,'#916744');
  for(let k=-1;k<=1;k++)box(b,x+k*.673,J-.651,Z+1.749,.081,1.023,.105,cream);
  box(b,x,J-.712,Z+1.755,2.913,.086,.199,brass);
  slope(b,x,J+.708,Z,3.464,.157,3.729,-.117,wine);
  slope(b,x,J+.836,Z,3.568,.102,3.794,-.117,'#59433d');
  frost(model,x,J+.906,Z,3.551,3.787,.182,-.117);
}
export function resortTavern(map,p){
  const a=envelope(p.q),{model,x,z,d}=a,{bits}=model,h=3.896,F=z+d/2;
  faces(map,p,a,h,plaster,oak,brass,f=>{
    const {front,trim,bays,L,beam}=f;
    if(front)lintel(f);
    for(const {u,door,glass,width} of bays)if(!door&&!glass){
      trim(u,.065,.122,width-.028,.39,.16,'#847265');
      if(width>=2)for(const s of sides){
        trim(u+s*(width/2-.173),.05,.104,.181,2.148,.219,oak);
        if(width>=3)beam([u+s*(width/2-.199),1.162,.166],[u+s*(width/2-.929),2.23,.166],.147,oak);
      }
    }
    trim(0,2.254,.103,L+.218,.229,.263,oak);
    trim(0,3.527,.109,L+.292,.157,.245,wine);
    if(front)for(const s of sides)light(model,f,s*6.233,2.696,4.472,.648,4,1,oak,'#946f4b');
    else light(model,f,0,2.696,6.739,.648,6,1,oak,'#8b6946');
  });
  for(const s of sides)cask(bits,x+(s<0?-3:3.5),F);
  board(a,'ALPINE  BAR',2.631,.459,6.133,.723,wine);
  const H=hip(a,h,.542,'#444143',oak,[28,14]);
  for(const s of sides)dormer(model,x+s*3.777,H,z);
  flue(model,x-1.65,H-.739,z-1.363,2.352,'#987968',iron);
  return model;
}
