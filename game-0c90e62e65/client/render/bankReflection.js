import * as THREE from '../../node_modules/three/build/three.module.js';
import {MAT} from '../../shared/sim/materials.js';
import {heightAt} from '../../shared/world/maps/grades.js';

// Narrow slices catch the coping and both rails. Above these, only the
// silhouettes of the piers, gables and crowns survive the broken reflection.
// Heights are measured from the deck, not the recessed pool in Redwater.
export const slices=[.04,.49,1.04,1.93,3.05,4.42,6.12];
const scale=2;
const masonry=new Map([
  [MAT.CONCRETE,[68,69,66]], [MAT.BRICK,[72,40,28]],
  [MAT.SHEET,[35,51,59]], [MAT.PLYWOOD,[76,57,34]]
]);

// Bake only fixed outdoor features. The input builder is structures(map),
// before the floor and its furnishings are batched. Never read the scene,
// a frame buffer, interior contents, door state, pickups, or character lists.
export function bankField(map,structures){
  const {w,h,id}=map, floor=map.floors[0], cells=floor.walls.cells;
  const W=w*scale,H=h*scale,area=W*H;
  const bytes=new Uint8Array(4*area*slices.length);
  function put(i,j,k,r,g,b){
    if(i<0||j<0||i>=W||j>=H)return;
    const a=4*(k*area+j*W+i);
    bytes[a]=r;bytes[a+1]=g;bytes[a+2]=b;bytes[a+3]=255;
  }
  // The Quarry's pool lies far below the ground, behind a rock face that is not in here. Without it a tree up on the rim was
  // mirrored alone in the middle of the water, about as big as a person. So only its bridge shows there.
  const sunken=id==='quarry';
  // Only opaque boundary tiles of the ground-floor building envelope.
  for(const q of sunken?[]:map.zones||[]){
    if(q.openAir||q.z)continue;
    for(let y=q.y0;y<=q.y1;y++)for(let x=q.x0;x<=q.x1;x++){
      if(x!==q.x0&&x!==q.x1&&y!==q.y0&&y!==q.y1)continue;
      const c=masonry.get(cells[y*w+x]);
      if(!c)continue;
      const base=heightAt(map,x+.5,y+.5), high=base+3.3*(q.floors||1);
      for(let k=0;k<slices.length;k++)if(slices[k]>=base&&slices[k]<high)
        for(let i=0;i<scale;i++)for(let j=0;j<scale;j++)put(x*scale+i,y*scale+j,k,...c);
    }
  }
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=y*w+x;
    if(sunken||cells[i]!==MAT.TREE)continue;
    const base=heightAt(map,x+.5,y+.5);
    const size=1.01+.29*Math.sin(i*9.37);
    for(let k=0;k<slices.length;k++){
      const t=(slices[k]-base)/size;
      if(t<0||t>6.9)continue;
      const crown=t>1.5, radius=crown?size*(1.49-.17*(t-2)):.25;
      for(let a=-3;a<3;a++)for(let b=-3;b<3;b++){
        const d=(a+.5)**2+(b+.5)**2;
        if(crown?d>(radius*scale)**2+.66*Math.sin(i+a*23+b*4):a||b)continue;
        put(x*scale+1+a,y*scale+1+b,k,crown?10:27,crown?26:19,crown?17:12);
      }
    }
  }
  // Bridge leaves and the harbour's fixed quay walls, bollards and moored
  // hulls use the art's actual vertex colours, including gaps between posts.
  const spans=map.land?.spans||[];
  function publicBank(x,z){
    if(id==='freight')return x>=82&&x<160&&z>=10.5&&z<54.5;
    for(const span of spans)if(x>=span[0]-1&&x<=span[1]+1&&Math.abs(z-span[2]-.5)<span[3]+1.6)return true;
    return false;
  }
  const {p,i,c}=structures;
  const tint=(a,b,d)=>Math.min(202,Math.round(85*(c[a]+c[b]+c[d])));
  const count=spans.length||id==='freight'?i.length:0;
  for(let t=0;t<count;t+=3){
    const a=i[t]*3,b=i[t+1]*3,d=i[t+2]*3;
    if(!publicBank(p[a],p[a+2])||!publicBank(p[b],p[b+2])||!publicBank(p[d],p[d+2]))continue;
    if(Math.max(p[a+1],p[b+1],p[d+1])<-.22||Math.min(p[a+1],p[b+1],p[d+1])>7)continue;
    // Sample the projected triangle on a barycentric lattice. A half-metre
    // voxel is wider than a cable, softened by linear filtering at runtime.
    let extent=0;
    for(let j=0;j<3;j++)extent=Math.max(extent,Math.max(p[a+j],p[b+j],p[d+j])-Math.min(p[a+j],p[b+j],p[d+j]));
    const n=Math.max(1,Math.ceil(extent*scale));
    const red=tint(a,b,d),green=tint(a+1,b+1,d+1),blue=tint(a+2,b+2,d+2);
    for(let u=0;u<=n;u++)for(let v=0;v<=n-u;v++){
      const w0=n-u-v;
      const y=(p[a+1]*w0+p[b+1]*u+p[d+1]*v)/n;
      if(y<-.22||y>7)continue;
      let k=0;
      while(k+1<slices.length&&y>(slices[k]+slices[k+1])*.5)k++;
      const x=(p[a]*w0+p[b]*u+p[d]*v)/n;
      const z=(p[a+2]*w0+p[b+2]*u+p[d+2]*v)/n;
      put(Math.floor(x*scale),Math.floor(z*scale),k,red,green,blue);
    }
  }
  const atlas=new THREE.DataArrayTexture(bytes,W,H,slices.length);
  atlas.minFilter=atlas.magFilter=THREE.LinearFilter;
  atlas.needsUpdate=true;
  return atlas;
}

export const bankReflection=/* glsl */`
#ifdef BANK_REFLECTION
  // Project from the real water plane (including the moving dry dock).
  // The existing animated normals break the silhouettes. Suppress off-map
  // clamping and require direct sight at the source AND the receiver.
  float receiver=smoothstep(.50,1.36,vFaceUV.x)*smoothstep(.23,.84,min(seen.r,seen.g));
  if(receiver>.001 && uSurvey<.5 && reflectedRay.y>.2){
    const float levels[${slices.length}]=float[${slices.length}](${slices.join(',')});
    vec2 slope=mix(-eye.xz/max(.3,eye.y),reflectedRay.xz/max(.3,reflectedRay.y),.47);
    vec3 silhouette=vec3(0.);
    float amount=0.;
    for(int i=0;i<${slices.length};i++){
      float height=levels[i]-vW.y;
      if(height<=0.)continue;
      vec2 at=vW.xz+slope*height;
      if(any(lessThan(at,vec2(.5)))||any(greaterThan(at,uSize-.5)))break;
      vec4 shape=textureLod(uBankShape,vec3(at/uSize,float(i)),0.);
      if(shape.a<.04)continue;
      vec2 source=sight(at);
      float allowed=smoothstep(.23,.84,min(source.r,source.g));
      float weight=(1.-amount)*allowed;
      silhouette+=weight*shape.rgb;
      amount+=weight*shape.a;
      if(amount>.95)break;
    }
    // Redistribute the existing sky return. Never add a second highlight
    // or lift a silhouette in darkness. Atlas colours are premultiplied.
    vec3 pigment=silhouette*(.21+.37*skyLum)*open*(1.-.95*uNight);
    float share=.89*receiver;
    env+=share*(pigment-env*amount);
    outgoingLight-=share*amount*bounce*(.13+grazing*grazing);
  }
#endif
`;
