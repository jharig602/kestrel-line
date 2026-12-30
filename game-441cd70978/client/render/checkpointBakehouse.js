// Bread & Rye, Checkpoint. All display cases sit on solid brick spans.
// Keep both double doors and the breakable shop windows at street level.
import {THREE,matrixAt} from './surface.js';
import {sides,iron,zinc,box,envelope,wall,openings,slope,eaveIce} from './blackpineJoinery.js';
import {depositGrid} from './roofDeposits.js';

const burgundy='#752422',red='#a83823',brass='#c18c44',cream='#f0daae';
const stone='#bc9b78',wood='#68391f',plaster='#c09673',soot='#3d3732',copper='#397569';
const brick=['#995235','#a96242','#905039','#a8542f','#af5a38'];
const pipe=new THREE.CylinderGeometry(.5,.5,1,20);
const loaf=new THREE.SphereGeometry(.5,9,5);
const arc=new THREE.CylinderGeometry(.5,.5,1,10,1,true,0,Math.PI).rotateZ(Math.PI/2);
const rgb=c=>new THREE.Color(c).toArray();

function display({bits,panes},x,z,w){
  const put=(u,y,f,width,t,d,c)=>box(bits,x+u,y,z+f,width,t,d,c);
  box(panes,x,.563,z+.155,w,1.33,.053,'#203947');
  put(0,.369,.279,w+.144,.243,.363,burgundy);
  put(0,.569,.273,w+.126,.087,.441,stone);
  for(const k of sides){
    put(k*(w/2-.037),.604,.352,.071,1.287,.105,brass);
    put(k*(w/2-.069),.606,.287,.128,1.215,.218,wood);
  }
  // Round country loaves and narrow scored batards on two oak shelves.
  for(const [row,y] of [.677,1.135].entries()){
    put(0,y-.036,.333,w-.081,.069,.388,wood);
    put(0,y-.033,.532,w-.04,.056,.021,brass);
    const n=row?3:4;
    for(let j=0;j<n;j++){
      const X=x+((j+.5)/n-.5)*(w-.3);
      const d=(w-.31)/n-.047;
      bits.add(loaf,matrixAt(X,y+.129,z+.388,d,.237,.269),j%2?'#ac601e':'#c78a3d');
      for(let i=-1;i<=1;i++){
        const u=X+i*d*.199;
        bits.limb([u-.031,y+.213-.019*Math.abs(i),z+.46],[u+.036,y+.236-.02*Math.abs(i),z+.35],.024,cream);
      }
    }
  }
  put(0,1.618,.271,w,.051,.234,brass);
  put(0,1.867,.267,w+.151,.146,.348,burgundy);
  for(let j=0;j<4;j++)put(((j+.5)/4-.5)*w,1.64,.259,.038,.23,.151,brass);
}

function awning(model,x,z,w){
  const {bits}=model,segments=11,a=w/segments;
  const p=(u,t)=>[x+u,2.69-.411*t-.139*Math.sin(t*Math.PI),z+.216+.969*t];
  for(let j=0;j<segments;j++){
    const left=-w/2+j*a,right=left+a,c=j%2?cream:burgundy;
    for(let k=0;k<5;k++){
      const t=k/5,b=(k+1)/5,hi=p(0,t),lo=p(0,b);
      slope(bits,x+(left+right)/2,(hi[1]+lo[1])/2,(hi[2]+lo[2])/2,a+.001,.04,lo[2]-hi[2]+.008,
        (lo[1]-hi[1])/(lo[2]-hi[2]),c);
    }
    // Five panels describe each scallop on the stitched valance.
    const hem=u=>[x+left+u*a,2.159-.123*Math.sin(Math.PI*u),z+1.189];
    for(let k=0;k<5;k++){
      const l=k/5,r=(k+1)/5;
      bits.quad(hem(l),hem(r),[x+left+r*a,2.294,z+1.189],[x+left+l*a,2.294,z+1.189],
        [0,0,1],[[l,0],[r,0],[r,1],[l,1]],rgb(c));
      const lower=t=>{const [a,b,c]=hem(t);return [a,b-.019,c]};
      bits.quad(lower(l),lower(r),hem(r),hem(l),[0,0,1],[[l,0],[r,0],[r,1],[l,1]],rgb(brass));
    }
  }
  for(const k of sides){
    const u=x+k*(w/2-.079);
    bits.limb([u,2.018,z+.22],[u,2.25,z+1.148],.046,iron);
    bits.limb([u,2.643,z+.194],[u,2.258,z+1.154],.046,iron);
  }
  box(bits,x,2.231,z+1.133,w,.053,.074,iron);
}

