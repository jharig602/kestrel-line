import {shopfront} from "./quayside.js";
// Architectural kit for the Cordon valley. Each shell belongs to its interior's cutaway.
import {THREE,Builder,FLOOR_H,matrixAt} from './surface.js';
import {MAT} from '../../shared/sim/materials.js';
const side=[-1,1],cream='#ebe0c8',iron='#3a3934',ridge='#ac5537',brass='#c38a49',night='#162531';
const pipe=new THREE.CylinderGeometry(.5,.5,1,14),cone=new THREE.CylinderGeometry(.16,.5,1,18);
const bulb=new THREE.Color().setRGB(5.1,2.1,.43);
const cold='#b4c2ca',brick='#85432d';
const tint=c=>new THREE.Color(c).toArray();
function roofPlane(b,a,c,d,e,col){
 const p=new THREE.Vector3(...a);
 const N=new THREE.Vector3(...c).sub(p).cross(new THREE.Vector3(...d).sub(p)).normalize();
 if(N.y<0){[a,e]=[e,a];[c,d]=[d,c];N.negate()}
 b.quad(a,c,d,e,N.toArray(),Array(4).fill([1,0]),tint(col));
}
function hip(s,b,x,z,w,d,h,r,c,g){
 const X=w*.5+.42,D=d*.5+.41,L=X-(g?.01:Math.min(X*.85,D*.76));
 for(const t of side){
   const a=[x-X,h,z+t*D],p=[x+X,h,z+t*D],q=[x+L,h+r,z],e=[x-L,h+r,z];
   roofPlane(s,a,p,q,e,c);
   b.limb(a,p,.16,iron,.22);
   const u=[x+t*X,h,z-D],v=[x+t*X,h,z+D],j=[x+t*L,h+r,z];
   roofPlane(s,u,v,j,j,c);
   for(const l of [u,v])b.limb(l,j,.115,c);
 }
 b.limb([x-L,h+r,z],[x+L,h+r,z],.2,c);
}
export function cordonHouse(map,{q,count}){
 const skin=new Builder(),bits=new Builder(),facade=new Builder(),panes=new Builder(),b=bits;
 const {id,x0,y0,x1,y1}=q,w=x1+1-x0,d=y1+1-y0,x=x0+w/2,z=y0+d/2;
 const print=id==='print',cin=id==='cinema',hall=id==='customs',church=id==='clockhouse';
 const works=['warehouse','bondhouse','scale','garage','coach','freightHouse','inspection','garage-row','motorpool'].includes(id);
 const camp=['isolation','bazaar','linden','warden','watch','trades','dogrun','wool'].includes(id);
 const height=FLOOR_H*count+(cin?2.33:works?1.6:hall?.83:.62);
 const k=x0*3+y0*11;
 const wall=cin?'#f2deaa':print?'#a24d30':hall?'#e0d6bf':works?['#955335','#bc734e','#ab6448'][k%3]:camp?'#ccc299':['#cfb495','#deb17e','#c48054','#ebe1c7','#c69978','#b58266','#cbc7af'][k%7];
 const trim=print?'#7a351f':cin?'#8e2524':works?'#383e40':camp?'#3d534f':hall?'#927e6b':['#5d3929','#874635','#475849'][k%3];
 if(!cin&&!hall)shopfront(map,q,b,height,works||print);
 const paint=print?facade:b;
 for(const s of side)for(const turn of [false,true]){
   const length=turn?d:w;
   const at=(u,y,o,a,h,l,c,G=b)=>G.box(x+(turn?s*(w/2+o):u),y,z+(turn?u:s*(d/2+o)),turn?l:a,h,turn?a:l,c);
   for(let j=0;j<length;j++){
     const index=(turn?y0+j:s<0?y0:y1)*map.w+(turn?s<0?x0:x1:x0+j);
     const u=j+.5-length*.5,mat=map.grid.cells[index],door=mat===MAT.OPEN;
     if(!door&&mat!==MAT.GLASS){
      at(u,0,.052,1.001,1.96,.18,wall,paint);
      at(u,0,.148,1.001,.37,.139,trim);
     }else if(door){
      at(u,1.97,.25,1.02,.17,.76,trim);
      if(works)for(let m=0;m<5;m++)at(u-.4+.2*m,1.83,.2,.2,.16,.1,m%2?iron:'#ebad36');
     }else{
      at(u,1.8,.07,1.16,.11,.23,cream);
      at(u,.66,.11,1.19,.1,.31,cream);
      if(!works&&!hall&&!print)for(const t of side)at(u+t*.66,.76,.12,.25,1.04,.11,trim);
     }
   }
   at(0,1.9,-.037,length+.2,height-1.87,.32,wall,paint);
   at(0,height-.18,.13,length+.37,.18,.36,cream);
   for(let j=0;j<=length;j+=print?4:length)at(j-length/2,.03,.105,.21,height-.05,.28,trim);
   for(let y=1;y<count;y++){
     const Y=y*FLOOR_H+.28,units=hall?Math.floor(length/1.45):Math.floor(length/2.75);
     at(0,Y-.39,.164,length+.48,.16,.32,cream);
     for(let j=0;j<units;j++){
       const u=(j+.5)*length/units-length*.5,A=hall?length/units-.095:print?1.74:1.18;
       at(u,Y-.075,.17,A+.17,1.54,.12,iron);
       at(u,Y,.24,A,1.37,.055,(j+7*y+k)%10===1?bulb:night,panes);
       at(u,Y-.135,.243,A+.26,.12,.39,cream);
       at(u,Y+.86,.28,A,.058,.057,cream);
       at(u,Y,.279,.064,1.37,.057,cold);
       if(!works&&!hall&&!print&&j%2===0){
        at(u,Y-.18,.57,1.9,.14,1.21,'#735648');
        for(const h of [.18,.69])at(u,Y+h,1.12,1.94,.05,.061,iron);
        for(let m=-3;m<=3;m++)at(u+.3*m,Y,1.11,.044,.7,.04,iron);
       }
     }
   }
   if(works||print){
     for(let j=1;j<length-1;j+=2)at(j+.5-length*.5,height-.89,.178,1.54,.46,.14,night,panes);
   }
 }
 if(cin||hall){
   skin.box(x,height,z,w,.1,d,hall?'#636664':'#4a5559');
   for(const a of side){
     b.box(x+a*w*.5,height,z,.23,.36,d+.31,cream);
     b.box(x,height,z+a*d*.5,w,.36,.21,cream);
   }
   if(hall){
    for(let j=0;j<4;j++)for(let l=0;l<3;l++)b.box(x-5+j*3.48,height+.14,z-2+l*1.37,3.18,.16,1.28,'#304452');
    for(const t of side)for(let j=0;j<4;j++)b.box(x+t*11.8,height+.95,z-.49+j*.32,2.28,.1,.14,iron);
   }
   for(const t of side){
    b.box(x+t*w*.32,height+.1,z,2.4,.74,1.59,cold);
    for(const m of side)b.add(pipe,matrixAt(x+t*w*.32+m*.59,height+.87,z,.89,.09,.89),iron);
   }
   if(cin){
     const Z=z+d/2;
     b.box(x,2.2,Z+.29,13.7,2.61,.5,'#e5cc9e');
     for(let j=-3;j<=3;j++){
      const ht=2.87-1.53*(j/3)**2;
      b.box(x+j*1.12,4.11,Z+.08,1.13,ht,.62,cream);
      b.box(x+j*1.12,4.11+ht,Z+.08,1.16,.123,.7,brass);
      b.box(x+j*1.12,4.36,Z+.42,.1,ht-.32,.11,brass);
     }
     b.box(x,2.21,Z+1.05,15.94,.32,2.6,trim);
     b.box(x,2.54,Z+1.05,15.94,.09,2.6,brass);
     b.box(x,2.63,Z+1.05,15.94,.07,2.6,trim);
     for(let j=-22;j<=22;j++)b.box(x+j*.34,2.24,Z+2.37,.105,.1,.088,bulb);
     for(const t of side)for(let j=0;j<3;j++)b.box(x+t*(6.45+j*.22),2.6,Z+.61,.14,2.1-.29*j,.21,trim);
   }else{
    b.box(x,2.16,y1+2.1,9.25,.34,3.1,'#485765');
    for(const t of side)b.box(x+t*4.37,0,y1+3.35,.13,2.17,.14,steel);
   }
 }else{
   const c=works?['#627986','#809099','#72777a'][k%3]:camp?'#66765c':print?'#464e50':['#9b4128','#bc6141','#575966','#99513d','#ba6643','#684737'][k%6];
   const n=print?3:id==='warehouse'?2:1;
   const rise=works?1.37:print?1.85:Math.min(3.6,d*.27);
   for(let j=0;j<n;j++){
     const depth=d/n,Z=y0+depth*(j+.5);
     hip(skin,b,x,Z,w,depth,height,rise,c,works||print);
     if(print||works&&w>16)for(let k=0;k<2;k++){
       const X=x+(k?1:-1)*w*.23;
       const h=height+rise*.5+.08, a=rise/(depth*.5+.41);
       const angle=Math.atan(a);
       for(let r=-2;r<=2;r++){
         const m=new THREE.Matrix4().makeRotationX(angle).scale(new THREE.Vector3(1.02,.09,Math.min(1.74,depth*.29))).setPosition(X+r*1.09,h,Z+depth*.25);
         b.add(new THREE.BoxGeometry(),m,r%2?'#abc6cd':'#748d99');
       }
     }
   }
   if(camp){
     for(const i of [-1,0,1])b.box(x+i*3.89,height+rise*.71,z+.57,.34,.92,.39,'#474e47');
   }
   if(!works&&!camp&&!print&&!church){
     const X=x+w*.26;
     b.box(X,height+.27,z-.93,.79,rise+.66,.83,brick);
     b.box(X,height+rise+.87,z-.93,1,.15,1.03,trim);
     for(const t of side)b.add(pipe,matrixAt(X+.22*t,height+rise+1.19,z-.93,.29,.39,.29),brick);
     if(w>=10&&k%3===0)for(const t of side){
       const X=x+t*w*.225,Z=z+d*.25;
       b.box(X,height+rise*.41,Z,1.51,1.17,1.44,cream);
       b.box(X,height+rise*.41+.12,Z+.729,.85,.81,.074,night);
       hip(skin,b,X,Z,1.24,1.39,height+rise*.41+1.17,.51,c,false);
     }
   }
   if(print){
     const X=x-w*.31,Z=z-d*.24;
     for(let j=0;j<14;j++){
       const r=1.43-.056*j;
       b.add(new THREE.CylinderGeometry(r-.056,r,1.08,18),new THREE.Matrix4().makeTranslation(X,height+.54+j*1.08,Z),j%4?'#95452a':'#7e3726');
       b.add(pipe,matrixAt(X,height+j*1.08,Z,2*r+.1,.09,2*r+.1),iron);
     }
     b.add(pipe,matrixAt(X,height+15.13,Z,1.66,.52,1.66),brick);
     b.add(pipe,matrixAt(X,height+15.42,Z,1.19,.05,1.19),'#1f2121');
   }
   if(church){
    const Z=z+3;
    b.box(x,height,Z,4.21,7.28,4.21,'#bc7950');b.box(x,height+7.28,Z,4.71,.38,4.71,cream);
    b.add(new THREE.ConeGeometry(3.41,9.85,8),new THREE.Matrix4().makeTranslation(x,height+12.55,Z),'#424858');
    b.box(x,height+17.15,Z,.117,1.65,.117,brass);
    for(const t of side){
      b.add(new THREE.CylinderGeometry(.88,.88,.14,24).rotateX(Math.PI/2),new THREE.Matrix4().makeTranslation(x,height+5.4,Z+t*2.13),cream);
      for(const l of [[.1,.56],[-.63,.21]])b.limb([x,height+5.4,Z+2.22*t],[x+l[0],height+5.4+l[1],Z+2.22*t],.083,iron);
    }
   }
 }
 return {skin,bits,facade,panes,vents:[],steel:works};
}
const steel='#868d91';
