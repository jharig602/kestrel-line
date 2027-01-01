// The milliner's shop. Two projecting timber cases carry felt hats on turned
// stands. The narrow strip of glass beside the entrance belongs to the map.
import {THREE,matrixAt} from './surface.js';
import {box,sides,envelope,brass,slope} from './blackpineJoinery.js';
import {can,disk,cream,faces,glass,iron,gutters,frost} from './depotFabric.js';
import {valleySheet} from './valleySheet.js';
const chestnut='#784934',walnut='#502b1c',ivory='#ead6ac',plum='#5e3041',sage='#56716b',lead='#4b5362';
const bowler=new THREE.SphereGeometry(.5,14,7),crown=new THREE.CylinderGeometry(.507,.438,1,16);
const felt=['#34353b','#966443','#714058','#3b544f','#554030','#bd8e47'];
function hat(b,x,y,z,k){
  const shape=k%3,d=shape===0?.409:shape===1?.311:.37,c=felt[k];
  can(b,x,.598,z,.375,.049,walnut);
  can(b,x,y/2+.287,z,.062,y-.58,brass);
  can(b,x,y-.105,z,.163,.093,chestnut);
  can(b,x,y-.036,z,.216,.082,ivory);
  can(b,x,y,z,shape===0?.564:shape===1?.711:.515,.046,c);
  if(shape===0)b.add(crown,matrixAt(x,y+.227,z,d,.424,d),c);
  else if(shape===1){
    can(b,x,y+.118,z,d,.211,c);
    can(b,x,y+.217,z,d+.042,.04,c);
  }else b.add(bowler,matrixAt(x,y+.115,z,d,.431,d),c);
  can(b,x,y+.092,z,d+.019,.087,k%2?plum:cream);
  box(b,x+.033,y+.063,z+d*.48,.096,.071,.047,brass);
}
function display(model,x,z,right){
  const {bits,panes}=model;
  const put=(u,h,v,w,t,d,c)=>box(bits,x+u,h,z+v,w,t,d,c);
  put(0,.033,.159,2.831,2.109,.228,walnut);
  put(0,.079,.413,2.548,.488,.651,chestnut);
  put(0,.517,.421,2.639,.068,.725,cream);
  box(panes,x,.595,z+.288,2.404,1.446,.089,glass);
  for(let i=-1;i<=1;i++){
    put(i*.811,.174,.756,.747,.246,.037,brass);
    put(i*.811,.197,.779,.693,.201,.029,walnut);
    hat(bits,x+i*.726,1.141+.251*Math.sin(i*3.89+(right?1.47:0)),z+.612,i+(right?4:1));
  }
  for(const k of sides){
    const u=k*1.246;
    put(u,.249,.541,.138,1.67,.398,chestnut);
    put(u,.347,.745,.064,1.537,.064,brass);
    put(u,.238,.621,.186,.118,.365,cream);
    put(u,1.816,.621,.186,.118,.365,cream);
    bits.box(x+k*1.312,.093,z+.438,.112,1.877,.562,chestnut,-k*.366,0);
  }
  put(0,1.93,.463,2.757,.141,.916,walnut);
  put(0,1.95,.923,2.739,.042,.06,brass);
  for(let i=-4;i<=4;i++){
    const c=i%2?ivory:plum;
    slope(bits,x+i*.306,2.265,z+.591,.305,.072,1.009,-.322,c);
    disk(bits,x+i*.306,2.087,z+1.098,.307,.057,c);
  }
  frost(model,x,2.302,z+.591,2.74,1.001,.115,-.322);
}
function clocklight(model,x,z,h){
  const {bits,panes}=model;
  for(const [r,off,c] of [[1.525,-.431,lead],[1.431,.016,ivory],[1.284,.073,walnut]])
    disk(bits,x,h,z+off,r,off<0?1.079:.109,c);
  disk(panes,x,h,z+.119,1.169,.099,glass);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    bits.limb([x,h,z+.188],[x+.594*Math.sin(a),h+.594*Math.cos(a),z+.188],.051,brass);
  }
  disk(bits,x,h,z+.213,.222,.111,brass);
}
export function hatterHouse(map,p){
  const scene=envelope(p.q),{model,x,z,w,d}=scene,{bits}=model,h=3.934,edge=z+d/2;
  faces(map,p,scene,h,chestnut,walnut,cream,({trim,L,bays,front})=>{
    for(const {u,width,door,glass} of bays){
      if(door||glass)continue;
      if(front)display(model,x+u,edge,u>0);
      else for(let j=0;j<width;j++){
        const a=u-width/2+j+.5;
        trim(a,.31,.109,.889,1.362,.127,walnut);
        trim(a,.41,.183,.73,1.197,.057,sage);
        trim(a,.934,.239,.749,.071,.086,cream);
      }
    }
    trim(0,2.516,.171,L+.158,.198,.26,walnut);
    for(let i=0;i<L;i++)trim(i+.5-L/2,2.818,.118,.918,.786,.138,front?plum:sage);
    trim(0,3.684,.146,L+.248,.152,.251,brass);
    for(const k of sides)trim(k*(L/2-.102),.035,.157,.174,h-.176,.182,walnut);
  });
  box(bits,x,2.797,edge+.275,6.784,.922,.233,brass);
  model.sign=['HATS',x,2.872,edge+.435,6.57,.75,'#704937'];
  const span=w/2+.331,run=d/2+.406;
  // Two pitches joined by a rolled copper change of slope.
  for(const s of sides){
    const a=z+s*run,b=z+s*.928;
    const panel=(v,u,y,t,c)=>valleySheet(model,x,span,Math.min(v,u),Math.max(v,u),
      v<u?y:t,v<u?t:y,h,c,chestnut,walnut);
    panel(a,b,h,h+1.922,'#565667');
    panel(b,z,h+1.922,h+2.024,'#777781');
    box(bits,x,h+1.844,b,2*span+.081,.15,.185,sage);
    clocklight(model,x+s*2.236,edge+.062,h+.94);
  }
  box(bits,x,h+1.988,z,2*span+.128,.137,.183,iron);
  gutters(scene,span,run,h,sage);
  return model;
}
