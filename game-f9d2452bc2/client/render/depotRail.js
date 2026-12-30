// The rail office. Riveted wrought-iron canopy brackets below the
// dispatcher's glazed lookout, with a semaphore on the track side.
import {THREE} from './surface.js';
import {box,sides,envelope,brass,slope,slate} from './blackpineJoinery.js';
import {depositGrid} from './roofDeposits.js';
import {faces,cream,iron,tin,glass,brick,can,disk,gutters,frost} from './depotFabric.js';
const moss='#2f5549',oxide='#914532',red='#b72d21',cap='#484648',oak='#6e462c';
function outlook(model,x,z,h){
  const {bits,panes}=model;
  box(bits,x,h-.911,z,2.566,1.346,2.537,moss);
  box(bits,x,h+.194,z,2.824,.154,2.801,cream);
  box(panes,x,h+.418,z,2.463,1.136,2.466,glass);
  box(bits,x,h+1.485,z,2.907,.178,2.887,moss);
  for(const s of sides){
    for(let j=-2;j<=2;j++){
      box(bits,x+j*.623,h+.392,z+s*1.257,.101,1.117,.113,cream);
      box(bits,x+s*1.257,h+.392,z+j*.623,.109,1.117,.101,cream);
    }
    box(bits,x,h+1.156,z+s*1.257,2.588,.071,.118,cream);
    box(bits,x+s*1.257,h+1.156,z,.118,.071,2.588,cream);
    for(const k of sides){
      bits.limb([x+s*1.56,h+1.652,z+k*1.56],[x,h+3.019,z],.091,moss);
    }
  }
  const cone=new THREE.CylinderGeometry(.069,2.217,1.374,4);
  bits.add(cone,new THREE.Matrix4().makeRotationY(Math.PI/4).setPosition(x,h+2.313,z),oxide);
  can(bits,x,h+3.041,z,.334,.137,brass);
  can(bits,x,h+3.412,z,.094,.699,iron);
  depositGrid(model,24,24,false,(u,v)=>{
    const a=u*2-1,b=v*2-1;
    return {base:[x+a*1.56,h+3.004-1.4*Math.max(Math.abs(a),Math.abs(b)),z+b*1.56],depth:.136};
  });
}
function signal(model,u,v,h){
  const {bits}=model;
  can(bits,u,h+.709,v,.288,1.989,iron);
  can(bits,u,h+2.352,v,.116,2.427,cream);
  for(let i=0;i<5;i++)can(bits,u,h+1.627+i*.455,v,.138,.141,iron);
  const arm=t=>[u-t*1.584,h+3.26-t*.639,v+.141];
  bits.limb(arm(-.171),arm(1),.298,red,.13);
  bits.limb(arm(.7),arm(.873),.312,cream,.151);
  disk(bits,u,h+3.26,v+.211,.453,.122,iron);
  disk(bits,u,h+3.26,v+.282,.26,.056,brass);
}
export function depotRail(map,p){
  const scene=envelope(p.q),{x,z,w,d,model}=scene;
  const {bits}=model,h=3.511,span=w/2+.491,run=d/2+.491,edge=z+d/2;
  faces(map,p,scene,h,brick,moss,cream,face=>{
    const {trim,L,bays,front,fill}=face;
    for(const {u,width,door,glass:opening} of bays){
      if(door||opening)continue;
      for(let j=0;j<2;j++)trim(u,.307+j*.864,.121,width-.009,.133,.104,oxide);
      for(const k of sides)trim(u+k*(width/2-.061),.189,.133,.112,1.746,.126,moss);
      if(front&&width>1){
        trim(u,.569,.126,1.563,1.119,.142,oak);
        trim(u,.641,.204,1.432,.979,.047,cream);
        trim(u,1.392,.234,1.321,.156,.026,moss);
        for(let j=0;j<6;j++){
          trim(u-.446,.751+j*.107,.243,.231,.038,.026,j===3?red:iron);
          trim(u+.136,.753+j*.107,.243,.763,.031,.026,iron);
        }
      }
    }
    trim(0,1.939,.151,L,.198,.237,cream);
    for(let j=-4;j<=4;j++){
      fill(model.panes,j,2.611,.117,.91,.517,.126,glass);
      trim(j,2.577,.192,.041,.598,.071,cream);
    }
    trim(0,3.142,.126,L+.212,.222,.331,moss);
  });
  // The platform's street lamp stands a metre beyond this wall. Keep
  // the fascia and its rivets on the building side of the steel mast.
  slope(bits,x,2.281,edge+.363,10.422,.112,.789,-.314,moss);
  frost(model,x,2.339,edge+.363,10.422,.789,.162,-.314);
  box(bits,x,2.043,edge+.756,10.596,.193,.124,cream);
  for(const u of [-4,-2,-.334,2.357,4]){
    slope(bits,x+u,2.366,edge+.367,.113,.079,.798,-.314,tin);
    bits.limb([x+u,2.164,edge+.711],[x+u,2.637,edge+.19],.077,iron);
    disk(bits,x+u,2.147,edge+.84,.116,.071,brass);
  }
  const pitch=.365;
  slate(model.skin,{x,z,span,run,eave:h,pitch,hip:true,tint:new THREE.Color('#804437').toArray()});
  depositGrid(model,43,43,false,(u,v)=>{
    const a=(2*u-1)*span,b=(2*v-1)*run;
    return {base:[x+a,h+pitch*(run-Math.max(Math.abs(a),Math.abs(b)))-.016,z+b],depth:.207+.047*Math.cos(a*4+b)};
  });
  for(const s of sides){
    box(bits,x+s*(span-.122),h-.183,z,.229,.226,2*run,moss);
    for(const k of sides)bits.limb([x+s*span,h+.039,z+k*run],[x,h+run*pitch+.039,z],.129,cap);
  }
  outlook(model,x,z,h+run*pitch-.172);
  signal(model,x-3.348,z+1.151,h+.638);
  gutters(scene,span,run,h,moss);
  return model;
}
