// Covered Market. Two projecting produce stalls sit on the actual solid
// spans between the doors and windows. Glazed lantern on cast-iron ribs.
import {THREE,matrixAt} from './surface.js';
import {sides,iron,zinc,box,envelope,wall,openings,slope,eaveIce} from './blackpineJoinery.js';
import {valleySheet} from './valleySheet.js';
import {depositGrid} from './roofDeposits.js';

const forest='#184840',green='#326f5e',verdigris='#3f8177',glass='#596e7c';
const cream='#edd7aa',sand='#b9946d',brick='#9b5239',ochre='#d69439',red='#a03824';
const oak='#926239',brass='#b68e54',copper='#986046';
const fruit=new THREE.IcosahedronGeometry(.5,0),drum=new THREE.CylinderGeometry(.5,.5,1,10);

function stall(model,x,z,w){
  const {bits,panes}=model;
  const put=(u,y,f,a,b,c,t)=>box(bits,x+u,y,z+f,a,b,c,t);
  box(panes,x,.672,z+.115,w,1.267,.087,glass);
  for(const k of sides){
    put(k*w/2,.017,.181,.161,2.074,.193,forest);
    put(k*w/2,.196,.265,.083,1.656,.061,brass);
    put(k*w/2,.056,.191,.199,.342,.218,green);
    bits.limb([x+k*w/2,1.834,z+.193],[x+k*w/2,2.187,z+1.162],.048,iron);
  }
  put(0,.017,.226,w,.491,.38,forest);
  for(let i=0;i<Math.floor(w*4);i++){
    const pitch=w/Math.floor(w*4);
    put(-w/2+(i+.5)*pitch,.089,.431,pitch-.018,.349,.064,i%3?green:verdigris);
  }
  put(0,1.411,.185,w,.088,.113,forest);
  put(0,1.883,.195,w,.144,.184,forest);
  for(let i=-3;i<=3;i++)put(i*w/7,1.419,.22,.041,.479,.05,cream);
  put(0,.451,.365,w+.106,.141,.656,oak);
  const n=Math.round(w/.883),a=w/n;
  for(let j=0;j<n;j++){
    const u=-w/2+(j+.5)*a;
    put(u,.574,.424,a-.041,.143,.537,oak);
    for(const k of sides){
      put(u,.715,.432+k*.242,a-.038,.062,.048,sand);
      put(u+k*a*.441,.686,.427,.069,.187,.558,oak);
    }
    const colour=['#ac3721','#e3982c','#859147','#ab3525','#a4a448'][j%5];
    for(let i=0;i<5;i++)for(let l=0;l<3;l++){
      const v=.134+.039*Math.sin(i*4+j*2+l);
      const X=x+u+(i-2)*.143+.019*Math.cos(j*7+i);
      bits.add(fruit,matrixAt(X,.794+.054*(l===1),z+.434+(l-1)*.144,
        .151,v,.164),colour);
    }
    // Folded brass label clip at the bin edge.
    put(u,.636,.731,.192,.105,.021,cream);
    put(u,.666,.743,.103,.023,.012,iron);
    put(u,.738,.727,.036,.061,.028,brass);
  }
  for(let i=0;i<9;i++){
    const v=(i-4)*(w+.08)/9,A=(w+.08)/9;
    for(const k of sides){
      slope(bits,x+v+k*A*.25,2.286,z+.767,A/2,.072,1.311,-.276,(i+(k+1)/2)%2?ochre:red);
    }
    put(v,1.991,1.421,A-.006,.144,.112,red);
    put(v,1.993,1.482,A-.009,.057,.029,cream);
  }
  depositGrid(model,18,8,false,(u,v)=>{
    const a=(2*u-1)*w/2,b=(2*v-1)*.653;
    return {base:[x+a,2.294-b*.276,z+.767+b],depth:(.124+.021*Math.cos(a*6))*(1-v*v)};
  });
}

