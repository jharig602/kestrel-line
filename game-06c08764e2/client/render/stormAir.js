// Insert inside outdoor fog, after its base density. Only modulate the
// existing haze mix. Lamp light, room cutaways and visibility stay downstream.
export const stormAir=/* glsl */`
{
  float reachAir = smoothstep(.065,.88,weatherDepth) * (1.-in_) * (1.-uIn) * seen.g;
  // Reuse the broad, slowly advancing cloud bank for ground mist.
  float poolAir = smoothstep(.28,.75,bank) * low * smoothstep(.15,.91,uSky.y);
  float densityAir = min(.8,thick) + .12 * poolAir;
  if(max(uSky.z,uSky.w)>.005){
    const vec2 windAir = normalize(vec2(1.,.28));
    vec2 pAir = vec2(dot(vW.xz,windAir),dot(vW.xz,vec2(-windAir.y,windAir.x)));
    // Advect a broad sheet and a faster, narrow wake. Shear with height
    // makes the front travel up a slope rather than stick to the terrain.
    pAir.x += max(vW.y,0.) * (.34 + .58*uSky.w);
    float sheetAir = texture2D(uCloud,vec2((pAir.x-3.15*uTime)*.036,pAir.y*.061)).r;
    float wakeAir = texture2D(uCloud,vec2((pAir.x-6.8*uTime)*.031,
                         pAir.y*.158+sheetAir*.23)).r;
    float curtainAir = smoothstep(.31,.79,.72*sheetAir+.28*wakeAir);
    float scudAir = smoothstep(.27,.77,wakeAir) * (.52+.48*low);
    float drivenAir = uSky.w * uFront.y;
    // Keep breaks between dense squalls even when the base fog saturates.
    densityAir *= 1.-.33*drivenAir*(1.-curtainAir);
    densityAir += uSky.w * (.06+.15*uFront.x) * scudAir
                + drivenAir * (.26*curtainAir+.24*scudAir);
    densityAir += uSky.z * curtainAir * (.085+.14*uFront.z+.035*uFront.w);
  }
  thick = mix(thick,min(.8,densityAir),reachAir);
}
`;

// Use inside SWAY && USE_INSTANCING. Wind rolls through neighbouring
// trees in world space. Stems flex progressively with height, tips flutter.
export const windSway=/* glsl */`
{
  const vec2 windDir = normalize(vec2(1.,.28));
  vec2 originWind = instanceMatrix[3].xz;
  float alongWind = dot(originWind,windDir);
  float heightWind = max(position.y,0.);
  float speedWind = clamp(uStorm.y*.08,0.,1.);
  float pulseWind = .5+.5*sin(.85*uTime-.134*alongWind-.14*heightWind);
  float loadWind = (.22+.52*speedWind+.26*uFront.x) * (.44+.56*pulseWind);
  float bendWind = heightWind*heightWind*.0095*loadWind;
  float rippleWind = sin(uTime*3.6+originWind.y+position.x*3.2+position.z*2.7);
  float flutterWind = min(heightWind,1.2)*(.007+.025*loadWind)*rippleWind;
  // Only rotate back into local space. Applying instance scale twice would
  // stretch tall groves and suppress movement on the smallest bushes.
  vec2 localWind = vec2(dot(instanceMatrix[0].xz,windDir),dot(instanceMatrix[2].xz,windDir));
  transformed.xz += localWind * inversesqrt(max(.0001,dot(localWind,localWind))) * (bendWind+flutterWind);
}
`;
