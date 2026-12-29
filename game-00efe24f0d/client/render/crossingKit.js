import {coachwork} from './coachwork.js';
import {THREE,Builder,matrixAt} from './surface.js';
import {stops,getRail} from '../../shared/world/maps/cordon.js';
const signs=[-1,1],steel='#758087',charcoal='#20262a',red='#ac2e21',white='#e3e4da',blue='#285164',yellow='#ebac26';
const ice=new THREE.Color().setRGB(1.91,2.11,2.16),green=new THREE.Color().setRGB(.035,4.1,1.2),stop=new THREE.Color().setRGB(6,.13,.02);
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
export function vehicle(b,f){
 const {kind,x,y,w,h,rev}=f,X=x+w/2,Z=y+h/2,train=kind==='railcar',odd=kind==='semi',heavy=odd||kind==='van';
 if(!train&&!heavy&&['sedan','pickup','wreck','saloon','tow'].includes(kind))return coachwork(b,f);
 const paint=enamel[(x*21+y*3)%10],night='#12232c',begin=b.p.length;
 if(kind==='oil'){
  for(const [r,H,Y,c] of [[3.75,4.9,2.44,'#c9c5ac'],[3.78,.54,3.41,red],[3.86,.11,4.9,steel],[.81,.26,5.06,charcoal]])b.add(cylinder,matrixAt(X,Y,Z,r,H,r),c);
  for(let i=0;i<14;i++)b.box(X,.33*i,Z+1.91,.52,.06,.06,steel);
  for(const t of signs)b.box(X+t*.23,0,Z+1.91,.06,5.12,.06,steel);
  return;
 }
 if(kind==='pump'){
   b.box(X,0,Z,.95,2.1,1.72,white);b.box(X,1.21,Z,1,.57,1.74,night);b.box(X,0,Z,.99,.61,1.73,red);return;
 }
 if(kind==='tower'){
   const point=(i,t,q)=>[X+t*(1.62-i*.121),i*1.72,Z+q*(1.62-i*.121)];
   for(let i=0;i<12;i++)for(const t of signs)for(const q of signs){
    const col=i%4<2?red:white;
    b.limb(point(i,t,q),point(i+1,t,q),.178,col);
    b.limb(point(i,t,q),point(i+1,t,-q),.078,col);b.limb(point(i,t,q),point(i+1,-t,q),.078,col);
    if(i===9)b.box(X+t*.87,15.42,Z+q*.92,.3,2,.37,white);
   }
   b.box(X,20.6,Z,.14,3.29,.14,red);b.box(X,23.9,Z,.24,.23,.24,stop);return;
 }
 const box=(...args)=>{
   const start=b.uv.length;
   b.box(...args);
   if(args[6]===night||args[6]===paint)b.finish(start,args[6]===night?43:42);
 };
 const scale=Math.max(w,h),L=scale*.5-.09,W=Math.min(w,h)*.44;
 box(0,.27,0,L*1.95,.4,W*1.9,charcoal);
 if(train){
   const col=[red,'#744031','#49655a','#804034'][(x+y)%4];
   box(0,.66,0,L*2,2.26,2.43,col);
   box(0,2.93,0,L*2+.04,.17,2.5,'#605a55');
   for(let j=-6;j<=6;j++)box(j*.59,.75,0,.09,2.23,2.54,steel);
   for(const s of signs)box(0,.81,s*1.31,2.36,1.95,.12,charcoal);
 }else if(heavy){
   const l=odd?2.69:2.32,back=L-l,base=odd?1.47:1.26;
   const angle=odd?.44:.66,rise=odd?.9:.81;
   const lip=L-(odd?.23:.54),upper=lip-rise*Math.tan(angle);
   const top=base+rise+(.19),shell=(upper+back)*.5;
   const panel=(x,h,z,a,d,t,c,k=42,tilt=0)=>{
     const at=b.uv.length;
     b.add(roofPanel,new THREE.Matrix4().makeRotationZ(tilt).scale(new THREE.Vector3(a,d,t)).setPosition(x,h,z),c,.18);
     b.finish(at,k);
   };
   const cab=commercialPaint(f).livery;
   panel(L-l/2,(base+.51)/2,0,l,base-.51,1.84*W,cab);
   panel(shell,base+.5*rise,0,upper-back,rise,1.8*W,cab);
   panel((upper+lip)/2,base+.5*rise,0,.078,rise/Math.cos(angle),1.81*W,night,43,angle);
   panel(shell,top-.099,0,upper-back+.17,.211,1.9*W,cab);
   panel(L-.164,base+.026,0,.333,.051,W*1.73,cab);
   panel(L+.025,base-.387,0,.067,.537,1.322*W,charcoal,44);
   for(let j=0;j<5;j++)panel(L+.061,base-.602+j*.109,0,.024,.032,1.24*W,steel,5);
   panel(L-.026,.501,0,.164,.235,1.842*W,steel,5);
   for(const t of signs){
     const z=t*W;
     const glass=[[upper-.862,base,z*.917],[lip,base,z*.917],[upper,top-.193,z*.917],[upper-.862,top-.193,z*.917]];
     if(t<0)glass.reverse();
     b.quad(...glass,[0,0,t],[[172,0],[173,0],[173,1],[172,1]],[.009,.036,.048]);
     panel((upper+lip)/2,base+.5*rise,z*.916,.083,rise/Math.cos(angle),.09,cab,42,angle);
     panel(upper-.882,base+rise*.5,z*.922,.072,rise,.055,cab);
     panel(upper-.909,1.063,z*.928,.03,.794,.039,charcoal,44);
     panel(upper-.721,base-.17,z*.934,.223,.048,.039,steel,5);
     panel(upper-.073,top+.022,z*.73,.172,.082,.157,'#ff8a12',45);
     panel(L-.047,.916,z*.739,.159,.201,.346,'#fcf3cb',45);
     panel(lip-.19,base+.289,z*1.043,.163,.319,.134,charcoal,44);
     panel(lip-.19,base+.163,z*.961,.058,.053,.287,steel,5);
     b.limb([lip+.019,base+.027,z*.83],[lip-.102,base+.241,z*.162],.034,charcoal);
     if(odd){
       b.add(cylinder,matrixAt(back-.114,1.926,z*.857,.146,2.47,.146),steel);
       b.add(cylinder,matrixAt(back-.114,3.178,z*.857,.128,.028,.128),charcoal);
       panel(back+.28,top+.247,z*.692,.684,.137,.058,cab,42,-.41);
     }
   }
   if(odd){
     panel(back+.384,top+.198,0,1.02,.104,W*1.71,cab,42,-.397);
     panel(back+.025,top+.169,0,.145,.384,W*1.681,cab);
   }
   const len=L*2-l-(odd?.51:.081),x=-L+len*.5,cap=odd?3.24:top+.163;
   const c=odd?[white,'#d2cab0','#8d3023','#e5ad36','#547186'][(f.x+f.y)%5]:white;
   box(x,.71,0,len,cap-.71,W*1.92,c);
   box(x,cap,0,len,.087,W*1.94,odd?'#c6bfaa':c);
   const seams=Math.ceil(len/(odd?.316:.424));
   for(let i=1;i<seams;i++)box(x+len*(i/seams-.5),cap+.087,0,.05,.031,W*1.82,'#979a94');
   for(const t of signs){
     box(x,cap+.09,t*W*.94,len,.064,.062,steel);
     panel(x,.874,t*W*.969,len,.152,.059,red);
     panel(x,cap-.123,t*W*.968,len,.147,.054,cab);
     for(let i=0;i<7;i++)box(-L+.14+i*(len-.28)/6,.75,t*W*.97,.042,cap-.74,.04,'#9c9e9a');
     for(let i=0;i<5;i++)panel(-L+.23+i*(len-.46)/4,.88,t*W*.998,.179,.064,.028,'#ffbd49',45);
     panel(-L-.032,1.87,t*.773,.055,1.93,.065,steel,5);
   }
   if(odd){
     const X=x+len*.24;
     panel(X,cap+.174,0,.92,.111,1.358,'#677879');
     for(let j=-3;j<=3;j++)panel(X+j*.108,cap+.239,0,.041,.036,1.174,charcoal,44);
   }
 }
 for(const s of signs){
  for(const q of signs)if(!train)box(s*L,.55,q*W*.71,.081,.2,.32,s>0?ice:red);
  for(const d of odd?[-L+.75,-L+1.73,L-1,L-3.04]:[L*.655,-L*.655]){
   const r=heavy||train?.79:.57;
   b.add(tyre,matrixAt(d,r*.5,s*(W-.101),r,r,.27),'#161619');
   b.add(tyre,matrixAt(d,r*.5,s*(W+.043),r*.56,r*.56,.05),steel);
   b.add(tyre,matrixAt(d,r*.5,s*(W+.073),r*.32,r*.32,.022),charcoal);
  }
 }
 const a=(h>w?Math.PI/2:0)+(rev?Math.PI:0)+(train?-Math.atan((getRail(x+8)-getRail(x))/8):odd&&y>93?.112:0),c=Math.cos(a),s=Math.sin(a);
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

export function signage(b,mesh,skin,dispose,portNames){
 const names=portNames||[['A U R O R A',67,3,42.71,10,1.61,'#8b201e'],['CUSTOMS   /   01',163.5,2.61,48.53,12,1.38,'#17515b'],['NORTH LINE   •   TRANSIT',147.5,2.01,26.47,12,1.02,'#2f4550'],['CORDON   PRINT   WORKS',18.5,2.11,52.45,13,1,'#54271d'],['PARCEL   OFFICE',43.5,2,58.46,6.98,.93,'#285f60']];
 const c=document.createElement('canvas');c.width=1024;c.height=names.length===1?160:1024;
 const ctx=c.getContext('2d'),front=new Builder();
 for(const [i,[text,x,h,z,w,H,col]] of names.entries()){
   const y=i*160;ctx.fillStyle=col;ctx.fillRect(0,y,1024,160);
   ctx.strokeStyle='#f4d9a6';ctx.lineWidth=4;ctx.strokeRect(8,y+7,1008,146);
   ctx.fillStyle='#fff0c7';ctx.textAlign='center';const headline=i===0&&names.length>1;ctx.font='bold '+(headline?119:90)+'px '+(headline?'serif':'sans-serif');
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
 }else if(kind==='refuse'){
  piece(0,.13,0,1.85,.89,.87,'#3a6555');
  for(const t of signs){
   piece(.45*t,1.02,0,.91,.09,.92,charcoal);piece(.53*t,.21,0,.061,.75,.91,steel);
   piece(.43*t,1.11,.37,.37,.07,.08,steel);
  }
  piece(0,.61,0,.53,.23,.89,'#ccba7f');
 }else for(const t of signs)for(let j=0;j<3+(t===1);j++){
    const a=X+s*.46*t,d=Z+(1-s)*.46*t;
    b.add(cylinder,matrixAt(a,.13+j*.27,d,.84,.243,.84),charcoal);
    b.add(cylinder,matrixAt(a,.245+j*.27,d,.47,.034,.47),'#0c0b0c');
 }
}
