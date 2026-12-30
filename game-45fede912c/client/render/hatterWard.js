// Isolation Ward. The two screened waiting bays and raised clean-air
// equipment stay in the existing shelter, outside the active openings.
import {THREE} from './surface.js';
import {box,sides,envelope,slope,eaveIce} from './blackpineJoinery.js';
import {faces,glass,cream,tin,iron,can,disk,sunshade,frost} from './depotFabric.js';
import {flat} from './arcadeJoinery.js';
import {depositGrid} from './roofDeposits.js';
const green='#316c62',mint='#739e98',white='#dbddd4',enamel='#d1d3c7',charcoal='#324447';
const ring=new THREE.TorusGeometry(.886,.061,5,28);
function fan(model,u,v,y){
  const {bits}=model;
  box(bits,u,y,v,2.263,.309,2.311,tin);
  can(bits,u,y+.443,v,2.006,.293,green);
  can(bits,u,y+.609,v,1.811,.067,charcoal);
  for(let j=0;j<9;j++){
    const a=j*Math.PI*2/9;
    bits.box(u+.521*Math.sin(a),y+.647,v+.521*Math.cos(a),.193,.078,.641,tin,a+.521,0);
  }
  can(bits,u,y+.711,v,.411,.199,enamel);
  bits.add(ring,new THREE.Matrix4().makeRotationX(Math.PI/2).setPosition(u,y+.793,v),iron);
  for(let i=-6;i<=6;i++){
    const d=2*Math.sqrt(.788-(.132*i)**2);
    box(bits,u+.132*i,y+.806,v,.028,.033,d,tin);
  }
  model.vents.push([u,y+.86,v]);
  depositGrid(model,9,32,true,(a,b)=>{
    const r=.027+a*.823;
    return {base:[u+Math.cos(2*Math.PI*b)*r,y+.766,v+Math.sin(2*Math.PI*b)*r],depth:.109*a*a+.021};
  });
}
function plant({model,x,z},h){
  const {bits}=model;
  const v=z-1.036;
  for(const s of sides){
    const u=x+4.879*s;
    box(bits,u,h+.084,v,3.239,.298,4.132,iron);
    box(bits,u,h+.312,v,3.113,1.283,3.867,enamel);
    for(let j=0;j<7;j++){
      slope(bits,u,h+.429+j*.143,v+1.983,2.767,.061,.212,-.31,green);
      box(bits,u+s*1.592,h+.438+j*.143,v,.125,.071,3.582,tin);
    }
    for(const k of sides){
      box(bits,u+k*1.481,h+.319,v+1.957,.14,1.248,.164,charcoal);
      box(bits,u+k*1.139,h+.529,v+2.084,.079,.828,.104,cream);
    }
    fan(model,u,v,h+1.584);
    frost(model,u,h+1.593,v,3.095,3.871,.169);
    // Raised return trunk clears the internal relief curb.
    const a=x+s*1.869;
    box(bits,a,h+.736,v,4.032,.803,1.064,tin);
    for(let j=0;j<5;j++)box(bits,a+.739*(j-2),h+.723,v,.076,.85,1.164,iron);
    frost(model,a,h+1.533,v,4.014,1.093,.173);
    const outlet=x+s*2.069;
    box(bits,outlet,h+.116,z+2.874,2.452,.582,1.595,green);
    for(let j=-6;j<=6;j++)slope(bits,outlet+j*.168,h+.682,z+2.874,.103,.097,1.355,.099,tin);
    frost(model,outlet,h+.688,z+2.874,2.482,1.464,.155);
  }
  box(bits,x,h+.312,v,1.587,1.409,1.803,green);
  box(bits,x,h+1.692,v,1.688,.143,1.892,tin);
  frost(model,x,h+1.831,v,1.666,1.858,.157);
  box(bits,x,h+.126,z+2.874,1.796,.562,3.036,green);
  frost(model,x,h+.743,z+2.874,1.795,3.018,.133);
  box(bits,x,h+.681,z+2.874,.927,.082,2.701,white);
  box(bits,x,h+.688,z+2.874,2.61,.085,.891,white);
}
function screen(model,x,z,n){
  const {bits,panes}=model;
  box(bits,x,.214,z+.167,n,.569,.222,mint);
  box(panes,x,.694,z+.154,n,1.275,.161,glass);
  for(let j=0;j<8;j++)slope(bits,x,1.026+j*.112,z+.297,n-.169,.059,.154,-.242,white);
  for(let i=-2;i<=2;i++)box(bits,x+(n/4-.048)*i,.194,z+.318,.112,1.816,.133,green);
  box(bits,x,.724,z+.306,n+.064,.088,.277,tin);
}
export function hatterWard(map,p){
  const scene=envelope(p.q),{model,x,z,w,d}=scene,h=3.662,edge=z+d/2;
  const {bits}=model;
  faces(map,p,scene,h,enamel,green,mint,({trim,bays,front,L})=>{
    for(const {u,width,glass,door} of bays){
      if(door||glass)continue;
      if(front&&width>=4)screen(model,x+u,edge,width-.354);
      else for(let i=0;i<width;i++){
        trim(u-width/2+i+.5,.198,.089,.959,1.739,.113,white);
        trim(u-width/2+i+.5,.379,.139,.951,.414,.072,green);
      }
    }
    trim(0,1.997,.109,L,.236,.248,green);
    for(let j=0;j<L;j++){
      const u=j+.5-L/2;
      trim(u,2.263,.128,.976,1.079,.186,white);
      trim(u,2.698,.246,.992,.241,.121,mint);
    }
    trim(0,3.374,.134,L+.125,.223,.253,green);
  });
  const u=x+.5;
  sunshade(model,u,edge,2.304,3.792,1.439,white,green);
  disk(bits,u,2.929,edge+.353,1.182,.208,green);
  disk(bits,u,2.929,edge+.466,1.023,.084,white);
  box(bits,u,2.537,edge+.521,.253,.781,.062,green);
  box(bits,u,2.804,edge+.548,.747,.251,.077,green);
  flat({...scene,h},'#7c9392',green);
  for(const k of sides){
    const a=x+k*(w/2-.261);
    box(bits,a,h+.054,z,.141,.229,d,iron);
    for(let j=-3;j<=3;j++)box(bits,a,h+.092,z+j*1.378,.309,.247,.116,tin);
  }
  plant(scene,h);
  eaveIce(bits,x,z,w/2+.064,d/2+.112,h+.299);
  return model;
}
