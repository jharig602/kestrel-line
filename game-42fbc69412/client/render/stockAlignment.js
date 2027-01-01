// Compute the chord through the two bogie pivots, not the rounded tiles
// occupied by a vehicle. The horizontal separation is solved in plan so
// both bogies of a rigid car stay on the centreline, even across a bend.
export function bogiePose(x,half,depth){
 let d=half;
 for(let i=0;i<5;i++){
  const dz=depth(x+d)-depth(x-d);
  d=half/Math.hypot(1,dz/(2*d));
 }
 const front=depth(x+d),back=depth(x-d);
 return {x,z:(front+back)/2,angle:-Math.atan2(front-back,2*d)};
}
export function railDepth(points,x){
 let i=1;
 while(i<points.length-1&&points[i][0]<x)i++;
 const [a,h]=points[i-1],[b,k]=points[i];
 return h+(k-h)*(x-a)/(b-a);
}
export function poseVertices(b,start,X,Z,{x,z,angle},lift=0){
 const c=Math.cos(angle),s=Math.sin(angle);
 for(let i=start;i<b.p.length;i+=3){
  const u=b.p[i]-X,v=b.p[i+2]-Z,a=b.n[i],n=b.n[i+2];
  b.p[i]=x+c*u+s*v;b.p[i+1]+=lift;b.p[i+2]=z-s*u+c*v;
  b.n[i]=a*c+n*s;b.n[i+2]=n*c-a*s;
 }
}
