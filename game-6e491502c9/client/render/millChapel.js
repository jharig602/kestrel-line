// Chapel Steps. Lancet glazing sits above the working ground windows,
// with a stone rose on the south gable and an open bell cage over the nave.
import {THREE,matrixAt} from './surface.js';
import {box,sides,envelope} from './blackpineJoinery.js';
import {can,disk,faces,cream,frost,iron} from './depotFabric.js';
import {depositGrid} from './roofDeposits.js';
import {lintel,millRidge} from './millJoinery.js';
const granite='#85776a',slate='#3e5059',ash='#b9a88a',brass='#a97b3d',copper='#537774',wood='#5c3629';
function lancet(model,{trim,fill,beam},u){
  const glass=['#9c542c','#466172','#7e3c32'];
  for(let j=-3;j<=3;j++){
    const X=u+j*.212,h=2.144-Math.abs(j)*.221;
    fill(model.panes,X,2.642,.152,.213,h,.113,glass[(j+3)%3]);
    trim(X+.105,2.612,.224,.061,h+.028,.078,granite);
  }
  trim(u,2.493,.19,1.976,.164,.432,cream);
  trim(u,3.381,.236,1.555,.072,.062,ash);
  for(const k of sides){
    trim(u+.822*k,2.63,.171,.197,1.444,.268,ash);
    for(let j=0;j<4;j++){
      const p=t=>[u+k*(1-t)*.824,4.013+t*.941,.181];
      beam(p(j/4),p((j+1)/4),.243,j%2?cream:ash);
    }
  }
}
function bellTower(model,x,y,z){
  const {bits}=model;
  box(bits,x,y-1.414,z,3.216,1.852,3.583,granite);
  box(bits,x,y+.377,z,3.532,.286,3.927,cream);
  frost(model,x,y+.662,z,3.529,3.921,.171);
  for(const s of sides)for(const k of sides){
    const X=x+s*1.316,Z=z+k*1.556;
    box(bits,X,y+.576,Z,.367,2.561,.388,wood);
    bits.limb([X,y+1.947,Z],[x+.29*s,y+3.052,Z],.196,wood);
    bits.limb([X,y+1.947,Z],[X,y+3.052,z+.293*k],.196,wood);
  }
  box(bits,x,y+2.998,z,3.334,.268,3.733,wood);
  box(bits,x,y+2.673,z,2.989,.326,.359,iron);
  can(bits,x,y+2.479,z,.365,.525,brass);
  bits.add(new THREE.CylinderGeometry(.367,.607,.898,20),matrixAt(x,y+1.861,z,1,1,1),brass);
  bits.add(new THREE.CylinderGeometry(.607,.777,.228,20),matrixAt(x,y+1.301,z,1,1,1),brass);
  can(bits,x,y+1.187,z,1.624,.105,wood);
  can(bits,x,y+1.077,z,.214,.339,brass);
  const top=new THREE.CylinderGeometry(.166,2.864,2.539,4);
  bits.add(top,new THREE.Matrix4().makeRotationY(Math.PI/4).setPosition(x,y+4.466,z),copper);
  depositGrid(model,24,24,false,(u,v)=>{
    const U=2*u-1,V=2*v-1;
    return {base:[x+2.016*U,y+5.878-2.696*Math.max(.065,Math.abs(U),Math.abs(V)),z+2.016*V],depth:.137+.026*U};
  });
  box(bits,x,y+5.666,z,.151,1.334,.156,brass);
  box(bits,x,y+6.394,z,.947,.152,.162,brass);
}
export function millChapel(map,p){
  const a=envelope(p.q),{model,x,z,d}=a,{bits}=model,h=5.282,F=z+d/2;
  faces(map,p,a,h,granite,wood,ash,f=>{
    const {trim,front,turn,bays,L}=f;
    lintel(f);
    trim(0,2.242,.153,L,.166,.293,ash);
    for(const {u,door,glass,width} of bays){
      if(door||glass)continue;
      const edge=Math.sign(u),U=u+edge*(width/2-.282);
      trim(U,.012,.216,.504,2.192,.472,granite);
      trim(U,.066,.293,.629,.323,.504,ash);
      trim(U,1.946,.239,.545,.161,.514,cream);
    }
    for(const k of sides){
      if(turn)for(const u of [1.476,4.376,7.211])lancet(model,f,k*u);
      else lancet(model,f,4.618*k);
    }
    if(!front&&!turn)lancet(model,f,0);
  });
  const Y=5.632;
  disk(bits,x,Y,F+.155,4.483,.266,ash);
  disk(bits,x,Y,F+.291,4.081,.146,wood);
  disk(model.panes,x,Y,F+.399,3.806,.137,'#456378');
  for(let j=0;j<12;j++){
    const r=j*Math.PI/6,s=Math.sin(r),c=Math.cos(r),X=x+1.336*s,V=Y+1.336*c;
    bits.limb([x,Y,F+.483],[x+1.934*s,Y+1.934*c,F+.483],.09,cream);
    disk(bits,X,V,F+.512,.706,.111,cream);
    disk(model.panes,X,V,F+.578,.548,.066,j%2?'#9b4733':'#b8934b');
  }
  disk(bits,x,Y,F+.551,1.201,.189,cream);
  disk(model.panes,x,Y,F+.651,.936,.077,'#993626');
  for(let j=-8;j<=8;j++){
    const a=(j+8)*Math.PI/17,b=a+Math.PI/17;
    const end=t=>[x+1+1.166*Math.cos(t),2.238+1.166*Math.sin(t),F+.181];
    bits.limb(end(a),end(b),.227,j%2?cream:ash);
  }
  const H=millRidge(a,h,.557,slate,ash,granite);
  bellTower(model,x,H,z+4.658);
  return model;
}