function pretzel(bits,x,z){
  // Cross the ends at different depths so the knot is readable in profile.
  const points=[[-.343,-.255,.01],[-.119,-.054,.013],[.234,.203,.046],[.48,.199,.056],
    [.524,-.055,.079],[.326,-.263,.08],[.04,-.328,.066],[-.314,-.267,.057],
    [-.52,-.078,.05],[-.488,.163,.038],[-.332,.251,.036],[-.139,.186,.033],
    [.068,-.023,.139],[.335,-.255,.111]];
  const path=new THREE.CatmullRomCurve3(points.map(([a,b,c])=>new THREE.Vector3(x+a,2.432+b,z+c)));
  bits.add(new THREE.TubeGeometry(path,34,.069,6,false),new THREE.Matrix4(),'#dea642');
  for(const k of sides)box(bits,x+k*.354,2.663,z+.03,.029,.222,.031,brass);
}

function street(map,q,{model,x,z,w,d},h){
  const {facade,bits}=model;
  for(const turn of [false,true])for(const side of sides){
    const {trim,fill,point}=wall(model,turn,side,x+(turn?side*w/2:0),z+(turn?0:side*d/2));
    const L=turn?d:w,front=!turn&&side>0;
    const bays=openings(map,q,turn,side);
    for(const [i,{u,width,door,glass}] of bays.entries()){
      if(door){
        for(const k of sides){
          const joint=bays[i+k]?.glass,t=joint?.068:.168;
          const a=u+k*(width/2+(joint?0:.091));
          trim(a,.015,.09,t,1.983,.171,burgundy);
          trim(a,.152,.182,t*.6,1.647,.043,brass);
          trim(a,.016,.143,t,.341,.116,stone);
        }
        trim(u,1.93,.163,width+.333,.211,.226,wood);
        continue;
      }
      fill(facade,u,.019,.031,width,.428,.151,stone);
      trim(u,.391,.111,width,.093,.149,cream);
      if(glass){
        trim(u,.472,.064,width,.189,.114,burgundy);
        trim(u,.641,.144,width,.112,.334,stone);
        trim(u,1.824,.123,width,.163,.183,cream);
        for(const k of sides)if(!bays[i+k]?.door){
          trim(u+k*(width/2+.016),.709,.112,.077,1.176,.207,burgundy);
        }
        continue;
      }
      fill(facade,u,.468,.029,width,1.449,.091,plaster);
      if(front){
        display(model,x+u,z+d/2,width-.211);
      }else{
        // The face of each common brick stands 3 mm proud of the lime.
        // Mortar and the solid wall already close all hidden faces.
        const normal=turn?[side,0,0]:[0,0,side],forward=turn?side<0:side>0;
        for(let j=0;j<8;j++)for(let t=-(j%2);t<width*2;t++){
          const a=t*.5+(j%2?.25:0);
          const l=u-width/2+Math.max(0,a),r=u-width/2+Math.min(width,a+.493);
          const h=.486+j*.178,p=(u,y)=>point(u,y,.0775);
          const left=forward?l:r,right=forward?r:l;
          bits.quad(p(left,h),p(right,h),p(right,h+.164),p(left,h+.164),normal,
            [[0,0],[1,0],[1,1],[0,1]],rgb(brick[(i+2*j+t)%5]));
        }
      }
    }
    fill(facade,0,1.909,-.013,L,h-1.907,.205,plaster);
    trim(0,1.967,.087,L+.172,.117,.184,burgundy);
    trim(0,h-.231,.105,L+.323,.224,.214,stone);
    trim(0,h-.119,.177,L+.412,.118,.283,cream);
    for(const k of sides){
      trim(k*(L/2-.121),1.966,.088,.226,h-2.147,.131,stone);
      for(let j=0;j<8;j++)trim(k*(L/2-.113),2.052+j*.219,.149,j%2?.36:.516,.196,.171,cream);
    }
    if(front)continue;
    for(let j=-2;j<=2;j++){
      trim(j*1.374,2.497,.124,1.197,.876,.183,stone);
      trim(j*1.374,2.57,.218,1.039,.723,.142,plaster);
    }
  }
  const front=z+d/2;
  box(bits,x,2.791,front+.234,10.556,.935,.308,brass);
  for(const k of sides){
    box(bits,x+k*5.109,2.803,front+.379,.089,.914,.092,cream);
    box(bits,x+k*5.584,2.69,front+.278,.309,.957,.297,burgundy);
  }
  model.sign=['BREAD   &   RYE',x,2.872,front+.435,w*.73,.75,'#803627'];
  box(bits,x+1,2.084,front+.177,1.96,.698,.164,burgundy);
  pretzel(bits,x+1,front+.389);
  awning(model,x-3.114,front,5.84);
  awning(model,x+4.408,front,3.799);
}

