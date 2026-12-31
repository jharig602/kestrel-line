import {RGBAFormat} from '../../node_modules/three/build/three.module.js';
import {MAT} from '../../shared/sim/materials.js';
import {DECK} from '../../shared/sim/deck.js';
import {bandAt} from '../../shared/world/border.js';

// The linear-filtered snow/shoulder atlas shares the floor's exact registration.
// B/A carry two diffuse reflectance weights (warm clay and cool zinc), never
// lighting from another tile. A shutter or a breaker needs no atlas rebuild.
const reflectance={
  [MAT.BRICK]:[242,7], [MAT.PLYWOOD]:[203,37],
  [MAT.SHEET]:[13,179], [MAT.CONCRETE]:[87,124]
};
export function bakeReturn(map,z,texture){
  const {walls,deck,w,h}=map.floors[z],n=w*h,src=texture.image.data;
  const stride=src.length/n,data=new Uint8Array(n*4);
  const cover=!z&&map.land?.coverCells;
  for(let i=0;i<n;i++){
    data[4*i]=src[stride*i];
    if(stride===2)data[4*i+1]=src[2*i+1];
    const dye=reflectance[walls.cells[i]];
    if(!dye || cover?.[i] || bandAt(walls,i%w,Math.floor(i/w)))continue;
    data[4*i+2]=dye[0];
    data[4*i+3]=dye[1];
  }
  // One hop only. Never propagate through a barrier, across an open doorway,
  // between floors or from props, vehicles or actors. Average at corners.
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
    const i=y*w+x;
    if(walls.cells[i]!==MAT.OPEN || deck[i]!==DECK.SOLID)continue;
    let warm=0,cool=0,count=0;
    for(const j of [i-w,i+w,i-1,i+1]){
      if(!reflectance[walls.cells[j]])continue;
      warm+=data[j*4+2];
      cool+=data[j*4+3];
      count++;
    }
    if(!count)continue;
    const scale=count===1?.39:.57/count;
    data[i*4+2]=Math.round(warm*scale);
    data[i*4+3]=Math.round(cool*scale);
  }
  texture.image.data=data;
  texture.format=RGBAFormat;
}

// Only energy already reaching this visible floor sample can bounce back.
// Preserve the direct sun patch. Under cover, let the local lamp or window
// drive the return. Screen-space effects and dynamic props are never sampled.
export const colourReturn=/* glsl */`
#if defined(GROUND) && COUNTRY == 0 && defined(FOGGED)
  if(uSurvey<.5 && kFace.y>.72 && min(seen.r,seen.g)>.2 && dot(kDye,vec2(1.))>.002){
    float mask=smoothstep(.2,.93,min(seen.r,seen.g))*(1.-kPool);
    vec3 tint=kDye.x*vec3(1.,.48,.25)+kDye.y*vec3(.45,.69,1.);
    float cloudCover=1.-.52*uSky.x;
    float daylight=open*(1.-uNight)*cloudCover;
    vec3 localLight=clamp(outgoingLight,vec3(0.),diffuseColor.rgb*1.35);
    vec3 returnLight=localLight*.27+diffuseColor.rgb*(daylight*.17+lamp.rgb*.58);
    float snowCover=max(uYear.z,uSettled.y)*open;
    outgoingLight+=mask*(1.-.63*snowCover)*tint*returnLight;
  }
#endif
`;
