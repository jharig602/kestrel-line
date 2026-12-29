// A low customs registry. Limestone piers protect the two notice cabinets.
// The octagonal copper ventilator lights the former filing room.
import {THREE,matrixAt} from './surface.js';
import {sides,box,envelope,brass} from './blackpineJoinery.js';
import {faces,iron,cream,glass,can,disk,gutters,sunshade} from './depotFabric.js';
import {valleySheet} from './valleySheet.js';
import {depositGrid} from './roofDeposits.js';
const paneUnit=new THREE.BoxGeometry();
const blue='#284061',patina='#38756b',pale='#c1ae91',buff='#ab9176',teal='#214b4e';
function cabinet({trim},u,t){
  trim(u,.33,.138,2.034,1.412,.179,blue);
  trim(u,.412,.237,1.887,1.23,.079,buff);
  for(const s of sides){
    trim(u+s*.928,.388,.295,.046,1.272,.059,brass);
    trim(u,.978+s*.649,.299,1.933,.062,.062,brass);
    trim(u+s*.428,.529,.306,.72,.993,.024,t>0?'#d7c694':'#d8d6cf');
    trim(u+s*.428,1.258,.327,.546,.106,.019,t>0?blue:'#9f482b');
    for(let i=0;i<6;i++)trim(u+s*.427,.711+i*.078,.327,.496-i%3*.07,.021,.018,iron);
  }
}
function registry({x,z,model},h){
  const {bits,panes}=model;
  const r=1.599;
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,ca=Math.cos(a),sa=Math.sin(a);
    const pane=(b,v,y,w,t,d,c)=>b.add(paneUnit,
      new THREE.Matrix4().makeRotationY(a).scale(new THREE.Vector3(w,t,d)).setPosition(x+sa*v,h+y,z+ca*v),c);
    pane(bits,r,-.089,1.347,1.518,.136,teal);
    pane(bits,r+.022,.397,1.476,.16,.332,brass);
    pane(panes,r+.102,.977,1.161,.805,.082,glass);
    pane(bits,r+.143,.981,.048,.899,.068,cream);
    pane(bits,r+.143,1.167,1.235,.059,.074,blue);
    pane(bits,r+.085,1.448,1.486,.157,.348,patina);
    const q=a+Math.PI/8,dx=Math.sin(q),dz=Math.cos(q);
    box(bits,x+dx*1.795,h+.412,z+dz*1.795,.171,1.027,.171,teal);
    bits.limb([x+dx*2.072,h+1.529,z+dz*2.072],[x,h+2.778,z],.087,teal);
  }
  const cap=new THREE.CylinderGeometry(.046,2.1,1.227,8);
  bits.add(cap,new THREE.Matrix4().makeRotationY(Math.PI/8).setPosition(x,h+2.127,z),patina);
  can(bits,x,h+2.774,z,.418,.193,brass);
  can(bits,x,h+3.153,z,.091,.952,teal);
  bits.add(new THREE.SphereGeometry(.148,12,6),matrixAt(x,h+3.587,z,1,1,1),brass);
  depositGrid(model,17,64,true,(u,v)=>{
    const a=-v*2*Math.PI,run=(.035+u*1.88)/Math.cos(a+Math.round(v*8)*Math.PI/4);
    return {base:[x+run*Math.sin(a),h+2.726-1.226*u,z+run*Math.cos(a)],depth:.142+.039*Math.cos(a*3)};
  });
}
export function depotAnnex(map,p){
  const scene=envelope(p.q),{x,z,w,d,model}=scene,h=3.672;
  const {bits}=model;
  faces(map,p,scene,h,pale,blue,buff,face=>{
    const {L,trim,bays,front}=face;
    for(const {u,width,door,glass} of bays){
      if(door||glass)continue;
      for(let i=0;i<6;i++)trim(u,.201+i*.282,.086,width-.056,.256,.092,i%2?pale:'#b9a180');
      for(const s of sides){
        const v=u+s*(width/2-.171);
        trim(v,.058,.166,.274,h-.26,.265,cream);
        trim(v,.049,.221,.324,.387,.311,buff);
        trim(v,2.823,.214,.351,.161,.335,buff);
      }
      if(front&&width>=4)cabinet(face,u,Math.sign(u));
    }
    trim(0,2.061,.116,L,.863,.194,blue);
    for(let i=-L/2;i<L/2;i++)trim(i+.5,3.151,.156,.216,.225,.243,cream);
    trim(0,2.948,.125,L+.211,.129,.317,buff);
    trim(0,3.379,.146,L+.382,.188,.359,cream);
  });
  const v=z+d/2;
  sunshade(model,x+1,v,2.246,3.348,1.271,patina,teal);
  for(const [r,off,c] of [[.988,.251,cream],[.817,.309,brass],[.694,.356,blue]])disk(bits,x+1,2.893,v+off,r,.102,c);
  for(const s of sides){
    bits.limb([x+1,2.729,v+.433],[x+1+s*.219,3.018,v+.433],.067,brass);
    bits.limb([x+1,2.927,v+.433],[x+1+s*.237,3.071,v+.433],.067,brass);
  }
  const span=w/2+.331,run=d/2+.391;
  for(const s of sides){
    const a=z+Math.min(0,s*run),b=z+Math.max(0,s*run);
    valleySheet(model,x,span,a,b,s<0?h:h+1,s<0?h+1:h,h,'#52726f',pale,teal);
  }
  box(bits,x,h+.933,z,2*span+.024,.169,.284,teal);
  registry(scene,h+.847);
  gutters(scene,span,run,h,teal);
  return model;
}
