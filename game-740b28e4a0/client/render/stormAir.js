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

// Maximum local travel per metre of stem. Use the same limits when
// fitting the instanced patch, including the fringe just off camera.
const grass=.36,dogwood=.17,juniper=.13,limb=.0095,tip=.032;
export function windReach(h,flags={}){
  if(flags.UNDERSTORY)return h*(flags.BLADE?grass:flags.DOGWOOD?dogwood:juniper);
  return limb*h*h+tip*Math.min(h,1.2);
}

// Use inside SWAY && USE_INSTANCING. The same two fronts pass all plants
// at the sheet and wake speeds above. Fir and linden trunks lag the grass.
export const windSway=/* glsl */`
{
  const vec2 windDir = normalize(vec2(1.,.28));
  vec2 originWind = instanceMatrix[3].xz;
  float alongWind = dot(originWind,windDir);
  float acrossWind = dot(originWind,vec2(-windDir.y,windDir.x));
  float heightWind = max(position.y,0.);
  float speedWind = clamp(uStorm.y*.08,0.,1.);
  float strengthWind = speedWind*(1.32-.64*speedWind)+.32*uFront.x;
  #ifdef BLADE
    const float lagWind=0.,wakeWind=.17;
    float travelWind=${grass}*heightWind*min(1.,3.7*heightWind);
  #elif defined(DOGWOOD)
    const float lagWind=.13,wakeWind=.13;
    float travelWind=${dogwood}*heightWind*min(1.,1.9*heightWind);
  #elif defined(UNDERSTORY)
    const float lagWind=.21,wakeWind=.11;
    float travelWind=${juniper}*heightWind*min(1.,3.1*heightWind);
  #else
    const float lagWind=.44,wakeWind=.055;
  #endif
  float clockWind=uTime-lagWind;
  float sheetWind=sin((3.15*clockWind-alongWind)*.31);
  float eddyWind=sin((6.8*clockWind-alongWind)*.58+.42*acrossWind);
  float loadWind=strengthWind*(.55+(.45-wakeWind)*sheetWind+wakeWind*eddyWind);
  // Local offsets keep neighbouring leaves together and let the edges of
  // a spray shake across the wind. No per-vertex noise at branch joints.
  float rippleWind=sin(7.1*clockWind-.91*alongWind+.76*acrossWind
                       +dot(position.xz,vec2(3.2,2.7)));
  #ifdef UNDERSTORY
    float bendWind=travelWind*.81*loadWind;
    float flutterWind=travelWind*.19*strengthWind*rippleWind;
  #else
    float bendWind=heightWind*heightWind*${limb}*loadWind;
    float exposedWind=min(1.,dot(position.xz,position.xz)*1.4);
    float flutterWind=min(heightWind,1.2)*${tip}*exposedWind*strengthWind*rippleWind;
  #endif
  // Rotate back into local space without applying the instance scale twice.
  vec2 localWind=vec2(dot(instanceMatrix[0].xz,windDir),dot(instanceMatrix[2].xz,windDir));
  localWind*=inversesqrt(max(.0001,dot(localWind,localWind)));
  vec2 driftWind=localWind*bendWind + (.6*localWind+.8*vec2(-localWind.y,localWind.x))*flutterWind;
  #if defined(UNDERSTORY) && !defined(BLADE)
    // Only the viewed body parts these branches. Never reveal another player.
    // Replace the wind displacement within its existing culling margin.
    vec2 deltaBrush=originWind-uBrush.xy;
    if(uBrush.z>.5 && dot(deltaBrush,deltaBrush)<4.) {
      vec2 awayBrush=deltaBrush+instanceMatrix[0].xz*position.x+instanceMatrix[2].xz*position.z;
      float touchBrush=1.-smoothstep(.035,.46,dot(awayBrush,awayBrush));
      vec2 partBrush=vec2(dot(instanceMatrix[0].xz,awayBrush),dot(instanceMatrix[2].xz,awayBrush));
      partBrush*=inversesqrt(.004+dot(partBrush,partBrush));
      driftWind=mix(driftWind,partBrush*travelWind,touchBrush);
    }
  #endif
  transformed.xz += driftWind;
}
`;
