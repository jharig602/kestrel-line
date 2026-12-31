// Preserve the boiler flue above the west bank and leave the freestanding
// Banded Stack east of the hall untouched. Both are landmarks from the road.
import {THREE,matrixAt} from './surface.js';
import {box,envelope,sides,slope} from './blackpineJoinery.js';
import {can,disk,faces,cream,iron,tin,gutters,frost} from './depotFabric.js';
import {board,light} from './basinDetails.js';
import {valleySheet} from './valleySheet.js';
import {lintel} from './millJoinery.js';

const zinc='#59696d',brick='#954736',copper='#af693a',oxide='#733728',ochre='#ce973e';
function valve(bits,x,F){
  // Companion pressure gauges and spoked isolation wheel on the manifold.
  box(bits,x,.15,F+.139,2.672,1.655,.17,zinc);
  for(const s of sides){
    const X=x+s*.877;
    can(bits,X,.934,F+.327,.289,1.691,copper);
    for(let j=0;j<3;j++)can(bits,X,.216+.595*j,F+.327,.398,.121,iron);
    disk(bits,X,1.461,F+.474,.51,.161,iron);
    disk(bits,X,1.461,F+.571,.409,.064,cream);
    bits.limb([X,1.461,F+.612],[X+.094*s,1.607,F+.612],.037,oxide);
  }
  bits.limb([x-.907,.854,F+.36],[x+.907,.854,F+.36],.205,copper);
  disk(bits,x,.854,F+.448,.324,.382,iron);
  bits.add(new THREE.TorusGeometry(.454,.061,7,26),new THREE.Matrix4().makeTranslation(x,.854,F+.622),ochre);
  for(let i=0;i<5;i++){
    const a=i*2*Math.PI/5;
    bits.limb([x,.854,F+.618],[x+.453*Math.cos(a),.854+.453*Math.sin(a),F+.618],.072,ochre);
  }
}
function flue(model,x,h,z){
  const {bits}=model;
  box(bits,x,h-.724,z,2.539,1.022,2.641,iron);
  for(let j=0;j<28;j++){
    const r=1.114-.014*j,Y=h+.277+.261*j;
    bits.add(new THREE.CylinderGeometry(r-.014,r,.262,24,1,true),matrixAt(x,Y+.131,z,1,1,1),j%4?brick:oxide);
    can(bits,x,Y+.002,z,r*2+.016,.026,'#ae795c');
    if(j%6===2)can(bits,x,Y+.069,z,r*2+.105,.119,iron);
    if(j%3===1){
      for(const k of sides)box(bits,x+k*.228,Y+.09,z+r+.076,.042,.731,.049,zinc);
      box(bits,x,Y+.289,z+r+.076,.481,.043,.049,tin);
      box(bits,x,Y+.556,z+r+.076,.481,.043,.049,tin);
      box(bits,x,Y+.12,z+r,.489,.052,.191,iron);
    }
  }
  can(bits,x,h+7.637,z,1.773,.197,oxide);
  can(bits,x,h+7.776,z,1.88,.126,cream);
  can(bits,x,h+7.848,z,1.299,.041,iron);
  model.vents.push([x,h+7.923,z]);
}
export function millSteam(map,p){
  const a=envelope(p.q),{x,z,w,d,model}=a,{bits}=model,F=z+d/2,h=5.392;
  faces(map,p,a,h,brick,zinc,cream,f=>{
    const {bays,trim,front,L}=f;
    lintel(f);
    for(const {u,width,door,glass} of bays){
      if(door||glass)continue;
      if(front&&(u===-3.5||u===8))valve(bits,x+u,F);
      else for(let i=0;i<width;i++){
        const U=u-width/2+i+.5;
        trim(U,.214,.089,.936,1.526,.083,oxide);
        for(let j=0;j<8;j++)trim(U,.307+j*.176,.139,.766,.098,.118,zinc);
      }
    }
    trim(0,2.252,.122,L,.224,.206,oxide);
    trim(0,4.936,.166,L+.188,.245,.338,zinc);
    trim(0,4.878,.174,L+.19,.091,.291,ochre);
    const n=L>15?6:4;
    for(let j=0;j<n;j++){
      const U=L*((j+.5)/n-.5);
      if(!front||Math.abs(U)>4)light(model,f,U,2.765,L/n-.634,1.886,4,3,iron,'#59666c');
      else for(let k=0;k<6;k++)trim(U,2.694+.332*k,.119,L/n-.339,.248,.161,oxide);
      trim(U-.48*L/n,2.414,.121,.284,2.456,.327,brick);
    }
  });
  board(a,'STEAM HOUSE',3.294,.456,6.581,.986,iron);
  const span=w/2+.338,run=d/2+.364,Y=h+1.975;
  valleySheet(model,x,span,z-run,z,h,Y,h,zinc,brick,oxide);
  valleySheet(model,x,span,z,z+run,Y,h,h,'#68747a',brick,oxide);
  gutters(a,span,run,h,iron);
  box(bits,x,Y-.071,z,w+.789,.151,.273,copper);
  flue(model,x-w*.34,Y-.29*d*1.975/run,z-d*.29);
  // Keep the ridge ventilation slots clear of the stack flashing.
  box(bits,x+.471,Y-.517,z,14.213,1.613,2.307,iron);
  for(const k of sides){
    for(let j=0;j<5;j++)box(bits,x+.471,Y+.142+j*.191,z+1.214*k,14.318,.119,.177,zinc);
    for(let j=-6;j<=6;j++)box(bits,x+.471+j*1.129,Y-.172,z+1.279*k,.117,1.184,.119,tin);
    slope(bits,x+.471,Y+1.177,z+.736*k,14.812,.167,1.485,-.199*k,oxide);
    frost(model,x+.471,Y+1.261,z+.736*k,14.81,1.479,.197,-.199*k);
  }
  box(bits,x+.471,Y+1.271,z,14.913,.169,.213,iron);
  for(const s of sides){
    const X=x+s*7.832;
    can(bits,X,h+.713,z+4.881,.552,1.755,copper);
    can(bits,X,h+1.522,z+4.881,.861,.174,zinc);
    can(bits,X,h+1.609,z+4.881,.491,.044,iron);
    model.vents.push([X,h+1.69,z+4.881]);
  }
  return model;
}