function clayTiles(model,x,z,span,run,h,pitch){
  const {skin,bits}=model,peak=h+run*pitch;
  // Match the local clay shader's 271 × 378 mm barrel tile courses.
  const edges=[-span];
  for(let i=Math.ceil((x-span+.01)/.271);i*.271<x+span-.01;i++)edges.push(i*.271-x);
  edges.push(span);
  for(const k of sides){
    const start=z+k*run,at=v=>h+v*pitch;
    const p=(u,v,extra)=>[x+u,at(v)+extra,start-k*v];
    const uv=(u,v)=>[Math.max(0,Math.min(3,v,span-Math.abs(u))),0];
    for(let v=0;v<run;){
      const j=Math.floor((start-k*(v+.00001))/.378);
      const end=Math.min(run,k*(start-(j+(k<0?1:0))*.378));
      const lip=Math.min(.035,(end-v)*.174);
      for(let i=0;i<edges.length-1;i++){
        const a=edges[i],b=edges[i+1];
        const colour=rgb(brick[(i*3+j+Math.floor(15*Math.sin(i*j))+30)%5]);
        for(const dir of sides){
          const l=(a+b)/2+(dir<0?(a-b)/2:0),r=l+(b-a)/2;
          const u=k>0?l:r,w=k>0?r:l,roll=Math.min(.036,(b-a)*.171);
          const left=dir*k>0?roll:0,right=roll-left;
          const dx=dir*2*roll/(b-a),s=Math.hypot(1,dx,pitch);
          skin.quad(p(u,v,lip+left),p(w,v,lip+right),p(w,end,right),p(u,end,left),
            [dx/s,1/s,k*pitch/s],[uv(u,v),uv(w,v),uv(w,end),uv(u,end)],colour);
          skin.quad(p(u,v,left),p(w,v,right),p(w,v,lip+right),p(u,v,lip+left),
            [0,0,k],[uv(u,v),uv(w,v),uv(w,v),uv(u,v)],colour);
        }
      }
      v=end;
    }
    // Powder collects in the channels and thins around the hot bakery
    // flue. The January snow surface is independent of the dry tile tint.
    depositGrid(model,54,22,false,(u,t)=>{
      const a=(u*2-1)*span,v=(k>0?1-t:t)*run;
      const [X,Y,Z]=p(a,v,-.027);
      const hot=Math.hypot((a-3.814)*.77,Z-z-1.451);
      const edge=Math.min(1,.32+v*1.832);
      const pack=.187+.029*Math.sin(X*2.16+Z)+.033*Math.cos(Z*3-X*.93)+.018*Math.sin(9*X+3*Z);
      return {base:[X,Y,Z],depth:pack*edge*Math.min(1,.12+.51*hot)};
    });
    box(bits,x,h-.176,z+k*(run-.242),2*span,.183,.618,wood);
    box(bits,x,h-.147,z+k*run,2*span+.122,.152,.118,copper);
  }
  for(let i=0;i<31;i++)bits.add(arc,matrixAt(x-span+(i+.5)*span*2/31,peak+.014,z,span*2/31+.021,.303,.303),brick[i%5]);
  eaveIce(bits,x,z,span,run+.036,h-.105);
}

function ends({model,x,z,w},h,run,pitch){
  const {bits,facade}=model;
  for(const k of sides){
    const e=x+k*w/2;
    for(const t of sides){
      const y=h+run*pitch/2;
      const start=facade.p.length;
      box(facade,e,h-.184,z+t*run/2,.231,y-h+.19,run,plaster);
      for(let i=start;i<facade.p.length;i+=3)if(facade.p[i+1]>h)facade.p[i+1]=h+(run-Math.abs(facade.p[i+2]-z))*pitch+.132;
      slope(bits,e,y+.128,z+t*run/2,.379,.218,run+.142,-t*pitch,brick[0]);
      slope(bits,e,y+.237,z+t*run/2,.421,.122,run+.159,-t*pitch,stone);
    }
    const {trim}=wall(model,true,k,e,z);
    trim(0,h+.412,.118,2.347,1.277,.146,wood);
    for(let i=0;i<8;i++)trim(0,h+.562+i*.141,.214,2.093,.055,.118,copper);
    for(const a of sides)trim(a*1.126,h+.343,.134,.16,1.427,.224,stone);
  }
}

