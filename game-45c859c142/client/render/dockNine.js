import {THREE,Builder,matrixAt} from './surface.js';
import {dock} from '../../shared/world/maps/harbor.js';
const sign=[-1,1],iron='#32373b',gun='#505c63',steel='#9ca6a4',cream='#e6ddc4',rust='#923b20',red='#aa3820',black='#141e22',gold='#ffbc11',safety='#ef8d0c',glass='#123340';
const can=new THREE.CylinderGeometry(.5,.5,1,20);
const light=new THREE.Color().setRGB(5,2.6,.62);
const {x:X,gate,end,left,right,walks,posts}=dock;
export function plating(b,a,c,d,e,col){
 const p=new THREE.Vector3(...a);
 const n=new THREE.Vector3(...c).sub(p).cross(new THREE.Vector3(...d).sub(p)).normalize().toArray();
 const f=new THREE.Color(col).toArray();
 b.quad(a,c,d,e,n,[[0,0],[1,0],[1,1],[0,1]],f);
 b.quad(e,d,c,a,n.map(x=>-x),[[0,0],[1,0],[1,1],[0,1]],f);
}
export function dockWorks(b){
 // Recessed graving bed, drainage channels, keel and bilge blocks.
 b.box(X,-8.7,38.5,36.2,.7,59.2,'#776e62');
 for(let i=0;i<18;i++){
  const z=11.2+i*3.16;
  b.box(X,-7.98,z,35.9,.018,.063,'#463f39');
  if(i>=2&&i<16)for(const s of [-1,0,1]){
    b.box(X+s*5,-8,z,2.12,.92,1.43,'#544032');
    b.box(X+s*5,-7.08,z,1.93,.38,1.3,'#956941');
  }
 }
 for(const s of sign){
  const x=X+s*18;
  b.box(X+s*12,-7.96,38.5,1,.03,59,iron);
  for(let j=0;j<53;j++)b.box(X+s*12,-7.92,10+j*1.1,1.1,.04,.101,steel);
  for(let i=0;i<5;i++){
   const y=-8+1.6*i;
   b.box(x-s*(4-i)*.32,y,38.5,(4-i)*.64+.18,1.6,59.1,['#77695b','#94816b','#968370','#b3997b','#b5a38f'][i]);
   for(let j=0;j<15;j++)b.box(x-s*((4-i)*.64+.09),y,10+4*j,.055,1.6,.111,'#63584d');
  }
  for(const z of [21,52,60]){
   for(const t of sign)b.limb([x-s*.18,.6,z+t*.44],[x-s*3.1,-8,z+t*.44],.1,gold);
   for(let i=0;i<25;i++)b.box(x-s*(.23+i*.118),.49-.334*i,z,.12,.058,.86,steel);
  }
  for(const [a,c] of [[11,28],[31,44],[47,68]]){
   for(const h of [.43,.96])b.box(x,h,(a+c)*.5,.1,.1,c-a,gold);
   for(let i=a;i<=c;i+=1.5)b.box(x,0,i,.111,1.08,.11,iron);
  }
  // Guide towers straddle the threshold, outside the vessel clearance.
  b.box(x+s*.97,-8,10,2.14,12.5,2.2,gun);
  for(const t of sign)b.box(x+s*.97,-1,10+t*.98,2.2,5.4,.23,rust);
  b.box(x+s*.97,4.5,10,2.38,.36,2.54,cream);b.box(x+s*.97,4.86,10,.31,.42,.31,light);
  for(let j=0;j<8;j++)b.box(x+s*.97,j*.42,11.16,1.65,.17,.07,steel);
  // Two continuous north/south runways, each seated on three built-up columns.
  const u=X+21*s;
  for(const z of posts){
   b.box(u,0,z,2.88,.78,2.89,'#81776a');
   for(const t of sign)for(const q of sign)b.box(u+t*.63,.78,z+q*.71,.39,12.87,.39,gold);
   for(let j=0;j<6;j++){
    const h=.79+2.12*j;
    b.box(u,h,z,1.84,.22,1.94,safety);
    for(const t of sign){
     b.limb([u+t*.69,h,z-.7],[u+t*.69,h+2.12,z+.7],.21,gold);
     b.limb([u-.66,h,z+t*.71],[u+.66,h+2.12,z+t*.71],.19,gold);
    }
   }
   for(const t of sign)b.limb([u,10,z],[u,13.56,z+3.1*t],.4,gold);
  }
  for(const [h,w,r,c] of [[13.42,2,.28,safety],[13.7,1.24,1.04,gold],[14.74,1.79,.19,safety],[14.93,.27,.17,steel]])b.box(u,h,38.5,w,r,56,c);
  for(let j=0;j<28;j++)b.box(u,13.64,11+j*2,1.63,1.17,.12,safety);
  for(const z of [11,66])b.box(u,14.91,z,1.66,.68,.52,iron);
  b.box(u,15.09,37,2.49,.65,7.3,iron);
  for(const t of sign)b.box(u,15.26,37+2.29*t,2.87,.58,1.6,gold);
 }
 b.box(X,-8,68,36,8,.24,'#9d8976');
 for(let j=0;j<12;j++)b.box(185+j*3,-8,67.75,.57,8,.52,'#6d665c');
 // Twin transverse girders, cross travel trolley, reeving, spreader and cab.
 for(const s of sign){
  const z=37+s*2.22;
  b.box(X,15.72,z,44,1.87,1.03,gold);
  for(const h of [15.7,17.55])b.box(X,h,z,44.2,.18,1.54,safety);
  b.box(X,17.74,z,44,.13,.26,steel);
  for(let j=0;j<22;j++)b.box(181+j*2,15.84,z,.13,1.64,1.19,safety);
  b.box(X,18.61,z+s*.71,44,.085,.09,gold);
  for(let j=0;j<=22;j++)b.box(180+j*2,17.68,z+s*.71,.084,.94,.078,iron);
  for(const t of sign)b.limb([X-2+s*1.74,17.85,37+t*1.34],[X-2+s*1.41,8.12,37+t*.72],.089,black);
 }
 b.box(X-2,17.9,37,5.17,.61,5.87,gun);
 b.box(X-2,18.51,37,3.8,1.11,4.31,gold);
 b.box(X-2,8,37,3.47,.58,1.74,gold);
 for(let j=0;j<8;j++)b.box(X-3.48+j*.43,8.02,37,.21,.56,1.78,iron);
 b.box(186,12.81,39,2.55,2.9,2.98,gold);b.box(186,13.56,39,2.65,1.68,3.05,glass);
 for(const i of sign)for(const t of sign)b.box(186+i*1.31,13.51,39+t*1.52,.12,1.77,.12,cream);
 b.box(186,15.24,39,2.94,.17,3.42,cream);
 hull(b);
}
function hull(b){
 // Transverse stations taper into the stem. The underside lands on the blocks.
 const stations=[[12,.32],[12.85,5.9],[15,8.17],[24,8.34],[48,8.34],[58,8.18],[61,6.8],[64,3.42],[65.96,.08]];
 const shell=[[-6.72,.68],[-6.09,.84],[-4.12,.985],[-3.27,1],[-2.96,1],[-.18,1],[.05,1]];
 for(const s of sign)for(let i=1;i<stations.length;i++){
  const pt=(j,k)=>[X+s*stations[j][1]*shell[k][1],shell[k][0],stations[j][0]];
  for(let j=1;j<shell.length;j++)plating(b,pt(i-1,j-1),pt(i,j-1),pt(i,j),pt(i-1,j),['',rust,red,'#742d20',black,'#253942',cream][j]);
  const a=pt(i-1,6),c=pt(i,6);
  if(i<=2||i>=6){
   plating(b,a,c,[X,.05,c[2]],[X,.05,a[2]],rust);
   for(const h of [.1,.93])b.limb([a[0],h,a[2]],[c[0],h,c[2]],.117,cream);
   b.box(a[0],0,a[2],.11,1.03,.11,steel);
  }
 }
 for(const s of sign){
  for(const z of [18,22,26,34,40,48,54,57])b.box(X+s*8.34,-3.23,z,.095,.51,.12,cream);
  for(const z of [59.5,61.3]){
   b.add(can,matrixAt(X+s*3,.51,z,1,.93,1),gun);
   b.add(can,matrixAt(X+s*3,1,z,1.29,.16,1.29),black);
  }
 }
 b.box(X,.05,62,.19,5,.19,cream);
 b.limb([196,1,59],[202,4.94,62],.047,black);b.limb([208,1,59],[202,4.94,62],.047,black);
 b.box(X,-6.69,12,1.2,6.72,.14,iron);
}
export function gateAssembly(mesh,skin,level){
 const gate=new Builder(),sea=new Builder(),ramps=new Builder();
 gate.box(X,-8,9.67,36.1,9.4,1.37,'#395564');
 for(let j=0;j<=18;j++)gate.box(left+j*2,-8,9.68,.25,9.64,1.89,gun);
 for(let j=0;j<5;j++)gate.box(X,-7+j*2,9.68,36,.25,2.05,steel);
 for(let j=0;j<9;j++)gate.limb([left+j*4,-6,10.62],[left+4+j*4,.94,10.62],.23,steel);
 gate.box(X,1.52,9.68,36,.31,2.17,gold);
 for(let j=0;j<30;j++)gate.box(left+.6+j*1.2,1.54,9.68,.55,.32,2.21,black,.16);
 for(const s of sign)for(const z of walks){
  const x=X+s*13,v=z+.5;
  ramps.box(x,-.37,v,10.38,.41,2.88,gun);
  for(let i=-11;i<=11;i++)ramps.box(x+i*.44,.04,v,.34,.031,2.75,steel);
  for(const t of sign){
   const q=v+t*1.4;
   for(const h of [-.31,.02,.57,1.12])ramps.box(x,h,q,10.47,.091,.11,h>0?gold:iron);
   for(let j=0;j<=8;j++){
    const u=x-5+j*1.25;
    ramps.box(u,-.24,q,.091,1.39,.11,gold);
    if(j<8)ramps.limb([u,j%2?1.1:.1,q],[u+1.25,j%2?.1:1.1,q],.081,steel);
   }
   for(const a of sign){
    ramps.box(x+4.72*a,.07,q,.71,.29,.35,black);
    ramps.add(can,matrixAt(x+4.72*a,1.3,q,.24,.22,.24),gold);
   }
  }
 }
 const water=[[184,0,68],[220,0,68],[220,0,9],[184,0,9]];
 sea.quad(...water,[0,1,0],Array(4).fill([3,6]),[1,1,1]);
 const g=mesh(gate,skin({},{grime:true})),r=mesh(ramps,skin({},{grime:true})),w=mesh(sea,skin({},{country:2}),{cast:false});
 level.dockCycle=t=>{
   const clamp=x=>Math.min(1,Math.max(0,x));
   const rise=clamp(t/.27),pump=t>=.82?1:clamp((t-.27)/.55),install=t>=1?1:clamp((t-.82)/.18);
   g.position.y=-10.05*(1-rise);g.visible=rise>0;g.updateMatrix();
   w.position.y=-.26-7.76*pump;w.visible=pump<1;w.updateMatrix();
   r.visible=install>0;r.position.y=8*(1-install);r.updateMatrix();
 };
 level.dockCycle(1);
}
