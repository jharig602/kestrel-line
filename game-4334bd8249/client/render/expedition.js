import {industrial} from './construction.js';
import {refit} from './specimen.js';
export const outerSkins={
  antenna:[17,38,6],bus:[22,42,17],car:[22,37,14],conveyor:[16,45,9],
  derrick:[5,39,7],lift:[17,38,11],snowcat:[20,49,18],tank:[12,37,9],
  tent:[15,31,15],timber:[24,41,7],transformer:[23,45,7],truck:[5,47,18],wagon:[18,42,13],
  sentry:[4,34,12],barrier:[6,39,15],stone:[9,38,15],crane:[16,45,7],
  dish:[22,31,9],roller:[17,42,6],box:[18,40,9]
};
import {crossings,galleryPipes} from './crossings.js';
import {motorPool} from './motorPool.js';
import {livery,trimFor} from './districtArt.js';
import { THREE,matrixAt } from './surface.js';

const cyl=new THREE.CylinderGeometry(.5,.5,1,14), log=cyl.clone().rotateZ(Math.PI/2);
const turnedLog=cyl.clone().rotateX(Math.PI/2);
const stone=new THREE.DodecahedronGeometry(.5);
const bowl=new THREE.LatheGeometry([[0,0],[.27,.03],[.46,.14],[.5,.2],[.49,.23],[.43,.17],[.25,.06],[0,.03]].map(([x,y])=>new THREE.Vector2(x,y)),24).rotateX(.48);
const canvas=new THREE.CylinderGeometry(.5,.5,1,3).rotateZ(Math.PI/2);
const broad=canvas.clone().rotateY(Math.PI/2);
const dark='#303b3d', cream='#d6d0b4', ochre='#bf7626', red='#b94d35', steel='#667778';

