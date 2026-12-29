// South gable of the stables. Dutch doors hang over the solid stall ends,
// leaving the two working aisle doors and the glazed corner panels clear.
import {THREE} from './surface.js';
import {sides,box,envelope,brass,eaveIce} from './blackpineJoinery.js';
import {faces,glass,tin,iron,cream,frost} from './depotFabric.js';
import {depositGrid} from './roofDeposits.js';
const cedar='#89532f',oak='#5c3323',red='#843229',sage='#415749',zinc='#677674';
function stall({trim,beam},u){
  trim(u,.064,.123,1.849,1.872,.128,oak);
  for(const y of [.082,1.019]){
    for(let j=-4;j<=4;j++)trim(u+j*.185,y,.197,.168,.853,.119,j%2?cedar:'#9d6336');
    for(const s of sides){
      trim(u+s*.803,y,.252,.114,.874,.109,cream);
      trim(u,y+.391+s*.371,.253,1.657,.102,.114,cream);
      trim(u-.579,y+.418+s*.302,.343,.503,.073,.061,iron);
    }
    beam([u-.761,y+.059,.309],[u+.741,y+.779,.309],.094,cream);
  }
  trim(u+.612,.889,.337,.442,.14,.098,iron);
  trim(u+.658,.86,.396,.163,.139,.056,brass);
}
function pitch(model,x,z,run,h,a,b,low,high){
  const {skin,bits,facade}=model;
  const rise=(high-low)/(b-a),N=Math.hypot(1,rise);
  const q=(u,v,Y)=>[x+u,Y,z+v];
  const paint=new THREE.Color(red).toArray();
  const uv=[[0,1],[0,1],[1,1],[1,1]];
  for(let i=0;i<16;i++){
    const l=run*(i/8-1),r=l+run/8;
    const panel=new THREE.Color(i%3?zinc:'#71837d').toArray();
    skin.quad(q(a,r,low),q(b,r,high),q(b,l,high),q(a,l,low),[-rise/N,1/N,0],uv,panel);
    bits.limb(q(a,l,low+.023),q(b,l,high+.023),.048,sage);
  }
  for(const k of sides){
    const v=k*(run-.407),left=k>0?a:b,right=k>0?b:a;
    facade.quad(q(left,v,h-.108),q(right,v,h-.108),q(right,v,k>0?high:low),
      q(left,v,k>0?low:high),[0,0,k],uv,paint);
    bits.limb(q(a,k*run,low-.061),q(b,k*run,high-.061),.209,cream);
    const n=Math.ceil((b-a)*5);
    for(let i=0;i<n;i++){
      const t=(i+.5)/n,u=a+(b-a)*t;
      box(bits,x+u,h-.07,z+v+.057*k,.069,Math.max(.086,low+(high-low)*t-h),.089,cedar);
    }
  }
  depositGrid(model,16,34,false,(u,v)=>{
    const depth=(Math.abs(rise)>.9?.119:.216)+.029*Math.sin(4*u+19*v);
    return {base:q(a+u*(b-a),(2*v-1)*run,low+(high-low)*u-.027),depth};
  });
}
function loft({model,x,z,w,d},h){
  const {bits,panes}=model,span=w/2+.389,run=d/2+.422,edge=z+d/2;
  model.steel=true;
  const sections=[[-span,h],[-3.079,h+2.194],[0,h+3.246],[3.079,h+2.194],[span,h]];
  for(let i=0;i<4;i++){
    const [a,low]=sections[i],[b,high]=sections[i+1];
    pitch(model,x,z,run,h,a,b,low,high);
  }
  box(bits,x,h+3.182,z,.209,.159,run*2+.267,tin);
  for(const k of sides){
    box(bits,x+k*3.083,h+2.068,z,.159,.187,run*2+.153,sage);
    box(bits,x+k*span,h-.171,z,.218,.181,run*2+.142,iron);
    bits.limb([x+k*4.179,h+.161,edge+.147],[x+k*1.329,h+2.254,edge+.147],.159,cream);
    box(bits,x+k*1.331,h+.084,edge+.167,.187,2.424,.223,cream);
  }
  box(bits,x,h+.223,edge+.127,2.553,1.999,.224,oak);
  box(panes,x,h+.379,edge+.316,2.186,1.612,.112,glass);
  for(let i=-3;i<=3;i++)box(bits,x+i*.358,h+.392,edge+.395,.074,1.568,.089,cream);
  for(const y of [.321,1.19,1.939])box(bits,x,h+y,edge+.403,2.301,.116,.099,cream);
  box(bits,x,h+2.248,edge+.371,.209,.224,1.703,oak);
  box(bits,x,h+1.893,edge+1.08,.077,.363,.071,iron);
  bits.add(new THREE.TorusGeometry(.136,.041,5,16),new THREE.Matrix4().makeTranslation(x,h+1.877,edge+1.078),iron);
  // Raised ridge louvres behind the hay hoist.
  const y=h+3.216,v=z-1.181;
  box(bits,x,y-.367,v,1.786,1.624,2.199,oak);
  for(const k of sides)for(let j=0;j<5;j++){
    box(bits,x,y+.132+j*.197,v+1.142*k,1.554,.097,.148,sage);
    box(bits,x+k*.934,y+.132+j*.197,v,.157,.097,1.909,sage);
  }
  box(bits,x,y+1.143,v,2.218,.166,2.649,tin);
  frost(model,x,y+1.301,v,2.203,2.643,.167);
  eaveIce(bits,-z,x,run,span,h-.154);
  // Turn the ordered ice around the ridge axis so it hangs from side gutters.
  if(bits.frozen.length){
    const vertices=new Set(bits.frozen);
    for(const j of vertices){
      const a=bits.p[3*j],b=bits.p[3*j+2];
      bits.p[3*j]=b;bits.p[3*j+2]=-a;
      const n=bits.n[3*j];
      bits.n[3*j]=bits.n[3*j+2];bits.n[3*j+2]=-n;
    }
  }
}
export function pressStables(map,p){
  const scene=envelope(p.q),h=2.874;
  const {x,z,d,model}=scene;
  faces(map,p,scene,h,red,oak,cream,face=>{
    const {front,trim,L,bays}=face;
    for(const {u,width,door,glass} of bays){
      if(door||glass)continue;
      if(front)stall(face,u);
      else for(let i=0;i<width*5;i++){
        const a=u-width/2+i*.2+.1;
        trim(a,.194,.091,.179,1.732,.115,i%3?red:'#923b2b');
      }
    }
    trim(0,1.974,.102,L,.167,.194,cream);
    trim(0,2.629,.147,L+.161,.157,.228,oak);
  });
  loft(scene,h);
  return model;
}
