// Linden House. Limewashed infill, pegged oak, working windows and blind
// projecting oriels. A steep front gable intersects the main tile ridge.
import {THREE,matrixAt} from './surface.js';
import {sides,box,envelope,slate,slope} from './blackpineJoinery.js';
import {faces,glass,cream,iron,brick,can,gutters,frost} from './depotFabric.js';
import {depositGrid} from './roofDeposits.js';
const oak='#593e2c',milk='#ddbe95',fern='#4b6251',leaf='#7c9761',clay='#954630',butter='#dca163';
const panel=new THREE.BoxGeometry(),berry=new THREE.SphereGeometry(.5,9,6);
function oriel(model,x,z){
  const {bits,panes}=model;
  box(bits,x,.143,z+.191,2.291,1.851,.363,oak);
  box(panes,x,.654,z+.457,1.846,1.233,.211,glass);
  for(const k of sides){
    bits.box(x+k*.938,.539,z+.362,.119,1.364,.764,fern,-k*.294,0);
    box(bits,x+k*1.287,.429,z+.179,.317,1.534,.144,fern);
    for(let i=0;i<6;i++)box(bits,x+k*1.287,.549+i*.209,z+.266,.282,.091,.073,leaf);
  }
  for(let j=-2;j<=2;j++)box(bits,x+j*.429,.619,z+.591,.063,1.269,.068,cream);
  for(const h of [.634,1.192,1.754])box(bits,x,h,z+.593,1.883,.076,.093,cream);
  for(const h of [.446,1.854])box(bits,x,h,z+.37,2.326,.119,.799,oak);
  box(bits,x,.259,z+.706,2.051,.301,.352,clay);
  box(bits,x,.526,z+.706,2.147,.083,.388,butter);
  for(let i=-5;i<=5;i++){
    const a=x+i*.169,b=z+.709+.084*Math.sin(i);
    bits.add(berry,matrixAt(a,.633,b,.267,.197,.258),i%2?fern:leaf);
    bits.add(berry,matrixAt(a,.711,b+.039,.116,.111,.137),i%3?butter:'#a23c33');
  }
}
function gable(model,x,z,h){
  const {bits,panes}=model,span=1.716,reach=4.378,rise=.75;
  const a=z-reach/2;
  box(bits,x,h-.581,a,2.997,1.691,reach-.052,milk);
  for(const k of sides){
    const edge=x+k*1.423;
    box(bits,edge,h-.581,a,.156,1.756,reach+.058,oak);
    bits.limb([edge,h+.131,z+.058],[x+k*.652,h+1.047,z+.058],.122,oak);
    bits.limb([x+k*span,h+.995,z+.089],[x,h+1.009+rise*span,z+.089],.161,oak);
    for(let j=0;j<7;j++){
      const L=span/7,u=x+k*L*(j+.5),y=h+1.103+rise*(span-L*(j+.5));
      // Cut the upper edge of the plaster flush inside each tile.
      const start=bits.p.length;
      box(bits,u,h+1.026,a,L+.002,y-h-1.026,reach-.087,milk);
      for(let n=start;n<bits.p.length;n+=3)if(bits.p[n+1]>h+1.03)
        bits.p[n+1]=h+1.088+rise*(span-Math.abs(bits.p[n]-x));
      const m=new THREE.Matrix4().makeRotationZ(-k*Math.atan(rise))
        .scale(new THREE.Vector3((L+.055)*Math.hypot(1,rise),.109,reach+.344)).setPosition(u,y,a);
      bits.add(panel,m,j%3===0?brick:clay);
    }
  }
  depositGrid(model,24,23,false,(u,v)=>{
    const dx=(2*u-1)*span;
    return {base:[x+dx,h+1.164+(span-Math.abs(dx))*rise,a+(v-.5)*(reach+.312)],depth:.179+.03*Math.cos(6*v)};
  });
  box(bits,x,h+2.292,a,.19,.155,reach+.371,clay);
  box(bits,x,h+1.062,z+.098,3.016,.136,.133,oak);
  box(bits,x,h+1.089,z+.126,.154,1.187,.175,oak);
  box(panes,x,h-.147,z+.052,1.573,1.197,.086,glass);
  for(const k of [-1,0,1])box(bits,x+.741*k,h-.172,z+.132,.099,1.268,.128,cream);
  for(const y of [-.198,.518,1.019])box(bits,x,h+y,z+.168,1.641,.094,.107,cream);
}
export function hatterLinden(map,p){
  const scene=envelope(p.q),{model,x,z,w,d}=scene,h=3.169,span=w/2+.33,run=d/2+.334;
  const {bits,facade}=model;
  faces(map,p,scene,h,milk,oak,fern,({trim,bays,beam,front,L})=>{
    for(const {u,width,door,glass} of bays){
      if(door||glass)continue;
      if(front&&width===3)oriel(model,x+u,z+d/2);
      else for(const k of sides){
        const v=u+k*(width/2-.093);
        trim(v,.023,.126,.169,1.947,.193,oak);
        if(width>1)beam([v,.227,.153],[u,1.866,.153],.126,oak);
      }
    }
    for(const y of [2.019,2.874])trim(0,y,.163,L+.18,.151,.259,oak);
    for(let j=0;j<L;j++){
      const u=j+.5-L/2;
      beam([u-.42,2.18,.128],[u+.42,2.837,.128],.112,oak);
      beam([u+.42,2.18,.129],[u-.42,2.837,.129],.104,oak);
    }
  });
  slope(bits,x+1,2.281,z+d/2+.599,2.749,.125,1.239,-.222,fern);
  frost(model,x+1,2.344,z+d/2+.599,2.745,1.232,.111,-.222);
  const pitch=.637;
  slate(model.skin,{x,z,span,run,eave:h,pitch,hip:false,tint:new THREE.Color('#99472f').toArray()});
  depositGrid(model,46,42,false,(u,v)=>{
    const a=(2*u-1)*span,b=(2*v-1)*run;
    return {base:[x+a,h+pitch*(run-Math.abs(b))-.009,z+b],depth:.209+.049*Math.cos(3*a+5*b)};
  });
  for(const s of sides){
    const u=x+s*w/2;
    for(const k of sides){
      const start=facade.p.length;
      box(facade,u,h-.186,z+k*run/2,.156,run*pitch+.204,run,milk);
      for(let i=start;i<facade.p.length;i+=3)if(facade.p[i+1]>h)
        facade.p[i+1]=h+pitch*(run-Math.abs(facade.p[i+2]-z));
      slope(bits,u+s*.153,h+run*pitch/2-.119,z+k*run/2,.434,.233,run+.029,-k*pitch,oak);
      bits.limb([u+s*.102,h+.164,z+k*3.428],[u+s*.102,h+2.428,z],.121,oak);
    }
  }
  box(bits,x,h+pitch*run-.063,z,2*span+.135,.182,.218,clay);
  const high=h+pitch*run,u=x-3.378,v=z-.923;
  box(bits,u,high-1.126,v,1.135,2.281,.771,brick);
  box(bits,u,high+1.063,v,1.259,.156,.938,cream);
  frost(model,u,high+1.218,v,1.253,.931,.132);
  for(const k of sides){
    can(bits,u+k*.289,high+1.434,v,.353,.481,clay);
    can(bits,u+k*.289,high+1.688,v,.421,.084,iron);
    model.vents.push([u+k*.289,high+1.757,v]);
  }
  gable(model,x+.831,z+run+.298,h);
  gutters(scene,span,run,h,oak);
  return model;
}