function ovenStack(model,x,z,h){
  const {bits}=model;
  slope(bits,x,h+.031,z,2.439,.116,1.734,-.575,iron);
  box(bits,x,h-.384,z,1.858,2.806,1.174,stone);
  for(let row=0;row<15;row++)for(const k of sides){
    const start=h-.357+row*.181;
    for(let j=0;j<4;j++){
      const l=j*.48+(row%2?.216:0),r=Math.min(l+.465,1.92);
      box(bits,x-.96+(l+r)/2,start,z+k*.588,r-l,.167,.064,brick[(row+j+3+k)%5]);
    }
    if(row%2)box(bits,x-.859,start,z+k*.588,.194,.167,.064,brick[(row+3)%5]);
    for(let i=0;i<3;i++)box(bits,x+k*.931,start,z+(i-1)*.381,.067,.166,.368,brick[(row+i+2)%5]);
  }
  for(const y of [.779,1.998])box(bits,x,h+y,z,2.018,.13,1.321,brick[0]);
  box(bits,x,h+2.33,z,2.137,.196,1.426,stone);
  for(const k of sides){
    const u=x+k*.471;
    const drum=(y,d,t,c)=>bits.add(pipe,matrixAt(u,h+y,z,d,t,d),c);
    drum(2.879,.509,.732,brick[3]);
    for(const y of [2.567,3.014,3.241])drum(y,.626,.1,brick[0]);
    drum(3.293,.441,.024,soot);
    model.vents.push([u,h+3.332,z]);
  }
  depositGrid(model,25,12,false,(u,v)=>{
    const a=(u*2-1)*1.054,b=(v*2-1)*.695;
    return {base:[x+a,h+2.498,z+b],depth:.137*Math.min(1,Math.max(0,(Math.hypot(Math.abs(a)-.471,b)-.318)*3.5))};
  });
}

function vent(model,x,z,peak){
  const {bits}=model;
  box(bits,x,peak-.544,z,3.64,1.468,1.672,soot);
  for(const k of sides){
    for(const i of [-1,0,1])box(bits,x+1.832*i,peak-.453,z+k*.838,.139,1.469,.174,copper);
    for(let j=0;j<6;j++){
      box(bits,x,peak+.08+j*.153,z+k*.861,3.729,.058,.185,zinc);
      box(bits,x+k*1.829,peak+.08+j*.153,z,.117,.064,1.697,zinc);
    }
    slope(bits,x,peak-.241,z+k*.91,4.044,.093,.389,-k*.575,copper);
  }
  const at=t=>peak+1.684-.722*t*t;
  for(let i=0;i<18;i++){
    const a=i/9-1,b=(i+1)/9-1,d=(at(b)-at(a))/(1.092*(b-a));
    slope(bits,x,(at(a)+at(b))/2,z+(a+b)*.546,4.121,.092,(b-a)*1.092+.008,d,copper);
    for(let j=-3;j<=3;j++)slope(bits,x+j*.648,(at(a)+at(b))/2+.046,z+(a+b)*.546,.035,.058,(b-a)*1.092+.009,d,brass);
    for(const k of sides)box(bits,x+k*1.859,peak+.862,z+(a+b)*.546,.128,Math.min(at(a),at(b))-peak-.875,(b-a)*1.092,copper);
  }
  depositGrid(model,21,20,false,(u,v)=>{
    const a=2*u-1,b=2*v-1;
    return {base:[x+a*2.062,at(b)+.014,z+b*1.092],depth:(.187+.025*Math.cos(a*7+b))*(1-b*b)};
  });
}

export function checkpointBakehouse(map,{q}){
  const scene=envelope(q),{model,x,z,w,d}=scene,h=4.049,run=d/2+.536,pitch=.575;
  street(map,q,scene,h);
  clayTiles(model,x,z,w/2+.055,run,h,pitch);
  ends(scene,h,run,pitch);
  ovenStack(model,x+3.814,z+1.451,h+(run-1.451)*pitch);
  vent(model,x-2.838,z,h+run*pitch);
  return model;
}
