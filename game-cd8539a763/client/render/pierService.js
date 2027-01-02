import {box,sides,slope} from './blackpineJoinery.js';
import {shop,turned,snow,flat,iron,cream} from './arcadeJoinery.js';
import {valleySheet} from './valleySheet.js';
const oxide='#8a432f',zinc='#90968e',slate='#485053',mortar='#ae9471',green='#1d6659';

// Brick vaults with protected clerestories and numbered customs seals.
// Keep the shutters above the actual openings on the dock level.
export function bondStore(map,{q}){
  const a=shop(map,q,5.341,'#764939','#4e433b',mortar,'ashlar');
  const {model,x,z,h,w,d,put,pane,sign,F}=a,{bits}=model;
  sign('BONDED STORE',3.486,.593,7.858,.928,'#623527');
  put(0,2.445,1.097,8.32,.194,2.386,slate);
  put(0,2.625,1.141,8.429,.084,2.389,zinc);
  snow(model,x,2.709,F+1.141,8.392,2.329);
  for(const s of sides){
    bits.limb([x+s*3.937,2.554,F+2.119],[x+s*3.937,4.891,F+.229],.078,iron);
    for(let i=0;i<3;i++){
      const u=s*(6.126+5.047*i);
      put(u,2.172,.154,4.031,2.526,.238,mortar);
      put(u,2.283,.286,3.749,2.306,.124,iron);
      for(let j=0;j<10;j++)put(u,2.367+.122*j,.391,3.574,.093,.114,slate);
      pane(u,3.673,.397,3.564,.836,.08,'#444e4c');
      for(let j=-6;j<=6;j++)put(u+j*.274,3.628,.484,.039,.973,.064,zinc);
      put(u,4.067,.505,3.633,.052,.066,iron);
      put(u,2.991,.508,.486,.513,.085,oxide);
      for(let j=0;j<=i;j++)put(u+(j-i/2)*.111,3.103,.563,.052,.271,.038,cream);
      put(u,4.699,.293,4.243,.149,.447,mortar);
      for(let j=-4;j<=4;j++)
        put(u+j*.433,4.854,.201,.229,.107,.37,mortar);
      const col=u+2.369*s;
      put(col,2.013,.135,.363,3.164,.337,oxide);
      put(col,2.017,.206,.516,.212,.478,mortar);
    }
    // Security grilles beneath the ventilation gallery wrap the narrow returns.
    for(let j=-2;j<=2;j++){
      const Z=z+j*2.773;
      box(model.panes,x+s*(w/2+.128),2.493,Z,.069,1.62,2.031,'#353e41');
      for(let k=-3;k<=3;k++)box(bits,x+s*(w/2+.203),2.407,Z+k*.311,.095,1.821,.064,zinc);
      for(const y of [2.327,4.151])box(bits,x+s*(w/2+.169),y,Z,.414,.13,2.493,mortar);
    }
  }
  for(const j of [-1,1]){
    const Z=z+j*5.04;
    valleySheet(model,x,w*.5+.334,Z-2.72,Z+2.72,h+(j===1?1.281:.162),h+(j===1?.162:1.281),h,slate,oxide,zinc);
  }
  // The central vent runs continuously, with paired louver banks.
  box(model.skin,x,h+1.105,z,w+.153,.183,4.72,slate);
  for(const s of sides){
    box(bits,x,h+1.175,z+s*2.279,w,.878,.153,iron);
    for(let j=0;j<4;j++)box(bits,x,h+1.343+j*.173,z+s*2.374,w+.048,.064,.181,zinc);
    for(let j=-7;j<=7;j++)box(bits,x+j*2.646,h+1.16,z+s*2.418,.124,.943,.176,oxide);
    valleySheet(model,x,w/2+.48,z+(s<0?-2.671:0),z+(s<0?0:2.671),h+(s<0?2.076:2.5),h+(s<0?2.5:2.076),h+1.109,oxide,oxide,zinc);
  }
  box(bits,x,h+2.452,z,w+1,.113,.303,zinc);
  return model;
}

// Whitewashed rail dispensary. Skylight, privacy glass, ceramic tile
// banding and a small steel frame over the stretcher entrance.
export function railAid(map,{q}){
  const a=shop(map,q,3.639,'#c7c9ba',green,'#949d96','ashlar');
  const {model,x,z,w,d,F,h,put,pane,sign}=a,{bits}=model;
  flat(a,'#777f79',cream);
  sign('RAIL CLINIC',2.668,.584,4.92,.682,green,.5);
  put(.5,2.204,1.124,5.184,.153,2.382,green);
  put(.5,2.353,1.147,5.23,.074,2.399,cream);
  snow(model,x+.5,2.427,F+1.147,5.198,2.378);
  for(const s of sides){
    const u=.5+s*3.667;
    put(u,1.989,.191,1.34,1.382,.234,green);
    put(u,2.206,.332,.321,.932,.067,cream);
    put(u,2.511,.338,.938,.32,.071,cream);
    for(let j=0;j<2;j++){
      const X=s*(5.52+j*1.617);
      pane(X,2.18,.193,1.446,.878,.101,'#7e9d9b');
      for(let k=-1;k<=1;k++)put(X+k*.708,2.141,.266,.068,.946,.064,cream);
      for(let k=0;k<=3;k++)put(X,2.151+k*.298,.288,1.462,.052,.078,cream);
    }
    bits.limb([x+.5+2.237*s,2.385,F+2.195],[x+.5+2.237*s,3.357,F+.274],.058,iron);
    const X=x+s*6.347;
    box(bits,X,h+.079,z-1.192,2.153,.723,2.462,green);
    for(let j=0;j<5;j++)box(bits,X,h+.184+j*.107,z+.052,1.94,.062,.093,iron);
    box(bits,X,h+.791,z-1.192,2.275,.093,2.592,zinc);
    snow(model,X,h+.884,z-1.192,2.241,2.566,.137);
    for(let j=0;j<3;j++)turned(bits,X+.531*(j-1),h+.082,z+1.417,.168,.415,zinc);
  }
  for(const s of sides){
    valleySheet(model,x,3.608,z+(s<0?-2.161:0),z+(s<0?0:2.161),h+(s<0?.197:1.649),h+(s<0?1.649:.197),h+.074,green,cream,zinc);
    for(let j=-3;j<=3;j++)
      slope(model.panes,x+j*.921,h+.961,z+s*1.079,.816,.067,1.919,-s*1.452/2.161,'#527273');
    box(bits,x,h+.086,z+s*2.127,7.161,.111,.114,cream);
  }
  box(bits,x,h+1.58,z,7.373,.166,.24,green);
  return model;
}
