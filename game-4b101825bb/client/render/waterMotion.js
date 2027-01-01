// The country sheet is shared by all maps. Sample in metres along and across
// each channel, bending the coordinate system (not the speed) at its turns.
// A position-dependent velocity times uptime would eventually shear the atlas.
export const waterMotion=/* glsl */`
    vec2 reach=p;                   // downstream is +y in channel space
    float speed=.46, frequency=.87, energy=.74;
    if(uRegionID==1.){
      // Crossing bends west from the northern railway, then east below customs.
      reach.x-=16.*(1.-smoothstep(-18.,65.,p.y))+4.8*smoothstep(59.,87.,p.y)
                -5.*smoothstep(87.,112.,p.y)+3.8*smoothstep(112.,124.,p.y)-5.*smoothstep(124.,147.,p.y);
    }else if(uRegionID==3.){
      // Millrace and the smaller southwest channel beside the weir.
      reach.x-=mix(-.5*(p.y-98.),2.5*cos(.09*p.y),smoothstep(69.,76.,p.x));
      speed=.59;
    }else if(uRegionID==4.){
      // Blackpine enters from the west, turns southeast and opens into a lake.
      reach=vec2(p.y-1.29*clamp(p.x-54.,0.,36.),p.x);
      energy=mix(.61,.24,smoothstep(104.,125.,p.y));
      speed=.18;
    }else if(uRegionID==2.){
      // Long, low harbour swell drifts diagonally into the slips.
      reach=mat2(.83,.56,-.56,.83)*p;
      speed=.071; frequency=.54; energy=.32;
    }else{
      // Sheltered Quarry water (and still pools off the main rivers).
      speed=.006; frequency=.37; energy=.068;
    }
    // Wind roughens the surface without shifting the phase of old ripples.
    energy*=1.+.27*smoothstep(3.,14.,uStorm.y)+.12*uSky.z;
    vec2 flow=(reach-vec2(0.,speed*uTime))*frequency;
`;

// The pool sits 12.6 m below a gridded rim. Spread the directional shadow
// across that drop, only on the submerged receiving plane. Three's existing
// five-tap disk, repeated at three offsets, retains its bias and intensity.
const penumbra=/* glsl */`
#if defined(USE_SHADOWMAP) && defined(SHADOWMAP_TYPE_PCF) && NUM_DIR_LIGHT_SHADOWS > 0
float poolShadow(sampler2DShadow tex,vec2 size,float intensity,float bias,float radius,vec4 pos){
  if(uRegionID!=6. || vW.y>-12. || vFaceUV.x<=.35 || uSurvey>.5)
    return getShadow(tex,size,intensity,bias,radius,pos);
  // The gameplay shadow camera covers 60 x 52 metres on both phone and desktop.
  vec2 offset=pos.w*vec2(.19/60.,.19/52.);
  float spread=max(radius,size.x*(.33/60.));
  float shade=getShadow(tex,size,intensity,bias,spread,pos+vec4(0.,offset.y,0.,0.));
  shade+=getShadow(tex,size,intensity,bias,spread,pos+vec4(offset*vec2(.866,-.5),0.,0.));
  shade+=getShadow(tex,size,intensity,bias,spread,pos+vec4(offset*vec2(-.866,-.5),0.,0.));
  return shade/3.;
}
#else
#define poolShadow getShadow
#endif
`;

export function waterShadows(source,chunk){
  const marker='getShadow( directionalShadowMap[ i ]';
  if(!chunk.includes(marker))return source;
  return source.replace('void main() {',penumbra+'\nvoid main() {')
    .replace('#include <lights_fragment_begin>',chunk.replace(marker,'poolShadow( directionalShadowMap[ i ]'));
}
