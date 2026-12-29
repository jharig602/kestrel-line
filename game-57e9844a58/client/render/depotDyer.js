// Cloth samples hung from the dry rail. A steam main crosses the valley of
// the dye house roof and runs back into its two banded brick flues.
import {THREE} from './surface.js';
import {box,sides,envelope,slope} from './blackpineJoinery.js';
import {faces,iron,cream,tin,brick,can,gutters} from './depotFabric.js';
import {valleySheet} from './valleySheet.js';
import {depositGrid} from './roofDeposits.js';
const blue='#305965',navy='#253d4e',rose='#9a3431',gold='#ddae56',clay='#9d6650';
function fabric(b,x,z,colour,seed){
  const edge=u=>z+.045*Math.sin(14.4*u+seed)+.021*Math.sin(23*u);
  const point=(u,v)=>[x+(u-.5)*.531,1.712-v*(1.21+.049*Math.sin(seed*3+u*4)),edge(u)-v*.051];
  for(let i=0;i<15;i++){
    const a=i/15,f=a+1/15,dd=(edge(f)-edge(a))/.0354,s=Math.hypot(dd,1);
    for(const [v,w,c] of [[0,.079,cream],[.079,.133,navy],[.133,.884,colour],[.884,.933,cream],[.933,1,colour]]){
      b.quad(point(a,v),point(a,w),point(f,w),point(f,v),[-dd/s,0,1/s],
        [[a,v],[a,w],[f,w],[f,v]],new THREE.Color(c).toArray());
    }
    if(i%2)b.limb(point(a,1),point(a,1.07),.018,cream);
  }
  for(const s of sides)box(b,x+s*.176,1.671,z+.043,.049,.14,.055,'#b28856');
}
function kiln(model,x,z,y,r){
  const {bits}=model;
  for(let i=0;i<14;i++){
    const d=r*(1.212-i*.022);
    can(bits,x,y+i*.249,z,d,.247,i%3?'#934127':brick);
    can(bits,x,y+i*.249+.12,z,d+.009,.021,i%4===2?iron:'#c49278');
    if(i%4===2)can(bits,x,y+i*.249+.122,z,d+.07,.09,iron);
  }
  can(bits,x,y+3.466,z,r*1.1,.231,clay);
  can(bits,x,y+3.628,z,r*1.144,.095,cream);
  can(bits,x,y+3.671,z,r*.796,.019,iron);
  model.vents.push([x,y+3.705,z]);
  depositGrid(model,4,24,true,(u,v)=>({base:[x+r*(.397+u*.176)*Math.sin(-v*Math.PI*2),
    y+3.663,z+r*(.397+u*.176)*Math.cos(v*Math.PI*2)],depth:.092*(.38+u*.57)}));
}
export function depotDyer(map,p){
  const scene=envelope(p.q),{model,x,z,w,d}=scene;
  const {bits}=model,h=3.523;
  faces(map,p,scene,h,brick,navy,cream,face=>{
    const {front,trim,bays,L}=face;
    for(const {u,width,glass,door} of bays){
      if(door||glass)continue;
      if(front&&width>1){
        trim(u,.254,.121,width-.128,1.529,.181,navy);
        trim(u,1.719,.356,width-.058,.073,.073,tin);
        for(const s of sides)trim(u+s*(width/2-.096),1.561,.243,.089,.211,.297,blue);
        const n=width===3?5:3;
        for(let j=0;j<n;j++)fabric(bits,x+u+(j-(n-1)/2)*.568,z+d/2+.372,
          [rose,gold,'#167a81','#61518a','#c59766'][(j+Math.floor(6+u))%5],j+u);
      }else{
        for(const k of sides)trim(u+k*(width/2-.086),.048,.112,.151,1.884,.167,clay);
        for(let j=0;j<7;j++)trim(u,.248+j*.24,.083,width-.171,.061,.104,clay);
      }
    }
    trim(0,1.974,.122,L+.086,.144,.274,cream);
    for(let i=0;i<L;i++){
      const u=i+.5-L/2;
      trim(u,2.213,.109,.934,.872,.142,blue);
      if(!front||Math.abs(u)>4.45){
        for(const s of sides)face.beam([u-.381,2.641+s*.331,.212],[u+.381,2.641-s*.331,.212],.088,cream);
      }
    }
    trim(0,3.246,.122,L+.271,.183,.263,navy);
  });
  const edge=z+d/2;
  box(bits,x,2.811,edge+.248,8.883,.866,.271,cream);
  model.sign=['DYE WORKS',x,2.872,edge+.435,8.76,.75,'#315965'];
  const span=w/2+.331,run=d/2+.433,rise=1.197/run;
  for(const s of sides){
    const a=z+Math.min(0,s*run),b=z+Math.max(0,s*run);
    valleySheet(model,x,span,a,b,h+(s<0?1.197:0),h+(s>0?1.197:0),h,'#365264',brick,blue);
    box(model.facade,x,h-.05,z+s*d/2,w,1.206,.128,brick);
    for(let j=-5;j<=5;j++){
      const u=x+j;
      box(model.panes,u,h+.146,z+s*(d/2+.093),.873,.641,.073,'#6a7a87');
      box(bits,u,h+.111,z+s*(d/2+.158),.049,.731,.084,blue);
      box(bits,u,h+.499,z+s*(d/2+.166),.896,.064,.086,tin);
    }
    const u=x+s*3.689,v=z-1.721,y=h+1.721*rise;
    slope(bits,u,y+.053,v,1.483,.14,1.448,-rise,iron);
    kiln(model,u,v,y+.013,s>0?.885:1.119);
    can(bits,u,h+.898,z,.262,1.713,iron);
    bits.limb([u,h+1.712,z],[u,h+1.712,v],.248,iron);
  }
  bits.limb([x-3.689,h+1.712,z],[x+3.689,h+1.712,z],.259,tin);
  for(let j=-4;j<=4;j++){
    const u=x+j*.812;
    if(j%2===0)box(bits,u,h-.032,z,.127,1.692,.197,navy);
    box(bits,u,h+1.54,z,.088,.347,.362,iron);
  }
  gutters(scene,span,run,h+1.197,navy);
  return model;
}
