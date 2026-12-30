// West Office, Warden's Office and Watch House use the original openings.
import {THREE,matrixAt} from './surface.js';
import {box,slate,slope,sides} from './blackpineJoinery.js';
import {shop,snow,iron,cream,brass,turned,arc,flat} from './arcadeJoinery.js';
import {depositGrid} from './roofDeposits.js';
import {valleySheet} from './valleySheet.js';
const bronze='#716144',copper='#598782',coal='#302d2e',zinc='#929997',red='#873b30',blue='#284454',mortar='#c5b495';
const disc=new THREE.CylinderGeometry(.5,.5,1,24).rotateX(Math.PI/2);
function hip(a,pitch,colour){
  const {x,z,w,d,h,model:m}=a,span=w*.5+.31,run=d*.5+.31,ridge=h+run*pitch;
  slate(m.skin,{x,z,span,run,eave:h,pitch,hip:true,tint:new THREE.Color(colour).toArray()});
  for(const k of sides){
    box(m.bits,x,h-.126,z+k*run,2*span,.155,.103,bronze);
    box(m.bits,x+k*span,h-.126,z,.103,.155,2*run,bronze);
    for(const t of sides)m.bits.limb([x+k*span,h+.05,z+t*run],[x+k*(span-run),ridge+.051,z],.12,bronze);
  }
  box(m.bits,x,ridge+.018,z,(span-run)*2+.153,.127,.151,bronze);
  depositGrid(m,45,41,false,(u,v)=>{
    const X=(u*2-1)*span,Z=(v*2-1)*run,r=Math.min(span-Math.abs(X),run-Math.abs(Z));
    return {base:[x+X,h+pitch*r-.019,z+Z],depth:.168+.025*Math.cos(5*X+Z)+.016*Math.sin(21*v+6*u)};
  });
  return ridge;
}
export function westOffice(map,{q}){
  const a=shop(map,q,3.972,'#8a7a60',blue,mortar,'ashlar');
  const {x,z,F,model,sign,put,pane}=a,{bits}=model;
  sign('TOLL',2.678,.533,4.21,.716,blue);
  // Twin brass ticket stations, each with a separate bell, drawer and rate card.
  for(const u of [-3.5,2.5]){
    put(u,.087,.183,1.603,1.797,.177,blue);
    pane(u,.862,.308,1.372,.914,.068,'#496473');
    for(let j=-3;j<=3;j++)put(u+j*.19,.87,.352,.021,.916,.033,brass);
    put(u,.821,.424,1.794,.093,.66,zinc);
    put(u,.963,.49,.393,.294,.207,iron);
    put(u,1.036,.601,.293,.094,.023,coal);
    put(u,.335,.281,.83,.363,.125,bronze);
    for(let i=0;i<3;i++)put(u,.377+.107*i,.354,.575-i*.071,.022,.015,cream);
    const X=x+u+.555;
    turned(bits,X,.918,F+.562,.253,.061,iron);
    turned(bits,X,.969,F+.562,.174,.068,brass);
    turned(bits,X,1.031,F+.562,.056,.048,zinc);
    slope(bits,x+u,2.29,F+.481,1.996,.132,1.04,-.275,blue);
    for(const k of sides)bits.limb([x+u+.766*k,2.28,F+.84],[x+u+.766*k,2.879,F+.135],.053,iron);
  }
  const ridge=hip(a,.464,'#813b2b');
  // Square glazed lantern above the revenue desk with a folded copper crown.
  box(bits,x,ridge-.41,z,2.375,.593,2.124,blue);
  for(const k of sides){
    box(model.panes,x,ridge+.149,z+k*.924,2.075,.699,.087,'#4e6869');
    box(model.panes,x+k*1.003,ridge+.149,z,.081,.699,1.82,'#4e6869');
    for(let j=-2;j<=2;j++){
      box(bits,x+j*.49,ridge+.141,z+k*.956,.065,.751,.113,bronze);
      box(bits,x+k*1.037,ridge+.141,z+j*.453,.102,.751,.061,bronze);
    }
  }
  box(bits,x,ridge+.852,z,2.514,.131,2.293,bronze);
  const cap=new THREE.CylinderGeometry(.18,1.747,1.058,4,1,false,Math.PI*.25);
  bits.add(cap,matrixAt(x,ridge+1.489,z,1,1,.93),copper);
  turned(bits,x,ridge+1.994,z,.109,.532,brass);
  depositGrid(model,20,20,false,(u,v)=>{
    const A=u*2-1,B=v*2-1;
    return {base:[x+1.23*A,ridge+2.003-Math.max(0,Math.max(Math.abs(A),Math.abs(B))-.107)*1.192,z+1.144*B],depth:.105+.012*Math.cos(13*u)};
  });
  return model;
}
export function wardenHouse(map,{q}){
  const a=shop(map,q,4.627,'#794536',coal,'#c7b796','brick');
  const {x,z,F,h,w,d,model,put,pane,sign}=a,{bits}=model;
  // Iron notice cases and rows of numbered key hooks on the two solid bays.
  for(const u of [-4.478,4.943]){
    put(u,.581,.137,1.714,1.225,.146,coal);
    pane(u,.641,.221,1.577,1.113,.059,'#435553');
    for(let j=-2;j<=2;j++){
      const U=u+j*.264;
      put(U,1.226,.265,.194,.229,.028,cream);
      put(U,1.309,.29,.104,.053,.027,red);
      put(U,1.13,.327,.043,.07,.16,brass);
      if(j===1)continue;
      arc(bits,t=>[x+U+.067*Math.cos(t),1.077+.067*Math.sin(t),F+.39],0,Math.PI*2,12,.022,brass);
      put(U,.816,.389,.03,.203,.027,brass);
      put(U+.031,.824,.39,.087,.05,.026,brass);
    }
  }
  sign('WARDEN',2.431,.468,4.264,.649,coal,1);
  for(const k of sides){
    const U=1+k*1.544;
    put(U,.08,.251,.521,2.224,.374,mortar);
    put(U,.034,.239,.704,.281,.489,bronze);
    put(U,2.129,.26,.696,.226,.457,mortar);
    bits.limb([x+1,4.043,F+.38],[x+1+2.382*k,3.17,F+.38],.171,mortar);
  }
  bits.add(disc,matrixAt(x+1,3.51,F+.298,.634,.634,.2),bronze);
  bits.add(disc,matrixAt(x+1,3.51,F+.409,.49,.49,.052),coal);
  put(1,3.302,.447,.065,.402,.061,brass);
  const run=d*.5+.314;
  for(const k of sides){
    const e=z+k*run;
    valleySheet(model,x,w/2+.33,Math.min(z,e),Math.max(z,e),k<0?h:h+2.437,k<0?h+2.437:h,h,'#56595d',red,coal);
    box(bits,x,h-.113,e,w+.687,.157,.145,coal);
  }
  box(bits,x,h+2.403,z,w+.762,.181,.21,zinc);
  for(const k of sides){
    const X=x+k*4.556;
    for(let j=0;j<11;j++)box(bits,X,h+1.304+j*.19,z,1.013,j===10?.246:.189,.921,j%2?'#7c463a':'#854c39');
    box(bits,X,h+3.571,z,1.263,.167,1.116,mortar);
    snow(model,X,h+3.732,z,1.256,1.111,.183);
    for(const j of sides){
      turned(bits,X+j*.269,h+3.737,z,.371,.412,red);
      turned(bits,X+j*.269,h+4.1,z,.42,.162,coal);
      model.vents.push([X+j*.269,h+4.261,z]);
    }
  }
  return model;
}

