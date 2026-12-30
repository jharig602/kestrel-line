import {THREE,matrixAt} from './surface.js';
import {box,sides,slope} from './blackpineJoinery.js';
import {valleySheet} from './valleySheet.js';
import {depositGrid} from './roofDeposits.js';
import {shop,flat,snow,turned,brass,iron,cream,teal,glass} from './arcadeJoinery.js';
const enamel='#194f5a',zinc='#88918b',lead='#525d61',sand='#bfa98e',red='#952f22';

// A pair of cantilevered departure shelters over the ticket and timetable bays.
export function arcadeCoach(map,{q}){
  const a=shop(map,q,3.868,'#946045',enamel,sand,'brick');
  const {model,x,z,w,d,h,put,pane,F,sign}=a,{bits}=model;
  model.steel=true;
  sign('COACH DEPOT',2.718,.674,6.94,.69,enamel);
  put(-2.329,.078,.189,2.239,1.93,.257,enamel);
  pane(-2.329,.639,.341,1.89,1.204,.064);
  for(const u of [-3.211,-2.723,-1.926,-1.435])put(u,.608,.387,.053,1.283,.054,brass);
  put(-2.329,.551,.291,2.37,.126,.611,sand);
  put(-2.329,.792,.396,.61,.338,.071,iron);
  put(-2.329,.853,.441,.461,.186,.041,cream);
  for(const k of sides){
    const u=k*5.106;
    put(u,2.178,.903,4.748,.185,1.873,enamel);
    put(u,2.374,.905,4.791,.081,1.926,zinc);
    for(let j=0;j<4;j++)put(u,2.211+j*.043,1.861,4.71,.012,.027,cream);
    snow(model,x+u,2.457,F+.937,4.781,1.857,.175);
    for(const l of sides){
      const X=x+u+l*1.73;
      bits.limb([X,2.4,F+1.711],[X,3.56,F+.158],.047,lead);
      bits.limb([X,2.48,F+.217],[X,2.48,F+1.718],.079,iron);
    }
    for(let j=0;j<3;j++){
      const X=x+u-.7+.7*j;
      box(bits,X,2.131,F+1.521,.29,.053,.251,brass);
    }
  }
  // The two route panels have separate headers, ruled fares and destination tabs.
  for(const k of sides){
    const u=4.877+k*.986;
    put(u,.438,.169,1.818,1.577,.201,iron);
    put(u,.516,.279,1.659,1.411,.057,cream);
    put(u,1.69,.317,1.659,.239,.04,k>0?red:teal);
    for(let j=0;j<7;j++){
      const y=.586+j*.156;
      put(u,y,.316,1.571,.021,.027,sand);
      put(u-.307,y+.052,.32,.819+.197*Math.sin(j*7+k),.049,.021,lead);
      for(const du of [.36,.633])put(u+du,y+.052,.32,.166,.049,.021,iron);
    }
  }
  // A monitor running east-west above the raised ventilation slots.
  const span=w/2+.32,run=d/2+.323;
  for(const k of sides){
    const outer=z+run*k,inner=z+k*1.035;
    valleySheet(model,x,span,Math.min(inner,outer),Math.max(inner,outer),
      k===1?h+1.236:h,k===1?h:h+1.236,h-.103,'#778784',enamel,iron);
    box(bits,x,h+1.106,inner,w+.314,.213,.156,iron);
    for(let j=0;j<13;j++){
      const X=x+(j-6)*1.148;
      box(model.panes,X,h+1.317,inner,1.086,.787,.084,glass);
      box(bits,X+.558,h+1.265,inner,.087,.882,.116,iron);
      for(let l=0;l<4;l++)box(bits,X,h+1.381+l*.194,inner+k*.079,1.149,.041,.188,zinc);
    }
    const X=x+k*(w/2-.077);
    box(bits,X,h-.044,z,.269,2.223,2.269,enamel);
    slope(model.skin,x,h+2.312,z+.601*k,w+.684,.138,1.249,-k*.271,lead);
    for(let j=-11;j<=11;j++)slope(bits,x+.671*j,h+2.397,z+.601*k,.056,.057,1.237,-k*.271,zinc);
  }
  box(bits,x,h+2.503,z,w+.755,.125,.26,zinc);
  depositGrid(model,67,13,false,(u,v)=>({
    base:[x+(u-.5)*(w+.66),h+2.504-Math.abs(v-.5)*.66,z+(v-.5)*2.43],depth:.147+.036*Math.cos(48*u)
  }));
  return model;
}
const copper='#51786b',ashlar='#bcac92',marble='#e0d4ba',reveal='#5d5145';
const seal=new THREE.CylinderGeometry(.5,.5,1,32).rotateX(Math.PI/2);
export function arcadeCustoms(map,{q}){
  const a=shop(map,q,6.569,ashlar,reveal,marble,'ashlar');
  const {model,x,z,h,w,d,F,put,sign}=a,{bits}=model;
  flat(a,'#5e6766',marble);
  // Stone quoins, pilasters and a dentilled cornice above the upper gallery.
  for(const k of sides){
    for(const side of sides){
      for(let j=0;j<9;j++)
        box(bits,x+side*(w/2-.413),j*.653+.108,z+k*(d/2+.141),j%2?.928:1.219,.611,.282,marble);
    }
    for(const u of [-12,-6,6,12]){
      const Z=z+k*(d/2+.152);
      box(bits,x+u,2.613,Z,2.635,2.806,.239,reveal);
      box(model.panes,x+u,2.787,Z+.144*k,2.431,2.367,.063,glass);
      for(const du of [-.438,.438])box(bits,x+u+du,2.737,Z+.213*k,.082,2.475,.078,marble);
      for(const y of [2.711,4.464,5.123])
        box(bits,x+u,y,Z+.211*k,2.489,.099,.103,marble);
      box(bits,x+u,2.52,Z+.178*k,2.789,.18,.412,marble);
      box(bits,x+u,5.326,Z+.13*k,2.879,.169,.316,marble);
    }
    for(let i=-29;i<=29;i++)
      box(bits,x+.618*i,h-.681,z+k*(d/2+.201),.304,.27,.257,marble);
  }
  for(const k of sides){
    for(const u of [1.954,4.67]){
      const X=x+k*u;
      box(bits,X,.016,F+.536,.717,.627,.759,marble);
      turned(bits,X,.62,F+.532,.714,.152,reveal);
      turned(bits,X,.77,F+.532,.534,3.091,marble);
      for(let i=0;i<10;i++){
        const t=i*Math.PI/5;
        turned(bits,X+.265*Math.cos(t),.882,F+.532+.265*Math.sin(t),.061,2.838,ashlar);
      }
      turned(bits,X,3.864,F+.532,.702,.174,brass);
      box(bits,X,4.022,F+.532,.843,.273,.824,marble);
    }


  }
  sign('CUSTOMS HALL',4.366,1.079,9.785,.954,teal);
  put(0,5.432,.432,10.823,.241,1.429,marble);
  for(const k of sides){
    const A=[x,7.941,F+1.028],B=[x+k*5.648,5.667,F+1.028];
    bits.limb(A,B,.239,marble);
    bits.limb([x,7.707,F+1.041],[x+k*4.811,5.754,F+1.041],.087,brass);
    for(let j=0;j<16;j++){
      const rise=2.23*(1-j/16);
      put(k*(j+.5)*.342,5.624,.491,.344,rise,.754,ashlar);
    }
  }
  bits.add(seal,matrixAt(x,6.496,F+.913,1.461,1.461,.132),copper);
  bits.add(seal,matrixAt(x,6.496,F+.995,1.18,1.18,.075),brass);
  for(const s of sides)bits.limb([x,6.206,F+1.076],[x+.453*s,6.677,F+1.076],.129,copper);
  snow(model,x,5.681,F+.54,10.823,1.181);
  // Long copper vault over the customs gallery, two independent roof courts.
  const ridge=h+2.366;
  for(let j=0;j<14;j++){
    const a=(j/14-.5)*Math.PI,b=((j+1)/14-.5)*Math.PI;
    const u=z+3.449*Math.sin(a),v=z+3.449*Math.sin(b);
    const Y=h+.357+2.009*Math.cos(a),T=h+.357+2.009*Math.cos(b);
    slope(model.panes,x,(Y+T)/2,(u+v)/2,15.142,.071,v-u+.005,(T-Y)/(v-u),'#54716f');
    for(let r=-6;r<=6;r++)bits.limb([x+1.266*r,Y+.038,u],[x+1.266*r,T+.038,v],.108,copper);
    for(const s of sides)box(bits,x+s*7.559,h+.043,(u+v)*.5,.153,(Y+T)*.5-h,v-u+.009,teal);
  }
  depositGrid(model,54,30,false,(u,v)=>{
    const t=(v-.5)*Math.PI;
    return {base:[x+(u-.5)*15.159,ridge-2.045+2.009*Math.cos(t),z+3.449*Math.sin(t)],depth:.259*Math.cos(t)**2};
  });
  for(const s of sides){
    const X=x+s*12.859;
    for(let j=0;j<4;j++){
      const Z=z-3+j*2;
      box(bits,X,h+.092,Z,6.806,.236,1.614,lead);
      for(let k=0;k<6;k++)slope(model.panes,X+(k-2.5)*1.12,h+.558,Z,1.073,.099,1.569,-.236,'#355369');
      for(let k=-3;k<=3;k++)slope(bits,X+k*1.12,h+.592,Z,.056,.11,1.608,-.236,zinc);
      depositGrid(model,26,7,false,(u,v)=>({base:[X+(u-.5)*6.695,h+.586-(v-.5)*.374,Z+(v-.5)*1.56],depth:.147+.046*v}));
    }
  }
  return model;
}
