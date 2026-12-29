// Wheel Foundry. Clerestory heat exhaust above two long casting bays.
// Keep the existing 35 m stack at (19,121) as the yard’s sighting mark.
import {THREE} from './surface.js';
import {box,envelope,sides} from './blackpineJoinery.js';
import {valleySheet} from './valleySheet.js';
import {faces,disk,can,gutters,frost,iron,tin,cream} from './depotFabric.js';
import {board,light} from './basinDetails.js';

const brick='#863e28',umber='#593529',lead='#525956',grey='#647377',rust='#93402d',cinder='#262e31';
function stack(model,x,y,z){
  const b=model.bits;
  const radius=h=>2.218-.039*h;
  for(let j=0;j<18;j++){
    const rise=1.54,H=j*rise;
    const wall=new THREE.CylinderGeometry(radius(H+rise),radius(H),rise,24);
    b.add(wall,new THREE.Matrix4().setPosition(x,y+H+rise/2,z),j%3?'#9b4e33':'#8a3d26');
    can(b,x,y+H+.082,z,radius(H)*2+.118,.145,cinder);
  }
  can(b,x,y+27.827,z,2.698,.646,cream);
  can(b,x,y+28.121,z,2.163,.209,cinder);
  for(const s of sides)box(b,x+.391*s,y+4.042,z+2.141,.078,22.846,.087,iron);
  for(let i=0;i<53;i++){
    box(b,x,y+4.169+i*.425,z+2.142,.819,.072,.071,tin);
    if(i%5===0)box(b,x,y+4.132+i*.425,z+1.562,.192,.123,1.252,iron);
  }
  model.vents.push([x,y+28.292,z]);
}
function wheel(model,x,y,z){
  const {bits}=model;
  const ring=new THREE.TorusGeometry(1.291,.185,8,32);
  bits.add(ring,new THREE.Matrix4().setPosition(x,y,z),iron);
  for(let j=0;j<12;j++){
    const a=j*Math.PI/6;
    bits.limb([x,y,z],[x+1.279*Math.sin(a),y+1.279*Math.cos(a),z],.168,iron);
  }
  disk(bits,x,y,z,.851,.382,iron);
  disk(bits,x,y,z+.235,.596,.124,tin);
  disk(bits,x,y,z+.284,.316,.132,cinder);
}
export function basinFoundry(map,p){
  const a=envelope(p.q),{model,x,z,w,d}=a,{bits}=model;
  const F=z+d/2,h=7.199,run=d/2+.371,span=w/2+.335;
  faces(map,p,a,h,brick,iron,'#a98f73',f=>{
    const {trim,bays,L,front,turn}=f;
    for(const {u,width,glass,door} of bays){
      if(glass||door||width<2)continue;
      trim(u,.231,.083,width-.359,1.515,.109,umber);
      trim(u,.347,.167,width-.601,1.301,.096,rust);
      const v=u-width/2+.397;
      trim(v,.288,.167,.305,1.706,.295,iron);
      trim(v,.043,.194,.601,.437,.389,lead);
    }
    trim(0,1.954,.149,L,.248,.361,lead);
    trim(0,6.891,.208,L+.197,.185,.419,iron);
    const n=turn?6:9;
    for(let i=0;i<n;i++){
      const u=L*((i+.5)/n-.5),col=u-L/(2*n);
      const wheelBay=front&&Math.abs(i-4)===2;
      const H=front&&Math.abs(u)<7?2.551:3.897;
      trim(col,2.056,.162,.487,4.91,.345,umber);
      trim(col,2.218,.281,.204,4.523,.229,rust);
      trim(col,6.549,.191,.768,.241,.447,'#b39473');
      if(!wheelBay)light(model,f,u,2.573,L/n-.961,H,6,H<3?4:6,iron,'#566162');
      else{
        trim(u,2.69,.13,3.898,3.682,.19,umber);
        trim(u,2.86,.221,3.612,3.318,.119,brick);
        wheel(model,x+u,4.513,F+.508);
      }
    }
  });
  board(a,'WHEEL   FOUNDRY',5.43,.61,14.34,1.43,'#74311c');
  // The support ties leave the crane rail overhead. The ochre fascia
  // marks the lifting station beside the live freight door.
  box(bits,x+1,2.268,F+1.012,7.236,.283,2.334,iron);
  box(bits,x+1,2.535,F+1.015,7.381,.106,2.383,'#bd782d');
  frost(model,x+1,2.641,F+1.015,7.383,2.383,.185);
  for(const s of sides)bits.limb([x+1+s*3.28,2.545,F+2.157],[x+1+s*3.28,5.219,F+.312],.098,iron);
  // North and south pitches rise to a stepped ventilation gallery.
  for(const s of sides){
    const low=z+s*run,ridge=z+s*5.092,inner=z+s*2.996;
    const roof=(a,b,y,t,c)=>valleySheet(model,x,span,Math.min(a,b),Math.max(a,b),a<b?y:t,a<b?t:y,h,c,brick,iron);
    roof(low,ridge,h,h+2.772,grey);
    roof(ridge,inner,h+2.772,h+1.982,lead);
    box(bits,x,h+2.742,ridge,w+.823,.146,.244,tin);
    box(bits,x,h+1.671,inner,w+.019,2.487,.222,iron);
    for(let i=-9;i<=9;i++){
      const X=x+i*2.399;
      box(model.panes,X,h+2.192,inner+s*.167,2.288,1.758,.114,'#6a7c81');
      for(let k=0;k<5;k++)box(bits,X,h+2.352+k*.363,inner+s*.236,2.239,.087,.084,lead);
    }
    roof(z+s*3.386,z,h+4.098,h+5.026,rust);
    // Continuous folded covers over the outside casting runs.
    for(let j=-5;j<=5;j++){
      const X=x+j*3.963;
      bits.limb([X,h+.073,low],[X,h+2.846,ridge],.142,lead);
    }
  }
  box(bits,x,h+4.937,z,w+.769,.179,.288,iron);
  stack(model,19,h,121);
  for(const u of [8,15]){
    const X=x+u,Z=z+5.412;
    box(bits,X,h+1.483,Z,3.706,2.526,3.912,lead);
    for(let i=0;i<5;i++)box(bits,X,h+2.844+i*.227,Z+1.98,3.381,.111,.193,tin);
    box(bits,X,h+3.967,Z,3.865,.215,4.018,iron);
    frost(model,X,h+4.182,Z,3.865,4.018,.18);
    can(bits,X,h+4.638,Z,1.993,1.23,grey);
    can(bits,X,h+5.096,Z,2.282,.262,iron);
    can(bits,X,h+5.273,Z,1.711,.381,cinder);
    model.vents.push([X,h+5.518,Z]);
  }
  gutters(a,span,run,h,iron);
  return model;
}
