import {THREE} from './surface.js';
import {box,sides} from './blackpineJoinery.js';
import {shop,turned,snow,arc,iron} from './arcadeJoinery.js';
import {depositGrid} from './roofDeposits.js';
const oxide='#763323',soot='#343e40',zinc='#808889',lintel='#b59373',gold='#d19637';
const sheet=new THREE.BoxGeometry();

// Three long barrel vaults with riveted girders. A bank of high glazing
// follows each arch on both sides of the shed. The floor grid has one
// through door per face, not three drive-through doors under each vault.
export function engineShed(map,{q}){
  const {model,x,z,w,d,h,F,sign}=shop(map,q,6.737,'#90462f',oxide,lintel,'ashlar');
  const {skin,bits,panes}=model;
  model.steel=true;
  sign('ENGINE SHED',2.691,.917,7.145,1.011,'#522b21');
  for(const s of sides){
    const X=x+s*(w/2+.132);
    for(let j=-3;j<=3;j++){
      const Z=z+j*3.614;
      box(panes,X,2.311,Z,.119,3.51,2.943,'#30444a');
      for(let k=-2;k<=2;k++)box(bits,X+s*.085,2.284,Z+k*.72,.138,3.573,.074,zinc);
      for(let k=0;k<5;k++)box(bits,X+s*.092,2.283+k*.881,Z,.14,.103,3.026,iron);
      box(bits,X,2.156,Z,.625,.166,3.25,lintel);
    }
    for(let j=-4;j<4;j++)box(bits,X,2.079,z+(j+.5)*3.614,.452,4.435,.448,oxide);
    for(const u of [-23.42,-8,8,23.42]){
      const Z=z+s*(d/2+.227);
      box(bits,x+u,2.047,Z,.728,4.485,.607,oxide);
      for(const y of [2.054,5.958])box(bits,x+u,y,Z,1.033,.332,.797,lintel);
    }
  }
  for(let index=-1;index<=1;index++){
    const X=x+index*16;
    const crown=u=>h+.112+3.561*(1-(u/8)**2);
    for(const s of sides){
      const Z=z+s*(d/2+.202);
      for(let i=-10;i<=10;i++){
        const u=i*.608,Y=crown(u)-1.062;
        box(panes,X+u,2.316,Z,.589,Y-2.316,.085,'#334a51');
        box(bits,X+u-.292,2.292,Z+.102*s,.056,Y-2.22,.135,iron);
      }
      for(const y of [2.193,3.937,5.924])box(bits,X,y,Z+s*.086,12.944,.182,.302,lintel);
      for(const k of sides){
        box(bits,X+k*6.456,2.18,Z,.355,4.301,.464,lintel);
        for(let j=0;j<6;j++)box(bits,X+k*6.456,2.333+j*.342,Z+.254*s,.314,.331,.079,j%2?soot:gold);
        bits.limb([X,6.012,Z+.183*s],[X+k*3.647,8.395,Z+.183*s],.124,zinc);
      }
      arc(bits,u=>[X+u,crown(u)-.959,Z+s*.15],-6.465,6.465,24,.319,lintel);
      box(bits,X,8.958,Z+.171*s,.862,.847,.281,lintel);
    }
    const tone=['#4c595c','#6a7170','#445354'][index+1];
    for(let i=0;i<24;i++){
      const a=-8+i*2/3,b=a+2/3;
      const theta=Math.atan2(crown(b)-crown(a),b-a);
      skin.add(sheet,new THREE.Matrix4().makeRotationZ(theta)
        .scale(new THREE.Vector3((b-a)/Math.cos(theta)+.012,.112,d+1.126))
        .setPosition(X+(a+b)/2,(crown(a)+crown(b))/2,z),tone);
      for(const s of sides){
        // Trace the actual end rib all the way into the valleys.
        const face=model.facade,start=face.p.length;
        box(face,X+(a+b)/2,h-.153,z+s*(d/2+.084),b-a,crown(0)-h+.159,.139,oxide);
        for(let k=start;k<face.p.length;k+=3)
          if(face.p[k+1]>h)face.p[k+1]=crown(face.p[k]-X)-.018;
      }
      for(let j=-4;j<=4;j++){
        const Z=z+j*3.367;
        bits.limb([X+a,crown(a)+.061,Z],[X+b,crown(b)+.061,Z],j%4?.112:.252,zinc);
      }
    }
    depositGrid(model,56,76,false,(u,v)=>({base:[X+16*u-8,crown(16*u-8)+.034,z+(d+1.086)*(v-.5)],depth:.198+.039*Math.cos(42*v)+.078*Math.abs(2*u-1)}));
    box(bits,X,h+3.415,z,2.626,.924,16.794,soot);
    for(const k of sides){
      for(let j=0;j<4;j++)box(bits,X+k*1.387,h+3.726+.164*j,z,.164,.066,16.786,zinc);
      for(let j=-5;j<=5;j++)box(bits,X+k*1.44,h+3.502,z+j*1.655,.13,.843,.142,iron);
      const Z=z+k*10.821;
      turned(bits,X,h+3.512,Z,1.463,.525,iron);
      turned(bits,X,h+4.037,Z,1.219,1.417,soot);
      turned(bits,X,h+5.454,Z,1.419,.159,zinc);
      turned(bits,X,h+5.612,Z,1.013,.029,'#192328');
      model.vents.push([X,h+5.644,Z]);
    }
    box(bits,X,h+4.335,z,3.164,.2,17.071,zinc);
    snow(model,X,h+4.534,z,3.132,17.051,.152);
  }
  return model;
}
