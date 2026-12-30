import {depositGrid} from './roofDeposits.js';
import {THREE,matrixAt} from './surface.js';
import {box,sides,slope} from './blackpineJoinery.js';
import {shop,flat,snow,turned,arc,iron,brass,cream} from './arcadeJoinery.js';
const blue='#1c3a55',ash='#988e81',lead='#464d58',zinc='#7d8789',sill='#d4c6ad',olive='#566049',deep='#31382e';
const sack=new THREE.SphereGeometry(.5,10,6);
const saucer=new THREE.CylinderGeometry(.5,.5,1,24).rotateX(Math.PI/2);
export function nightCourt(map,{q}){
  const a=shop(map,q,5.247,'#aa9d8b',lead,sill,'ashlar');
  const {model,x,z,w,d,h,put,F,pane,sign}=a,{bits}=model;
  // Two stone piers on solid masonry on either side of the entry bay.
  // The arch springs above all four breakable sections of the front wall.
  for(const u of [-1.142,4.1]){
    const X=x+u,Z=F+.461;
    put(u,.043,.38,1.106,.336,.611,lead);
    put(u,.363,.396,1.02,.181,.593,cream);
    for(let i=0;i<7;i++)turned(bits,X,.544+.355*i,Z,.732-.014*i,.35,i%2?sill:'#c1b7a4');
    for(let i=0;i<14;i++){
      const theta=i*2*Math.PI/14;
      bits.limb([X+.364*Math.sin(theta),.591,Z+.364*Math.cos(theta)],
        [X+.324*Math.sin(theta),2.946,Z+.324*Math.cos(theta)],.043,ash);
    }
    put(u,3.024,.396,.835,.138,.734,lead);
    put(u,3.145,.396,1.112,.167,.827,sill);
  }
  for(const i of [-1,1]){
    const u=-.079+i*4.9;
    put(u,.652,.134,1.121,1.083,.121,blue);
    for(let j=0;j<6;j++)put(u+.054*(j%2),.831+.101*j,.201,.684-.106*(j%3),.029,.021,brass);
  }
  put(1.474,3.307,.446,6.837,.238,1.045,ash);
  put(1.474,3.546,.454,7.102,.12,1.13,cream);
  snow(model,x+1.474,3.664,F+.482,7.077,1.061,.129);
  // A fan window sits under the weathered relief of a balance scale.
  for(const i of [-1,1]){
    const u=1.471+i*1.827;
    pane(u,3.723,.147,1.873,.817,.191);
    for(let j=-1;j<=1;j++)put(u+.553*j,3.651,.267,.064,.938,.064,sill);
  }
  bits.add(saucer,matrixAt(x+1.47,4.208,F+.279,1.057,1.057,.238),blue);
  put(1.47,3.863,.431,.044,.708,.057,brass);
  put(1.47,4.39,.437,.764,.045,.063,brass);
  put(1.47,3.864,.438,.355,.041,.058,brass);
  for(const i of sides){
    const X=x+1.47+i*.307,Z=F+.459;
    for(const s of sides)bits.limb([X,4.42,Z],[X+s*.139,4.112,Z],.018,brass);
    arc(bits,t=>[X+.142*Math.cos(t),4.112-.089*Math.sin(t),Z],0,Math.PI,12,.023,brass);
  }
  // Keep sign and plaque above the passage and below its architrave.
  sign('NIGHT COURT',2.525,1.079,4.588,.592,blue,1.474);
  flat(a,'#49545c',ash);
  // Two raised roof windows with visible putty bars and cast zinc curbs.
  for(const s of sides){
    const X=x+s*3.185;
    box(bits,X,h+.097,z,3.642,.521,6.519,sill);
    // Thin drift banks at the lower edge of the pitched glass. Leave the
    // upper panes clear during a partial thaw.
    depositGrid(model,25,32,false,(u,v)=>{
      const V=(v-.5)*6.122,Y=h+1.127+.367*(1.53-Math.abs(V));
      return {base:[X+(u-.5)*3.398,Y-.005,z+V],depth:.042+.06*Math.abs(V)+.019*Math.cos(41*u+7*v)};
    });
    for(const k of sides){
      const Z=z+k*1.53,pitch=-k*.367;
      slope(model.panes,X,h+1.127,Z,3.398,.082,3.097,pitch,'#486270');
      for(let i=-3;i<=3;i++)slope(bits,X+.565*i,h+1.223,Z,.069,.123,3.159,pitch,lead);
      for(let j=0;j<=2;j++)box(bits,X,h+1.754-j*.367,z+k*j,3.472,.077,.084,zinc);
      for(let j=-5;j<=5;j++){
        const y=h+1.708-Math.abs(j)*.202;
        box(bits,X+k*1.709,h+.571,z+j*.557,.137,y-h-.545,.57,lead);
      }
    }
  }
  return model;
}

