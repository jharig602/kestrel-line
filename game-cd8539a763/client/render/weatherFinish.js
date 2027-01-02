// Integrate wind in metres instead of multiplying elapsed time by a
// changing speed. UV offsets wrap at whole repeats, including after pauses.
export function driftFrame(state,seconds=0,wind=0,gust=0,reduced=false) {
  const load=reduced?0:Math.min(1,Math.max(0,(wind-1.2)/10+.27*gust));
  const travel=Math.min(.1,Math.max(0,seconds))*load;
  state.x=(state.x+travel*.185)%1;
  state.y=(state.y+travel*.143)%1;
  state.z=load;
  state.w=reduced?0:1;
}

// The road, shoulder and wilderness share the exact mass used to colour
// each fragment. No ambient sparkle on white paint, tile, water or ice.
export const snowCrystals=/* glsl */`
#ifdef GLINT
{
  float snowPixel=max(length(dFdx(vW.xz)),length(dFdy(vW.xz)));
  float crystals=kSnowMass*open*(1.-uSurvey)*smoothstep(.3,.85,kN.y);
  crystals*=smoothstep(.02,.31,max(uSettled.y,uYear.z))*(1.-kPool);
  if(crystals>.001){
    // Spindrift hugs the local surface, including slopes above the camera's
    // grade. Damp crust holds together as the pack thaws.
    #if defined(GROUND) || COUNTRY == 1 || COUNTRY == 2
      float lift=uSnowDrift.z*(1.-smoothstep(-1.,2.,uClimate.y));
      lift*=clamp(.23*uYear.z+.76*uSettled.y+.55*uSky.w,0.,1.);
      if(lift>.002){
        vec2 flow=mat2(.963,-.27,.27,.963)*vW.xz;
        float driftMip=log2(max(1.,snowPixel*61.44));
        float ridge=textureLod(uDetail,flow*vec2(.035,.24)-vec2(uSnowDrift.x,0.),driftMip).r;
        float plume=textureLod(uDetail,flow*vec2(.02,.09)-vec2(uSnowDrift.y,-.3),max(0.,driftMip-1.4)).r;
        float dust=smoothstep(.245,.465,ridge*plume)*lift*crystals;
        outgoingLight+=dust*(outgoingLight*vec3(.10,.13,.16)+min(extra*.055,vec3(.13)));
      }
    #endif
    // Filter in world space before applying the small highlight. A large
    // footprint suppresses the entire lobe instead of flickering on phones.
    float resolveFlake=1.-smoothstep(.021,.064,snowPixel);
    if(resolveFlake>.001 && uSnowDrift.w>.5){
      vec2 grainUV=vW.xz*9.5;
      vec2 grainOffset=fract(grainUV)-.5;
      vec3 hashIce=fract(floor(grainUV).xyx*vec3(.1031,.1030,.0973));
      hashIce+=dot(hashIce,hashIce.yzx+33.33);
      float seedIce=fract((hashIce.x+hashIce.y)*hashIce.z);
      float spark=smoothstep(.935,.985,seedIce)*resolveFlake*crystals;
      float alignment=fract(seedIce*31.+dot(eye,vec3(.84,.16,.72)));
      float focusIce=1.-smoothstep(.01,.23,abs(alignment-.5));
      float footprint=snowPixel*3.5;
      float pointIce=1.-smoothstep(.075,.21+footprint,length(grainOffset));
      outgoingLight+=min(outgoingLight,vec3(.92))*spark*focusIce*pointIce*(1.-.8*uSky.x);
    }
  }
}
#endif
`;

// Respond to light already reaching this side of the wall. A cool return
// from settled snow replaces some warm soil bounce. Under a roof the local
// light catches wax and metal at shallow angles, fading into rough masonry.
export const weatherBounce=/* glsl */`
#if defined(FOGGED) && !defined(RIM) && !defined(PICKUP) && !defined(ROOF) && COUNTRY == 0
#if defined(WALL) || defined(GRIME) || defined(GROUND)
{
  float localView=smoothstep(.24,.91,min(seen.r,seen.g))*(1.-uSurvey);
  float sideFace=1.-abs(kN.y);
  float coolBounce=localView*open*sideFace*max(uYear.z,uSettled.y)*(1.-.72*uNight);
  vec3 surfaceFlux=min(max(outgoingLight,vec3(0.)),diffuseColor.rgb*.96);
  outgoingLight+=surfaceFlux*vec3(.062,.113,.177)*coolBounce;
  float skim=grazing*grazing*shiny;
  float satin=localView*lamp.a*skim*(.16+.84*lean);
  float opposing=1.-max(dot(kN,toLamp),0.);
  outgoingLight+=satin*(.14+.23*opposing)*min(fire,vec3(.65))*diffuseColor.rgb;
}
#endif
#endif
`;
