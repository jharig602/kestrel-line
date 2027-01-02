// Swatch 27 carries luminance in alpha. Use it for the exposed slate only.
// Regional roofs supply their own courses. Checkpoint keeps its clay finish.
export const slateFinish=/* glsl */`
#if ROOF == 1
  if(uRegionID!=1.){
    vec2 footprint=fwidth(run);
    float focus=1.-smoothstep(.027,.118,max(footprint.x,footprint.y));
    float bare=(1.-lying)*focus*smoothstep(.12,.75,kFace.y);
    if(bare>.001){
      // Cleavage follows the individual slab, ending at its broken corners.
      // Reverse the angle in some stones so the grain never crosses a joint.
      float mineral=clamp((roofTile.a-.29)*2.4,-.48,.55);
      float tilt=.82*(id-.5);
      float plane=t.y+tilt*t.x+.063*mineral+.021*(grit-.5);
      float split=plane-(.31+.47*id);
      float flake=1.-smoothstep(.012,.057,abs(split));
      float side=min(t.x,1.-t.x);
      float cornerChip=1.-smoothstep(.022,.118,side+.72*(1.-t.y)+.079*mineral);
      float bed=1.-smoothstep(.02,.18,t.y+.045*mineral);
      float mica=smoothstep(-.09,.43,mineral)*flake;
      float damp=smoothstep(.42,.74,runoff+.13*bed)*uStorm.x;
      vec3 stoneTint=mix(vec3(.88,.98,1.11),vec3(1.1,1.,.91),id);
      diffuseColor.rgb*=mix(vec3(1.),stoneTint*(1.-.54*cornerChip-.23*bed-.17*damp),bare);
      diffuseColor.rgb+=vec3(.034,.048,.056)*mica*bare;
      kRough=mix(kRough,.74-.28*mica-.23*damp,.59*bare);
      vec2 bevel=vec2(tilt,1.)*(.11*flake*sign(split))-
                  vec2(.19*sign(t.x-.5),.14)*cornerChip;
      bool turn=uRegionID==2.?abs(kFace.x)>.15:kColour.y>.5;
      sl+=bare*(turn?bevel.yx:bevel);
    }
  }
#endif
`;