// All prop footprints come from the collision layer. Millrace runs across the
// survey, so the long axis of a trailer or stack of timber may be vertical.
export function outerProps(map,b,taken){
 facilities(map,b);
 if(map.id==='tunnels')galleryPipes(map,b);
 else crossings(map,b);
 for(const {x,y,rx,ry,type} of map.land.props){
  for(let j=y-ry;j<=y+ry;j++)for(let i=x-rx;i<=x+rx;i++)taken.add(j*map.w+i);
  const turn=ry>rx,X=x+.5,Z=y+.5, L=Math.max(rx,ry)*2+.9,D=Math.min(rx,ry)*2+.9;
  const box=(u,h,v,a,c,d,color)=>b.box(X+(turn?v:u),h,Z+(turn?u:v),turn?d:a,c,turn?a:d,color);
  const shape=(g,u,h,v,a,c,d,color)=>b.add(g,matrixAt(X+u,h,Z+v,a,c,d),color,.22);
  const hue=[red,steel,'#567060','#886e55','#54748a'][(x+y)%5];
  const point=(u,h,v)=>[X+(turn?v:u),h,Z+(turn?u:v)];
  const rod=(a,c,t,color)=>b.limb(point(...a),point(...c),t,color);
  const begin=b.p.length;b.profile=outerSkins[type];
  switch(type){
   case 'sentry':
    box(0,0,0,2.9,2.15,2.9,'#59624e');
    for(const u of [-1,1])for(const v of [-1,1])box(u,2.15,v,.14,1.8,.14,steel);
    box(0,3.8,0,2.94,.8,2.94,'#384b46');
    box(0,4.6,0,2.72,.62,2.72,'#1e3336');
    box(0,5.22,0,3.15,.22,3.15,'#6b7653');
    box(0,4.4,1.48,1.28,.23,.1,cream);
    for(const s of [-1,1]){
     for(const v of [-1,1])box(1.27*s,4.57,v*1.27,.13,.7,.13,steel);
     box(1.5*s,5.44,0,.07,.11,3,dark);
     rod([-1,2.19,s],[1,3.82,s],.09,steel);
     box(-.93+s*.31,0,1.47,.06,3.86,.09,ochre);
    }
    for(let i=0;i<12;i++)box(-.93,.24+i*.31,1.48,.68,.06,.09,steel);
    box(.42,5.44,-.23,1.4,.14,1.14,dark);box(.42,5.58,-.23,1.24,.05,.99,steel);
    box(-1,5.44,-1,.14,1.42,.14,dark);box(-1,6.86,-1,.16,.18,.16,red);
    break;
   case 'timber':{
    const wide=D>1;
    for(const s of [-1,1])for(const t of [-1,1]){
      const h=wide?1.41:.825,v=wide?1.08:.41;
      rod([s*L*.29,.11,t*v],[s*L*.29,h,t*v*.65],.059,dark);
      rod([s*L*.29,h,t*v*.65],[s*L*.29,h+.06,0],.059,ochre);
    }
    for(let i=0;i<(wide?5:3);i++){
     const v=wide?(i<3?i-1:i-3.5)*.77:(i-1)*.29,h=wide?(i<3?.39:1.04):(i===1?.62:.23);
     const d=wide?.77:.44,length=L-(i%3)*.24;
     const trunk=(u,len,r,c)=>b.add(turn?turnedLog:log,matrixAt(...point(u,h,v),turn?r:len,r,turn?len:r),c,.22);
     trunk(0,length,d,i%2?'#71482f':'#805735');
     for(const end of [-1,1])trunk(end*length/2,.027,d*.82,'#c99a60');
    }
    for(const u of [-1.77,1.77])for(const v of [-1,1])box(u,0,v*(wide?1.16:.48),.1,wide?1.15:.65,.09,dark);
    break;
   }
   case 'barrier':
    box(0,0,0,L,.65,.76,'#888982');
    for(const u of [-2.62,2.62]){
     box(u,0,0,.62,.27,1.39,dark);box(u,.94,0,.26,.2,.26,red);
    }
    for(let j=-3;j<=3;j++)for(const v of [-.39,.39])rod([j-.2,.17,v],[j+.2,.6,v],.17,j%2?ochre:dark);
    for(let j=-3;j<=3;j++)box(j,.65,0,.98,.29,.49,j%2?ochre:dark);
    break;
   case 'stone':
    for(let j=-2;j<=2;j++){
     const n=Math.abs(Math.sin(x+j*3.7+y)),ice=map.id==='resort'||map.id==='relay';
     shape(stone,j*1.23,.28,n-.52,1.92,1.03+n,1.26+n,ice?(j%2?'#819199':'#a1a9a8'):(j%2?'#87654c':'#b39776'));
     if(ice)shape(stone,j*1.23,.53+.46*n,n-.52,1.64,.54,.97+n,'#dee7ec');
    }
    break;
   case 'tank':
    shape(cyl,0,2,0,6.5,4,6.5,hue);
    for(const h of [.32,2.6,3.96])shape(cyl,0,h,0,6.64,.18,6.64,cream);
    shape(cyl,0,4.2,0,1.6,.45,1.6,dark);
    for(const s of [-1,1])box(s*.36,0,3.32,.086,4.46,.12,ochre);
    shape(cyl,0,4.45,0,1.18,.09,1.18,steel);
    for(let j=0;j<12;j++)shape(cyl,.48*Math.sin(j*Math.PI/6),4.52,.48*Math.cos(j*Math.PI/6),.073,.076,.073,dark);
    for(const s of [-1,1])rod([s*.31,4.56,0],[s*.31,4.56,.25],.07,ochre);
    for(let i=0;i<12;i++){
     const pt=j=>[2.96*Math.cos(j*Math.PI/6),4.72,2.96*Math.sin(j*Math.PI/6)];
     const [u,h,v]=pt(i);box(u,4,v,.08,.72,.08,steel);
     if(i!==2&&i!==3)rod(pt(i),pt(i+1),.07,ochre);
    }
    for(let i=0;i<12;i++)box(0,i*.33,3.32,.73,.06,.2,ochre);
    break;
   case 'antenna': case 'lift': case 'crane': case 'derrick': case 'dish':
    box(0,0,0,L,1.65,D,steel);
    for(const u of [-.81,.81])for(const v of [-.81,.81]){
      box(u,1.6,v,.18,3.9,.18,ochre);
      b.limb([X+u,1.6,Z+v],[X-u,5.5,Z+v],.095,cream);
    }
    box(0,5.45,0,3.2,.25,2.9,dark);
    if(type==='dish'){
     shape(cyl,0,6,0,1.5,.86,1.5,dark);
     shape(bowl,0,6.35,0,5.56,5.56,5.56,'#dddcd1');
     for(const s of [-1,1])rod([s*2.39,7.34,.5],[0,8.48,1.21],.08,steel);
     rod([0,8.53,-1.64],[0,8.48,1.21],.08,steel);
     box(0,8.3,1.21,.4,.34,.51,red);
    }
    else if(type==='crane'||type==='lift'){
     box(0,5.75,0,L,.3,.65,ochre);box(0,5.95,0,1.7,.85,1.6,'#2c4758');
     box(0,6.8,0,1.93,.12,1.88,cream);
     if(type==='lift'){
      for(const s of [-1,1])shape(cyl,2.38*s,6.13,0,1.73,.34,1.73,steel);
     }else{
      box(-2.46,6.08,0,1.4,.7,1.67,steel);
      rod([-3,6.07,0],[0,8.1,0],.1,dark);rod([3,6.07,0],[0,8.1,0],.1,dark);
      box(0,6.9,0,.16,1.2,.16,ochre);
      box(3.1,3.13,0,.08,2.7,.08,dark);box(3.1,3,0,.38,.33,.36,ochre);
     }
    }else if(type==='derrick'){
     for(const s of [-1,1])for(const v of [-1,1])rod([s,5.7,v],[s*.36,8.71,v*.36],.13,red);
     for(let i=0;i<4;i++)box(0,5.9+i*.88,0,2-i*.36,.12,2-i*.36,cream);
    }else{
     for(let k=0;k<6;k++)box(0,5.7+k*.52,0,.18,.52,.18,k%2?red:cream);
     box(0,7,0,2.3,.13,.2,cream);
     for(const s of [-1,1])box(s*1.05,6.49,0,.22,1.05,.36,steel);
     box(0,8.82,0,.26,.13,.26,red);
    }
    break;
   case 'bus': case 'truck': case 'car': case 'snowcat':case 'wagon':
    motorPool(b,box,X,Z,turn,type,livery(type,x,y));break;
   case 'tent':
    box(0,0,0,L,1.24,D,'#596844');
    shape(turn?broad:canvas,0,1.53,0,turn?D*1.14:L,1.4,turn?L:D*1.14,'#7c855a');
    for(const u of [-3.3,-1.1,1.1,3.3])for(const s of [-1,1]){
     rod([u,2.23,0],[u,1.2,s*1.45],.076,dark);
     box(u,0,s*1.44,.08,1.25,.08,dark);
    }
    for(const s of [-1,1]){
     box(s*3.45,0,0,.06,1.37,1.28,'#2a3428');
     box(0,.58,s*1.45,1.29,.44,.05,'#354436');
    }
    break;
   case 'transformer':
    box(0,0,0,L,.27,D,dark);
    for(const u of [-2,0,2]){
     box(u,.27,0,1.61,1.36,2.22,steel);
     for(let i=-3;i<=3;i++)box(u+.2*i,.37,0,.11,1.17,2.44,dark);
     for(const v of [-.64,0,.64]){
      box(u,1.63,v,.15,.48,.15,cream);
      for(const h of [1.71,1.86,2.01])shape(cyl,u,h,v,.32,.08,.32,'#86542f');
     }
    }
    for(const v of [-.64,0,.64])box(0,2.11,v,4.31,.07,.08,dark);
    break;
   case 'roller':
    for(const side of [-1,1])box(side*1.21,0,0,.16,.85,.74,ochre);
    box(0,.32,0,2.75,.57,.69,steel);
    box(0,.76,0,2.8,.19,.78,dark);
    break;
   case 'conveyor':
    box(0,.58,0,L,.32,2.35,dark);
    for(let i=-10;i<=10;i++){
     box(i,.91,0,.15,.09,2.21,steel);
     if(i%2===0)shape(stone,i,1.05,.31*Math.cos(i),1.67,.86,1.34,'#88705a');
     if(i%5===0)for(const s of [-1,1])box(i,0,s*1.22,.21,1.5,.19,ochre);
    }
    for(const s of [-1,1])box(0,1.47,s*1.22,L,.1,.1,ochre);
    break;
   case 'box':
    box(0,0,0,L,2.3,D-.15,hue);
    for(let j=-3;j<=3;j+=.54)box(j,0,0,.08,2.36,D,hue);
    box(2,1.1,0,1,.53,D+.01,cream);
    for(const s of [-1,1]){
     box(0,2.33,s*1.36,L,.13,.14,dark);
     box(s*3.43,.06,0,.08,2.19,2.68,hue);
     for(const v of [-.87,-.2,.2,.87])box(3.5*s,.13,v,.06,2.07,.06,steel);
    }
    box(-2.11,2.32,.25,1.41,.025,.66,cream);break;
   default:
    box(0,0,0,L,.89,D,steel);
    for(let j=1-L/2;j<L/2;j++)box(j,.89,0,.34,.18,D-.1,dark);
  }
  if(!['car','bus','truck','wagon','snowcat'].includes(type))industrial(b,begin,type);
  refit(b,begin,b.profile);b.profile=null;
 }
 // The track datum is shared across the two independent districts.
 if(map.id==='checkpoint'){
  const side=1,edge=map.w,y=map.land.rail.at(-1)[1];
  b.box(edge+side*13,-.10,y,27,.13,5.3,'#5b5044');
  for(const v of [-.77,.77])b.box(edge+side*13,.03,y+v,27,.10,.09,'#97928d');
  for(let i=0;i<26;i++)b.box(edge+side*i,.02,y,.24,.05,3.3,'#4a3423');
  for(let k=-2;k<=2;k++){
    const x=edge+side*16,Y=y+40*k+14;
    b.box(x,-.3,Y,6,3.5,10,'#8c5642');
    b.box(x,3.2,Y,6.3,.43,10.4,dark);
    for(let j=-3;j<=3;j+=2)b.box(x-side*3,1.71,Y+j,.2,.88,1.2,'#263940');
    b.box(edge+side*8,0,Y+6,1.9,.9,4.1,'#5d625a');
    b.box(edge+side*8,.9,Y+6,1.7,.69,2.4,dark);
    b.box(edge+side*10,0,Y-5,.56,4.6,.56,steel);
    b.box(edge+side*10,4.5,Y-5,2.62,1.43,2.74,'#475445');
    b.box(edge+side*10,5.93,Y-5,2.82,.19,2.94,cream);
  }
 }

}

