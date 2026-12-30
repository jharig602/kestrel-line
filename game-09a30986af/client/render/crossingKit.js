import {bogiePose,poseVertices} from './stockAlignment.js';
import {freightBody} from './freightBody.js';
import {coachwork} from './coachwork.js';
import {THREE,Builder,matrixAt} from './surface.js';
import {stops,getRail} from '../../shared/world/maps/cordon.js';
const signs=[-1,1],steel='#758087',charcoal='#20262a',red='#ac2e21',white='#e3e4da',blue='#285164',yellow='#ebac26';
const ice=new THREE.Color().setRGB(1.91,2.11,2.16),green=new THREE.Color().setRGB(.035,4.1,1.2),stop=new THREE.Color().setRGB(6,.13,.02);
const casing=new THREE.TorusGeometry(.319,.104,6,16).rotateX(Math.PI/2);
const roofPanel=new THREE.BoxGeometry();
const cylinder=new THREE.CylinderGeometry(.5,.5,1,16),tyre=new THREE.CylinderGeometry(.5,.5,1,10).rotateX(1.571);
const enamel=[white,'#42617a','#ded3af','#8e2724','#1d2e35','#527575','#876647','#c4c5c1','#315b97','#813626'];
export function commercialPaint(f){
 const i=(f.x*21+f.y*3)%10;
 if(f.kind==='semi'){
   const j=Math.floor(f.x/2)%4;
   return {livery:['#a02a19','#25607b','#c96614','#276050'][j],color:['red','blue','orange','green'][j]};
 }
 return {livery:enamel[i],color:['white','blue','beige','red','black','green','brown','silver','blue','red'][i]};
}
export function railcarPose(f){
 const x=f.x+f.w/2,half=(Math.max(f.w,f.h)*.5-.09)*.655;
 const pose=bogiePose(x,half,getRail);
 if(f.rev)pose.angle+=Math.PI;
 return pose;
}
export function vehicle(b,f){
 const {kind,x,y,w,h,rev}=f,X=x+w/2,Z=y+h/2,train=kind==='railcar',odd=kind==='semi',heavy=odd||kind==='van';
 if(heavy)return freightBody(b,f,commercialPaint(f).livery);
 if(!train&&['sedan','pickup','wreck','saloon','tow'].includes(kind))return coachwork(b,f);
 const paint=enamel[(x*21+y*3)%10],night='#12232c',begin=b.p.length;
 if(kind==='oil'){
  b.box(X,0,Z,w-.04,.39,h-.04,'#6e706b');
  for(const [r,H,Y,c] of [[3.75,4.54,2.62,'#c9c5ac'],[3.78,.54,3.41,red],[3.86,.11,4.9,steel],[.81,.26,5.06,charcoal]])b.add(cylinder,matrixAt(X,Y,Z,r,H,r),c);
  // Rolled tank seams, a bolted inspection cover and a breather.
  const ring=(x,z,y,d,t,c)=>b.add(cylinder,matrixAt(X+x,y,Z+z,d,t,d),c);
  for(const y of [.495,1.78,3.119,3.71,4.772])ring(0,0,y,3.822,.071,'#8c897c');
  ring(0,0,5.184,1.04,.082,steel);
  ring(0,0,5.238,.713,.041,'#afa88d');
  for(let j=0;j<8;j++){
    const a=j*Math.PI/4;
    ring(.436*Math.cos(a),.436*Math.sin(a),5.238,.073,.055,charcoal);
  }
  ring(-1.08,-.39,5.03,.48,.17,charcoal);
  ring(-1.08,-.39,5.222,.257,.29,steel);
  ring(-1.08,-.39,5.39,.428,.097,red);
  for(let i=0;i<14;i++)b.box(X,.558+.326*i,Z+1.954,.54,.05,.056,steel);
  for(const t of signs){
    b.box(X+t*.244,.39,Z+1.954,.058,4.795,.064,charcoal);
    for(const y of [.532,1.78,3.118,4.77])b.box(X+t*.244,y,Z+1.875,.084,.085,.213,steel);
    b.limb([X+t*.244,5.16,Z+1.954],[X+t*.244,5.16,Z+1.56],.063,yellow);
    b.box(X+t*.244,4.933,Z+1.56,.062,.252,.062,yellow);
  }
  // A sight gauge on the front facet beside the ladder.
  const gauge=(r,y,d,t,c)=>ring(r*Math.sin(3*Math.PI/16),r*Math.cos(3*Math.PI/16),y,d,t,c);
  gauge(1.87,2.472,.157,2.542,charcoal);
  gauge(1.934,2.476,.092,2.367,white);
  gauge(1.965,1.952,.072,1.329,yellow);
  for(const y of [1.26,3.697])gauge(1.887,y,.205,.125,steel);
  return;
 }
 if(kind==='pump'){
   b.box(X,0,Z,.911,2.1,1.564,white);
   b.box(X,1.21,Z,.947,.57,1.593,night);
   b.box(X,0,Z,.946,.61,1.577,red);
   b.box(X,0,Z,.989,.116,1.745,charcoal);
   b.box(X,2.041,Z,.981,.062,1.707,red);
   for(const s of signs){
     const face=(y,z,h,d,c,x=.476)=>b.box(X+s*x,y,Z+z*s,.022,h,d,c);
     face(1.292,-.249,.393,.868,steel);
     face(1.337,-.249,.293,.789,'#122822',.483);
     for(let j=-2;j<=2;j++){
       face(1.491,-.246+j*.136,.092,.063,'#aadfbe',.488);
       face(1.39,-.246+j*.136,.039,.068,white,.488);
     }
     face(1.296,.478,.396,.352,charcoal);
     for(let i=0;i<3;i++)for(let j=-1;j<2;j++)
       face(1.34+i*.11,.478+j*.089,.061,.056,i===0&&j===1?yellow:steel,.488);
     face(.69,0,.392,1.287,steel,.454);
     for(let j=-1;j<=1;j++){
       face(.735,j*.412,.292,.323,[blue,red,yellow][j+1],.469);
       face(.834,j*.412,.074,.196,white,.483);
     }
     for(let i=0;i<3;i++)face(.241+i*.069,0,.034,.968,charcoal);
     // Suspended delivery hose with metal ferrules and a holstered nozzle.
     const loop=[[-.31,1.81],[-.355,1.59],[-.343,.589],[-.253,.32],[-.068,.211],[.148,.251],[.323,.454],[.328,1.033],[.202,1.169]];
     const path=loop.map(([x,y])=>[X+s*x,y,Z+s*.898]);
     for(let i=1;i<path.length;i++)b.limb(path[i-1],path[i],.072,charcoal);
     b.box(X-s*.31,1.76,Z+s*.837,.119,.124,.213,steel);
     b.box(X+s*.113,1.147,Z+s*.816,.232,.418,.123,charcoal);
     b.limb(path.at(-1),[X+s*.073,1.452,Z+s*.921],.117,s===1?red:yellow);
     b.limb([X+s*.073,1.452,Z+s*.921],[X-s*.051,1.621,Z+s*.786],.073,steel);
   }
   return;
 }
 if(kind==='tower'){
   b.box(X,0,Z,w-.04,.46,h-.04,'#7b7a6f');
   b.box(X,.46,Z,2.65,1.46,2.65,'#636e64');
   b.box(X,1.92,Z,2.73,.09,2.73,steel);
   const point=(i,t,q)=>[X+t*(1.62-i*.121),i*1.72,Z+q*(1.62-i*.121)];
   for(let i=0;i<12;i++)for(const t of signs)for(const q of signs){
    const col=i%4<2?red:white;
    b.limb(point(i,t,q),point(i+1,t,q),.178,col);
    b.limb(point(i,t,q),point(i+1,t,-q),.078,col);b.limb(point(i,t,q),point(i+1,-t,q),.078,col);
    if(i===9){
      b.box(X+t*.87,15.42,Z+q*.92,.3,2,.37,white);
      for(const j of [9.12,9.92])b.limb(point(j,t,q),[X+t*.87,j*1.72,Z+q*.92],.107,steel);
      b.limb([X+t*.87,15.42,Z+q*.92],point(8,t,q),.056,charcoal);
    }
   }
   // Equipment shelter, paired vent banks and access ladder inside the taper.
   b.box(X,.476,Z+1.33,.91,1.339,.082,charcoal);
   b.box(X,.494,Z+1.376,.784,1.264,.054,steel);
   b.box(X,1.318,Z+1.414,.402,.221,.031,yellow);
   b.box(X+.26,.968,Z+1.43,.07,.234,.065,charcoal);
   for(const t of signs){
     b.box(X+t*1.328,.729,Z,.073,.847,1.519,charcoal);
     for(let i=0;i<5;i++)b.box(X+t*1.377,.817+i*.156,Z,.079,.057,1.336,steel);
     b.box(X+t*.267,2,Z,.077,13.628,.078,charcoal);
     b.box(X,15.463,Z+t*.616,1.284,.105,.107,steel);
   }
   for(let i=0;i<41;i++)b.box(X,2.151+.327*i,Z,.531,.058,.063,steel);
   b.box(X,15.412,Z,1.274,.105,1.274,steel);
   b.box(X,20.514,Z,.53,.204,.53,steel);
   b.box(X,20.6,Z,.14,3.29,.14,red);b.box(X,23.9,Z,.24,.23,.24,stop);return;
 }
 const box=(...args)=>{
   const start=b.uv.length;
   b.box(...args);
   if(args[6]===night||args[6]===paint)b.finish(start,args[6]===night?43:42);
 };
 const scale=Math.max(w,h),L=scale*.5-.09,W=Math.min(w,h)*.44;
 box(0,train?.51:.27,0,L*1.95,train?.16:.4,W*1.9,charcoal);
 if(train){
   const col=[red,'#744031','#49655a','#804034'][(x+y)%4];
   box(0,.66,0,L*2,2.26,2.43,col);
   box(0,2.93,0,L*2+.04,.17,2.5,'#605a55');
   for(let j=-6;j<=6;j++)box(j*.59,.75,0,.09,2.23,2.54,steel);
   // Sliding doors, latch bars, roof seams and end ladders.
   for(let j=-6;j<=6;j++)box(j*.59,3.099,0,.061,.051,2.464,'#8d8479');
   for(const s of signs){
     box(0,.81,s*1.31,2.36,1.95,.12,charcoal);
     box(0,.904,s*1.377,2.199,1.76,.04,col);
     for(let j=-3;j<=3;j++)box(0,1.776+j*.23,s*1.415,2.087,.061,.046,'#423e39');
     for(const t of signs){
       box(.886*t,.826,s*1.444,.065,1.89,.051,steel);
       box(.856*t,1.44,s*1.472,.262,.061,.033,white);
       box(2.771*t,.721,s*1.283,.526,.117,.041,yellow);
     }
     for(let j=0;j<2;j++)box(s*(L+.027),.569,.527+j*.539,.049,2.462,.048,charcoal);
     for(let j=0;j<8;j++)box(s*(L+.05),.668+j*.303,.796,.059,.045,.61,steel);
     box(2.084,1.596,s*1.232,.6,.549,.037,white);
     box(2.084,1.921,s*1.257,.496,.128,.023,red);
   }
   // Two rigid bogies under the solebar, each with two through axles.
   // The tread straddles the .85 m gauge line and the lip is inboard.
   for(const a of signs){
    const centre=a*L*.655;
    for(const s of signs)box(centre,.302,s*1.09,1.61,.156,.126,steel);
    for(const axle of signs){
     const u=centre+.46*axle;
     b.add(tyre,matrixAt(u,.337,0,.131,.131,2.23),charcoal);
     for(const s of signs){
      b.add(tyre,matrixAt(u,.337,s*.732,.673,.673,.062),steel);
      b.add(tyre,matrixAt(u,.337,s*.866,.611,.611,.206),'#433b32');
      b.add(tyre,matrixAt(u,.337,s*.978,.45,.45,.067),steel);
      b.add(tyre,matrixAt(u,.337,s*1.122,.234,.234,.116),charcoal);
     }
    }
   }
   poseVertices(b,begin,0,0,railcarPose(f));
   return;
 }
 for(const s of signs){
  for(const q of signs)box(s*L,.55,q*W*.71,.081,.2,.32,s>0?ice:red);
  for(const d of [L*.655,-L*.655]){
   const r=.57;
   b.add(tyre,matrixAt(d,r*.5,s*(W-.101),r,r,.27),'#161619');
   b.add(tyre,matrixAt(d,r*.5,s*(W+.043),r*.56,r*.56,.05),steel);
   b.add(tyre,matrixAt(d,r*.5,s*(W+.073),r*.32,r*.32,.022),charcoal);
  }
 }
 const a=(h>w?Math.PI/2:0)+(rev?Math.PI:0),c=Math.cos(a),s=Math.sin(a);
 for(let i=begin;i<b.p.length;i+=3){
  const u=b.p[i],v=b.p[i+2],a=b.n[i],n=b.n[i+2];
  b.p[i]=X+c*u+s*v;b.p[i+2]=Z-s*u+c*v;b.n[i]=a*c+n*s;b.n[i+2]=n*c-a*s;
 }
}
export function port(b){
 for(const bank of stops)for(const [x,z] of bank){
   const X=x+.5,Z=z+.5;
   b.box(X,.015,Z,5.4,.23,1.34,'#aba89b');
   // Insulated ticket cabin with individual glazing, sill and a recessed service hatch.
   const panel=(u,y,v,w,h,d,col,k)=>{
     const at=b.uv.length;b.box(X+u,y,Z+v,w,h,d,col,0,.25);b.finish(at,k);
   };
   const enamel='#be4023',strut='#27414b',ivory='#ffe9bb';
   panel(0,.24,0,3,1.89,1.15,ivory,42);
   panel(0,1.03,0,3.07,.99,1.21,'#11364c',43);
   for(const s of signs){
     panel(0,.26,s*.584,2.99,.62,.045,enamel,42);
     for(let i=-6;i<=6;i++)panel(i*.223,.32,s*.61,.032,.49,.042,'#752114',42);
     for(const t of [-1.46,-.52,.48,1.46])panel(t,1.04,s*.621,.074,1.06,.081,ivory,42);
     panel(0,1.96,s*.62,3.16,.14,.098,strut,42);
     panel(-.015,1.124,s*.626,.91,.23,.038,'#30616d',43);
     panel(-.015,1.06,s*.676,1.03,.058,.24,steel,5);
     panel(s*1.506,.46,0,.062,.52,.83,blue,33);
     panel(0,.04,s*.676,5.32,.164,.035,yellow,29);
     panel(1.22*s,.23,0,.155,4.15,.26,strut,42);
     panel(2.29*s,.23,0,.26,1.18,.23,yellow,42);
     panel(2.29*s,.77,0,.27,.21,.24,charcoal,44);
     // Intercom, document tray and a hooded camera at the service window.
     panel(-.751,1.203,s*.654,.257,.382,.079,charcoal,7);
     for(let j=0;j<3;j++)panel(-.751,1.407+j*.048,s*.697,.172,.019,.018,steel,5);
     panel(-.751,1.266,s*.697,.077,.068,.018,ivory,42);
     panel(0,1.121,s*.68,.589,.014,.193,strut,42);
     panel(.899,1.851,s*.745,.256,.16,.323,ivory,42);
     panel(.899,1.876,s*.911,.19,.11,.019,'#101f2a',43);
     panel(.899,2.006,s*.771,.293,.027,.412,strut,42);
     // Standing seams run up both sides of a folded zinc roof.
     const angle=s*.48;
     const slope=(u,y,l,h,c,k)=>{
       const start=b.uv.length;
       b.add(roofPanel,new THREE.Matrix4().makeRotationX(angle).scale(new THREE.Vector3(l,h,.99)).setPosition(X+u,y,Z+s*.42),c);
       b.finish(start,k);
     };
     slope(0,2.392,3.52,.138,'#215856',42);
     for(let j=-5;j<=5;j++)slope(j*.31,2.478,.041,.053,'#57908a',42);
     panel(0,2.087,s*.87,3.62,.183,.092,enamel,42);
     panel(0,2.238,s*.89,3.64,.049,.103,ivory,42);
     panel(0,2.061,s*.812,2.61,.051,.113,'#ffe086',45);
   }
   panel(0,2.67,0,3.61,.086,.17,'#598f81',42);
   // Raised boom rests over its pivot on the crash island.
   panel(1.97,.26,.32,.43,.81,.48,enamel,42);
   for(let i=0;i<9;i++){
     const at=b.uv.length;
     b.add(roofPanel,new THREE.Matrix4().makeRotationZ(-.258).scale(new THREE.Vector3(.153,.338,.124)).setPosition(X+1.98+.083*i,1.12+.32*i,Z+.34),i%2?ivory:'#df2712');
     b.finish(at,42);
   }
   panel(1.96,.887,.6,.249,.174,.092,charcoal,44);
   panel(-1.23,2.57,.31,.32,.19,.31,charcoal,7);
   b.add(cylinder,matrixAt(X-1.23,2.875,Z+.31,.22,.24,.22),new THREE.Color().setRGB(3,.72,.02));
   for(const s of signs){
     panel(1.36*s,1.04,.68,.23,.74,.19,charcoal,7);
     for(let j=0;j<3;j++){
       const lit=s>0?j===2:j===0;
       panel(1.36*s,1.1+.225*j,.79,.13,.141,.064,lit?(s>0?stop:green):charcoal,0);
     }
   }
 }
 for(const s of signs)for(const t of signs)b.box(33.5+s*5,0,99+t*3,.34,4.19,.37,steel);
 for(const z of [51,85.6])for(const x of [133,160,192,220]){
   b.add(cylinder,matrixAt(x,3,z,.118,6,.118),steel);
   b.limb([x,5.5,z],[x,6.03,z+(z<60?1:-1)*1.63],.103,steel);
   b.box(x,5.94,z+(z<60?1:-1)*1.63,.51,.16,.91,ice);
 }
}

