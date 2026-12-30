// The dispatcher looks out over the transfer sidings. Respect both real
// floors. The nameboard is above the upper glass, clear of the stairs.
import {box,envelope,sides} from './blackpineJoinery.js';
import {faces,disk,can,frost,iron,cream,tin,sunshade} from './depotFabric.js';
import {board,hip} from './basinDetails.js';
const umber='#75402e',brick='#ac6244',pine='#244e4b',slate='#445564',red='#9b3725';

function railBadge(b,x,y,z){
  disk(b,x,y,z,2.044,.295,pine);
  disk(b,x,y,z+.168,1.778,.055,cream);
  disk(b,x,y,z+.202,1.466,.059,pine);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    b.limb([x,y,z+.258],[x+.771*Math.sin(a),y+.771*Math.cos(a),z+.258],.091,cream);
  }
  for(const s of sides)for(let j=0;j<3;j++){
    const u=.752-.113*j;
    b.limb([x+s*u,y+.079-j*.169,z+.28],
      [x+s*(1.751-.361*j),y+.459-j*.311,z+.28],.132,cream);
  }
  disk(b,x,y,z+.284,.546,.123,red);
  disk(b,x,y,z+.366,.212,.052,tin);
}
function aerial(b,x,y,z){
  for(const s of sides){
    const point=t=>[x+s*(.842-.663*t),y+6.561*t,z];
    b.limb(point(0),point(1),.133,iron);
    b.limb(point(1),[x+2.634*s,y-.49,z-1.048],.047,tin);
    for(let i=0;i<6;i++){
      const q=point((i+1)/6);
      b.limb(point(i/6),[2*x-q[0],q[1],z],.067,i%2?cream:red);
    }
  }
  for(let j=0;j<3;j++){
    box(b,x,y+4.216+j*.94,z,3.94-j*.749,.148,.181,pine);
    for(const s of sides)for(const k of [0,1])
      can(b,x+s*(1.753-j*.378-k*.362),y+4.479+j*.94,z,.193,.26,cream);
  }
  can(b,x,y+6.98,z,.118,2.212,iron);
}
export function basinDispatch(map,p){
  const a=envelope(p.q),{model,x,z,d}=a,{bits}=model,h=6.465,F=z+d/2;
  faces(map,p,a,h,brick,pine,cream,f=>{
    const {level,trim,y,L,bays,front}=f;
    trim(0,y+1.988,.12,L+.12,.224,.266,cream);
    for(const {u,width,door,glass} of bays){
      if(door)continue;
      if(glass){
        for(const s of sides)trim(u+s*.694,y+.579,.139,.176,1.398,.204,umber);
        trim(u,y+1.912,.193,width+.734,.129,.302,pine);
        continue;
      }
      if(width<2)continue;
      for(const s of sides){
        const v=u+s*(width/2-.252);
        trim(v,y+.175,.117,.265,1.791,.239,umber);
        for(const Y of [.178,1.781])trim(v,y+Y,.129,.391,.178,.283,cream);
      }
      if(!level&&front&&width>3){
        trim(u,.526,.112,2.751,1.109,.194,pine);
        trim(u,.597,.219,2.596,.953,.069,cream);
        for(let j=-3;j<=3;j++)for(const s of sides)
          trim(u+s*.651,.996+j*.105,.262,1.077,.039,.049,j===2?red:umber);
      }
    }
    if(level){
      trim(0,6.114,.167,L+.338,.185,.346,pine);
      trim(0,5.971,.145,L+.153,.112,.277,cream);
      for(let i=0;i<L;i++){
        const u=i+.5-L/2;
        if(front&&Math.abs(u)<5)continue;
        trim(u,4.814,.14,.791,.859,.191,umber);
        trim(u,4.909,.235,.604,.658,.079,brick);
      }
    }
  });
  board(a,'WEST   DISPATCH',4.644,.53,9.51,1.16,'#433d30');
  sunshade(model,x+1,F,2.38,5.646,1.861,pine,cream);
  const ridge=hip(a,h,.331,slate,pine);
  // The dispatch lookout has a broad glazed track-side gallery.
  box(bits,x,ridge-1.219,z,5.219,2.99,4.856,pine);
  box(bits,x,ridge+.031,z,5.622,.24,5.216,cream);
  for(const s of sides){
    const X=x+2.654*s;
    for(let j=-2;j<=2;j++){
      box(model.panes,X,ridge+.324,z+j*.888,.082,1.282,.797,'#789296');
      box(bits,X+s*.061,ridge+1.074,z+j*.888,.099,.08,.844,pine);
    }
    for(const k of sides){
      box(bits,x+s*2.426,ridge+.223,z+k*2.371,.251,1.72,.171,cream);
      box(model.panes,x+s*1.761,ridge+.33,z+k*2.467,.865,1.271,.095,'#60777c');
    }
    const u=x+s*10.027;
    box(bits,u,ridge-2.419,z-.581,1.663,3.102,1.411,umber);
    box(bits,u,ridge+.61,z-.581,1.884,.269,1.652,cream);
    frost(model,u,ridge+.879,z-.581,1.881,1.65,.171);
    for(const t of sides)can(bits,u+t*.336,ridge+1.138,z-.581,.472,.663,red);
  }
  railBadge(bits,x,ridge+.958,z+2.638);
  box(bits,x,ridge+1.824,z,5.898,.276,5.473,pine);
  frost(model,x,ridge+2.1,z,5.892,5.472,.21);
  aerial(bits,x-5.034,ridge-.138,z);
  return model;
}
