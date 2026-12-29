import {THREE,matrixAt} from './surface.js';
import {box,slate,sides,slope} from './blackpineJoinery.js';
import {depositGrid} from './roofDeposits.js';
import {shop,turned,iron,cream,oak,brass,arc,snow} from './arcadeJoinery.js';
import {valleySheet} from './valleySheet.js';

const soot='#393331',green='#4b5745',blue='#244452',earth='#834832',terracotta='#ac5c3f';
const fruit=new THREE.SphereGeometry(.064,10,7);
function bin(a,u,level,n){
  const {put,model,x,F}=a;
  const bottom=.093+level*.483;
  put(u,bottom,.341,1.031,.086,.603,oak);
  for(const s of sides){
    for(let i=0;i<3;i++)put(u,bottom+.071+i*.115,.344+.278*s,1.051,.092,.058,'#a57244');
    put(u+.49*s,bottom+.052,.342,.075,.406,.611,oak);
  }
  for(let i=0;i<6;i++)for(let j=0;j<3;j++){
    const X=x+u+(i-2.5)*.141,Z=F+.344+(j-1)*.144;
    const Y=bottom+.376+.044*Math.sin(i*58-j*23+u);
    const c=['#a94027','#b88026','#8a3725','#926526','#926d32'][(i*3+j+n)%5];
    model.bits.add(fruit,matrixAt(X,Y,Z,.952,1.049,.986),c);
    turned(model.bits,X,Y+.053,Z,.013,.032,soot);
  }
}
export function orchardHome(map,{q}){
  const a=shop(map,q,3.631,'#af9371','#544331','#ddcdac','panel');
  const {model,x,z,w,d,h,put,pane,F}=a,{bits,skin}=model;
  // Weatherboards, gable vent, fruit bins and a deep slatted hatch.
  for(const u of [-3.565,3.536]){
    for(let j=0;j<9;j++)put(u,.33+j*.166,.191,2.682,.151,.079,j%3?'#775336':oak);
    for(const s of sides)put(u+1.316*s,.301,.232,.086,1.56,.081,soot);
  }
  bin(a,-4.17,0,0);bin(a,-3.053,0,1);bin(a,-4.17,1,3);
  pane(3.58,.793,.241,2.168,1.012,.043,'#30474c');
  for(let i=0;i<4;i++)put(2.499+i*.72,.799,.297,.065,1.026,.065,cream);
  put(3.58,1.34,.296,2.201,.052,.071,cream);
  put(3.58,.694,.351,2.443,.121,.51,oak);
  for(const s of sides){
    put(3.58+s*1.256,.75,.283,.304,1.142,.118,green);
    put(s*2.11,1.908,.242,.125,1.68,.19,oak);
  }
  for(let j=-3;j<=3;j++)put(.854+j*.273,2.407,.145,.086,.618,.094,green);
  // Hipped stone roof, grey slate coursing, rolled lead hips.
  const span=w/2+.34,run=d/2+.34,pitch=.636,ridge=h+pitch*run;
  slate(skin,{x,z,span,run,eave:h,pitch,hip:true,tint:new THREE.Color('#4b5756').toArray()});
  for(const s of sides){
    box(bits,x,h-.102,z+s*run,2*span,.128,.179,green);
    box(bits,x+s*span,h-.102,z,.179,.128,run*2,green);
    for(const end of sides)bits.limb([x+s*span,h+.046,z+end*run],[x+s*(span-run),ridge+.068,z],.142,iron);
  }
  box(bits,x,ridge,z,(span-run)*2+.101,.139,.163,iron);
  depositGrid(model,43,37,false,(u,v)=>{
    const X=(2*u-1)*span,Z=(2*v-1)*run,r=Math.min(span-Math.abs(X),run-Math.abs(Z));
    return {base:[x+X,h+r*pitch-.021,z+Z],depth:.182+.026*Math.sin(u*19+v*32)};
  });
  const cx=x-2.451,cz=z-1.324;
  for(let i=0;i<16;i++)box(bits,cx,h+1.014+i*.177,cz,i===14?1.271:1.021,.174,i===14?1.036:.791,i%3?earth:'#935036');
  snow(model,cx,h+3.844,cz,1.012,.78,.124);
  for(const s of sides){
    const X=cx+.231*s;
    turned(bits,X,h+3.811,cz,.336,.49,terracotta);
    turned(bits,X,h+4.274,cz,.403,.1,earth);
    turned(bits,X,h+4.369,cz,.299,.008,soot);
    model.vents.push([X,h+4.379,cz]);
  }
  return model;
}
export function hotelFour(map,{q}){
  const a=shop(map,q,4.119,'#a6a69a',blue,cream,'ashlar');
  const {model,x,z,w,d,h,put,pane,sign,F}=a,{bits}=model;
  // Enclosed tea room, painted balustrade and looped canopy brackets.
  for(let j=0;j<6;j++){
    const u=-5.17+j*.458;
    pane(u,.619,.242,.411,1.1,.052,'#375861');
    put(u+.218,.535,.289,.061,1.325,.11,blue);
    put(u,1.4,.287,.439,.061,.114,cream);
  }
  for(const y of [.573,1.783])put(-4.039,y,.341,2.918,.103,.285,cream);
  for(let i=0;i<11;i++)put(-5.335+i*.252,.132,.343,.069,.443,.119,blue);
  sign('PENSION No. 4',3.104,.556,6.78,.79,blue);
  slope(model.panes,x+.506,2.349,F+.772,4.866,.069,1.542,-.157,'#3e6770');
  depositGrid(model,29,9,false,(u,v)=>{
    const V=(v-.5)*1.52;
    return {base:[x+.506+(u-.5)*4.86,2.36-.157*V,F+.772+V],depth:.095-.034*v+.017*Math.cos(u*42)};
  });
  for(let i=-4;i<=4;i++)slope(bits,x+.506+i*.613,2.373,F+.772,.059,.111,1.578,-.157,cream);
  put(.506,2.149,1.542,5.052,.132,.097,brass);
  for(const s of sides){
    const X=x+.506+s*1.935;
    arc(bits,a=>[X,2.192+.408*Math.sin(a),F+.311+.42*Math.cos(a)],-.305,2.816,14,.062,brass);
  }
  // Broken-pitch roof. Each side has a steep skirt beneath a low cap.
  const run=d/2+.249,span=w/2+.269;
  model.steel=true;
  for(const s of sides){
    const e=z+s*run,fold=z+s*3.887;
    const panels=s===1?[[z,fold,2.81,2.182],[fold,e,2.182,0]]:[[e,fold,0,2.182],[fold,z,2.182,2.81]];
    for(const [p,r,y,t] of panels)
      valleySheet(model,x,span,p,r,h+y,h+t,h,Math.abs(y-t)>1?'#434f59':'#516471','#89887a',blue);
    box(bits,x,h+2.174,fold,span*2,.111,.203,iron);
    for(const k of [-1,0,1]){
      const X=x+k*3.735,Z=z+s*5.558;
      box(bits,X,h+.363,z+s*4.932,1.993,1.627,1.373,blue);
      box(model.panes,X,h+.563,Z+s*.086,1.579,1.214,.089,'#42545c');
      for(const j of [-1,0,1])box(bits,X+j*.786,h+.512,Z+s*.144,.083,1.309,.104,cream);
      box(bits,X,h+1.371,Z+s*.151,1.575,.072,.102,cream);
      box(bits,X,h+1.944,z+s*4.84,2.192,.164,1.936,iron);
      snow(model,X,h+2.102,z+s*4.84,2.188,1.928,.134);
    }
  }
  box(bits,x,h+2.782,z,2*span,.198,.205,iron);
  return model;
}
