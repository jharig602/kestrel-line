import {THREE,matrixAt} from './surface.js';
import {box,slope,sides} from './blackpineJoinery.js';
import {shop,turned,iron,brass,cream,snow} from './arcadeJoinery.js';
import {valleySheet} from './valleySheet.js';
import {depositGrid} from './roofDeposits.js';
const coal='#25282b',caution='#c69b42',green='#35534c',zinc='#939490',red='#994732';
const spool=new THREE.TorusGeometry(.5,.087,8,24);
export function fieldService(map,{q}){
  const a=shop(map,q,4.113,'#557064',coal,'#ada388','ribbed');
  const {x,z,F,h,w,d,model,put,pane,sign}=a,{bits}=model;
  // Hose reels with guide brackets and a pressure box between them.
  for(const U of [-4,-1]){
    put(U,.519,.126,1.513,1.211,.193,coal);
    for(let j=0;j<6;j++)bits.add(spool,matrixAt(x+U,1.124,F+.226+.074*j,.993,.993,.458),j<5?iron:green);
    for(const k of sides){
      put(U+k*.58,.871,.343,.119,.62,.606,zinc);
      put(U+k*.232,1.625,.346,.149,.144,.63,caution);
      turned(bits,x+U+k*.237,.227,F+.501,.081,.257,brass);
    }
    put(U,1.031,.578,.604,.189,.261,caution);
    bits.limb([x+U,1.188,F+.745],[x+U+.238,.448,F+.507],.092,iron);
  }
  put(2.497,.619,.174,.807,1.154,.174,green);
  pane(2.497,1.211,.317,.619,.431,.134);
  for(let i=-1;i<=1;i++)put(2.497+.207*i,.828,.298,.104,.18,.085,i?red:caution);
  sign('FIELD SERVICE',2.593,.481,6.759,.746,green);
  // A single sheet falls to a low gutter along the shopfront.
  const span=w/2+.326,run=d/2+.219,rise=1.861;
  valleySheet(model,x,span,z-run,z+run,h+rise,h,h,green,'#575748',coal);
  box(model.facade,x,h-.071,z-d*.5,w,rise+.106,.174,green);
  box(bits,x,h-.155,z+run,2*span,.164,.171,zinc);
  for(const k of sides){
    const X=x+3.644*k,Z=z-1.326,Y=h+(run+1.326)*rise/(run*2);
    box(bits,X,Y-.194,Z,2.218,.743,1.992,iron);
    for(let j=0;j<8;j++)box(bits,X,Y+.546+.093*j,Z,1.966,.058,1.623,zinc);
    box(bits,X,Y+.511,Z,1.679,.76,1.501,coal);
    box(bits,X,Y+1.242,Z,2.321,.153,1.971,green);
    snow(model,X,Y+1.389,Z,2.311,1.966,.149);
    model.vents.push([X,Y+1.405,Z]);
    const end=x+k*1.396;
    bits.limb([X,Y+.76,Z+.626],[end,Y+.76,Z+.626],.162,zinc);
    bits.limb([end,Y+.76,Z+.626],[end,Y-.392,Z+.626],.162,zinc);
  }
  return model;
}

export function transitHall(map,{q}){
  const a=shop(map,q,6.534,'#845142','#504b42','#c4aa87','brick');
  const {x,z,h,F,w,d,model,sign,put,pane}=a,{bits}=model;
  // Five reserved loading bays. The central portal and upper windows
  // use the map's two independent grids.
  for(const U of [-9,-3,3.555,9]){
    const width=U===3.555?3.456:4.128;
    put(U,.046,.139,width+.188,2.312,.207,coal);
    for(let i=0;i<11;i++){
      const y=.064+i*.198;
      if(i===7)for(let j=-2;j<=2;j++)pane(U+j*width/5,y,.308,width/5-.047,.174,.097);
      else put(U,y,.266,width,.181,.102,i%3?'#596262':'#65675c');
    }
    for(const s of sides){
      const u=U+s*(width/2-.038);
      put(u,.071,.335,.161,2.309,.144,iron);
      put(u,.141,.547,.262,.734,.397,coal);
      for(let k=0;k<3;k++)put(u,.21+.241*k,.754,.241,.095,.025,caution);
    }
    put(U,2.232,.33,width+.431,.288,.358,iron);
    put(U,.514,.366,.737,.082,.098,coal);
  }
  sign('NORTH LINE   •   TRANSIT',4.617,.646,13.734,1.003,'#2f4550');
  for(const s of sides){
    const U=8.467*s;
    slope(bits,x+U,2.632,F+1.05,13.647,.19,2.104,-.104,'#56504a');
    box(bits,x+U,2.383,F+2.092,13.819,.258,.114,zinc);
    for(let j=-2;j<=2;j++){
      const X=x+U+2.817*j;
      bits.limb([X,2.598,F+1.889],[X,2.939,F+.092],.077,coal);
      bits.limb([X,2.381,F+2.069],[X,2.599,F+.105],.066,iron);
    }
    depositGrid(model,52,9,false,(u,v)=>{
      const V=(v-.5)*2.056;
      return {base:[x+U+(u-.5)*13.572,2.713-.104*V,F+1.05+V],depth:.124+.026*Math.cos(u*33)-.036*v};
    });
  }
  // Three north-light ridges with dirty industrial glazing on the steep face.
  const span=w/2+.335,run=d/2+.366;
  for(let j=0;j<3;j++){
    const low=z-run+j*run*2/3,high=low+run*2/3,fold=low+1.064;
    valleySheet(model,x,span,low,fold,h,h+1.947,h,'#485c69','#814538',iron);
    valleySheet(model,x,span,fold,high,h+1.947,h,h,j===1?'#78685d':'#7e7770','#814538',iron);
    box(bits,x,h+1.937,fold,2*span+.09,.199,.196,zinc);
    for(let i=-8;i<=8;i++){
      const X=x+i*1.801;
      slope(model.panes,X,h+.984,low+.511,1.72,.071,.985,1.83,'#426270');
      slope(bits,X+.872,h+.988,low+.511,.09,.131,1.003,1.83,coal);
    }
  }
  return model;
}