// A toll bank lifts as one roof. Its booths and supports stay in the street mesh.
export function crossingCanopies(){
 const roofs=stops.map((bank,i)=>{
   const b=new Builder(),panels=[];
   for(const [j,[x,z]] of bank.slice(0,-1).entries()){
    const X=x+.5,Z=z+.5;
    const a=i<2?-.32:0,L=i<2?6.56:7.86,u=X+(i<2?1.5:0),v=Z+4;
    const width=i<2?14.4:9.82;
    const cos=Math.cos(a),sin=Math.sin(a);
    // Inverse of the panel rotation. Bridge the narrow seams between lanes.
    panels.push((px,pz)=>{
      const dx=px-u,dz=pz-v;
      return Math.abs(dx*cos-dz*sin)<=width/2 && Math.abs(dx*sin+dz*cos)<=L/2+.15;
    });
    const part=(p,h,q,W,H,D,col)=>b.box(u+p*cos+q*sin,h,v+q*cos-p*sin,W,H,D,col,a);
    // Separate canted, ribbed steel canopies with daylight between the leaves.
    part(0,4.31,0,width,.32,L,'#546576');
    for(let k=0;k<20;k++){
     const p=(k-9.5)*width/20,y=4.64+.38*(1-Math.abs(p)*2/width);
     part(p,y-.19,0,width/20+.01,.21,L,k%7?'#758997':'#84969f');
     // Anchor rails and snow stops stay on the panel when the bank lifts.
     for(const t of signs)part(p,y+.018,t*(L/2-.23),.087,.038,.087,'#3c4d53');
     part(p,y+.015,0,.041,.053,L,'#677885');
    }
    for(const s of signs){
     part(s*(width/2-.09),4.16,0,.19,.49,L,blue);
     part(0,4.21,s*(L/2-.07),width,.49,.17,steel);
     part(0,4.03,s*(L/2-.07),width,.173,.12,yellow);
     part(0,4.01,s*(L/2-.38),6.1,.22,.18,steel);
     for(const t of signs){
       const dx=t*Math.min(4.96,width*.38);
       part(dx,4.89,s*1.35,.67,.076,1.97,charcoal);
       part(dx,4.96,s*1.35,.59,.032,1.86,'#324c5b');
       for(let q=-3;q<=3;q++)part(dx,4.994,s*1.35+.23*q,.56,.023,.044,steel);
     }
     part(0,4.19,s*1.9,3.5,.1,.18,ice);
     part(s*(width/2-.04),3.48,0,.29,.63,1.27,charcoal);
     part(s*(width/2+.12),3.67,0,.08,.29,.7,(j+i)%3?green:stop);
    }
   }
   return {b,covers:(x,z)=>panels.some(panel=>panel(x,z))};
 });
 const b=new Builder();
 b.box(33.5,4.15,99,16,.42,10.9,red);
 b.box(33.5,4.57,99,15.72,.11,10.66,white);
 for(let i=0;i<19;i++)b.box(33.5,4.66,94.32+i*.52,15.47,.07,.045,steel);
 roofs.push({b,covers:(x,z)=>Math.abs(x-33.5)<=8&&Math.abs(z-99)<=5.45,
   signs:[['FUEL     /     24 H',33.5,4.03,104.5,6.2,.6,'#b13120']]});
 return roofs;
}

