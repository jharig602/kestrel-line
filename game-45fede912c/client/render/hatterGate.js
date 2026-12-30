// Attendant's cabin. The striped gate is held upright against its pivot
// on the side of the ticket bay, well outside the actual foot entrance.
import {THREE,matrixAt} from './surface.js';
import {box,sides,envelope,slope} from './blackpineJoinery.js';
import {faces,cream,tin,iron,glass,can,disk,gutters,frost} from './depotFabric.js';
import {valleySheet} from './valleySheet.js';
const pine='#965c36',oak='#684126',moss='#285849',red='#ae3325',amber='#d18a24',black='#273334';
const log=new THREE.CylinderGeometry(.098,.098,1,8);
function barrier(model,x,z){
  const {bits}=model;
  box(bits,x,.059,z,.589,1.171,.517,red);
  box(bits,x,.131,z+.279,.428,.729,.086,cream);
  for(let i=0;i<4;i++)box(bits,x,.391+i*.092,z+.334,.302,.044,.061,iron);
  box(bits,x,1.128,z,.631,.17,.585,iron);
  const at=t=>[x-.339*t,1.268+3.168*t,z+.163];
  bits.limb(at(-.117),at(1),.149,cream);
  for(let j=0;j<5;j++)bits.limb(at(.111+.192*j),at(.194+.192*j),.156,red);
  for(const [r,v,c] of [[.376,.188,iron],[.197,.313,tin],[.072,.351,black]])disk(bits,x,1.268,z+v,r,.131,c);
}
function ticket(model,x,z){
  const {bits,panes}=model;
  box(bits,x,.137,z+.241,2.667,2.156,.284,moss);
  box(panes,x,.813,z+.433,2.279,1.211,.136,glass);
  for(const k of sides){
    box(bits,x+k*1.18,.676,z+.444,.109,1.52,.177,cream);
    box(bits,x+k*.511,.897,z+.497,.067,1.146,.118,cream);
    bits.limb([x+k*.946,.434,z+.316],[x+k*.946,.831,z+.817],.081,oak);
  }
  for(let j=0;j<3;j++)box(bits,x,.776+j*.613,z+.511,2.389,.084,.144,cream);
  box(bits,x,.789,z+.594,2.688,.139,.716,oak);
  box(bits,x,.949,z+.719,.417,.183,.286,red);
  box(bits,x,1.036,z+.867,.329,.036,.019,cream);
  slope(bits,x,2.374,z+.551,2.896,.123,1.224,-.193,moss);
  frost(model,x,2.438,z+.551,2.889,1.222,.128,-.193);
}
function flue(model,x,z,y){
  const {bits}=model;
  can(bits,x,y+.561,z,.492,1.872,iron);
  for(let i=0;i<3;i++)can(bits,x,y+.312+.517*i,z,.595,.079,tin);
  can(bits,x,y+1.643,z,.648,.156,black);
  for(const k of sides)box(bits,x+k*.291,y+1.671,z,.069,.409,.127,iron);
  can(bits,x,y+2.077,z,.919,.103,tin);
  frost(model,x,y+2.128,z,.646,.646,.131);
  model.vents.push([x,y+2.154,z]);
}
export function hatterGate(map,p){
  const scene=envelope(p.q),{model,x,z,d,w}=scene,h=3.063;
  const span=w/2+.331,run=d/2+.665,{bits}=model,edge=z+d/2;
  faces(map,p,scene,h,pine,oak,moss,face=>{
    const {L,trim,bays,front,point,turn}=face;
    for(const {u,width,door,glass} of bays){
      if(door||glass)continue;
      if(front&&u<0){ticket(model,x+u,edge);continue;}
      for(let j=0;j<9;j++){
        const pos=point(u,.261+j*.193,.097);
        const t=new THREE.Matrix4();
        if(turn)t.makeRotationX(Math.PI/2);else t.makeRotationZ(Math.PI/2);
        bits.add(log,t.scale(new THREE.Vector3(1,width-.094,1)).setPosition(...pos),j%3?pine:'#ac6a41');
      }
      for(const k of sides)trim(u+k*(width/2-.084),.071,.14,.141,1.88,.153,oak);
      if(front){
        for(const [v,c] of [[.263,cream],[.346,red],[.407,moss]])disk(bits,x+u-.397,1.179,edge+v,1.293-v,.122,c);
        for(const k of sides)bits.limb([x+u-.398,1.449,edge+.487],[x+u-.398+k*.271,1.013,edge+.487],.081,cream);
        box(bits,x+u-.398,.976,edge+.482,.531,.068,.071,cream);
      }
    }
    trim(0,1.99,.09,L,.212,.193,oak);
    for(let j=0;j<L;j++){
      const a=j+.5-L/2;
      trim(a,2.263,.106,.867,.418,.131,moss);
      trim(a,2.209,.191,.086,.556,.105,cream);
    }
    trim(0,2.737,.111,L+.178,.189,.291,oak);
  });
  barrier(model,x+3.823,edge+.766);
  for(const k of sides){
    const outer=z+k*run,hip=z+k*2.917;
    const band=(a,b,l,r,c)=>valleySheet(model,x,span,Math.min(a,b),Math.max(a,b),a<b?l:r,a<b?r:l,h,c,pine,oak);
    band(outer,hip,h,h+.556,'#48685a');
    band(hip,z,h+.556,h+2.447,'#3b6651');
    box(bits,x,h+.493,hip,span*2+.14,.114,.154,cream);
    for(let j=-4;j<=4;j++)slope(bits,x+j,h+.156,z+k*3.981,.119,.172,1.391,-.318*k,oak);
  }
  box(bits,x,h+2.381,z,span*2+.139,.161,.224,moss);
  const u=x+2.167,v=z-.916,y=h+2.447-.916*1.891/2.917;
  slope(bits,u,y+.078,v,1.184,.095,1.217,1.891/2.917,tin);
  flue(model,u,v,y+.081);
  can(bits,x-3,h+.048,edge+.621,.224,.191,amber);
  gutters(scene,span,run,h,oak);
  return model;
}
