// Net Loft. Fishermen hang wet gear either side of the door. The gable
// hoist clears both the room’s lintel and the line of the title board.
import {THREE,matrixAt} from './surface.js';
import {box,envelope,sides} from './blackpineJoinery.js';
import {sideIce} from './harborEaves.js';
import {faces,disk,iron,tin,cream} from './depotFabric.js';
import {board,light} from './basinDetails.js';
import {depositGrid} from './roofDeposits.js';

const green='#285a56',timber='#62412f',red='#bd482a',tan='#aa905e',zinc='#677873';
const cork=new THREE.SphereGeometry(.5,10,7);
function net({x,z,d,model},u,side){
  const X=x+u,F=z+d/2,{bits}=model;
  box(bits,X,1.786,F+.192,2.727,.129,.177,timber);
  for(const s of sides)box(bits,X+s*1.171,1.655,F+.115,.174,.307,.264,iron);
  const point=(i,j)=>{
    const t=i/12,v=j/6,sag=Math.sin(Math.PI*t);
    return [X+(t-.5)*(2.532-.691*v)+side*.151*v,
      1.821-v*1.291-.262*sag+.096*v*Math.sin(i*1.477),F+.269+v*.074+sag*(.071+.062*Math.cos(j))];
  };
  for(let i=0;i<=12;i++)for(let j=0;j<=6;j++){
    if(j<6)for(const s of sides){
      if((i+j)%2||i+s<0||i+s>12)continue;
      bits.limb(point(i,j),point(i+s,j+1),.025,side<0?tan:'#678577');
    }
    if(i<12&&(!j||j===6))bits.limb(point(i,j),point(i+1,j),.041,tan);
    if(!j&&i%2===0){
      const [U,Y,V]=point(i,0);
      bits.add(cork,matrixAt(U,Y,V+.054,.223,.293,.199),(i/2)%3?red:cream);
    }
    if(j===6&&i%2===0){
      const [U,Y,V]=point(i,j);
      bits.add(cork,matrixAt(U,Y,V,.136,.146,.116),iron);
    }
  }
}
function pitch({x,z,w,d,model},h){
  const span=w/2+.374,D=d+.813,H=h+3.441,angle=Math.atan((H-h)/span);
  const {bits,skin,facade}=model;
  model.steel=true;
  const unit=new THREE.BoxGeometry();
  for(const s of sides){
    skin.add(unit,new THREE.Matrix4().makeRotationZ(-s*angle)
      .scale(new THREE.Vector3(span/Math.cos(angle)+.041,.111,D))
      .setPosition(x+s*span/2,(H+h)/2,z),zinc);
    for(let i=1;i<9;i++){
      const t=i/9;
      box(bits,x+s*span*t,H-(H-h)*t+.033,z,.067,.098,D-.018,green);
    }
    const edge=z+s*d/2;
    for(let i=-16;i<=16;i++){
      const U=i*.305,r=H-h-(H-h)*Math.abs(U)/span;
      box(facade,x+U,h-.086,edge,.308,r+.087,.141,timber);
      box(bits,x+U,h-.011,edge+s*.09,.282,r+.022,.082,i%3?'#966544':'#875637');
    }
    for(const k of sides)bits.limb([x,H,z+s*D/2],[x+k*span,h,z+s*D/2],.228,cream);
    box(bits,x+s*span,h-.121,z,.177,.246,D+.185,green);
  }
  box(bits,x,H-.042,z,.262,.186,D+.139,green);
  depositGrid(model,38,42,false,(u,v)=>{
    const a=2*u-1;
    return {base:[x+a*span,H-(H-h)*Math.abs(a)+.046,z+D*(v-.5)],depth:.12+.041*Math.sin(3*u+8*v)**2};
  });
  sideIce(bits,x,z,span,D/2,h-.022);
}
export function harborNet(map,p){
  const a=envelope(p.q),{model,x,z,d}=a,h=3.63,F=z+d/2,{bits}=model;
  faces(map,p,a,h,timber,green,cream,f=>{
    const {trim,front,bays,L}=f;
    for(const {u,width,glass,door} of bays){
      if(glass||door)continue;
      for(let k=0;k<7;k++)trim(u,.224+k*.241,.069,width-.006,.228,.107,k%2?'#70513b':'#805f44');
      if(front&&width===3)net(a,u,Math.sign(u));
    }
    trim(0,2.032,.11,L,.149,.229,green);
    trim(0,3.345,.119,L+.143,.197,.242,cream);
    if(!front)for(const s of sides)light(model,f,s*L/4,2.387,L*.5-.566,.73,6,1,green,'#45666a');
  });
  board(a,'NET LOFT',2.461,.461,4.921,.751,green);
  pitch(a,h);
  // Loading shutters, timber beam and roller block.
  for(const s of sides){
    const X=x+s*.816;
    box(bits,X,h+.104,F+.167,1.581,1.967,.169,green);
    for(let j=-2;j<=2;j++)box(bits,X+j*.299,h+.183,F+.263,.273,1.803,.082,timber);
    for(let j=0;j<2;j++)box(bits,X,h+.316+1.453*j,F+.321,1.541,.098,.086,iron);
    bits.limb([X-.68*s,h+.367,F+.31],[X+.68*s,h+1.788,F+.31],.103,iron);
    bits.limb([x+1.737*s,h+1.988,F+.126],[x,h+2.401,F+1.933],.069,iron);
  }
  box(bits,x,h+2.213,F+.948,.267,.261,2.495,timber);
  box(bits,x,h+.073,F+.279,3.662,.187,.677,cream);
  box(bits,x,h+1.444,F+1.929,.061,.886,.07,iron);
  disk(bits,x,h+1.348,F+1.941,.428,.252,tin);
  disk(bits,x,h+1.348,F+2.084,.126,.069,iron);
  return model;
}
