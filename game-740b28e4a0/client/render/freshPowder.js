// Applied after the seasonal pack. Only the accumulated mass moves the
// snowline. The relief uses the same world-space fields on both sides of
// the playable boundary, excluding the water mesh and underground gallery.
export const freshPowder=/* glsl */`
#if (defined(GROUND) && COUNTRY == 0) || COUNTRY == 1 || COUNTRY == 2
if(uSettled.y>0. && outside>0.){
  bool skating=uRegionID==5. && p.x>45. && p.x<76. && p.y>90. && p.y<107.;
  // Dark road fills share the markings atlas with the bright crossings.
  float chalk=smoothstep(.125,.31,max(marks.r,marks.g))*marks.a;
  float exposedSnow=skating?0.:outside*(1.-chalk)*smoothstep(.48,.88,kFace.y)
                    *(1.-smoothstep(.32,.74,kPool));
  float tyre=lane;
  #if defined(GROUND) && COUNTRY == 0
    if(uRegionID==5.){
      float plough=smoothstep(.34,.81,ink.a)*(1.-smoothstep(.04,.19,max(ink.r,ink.g)));
      tyre=max(tyre,plough);
    }
  #endif
  float shoulder=max(verge,turf);
  float paving=base==1.?1.-shoulder:0.;
  float mass=uSettled.y;
  // A broad scallop across the wind and the finer existing drift ridges.
  // Raise the capture threshold over warm paving and wheel tracks.
  float sweep=sin(dot(p,vec2(.41,1.17))+6.4*big+4.8*mid+2.3*driftUV.x);
  float scoop=.117*sweep+.041*driftLine;
  float hollow=.59*(mid-.5)+.49*(big-.5)+.27*(grain-.5)+.11*(seed-.5);
  float fill=mass+hollow+scoop+.19*shoulder+.065*uYear.z*shoulder
            -.43-.14*paving-.33*tyre-.10*uSettled.x;
  float spread=smoothstep(-.105,.118,fill);
  float dust=exposedSnow*smoothstep(0.,.14,mass)*(1.-.48*tyre);
  float depth=dust*spread*(.55+.42*mass)*(1.-.14*paving);

  // A soft cast shadow immediately outside each drift and a rounded,
  // warmer lip just inside it. Only micro-relief fades with distance.
  float shade=smoothstep(-.24,-.105,fill)*(1.-smoothstep(-.105,.036,fill));
  float lip=1.-smoothstep(.008,.145,abs(fill-.095));
  float grainLight=.82+.18*snow.a+.21*(grain-.5)+.16*(seed-.5)*fineView;
  vec3 powder=vec3(.777,.855,.934)*grainLight;
  powder+=vec3(.115,.097,.066)*lip+vec3(.038,.031,.022)*fleck;
  powder*=1.-.16*tyre-.075*(1.-sweep);
  a.rgb*=1.-vec3(.19,.141,.09)*shade*dust;
  a.rgb=mix(a.rgb,powder,depth);
  vec2 relief=vec2(.33,.94)*(.072*sweep+.115*lip+.056*driftLine*fineView);
  kSlope=mix(kSlope,relief+vec2(seed-.5,snow.a-.5)*.135*fineView,depth);
  kRough=mix(kRough,.94-.19*tyre-.07*snow.a,depth);
  kPool*=1.-depth;
  kSnowMass=mix(kSnowMass,1.,depth);
}
#endif
`;
