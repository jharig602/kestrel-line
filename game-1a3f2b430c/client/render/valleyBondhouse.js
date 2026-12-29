// Bonded Stores. Sawtooth northlights over a brick customs shed. The
// barred impound bays flank the working double door on solid masonry.
import {THREE,matrixAt} from './surface.js';
import {sides,iron,zinc,box,envelope,wall,openings,slope,eaveIce} from './blackpineJoinery.js';
import {valleySheet} from './valleySheet.js';
import {depositGrid} from './roofDeposits.js';

const cement='#afaa9b',slate='#475059',steel='#3e5861',navy='#23343c',seal='#233237';
const ochre='#da9631',primer='#934929',enamel='#b3bab6',rust='#8a4028',glass='#556979';
const brick=['#825141','#8a4835','#9c583c','#935332','#a9573d'];
const red='#ab361b',cable=new THREE.CylinderGeometry(.5,.5,1,12);

function impound({trim,beam},u,width){
  const span=width-.374;
  trim(u,.223,.139,span,1.766,.097,navy);
  for(const k of sides){
    const mid=u+k*(span/4+.019),half=span/4-.119;
    trim(mid,.27,.216,span/2-.064,1.623,.107,steel);
    for(let j=-4;j<=4;j++)trim(mid+j*half/4,.298,.283,.055,1.574,.058,j%2?slate:steel);
    beam([mid-half,.31,.32],[mid+half,1.871,.32],.092,navy);
    beam([mid+half,.31,.32],[mid-half,1.871,.32],.092,navy);
    for(const y of [.245,1.043,1.807])trim(mid,y,.332,span/2-.057,.092,.079,iron);
    trim(u+k*(span/2+.051),.168,.196,.128,1.937,.184,cement);
    for(const y of [.769,1.517])trim(mid+k*half,y,.384,.279,.062,.091,zinc);
  }
  trim(u,1.087,.379,.624,.097,.105,zinc);
  trim(u,1.026,.437,.144,.168,.075,ochre);
}

function walls(map,q,{model,x,z,w,d},h){
  const {facade,panes,bits}=model;
  for(const turn of [false,true])for(const side of sides){
    const face=wall(model,turn,side,x+(turn?side*w/2:0),z+(turn?0:side*d/2));
    const {trim,fill,point}=face,L=turn?d:w,front=!turn&&side>0;
    const bays=openings(map,q,turn,side);
    for(const [i,{u,width,door,glass:window}] of bays.entries()){
      if(door){
        for(const k of sides){
          const shared=bays[i+k]?.glass,a=u+k*(width/2+(shared?0:.089));
          trim(a,.016,.094,shared?.066:.17,2.218,.183,navy);
          if(!shared){
            trim(a,.168,.189,.138,1.931,.087,ochre);
            for(let j=0;j<5;j++)trim(a,.256+j*.352,.231,.141,.126,.052,seal);
          }
        }
        trim(u,1.919,.166,width+.196,.273,.245,navy);
        continue;
      }
      fill(facade,u,.011,.018,width,window?.715:1.931,.101,cement);
      trim(u,.069,.079,width,.148,.136,slate);
      if(window){
        trim(u,.666,.105,width,.099,.234,cement);
        trim(u,1.811,.122,width,.149,.193,slate);
        for(const k of sides)if(!bays[i+k]?.door)trim(u+k*.555,.726,.117,.104,1.184,.164,steel);
      }else if(front&&width>=4)impound(face,u,width);
      else{
        const forward=turn?side<0:side>0;
        const normal=turn?[side,0,0]:[0,0,side];
        for(let j=0;j<9;j++)for(let i=-(j%2);i<2*width;i++){
          const q=i*.5+(j%2)*.25;
          const a=u-width/2+Math.max(0,q),b=u-width/2+Math.min(width,q+.485);
          const l=forward?a:b,r=forward?b:a,y=.258+j*.183;
          const p=(v,t)=>point(v,y+t,.076);
          bits.quad(p(l,0),p(r,0),p(r,.171),p(l,.171),normal,[[0,0],[1,0],[1,1],[0,1]],
            new THREE.Color(brick[(i+3*j+5)%5]).toArray());
        }
      }
    }
    fill(facade,0,1.922,-.038,L,h-1.923,.151,primer);
    trim(0,1.94,.098,L+.21,.124,.199,cement);
    const n=turn?7:9;
    for(let j=0;j<n;j++){
      const w=(L-.331)/n,u=(j-(n-1)/2)*w;
      trim(u,2.13,.083,w-.102,1.73,.121,rust);
      if(!front||Math.abs(u)>3.89){
        fill(panes,u,2.413,.171,w-.284,.968,.052,glass);
        for(const y of [2.342,3.341])trim(u,y,.216,w-.128,.113,.131,navy);
        for(let i=-2;i<=2;i++)trim(u+i*(w-.239)/4,2.391,.212,.062,.997,.082,steel);
        trim(u,2.862,.227,w-.179,.066,.094,zinc);
      }
      for(const k of sides)trim(u+k*(w/2-.012),2.043,.172,.083,h-2.071,.195,cement);
    }
    trim(0,h-.235,.135,L+.292,.212,.234,slate);
    for(const k of sides){
      trim(k*(L/2-.127),.016,.12,.27,h-.072,.199,cement);
      trim(k*(L/2-.135),.166,.233,.163,h-.286,.084,steel);
    }
  }
  const edge=z+d/2;
  box(bits,x,2.646,edge+.365,7.113,.843,.448,ochre);
  model.sign=['BONDED STORES',x,2.718,edge+.674,6.94,.69,'#15444b'];
  box(bits,x+.489,2.216,edge+.711,4.482,.136,1.442,slate);
  box(bits,x+.489,2.098,edge+1.418,4.498,.232,.148,ochre);
  for(let j=-6;j<=6;j++){
    box(bits,x+.49+j*.322,2.344,edge+.684,.034,.066,1.372,enamel);
    bits.limb([x+.394+j*.329,2.106,edge+1.51],[x+.562+j*.329,2.303,edge+1.51],.118,navy,.039);
  }
  for(const k of sides){
    const u=x+.489+k*1.799;
    bits.limb([u,2.381,edge+1.292],[u,2.619,edge+.234],.056,iron);
    box(bits,u,2.367,edge+1.311,.167,.109,.252,steel);
  }
  depositGrid(model,21,7,false,(u,v)=>({base:[x+.489+(u-.5)*4.467,2.324,edge+v*1.408],
    depth:.116+.028*Math.cos(7*Math.PI*u+v*3)}));
}

