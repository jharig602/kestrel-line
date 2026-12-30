// Telegraph Office. The surviving PAPER & INK fascia ties the office to
// its old retail use. Form rolls, pigeonholes and an ink display flank it.
import {THREE} from './surface.js';
import {box,sides,envelope,brass,slope,slate} from './blackpineJoinery.js';
import {faces,cream,tin,iron,can,disk,gutters,frost} from './depotFabric.js';
import {depositGrid} from './roofDeposits.js';
const blue='#18504e',ink='#263347',oak='#7b4930',pine='#4f3328',ivory='#e4cea3',green='#639c89';
const spool=new THREE.CylinderGeometry(.5,.5,1,14);
function daybook(model,x,z,forms){
  const {bits,panes}=model;
  box(bits,x,.059,z+.136,2.736,1.968,.187,blue);
  box(panes,x,.557,z+.241,2.418,1.397,.071,'#3c494a');
  for(const k of sides){
    box(bits,x+k*1.224,.117,z+.334,.167,1.907,.267,pine);
    box(bits,x+k*1.225,.239,z+.486,.084,1.65,.083,brass);
  }
  for(let j=0;j<3;j++){
    const h=.547+j*.65;
    box(bits,x,h,z+.437,2.572,.106,.612,oak);
    box(bits,x,h+.013,z+.748,2.612,.054,.057,brass);
  }
  box(bits,x,.131,z+.322,2.159,.283,.121,brass);
  box(bits,x,.18,z+.397,2.062,.185,.084,blue);
  if(forms){
    for(let j=0;j<2;j++)for(let i=0;i<9;i++){
      const u=x+(i-4)*.246,y=.844+j*.655;
      bits.add(spool,new THREE.Matrix4().makeRotationX(Math.PI/2)
        .scale(new THREE.Vector3(.232,.491,.224)).setPosition(u,y,z+.51),i%3?ivory:cream);
      disk(bits,u,y,z+.766,.112,.039,oak);
      disk(bits,u,y,z+.789,.068,.021,pine);
    }
    for(let i=0;i<5;i++)box(bits,x+(i-2)*.421,1.013,z+.449,.362,.175,.343,i%2?oak:ink);
  }else{
    for(let i=-3;i<=3;i++){
      const a=x+i*.304,c=i%3?'#38506b':'#5b2522';
      box(bits,a,.661,z+.467,.229,.274,.213,c);
      can(bits,a,.978,z+.467,.136,.124,c);
      can(bits,a,1.034,z+.467,.166,.065,brass);
      box(bits,a,.739,z+.582,.139,.126,.03,cream);
    }
    for(let i=-4;i<=4;i++){
      box(bits,x+i*.261,1.301,z+.421,.227,.458,.297,oak);
      box(bits,x+i*.261,1.329,z+.604,.179,.332,.084,i%3?ivory:cream);
      box(bits,x+i*.261,1.453,z+.66,.192,.094,.058,brass);
    }
  }
  slope(bits,x,2.263,z+.554,2.93,.097,1.192,-.226,blue);
  box(bits,x,2.018,z+1.137,2.943,.18,.111,brass);
  frost(model,x,2.312,z+.554,2.919,1.177,.111,-.226);
}
function telegraph(model,x,z,h){
  const {bits}=model;
  for(const k of sides){
    const a=x+k*2.951;
    box(bits,a,h-.806,z,.372,1.247,.373,pine);
    can(bits,a,h+1.523,z,.189,3.313,oak);
    can(bits,a,h+3.16,z,.245,.17,tin);
    for(const v of [-1,1])bits.limb([a,h+.949,z],[a+v*.831,h-.348,z],.073,iron);
    for(let j=0;j<2;j++){
      const y=h+1.885+j*.871;
      box(bits,a,y,z,.159,.173,2.888,oak);
      for(const v of [-1,1])bits.limb([a,y-.524,z],[a,y+.049,z+v*1.079],.089,iron);
      for(const t of [-1.256,-.586,.586,1.256]){
        can(bits,a,y+.226,z+t,.062,.256,iron);
        can(bits,a,y+.318,z+t,.173,.202,green);
        can(bits,a,y+.337,z+t,.213,.051,cream);
      }
    }
  }
  for(let j=0;j<2;j++)for(const t of [-1.256,-.586,.586,1.256]){
    const at=u=>[x+(u*2-1)*2.951,h+2.292+j*.871-(1.39+.16*Math.sin(t*4))*u*(1-u),z+t];
    for(let i=0;i<12;i++)bits.limb(at(i/12),at((i+1)/12),.032,iron);
  }
}
export function pressTelegraph(map,p){
  const scene=envelope(p.q),{model,x,z,w,d}=scene,h=3.932,span=w/2+.348,run=d/2+.366;
  const {bits}=model;
  faces(map,p,scene,h,'#c89b72',pine,blue,({trim,bays,L,front})=>{
    for(const {u,width,door,glass} of bays){
      if(door||glass)continue;
      if(front&&width===3)daybook(model,x+u,z+d/2,u<0);
      else for(let j=0;j<width;j++){
        const a=u-width/2+j+.5;
        trim(a,.217,.106,.897,1.641,.083,oak);
        trim(a,.315,.157,.764,1.439,.083,cream);
        trim(a,.44,.191,.599,1.173,.094,blue);
      }
    }
    trim(0,2.079,.071,L,.147,.227,oak);
    trim(0,2.606,.085,L+.11,.144,.269,brass);
    trim(0,3.699,.158,L+.244,.154,.292,pine);
    for(let j=0;j<L;j++)trim(j+.5-L/2,3.374,.162,.226,.356,.212,cream);
  });
  box(bits,x,2.784,z+d/2+.277,7.482,.928,.241,cream);
  model.sign=['PAPER   &   INK',x,2.872,z+d/2+.435,7.3,.75,'#1d5150'];
  const pitch=.379;
  slate(model.skin,{x,z,span,run,eave:h,pitch,hip:false,tint:new THREE.Color('#51636f').toArray()});
  depositGrid(model,42,39,false,(u,v)=>{
    const a=(2*u-1)*span,b=(2*v-1)*run;
    return {base:[x+a,h+pitch*(run-Math.abs(b))-.009,z+b],depth:.181+.029*Math.cos(5*a+b)};
  });
  for(const s of sides){
    const u=x+w/2*s;
    for(const k of sides){
      const {facade}=model,start=facade.p.length;
      box(facade,u,h-.146,z+k*run/2,.186,run*pitch+.154,run,oak);
      for(let i=start;i<facade.p.length;i+=3)if(facade.p[i+1]>h)
        facade.p[i+1]=h+pitch*(run-Math.abs(facade.p[i+2]-z));
      slope(bits,u+s*.155,h+pitch*run/2-.099,z+k*run/2,.414,.223,run+.061,-k*pitch,blue);
    }
  }
  box(bits,x,h+run*pitch-.063,z,span*2+.137,.168,.363,blue);
  telegraph(model,x,z,h+run*pitch);
  gutters(scene,span,run,h,ink);
  return model;
}
