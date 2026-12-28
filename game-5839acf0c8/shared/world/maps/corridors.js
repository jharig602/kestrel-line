import { districts } from './railbeds.js';

// Clearings are north-up. Road geometry uses survey coordinates until Millrace turns.
export const fields={
   checkpoint:[[185,296,20,18],[423,115,20,16],[529,45,21,18]],
   freight:[[241,313,21,18],[538,307,16,15],[734,307,21,18]],
   mill:[[136,29,16,12],[264,266,22,18],[289,497,18,16]],
   blackpine:[[291,45,19,18],[491,45,20,15],[660,45,21,18]],
   resort:[[273,45,21,18],[485,418,21,17],[697,45,20,18]],
   quarry:[[267,38,18,16],[405,38,17,16],[537,45,21,20]],
   relay:[[255,314,20,18],[302,565,19,18],[467,489,19,15]],
   tunnels:[[187,185,7,5],[272,30,7,5],[345,84,7,5]]
 };
export const corridors=Object.fromEntries(Object.entries(districts).map(
  ([id,plan])=>[id,{...plan,fields:fields[id]}]
));

// Distance to the centreline, used by both placement and the ground texture.
export function roadMask(id,w,h){
  const {roads,rail}=corridors[id], mask=new Uint8Array(w*h);
  for(const path of [...roads,...(rail?[rail]:[])])for(let i=1;i<path.length;i++){
    const [x,y]=path[i-1], [u,v]=path[i],a=u-x,b=v-y,r=path===rail?2.2:3.7;
    for(let j=Math.max(1,Math.min(y,v)-7);j<Math.min(h-1,Math.max(y,v)+7);j++)
      for(let k=Math.max(1,Math.min(x,u)-7);k<Math.min(w-1,Math.max(x,u)+7);k++){
        const t=Math.max(0,Math.min(1,((k+.5-x)*a+(j+.5-y)*b)/(a*a+b*b)));
        const d=(k+.5-x-a*t)**2+(j+.5-y-b*t)**2;
        if(d<=(r+3)**2)mask[j*w+k]=Math.max(mask[j*w+k], d<=r*r?2:1);
      }
  }
  return mask;
}
