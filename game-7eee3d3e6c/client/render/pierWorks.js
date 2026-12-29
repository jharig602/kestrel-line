import {THREE,matrixAt} from './surface.js';
import {box,sides,slope} from './blackpineJoinery.js';
import {shop,turned,snow,arc,iron,cream,teal} from './arcadeJoinery.js';
import {valleySheet} from './valleySheet.js';
import {depositGrid} from './roofDeposits.js';
const salt='#b8c4bc',chalk='#ddd8c7',zinc='#758286',ochre='#da962b',wood='#805039';
const disk=new THREE.CylinderGeometry(.5,.5,1,24).rotateX(Math.PI/2);

// East-west auction room. Glazed northlights over the sorting tables,
// cold store condensers to the east and a suspended quay canopy.
export function fishMarket(map,{q}){
  const {model,x,z,w,d,h,put,pane,sign,F}=shop(map,q,4.81,'#75979a',teal,salt,'ribbed');
  const {bits}=model;
  sign('FISH AUCTION',3.382,.484,7.67,.845,teal);
  for(const s of sides){
    for(let i=0;i<3;i++){
      const u=s*(5.65+3.36*i);
      put(u,3.103,.161,3.208,1.178,.19,chalk);
      pane(u,3.222,.268,2.97,.938,.049);
      for(let j=-1;j<=1;j++)put(u+.744*j,3.195,.3,.055,.974,.081,teal);
      put(u,3.848,.307,3.037,.057,.064,salt);
    }
    const X=x+s*9.146;
    slope(bits,X,2.599,F+1.272,10.547,.172,2.618,-.137,teal);
    for(let j=-6;j<=6;j++)slope(bits,X+j*.81,2.704,F+1.272,.057,.061,2.582,-.137,zinc);
    put(s*9.146,2.269,2.586,10.647,.249,.126,chalk);
    for(const u of [4.255,7.318,10.608,13.97]){
      bits.limb([x+s*u,4.295,F+.18],[x+s*u,2.565,F+2.501],.054,iron);
      put(s*u,4.184,.219,.193,.213,.18,zinc);
    }
    depositGrid(model,36,10,false,(u,v)=>({base:[X+10.547*(u-.5),2.836-.348*v,F+2.566*v],depth:.154+.055*u}));
  }
  // Bent fish silhouette and a split tail in enamel, raised off the header.
  for(const s of sides){
    const cx=x+4.44*s;
    bits.add(disk,matrixAt(cx,3.794,F+.435,.929,.929,.132),teal);
    bits.add(disk,matrixAt(cx+.047,3.794,F+.516,.52,.231,.045),cream);
    for(const k of sides)bits.limb([cx-.116,3.795,F+.517],[cx-.318,3.795+.116*k,F+.517],.067,cream);
  }
  for(let i=0;i<2;i++){
    const N=z-d/2-.29+i*(d+.58)/2,R=N+1.197,S=N+(d+.58)/2;
    valleySheet(model,x,w/2+.337,N,R,h+.1,h+1.866,h,'#56828a',teal,salt);
    valleySheet(model,x,w/2+.337,R,S,h+1.866,h+.1,h,i?'#65848a':'#536c74',teal,salt);
    box(bits,x,h+1.821,R,w+.693,.127,.241,zinc);
    const gradient=1.766/(R-N);
    for(let j=-6;j<=6;j++)
      slope(model.panes,x+j*2.039,h+1.009,(N+R)/2,1.944,.056,1.036,gradient,'#395562');
    box(bits,x,h+.003,S,w+.366,.173,.233,teal);
  }
  for(const du of [9.64,12.339]){
    const X=x+du;
    box(bits,X,h+.525,z+3.531,2.193,1.141,2.436,salt);
    for(let j=0;j<6;j++)box(bits,X,h+1.085+j*.089,z+4.759,2.018,.039,.08,iron);
    turned(bits,X,h+1.663,z+3.531,1.88,.08,iron);
    turned(bits,X,h+1.746,z+3.531,.451,.126,zinc);
    for(let j=0;j<6;j++)bits.box(X,h+1.762,z+3.531,1.838,.047,.046,zinc,j*Math.PI/6);
  }
  return model;
}

