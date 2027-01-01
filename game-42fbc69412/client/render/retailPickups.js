// Cap the underside and wind the visible rim toward +Z. Each row carries
// height, radius, finish colour, optional minor radius and centre offset.
import {surveyTools} from './surveyPickups.js';
import {centrePickup} from './reservePickups.js';
export function vessel({face,join},profile,n=16,x=0,y=0,finish='satin'){
 let last;
 for(const [z,r,col,b=r,dy=0] of profile){
   const rim=Array.from({length:n},(_,i)=>{
     const a=i*2*Math.PI/n;
     return [x+r*Math.cos(a),y+dy+b*Math.sin(a),z];
   });
   if(last)join(last,rim,col,finish);else face([...rim].reverse(),col,finish);
   last=rim;
 }
 face(last,profile.at(-1)[2],finish);
}
export function stroke(k,pts,z,width,depth,col,finish){
 for(let i=1;i<pts.length;i++)k.tape(...pts[i-1],...pts[i],z,width,depth,col,finish);
}
// One scale and pose per model. Only the floor pose is applied here. The
// supply renderer also reads the unscaled faces for merchandise portraits.
export function retailPickup(group,id){
 if(!Object.hasOwn(group,id))return null;
 const [,heading,illustrate,pitch]=group[id];
 const k=surveyTools();
 illustrate(k,id);
 return centrePickup(k,heading,pitch);
}
