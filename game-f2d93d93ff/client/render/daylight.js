// Preserve the sun disc and the dark-side visibility compositor. Only the
// three high-contrast districts need extra sky on exposed, visible surfaces.
export const skyWeight=/* glsl */`
float openDay(){
  float place=uRegionID==4.?1.:uRegionID==1.?.84:uRegionID==3.?.69:0.;
  return place*uClimate.w*(1.-uNight)*(1.-uSky.x*uSky.x)
    *(1.-smoothstep(.08,.65,max(uYear.z,uSettled.y)));
}
`;

export const skyReturn=/* glsl */`
#if !defined(RIM) && COUNTRY != 3
{
  float strength=openDay()*open*smoothstep(.2,.96,min(seen.g,seen.r));
  // Compare direct diffuse to albedo, so a black sunlit object is not
  // mistaken for deep shadow. Leave contact darkening in the texture.
  vec3 weights=vec3(.27,.62,.11);
  float direct=dot(reflectedLight.directDiffuse,weights)/max(.012,dot(diffuseColor.rgb,weights));
  float shade=1.-smoothstep(.08,.69,direct);
  vec3 fill=diffuseColor.rgb*vec3(.24,.31,.40)+vec3(.006,.009,.012);
  outgoingLight+=strength*shade*fill*(.53+.47*max(0.,kN.y));
  outgoingLight*=mix(vec3(1.),vec3(1.023,.981,.923),strength*(1.-shade));
  #if defined(FOGGED) && !defined(ROOF)
  // Blackpine's needle beds and backlit boughs can stay nearly black
  // even where gaps in the canopy let direct sunlight through. Respond
  // to the light that reached the material, including the sky fill above.
  if(uRegionID==4. && strength>0.){
    float lowLight=1.-smoothstep(.016,.115,dot(outgoingLight,weights));
    float clearAir=1.-smoothstep(.0,.48,max(uSky.z,uSky.w));
    #if COUNTRY == 2
      clearAir*=1.-smoothstep(.015,.39,vFaceUV.x);
    #endif
    // Cool skylight on top, warmer light reflected from the forest floor
    // underneath. Keep local colour variation and contact shadows.
    float facing=clamp(.5+.5*kN.y,0.,1.);
    vec3 indirect=mix(vec3(.006,.006,.004),vec3(.007,.009,.011),facing);
    indirect+=min(diffuseColor.rgb,vec3(.17))*vec3(.28,.31,.30);
    outgoingLight+=indirect*lowLight*strength*clearAir;
  }
  #endif
}
#endif
`;

// The orthographic sun spans 69 metres in depth. Comparison samplers
// cannot read raw depth. Probe 0.9 and 3.1 metres toward the sun to tell
// boot shadows from high tree crowns, then let Three filter at that radius.
// No extra colour/depth buffer, shader changes to other lights or global
// mutation of Three's chunks. Keep the normal filter on phones and surveys.
const radius=/* glsl */`
#if defined(USE_SHADOWMAP) && defined(SHADOWMAP_TYPE_PCF) && NUM_DIR_LIGHT_SHADOWS > 0
float groundPenumbra(sampler2DShadow depthMap,vec4 coord,float width,vec2 size){
  float weight=openDay()*(1.-uSurvey);
  if(weight<=.01||size.x<1536.)return width;
  vec2 visible=sight(vW.xz);
  weight*=smoothstep(.2,.96,min(visible.g,visible.r))*(1.-texture2D(uLamp,vW.xz/uSize).a);
  vec3 p=coord.xyz/coord.w;
  #ifdef USE_REVERSED_DEPTH_BUFFER
    float signZ=1.;
  #else
    float signZ=-1.;
  #endif
  float nearShade=1.-texture(depthMap,p+vec3(0.,0.,signZ*.013));
  float farShade=1.-texture(depthMap,p+vec3(0.,0.,signZ*.045));
  return width*(1.+weight*(.39*nearShade+.53*farShade));
}
#else
#define groundPenumbra(depthMap,coord,width,size) width
#endif
`;
export function groundShadows(source,chunk){
  const marker='directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ]';
  const soft='groundPenumbra( directionalShadowMap[ i ], vDirectionalShadowCoord[ i ], directionalLightShadow.shadowRadius, directionalLightShadow.shadowMapSize ), vDirectionalShadowCoord[ i ]';
  if(!chunk.includes(marker))return source;
  return source.replace('void main() {',radius+'\nvoid main() {')
    .replace('#include <lights_fragment_begin>',chunk.replace(marker,soft));
}
