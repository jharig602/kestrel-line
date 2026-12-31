// Integrate lit air on the segment from a visible floor point toward the eye.
// The two paths reuse existing information: shutter-aware room codes indoors,
// the directional light's shadow map outdoors. Neither samples the frame.
export const shaftGeometry=/* glsl */`
#if defined(GROUND) && COUNTRY == 0 && NUM_DIR_LIGHTS > 0
#if defined(USE_SHADOWMAP) && defined(SHADOWMAP_TYPE_PCF) && NUM_DIR_LIGHT_SHADOWS > 0
uniform mat4 directionalShadowMatrix[NUM_DIR_LIGHT_SHADOWS];
#endif
// Project the eye ray back onto the pane along the sun direction. In that
// space the lit column becomes a box. Clip at the sill, lintel and jambs.
float shaftLength(float code,vec3 eyeRay,vec3 sun){
  if(code<.5)return 0.;
  float door=step(120.5,code), id=code-1.-120.*door;
  float side=floor(id/30.);
  vec2 axis=side<.5?vec2(1.,0.):side<1.5?vec2(0.,1.):side<2.5?vec2(-1.,0.):vec2(0.,-1.);
  float face=-dot(sun.xz,axis);
  if(face<.08)return 0.;
  vec2 across=vec2(-axis.y,axis.x), local=fract(vW.xz)-.5;
  float d=1.+floor(mod(id,30.)/5.)+dot(local,axis);
  float x=mod(id,5.)-2.+dot(local,across);
  vec2 incline=vec2(dot(sun.xz,across),sun.y)/face;
  float along=dot(eyeRay.xz,axis);
  vec3 origin=vec3(vec2(x,0.)+d*incline,d);
  vec3 delta=vec3(vec2(dot(eyeRay.xz,across),eyeRay.y)+along*incline,along);
  vec3 inv=(step(vec3(0.),delta)*2.-1.)/max(abs(delta),vec3(.0001));
  vec3 a=(vec3(-.48,.8*(1.-door),0.)-origin)*inv;
  vec3 b=(vec3(.48,1.8,6.5)-origin)*inv;
  vec3 enter=min(a,b),leave=max(a,b);
  float first=max(0.,max(enter.x,max(enter.y,enter.z)));
  float last=min(2.8,min(leave.x,min(leave.y,leave.z)));
  float lengthLit=max(0.,last-first);
  return lengthLit*smoothstep(.08,.35,face)*(1.-smoothstep(3.,6.5,d));
}
#endif
`;

export const sunShafts=/* glsl */`
#if defined(GROUND) && COUNTRY == 0 && NUM_DIR_LIGHTS > 0
{
  // Never light unseen pixels, the survey, underground scenes or NVG.
  float directAir=smoothstep(.4,.97,min(seen.g,v))*step(.501,uHaze.w)*uClimate.w
    *(1.-uSurvey)*(1.-uTubes.z)*(1.-uNight)*(1.-smoothstep(.16,.85,uSky.x))
    *(1.-smoothstep(.02,.58,max(uSky.z,uSky.w)));
  if(directAir>.002){
    vec3 eyeRay=normalize(cameraPosition-vW);
    vec3 sun=inverseTransformDirection(directionalLights[0].direction,viewMatrix);
    float lowSun=1.-smoothstep(.33,.83,sun.y);
    vec3 tint=mix(vec3(1.,.94,.77),vec3(1.,.67,.36),lowSun);
    float litAir=0.;
    if(in_>.5 && roomCode.x>.5){
      float path=shaftLength(roomCode.x,eyeRay,sun)+shaftLength(roomCode.y,eyeRay,sun);
      // Slow moving variations in the dust rather than frame noise.
      if(path>.001){
        vec2 hazeUV=(vW.xz+.57*eyeRay.xz)*.42-uTime*vec2(.026,.013);
        float dust=texture2D(uCloud,hazeUV).r;
        litAir=min(1.7,path)*(.025+.062*dust)*smoothstep(.5,.96,in_);
      }
    }
    #if defined(USE_SHADOWMAP) && defined(SHADOWMAP_TYPE_PCF) && NUM_DIR_LIGHT_SHADOWS > 0
    else if(in_<.15 && uIn<.5 && uStorey==0.){
      // Sample up through gaps in the canopy, clipping at the shadow frustum.
      // The orthographic projection lets us advance by a constant increment.
      vec3 start=vDirectionalShadowCoord[0].xyz;
      vec3 stride=mat3(directionalShadowMatrix[0])*eyeRay*.78;
      float jitter=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
      float lightSum=0.;
      for(int j=0;j<6;j++){
        vec3 p=start+(float(j)+.22+.56*jitter)*stride;
        if(all(greaterThan(p,vec3(.001))) && all(lessThan(p,vec3(.999))))
          lightSum+=texture(directionalShadowMap[0],p)*(1.-.105*float(j));
      }
      float mist=smoothstep(.04,.64,uSky.y);
      float density=(.003+.011*lowSun+.029*mist)*(.45+.94*bank);
      litAir=density*(lightSum/4.425)*(1.-smoothstep(.0,.15,in_))*(1.-.7*far);
    }
    #endif
    gl_FragColor.rgb+=directAir*litAir*tint;
  }
}
#endif
`;
