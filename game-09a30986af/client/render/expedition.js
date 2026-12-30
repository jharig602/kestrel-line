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
const canvas=new THREE.CylinderGeometry(.5,.5,1,3).rotateY(Math.PI/2).rotateZ(Math.PI/2);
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
     for(const end of [-1,1]){
       const at=b.uv.length;
       trunk(end*length/2,.027,d*.82,'#c99a60');
       trunk(end*(length*.5+.016),.011,d*.609,'#aa7346');
       trunk(end*(length*.5+.024),.009,d*.541,'#c68d52');
       trunk(end*(length*.5+.031),.007,d*.241,'#a97144');
       b.finish(at,35);
       const x=end*(length*.5+.037),dir=(i%2?1:-1)*d;
       rod([x,h+.104*d,v+.034*dir],[x,h+.259*d,v+.192*dir],.016,dark);
       if(i===0||i===3)box(x,h-.197*d,v,.016,.076,.148,red);
     }
    }
    for(const s of [-1,1]){
      const u=s*Math.min(1.77,L*.387);
      for(const v of [-1,1]){
        box(u,0,v*(wide?1.16:.44),.1,wide?1.15:.65,.09,dark);
        box(u,wide?1.036:.536,v*(wide?1.16:.44),.112,.088,.099,ochre);
      }
      box(s*L*.29,wide?1.441:.854,0,.119,.065,.187,steel);
      box(u,.004,0,.169,.099,wide?2.304:.936,'#604128');
    }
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
   case 'tank': {
    // Two narrow process vessels share a slab and a guarded service deck.
    // The previous 6.6 m drum spilled out of the 5 x 3 m foundation.
    box(0,0,0,4.92,.24,2.94,'#74716a');
    for(const s of [-1,1]){
     const u=s*1.183;
     shape(cyl,u,2.08,-.203,2.224,3.78,2.224,hue);
     for(const h of [.34,1.57,2.8,3.914])shape(cyl,u,h,-.203,2.287,.108,2.287,h<1?dark:cream);
     shape(cyl,u,4.01,-.203,2.14,.089,2.14,steel);
     shape(cyl,u,4.12,-.203,.87,.137,.87,dark);
     shape(cyl,u,4.208,-.203,.71,.065,.71,ochre);
     for(let j=0;j<8;j++){
      const a=j*Math.PI/4;
      shape(cyl,u+.28*Math.cos(a),4.251,-.203+.28*Math.sin(a),.064,.058,.064,cream);
     }
     box(u,2.02,.913,.78,.366,.032,cream);
     for(let j=0;j<3;j++)box(u-.072,2.11+.079*j,.939,.488-j*.07,.036,.022,dark);
     rod([u,4.06,.418],[u,4.31,.418],.119,steel);
     rod([u,4.31,.418],[0,4.31,.418],.119,steel);
     for(const x of [.431,1.873]){
      rod([s*x,3.91,1.321],[s*x,4.68,1.321],.052,ochre);
      rod([s*x,3.86,.87],[s*x,3.92,1.321],.084,dark);
     }
     for(const h of [4.28,4.663])box(s*1.173,h,1.321,1.51,.042,.043,ochre);
     box(.324*s,0,1.407,.073,4.666,.071,ochre);
    }
    for(let i=0;i<13;i++)box(0,.21+i*.301,1.406,.637,.041,.06,steel);
    box(0,3.892,1.084,3.98,.094,.614,dark);
    for(let j=-9;j<=9;j++)box(j*.206,3.983,1.083,.13,.033,.614,steel);
    break;
   }
   case 'antenna': case 'lift': case 'crane': case 'derrick': case 'dish':
    box(0,0,0,L,1.65,D,steel);
    for(const u of [-.81,.81])for(const v of [-.81,.81]){
      box(u,1.6,v,.18,3.9,.18,ochre);
      b.limb([X+u,1.6,Z+v],[X-u,5.5,Z+v],.095,cream);
    }
    box(0,5.45,0,3.2,.25,2.9,dark);
    if(type==='antenna'||type==='derrick'){
     const paint=type==='antenna'?'#a2aba4':'#b56235';
     // Cable riser, service doors and ventilated switchgear on the plinth.
     for(const side of [-1,1]){
      box(0,.04,side*1.46,L,.17,.05,dark);
      box(-1.46,.26,side*1.46,1.24,1.21,.054,dark);
      for(let j=0;j<7;j++)box(-1.46,.34+j*.16,side*1.48,1.11,.066,.035,paint);
      for(const u of [-.24,.65]){
       box(u,.17,side*1.462,.84,1.39,.04,'#85918b');
       box(u+.29,.79,side*1.485,.06,.22,.027,dark);
      }
      box(1.74,.85,side*1.46,.59,.4,.06,ochre);
      box(1.74,1,side*1.49,.41,.08,.017,dark);
      for(const u of [-1.53,0,1.53])box(u,5.7,side*1.36,.055,.68,.055,paint);
      for(const h of [6,6.36])box(0,h,side*1.36,3.13,.045,.05,paint);
      for(const h of [1.65,3.54,5.37])box(0,h,side*.81,1.81,.102,.19,paint);
      for(const j of [0,1])rod([side*.81,1.68+j*1.89,side*.81],[side*.81,3.56+j*1.89,-side*.81],.063,steel);
      box(-1.08,1.65,side*.25,.058,3.81,.058,cream);
     }
     for(let j=0;j<12;j++)box(-1.08,1.88+j*.3,0,.057,.044,.52,steel);
     box(0,1.65,0,.34,3.81,.39,dark);
    }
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
      // Head sheaves, grooved wheels, broad pulley guards and the return cable.
      for(const s of [-1,1]){
       const a=1.773*s;
       for(const [y,r,c] of [[6.038,1.26,steel],[6.132,1.143,dark],[6.218,1.26,ochre],[6.294,.408,steel]])
        shape(cyl,a,y,0,r,.09,r,c);
       for(let i=0;i<6;i++){
        const t=i*Math.PI/3;
        rod([a,6.288,0],[a+.531*Math.cos(t),6.288,.531*Math.sin(t)],.07,cream);
       }
       box(0,6.107,s*.573,3.56,.041,.047,dark);
       for(let j=0;j<5;j++)box(-.63+.31*j,6.08,s*.813,.268,.517,.038,'#152e3b');
       box(0,5.586,s*1.282,3.17,.041,.053,ochre);
       for(let j=-2;j<=2;j++)box(.76*j,5.52,1.279*s,.046,.655,.046,ochre);
       box(0,6.136,s*1.282,3.174,.043,.043,ochre);
       box(0,1.35,s*1.46,L-.11,.187,.035,ochre);
      }
      box(0,6.92,0,1.11,.092,1.23,'#41505a');
      for(let j=-2;j<=2;j++)box(0,7.011,.2*j,.921,.04,.051,steel);
     }else{
      box(-2.46,6.08,0,1.4,.7,1.67,steel);
      rod([-3,6.07,0],[0,8.1,0],.1,dark);rod([3,6.07,0],[0,8.1,0],.1,dark);
      box(0,6.9,0,.16,1.2,.16,ochre);
      box(3.1,3.13,0,.08,2.7,.08,dark);box(3.1,3,0,.38,.33,.36,ochre);
     }
    }else if(type==='derrick'){
     for(const s of [-1,1])for(const v of [-1,1])rod([s,5.7,v],[s*.36,8.71,v*.36],.13,red);
     for(let i=0;i<4;i++){
      const w=1.9-i*.37,h=5.9+i*.88;
      for(const side of [-1,1]){
       box(0,h,side*w/2,w+.09,.093,.084,cream);
       box(side*w/2,h,0,.085,.093,w,cream);
       if(i<3)rod([side*w/2,h,w/2],[-side*(w-.37)/2,h+.88,(w-.37)/2],.056,red);
      }
     }
     box(0,8.65,0,1.08,.15,1,dark);
     for(const side of [-1,1]){
      shape(turnedLog,0,8.99,side*.19,.64,.64,.23,ochre);
      box(side*.3,5.7,0,.044,3.29,.054,dark);
     }
     box(0,6.26,0,.76,.34,.46,ochre);
     shape(turnedLog,0,8.99,0,.21,.21,.82,steel);
    }else{
     for(let k=0;k<6;k++)box(0,5.7+k*.52,0,.18,.52,.18,k%2?red:cream);
     box(0,7,0,2.3,.13,.2,cream);
     for(const s of [-1,1])box(s*1.05,6.49,0,.22,1.05,.36,steel);
     box(0,8.82,0,.26,.13,.26,red);
     for(const s of [-1,1]){
      rod([s*1.05,6.58,0],[s*.12,6.12,0],.038,dark);
      box(s*1.05,6.55,.19,.18,.93,.043,cream);
      box(s*.51,7.87,0,.065,1.04,.071,steel);
     }
     box(0,7.9,0,1.11,.052,.072,steel);
     box(.82,5.7,.39,.61,.58,.41,'#495954');
     box(.82,6.28,.39,.67,.054,.48,cream);
    }
    break;
   case 'bus': case 'truck': case 'car': case 'snowcat':case 'wagon':
    motorPool(b,box,X,Z,turn,type,livery(type,x,y));break;
   case 'tent': {
    const end=L/2-.11,side=D/2-.13;
    box(0,0,0,L-.23,1.24,D-.25,'#596844');
    // A triangular ridge along the long axis, with the hems meeting the walls.
    const depth=D/.8660254;
    shape(turn?broad:canvas,0,1.57,0,turn?depth:L,1.32,turn?L:depth,'#828761');
    for(const u of [-end,-end/3,end/3,end])for(const s of [-1,1]){
     rod([u,2.24,0],[u,1.23,s*D/2],.046,'#514e39');
     box(u,0,s*side,.079,1.25,.082,dark);
     rod([u,1.26,s*1.4],[u,.025,s*1.47],.026,cream);
    }
    box(0,2.205,0,L,.057,.072,'#b6aa83');
    for(const s of [-1,1]){
     box(s*end,0,0,.063,1.44,1.39,'#252e25');
     box(s*end,1.42,0,.14,.14,1.42,'#b3a675');
     for(const v of [-1,1]){
      rod([s*end,1.41,.31*v],[s*end,.09,.725*v],.115,'#838260');
      box(v*1.54,.49,s*side,1.09,.52,.063,'#b7ac82');
      box(v*1.54,.54,s*(side+.04),.97,.42,.045,'#293435');
      box(v*1.54,.54,s*(side+.07),.049,.42,.028,'#978f71');
      box(v*1.54,1.02,s*1.38,1.18,.11,.123,'#696a4a');
     }
     box(0,.07,s*side,L-.19,.16,.078,'#404b34');
    }
   }
    break;
   case 'transformer':
    box(0,0,0,L,.27,D,dark);
    for(const u of [-1.57,0,1.57]){
     box(u,.27,0,1.396,1.36,2.22,steel);
     box(u,1.614,0,1.498,.078,2.36,'#5e756e');
     box(u,.796,1.239,.889,.603,.245,'#3f6058');
     box(u,1.08,1.369,.612,.183,.032,cream);
     for(const s of [-1,1]){
      rod([u+s*.544,1.69,-.814],[u+s*.544,1.91,-.814],.064,steel);
      rod([u+s*.544,1.91,-.814],[u+s*.544,1.91,.87],.064,ochre);
     }
     for(let i=-3;i<=3;i++)box(u+.2*i,.37,0,.11,1.17,2.44,dark);
     for(const v of [-.64,0,.64]){
      box(u,1.63,v,.15,.48,.15,cream);
      shape(cyl,u,2.17,v,.213,.107,.213,ochre);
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
   case 'conveyor': {
    const end=L/2-.28;
    box(0,.63,0,L-.43,.28,2.13,'#312f2c');
    for(let i=-5;i<=5;i++){
     const u=i*end/5;
     shape(turn?log:turnedLog,turn?0:u,.77,turn?u:0,turn?2.27:.32,.32,turn?.32:2.27,steel);
     if(i%2===0)for(const s of [-1,1]){
      box(u,0,s*1.19,.15,1.49,.16,ochre);
      box(u,0,s*1.19,.37,.088,.36,dark);
      box(u,.715,s*1.29,.23,.239,.13,steel);
      if(i<4)rod([u,.1,s*1.19],[u+end*.4,.61,s*1.19],.065,dark);
     }
    }
    box(0,.915,0,L-.43,.061,2.07,'#353735');
    for(let i=-8;i<=8;i++){
     const u=i*.244,v=Math.sin(i*4)*.61,size=.35+.21*Math.cos(i*7);
     shape(stone,turn?v:u,1.085,turn?u:v,size+.19,size+.12,.68,i%3?'#89755e':'#645d54');
    }
    for(const s of [-1,1]){
     for(const h of [.48,1.07,1.47])box(0,h,s*1.19,L,.095,.1,h===.48?dark:ochre);
     box(0,.53,s*1.24,.64,.48,.18,red);
     box(0,.61,s*1.34,.44,.27,.037,cream);
    }
   }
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
  if(!['car','bus','truck','wagon','snowcat','antenna','tent','derrick','conveyor'].includes(type))industrial(b,begin,type);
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
