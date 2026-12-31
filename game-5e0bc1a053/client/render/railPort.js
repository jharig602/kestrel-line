import {bogiePose,railDepth,poseVertices} from './stockAlignment.js';
import {shed} from '../../shared/world/maps/harbor.js';
import {engine217} from './northernLandmarks.js';
import {moorings} from "./quayside.js";
import {THREE,matrixAt} from './surface.js';
import {freightUnits} from './freightUnits.js';
import {plating} from './dockNine.js';
const steel='#858c8a',iron='#393736',black='#1d2223',white='#eee4ce',red='#a02d1c',rust='#81452c',yellow='#efa329',blue='#225378',glass='#1d3641',side=[-1,1];
const tank=new THREE.CylinderGeometry(.5,.5,1,16).rotateZ(Math.PI/2),wheel=new THREE.CylinderGeometry(.5,.5,1,16).rotateX(Math.PI/2);
const rim=new THREE.CylinderGeometry(.5,.5,1,8,1,true).rotateX(Math.PI/2),rimNS=new THREE.CylinderGeometry(.5,.5,1,8,1,true).rotateZ(Math.PI/2);
const puck=new THREE.CylinderGeometry(.5,.5,1,12);

import {refit,monument} from './specimen.js';
// Project a broken ridge across a continuous bed. The load reads as a
// single mass even when individual fragments are just a few pixels across.
function coalBed(b,x,y,z,w,d,height,stockpile=false){
 const nx=stockpile?26:36,nz=stockpile?22:12;
 const noise=(i,j)=>{const t=Math.sin(i*71.13+j*37.62+x*3.73+z*21.19)*13891;return t-Math.floor(t)};
 const start=b.p.length/3;
 const rows=[];
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
  const edge=i===0||i===nx||j===0||j===nz;
  const u=(i+(edge?0:(noise(i,j)-.5)*.69))/nx;
  const v=(j+(edge?0:(noise(i+71,j)-.5)*.69))/nz;
  const ridge=1-Math.abs(2*v-1+.19*Math.sin(u*10+x));
  const peak=.72+.16*Math.sin(12*u+x)+.09*Math.sin(u*21+z);
  const taper=stockpile?Math.max(0,1-Math.pow(2*u-1,4)-Math.pow(2*v-1,4)):Math.min(1,u*13,(1-u)*13,v*9,(1-v)*9);
  const h=height*taper*(.17+peak*Math.max(0,ridge)+.21*(noise(j+11,i)-.5));
  const c=.013+.039*Math.pow(noise(i+27,j),3);
  rows.push([x+w*(u-.5),y+h,z+d*(v-.5),c]);
 }
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
  const n=j*(nx+1)+i,[px,py,pz,c]=rows[n];
  const dx=(rows[i?n-1:n][1]-rows[i<nx?n+1:n][1])*nx/(2*w);
  const dz=(rows[j?n-nx-1:n][1]-rows[j<nz?n+nx+1:n][1])*nz/(2*d);
  const l=Math.hypot(dx,1,dz);
  b.p.push(px,py,pz);b.n.push(dx/l,1/l,dz/l);
  b.c.push(c*.92,c,c*1.11);b.uv.push(i/nx,j/nz);
  if(i<nx&&j<nz){
   const a=start+n,e=a+nx+1;
   if(noise(i+15,j)<.5)b.i.push(a,e,e+1,a,e+1,a+1);
   else b.i.push(a,e,a+1,e,e+1,a+1);
  }
 }
}
export function cargo(b,f){
 const {kind:k,w,h}=f,X=f.x+w/2,Z=f.y+h/2,T=w<h,L=T?h:w;
 const box=(x,y,z,W,H,D,c)=>b.box(X+(T?z:x),y,Z+(T?x:z),T?D:W,H,T?W:D,c);
 if(k==='shunter')return engine217(b,X,Z);
 if(k==='iso')return freightUnits(b,f);
 if(k==='bones'){
  // Welding bed and timber cribbing sit flush with the reserved slipway.
  b.box(X,0,Z,w-.04,.48,h-.04,iron);
  const beam=(a,e,t,c,d=t)=>b.limb([X+a[0],a[1],Z+a[2]],[X+e[0],e[1],Z+e[2]],t,c,d);
  for(const s of side){
   b.box(X+s*(w/2-.12),.47,Z,.21,.38,h-.05,rust);
   for(let j=-9;j<=9;j+=2)b.box(X+s*(w/2-.12),.85,Z+j,.22,.04,.72,yellow);
   b.box(X+s*1.54,.48,Z,.21,.204,19.45,steel);
  }
  // The stem rises as the frames narrow. Stringers follow the actual
  // bends at the turn of the bilge and tie neighbouring ribs together.
  const width=i=>4.54-.15*Math.max(i-5,0)**2;
  const top=i=>5.17+.043*(i-5)**2;
  b.box(X,.873,Z,1.04,.542,19.44,rust);
  b.box(X,1.41,Z,.452,.106,19.44,steel);
  for(let j=0;j<11;j++){
   const z=-9+j*1.8,r=width(j),y=top(j);
   b.box(X,.48,Z+z,7.684,.227,.367,black);
   b.box(X,.701,Z+z,2.18,.229,.544,'#a57a52');
   for(const s of side){
    const x=s*r;
    const u=s*Math.min(3.064,r*.64);
    b.box(X+u,.698,Z+z,1.107,.693,.655,'#79543b');
    b.box(X+u,1.385,Z+z,1.217,.127,.832,'#b98752');
    beam([0,1.232,z],[x*.768,1.737,z],.209,rust);
    beam([x*.768,1.737,z],[x,2.63,z],.215,rust);
    beam([x,2.63,z],[x,y,z],.248,rust);
    beam([x,2.53,z],[x*.652,1.68,z],.098,steel);
    b.box(X+x,y-.146,Z+z,.346,.147,.38,j%3===0?yellow:steel);
    if(j<10){
     const next=width(j+1)*s;
     beam([x,y-.376,z],[next,top(j+1)-.376,z+1.8],.124,iron);
     beam([x,2.614,z],[next,2.614,z+1.8],.176,steel);
     beam([x*.768,1.736,z],[next*.768,1.736,z+1.8],.142,rust);
    }
    if(j<6){
     b.box(X+4.657*s,1.956,Z+z+.9,.086,1.431,1.785,j%2?'#884532':'#71382a');
     b.box(X+4.709*s,3.107,Z+z+.9,.024,.085,1.742,'#a85c36');
    }
   }
   if(j===1||j===5||j===8)beam([-r,y-.61,z],[r,y-.61,z],.174,iron);
  }
  // A removable plank bridge, guard rails and a rung ladder at the stern.
  for(let j=-2;j<=2;j++)b.box(X,top(1)-.529,Z-7.2+j*.263,9.138,.094,.254,j%2?'#926344':'#b78153');
  for(const s of side){
   const z=Z-7.2+s*.613;
   for(let i=-2;i<=2;i++)b.box(X+i*2.148,top(1)-.437,z,.081,.914,.081,yellow);
   b.box(X,top(1)+.424,z,8.703,.076,.079,yellow);
   b.box(X,top(1)+.025,z,8.703,.052,.06,iron);
   b.box(X+.436*s,.476,Z-7.941,.081,top(1)-.841,.089,steel);
  }
  for(let j=0;j<13;j++)b.box(X,.759+j*.374,Z-7.941,.863,.056,.097,j%4===0?yellow:steel);
  return;
 }
 if(k==='coal'){
  coalBed(b,X,0,Z,w-.08,h-.08,2.14,true);
  for(const s of side){
   box(0,0,s*(h/2-.12),w-.09,.68,.17,'#756c5d');
   box(0,.67,s*(h/2-.12),w-.09,.063,.19,steel);
   for(const t of side)box(t*(w/2-.27),.44,s*(h/2-.022),.28,.17,.029,yellow);
  }
  return;
 }
 // Local coordinates keep the engine's transverse parts aligned on north/south track.
 const at=(x,y,z)=>[X+(T?z:x),y,Z+(T?x:z)];
 const tube=(x,y,z,d,len,c)=>b.add(T?tank:wheel,matrixAt(...at(x,y,z),T?len:d,d,T?d:len),c);
 const bar=(a,e,d,c)=>b.limb(at(...a),at(...e),d,c);
 if(k==='wheels'){
  // Three complete axles with rolled running surfaces on a chocked timber skid.
  for(const s of side){
   box(0,0,s*.78,3.89,.12,.38,'#674635');
   for(const x of [-1.86,-.63,.63,1.86])box(x,.12,s*.78,.18,.25,.39,'#b38a53');
   for(const x of [-1.26,0,1.26]){
    tube(x,.72,s*.74,1.20,.22,iron);
    tube(x,.72,s*.66,1.23,.057,rust);
    tube(x,.72,s*.79,1.19,.093,steel);
    tube(x,.72,s*.858,1.04,.049,'#5c3829');
    tube(x,.72,s*.89,.82,.03,black);
    tube(x,.72,s*.99,.42,.24,iron);
    tube(x,.72,s*1.13,.31,.05,steel);
    tube(x,.72,s*1.174,.18,.049,rust);
   }
  }
  for(const x of [-1.26,0,1.26])tube(x,.72,0,.26,1.96,'#584c42');
  return;
 }
 if(k==='quayCrane')return harborCrane(b,X,Z);
 box(0,.59,0,L-.09,.41,2.7,iron);
 // Keep loose meshes grounded on the flange. The placed tread sits on
 // the .2095 m rail head, with a .04 m inner lip below it.
 for(const s of side)for(const t of side)for(const i of [0,1]){
  const x=s*(L*.42-i);
  tube(x,.56,t*.852,1,.24,black);
  b.add(T?rimNS:rim,matrixAt(...at(x,.56,t*.718),T?.06:1.08,1.08,T?1.08:.06),steel);
 }
 if(['flat','hopper','loco','tanker'].includes(k)){
  box(0,.34,0,L-.46,.27,1.37,black);
  for(const s of side){
   box(0,.94,s*1.336,L-.08,.064,.072,steel);
   for(const t of side){
    const x=t*(L*.42-.5);
    box(x,.405,s*1.187,1.87,.235,.127,'#504d47');
    for(const i of side){
     tube(x+i*.5,.56,s*1.108,.414,.376,iron);
     tube(x+i*.5,.56,s*1.319,.238,.087,steel);
     tube(x+i*.5,.56,s*1.37,.106,.032,rust);
    }
    for(let j=0;j<4;j++)box(x,.398+.072*j,s*1.274,.44,.036,.133,black);
    box(t*(L*.5-.33),.69,s*1.365,.48,.134,.04,yellow);
    box(t*(L*.5-.143),.39,s*.65,.216,.37,.4,black);
   }
   for(let j=-1;j<=1;j++)box(1.82*j,.728,s*1.36,.325,.067,.028,white);
  }
 }
 if(k==='wagon'){
  box(0,.966,0,L-.27,1.84,2.57,'#86392e');
  box(0,2.8,0,L-.169,.135,2.718,'#594c45');
  for(let i=-7;i<=7;i++)box(i*L/16,2.929,0,.066,.056,2.655,steel);
  for(const s of side){
    box(0,1.062,1.303*s,2.44,1.646,.115,iron);
    box(0,1.143,1.377*s,2.274,1.485,.068,rust);
    for(let j=-3;j<=3;j++)box(0,1.876+j*.204,1.416*s,2.217,.069,.026,'#603627');
    box(0,2.685,1.358*s,4.553,.104,.099,black);
    for(const t of side){
      box(t*.927,1.065,s*1.433,.074,1.587,.044,steel);
      box(t*.882,1.562,s*1.466,.269,.057,.038,white);
      box(t*3.341,.704,s*1.354,.67,.153,.086,yellow);
      for(let j=0;j<5;j++)box(t*(1.37+j*.693),.978,1.319*s,.084,1.856,.097,rust);
      box(s*(L*.5-.091),1.024,t*.359,.049,1.733,.053,iron);
    }
    for(let j=0;j<6;j++)box(s*(L*.5-.057),1.128+.291*j,0,.079,.051,.726,steel);
    box(2.405,1.704,s*1.304,.514,.546,.05,white);
    box(2.405,2.044,s*1.337,.429,.107,.021,red);
    for(let j=0;j<3;j++)box(2.369,1.784+j*.071,s*1.337,.358,.028,.021,iron);
  }
 }else if(k==='flat'){
  // Three tiers of mill steel, separated by oak cribbing and held by webbing.
  for(let i=-10;i<=10;i++)box(i*.414,1,0,.401,.105,2.53,i%3?'#82634c':'#654c37');
  for(let i=0;i<3;i++){
   const y=1.104+i*.566;
   for(const x of [-3.16,-1.36,1.36,3.16])box(x,y,0,.139,.094,2.26,'#b88851');
   for(let j=-2;j<=2;j++){
    const z=j*.434,c=(j+i)%3?blue:'#3b5966',x=(i-1)*.102+j*.04;
    box(x,y+.094,z,7.98,.05,.386,c);
    box(x,y+.14,z,7.98,.383,.086,'#253b48');
    box(x,y+.52,z,7.98,.046,.386,c);
    box(x,y+.565,z+.164,7.98,.008,.017,steel);
   }
  }
  for(const x of [-3.16,-1.36,1.36,3.16]){
   box(x,2.802,0,.094,.035,2.239,yellow);
   for(const s of side){
    box(x,.872,s*1.116,.094,1.94,.043,yellow);
    box(x,1.31,s*1.152,.144,.206,.066,steel);
    box(x+.239,.81,s*1.27,.135,1.37,.121,blue);
    box(x+.239,2.142,s*1.27,.142,.088,.129,white);
   }
  }
 }else if(k==='hopper'){
  box(0,1.13,0,L-.86,1.48,2.42,'#64372b');
  box(0,2.594,0,L-.82,.071,2.45,black);
  coalBed(b,X,2.658,Z,L-.84,2.416,.32+.14*Math.sin(X*5));
  for(const s of side){
   box(0,2.687,s*1.256,L-.62,.103,.146,steel);
   box(0,1.19,s*1.233,L-.81,1.52,.066,rust);
   box(s*(L*.5-.424),2.569,0,.123,.215,2.55,iron);
   for(let j=-5;j<=5;j++)box(.79*j,1.11,s*1.309,.082,1.59,.105,'#9b5a3c');
   for(let j=-4;j<=4;j+=2){
    for(const t of side)bar([j*.79,.744,s*1.345],[(j+t)*.79,1.86,s*1.345],.079,iron);
    if(s===1)box(j*.79,.536,0,.93,.624,2.33,iron);
   }
   for(const t of side)box(s*(L*.5-.207),.975,t*.311,.063,1.81,.058,iron);
   for(let j=0;j<7;j++)box(s*(L*.5-.172),1.068+j*.261,0,.055,.043,.711,steel);
   box(-2.778,1.94,s*1.275,.47,.343,.029,white);
   for(let j=0;j<3;j++)box(-2.792,2.01+.068*j,s*1.298,.323,.032,.027,iron);
  }
 }else if(k==='tanker'){
  b.add(tank,matrixAt(X,2.29,Z,7.94,2.61,2.61),white);
  for(const s of side)b.add(tank,matrixAt(X+2.64*s,2.29,Z,.29,2.69,2.69),rust);
  box(0,3.577,0,2.68,.106,1.57,iron);
  for(let j=-6;j<=6;j++)box(j*.209,3.677,0,.115,.029,1.549,steel);
  for(const [y,d,c] of [[3.839,.791,black],[4.004,.903,steel],[4.077,.705,rust]])
   b.add(puck,matrixAt(...at(0,y,0),d,y===3.839?.347:.093,d),c);
  for(const s of side){
   for(const [x,d,c] of [[3.963,2.43,steel],[4.016,2.31,white],[4.081,.68,iron],[4.133,.519,rust]])
    b.add(tank,matrixAt(...at(s*x,2.29,0),.108,d,d),c);
   for(let j=0;j<8;j++){
    const a=j*Math.PI/4;
    b.add(tank,matrixAt(...at(s*4.19,2.29+.197*Math.cos(a),.197*Math.sin(a)),.037,.073,.073),steel);
   }
   for(const t of side){
    box(1.29*s,3.654,.724*t,.054,.693,.054,yellow);
    box(.376*s,1.011,1.396*t,.054,2.45,.057,iron);
    bar([.376*s,3.44,1.396*t],[.376*s,3.857,.741*t],.051,iron);
    box(2.641*s,.932,.933*t,.366,.562,.652,iron);
    box(.838*s,4.306,t*.724,.966,.059,.056,yellow);
    box(1.584*s,2.067,1.303*t,.686,.379,.046,black);
    for(let j=0;j<3;j++)box(1.584*s,2.158+.092*j,1.334*t,.502-j*.071,.037,.019,j===2?yellow:white);
   }
   for(let i=0;i<9;i++)box(0,1.197+.275*i,s*1.405,.788,.049,.061,steel);
   for(const y of [3.953,4.31])box(1.29*s,y,0,.051,.055,1.482,yellow);
  }
 }else if(k==='loco'){
  const enamel=X<200?'#bc7529':X<216?'#335262':'#6e3831';
  // A narrow diesel hood leaves room to walk along the running boards.
  box(0,1,0,L-.51,.82,2.69,enamel);
  box(-1.4,1.81,0,3,.76,2.7,enamel);
  box(2.41,1.81,0,4.66,.75,1.91,enamel);
  box(-3.81,1.81,0,1.88,.63,1.91,enamel);
  box(2.41,2.54,0,4.69,.068,2.04,'#5e5344');
  box(-3.81,2.42,0,1.88,.15,1.96,iron);
  for(const s of side)box(2.46,1.81,1.165*s,4.39,.047,.29,iron);
  box(-1.4,2.56,0,3,1.16,2.7,enamel);
  box(-1.4,2.75,0,3.09,.67,2.77,glass);
  box(-1.4,3.72,0,3.4,.19,2.93,steel);
  box(-1.4,3.89,0,3.33,.091,2.32,'#666b69');
  for(const s of side)box(-1.4,3.96,s*.94,3.28,.041,.083,iron);
  box(0,1.47,0,L-.46,.27,2.76,white);
  for(let j=0;j<6;j++)box(.71+.39*j,1.95,0,.15,.49,1.956,black);
  // Radiator fans, exhaust stack and the walkway that runs past the engine bay.
  for(const x of [1.16,2.54,3.92]){
   for(const [y,d,c] of [[2.595,1.13,iron],[2.661,1.017,steel],[2.674,.941,black],[2.702,.286,steel]])
    b.add(puck,matrixAt(...at(x,y,0),d,.08,d),c);
   for(let i=-2;i<=2;i++)box(x,2.72,.165*i,Math.sqrt(.97-4*(i*.165)**2),.031,.033,steel);
  }
  for(const [y,d,c] of [[2.625,.519,iron],[2.825,.37,black],[3.036,.426,steel],[3.067,.318,black]])
   b.add(puck,matrixAt(...at(-3.832,y,0),d,d===.37?.438:.056,d),c);
  for(const s of side){
   for(const x of [-2.85,-1.91,-.88,.045])box(x,2.65,s*1.393,.106,.915,.075,enamel);
   box(-1.4,3.47,s*1.381,3.08,.074,.106,black);
   box(-1.4,2.677,s*1.389,3.034,.073,.114,white);
   box(0,1,s*1.53,L-.19,.112,.476,iron);
   for(const [x,w] of [[2.5,4.61],[-3.92,1.72]]){
    box(x,1.92,s*1.714,w,.054,.049,yellow);
    box(x,1.526,s*1.714,w,.039,.046,steel);
    for(let i=0;i<=Math.ceil(w);i++)box(x+w*(i/Math.ceil(w)-.5),1.075,s*1.714,.046,.864,.045,yellow);
   }
   for(const x of [-4.078,3.93]){
    box(x,1.813,s*.962,1.091,.58,.079,black);
    for(let j=0;j<6;j++)box(x,1.844+.091*j,s*1.014,1.046,.031,.043,steel);
   }
   for(const t of side){
    box(4.783*s,1.345,t*.87,.066,.74,.366,iron);
    for(const y of [1.54,1.913])b.add(wheel,matrixAt(...at(s*4.844,y,t*.87),.234,.234,.088),y<1.7?red:white);
    box(-1.398+1.536*t,2.749,s*.18,.099,.666,.071,enamel);
   }
   for(let j=0;j<4;j++)box(-1.4,.219+.234*j,s*1.627,.716,.062,.269,steel);
   for(const x of [-1.78,-1.02])box(x,.117,s*1.713,.058,.978,.092,yellow);
  }
 }else{
  const c='#813124';
  box(0,.97,0,L-.32,1.84,2.62,c);
  box(0,2.8,0,L-.59,.057,2.31,iron);
  for(let i=-6;i<=6;i++)box(i*.69,1,0,.12,1.89,2.71,c);
  for(const s of side)box(0,2.87,1.31*s,L-.29,.09,.11,steel);
 }
}
function mainLines(map){
 return map.land.lines.filter(a=>a.kind==='rail').map(a=>a.points.map(([x,z])=>[x+.5,z+.5]));
}
// Called after applying roof fasteners so the coal, running gear, roof
// and all secondary detailing rotate as one. Never write to the fitting.
export function seatFreightStock(b,start,f,map){
 if(!['hopper','flat','wagon','loco','tanker','shunter'].includes(f.kind))return;
 const x=f.x+f.w/2,z=f.y+f.h/2;
 let pose={x,z,angle:0};
 if(f.w>f.h){
  const lines=mainLines(map);
  const distance=points=>Math.abs(railDepth(points,x)-z);
  const line=lines.reduce((a,c)=>distance(a)<distance(c)?a:c);
  const half=f.kind==='shunter'?1.78:f.w*.42-.5;
  pose=bogiePose(x,half,u=>railDepth(line,u));
 }
 poseVertices(b,start,x,z,pose,f.kind==='shunter'?.2095:.1495);
}
export function railPort(b,map){
 railNetwork(b,map);portEdge(b);
 const start=b.p.length,f={x:91,y:78,w:6,h:2,kind:'shunter'};
 b.profile=monument.shunter;
 cargo(b,f);
 seatFreightStock(b,start,f,map);
 refit(b,start,b.profile);b.profile=null;
}
// Fairleads run to real quay posts. Open-water silhouettes outside the
// raid do not inherit an imaginary line back to the harbour.
const berths={
 105:[1,[100,54],[112,54]],130:[1,[124,54],[136,54]],
 95:[1,[96,54],[94,31]],143:[1,[151,47],[151,35]],87:[-1,[83,35.5],[83,23.5]]
};
const fender=new THREE.TorusGeometry(.31,.105,6,12);
function trawler(b,x,z,accent,rot){
 const c=Math.cos(rot),s=Math.sin(rot);
 const p=(u,h,v)=>[x+u*c+v*s,h,z+v*c-u*s];
 const box=(u,h,v,W,H,D,C)=>b.box(...p(u,h,v),W,H,D,C,rot);
 if(berths[x]){
  const [side,stern,bow]=berths[x];
  for(const sign of [-1,1]){
   const [u,v]=sign===1?bow:stern,a=p(sign*4.85,1.05,side*1.52);
   box(sign*4.85,.91,side*1.5,.37,.19,.23,iron);
   // A slack eye over each post and slight sag in the wet hemp.
   let last=a;
   for(let j=1;j<=5;j++){
    const t=j/5,next=[a[0]+(u-a[0])*t,1.05-.66*t-1.04*t*(1-t),a[2]+(v-a[2])*t];
    b.limb(last,next,.071,'#c0a172');last=next;
   }
   const d=sign*2.42;
   b.add(fender,matrixAt(...p(d,.41,2.08*side),1,1,1,rot),black);
   for(const t of [-1,1])b.limb(p(d+t*.31,1.41,1.87*side),p(d+t*.21,.62,2.08*side),.047,'#ccb28b');
  }
 }
 const slices=[[-7.2,1.32],[-5.7,1.87],[3.6,1.87],[6.4,1.05],[7.77,.08]];
 for(const t of side){
  for(let i=1;i<slices.length;i++){
   const [a,A]=slices[i-1],[d,D]=slices[i];
   const u=(h,k=1)=>p(a,h,A*t*k),v=(h,k=1)=>p(d,h,D*t*k);
   plating(b,u(-.5,.83),v(-.5,.83),v(.91),u(.91),accent);
   plating(b,u(.89),v(.89),p(d,.89,0),p(a,.89,0),'#80624a');
   b.limb(u(.91),v(.91),.16,white);
   b.limb(u(1.42),v(1.42),.052,white);
   b.limb(u(.91),u(1.42),.058,white);
  }
  for(let i=-5;i<=3;i+=2)box(i,.22,t*1.88,.55,.69,.24,black);
  b.limb(p(-5.6,.93,t*1.56),p(-5.6,4.18,t*1.23),.14,steel);
  b.limb(p(-5.6,4.16,t*1.23),p(1.1,6.45,0),.036,black);
 }
 box(-5.6,4.1,0,.14,.14,2.61,steel);
 box(-7.2,-.39,0,.16,1.28,2.61,accent);
 box(1.48,.91,0,4.23,1.44,2.96,white);
 box(1.55,2.37,0,3.62,1.26,2.7,white);
 box(1.68,2.53,0,3.49,.76,2.84,glass);
 for(let j=0;j<4;j++)box(j,2.53,0,.09,.79,2.89,white);
 box(1.56,3.61,0,4.14,.18,3.2,accent);
 box(.96,3.79,0,.11,3.67,.12,white);
 for(let j=0;j<2;j++)box(.96,5+j,0,.11,.1,2.27-.81*j,white);
 box(-1,.9,.74,.52,2.62,.44,iron);
 box(-3,.9,0,2,.69,2.1,blue);
}
function harborCrane(b,x,z,transfer=false){
 const orange='#e2811d',peach='#b95a12';
 for(const s of side){
  b.box(x+s*2.5,0,z,.98,.57,2.97,iron);
  b.box(x+s*2.5,.57,z,.86,.53,2.94,peach);
  for(let i=-2;i<=2;i++)b.box(x+s*2.5,1.11,z+i*.55,.9,.035,.22,i%2?black:yellow);
 }
 for(const t of side)for(const s of side){
   const u=x+s*2.44;
   b.box(u,0,z+t*1.06,1.17,1.11,.84,iron);
   b.limb([u,1,z+t*1.06],[x+s*1.91,10,z+t*2.4],.52,orange);
   b.limb([u,1,z+t*1.06],[x-s*1.91,10,z+t*2.4],.22,orange);
   b.limb([x+s*1.91,10,z+t*2.4],[x+s*1.34,22,z],.42,orange);
 }
 b.box(x,9.9,z,6.5,1.09,7,peach);
 for(const s of side){
  const a=i=>[x+s*1.18,11+i*.39,z+7-i*1.57],d=i=>[a(i)[0],a(i)[1]+1.69,a(i)[2]];
  for(let i=0;i<20;i++){
   b.limb(a(i),a(i+1),.24,orange);
   b.limb(d(i),d(i+1),.26,orange);
   b.limb(a(i),d(i+1),.16,orange);
   b.limb(a(i),d(i),.14,orange);
   if(s===1)b.box(x,a(i)[1],a(i)[2],2.42,.16,.15,orange);
  }
  for(const j of [0,12,20])b.limb([x+s*1.34,22,z],d(j),.095,black);
  b.limb(a(14),[x+s,5,z-15],.06,black);
 }
 b.box(x,5,z-15,3.64,.56,1.87,yellow);
 b.box(x,11,z+6,5.98,3.22,3.55,white);
 b.box(x,12,z+6,6.12,1.18,3.68,glass);
 b.box(x,14.22,z+6,6.38,.26,3.86,steel);
 // Cab outriggers, wraparound glazing and the service walk on the turntable.
 const trim=transfer?blue:red;
 for(const s of side){
   b.box(x+s*2.32,10.54,z+5.3,.46,.46,4.79,iron);
   b.limb([x+s*1.89,9.4,z+2.31],[x+s*2.32,10.66,z+6.93],.28,peach);
   b.box(x+s*3.16,11.86,z,.095,.092,6.77,yellow);
   for(let i=-2;i<=2;i++)b.box(x+s*3.16,10.96,z+i*1.66,.085,.92,.089,yellow);
   for(let i=-2;i<=2;i++)b.box(x+i*1.47,11.95,z+6+s*1.84,.134,1.31,.14,iron);
   for(let i=-1;i<=1;i++)b.box(x+s*3.056,11.95,z+6+i*1.76,.128,1.31,.147,iron);
   b.box(x+s*1.42,14.48,z+6,1.916,.52,1.65,iron);
   for(let i=-2;i<=2;i++)b.box(x+s*1.42,14.998,z+6+i*.295,1.658,.075,.13,steel);
   // Pulley block and the four corners of the suspended spreader.
   b.add(tank,matrixAt(x+s*1.21,16.46,z-14.98,.438,.736,.736),iron);
   b.add(tank,matrixAt(x+s*1.46,16.46,z-14.98,.102,.426,.426),yellow);
   b.limb([x+s*1.27,16.213,z-15.194],[x+s,5.48,z-15.61],.056,black);
   for(const t of side)b.box(x+1.498*t,4.78,z-15+s*.72,.4,.49,.346,iron);
   for(let i=-2;i<=2;i++)b.box(x+i*.58,5.032,z-15+s*.934,.255,.461,.049,black);
 }
 b.box(x,11.67,z+6,6.079,.224,3.641,trim);
 b.box(x,16.132,z-14.98,2.661,.36,.67,peach);
 b.box(x,21.863,z,3.17,.275,.61,peach);
 b.box(x,22.123,z,.242,.417,.242,red);
 // Ground-side emergency isolator and traction motor covers.
 for(const s of side){
   b.box(x+s*2.502,1.122,z,.763,.84,1.301,peach);
   b.box(x+s*2.89,1.21,z,.053,.654,1.057,iron);
   for(let i=0;i<4;i++)b.box(x+s*2.929,1.278+i*.144,z,.049,.058,.891,steel);
   b.box(x+s*2.48,1.274,z+.661,.444,.464,.126,yellow);
   b.add(wheel,matrixAt(x+s*2.48,1.498,z+.756,.248,.248,.125),red);
 }
}
// Intersect the two offset lines at each bend. Independent offsets leave
// one rail open on the outside of a turn, even at normal camera distance.
export function railOffsets(points){
 const spans=points.slice(1).map(([x,z],i)=>{
  const a=x-points[i][0],b=z-points[i][1],len=Math.hypot(a,b)||1;
  return [-b/len,a/len];
 });
 return points.map(([x,z],i)=>{
  const a=spans[i-1]||spans[i],c=spans[i]||a;
  const m=.82/Math.max(.7,1+a[0]*c[0]+a[1]*c[1]);
  return side.map(s=>[x+s*m*(a[0]+c[0]),.145,z+s*m*(a[1]+c[1])]);
 });
}
// Tangent at both ends. The first metre shares the stock rail and the
// final segment is already straight before it reaches the shed threshold.
export function shedTurnout(x,line){
 const start=x-17.5,z=railDepth(line,start),slope=railDepth(line,start+1)-z;
 const pts=[[start,z]];
 for(let i=0;i<=14;i++){
  const t=i/14,u=1-t;
  pts.push([x-u*u*(u*16.5+3*t*7),
    u*u*(u*(z+slope)+3*t*(z+10.5*slope))+t*t*(3*u*94+t*100)]);
 }
 return [...pts,[x,102],[x,130],[x,143],[x+(x-214)/3,154],[x+(x-214)/2,176]];
}
function railNetwork(b,map){
 function track(points,branch=false){
  const edges=railOffsets(points);
  let next=.41;
  for(let j=1;j<points.length;j++){
   const [x,z]=points[j-1],[X,Z]=points[j];
   const l=Math.hypot(X-x,Z-z),u=(X-x)/l,v=(Z-z)/l;
   const p=(d,h,o)=>[x+u*d-v*o,h,z+v*d+u*o];
   // The first metre of a turnout is already present on the through line.
   if(!branch||j>1)for(let t=0;t<2;t++)b.limb(edges[j-1][t],edges[j][t],.129,'#918678');
   for(;next<l;next+=1.14){
    if(branch&&(j<=4||(z>=102&&Z<=130)))continue;
    const extent=branch&&j<=7?1.92:1.46;
    b.limb(p(next,.045,-extent),p(next,.045,extent),.21,next%3<1?'#503423':'#392f29',.12);
   }
   next-=l;
  }
 }
 const lines=mainLines(map);
 for(const V of lines)track([[-61,V[0][1]-9],...V,[318,V.at(-1)[1]+10]]);
 const main=lines.at(-1);
 for(const x of shed.bays){
  const points=shedTurnout(x,main);
  track(points,true);
  // Guard and switch blades. Long shared bearers span the opening until
  // the two sets of ordinary ties clear one another.
  const toe=points[0][0],at=(u,d,h=.145)=>[toe+u,h,railDepth(main,toe+u)+d];
  for(const offset of [1.1,2.24,3.38,4.52,5.66,6.8]){
   b.limb(at(offset,-1.5,.052),at(offset,1.6+offset*offset*.037,.052),.19,'#514131',.11);
  }
  b.limb(at(4.6,-.57),at(9.7,-.57),.087,steel);
  b.limb(at(.95,.79),at(4.8,1.27),.077,steel);
  b.limb(at(2,-2.25,.118),at(2,1.36,.118),.074,iron);
  b.box(...at(2,-2.1,.03),.83,.22,.48,iron);
  b.box(...at(2,-2.1,.25),.61,.036,.36,yellow);
 }
 // Pedestrian crossing. The matching stair cells are in the two abutments.
 for(const s of side){
  const x=143.5+1.5*s;
  for(const z of [71.5,96.5]){
   b.box(143.5+2*s,0,z,.49,4.46,.54,iron);
   b.limb([143.5+2*s,.71,z],[x,4.45,z+2.4],.24,steel);
   b.limb([143.5+2*s,.71,z],[x,4.45,z-2.4],.24,steel);
   b.box(143.5,4.08,z,4.54,.34,.49,steel);
  }
  b.box(x,4.08,84.5,.16,.42,30,iron);
  for(let i=0;i<24;i++){
   b.limb([x,4.43,69.5+i*1.25],[x,5.62,70.75+i*1.25],.11,steel);
   b.box(x,4.4,69.5+i*1.25,.13,1.31,.14,steel);
  }
  b.box(x,5.62,84.5,.14,.14,30,white);
  for(const a of side){
   const at=(n,h)=>[x,h,84.5+a*(15+n)];
   b.limb(at(0,4.39),at(7.2,.09),.26,iron);
   b.limb(at(0,5.61),at(7.2,1.22),.125,steel);
   for(let i=0;i<8;i++)b.limb(at(i,4.35-.6*i),at(i,5.57-.6*i),.086,steel);
  }
 }
}
// The aerial view draws the actual open-air landing lengths. In play,
// deckGeometry and stairFlight already supply these treads and landings.
export function bridgeTop(b){
 b.box(143.5,4.31,84.5,2.99,.18,27,steel);
 for(const t of side){
  b.box(143.5,2.08,84.5+t*17.5,2.99,.16,2,steel);
  for(let i=0;i<12;i++){
   b.box(143.5,2.25+i*.1875,84.5+t*(16.375-i*.25),2.99,.185,.247,steel);
   for(const u of side)b.box(143.5+u*.99,i*.1875,84.5+t*(21.375-i*.25),.98,.185,.247,steel);
  }
 }
}
function portEdge(b){
 moorings(b);
 for(const [x,z,w,d] of [[40,11,86,.47],[83,32.5,.5,43],[120,54,73,.47],[159,33,.47,41],[171,11,25,.47],[246,11,52,.47],[123.5,31,61,.49],[151,42,.4,23],[116,42,.4,23]]){
  b.box(x,-1.45,z,w,1.48,d,'#817362');
  const flip=w<d,n=Math.floor(Math.max(w,d)/4);
  for(let i=0;i<n;i++){
   const u=x+(!flip?i*4-w*.5+.5:0),v=z+(flip?i*4-d*.5+.5:0);
   b.box(u,-.52,v,.52,.92,.57,i%2?black:yellow);
   b.box(u,.4,v,.68,.13,.69,iron);
  }
 }
 for(const [x,z,c,r] of [[105,49,red,.17],[95,40,blue,1.54],[130,48,blue,.12],[143,40,red,1.56],[87,30,blue,1.57],[129,-3,'#82452d',.47],[48,-23,blue,-.1],[247,-21,red,.34],[-28,-14,red,0]])trawler(b,x,z,c,r);
 {const start=b.p.length;b.profile=monument.gantry;harborCrane(b,31,13.5,true);refit(b,start,b.profile);b.profile=null;}
 // Distant working waterfront and sea marks, outside the raid perimeter.
 for(let j=0;j<13;j++){
   const x=j*26-27;
   b.box(x,-.31,-46+7*Math.sin(j),1,.75,1,j%2?red:blue);
   b.box(x,.44,-46+7*Math.sin(j),.18,1.62,.18,white);
 }
 for(const s of side){
  for(let j=0;j<6;j++){
   const x=128+s*(149+15*(j%2)),z=22+j*7;
   b.box(x,-.5,z,13,4+j%3,6.13,j%2?rust:blue);b.box(x,3.5+j%3,z,13.2,.17,6.28,iron);
   for(let i=0;i<5;i++)b.box(x-5+2.5*i,1.34,z,1,1.26,6.2,glass);
  }
  harborCrane(b,128+s*164,14);
 }
}