// Fixtures hug the solid wall. Doorways stay three cells wide and the
// overhead awning lives on the cutaway roof, never on the player layer.
function facilities(map,b){
 for(const {x,y,rx,ry,wall} of map.land.blocks){
  const accent=trimFor(map.id,wall),wood=wall==='w';
  for(const side of [-1,1])for(const turn of [false,true]){
   const span=turn?ry:rx,depth=turn?rx:ry;
   const panel=(u,h,v,w,height,d,c)=>{
    const z=side*(depth+.5+v);
    b.box(x+.5+(turn?z:u),h,y+.5+(turn?u:z),turn?d:w,height,turn?w:d,c);
   };
   for(const s of [-1,1]){
    panel(s*(span+2)/2,0,0,span-1,.22,.13,dark);
    panel(s*(span+2)/2,1.6,0,span-1,.2,.14,accent);
    panel(s*1.64,0,0,.27,1.88,.25,wood?'#503826':steel);
    panel(s*span,0,0,.19,1.86,.18,dark);
    if(wall!=='s'&&span>4){
     panel(s*4,.47,.05,1.36,.11,.28,cream);
     panel(s*4,1.49,.04,1.38,.09,.23,dark);
    }
   }
   // Rain leader, framed service panel and individual thresholds.
   const post=span-.45;
   panel(post,0,.12,.15,1.91,.16,wood?'#533720':'#7c8884');
   for(const h of [.3,1.39])panel(post,h,.11,.22,.06,.2,dark);
   if(wood){
    for(const h of [.35,.69,1.05,1.38])panel(-span+.38,h,.04,.74,.09,.16,'#a68157');
   }else if(wall==='s'){
    panel(-2.78,.48,.08,.81,.75,.19,'#49585c');
    for(let j=0;j<4;j++)panel(-2.78,.61+j*.11,.18,.68,.043,.05,'#263739');
    for(let j=-3;j<=3;j++)panel(j*.39,.041,.35,.25,.018,.37,j%2?ochre:dark);
   }
   panel(0,.009,-.14,2.96,.027,1.18,wood?'#75563d':'#546061');
   panel(2.33,1.07,.09,.89,.39,.09,accent);
   panel(2.33,1.22,.15,.58,.08,.04,cream);
   panel(-2.14,1.5,.08,.52,.23,.23,dark);
   panel(-2.14,1.54,.21,.39,.12,.05,'#ffe3a0');
  }
 }
 if(map.id!=='tunnels')return;
 // Recess pipes and corner lights into solid rock beside the service bays.
 for(const [x,y,rx,ry] of map.land.rooms)for(const s of [-1,1]){
  const z=y+s*(ry+1);
  for(const u of [-1,1]){
   const X=x+.5+u*(rx-1.6),Z=y+.5+s*(ry-1.6);
   b.box(X,.022,Z,2,.024,.15,ochre);
   for(const d of [-.72,0,.72])b.box(X+d,.022,Z-s*.33,.24,.024,.52,ochre,.43);
  }
  for(let i=x-rx;i<=x+rx;i++){
   if(map.grid.cells[z*map.w+i]!==3)continue;
   for(const h of [.78,1.07])b.box(i+.5,h,z+.5-s*.55,1.01,.15,.19,h===.78?steel:'#bc713a');
   if((i-x+rx)%5===0){
    b.box(i+.5,.6,z+.5-s*.64,.14,.71,.19,dark);
    b.box(i+.5,1.53,z+.5-s*.61,.81,.23,.25,dark);
    b.box(i+.5,1.56,z+.5-s*.75,.63,.14,.06,'#f6dc95');
   }
  }
 }
}
