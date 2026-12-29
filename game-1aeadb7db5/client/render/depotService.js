// Service row. Roller shutters occupy the solid front piers. The middle
// lane stays open to play. Bent ribs carry a zinc barrel vault and lights.
import {THREE} from './surface.js';
import {box,envelope,sides,slope} from './blackpineJoinery.js';
import {roofing} from './blackpineRoofSteel.js';
import {depositGrid} from './roofDeposits.js';
import {faces,iron,tin,glass,disk,gutters,sunshade} from './depotFabric.js';
const garnet='#9f3326',ochre='#dca042',concrete='#9e998c',navy='#2b414e',steel='#546471';
function roller({trim,beam},u,L){
  trim(u,.086,.161,L,2.62,.161,navy);
  for(let j=0;j<14;j++){
    const y=.137+j*.176;
    trim(u,y,.231,L-.261,.159,.129,j%3===1?'#81949f':'#7e8a93');
    trim(u,y,.29,L-.303,.043,.064,steel);
  }
  for(const k of sides){
    trim(u+k*(L/2-.108),.064,.217,.204,2.469,.224,iron);
    trim(u+k*(L/2-.102),.081,.321,.191,1.636,.089,ochre);
    for(let j=0;j<5;j++){
      const v=u+k*(L/2-.102),h=.169+j*.291;
      beam([v-.069,h,.384],[v+.069,h+.143,.384],.098,iron);
    }
    trim(u+k*.581,.589,.387,.393,.061,.108,iron);
  }
  trim(u,2.554,.254,L+.141,.318,.418,garnet);
  trim(u,.07,.274,L-.249,.118,.136,navy);
  for(const j of [-1,0,1]){
    trim(u+j*.944,1.586,.326,.861,.427,.111,navy);
    trim(u+j*.944,1.631,.379,.753,.336,.079,glass);
  }
}
function vault({model,x,z,w,d},h){
  const {bits,facade,panes}=model,span=w/2+.329,run=d/2+.45;
  const y=t=>h+2.543*(1-(t/run)**2);
  for(let i=0;i<16;i++){
    const a=run*(i/8-1),b=a+run/8,ya=y(a),yb=y(b),v=z+(a+b)/2,t=(ya+yb)/2;
    const rise=(yb-ya)/(b-a);
    roofing(model,x,span,z+a,z+b,ya,yb,new THREE.Color(i%4?'#768796':'#81919c').toArray());
    for(const s of sides){
      const edge=x+s*(span-.328),start=facade.p.length;
      box(facade,edge,h-.191,v,.142,Math.max(ya,yb)-h+.236,b-a,steel);
      for(let j=start;j<facade.p.length;j+=3)if(facade.p[j+1]>h-.053)facade.p[j+1]=y(facade.p[j+2]-z)-.027;
      slope(bits,edge+s*.139,t-.082,v,.408,.216,b-a+.071,rise,garnet);
      for(let k=1;k<=3;k++)slope(bits,x+s*k*2.993,t+.018,v,.126,.13,b-a+.091,rise,navy);
    }
    if(i>=6&&i<10)for(const k of [-2,-1,0,1,2]){
      const u=x+4.072*k;
      slope(bits,u,t+.061,v,3.693,.114,b-a+.046,rise,navy);
      slope(panes,u,t+.137,v,3.542,.067,b-a-.073,rise,glass);
      for(const j of [-1,0,1])slope(bits,u+j*.892,t+.172,v,.067,.068,b-a+.079,rise,tin);
    }
  }
  depositGrid(model,84,55,false,(u,v)=>{
    const a=(2*u-1)*span,b=(2*v-1)*run,light=Math.abs(b)<run/4&&Math.abs(a-4.072*Math.round(a/4.072))<1.817;
    return {base:[x+a,y(b)+(light?.089:-.039),z+b],depth:.238+.038*Math.sin(a*6+b*4)};
  });
  gutters({model,x,z},span,run,h,garnet);
}
export function depotService(map,p){
  const scene=envelope(p.q),{x,z,d,model}=scene;
  const h=3.844,{bits}=model;
  faces(map,p,scene,h,concrete,navy,steel,face=>{
    const {trim,bays,front,L}=face;
    for(const {u,width,door,glass} of bays){
      if(door||glass)continue;
      if(front&&width>=5)roller(face,u,width-.252);
      else{
        for(let j=0;j<width*3;j++)trim(u-width/2+(j+.5)/3,.213,.086,.088,1.74,.11,steel);
        trim(u,.589,.127,width,.246,.121,garnet);
      }
    }
    trim(0,2.613,.083,L+.101,.262,.173,garnet);
    trim(0,3.426,.117,L+.296,.369,.224,navy);
    for(let j=0;j<L;j++)trim(j+.5-L/2,2.928,.117,.853,.392,.128,steel);
    for(const k of sides)trim(k*(L/2-.161),.042,.156,.22,3.631,.204,garnet);
  });
  const v=z+d/2;
  box(bits,x,2.625,v+.351,7.131,.872,.482,navy);
  model.sign=['SERVICE',x,2.718,v+.674,6.94,.69,'#7b241b'];
  sunshade(model,x+.5,v,2.192,3.519,1.196,steel,garnet);
  // Hose reel fixed to the pier between the walk-in door and the bay.
  for(const [r,f,c] of [[1.216,.221,navy],[.973,.287,garnet],[.596,.361,iron],[.223,.419,tin]])
    disk(bits,x+3.35,1.197,v+f,r,.123,c);
  bits.limb([x+3.799,1.227,v+.358],[x+3.866,.28,v+.358],.071,iron);
  box(bits,x+3.876,.237,v+.356,.159,.279,.117,ochre);
  vault(scene,h);
  return model;
}