// The last fixed board, North Line, now travels with the warehouse.
export const fixedCrossingSigns=[];
// The overhead dock board must clear the player with the crane, including its
// backing plate. Keep the lettering on street-level shop boards independent.
export function dockSignage(b,mesh,skin,dispose,[dock,...shops]){
 const plate=new Builder();
 signage(plate,mesh,o=>skin(o,{roof:6}),dispose,[dock],true);
 mesh(plate,skin({},{grime:true,roof:6}));
 if(shops.length)signage(b,mesh,skin,dispose,shops,false);
}
export function signage(b,mesh,skin,dispose,portNames,firstHeading=portNames?.length>1){
 const names=portNames||fixedCrossingSigns;
 if(!names.length)return;
 const c=document.createElement('canvas');c.width=1024;c.height=names.length===1?160:1024;
 const ctx=c.getContext('2d'),front=new Builder();
 for(const [i,[text,x,h,z,w,H,col]] of names.entries()){
   const y=i*160;ctx.fillStyle=col;ctx.fillRect(0,y,1024,160);
   ctx.strokeStyle='#f4d9a6';ctx.lineWidth=4;ctx.strokeRect(8,y+7,1008,146);
   ctx.fillStyle='#fff0c7';ctx.textAlign='center';const headline=firstHeading&&i===0;ctx.font='bold '+(headline?119:90)+'px '+(headline?'serif':'sans-serif');
   ctx.fillText(text,512,y+115,965);
   b.box(x,h,z-.13,w,H,.24,col);
   front.quad([x-w/2,h,z],[x+w/2,h,z],[x+w/2,h+H,z],[x-w/2,h+H,z],[0,0,1],[[0,1-(y+159)/c.height],[1,1-(y+159)/c.height],[1,1-(y+1)/c.height],[0,1-(y+1)/c.height]],[1,1,1]);
 }
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;dispose.push(tex);
 mesh(front,skin({map:tex,emissiveMap:tex,emissive:0xffffff,emissiveIntensity:.37}),{cast:false});
}

