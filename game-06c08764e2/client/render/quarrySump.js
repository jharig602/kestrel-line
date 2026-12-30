// Sump Pumps. Discharge risers loop below the windows, then return
// through bolted flanges. The three motor housings ventilate independently.
import {box,envelope,sides,slope} from './blackpineJoinery.js';
import {faces,can,disk,tin,iron,cream,gutters,frost} from './depotFabric.js';
import {board,light} from './basinDetails.js';
import {valleySheet} from './valleySheet.js';
import {lintel} from './millJoinery.js';
const teal='#2c706e',signal='#b75224',cement='#938e7e',blue='#354951',ochre='#cb9136';
function riser(a,u){
  const {x,z,d,model}=a,U=x+u,F=z+d/2,b=model.bits;
  can(b,U,1.086,F+.572,.511,2.148,teal);
  for(const y of [.342,1.57,1.688])can(b,U,y,F+.572,.731,.098,iron);
  for(const k of sides)box(b,U+k*.251,1.442,F+.783,.075,.339,.074,tin);
  b.limb([U,2.148,F+.572],[U,2.457,F+.316],.491,teal);
  disk(b,U,2.452,F+.253,.524,.394,teal);
  disk(b,U,2.452,F+.144,.887,.194,blue);
  disk(b,U,1.165,F+.881,.162,.382,iron);
  disk(b,U,1.165,F+1.069,.596,.131,signal);
  disk(b,U,1.165,F+1.145,.145,.071,cream);
}
function motorDeck(a,h){
  const {model,x,z,w,d}=a,b=model.bits,s=w/2+.339,r=d/2+.334,H=h+1.525;
  for(const j of sides){
    const R=z+j*2.477;
    if(j<0){
      valleySheet(model,x,s,z-r,R,h,H,h,teal,cement,blue);
      valleySheet(model,x,s,R,z+2.477,H,H,h,blue,cement,iron);
    }else valleySheet(model,x,s,R,z+r,H,h,h,teal,cement,blue);
    box(b,x,H-.025,R,w+.786,.168,.261,tin);
  }
  gutters(a,s,r,h,blue);
  for(const i of [-1,0,1]){
    const X=x+i*7.904;
    box(b,X,H-.053,z,5.029,.541,3.947,'#222d32');
    box(b,X,H+.453,z,4.576,1.099,3.56,blue);
    for(const j of sides){
      for(let k=0;k<5;k++)box(b,X,H+.524+k*.204,z+j*1.821,4.36,.083,.252,tin);
      const U=X+j*1.096;
      can(b,U,H+1.648,z,1.99,.326,signal);
      can(b,U,H+1.99,z,1.73,.464,iron);
      can(b,U,H+2.224,z,1.874,.143,tin);
      can(b,U,H+2.296,z,1.618,.058,blue);
      for(let k=-3;k<=3;k++)box(b,U+k*.186,H+2.336,z,.049,.06,1.51-.058*k*k,iron);
      model.vents.push([U,H+2.406,z]);
    }
    const Z=z+4.741,K=(h-H)/(r-2.477),Y=H+(Z-z-2.477)*K;
    slope(b,X,Y+.09,Z,5.471,.222,2.606,K,blue);
    slope(model.panes,X,Y+.211,Z,5.211,.118,2.377,K,'#597c82');
    for(let j=-2;j<=2;j++)slope(b,X+j*1.066,Y+.293,Z,.098,.115,2.509,K,tin);
    frost(model,X,Y+.291,Z,5.363,2.498,.151,K);
  }
}
export function quarrySump(map,p){
  const a=envelope(p.q),{model}=a,h=5.613;
  faces(map,p,a,h,cement,blue,teal,f=>{
    lintel(f);
    const {bays,trim,front,L}=f;
    for(const {u,width,door,glass} of bays)if(!door&&!glass){
      trim(u,.139,.155,width-.113,.508,.186,teal);
      if(width>=4&&front)for(const k of sides)riser(a,u+k*1.031);
      if(width>=2)trim(u,.137,.1,.368,5.153,.261,blue);
    }
    trim(0,2.969,.155,L+.181,.186,.316,ochre);
    trim(0,5.183,.131,L+.257,.242,.298,blue);
    for(let i=-2;i<=2;i++)if(!front||Math.abs(i)===2)
      light(model,f,i*L/5,3.488,L/5-.45,1.363,4,2,blue,'#51747c');
  });
  board(a,'SUMP   PUMPS',3.598,.51,10.549,1.117,'#284d46');
  motorDeck(a,h);
  return model;
}
