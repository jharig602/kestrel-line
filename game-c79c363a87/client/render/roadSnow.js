import {RGFormat} from '../../node_modules/three/build/three.module.js';
import {getRail} from '../../shared/world/maps/cordon.js';
import {roadLayout,roadKnots,roadSurface} from './roadLayout.js';

// Work in survey coordinates (integer knots are cell centres). Use the
// union before feathering so two branches cannot build a bank across a T.
function distanceField(w,h,roads){
  const edge=new Float32Array(w*h).fill(Infinity);
  for(const line of roads){
    const path=roadKnots(line);
    for(let j=1;j<path.length;j++){
      const [a,b,r]=path[j-1],[u,v,s]=path[j],dx=u-a,dy=v-b;
      const d2=dx*dx+dy*dy, reach=Math.max(r,s)+2;
      const x0=Math.max(0,Math.ceil(Math.min(a,u)-reach)),x1=Math.min(w-1,Math.max(a,u)+reach);
      const y0=Math.max(0,Math.ceil(Math.min(b,v)-reach)),y1=Math.min(h-1,Math.max(b,v)+reach);
      for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
        const t=d2?Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/d2)):0;
        const d=Math.sqrt((x-a-t*dx)**2+(y-b-t*dy)**2)-r-(s-r)*t;
        const i=y*w+x;
        if(d<edge[i])edge[i]=d;
      }
    }
  }
  return edge;
}

// The original red channel is also used for summer grass and rain.
// Pack a winter-only green channel once, after ballast and before upload.
export function snowShoulders(map,z,texture){
  if(z || map.light==='dark' || !map.land?.lines)return;
  const roads=roadLayout(map).filter(l=>l.kind==='road');
  if(!roads.length)return;
  const {w,h}=map.floors[0],surface=roadSurface(map,z);
  const edge=distanceField(w,h,roads),snow=texture.image.data;
  const data=new Uint8Array(snow.length*2);
  for(let i=0;i<snow.length;i++)data[2*i]=data[2*i+1]=snow[i];
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
    const i=y*w+x,d=edge[i];
    if(d< -1.3 || d>1.95 || surface[i]>1 || !snow[i])continue;
    if(map.id==='resort' && x>=45 && x<76 && y>=90 && y<107)continue;
    // Ignore the interiors of adjacent paved courtyards and preserve
    // sidings, which have their own tighter falloff around the sleepers.
    if(map.id==='checkpoint' && x>=117 && Math.abs(y-getRail(x))<=3.1)continue;
    let verge=false,road=false;
    for(const j of [i-w-1,i-w,i-w+1,i-1,i,i+1,i+w-1,i+w,i+w+1]){
      verge ||= surface[j]===0;
      road ||= surface[j]===1;
    }
    if(!verge || !road)continue;
    // A windrow with long, irregular scallops. Fine grains and relief
    // are supplied by the existing world-space snow shader.
    const drift=.24*Math.sin(.47*x+.33*y)+.14*Math.cos(.69*y-.22*x);
    const t=Math.max(0,Math.min(1,(d+.99+drift)/2.64));
    const bank=40+215*t*t*(3-2*t);
    data[2*i+1]=Math.round(Math.max(snow[i]===105?105:40,bank));
  }
  texture.image.data=data;
  texture.format=RGFormat;
}
