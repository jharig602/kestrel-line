// Three inhabited storeys. Every balcony, reveal and shutter is keyed to
// the live glazing on that specific level. The attics are not extra floors.
import {THREE} from './surface.js';
import {box,sides,envelope,slate,slope} from './blackpineJoinery.js';
import {depositGrid} from './roofDeposits.js';
import {faces,cream,iron,can,gutters,sunshade,frost} from './depotFabric.js';
const timber='#583e32',putty='#b09778',green='#41544b',red='#8e3c2c',fog='#5c6372',slateCap='#4a4c55';
function terrace({trim,beam,y,front},u){
  trim(u,y+.085,.514,2.367,.13,.995,putty);
  trim(u,y+.169,.532,2.408,.068,.994,cream);
  for(let j=-5;j<=5;j++)trim(u+j*.213,y+.182,.961,.041,.581,.049,iron);
  for(const s of sides){
    const v=u+s*1.096;
    for(let i=0;i<5;i++)trim(v,y+.217,.224+i*.181,.059,.564,.058,iron);
    trim(v,y+.737,.582,.071,.061,.827,iron);
    beam([v,y-.363,.093],[v,y+.089,.831],.089,timber);
  }
  for(const r of [.306,.739])trim(u,y+r,.964,2.282,.049,.079,iron);
  if(front){
    const a=u+Math.sin(u*y)*.696;
    trim(a,y+.237,.789,.712,.167,.197,red);
    trim(a,y+.391,.785,.761,.067,.211,putty);
    for(let j=-3;j<=3;j++)trim(a+j*.089,y+.446,.789,.076,.086+.079*Math.cos(j*3+u)**2,.129,green);
  }
}
function dormer(model,u,v,h){
  const {bits,panes}=model;
  box(bits,u,h-.083,v-.603,1.927,1.511,1.442,slateCap);
  box(bits,u,h+.041,v+.137,1.78,1.292,.104,putty);
  box(panes,u,h+.131,v+.212,1.463,1.129,.078,'#586975');
  for(const j of [-1,0,1])box(bits,u+j*.731,h+.088,v+.267,.08,1.202,.07,cream);
  for(const j of [.084,.814,1.218])box(bits,u,h+j,v+.274,1.528,.067,.094,cream);
  box(bits,u,h-.021,v+.253,1.985,.106,.263,timber);
  slope(bits,u,h+1.562,v-.639,2.166,.172,2.144,-.156,fog);
  frost(model,u,h+1.653,v-.639,2.166,2.144,.19,-.156);
}
export function depotFlats(map,p){
  const scene=envelope(p.q),{model,x,z,w,d}=scene;
  const h=7.034,{bits}=model,span=w/2+.326,run=d/2+.326,pitch=.461;
  faces(map,p,scene,h,'#bc8560',timber,cream,face=>{
    const {trim,level,y,bays,L}=face;
    trim(0,y+1.97,.091,L+.119,.118,.251,putty);
    if(level)trim(0,y+.029,.109,L+.242,.098,.292,cream);
    for(const {u,width,door,glass} of bays){
      if(door)continue;
      if(glass){
        for(const s of sides){
          const v=u+s*.831;
          trim(v,y+.712,.164,.371,1.097,.121,green);
          for(let j=0;j<6;j++)trim(v,y+.771+j*.167,.232,.353,.073,.067,'#677260');
          for(const k of [.844,1.603])trim(v,y+k,.255,.342,.049,.047,iron);
        }
        if(level)terrace(face,u);
      }else{
        for(const s of sides)for(let i=0;i<5;i++){
          const size=.284+.138*(i%2);
          trim(u+s*(width-size)/2,y+.167+i*.341,.106,size,.324,.149,putty);
        }
        if(width>3){
          trim(u,y+.326,.081,width-1.32,1.436,.076,'#926144');
          trim(u,y+.425,.132,width-1.519,1.231,.071,'#ca936f');
        }
      }
    }
    if(level===2)trim(0,h-.217,.119,L+.393,.189,.297,cream);
  });
  sunshade(model,x+1,z+d/2,2.158,2.664,1.088,green,timber);
  slate(model.skin,{x,z,span,run,eave:h,pitch,hip:true,tint:new THREE.Color('#686473').toArray()});
  depositGrid(model,71,53,false,(u,v)=>{
    const a=(u*2-1)*span,b=(v*2-1)*run,r=Math.min(span-Math.abs(a),run-Math.abs(b));
    return {base:[x+a,h+pitch*r-.008,z+b],depth:.215+.047*Math.sin(a+2*b)};
  });
  const top=h+pitch*run;
  box(bits,x,top-.078,z,(span-run)*2+.24,.177,.238,slateCap);
  for(const s of sides){
    box(bits,x+s*(span-.11),h-.119,z,.236,.166,run*2,green);
    for(const t of sides)bits.limb([x+s*span,h+.047,z+t*run],[x+s*(span-run),top+.047,z],.134,slateCap);
    const u=x+s*4.582,v=z-1.157;
    box(bits,u,top-1.656,v,1.289,2.151,.834,red);
    for(let j=-4;j<=1;j++)box(bits,u,top+j*.254,v,1.302,.037,.849,putty);
    box(bits,u,top+.371,v,1.468,.174,.988,cream);
    frost(model,u,top+.529,v,1.468,.988,.15);
    for(const k of sides){
      can(bits,u+k*.333,top+.869,v,.445,.681,red);
      can(bits,u+k*.333,top+1.177,v,.523,.102,timber);
      can(bits,u+k*.333,top+1.233,v,.351,.019,iron);
      model.vents.push([u+k*.333,top+1.265,v]);
    }
  }
  for(const i of [-1,0,1])dormer(model,x+i*4.039,z+run-1.549,h+.726);
  gutters(scene,span,run,h,slateCap);
  return model;
}