export function watchHouse(map,{q}){
  const a=shop(map,q,3.772,'#625e50',iron,'#978977','ribbed');
  const {x,z,F,model,h,put,pane}=a,{bits}=model;
  flat(a,'#5c584b',iron);
  // A hand-cranked shutter is stored in the hood above each window.
  for(const [u,l] of [[-6.5,.919],[-3.5,.992],[2.5,.979],[6.5,.929]]){
    put(u,2.205,.214,l,.29,.31,iron);
    for(let j=0;j<3;j++)put(u,2.246+j*.072,.387,l-.077,.023,.061,bronze);
  }
  put(-1.532,.449,.128,2.227,1.3,.137,blue);
  pane(-1.532,.536,.251,2.07,1.106,.083,'#565742');
  for(let j=-2;j<=2;j++){
    put(-1.532+.38*j,.652,.306,.261,.717,.026,mortar);
    put(-1.532+.38*j,1.167,.327,.188,.109,.027,red);
  }
  // Red and green signal lenses beside the doorway are passive glass.
  for(let j=0;j<3;j++){
    const U=4+j*.532;
    bits.add(disc,matrixAt(x+U,1.362,F+.256,.474,.474,.382),coal);
    bits.add(disc,matrixAt(x+U,1.362,F+.463,.362,.362,.097),[red,'#947025','#3b5c47'][j]);
    put(U,1.586,.433,.51,.074,.54,iron);
  }
  // Braced octagonal watch gallery with overhanging balcony and baffle roof.
  const X=x-1.25,Z=z-.314,y=h+3.479;
  const pt=(i,r,H)=>[X+Math.sin(i*Math.PI/4)*r,H,Z+Math.cos(i*Math.PI/4)*r];
  for(let k=0;k<8;k++){
    const beam=(i0,r0,y0,i1,r1,y1,t,c)=>bits.limb(pt(i0,r0,y0),pt(i1,r1,y1),t,c);
    beam(k,2.912,h+.073,k,1.859,y,.266,iron);
    beam(k,2.804,h+.269,k+1,1.971,y-.211,.099,bronze);
    beam(k,2.123,h+2.563,k+1,2.123,h+2.563,.226,iron);
    beam(k,2.898,y,k,2.898,y+1.068,.075,zinc);
    for(const d of [.52,1.033])beam(k,2.898,y+d,k+1,2.898,y+d,.071,zinc);
    beam(k,2.18,y+.426,k,2.429,y+2.217,.128,iron);
    const corners=[pt(k,2.18,y+.64),pt(k+1,2.18,y+.64),pt(k+1,2.417,y+2.132),pt(k,2.417,y+2.132)];
    const N=new THREE.Vector3(...pt(k+.5,1,-.149)).sub(new THREE.Vector3(X,0,Z)).normalize().toArray();
    model.panes.quad(...corners,N,[[0,0],[1,0],[1,1],[0,1]],[.071,.137,.162]);
  }
  const block=(at,low,high,len,c)=>bits.add(new THREE.CylinderGeometry(high,low,len,8),matrixAt(X,at+len/2,Z,1,1,1),c);
  block(y-.17,3.184,3.184,.251,iron);
  block(y+.071,2.192,2.192,.609,'#685343');
  block(y+2.113,2.88,2.88,.146,iron);
  block(y+2.24,2.86,.261,.851,copper);
  turned(bits,X,y+3.089,Z,.165,2.257,zinc);
  for(const k of sides)bits.limb([X,y+4.764,Z],[X+1.034*k,y+4.764,Z],.051,iron);
  depositGrid(model,12,48,true,(u,v)=>{
    const a=v*2*Math.PI,b=(v*8%1-.5)*Math.PI/4,r=(.17+u*2.654)*Math.cos(Math.PI/8)/Math.cos(b);
    return {base:[X+r*Math.sin(a),y+3.083-.868*u,Z+r*Math.cos(a)],depth:.12+.041*Math.sin(4*a)*u};
  });
  return model;
}