// Slipway loft with bowed steel ribs, a timber lifting beam and travelling block.
export function hullLoft(map,{q}){
  const {model,x,z,w,d,h,F,put,pane,sign}=shop(map,q,4.218,'#803f30',wood,'#b98a5e','ashlar');
  const {bits,skin}=model;
  model.steel=true;
  sign('HULL WORKSHOP',2.817,.434,5.577,.669,'#5b3023');
  for(const s of sides){
    put(s*3.811,2.104,.159,1.656,1.697,.258,wood);
    pane(s*3.811,2.227,.309,1.419,1.458,.063);
    for(let j=-1;j<=1;j++){
      put(s*3.811+j*.352,2.224,.372,.047,1.491,.089,iron);
      put(s*3.811,2.937+j*.357,.379,1.439,.045,.082,iron);
    }
    put(s*3.811,2.061,.294,1.86,.116,.599,iron);
    for(let i=0;i<5;i++){
      const Z=z+(i-2)*3.516;
      box(model.panes,x+s*5.114,2.281,Z,.087,1.238,2.929,'#3b5055');
      for(let j=-2;j<=2;j++)box(bits,x+s*5.171,2.264,Z+j*.736,.081,1.281,.069,zinc);
      for(const y of [2.245,3.066,3.509])box(bits,x+s*5.18,y,Z,.137,.071,3.126,wood);
    }
  }
  const crown=u=>h+.126+2.515*(1-(u/5.316)**2);
  const sheet=new THREE.BoxGeometry();
  for(let i=0;i<20;i++){
    const a=10.632*(i/20-.5),b=a+.5316,H=(crown(a)+crown(b))/2;
    const theta=Math.atan2(crown(b)-crown(a),b-a);
    skin.add(sheet,new THREE.Matrix4().makeRotationZ(theta)
      .scale(new THREE.Vector3((b-a)/Math.cos(theta)+.014,.137,d+1.018)).setPosition(x+(a+b)/2,H,z),i%3?'#506264':'#596869');
    for(const s of sides){
      const face=model.facade,start=face.p.length;
      box(face,x+(a+b)/2,h-.089,z+s*(d/2+.092),b-a,H-h+.089,.163,wood);
      for(let k=start;k<face.p.length;k+=3)
        if(face.p[k+1]>h)face.p[k+1]=crown(face.p[k]-x)-.023;
      bits.limb([x+a,crown(a),z+s*(d/2+.481)],[x+b,crown(b),z+s*(d/2+.481)],.208,ochre);
    }
    for(let j=-4;j<=4;j++)bits.limb([x+a,crown(a)+.076,z+j*2.08],[x+b,crown(b)+.076,z+j*2.08],.077,zinc);
  }
  depositGrid(model,40,56,false,(u,v)=>({base:[x+10.632*(u-.5),crown(10.632*(u-.5))+.036,z+(d+.996)*(v-.5)],depth:.125+.161*Math.sin(u*Math.PI)}));
  put(0,5.396,1.404,.312,.437,3.654,ochre);
  for(const y of [5.349,5.824])put(0,y,1.411,.565,.067,3.675,iron);
  for(const s of sides)bits.limb([x+s*1.875,4.437,F+.204],[x,5.39,F+1.911],.128,wood);
  put(0,5.011,2.929,.483,.356,.435,ochre);
  for(const s of sides)put(.096*s,4.4,2.93,.039,.629,.043,iron);
  arc(bits,t=>[x+.17*Math.cos(t),4.241+.17*Math.sin(t),F+2.93],1.57,6.71,12,.075,iron);
  return model;
}