// Two timber footbridges and a double-leaf vehicle crossing.
export function riverBridge(b,[west,east,y,r]){
 const z=y+.5,L=east-west,c=(west+east)/2,foot=r<3,width=2*r+1;
 const girder=foot?'#743c26':'#345a59';
 b.box(c,-.26,z,L,.26,width,foot?'#5b4634':'#4f5557');
 if(foot)for(let i=0;i<L*4;i++)b.box(west+.125+i*.25,0,z,.236,.044,width,i%3?'#a67e56':'#846140');
 else for(const t of signs){
  b.box(c,0,z+t*3.83,L,.15,.95,'#acab98');
  b.box(c,.012,z+t*3.15,L,.02,.1,white);
  for(let i=-1;i<=1;i++)b.box(c+i*4,.013,z,2.14,.022,.115,white);
 }
 for(const s of signs){
   const v=z+(r+.28)*s;
   for(const t of signs){
     const x=c+t*(L/2-.69),H=foot?2.77:5.19;
     b.box(x,-.67,v,1.54,1.06,1.1,'#796e5c');
     b.box(x,.39,v,.35,H,.38,girder);
     b.box(x,.4+H,v,.41,.17,.42,yellow);
     b.limb([x,.2,v],[x+t*1.1,H-.26,v],.22,girder);
     b.limb([x,H,v],[x+t*1.1,H-.26,v],.18,girder);
     b.box(x+t*1.17,H-1.29,v,.64,.99,.65,charcoal);
     for(let k=0;k<2;k++)b.limb([x,H,v+s*k*.084],[c+t*(1+k*.23),.45,v+s*k*.084],.057,charcoal);
     b.add(tyre,matrixAt(x,.37,v,.72,.72,.69),yellow);
     b.box(x,H+.58,v,.17,.21,.23,t===s?green:stop);
     for(let i=0;i<6;i++){
       const a=c+t*i*L/12,u=c+t*(i+1)*L/12;
       b.limb([a,-.21,v],[u,-.21,v],.31,girder);
       b.limb([a,.03,v],[a,1.04,v],.109,girder);
       for(const h of [.49,.99])b.limb([a,h,v],[u,h,v],.076,foot?'#aa7654':steel);
       if(!foot)b.limb([a,.08,v],[u,.97,v],.069,girder);
     }
     if(s>0&&!foot){
       b.box(x,H-.49,z,.51,.45,width,girder);
       for(let m=-4;m<=4;m++)b.box(x,H-.54,z+m,.55,.12,.4,yellow);
     }
   }
 }
 b.box(c,.056,z,.079,.017,width,charcoal);
}
export function streetFurniture(b,f){
 const {x,y,w,h,kind}=f,X=x+w*.5,Z=y+h*.5;
 if(x>52&&x<78&&y>=41&&y<52){
  b.box(X,0,Z,w-.04,.53,h-.04,'#896143');
  b.box(X,.49,Z,w,.13,h,white);
  for(let k=-2;k<=2;k++){
    b.add(new THREE.IcosahedronGeometry(.34,1),matrixAt(X+k*(w-.56)*.22,.73,Z,.94,.94,.85),'#416224');
    for(let j=0;j<5;j++)b.box(X+k*(w-.6)*.21+.13*Math.sin(j),.94+.08*Math.cos(j),Z+.19*Math.cos(j),.102,.128,.11,j%2?'#fff1be':'#c42b22');
  }
  return;
 }
 if(['saloon','tow','pickup','wreck'].includes(kind)){
   vehicle(b,f);
   return;
 }
 const long=w>h,s=long?1:0;
 const piece=(u,H,v,l,d,t,c)=>b.box(X+s*u+(1-s)*v,H,Z+s*v+(1-s)*u,long?l:t,d,long?t:l,c);
 if(kind==='concrete'){
  for(const [d,a,t] of [[0,.26,.89],[.26,.21,.6],[.47,.51,.32]])piece(0,d,0,2.97,a,t,'#ada997');
  for(let j=-1;j<=1;j++)piece(.88*j,.65,0,.34,.19,.34,red);
  for(const s of signs){
    piece(s*1.147,.025,0,.342,.125,.906,'#4a4b46');
    piece(1.387*s,.574,0,.094,.318,.333,'#725f47');
    piece(.717*s,.977,0,.132,.043,.182,steel);
    piece(.717*s,1.019,0,.073,.018,.102,charcoal);
    for(const t of signs)piece(1.175*s,.685,.168*t,.134,.089,.025,yellow);
  }
  piece(0,.641,0,2.69,.204,.327,'#e7dfc5');
 }else if(kind==='refuse'){
  piece(0,.13,0,1.85,.89,.87,'#3a6555');
  for(const t of signs){
   piece(.45*t,1.02,0,.91,.09,.92,charcoal);piece(.53*t,.21,0,.061,.75,.91,steel);
   piece(.43*t,1.11,.37,.37,.07,.08,steel);
   for(let j=-1;j<=1;j++)piece(.45*t+.216*j,1.104,-.043,.062,.043,.557,'#3e484c');
   piece(.45*t,1.03,-.45,.54,.123,.081,steel);
   for(const q of signs){
     piece(.741*t,.002,.305*q,.18,.144,.11,charcoal);
     piece(.808*t,.255,.441*q,.066,.73,.032,'#548474');
     piece(.719*t,.824,.448*q,.174,.089,.023,white);
   }
  }
  piece(0,.61,0,.53,.23,.89,'#ccba7f');
 }else for(const t of signs)for(let j=0;j<3+(t===1);j++){
    const a=X+s*.46*t,d=Z+(1-s)*.46*t;
    const Y=.124+j*.247;
    b.add(casing,matrixAt(a,Y,d,1,1.17,1),j%2?'#33363a':charcoal);
    for(const q of signs)b.add(cylinder,matrixAt(a,Y+.033*q,d,.85,.042,.85),'#151a1f');
    if(j===2+(t===1)){
      // A dark inner liner behind the shoulder, recessed below the bead.
      b.add(cylinder,matrixAt(a,Y+.046,d,.533,.036,.533),'#0c1014');
      for(let k=0;k<12;k++){
        const angle=k*Math.PI/6;
        b.box(a+.39*Math.sin(angle),Y+.057,d+.39*Math.cos(angle),.084,.027,.057,k===2&&t>0?yellow:'#252a2e',angle+.22);
      }
    }
 }
}
