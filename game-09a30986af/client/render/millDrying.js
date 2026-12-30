// Drying Loft. Rows of washed pulp sheets hang in slatted drying bays.
// Louvered ventilators pull warm air out along the long ridge.
import {box,envelope,sides,slope} from './blackpineJoinery.js';
import {faces,disk,can,cream,iron,tin,frost} from './depotFabric.js';
import {board,light,hip} from './basinDetails.js';
import {lintel,wedge} from './millJoinery.js';
const oak='#61442d',clay='#914434',paper='#d2c8b1',sand='#b59872',lead='#54605f',pine='#345753';
function rack(a,u){
  const {x,z,d,model}=a,{bits}=model,F=z+d/2,X=x+u;
  box(bits,X,.181,F+.129,3.628,1.668,.199,oak);
  for(const k of sides){
    box(bits,X+k*1.711,.179,F+.312,.133,1.676,.288,lead);
    box(bits,X,.931+k*.761,F+.322,3.591,.121,.246,sand);
  }
  for(let i=-2;i<=2;i++){
    const U=X+i*.607,Y=.443+.076*Math.sin(.83*i);
    box(bits,U,Y,F+.297,.568,1.715-Y,.094,i%2?paper:cream);
    for(let j=0;j<3;j++)box(bits,U,Y+.03+j*.072,F+.372,.524,.079,.056,j%2?sand:paper);
    box(bits,U,1.629,F+.423,.119,.211,.066,clay);
  }
}
function monitor(model,x,y,z){
  const {bits}=model;
  box(bits,x,y-1.382,z,4.346,2.967,3.206,lead);
  for(const s of sides){
    for(let i=0;i<6;i++){
      box(bits,x,y+.111+i*.224,z+s*1.676,4.327,.131,.243,oak);
      box(bits,x+s*2.231,y+.111+i*.224,z,.219,.131,3.113,oak);
    }
    for(let i=-2;i<=2;i++)box(bits,x+i*1.085,y-.126,z+s*1.742,.143,1.706,.183,cream);
    wedge(bits,x+2.137*s,y+1.397,z-.797,.177,1.61,y+1.899,0,.387,clay);
    wedge(bits,x+2.137*s,y+1.397,z+.797,.177,1.61,y+1.899,0,-.387,clay);
    slope(bits,x,y+1.893,z+s*.937,4.919,.184,1.886,-.387*s,clay);
    frost(model,x,y+1.983,z+s*.937,4.913,1.878,.16,-.387*s);
  }
  box(bits,x,y+2.179,z,5.034,.173,.264,lead);
  can(bits,x,y+2.498,z,.773,.489,iron);
  can(bits,x,y+2.695,z,1.134,.134,tin);
  can(bits,x,y+2.794,z,.692,.113,iron);
  model.vents.push([x,y+2.916,z]);
}
export function millDrying(map,p){
  const a=envelope(p.q),{model,x,z,d}=a,h=5.264,F=z+d/2,{bits}=model;
  faces(map,p,a,h,'#b07a52',pine,sand,f=>{
    const {front,trim,bays,L}=f;
    lintel(f);
    for(const {u,width,glass,door} of bays){
      if(door||glass)continue;
      if(front&&width>3)rack(a,u);
      else for(let j=0;j<7;j++)trim(u,.209+j*.229,.097,width-.014,.218,.127,j%3?oak:'#704d35');
    }
    trim(0,2.232,.124,L,.186,.216,pine);
    trim(0,4.871,.157,L+.179,.211,.27,oak);
    const n=L===18?6:4;
    for(let j=0;j<n;j++){
      const U=L*((j+.5)/n-.5);
      if(front&&Math.abs(U)<3.99)continue;
      light(model,f,U,2.732,L/n-.481,1.786,3,3,cream,'#596b61');
      for(let k=0;k<4;k++)trim(U,2.929+k*.441,.303,L/n-.407,.091,.27,pine);
    }
  });
  board(a,'DRYING LOFT',3.23,.438,5.824,.986,pine);
  for(const s of sides){
    const X=x+s*2.209;
    disk(bits,X,2.714,F+.213,.683,.338,iron);
    disk(bits,X,2.714,F+.391,.237,.121,tin);
    for(let j=0;j<5;j++){
      const angle=2*j*Math.PI/5;
      bits.limb([X,2.714,F+.411],[X+.29*Math.cos(angle),2.714+.29*Math.sin(angle),F+.411],.063,sand);
    }
  }
  const H=hip(a,h,.429,'#914931',oak);
  for(const s of sides)monitor(model,x+3.455*s,H-.197,z);
  return model;
}
