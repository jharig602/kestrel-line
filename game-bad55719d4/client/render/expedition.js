import {motorPool} from './motorPool.js';
import {livery,trimFor} from './districtArt.js';
import { THREE,matrixAt } from './surface.js';

const cyl=new THREE.CylinderGeometry(.5,.5,1,14), log=cyl.clone().rotateZ(Math.PI/2);
const turnedLog=cyl.clone().rotateX(Math.PI/2);
const globe=new THREE.IcosahedronGeometry(.5,1), stone=new THREE.DodecahedronGeometry(.5);
const dark='#303b3d', cream='#d6d0b4', ochre='#bf7626', red='#b94d35', steel='#667778';

// All prop footprints come from the collision layer. Millrace runs across the
// survey, so the long axis of a trailer or stack of timber may be vertical.
export function outerProps(map,b,taken){
 facilities(map,b);
 for(const {x,y,rx,ry,type} of map.land.props){
  for(let j=y-ry;j<=y+ry;j++)for(let i=x-rx;i<=x+rx;i++)taken.add(j*map.w+i);
  const turn=ry>rx,X=x+.5,Z=y+.5, L=Math.max(rx,ry)*2+.9,D=Math.min(rx,ry)*2+.9;
  const box=(u,h,v,a,c,d,color)=>b.box(X+(turn?v:u),h,Z+(turn?u:v),turn?d:a,c,turn?a:d,color);
  const shape=(g,u,h,v,a,c,d,color)=>b.add(g,matrixAt(X+u,h,Z+v,a,c,d),color,.22);
  const hue=[red,steel,'#567060','#886e55','#54748a'][(x+y)%5];
  switch(type){
   case 'sentry':
    box(0,0,0,2.9,2.15,2.9,'#59624e');
    for(const u of [-1,1])for(const v of [-1,1])box(u,2.15,v,.14,1.8,.14,steel);
    box(0,3.8,0,2.94,.8,2.94,'#384b46');
    box(0,4.6,0,2.72,.62,2.72,'#1e3336');
    box(0,5.22,0,3.15,.22,3.15,'#6b7653');
    box(0,4.4,1.48,1.28,.23,.1,cream);
    break;
   case 'timber':
    for(let i=0;i<3;i++)shape(turn?turnedLog:log,turn?(i-1)*.3:0,.36+(i===1?.32:0),turn?0:(i-1)*.3,turn?.48:L,.49,turn?L:.48,i===0?'#815832':'#aa8051');
    for(const u of [-2,2])box(u,0,0,.1,.78,.9,dark);
    break;
   case 'barrier':
    box(0,0,0,L,.65,.76,'#888982');
    for(let j=-3;j<=3;j++)box(j,.65,0,.98,.29,.49,j%2?ochre:dark);
    break;
   case 'stone':
    for(const u of [-2,0,2])shape(stone,turn?0:u,.4,turn?u:0,2.6,1.25,2.7,'#a78f75');
    break;
   case 'tank':
    shape(cyl,0,2,0,6.5,4,6.5,hue);
    for(const h of [.32,2.6,3.96])shape(cyl,0,h,0,6.64,.18,6.64,cream);
    shape(cyl,0,4.2,0,1.6,.45,1.6,dark);
    for(let i=0;i<12;i++)box(0,i*.33,3.32,.73,.06,.2,ochre);
    break;
   case 'antenna': case 'lift': case 'crane': case 'derrick': case 'dish':
    box(0,0,0,L,1.65,D,steel);
    for(const u of [-.81,.81])for(const v of [-.81,.81]){
      box(u,1.6,v,.18,3.9,.18,ochre);
      b.limb([X+u,1.6,Z+v],[X-u,5.5,Z+v],.095,cream);
    }
    box(0,5.45,0,3.2,.25,2.9,dark);
    if(type==='dish')shape(globe,0,6.56,0,4.1,3.75,4.1,'#e0e4df');
    else if(type==='crane'||type==='lift'){
     box(0,5.75,0,L,.3,.65,ochre);box(0,5.95,0,1.7,.85,1.6,'#2c4758');
    }else{
     for(let k=0;k<6;k++)box(0,5.7+k*.52,0,.18,.52,.18,k%2?red:cream);
     box(0,7,0,2.3,.13,.2,cream);
    }
    break;
   case 'bus': case 'truck': case 'car': case 'snowcat':case 'wagon':
    motorPool(b,box,X,Z,turn,type,livery(type,x,y));break;
   case 'tent':
    box(0,0,0,L,1.32,D,'#596844');box(0,1.3,0,L,.45,D*.77,'#778057');box(0,1.75,0,L,.36,1,'#868963');break;
   case 'box':
    box(0,0,0,L,2.3,D-.15,hue);
    for(let j=-3;j<=3;j+=.54)box(j,0,0,.08,2.36,D,hue);
    box(2,1.1,0,1,.53,D+.01,cream);break;
   default:
    box(0,0,0,L,.89,D,steel);
    for(let j=1-L/2;j<L/2;j++)box(j,.89,0,.34,.18,D-.1,dark);
  }
 }
 // The track datum is shared across the two independent districts.
 if(map.id==='checkpoint'||map.id==='freight'){
  const west=map.id==='freight',side=west?-1:1,edge=west?0:map.w,y=map.land.rail.at(west?0:-1)[1];
  b.box(edge+side*13,-.10,y,27,.13,5.3,'#5b5044');
  for(const v of [-.77,.77])b.box(edge+side*13,.03,y+v,27,.10,.09,'#97928d');
  for(let i=0;i<26;i++)b.box(edge+side*i,.02,y,.24,.05,3.3,'#4a3423');
  for(let k=-2;k<=2;k++){
    const x=edge+side*16,Y=y+40*k+14;
    b.box(x,-.3,Y,6,3.5,10,west?'#646f61':'#8c5642');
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
