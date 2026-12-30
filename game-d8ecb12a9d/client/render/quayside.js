import {clipRoads,roadLayout} from './roadLayout.js';
// Street fittings are attached to the same cutaway as their building.
// Nothing at pedestrian height extends into an open tile beyond the sill.
import {THREE,matrixAt} from './surface.js';
import {MAT} from '../../shared/sim/materials.js';

const brass='#be863c',black='#2e3230',zinc='#8d9a99',flax='#e9d8ad',rust='#9c442c';
const warm=new THREE.Color().setRGB(4.6,2.1,.5),seaglass='#2c6861';
const cylinder=new THREE.CylinderGeometry(.5,.5,1,10),boxGeo=new THREE.BoxGeometry();
const tire=new THREE.TorusGeometry(.41,.135,6,16);
const rope=new THREE.TorusGeometry(.36,.043,5,18).rotateX(Math.PI/2);
const leaf=new THREE.IcosahedronGeometry(1,0);
const pair=[-1,1];
export function shopfront(map,q,b,h,industrial){
 const {x0,x1,y0,y1,id}=q,W=x1-x0+1,D=y1-y0+1,X=x0+W/2,Z=y1+1;
 const stall=['bakehouse','bakeryRow','stationer','bookshop','chemist','weaver','hatter','dyer','pension','bazaar','auction','tackle'].includes(id);
 const cloth=['#ae3a2e','#335975','#287066','#b47424'][(x0+y0)%4];
 // Rainheads, downpipes and clips sit inside each corner trim.
 for(const s of pair){
  const x=X+s*(W/2-.51);
  b.add(cylinder,matrixAt(x,h/2,Z+.159,.123,h,.123),black);
  for(let k=.44;k<h;k+=1.95)b.box(x,k,Z+.193,.2,.067,.165,zinc);
  b.limb([x,h-.37,Z+.16],[x,h+.028,Z+.37],.126,zinc);
 }
 for(let i=1;i<W-1;i++){
  const x=x0+i+.5,cell=map.grid.cells[y1*map.w+x0+i];
  if(cell===MAT.OPEN){
   if(map.grid.cells[y1*map.w+x0+i-1]!==MAT.OPEN){
    b.box(x-.76,1.41,Z+.221,.39,.43,.065,industrial?black:cloth);
    b.box(x-.76,1.54,Z+.26,.22,.089,.026,flax);
    b.box(x-.7,1.91,Z+.26,.16,.2,.33,black);
    b.box(x-.7,1.91,Z+.48,.17,.16,.13,warm);
   }
   continue;
  }
  if(cell===MAT.GLASS&&!industrial&&(i+x0)%3===1){
    b.box(x,.53,Z+.214,1.12,.21,.25,rust);
    for(let j=-2;j<=2;j++){
      const u=x+j*.203;
      b.add(leaf,matrixAt(u,.774,Z+.241,.158,.136,.184),j%2?'#556535':'#30482b');
      b.add(leaf,matrixAt(u,.88+.058*Math.sin(i+j),Z+.273,.069,.065,.072),j%2?'#f5d890':'#c24235');
    }
  }
 }
 if(stall&&map.id!=='checkpoint'){
  const n=Math.min(17,Math.floor(W*1.8)),a=(W-1.52)/n;
  for(let j=0;j<n;j++){
   const x=X+(j-(n-1)/2)*a,c=j%2?flax:cloth;
   b.add(boxGeo,new THREE.Matrix4().makeRotationX(.31).scale(new THREE.Vector3(a+.006,.085,1.43)).setPosition(x,2.4,Z+.72),c);
   b.box(x,2.035,Z+1.387,a,.192,.084,c);
  }
  for(const s of pair)b.limb([X+s*(W/2-.88),2.06,Z+.12],[X+s*(W/2-.88),2.2,Z+1.39],.051,black);
 }
 if(industrial&&W>=12&&h>3.2){
   for(let j=-1;j<=1;j++){
    const x=X+j*W*.29;
    b.limb([x,h-.63,Z+.19],[x,h-.29,Z+.93],.052,black);
    b.box(x,h-.45,Z+.91,.74,.16,.35,black);
    b.box(x,h-.51,Z+.91,.63,.072,.31,warm);
   }
 }
}
export function moorings(b){
 for(const [lo,hi,z,side] of [[4,81,11,-1],[96,148,31,1],[86,155,54,-1],[160,181,11,-1],[224,253,11,-1]]){
   for(let x=lo;x<hi;x+=6){
    if(z===31&&((x>=100&&x<=115)||(x>=116&&x<=121)))continue;
    const y=z+side*.31;
    b.add(tire,matrixAt(x,-.22,y,1,1,1),black);
    for(const s of pair)b.limb([x+s*.28,.12,z],[x+s*.16,.026,y],.047,zinc);
    if(x%4<2){
      for(let j=0;j<3;j++)b.add(rope,matrixAt(x+.82,.08+.062*j,z-side*.32,1-.08*j,1,1-.08*j),j===2?'#a78355':'#826443');
      b.limb([x+.83,.075,z-side*.69],[x+1.69,.07,z-side*.4],.064,'#9d804d');
    }
   }
 }
 // Life rings and chained service lines stay on the existing basin rail.
 for(const x of [184,220])for(const z of [17,37,55,65]){
    const s=x<202?-1:1;
    b.add(tire,matrixAt(x+s*.16,.73,z,.82,.82,.82,Math.PI/2),'#e8561c');
    for(const d of pair){
      b.box(x+s*.16,.65,z+d*.33,.226,.15,.17,flax);
      b.box(x+s*.16,.65+d*.33,z,.224,.16,.146,flax);
    }
    for(let i=0;i<4;i++){
      b.box(x-s*.12,-1.45+.32*i,z,.06,.128,.55,i%2?black:'#ece6d3');
    }
 }
}

