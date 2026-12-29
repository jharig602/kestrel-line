// Mount hardware on actual upward-facing slabs. Searching by local vertex
// bounds keeps fittings on their own object even after map batching.
import {THREE as T,matrixAt} from './surface.js';
const axle=new T.CylinderGeometry(.5,.5,1,10);
const sides=[-1,1];
const iron='#3c4648',steel='#97a19f',zinc='#798684',brass='#ba8748',black='#20292b';
function crown(b,start){
  const a=b.p,n=b.n;let y=-1;
  for(let i=start;i<a.length;i+=3)if(n[i+1]>.85)y=Math.max(y,a[i+1]);
  if(y<0)return;
  let l=Infinity,r=-Infinity,t=Infinity,z=-Infinity;
  for(let i=start;i<a.length;i+=3)if(Math.abs(a[i+1]-y)<.008&&n[i+1]>.85){
    l=Math.min(l,a[i]);r=Math.max(r,a[i]);t=Math.min(t,a[i+2]);z=Math.max(z,a[i+2]);
  }
  if(r-l<.14||z-t<.12)return;
  return {x:(l+r)*.5,z:(t+z)*.5,w:r-l,d:z-t,y};
}
export function industrial(b,start,id){
  const a=crown(b,start);
  if(!a)return;
  const {x,y,z,w,d}=a;
  const add=(u,v,l,h,t,c,k=5)=>{
    const q=b.uv.length;b.box(x+u,y-.006,z+v,l,h,t,c);b.finish(q,k);
  };
  const rivet=(u,v,r,h,c)=>{
    const q=b.uv.length;b.add(axle,matrixAt(x+u,y+h*.48,z+v,r,h,r),c,.16);b.finish(q,5);
  };
  if(/stone|deadfall|snowdrift|statue|fountain|stack|core$|anchor|paddle|bank|icefall|windfall|timber|shrine|bones/.test(id))return;
  // Raised grille on a powered unit, tied lattice on a shipping lid,
  // flange and valve on a tank. Never span disconnected roof peaks.
  const size=Math.min(w,d);
  if(size<.23){rivet(0,0,size*.45,.026,brass);return;}
  if(/tank|fuel|oil|pipes|drum|silo|water|steam|kiln|drill|valve|pump|hopper|tower|auger|chimney|transformer/.test(id)){
    const r=Math.min(.29,size*.36);
    rivet(0,0,2*r,.05,iron);rivet(0,0,1.55*r,.067,zinc);
    for(let i=0;i<6;i++)rivet(Math.cos(i*1.047)*r*.72,Math.sin(i*1.047)*r*.72,r*.17,.081,steel);
    add(0,0,r,.113,.044,brass);
  }else if(/cart|pallet|iso|stack|wagon|flat|railcar|spool|reel|crate|truck|tent|bag|canoe|sled|sleigh|hive/.test(id)){
    for(const s of sides){
      add(w*s*.278,0,.052,.028,d*.97,brass,39);
      add(w*s*.278,d*.271,.098,.047,.135,iron);
    }
    add(.04*w,-.12*d,Math.min(.28,w*.23),.022,Math.min(.19,d*.28),'#cab993',40);
  }else{
    const l=Math.min(.701,w*.62),t=Math.min(.581,d*.61);
    add(0,0,l,.026,t,black);
    for(let j=-3;j<=3;j++)add(0,j*t*.127,l*.91,.052,t*.057,zinc);
    for(const s of sides)add(s*l*.481,0,l*.061,.062,t,steel);
  }
}

// Eaves run along actual occupied tiles, including stepped footprints.
// Independent roof parts follow their building's cutaway.
export function edgeMetal(map,section,result){
  const {bits,skin}=result;
  if(!bits||!skin?.p.length)return result;
  const W=map.w,inside=new Set(section.tiles),heights=new Map();
  for(let i=0;i<skin.p.length;i+=3){
    const [x,y,z]=[skin.p[i],skin.p[i+1],skin.p[i+2]];
    const k=Math.round(x*2)+Math.round(z*2)*2*W;
    heights.set(k,Math.max(heights.get(k)??0,y));
  }
  const h=(x,z)=>heights.get(2*x+2*z*W);
  const warm=['resort','blackpine'].includes(map.id);
  const edge=warm?'#684636':result.steel?'#798483':'#625e5a';
  const start=bits.uv.length;
  for(const k of inside){
    const x=k%W,z=Math.floor(k/W);
    for(const s of sides)for(const along of [true,false]){
      if(inside.has(k+s*(along?W:1)))continue;
      const X=x+.5+(along?0:s*.5),Z=z+.5+(along?s*.5:0);
      const a=h(X-(along?.5:0),Z-(along?0:.5)),b=h(X+(along?.5:0),Z+(along?0:.5));
      const y=h(X,Z)??(a+b)*.5;
      if(!Number.isFinite(y)||y<1||Math.abs(a-b)>.29)continue;
      bits.box(X,y-.118,Z,along?1.004:.084,.128,along?.084:1.004,edge);
      if((x+z)%3===1){
        bits.box(X,y-.14,Z,along?.048:.106,.161,along?.106:.048,steel);
        if(section.q&&warm&&along&&(x+z)%9===1)
          bits.box(X,y-.284,Z,.129,.158,.185,'#583d26');
      }
    }
  }
  bits.finish(start,5);
  return result;
}
