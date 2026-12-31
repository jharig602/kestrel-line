import {basinField} from './basinField.js';
import {MAT} from '../../shared/sim/materials.js';

// A static height and colour proxy per map tile. No characters, pickups,
// door state, or hidden room images enter the reflection. The source grid
// is read once during level installation. RGB is linear, alpha is height.
export function mirrorField(T,map){
  const cells=map.floors?.[0]?.walls?.cells;
  if(!cells||map.light==='dark'||map.id==='practice')return null;
  const w=map.w,h=map.h;
  const pixels=new Uint8Array(w*h*4);
  const colors={
    [MAT.CONCRETE]:[61,65,67,81],[MAT.BRICK]:[62,33,23,81],
    [MAT.ROCK]:[38,36,35,46],[MAT.SHEET]:[30,44,56,78],
    [MAT.PLYWOOD]:[72,54,32,35],[MAT.TREE]:[8,21,16,184],
    [MAT.TALL]:[49,42,31,43],[MAT.SNOWBANK]:[116,137,154,18]
  };
  for(let i=0;i<w*h;i++){
    const c=colors[cells[i]];
    if(c)pixels.set(c,4*i);
  }
  for(const q of map.zones||[]){
    if(q.openAir||q.z||!Number.isFinite(q.x0+q.y0+q.x1+q.y1))continue;
    for(let y=q.y0;y<=q.y1;y++)for(let x=q.x0;x<=q.x1;x++){
      if(x<0||x>=w||y<0||y>=h)continue;
      const i=(x+y*w)*4;
      if(pixels[i+3]===81||pixels[i+3]===78)pixels[i+3]=Math.min(250,74*(q.floors||1));
    }
  }
  basinField(map,pixels);
  const tex=new T.DataTexture(pixels,w,h,T.RGBAFormat);
  tex.minFilter=tex.magFilter=T.LinearFilter;tex.needsUpdate=true;
  return tex;
}

export const fillBasins=/* glsl */`
#ifdef GROUND
if(uStorey==0. && kWater>.001){
  // Raising the water line connects separate hollows. The shoreline is
  // darker than its bed and carries a slim edge of reflected skylight.
  vec4 catchment=texture2D(uReflection,vW.xz/uSize);
  float drain=catchment.r*(1.-smoothstep(.002,.12,catchment.a));
  // A flat stretch of road drains between showers. The low aggregate
  // and the verge collect water first, especially in a sheltered hollow.
  float rut=1.-smoothstep(.28,.48,a.a);
  float shoulder=4.*asphalt*(1.-asphalt);
  float level=bed+.071*kWater+.21*(drain-.55)+.082*(mid-.5)
              +.058*shoulder+.055*rut-.064*(a.a-.42);
  float edge=smoothstep(.621,.674,level);
  float paint=smoothstep(.14,.42,max(marks.r,marks.g))*marks.a;
  float mask=kWater*(1.-.76*paint)*asphalt*smoothstep(.04,.46,drain);
  float pond=edge*mask;
  float darkRim=4.*edge*(1.-edge)*mask;
  a.rgb*=1.-.46*pond-.45*darkRim;
  a.rgb+=vec3(.043,.058,.064)*darkRim;
  kSlope*=1.-.92*pond;
  kPool=max(kPool*(1.-smoothstep(.0,.25,kWater)),pond);
  kRough=mix(kRough,.084,pond);
  kWater=pond;
}
#endif
`;

export const puddleReflection=/* glsl */`
#ifdef GROUND
if(kWater>.012 && uStorey==0. && seen.g>.01){
  // Project the reflected view from this fragment. Reflection height is
  // capped so sight through internal walls cannot be reconstructed.
  vec3 ray=reflect(-eye,kN);
  vec2 leanR=clamp(ray.xz/max(.35,ray.y),vec2(-1.2),vec2(1.2));
  vec2 at=vW.xz+kSlope*.32;
  vec3 skyR=mix(vec3(.052,.097,.154),vec3(.28,.39,.46),reflectedSky);
  skyR*=.96-.88*uNight;
  skyR+=vec3(.56,.66,.9)*uFront.w;
  vec3 mirror=skyR;
  vec3 glow=vec3(0.);
  for(int i=4;i>0;i--){
    float h=float(i)*1.32;
    vec2 sampleAt=at+leanR*h;
    vec2 uvR=sampleAt/uSize;
    vec4 item=texture2D(uReflection,uvR);
    float height=item.a*12.75;
    float silhouette=smoothstep(h-.41,h+.26,height);
    float reach=sight(sampleAt).g;
    vec4 bounce=texture2D(uLamp,uvR);
    mirror=mix(mirror,item.rgb*(.93-.79*uNight),silhouette*reach);
    glow+=bounce.rgb*(1.-bounce.a)*reach*(.07+.23*uStorm.w);
  }
  float angle=1.-clamp(dot(eye,kN),0.,1.);
  // Schlick reflectance for air/water. At gameplay angles almost all
  // the light comes through the water from the road bed beneath it.
  float fresnel=.02+.98*pow(angle,5.);
  float coverage=kWater*seen.g*open;
  outgoingLight=mix(outgoingLight,mirror,fresnel*coverage);
  outgoingLight+=min(glow,vec3(.46))*coverage*(.21+.49*fresnel);
}
#endif
`;

// Broken standing water in outdoor soil depressions. Soft beds soak
// more than asphalt, leaving vegetation and high ground above the water.
export const soakHollows=/* glsl */`
#ifdef GROUND
if((base==5. || base==0.) && uSettled.x>.018 && uStorey==0. && uYear.z<.92){
  vec4 tile=texture2D(uReflection,vW.xz/uSize);
  float damp=uSettled.x*(1.-texture2D(uLamp,vW.xz/uSize).a)*(1.-uYear.z)
             *smoothstep(.5,2.,uClimate.y)*(1.-smoothstep(.0,.12,tile.a));
  float poolField=.49*big+.36*mid+.15*scuff+.24*tile.r+.22*damp;
  float level=smoothstep(.83,.962,poolField)*(1.-marks.a*.83);
  kWater=.65*level*damp*smoothstep(.59,.88,tile.r)*smoothstep(.86,.99,kFace.y);
  a.rgb*=1.-.14*damp-.57*kWater;
  kRough=mix(kRough,.125,kWater);
  kSlope=mix(kSlope,vec2(.024,.013)*sin(vW.z*22.+vW.x*8.+uTime*3.)*uSky.z,kWater);
}
#endif
`;
