// Net Mender. The repair frames have uneven mesh tension and individual
// floats. Drying rails run along the sheltered rear half of the shed.
import {THREE,matrixAt} from './surface.js';
import {box,envelope,sides,slope} from './blackpineJoinery.js';
import {faces,disk,cream,frost,gutters,tin,iron} from './depotFabric.js';
import {board,light} from './basinDetails.js';
import {lintel} from './millJoinery.js';
import {valleySheet} from './valleySheet.js';
const oak='#755035',cedar='#996442',moss='#46615b',slate='#43515a',cork='#ac5931',rope='#b99465';
const ball=new THREE.SphereGeometry(.5,9,6);
function net(model,X,F,k){
  const {bits}=model;
  box(bits,X,.176,F+.143,4.621,1.696,.161,moss);
  for(const s of sides){
    box(bits,X+s*2.143,.127,F+.228,.164,1.794,.289,oak);
    box(bits,X,.982+.797*s,F+.336,4.506,.137,.158,cedar);
  }
  const pt=(i,j)=>{
    const t=i/16,a=Math.sin(t*Math.PI),u=j/6;
    return [X+(t-.5)*(4.28-.217*u)+.048*k*a,1.792-.199*a-(.013*i%0.032)-u*1.194-.058*a*Math.cos(i*.61),
      F+.417+a*(.119+.067*Math.cos(i*1.438+.509*j))];
  };
  for(let i=0;i<=16;i++)for(let j=0;j<=6;j++){
    if(i<16&&(!j||j===6))bits.limb(pt(i,j),pt(i+1,j),.053,rope);
    if(j<6)for(const s of sides)if((i+j)%2===0&&i+s>=0&&i+s<=16)bits.limb(pt(i,j),pt(i+s,j+1),.024,k<0?'#aca789':'#83a098');
    if(i%2)continue;
    if(!j)bits.add(ball,matrixAt(...pt(i,0),.208,.237,.189),i%4?cream:cork);
    if(j===6){
      const [x,y,z]=pt(i,j);
      bits.add(ball,matrixAt(x,y,z,.117,.163,.132),tin);
      if(i%4===0)bits.limb([x,y,z],[x,.239,F+.362],.038,rope);
    }
  }
}
export function millMender(map,p){
  const a=envelope(p.q),{model,x,z,w,d}=a,h=3.756,F=z+d/2,{bits}=model;
  faces(map,p,a,h,oak,moss,cream,f=>{
    lintel(f);
    const {trim,front,bays,L}=f;
    for(const {u,width,glass,door} of bays){
      if(glass||door)continue;
      if(front&&width===5)net(model,x+u,F,Math.sign(u));
      else for(let j=0;j<width*3;j++)trim(u-width/2+(j+.5)/3,.177,.077,.318,1.677,.102,j%4?oak:cedar);
    }
    trim(0,2.255,.152,L,.171,.263,moss);
    trim(0,3.531,.163,L+.169,.143,.272,cream);
    const n=L>18?7:5;
    for(let j=0;j<n;j++){
      const U=L*((j+.5)/n-.5);
      if(front&&Math.abs(U)<4)continue;
      light(model,f,U,2.617,L/n-.438,.704,4,1,cream,'#59727a');
    }
  });
  board(a,'NET MENDER',2.606,.448,6.391,.754,moss);
  const run=d/2+.331,span=w/2+.353,R=z+2.413,H=h+2.519;
  valleySheet(model,x,span,z-run,R,h,H,h,'#707a72',cedar,slate);
  valleySheet(model,x,span,R,F+.331,H,h,h,moss,oak,slate);
  gutters(a,span,run,h,moss);
  box(bits,x,H-.027,R,span*2+.186,.166,.318,slate);
  for(const s of sides){
    // Lift brackets, paired sheaves and a hauling line over each net.
    const X=x+.5+s*6;
    box(bits,X,3.214,F+.727,.248,.25,1.688,oak);
    bits.limb([X,2.296,F+.147],[X,3.247,F+1.287],.17,oak);
    for(const k of sides){
      const U=X+k*.173;
      box(bits,U,2.617,F+1.441,.071,.733,.088,iron);
      disk(bits,U,2.599,F+1.441,.331,.123,tin);
    }
    bits.limb([X-.217,2.537,F+1.456],[X-1.678,1.814,F+.32],.041,rope);
    bits.limb([X+.217,2.537,F+1.456],[X+1.678,1.814,F+.32],.041,rope);
    // The slope drains beneath elevated open timber racks.
    const Z=z-3.113,Y=H-(R-Z)*2.519/(run+2.413);
    for(const k of sides){
      for(let i=-3;i<=3;i++)box(bits,X+i*1.281,Y+k*.511-.113,Z+k*2.05,.121,1.17-k*.511,.136,slate);
      box(bits,X,Y+.969,Z+k*2.05,8.427,.173,.187,oak);
    }
    for(let i=-8;i<=8;i++){
      const U=X+i*.489;
      box(bits,U,Y+1.107,Z,.116,.137,4.677,cedar);
      if(i%3===0){
        box(bits,U,Y+1.213,Z,.149,.092,4.449,tin);
        frost(model,U,Y+1.306,Z,.142,4.436,.071);
      }
    }
  }
  const rise=2.519/(run+2.413);
  slope(bits,x,H-(R-z+2.958)*rise,z-2.958,2.889,.237,7.113,rise,slate);
  slope(model.panes,x,H-(R-z+2.958)*rise+.159,z-2.958,2.673,.108,6.931,rise,'#617785');
  frost(model,x,H-(R-z+2.958)*rise+.212,z-2.958,2.675,6.926,.139,rise);
  return model;
}
