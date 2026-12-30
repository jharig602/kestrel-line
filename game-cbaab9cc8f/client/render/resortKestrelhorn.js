// Kestrelhorn. The balcony already has a walkable deck. Fit its fascia
// and corbels below it and carry the existing festoon on a timber portico.
import {THREE} from './surface.js';
import {box,envelope,sides,slope} from './blackpineJoinery.js';
import {faces,iron,tin,frost} from './depotFabric.js';
import {hip,light} from './basinDetails.js';
import {flue} from './resortTimber.js';
import {depositGrid} from './roofDeposits.js';

const plaster='#d3b994',base='#8a7969',oak='#573322',larch='#8a4f2a',sage='#344d43',brass='#c29855';
function portico({model,x,z,d}){
  const {bits,panes}=model,F=z+d/2,A=F+3.26;
  const plate=4.339,rise=1.937,unit=new THREE.BoxGeometry();
  for(const k of sides){
    const X=x+k*4;
    // Those stone footings and their knee braces are in districtDetails.
    box(bits,X,.738,F+2.11,.326,3.712,.36,oak);
    for(const h of [.821,3.537,4.166])box(bits,X,h,F+2.11,.413,.119,.46,brass);
    box(bits,X,4.163,F+1.624,.242,.243,3.254,oak);
    // Sloped canopy sheets follow x. The front truss frames the fanlight.
    const U=x+k*2.417,H=plate+rise/2;
    const M=new THREE.Matrix4().makeRotationZ(-k*Math.atan(rise/4.834));
    M.scale(new THREE.Vector3(Math.hypot(4.834,rise),.188,3.505)).setPosition(U,H,F+1.651);
    bits.add(unit,M,sage);
    bits.limb([x,plate+rise-.086,A],[x+k*4.81,plate-.086,A],.239,oak);
    for(let i=0;i<6;i++){
      const t=i*.685;
      box(panes,x+k*(t+.342),4.483,A-.138,.609,1.477-.257*i,.137,'#758b84');
      box(bits,x+k*t,4.428,A-.092,.066,1.605-.27*i,.17,larch);
    }
    depositGrid(model,6,5,false,(u,v)=>{
      const q=k>0?u:1-u;
      return {base:[x+k*4.834*q,plate+.076+rise*(1-q),F-.096+3.5*v],depth:.155+.038*Math.cos(q*9+v*3)};
    });
    box(bits,x+k*3.743,2.283,A,.148,2.128,.193,oak);
  }
  // A shallow canvas hood hangs below the entrance sign. Suspend it
  // from the existing fascia rather than putting posts across the runner.
  for(let i=-7;i<=7;i++){
    const X=x+i*.49,col=i%2?'#782e29':'#a64432';
    slope(bits,X,2.411,A+.64,.492,.071,1.51,-.198,col);
    box(bits,X,2.145,A+1.375,.491,.145,.072,col);
    box(bits,X,2.176,A+1.417,.491,.028,.035,'#e3c383');
  }
  for(const k of sides){
    const X=x+k*3.646;
    bits.limb([X,2.536,A],[X,2.256,A+1.43],.089,brass);
    bits.limb([X,3.644,A+.115],[X,2.258,A+1.392],.052,brass);
    for(let j=0;j<5;j++){
      const U=x+k*(.842+j*.84),Y=plate+rise*(1-(.842+j*.84)/4.834);
      box(bits,U,Y-.241,A+.067,.119,.236,.265,larch);
      box(bits,U,Y-.111,A+.212,.132,.097,.058,brass);
    }
  }
  box(bits,x,4.279,A,9.443,.208,.252,oak);
  box(bits,x,2.548,A,8.052,1.307,.219,oak);
  for(const y of [2.556,3.749])box(bits,x,y,A+.107,8.106,.073,.092,brass);
}
function skylights({model,x,z},H,pitch){
  for(const s of sides){
    const X=x+s*15.632,Z=z+6.134,h=H-6.134*pitch;
    slope(model.bits,X,h+.087,Z,8.457,.225,4.449,-pitch,oak);
    slope(model.panes,X,h+.196,Z,8.226,.104,4.259,-pitch,'#4e636a');
    for(let i=-4;i<=4;i++)slope(model.bits,X+i*.895,h+.258,Z,.094,.096,4.337,-pitch,tin);
    box(model.bits,X,h+.253,Z,8.324,.122,.112,iron);
    frost(model,X,h+.265,Z,8.246,4.261,.123,-pitch);
  }
}
export function resortKestrelhorn(map,p){
  const a=envelope(p.q),{model,x,z,d}=a,h=5.662,F=z+d/2,b=model.bits;
  faces(map,p,a,h,plaster,oak,base,f=>{
    const {trim,front,L,level,y,bays}=f;
    for(const {u,width,glass,door} of bays)if(!glass&&!door){
      if(!level)trim(u,.031,.079,width-.016,.614,.151,base);
      if(width>1)trim(u,y+.079,.099,.183,2.055,.211,oak);
      if(level&&width>2.5)for(const s of sides)
        f.beam([u,y+.124,.118],[u+s*(width/2-.115),y+1.966,.118],.121,larch);
    }
    trim(0,y+2.039,.104,L+.286,.158,.253,oak);
    if(level){
      trim(0,5.294,.159,L+.413,.188,.312,larch);
      const n=front?10:Math.floor(L/6);
      for(let i=0;i<n;i++)light(model,f,(i+.5-n/2)*(L-1.2)/n,4.564,3.224,.549,4,1,sage,'#5d6e6b');
    }
  });
  // Tie the lower edge of the balcony to the hotel. Clear the three doors.
  box(b,x,2.066,F+2.93,66.121,.161,.139,oak);
  for(let k=-5;k<=5;k++){
    const X=x+k*6;
    box(b,X,1.98,F+1.5,.196,.185,2.967,larch);
    if(k)b.limb([X,1.398,F+.104],[X,2.01,F+1.423],.198,oak);
  }
  portico(a);
  const pitch=.321,H=hip(a,h,pitch,'#554b41',oak,[72,28]);
  skylights(a,H,pitch);
  for(const k of sides)for(const u of [7.74,21.169])flue(model,x+k*u,H-.468,z-1.38,1.017,base,iron);
  return model;
}
