// The public washhouse has two barrel vaults. A raised strip of glazing
// over each row admits daylight and discharges steam via short flues.
import {box,sides,envelope,slope} from './blackpineJoinery.js';
import {board,light} from './basinDetails.js';
import {can,disk,faces,cream,iron,tin,frost,gutters} from './depotFabric.js';
import {lintel,wedge} from './millJoinery.js';
const blue='#37677a',seam='#39716e',mineral='#a2b4ac',slate='#5b696c',tile='#c5b391',red='#9b3b26';
function drum(model,x,F){
  const {bits}=model;
  box(bits,x,.204,F+.168,1.696,1.593,.194,blue);
  box(bits,x,.274,F+.284,1.576,1.466,.113,cream);
  disk(bits,x,.853,F+.381,1.112,.147,tin);
  disk(bits,x,.853,F+.466,.962,.091,iron);
  disk(model.panes,x,.853,F+.526,.822,.069,'#384b56');
  for(let i=-2;i<=2;i++)disk(bits,x+.219*i,1.569,F+.374,.123,.114,i===2?red:slate);
  box(bits,x+.452,.747,F+.572,.143,.256,.099,cream);
}
function vault(a,h){
  const {model,w,d,x,z}=a,{skin,bits,panes}=model;
  const span=w/2+.361,run=d/2+.361;
  model.steel=true;
  for(const s of sides){
    const Z=z+s*run/2,curve=t=>h+2.332*(1-t*t);
    for(let j=-8;j<8;j++){
      const u=j/8,v=(j+1)/8,A=curve(u),B=curve(v);
      const D=run/16,V=Z+(u+v)*run/4,rise=(B-A)/D,Y=(A+B)/2;
      slope(skin,x,Y,V,span*2,.126,D+.031,rise,slate);
      frost(model,x,Y+.063*Math.hypot(1,rise),V,span*2,D,.187,rise);
      for(const k of sides)wedge(model.facade,x+k*w/2,h-.149,V,.227,D,Y,0,rise,seam);
      for(let i=-6;i<=6;i++)slope(bits,x+i*1.853,Y+.061,V,.09,.097,D+.018,rise,seam);
    }
    box(bits,x,h+2.072,Z,17.423,.671,2.176,blue);
    for(const k of sides){
      slope(panes,x,h+3.011,Z+.588*k,17.314,.136,1.181,-k*.48,'#6e919a');
      frost(model,x,h+3.083,Z+.588*k,17.302,1.17,.136,-k*.48);
      for(let i=-7;i<=7;i++)slope(bits,x+i*1.23,h+3.111,Z+.589*k,.093,.129,1.193,-k*.48,cream);
      wedge(bits,x-8.634*k,h+2.512,Z-.584,.154,1.168,h+2.992,0,.48,seam);
      wedge(bits,x-8.634*k,h+2.512,Z+.584,.154,1.168,h+2.992,0,-.48,seam);
    }
    box(bits,x,h+3.246,Z,17.54,.156,.24,blue);
    const X=x+9.794*s;
    can(bits,X,h+2.955,Z,1.091,1.722,tin);
    for(let k=0;k<4;k++)can(bits,X,h+3.332+.184*k,Z,1.312,.068,iron);
    can(bits,X,h+3.977,Z,1.522,.18,blue);
    can(bits,X,h+4.047,Z,.933,.087,iron);
    model.vents.push([X,h+4.154,Z]);
  }
  box(bits,x,h-.16,z,w+.858,.327,.413,seam);
  gutters(a,span,run,h,seam);
}
export function millWash(map,p){
  const a=envelope(p.q),{x,z,d,model}=a,{bits}=model,F=z+d/2,h=4.428;
  faces(map,p,a,h,tile,blue,cream,f=>{
    lintel(f);
    const {bays,trim,front,L}=f;
    trim(0,2.247,.143,L,.184,.281,blue);
    trim(0,4.037,.133,L,.203,.289,seam);
    for(const {u,width,door,glass} of bays){
      if(glass||door)continue;
      if(front&&width>=5)for(const s of sides)drum(model,x+u+s*1.042,F);
      else for(let i=0;i<width;i++){
        const U=u-width/2+i+.5;
        for(let j=0;j<4;j++)trim(U,.249+.412*j,.098,.978,.398,.099,j?mineral:blue);
      }
    }
    const n=L>18?7:5;
    for(let j=0;j<n;j++){
      const U=L*((j+.5)/n-.5);
      if(front&&Math.abs(U)<5)continue;
      light(model,f,U,2.743,L/n-.396,1.042,4,2,cream,'#6f989c');
    }
  });
  board(a,'PUBLIC WASHHOUSE',2.842,.441,9.283,.888,blue);
  box(bits,x+1,2.35,F+.707,4.317,.216,1.565,mineral);
  box(bits,x+1,2.317,F+1.467,4.328,.268,.158,blue);
  frost(model,x+1,2.566,F+.707,4.309,1.562,.156);
  vault(a,h);
  return model;
}