export function eastGuard(map,{q}){
  const a=shop(map,q,3.479,'#687259',deep,'#9c9b82','panel');
  const {model,x,z,w,d,F,h,put,pane,sign}=a,{bits}=model;
  flat(a,'#68695b','#999583');
  // Concrete sandbag recess and a separate lockable duty board.
  for(let i=0;i<5;i++)for(let j=0;j<3;j++){
    const u=-5.517+j*.934+(i%2)*.176,y=.02+i*.209;
    bits.add(sack,matrixAt(x+u,y+.155,F+.003+.381,1.072,.333,.49),i%2?'#a08962':'#8e7a56');
  }
  put(-4.477,1.161,.183,2.422,.696,.18,deep);
  pane(-4.477,1.307,.295,2.136,.293,.072,'#27383f');
  put(-4.477,1.621,.389,2.597,.117,.548,olive);
  put(2.48,.817,.163,.867,.936,.144,deep);
  for(let i=0;i<2;i++){
    put(2.27+i*.416,1.018,.251,.364,.526,.031,i?cream:'#c4bca5');
    for(let j=0;j<5;j++)put(2.24+i*.416,1.101+j*.073,.272,.223,.021,.013,lead);
  }
  sign('GUARD POST',2.653,.582,4.917,.635,deep);
  // Roof watch cabin has angled armoured glazing, a shade, and a raised
  // weather cap. Its narrow access ladder is on the solid rear wall.
  const X=x-2.222,Z=z+.338,Y=h+.221;
  box(bits,X,h+.063,Z,4.261,.299,3.941,deep);
  box(bits,X,Y+.148,Z,3.871,1.106,3.556,olive);
  for(const s of sides){
    box(model.panes,X,Y+1.255,Z+s*1.701,3.788,.789,.124,'#394f56');
    box(model.panes,X+s*1.842,Y+1.254,Z,.131,.788,3.434,'#394f56');
    for(const j of [-1,0,1]){
      box(bits,X+j*1.817,Y+1.211,Z+s*1.729,.154,.933,.217,deep);
      box(bits,X+s*1.858,Y+1.211,Z+j*1.624,.171,.933,.152,deep);
    }
    const p=x+4.9+s*.294;
    turned(bits,p,.27,z-d/2-.324,.069,h+.689,zinc);
    for(let i=0;i<4;i++)box(bits,p,.589+.863*i,z-d/2-.169,.079,.085,.343,iron);
  }
  for(let j=0;j<12;j++)box(bits,x+4.9,.481+.306*j,z-d/2-.324,.627,.048,.062,zinc);
  box(bits,X,Y+2.008,Z,4.814,.197,4.464,deep);
  box(bits,X,Y+2.204,Z,4.653,.073,4.284,olive);
  snow(model,X,Y+2.274,Z,4.641,4.275,.204);
  const mast=x+3.207;
  for(const [base,span,diam] of [[.084,.417,.671],[.463,2.542,.116],[2.995,1.619,.065],[4.612,1.893,.032]])
    turned(bits,mast,h+base,z-.471,diam,span,iron);
  for(const s of sides)bits.limb([mast,h+3.326,z-.471],[mast+s*1.958,h+.212,z+s*2.761],.021,zinc);
  return model;
}