// Baked marks are clipped to paved areas. Random appearance is tied to
// survey coordinates so a raid and its route chart show the same paint.
export function streetPaint(g,map,P){
 g.save();g.scale(P,P);clipRoads(g,map);
 function line(pts,c,w,d=[]){
  g.setLineDash(d);g.strokeStyle=c;g.lineWidth=w;g.beginPath();
  pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();
 }
 function stamp(text,x,y,turn,col,size){
   g.save();g.translate(x,y);g.rotate(turn);g.font='bold '+size+'px sans-serif';g.fillStyle=col;g.textAlign='center';g.fillText(text,0,0);g.restore();
 }
 const yellow='#f4bf54c9',cream='#ede8d0c9';
 if(map.id==='checkpoint'){
   for(const x of [49,82,118]){
    g.fillStyle=cream;
    for(let j=0;j<9;j++)g.fillRect(x,68.94+.82*j,2.84,.383);
   }
   for(let j=0;j<8;j++){
     const z=55+j*4;
     stamp('0'+(j+1),145,z,0,cream,1.68);
     stamp('STOP',183,z,0,cream,1.09);
     line([[185.1,z-1.77],[185.1,z+.69]],cream,.18);
   }
   for(const [x,z] of [[58,46],[73,49],[55,73],[88,70],[112,75],[30,70],[124,72]]){
    g.fillStyle='#252831';g.beginPath();g.arc(x,z,.42,0,6.284);g.fill();
    for(let i=-2;i<=2;i++)line([[x-.25,z+i*.11],[x+.25,z+i*.11]],'#8d8e89',.044);
   }
 }else{
   for(const {kind,points,r} of roadLayout(map))if(kind==='road'){
     const axis=points.map(([x,z])=>[x+.5,z+.5]);
     line(axis,'#0f17202c',r*1.58);
     line(axis,'#e7d7a99a',.136,[2.4,2.7]);
   }
   // Worn concrete, a slotted drain and a hatched keep-clear strip
   // on either side of the Hall. Leave the two pedestrian entries open.
   for(const [x,y,s] of [[78,63.5,-1],[94,63,1]]){
     g.save();g.translate(x,y);g.scale(s,1);
     g.fillStyle='#746d60c3';g.fillRect(0,-3.8,5.1,7.6);
     for(const v of [-3.8,0,3.8])line([[0,v],[5.1,v]],'#30282064',.07);
     line([[2.8,-3.8],[2.8,3.8]],'#332e2ae3',.32);
     line([[2.8,-3.8],[2.8,3.8]],'#a19989bd',.26,[.083,.14]);
     for(const v of [-3.3,-2.4,1.6,2.5])line([[1,v],[2,v+.8]],yellow,.22);
     line([[4.7,-3.1],[4.7,3.1]],cream,.16);
     g.restore();
   }
   // Low ballast beneath the raised Freight rails. Leave a gap in the
   // shoulder every few metres and keep the steel in the 3D rail batch.
   for(const {kind,points} of map.land.lines)if(kind==='rail'){
     const track=points.map(([x,z])=>[x+.5,z+.5]);
     line(track,'#70624c59',3.92,[1.39,.58,2.72,.38]);
     line(track,'#28292570',3.28);
     line(track,'#5648338c',2.57,[.57,.57]);
   }
   for(const x of [183,221])for(const [y,n] of [[13,14],[32,11],[48,19]]){
    for(let j=0;j<n;j++)line([[x-.48,y+j],[x+.48,y+j+.57]],j%2?yellow:'#312e26dd',.61);
   }
   for(const [x,z,t] of [[183,30,'A1'],[183,46,'A2'],[221,30,'B1'],[221,46,'B2']])stamp(t,x,z,0,cream,1.21);
   for(const x of [20,30,40,50,60]){
     for(const z of [14,23,32])line([[x,z+1.5],[x,z],[x+2,z]],yellow,.16);
   }
   for(const x of [91,122,137,148])line([[x,29.6],[x+4,29.6]],cream,.24);
 }
 g.restore();
}
