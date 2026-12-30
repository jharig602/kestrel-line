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
const uv=Array(4).fill([.5,.5]);
function contour([x,,z]){
 const fold=Math.sin(x*.133+z*.094)*.68+.32*Math.cos(z*.223-x*.056);
 const erosion=.86+.12*Math.sin(x*.169-z*.113)+.06*Math.cos(x*.408+z*.415);
 return beds.map(([h,r,a])=>{
   const run=r*erosion;
   return [x+(102.5-x)*run/43,-h+fold*a,z+(80.5-z)*run/32];
 });
}
export function quarryCut(b,left,right,scatter){
 const a=contour(left),d=contour(right);
 const wash=1+.12*Math.sin(.76*left[0]+.54*left[2])+.09*Math.sin(left[2]*2-left[0]);
 const v=new THREE.Vector3(),w=new THREE.Vector3(),n=new THREE.Vector3();
 for(let j=1;j<a.length;j++){
   const p=a[j],q=d[j],u=a[j-1];
   v.fromArray(q).sub(n.fromArray(p));w.fromArray(u).sub(n);
   n.crossVectors(v,w).normalize();
   const c=beds[j][3].clone().multiplyScalar(wash);
   b.quad(p,q,d[j-1],u,n.toArray(),uv,c.toArray(),c.multiplyScalar(1.14).toArray());
   if(j===4||j===8||j===14)scatter(j,p,q);
 }
}
