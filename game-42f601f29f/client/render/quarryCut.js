// One contour per bed, continuous under the belt. Heights and recession
// depend on the shared rim corner, never on which bank cell we came from.
// Positive recession tapers the ellipse inward without pinching inside bends.
import {THREE} from './surface.js';
const beds=[
 // depth, inward run, bedding amplitude, exposed stone
 [0,0,0,0xac947c],[.96,.44,.15,0x997254],[1.24,.53,.15,0x714e36],
 [3.12,.92,.63,0xb99a79],[3.36,2.04,.63,0x8c6f58],
 [5.53,2.48,.52,0x97745e],[5.78,2.56,.52,0x614539],
 [7.24,2.94,.45,0x7b6251],[7.46,3.79,.45,0xa08263],
 [9.81,4.26,.62,0x84614a],[10.09,4.33,.62,0x654f42],
 [11.67,4.73,.21,0x665447],[12.13,4.87,.12,0x484541],
 [12.42,5.04,.06,0x38413a],[12.91,5.32,0,0x232f32]
].map(([h,r,a,c])=>[h,r,a,new THREE.Color(c)]);
// Tag exposed stone as granite. Its mineral grains, fissures and wet
// response already live in the shared prop batch.
const uv=Array(4).fill([55*4+.5,.5]);
// Use one visual edge for the floor, the soil cap and the rock beneath it.
// Keep every adjusted vertex within its half-tile, including sharp bends.
export function quarryLip(x,z,relax){
 const [dx,dz]=relax(x,z);
 const scale=.396/Math.max(.396,Math.hypot(dx,dz));
 return [x+dx*scale,0,z+dz*scale];
}
function contour([x,,z],relax,top){
 const fold=Math.sin(x*.133+z*.094)*.68+.32*Math.cos(z*.223-x*.056);
 // Below the lip the benches follow a rounded
 // contour, with a short break in strike wherever the rock has sheared.
 const [dx,dz]=relax?relax(x,z):[0,0];
 const u=x+dx,v=z+dz;
 const seam=Math.sin(.38*u-.71*v)+.48*Math.sin(1.13*u+.65*v);
 const slip=Math.max(0,1-Math.abs(seam)*2.3);
 const erosion=.86+.13*Math.sin(u*.169-v*.113)+.07*Math.cos(u*.408+v*.415);
 return beds.map(([h,r,a])=>{
   if(!h)return top||[x,0,z];
   const fault=.17*Math.sin(.79*u+.22*v+1.33*r)-.21*slip;
   const run=r*erosion+Math.min(1,r)*fault;
   const blend=Math.min(1,h*.82);
   return [x+dx*blend+(102.5-u)*run/43,-h+(fold-.46*slip)*a,
           z+dz*blend+(80.5-v)*run/32];
 });
}
export function quarryCut(b,left,right,scatter,relax,lipA,lipB){
 const a=contour(left,relax,lipA),d=contour(right,relax,lipB);
 const wash=1+.12*Math.sin(.76*left[0]+.54*left[2])+.09*Math.sin(left[2]*2-left[0]);
 const v=new THREE.Vector3(),w=new THREE.Vector3(),n=new THREE.Vector3();
 for(let j=1;j<a.length;j++){
   const p=a[j],q=d[j],u=a[j-1];
   v.fromArray(q).sub(n.fromArray(p));w.fromArray(u).sub(n);
   n.crossVectors(v,w).normalize();
   // Interrupt the rust-coloured bands with sloping limestone lenses.
   const lens=.5+.5*Math.sin(.39*p[0]+.57*p[2]+.71*p[1]+1.3*wash);
   const c=beds[j][3].clone().lerp(beds[3][3],.27*lens).multiplyScalar(wash);
   b.quad(p,q,d[j-1],u,n.toArray(),uv,c.toArray(),c.multiplyScalar(1.14).toArray());
   if(j===4||j===8||j===14)scatter(j,p,q);
 }
}