function exhaust(model,x,z,h){
  const {bits}=model;
  const band=(y,size,t,c)=>bits.add(cable,matrixAt(x,h+y,z,size,t,size),c);
  band(.016,1.058,.612,navy);
  band(.277,1.336,.106,steel);
  band(.476,.943,.895,steel);
  for(let j=0;j<4;j++)band(.576+j*.172,1.336,.083,zinc);
  band(1.177,1.469,.151,enamel);
  for(let j=0;j<6;j++){
    const a=j*Math.PI/3;
    box(bits,x+.558*Math.cos(a),h+.477,z+.558*Math.sin(a),.093,.726,.093,slate);
  }
  model.vents.push([x,h+1.282,z]);
  depositGrid(model,6,20,true,(u,v)=>{
    const r=.027+u*.693;
    return {base:[x+r*Math.cos(v*Math.PI*2),h+1.216,z+r*Math.sin(v*Math.PI*2)],depth:.137*(1-u**4)};
  });
}

function sheds({model,x,z,w,d},h){
  const {bits,panes}=model,span=w/2+.331,run=d/2+.434,north=z-run,wave=run*2/3;
  for(let j=0;j<3;j++){
    const a=north+j*wave,b=a+wave,peak=h+1.882;
    valleySheet(model,x,span,a,b,peak,h,h,j===1?'#77898d':'#637b80',primer,navy);
    box(panes,x,h+.142,a,w+.247,1.588,.081,glass);
    for(let i=-9;i<=9;i++){
      box(bits,x+i*1.033,h+.021,a,.117,1.822,.143,navy);
      if(i<9)bits.limb([x+i*1.033,h+.143,a-.075],[x+(i+1)*1.033,h+1.698,a-.075],.055,steel);
    }
    box(bits,x,h+.865,a,w+.413,.08,.178,zinc);
    box(bits,x,h-.008,a,w+.34,.185,.213,iron);
    box(bits,x,peak-.193,a,span*2+.144,.171,.249,slate);
    box(bits,x,peak-.055,a,span*2+.116,.122,.283,zinc);
    for(const k of sides){
      const edge=x+k*(w/2+.079);
      bits.limb([edge,h+.046,a+.128],[edge,h+1.727,a+.128],.145,cement);
      bits.limb([edge,h+.372,a+.244],[edge,h+1.226,a+1.357],.133,cement);
    }
  }
  for(const k of sides){
    const v=z+k*run;
    box(bits,x,h-.193,v-.186*k,2*span,.184,.561,slate);
    box(bits,x,h-.126,v+.027*k,2*span+.121,.136,.147,zinc);
    // Place the whole base on the zinc slope, clear of the vertical glass.
    const u=x+k*5.514,rise=-1.882/wave,at=north+wave+1.251;
    const seat=h+1.882+rise*1.251;
    slope(bits,u,seat+.039,at,1.694,.102,1.723,rise,iron);
    slope(bits,u,seat+.095,at,1.392,.065,1.42,rise,zinc);
    exhaust(model,u,at,seat+.085);
  }
  // Red caps on the two rear corner posts.
  for(const k of sides){
    const u=x+k*(span-.618);
    box(bits,u,h+1.746,north,.344,.338,.346,navy);
    bits.add(cable,matrixAt(u,h+2.167,north,.167,.174,.167),red);
  }
  eaveIce(bits,x,z,span,run+.059,h-.104);
}

export function valleyBondhouse(map,{q}){
  const scene=envelope(q),h=4.211;
  walls(map,q,scene,h);
  sheds(scene,h);
  return scene.model;
}