function walls(map,q,{model,x,z,w,d},h){
  const {facade,bits,panes}=model;
  for(const turn of [false,true])for(const side of sides){
    const f=wall(model,turn,side,x+(turn?side*w/2:0),z+(turn?0:side*d/2));
    const {trim,fill,beam}=f,L=turn?d:w,front=!turn&&side>0;
    const bays=openings(map,q,turn,side);
    for(const [i,{u,width,door,glass}] of bays.entries()){
      if(door){
        for(const k of sides){
          const joint=bays[i+k]?.glass,a=u+k*(width/2+(joint?0:.071));
          trim(a,.016,.075,joint?.069:.141,2.056,.143,forest);
          trim(a,.204,.136,.051,1.701,.077,brass);
        }
        trim(u,1.929,.129,width+.193,.136,.177,forest);
        continue;
      }
      if(front&&!glass){
        stall(model,x+u,z+d/2,width-.224);
        continue;
      }
      fill(facade,u,.017,.018,width,glass?.711:1.928,.089,brick);
      trim(u,.018,.091,width,.285,.169,sand);
      if(glass){
        trim(u,.628,.137,width,.121,.222,cream);
        trim(u,1.817,.092,width,.146,.194,green);
        for(const k of sides)trim(u+k*(width/2+.017),.714,.116,.091,1.168,.169,green);
      }else{
        for(let i=0;i<width;i++){
          const v=u-width/2+i+.5;
          trim(v,.392,.081,.968,1.391,.084,sand);
          trim(v,.493,.131,.839,1.197,.036,brick);
        }
      }
    }
    fill(facade,0,1.919,-.038,L,h-1.911,.131,brick);
    trim(0,1.969,.098,L+.211,.121,.166,forest);
    trim(0,h-.171,.129,L+.327,.17,.22,forest);
    for(let j=0;j<L;j++){
      const u=j-L/2+.5;
      fill(panes,u,2.176,.038,.947,1.547,.094,glass);
      trim(u-.473,2.072,.105,.076,1.86,.159,green);
      trim(u,2.864,.111,.963,.057,.121,brass);
      if(j%3===1)beam([u-.461,2.18,.101],[u+.461,2.829,.101],.041,green);
    }
    for(const k of sides){
      trim(k*(L/2-.091),1.954,.113,.246,h-2.015,.269,forest);
      trim(k*(L/2-.087),2.248,.219,.112,h-2.511,.116,cream);
    }
  }
  const front=z+d/2;
  box(bits,x,2.789,front+.236,11.966,.932,.312,brass);
  model.sign=['MARKET',x,2.872,front+.435,w*.73,.75,'#a2391d'];
  for(const k of sides)for(const i of [1,2]){
    const u=x+k*(5.919+i*.566);
    bits.limb([u,3.86,front+.222],[u,3.398,front+.489],.029,iron);
    bits.add(drum,matrixAt(u,3.292,front+.498,.302,.451,.302),i%2?red:ochre);
    for(const y of [3.069,3.512])bits.add(drum,matrixAt(u,y,front+.498,.36,.065,.36),brass);
  }
}

function lantern(model,x,z,span,h){
  const {bits,panes,facade}=model,r=2.681;
  const at=v=>h+1.682*(1-(v/r)**2);
  const p=(u,v,t=0)=>[x+u,at(v)+t,z+v];
  for(const k of sides){
    box(bits,x,h-.137,z+k*r,span*2,.223,.312,forest);
    box(bits,x,h+.084,z+k*r,span*2,.083,.187,brass);
  }
  for(let i=0;i<16;i++){
    const a=r*(i/8-1),b=a+r/8,d=(at(b)-at(a))/(b-a);
    const v=(a+b)/2;
    slope(panes,x,(at(a)+at(b))/2,z+v,2*span,.049,b-a+.014,d,glass);
    for(let j=-8;j<=8;j++){
      const u=span*j/8;
      slope(bits,x+u,(at(a)+at(b))/2+.051,z+v,j%4?.059:.122,.119,b-a+.028,d,j%4?zinc:green);
    }
    if(i%2===0)bits.limb(p(-span,a,.042),p(span,a,.042),.076,forest);
    for(const k of sides){
      const edge=x+k*(span-.264);
      const start=facade.p.length;
      box(facade,edge,h-.183,z+v,.124,at(v)-h+.164,b-a,cream);
      for(let j=start;j<facade.p.length;j+=3)if(facade.p[j+1]>h-.149)
        facade.p[j+1]=at(facade.p[j+2]-z)-.036;
      slope(bits,edge+k*.137,(at(a)+at(b))/2-.044,z+v,.381,.123,b-a+.031,d,forest);
    }
  }
  for(const k of sides){
    const edge=x+k*(span-.264),{fill,trim,beam}=wall(model,true,k,edge,z);
    for(let j=-5;j<=5;j++){
      const v=j*.398;
      fill(panes,v,h+.015,.102,.377,at(Math.abs(v)+.203)-h-.033,.091,glass);
      beam([0,h+.035,.17],[v,at(Math.abs(v)+.227)-.031,.17],.048,forest);
    }
    trim(0,h-.078,.131,5.827,.143,.177,green);
  }
  box(bits,x,at(0)+.018,z,span*2+.232,.148,.219,verdigris);
  // The roof lantern sheds snow into the zinc shoulders on each side.
  depositGrid(model,44,31,false,(u,v)=>{
    const U=(2*u-1)*span,V=(2*v-1)*r;
    const s=1-(V/r)**2;
    return {base:p(U,V,-.024),depth:(.251+.036*Math.sin(4*U+2*V))*s**.654};
  });
}

export function valleyMarket(map,{q}){
  const scene=envelope(q),{model,x,z,w,d}=scene,h=4.069;
  walls(map,q,scene,h);
  const span=w/2+.373,run=d/2+.464;
  // Continuous sub-roof below the glazed centre, low wings drain
  // into two external gutters.
  for(const k of sides){
    valleySheet(model,x,span,z+(k<0?-run:0),z+(k<0?0:run),
      k<0?h:h+1.546,k<0?h+1.546:h,h,verdigris,cream,green);
    box(model.bits,x,h-.172,z+k*(run-.208),span*2,.173,.528,forest);
    box(model.bits,x,h-.159,z+k*run,span*2+.08,.163,.123,brass);
  }
  lantern(model,x,z,span-.067,h+.771);
  eaveIce(model.bits,x,z,span,run+.044,h-.121);
  return model;
}
