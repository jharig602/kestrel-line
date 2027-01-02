// The street-facing trim, signs and roof equipment leave with the same lid
// as their parent room. All coordinates are metres above the local deck.
import {THREE as T,matrixAt} from './surface.js';
const dial=new T.CylinderGeometry(.5,.5,1,24).rotateX(Math.PI/2);
const stack=new T.CylinderGeometry(.45,.5,1,12);
const clay='#793936',iron='#293333',tin='#707c79',limestone='#cfc2a3',glass='#445860',brass='#b69150';
const works={
  dorm:['barracks',3],union:['copper',2],garage:['monitor',3],registry:['clock',1],
  bakehouse:['stove',2],stores:['monitor',2],chemist:['aid',1],print:['lights',3],
  laundry:['lights',2],mail:['copper',1],'watch-house':['mast',1],tavern:['stove',1],
  comms:['mast',3],bank:['clock',1],pumps:['vents',2],boiler:['stack',2],
  northpost:['watch',1],southpost:['watch',2],westpost:['watch',3],eastpost:['watch',4]
};
export function garrisonHouse(source,q,x,z,w,d,eave,pitch){
 const b=source.bits,[kind,n]=works[q.id];
 const top=eave+pitch, front=z+d/2, gate=kind==='watch';
 const width=Math.min(w*.68,Math.max(3.2,q.name.length*.33));
 const accent=gate?'#3f5056':kind==='aid'?'#466961':clay;
 const lintel=eave>3?2.08:1.97;
 for(const side of [-1,1]){
  // Dressed corner blocks, drainpipes and copper gutter straps.
  const X=x+side*(w/2-.24);
  for(let y=.07;y<eave-.36;y+=.55){
   b.box(X,y,front,.48,.24,.14,limestone);
   b.box(X+side*.143,y+.26,front,.22,.24,.14,limestone);
  }
  b.box(X-side*.52,.12,front+.13,.105,eave-.3,.11,tin);
  for(let y=.22;y<eave-.2;y+=1.7)b.box(X-side*.52,y,front+.13,.133,.057,.15,iron);
  b.box(x+side*(width/2+.09),lintel-.025,front+.45,.155,.6,.15,brass);
 }
 b.box(x,lintel+.43,front+.26,width+.35,.08,.8,iron);
 if(kind==='clock'||kind==='copper'||gate){
  const high=kind==='clock'?2.33:1.34,r=kind==='clock'?1.52:1.06;
  b.box(x,top-.65,z,2*r,high+.65,2*r,limestone);
  for(let i=0;i<6;i++)b.box(x,top+high+i*.19,z,2*r+.51-i*r*.31,.2,2*r+.51-i*r*.31,i===0?iron:'#425c59');
  for(const s of [-1,1]){
   b.box(x+s*(r-.11),top-.03,z+r,.2,high,.14,clay);
   b.box(x+s*r,top+.14,z,.055,high-.27,1.17,iron);
   for(let j=.23;j<high;j+=.24)b.box(x+s*r,j+top,z,.18,.055,1.2,tin);
  }
  if(kind==='clock'){
   const h=top+high*.5;
   for(const [D,c,p] of [[1.98,iron,.06],[1.77,limestone,.115]])b.add(dial,matrixAt(x,h,z+r+p,D,D,.1),c);
   for(let i=0;i<12;i++)b.box(x+.76*Math.sin(i*Math.PI/6),h+.76*Math.cos(i*Math.PI/6)-.046,z+r+.18,.06,.105,.04,iron);
   for(const [u,v] of [[.49,.47],[-.42,.13]])b.limb([x,h,z+r+.21],[x+u,h+v,z+r+.21],.07,iron);
  }else{
   for(let j=0;j<(gate?n:3);j++)b.box(x+(j-((gate?n:3)-1)/2)*.34,top+.22,z+r,.19,.86,.08,accent);
  }
 }else if(kind==='mast'){
  const H=2.5+n*1.4;
  b.box(x,top-.22,z,.16,H+.22,.16,iron);
  for(let i=0;i<n;i++){
   const h=top+H-.51-i*.7;
   b.box(x,h,z,2.8-i*.32,.09,.09,tin);
   for(const s of [-1,1])b.limb([x+s*1.26,h,z-.63],[x+s*1.26,h,z+.63],.065,tin);
  }
  for(const s of [-1,1])b.limb([x,top+H*.71,z],[x+s*3,top,z],.023,iron);
  b.box(x,top+H,z,.17,.24,.17,'#d45939');
 }else if(kind==='monitor'||kind==='lights'||kind==='barracks'){
  for(let i=0;i<n;i++){
   const X=x+((i+.5)/n-.5)*w,L=w/n*.69;
   b.box(X,top-.5,z,L,1.15,2.02,iron);
   for(const s of [-1,1])for(let j=0;j<5;j++)
    b.box(X+(j-2)*L*.187,top+.04,z+s*1.01,L*.168,.51,.065,kind==='barracks'?tin:glass);
   b.box(X,top+.64,z,L+.32,.13,2.3,kind==='barracks'?clay:tin);
  }
 }else if(kind==='aid'){
  b.box(x,top-.12,z,2.5,.25,2.5,accent);
  for(const side of [false,true])b.box(x,top+.13,z,side?.56:1.86,.05,side?1.86:.56,limestone);
 }else for(let i=0;i<n;i++){
  const X=x+(i-(n-1)/2)*2.32,H=kind==='stack'?3.85:kind==='vents'?.92:1.9;
  b.box(X,top-.54,z,1.38,.73,1.38,iron);
  b.add(stack,matrixAt(X,top+H/2,z,.96,H,.96),kind==='stove'?clay:tin);
  for(const h of [.22,H-.2,H])b.add(stack,matrixAt(X,top+h,z,1.06,.11,1.06),iron);
 }
 return {...source,sign:[q.name.toUpperCase(),x,lintel,front+.57,width,.43,accent]};
}
