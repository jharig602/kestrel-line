import {THREE,matrixAt} from './surface.js';
import {box,sides,slope} from './blackpineJoinery.js';
import {shop,turned,snow,iron,cream,oak,brass} from './arcadeJoinery.js';
import {depositGrid} from './roofDeposits.js';
import {valleySheet} from './valleySheet.js';
const teal='#385450',rust='#784132',linen=['#a77456','#dbcba9','#977850','#495563','#99716a','#ac9a82'];
const roll=new THREE.CylinderGeometry(.5,.5,1,16).rotateZ(Math.PI/2);
export function weaverHouse(map,{q}){
  const a=shop(map,q,3.979,'#b5966e',oak,'#957156','panel');
  const {x,z,w,d,F,h,put,sign,model}=a,{bits}=model;
  // Selvage and paper trims on two racks of rolled linen.
  for(const k of sides){
    const u=k*3.517;
    put(u,.147,.16,2.582,1.857,.152,teal);
    for(let i=0;i<5;i++){
      const y=.429+i*.32,c=linen[i+(k>0?1:0)];
      bits.add(roll,matrixAt(x+u,y,F+.411,2.01,.28,.28),c);
      bits.add(roll,matrixAt(x+u,y,F+.411,2.468,.106,.106),brass);
      for(const j of sides){
        bits.add(roll,matrixAt(x+u+j*.819,y,F+.411,.065,.29,.29),cream);
        put(u+j*1.141,y-.121,.386,.118,.079,.486,oak);
      }
      put(u+.307,y-.119,.565,.216,.206,.022,cream);
      put(u+.307,y-.056,.586,.136,.034,.013,iron);
    }
    for(const j of sides)put(u+j*1.257,.142,.329,.134,1.811,.419,oak);
    put(u,1.953,.331,2.739,.123,.682,oak);
  }
  sign('LINEN',2.75,.549,5.782,.694,rust);
  // Fluted cloth valance and scalloped front, supported by two iron stays.
  for(let j=-8;j<=8;j++){
    const U=j*.535,C=j%2===0?'#9b624a':'#c9ae83';
    slope(bits,x+U,2.446,F+.667,.534,.068,1.287,-.285,C);
    for(let i=-3;i<=3;i++){
      const low=2.062+.011*i*i;
      put(U+i*.076,low,1.296,.078,2.273-low,.069,C);
    }
  }
  for(const k of sides)bits.limb([x+k*4.329,2.211,F+1.277],[x+k*4.329,2.978,F+.177],.071,iron);
  depositGrid(model,37,9,false,(u,v)=>{
    const V=(v-.5)*1.274;
    return {base:[x+(u-.5)*9.026,2.466-.285*V,F+.667+V],depth:.09+.025*Math.cos(13*u)-.026*v};
  });
  // A glazed loom shed faces the shorter rear pitch.
  const span=w*.5+.343,back=z-d*.5-.251,fold=z-1.415,front=z+d*.5+.251;
  valleySheet(model,x,span,back,fold,h,h+1.201,h,teal,rust,iron);
  valleySheet(model,x,span,fold,front,h+2.488,h,h,'#556665',rust,iron);
  box(bits,x,h+1.206,fold,2*span,.144,.241,oak);
  for(let i=-5;i<=5;i++){
    box(model.panes,x+.93*i,h+1.274,fold,.879,1.177,.092,'#517176');
    box(bits,x+.93*i-.453,h+1.239,fold,.071,1.219,.149,oak);
  }
  box(bits,x,h+2.437,fold,2*span+.153,.151,.277,iron);
  return model;
}

const fleece=new THREE.SphereGeometry(.5,14,9);
export function woolStore(map,{q}){
  const a=shop(map,q,4.254,'#965746',teal,'#c6a783','brick');
  const {x,z,w,d,h,F,sign,put,pane,model}=a,{bits}=model;
  sign('WOOL STORE',2.944,.596,6.064,.682,teal);
  // Bales bulge between the two bindings. The lean-to sits on wall bays.
  for(const k of sides){
    const u=k*3;
    put(u,.081,.444,2.604,.154,.861,oak);
    pane(u,1.311,.136,2.136,.614,.085,'#635442');
    for(let i=0;i<3;i++){
      const U=u+(i===2?.094:i?-.604:.604),Y=i===2?.966:.242;
      const C=i===2?'#a89471':'#bfb194';
      put(U,Y,.493,1.088,.684,.727,C);
      for(const v of [-.402,0,.402])bits.add(fleece,matrixAt(x+U+v,Y+.346,F+.769,.505,.696,.368),C);
      for(const j of sides){
        put(U+.24*j,Y+.003,.902,.068,.716,.088,teal);
        put(U+.24*j,Y+.696,.539,.068,.034,.809,teal);
      }
      put(U,Y+.299,.969,.226,.144,.029,cream);
    }
    slope(bits,x+u,2.362,F+.614,2.939,.136,1.21,-.181,teal);
    for(const j of sides)bits.limb([x+u+j*1.157,2.271,F+1.196],[x+u+j*1.157,2.871,F+.104],.065,iron);
  }
  // Narrow gambrel with a pair of ridge ventilators and flashed feet.
  const span=w/2+.31,run=d/2+.319;
  for(const k of sides){
    const Z=z+k*2.863,T=z+k*run;
    const panels=k>0?[[z,Z,2.844,2.196],[Z,T,2.196,0]]:[[T,Z,0,2.196],[Z,z,2.196,2.844]];
    for(const [l,r,lo,hi] of panels)valleySheet(model,x,span,l,r,h+lo,h+hi,h,'#6f564b',rust,iron);
    box(bits,x,h+2.146,Z,span*2+.066,.151,.163,iron);
    const X=x+k*2.381;
    turned(bits,X,h+2.558,z,.981,.332,iron);
    turned(bits,X,h+2.866,z,.628,.525,teal);
    for(let j=0;j<4;j++)turned(bits,X,h+2.943+.121*j,z,.733,.039,cream);
    turned(bits,X,h+3.382,z,.918,.145,iron);
    model.vents.push([X,h+3.53,z]);
  }
  box(bits,x,h+2.804,z,span*2+.121,.126,.236,iron);
  snow(model,x,h+2.927,z,span*2,.21,.116);
  return model;
}
