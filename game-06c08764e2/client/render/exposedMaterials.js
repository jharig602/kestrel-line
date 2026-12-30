// The sample in pat is already registered to each object's projection.
// No extra texture reads. Filter the fine features by their world footprint.
export const exposedMaterials=/* glsl */`
    if(closeHardware>.001 && finish<42.){
      float crest=smoothstep(.34,.71,pat.a+.16*(d-.5));
      float bareEdge=kLip*span;
      float seenWear=closeHardware;
      if(cell==16. || cell==12. || cell==18.){
        // Rolled plate, galvanized zinc and corrugated stock have different
        // highlight widths. The corrugations are a real 16 cm pitch.
        float lip=0.,pitch=0.;
        if(cell==18.){
          float x=fract(uv.x*8.75);
          float fold=abs(x-.5);
          lip=1.-smoothstep(.067,.176,fold);
          pitch=4.*lip*(1.-lip)*sign(x-.5);
          kSlope.x+=.34*seenWear*pitch;
        }
        float zinc=float(cell==12.);
        float bloom=zinc*smoothstep(.36,.86,.64*crest+.36*h);
        float stain=smoothstep(.33,.79,oxidation*.46+runOff*.38+(.63-pat.a)*.48);
        float bright=clamp(.27*crest+.64*bareEdge+.27*lip+.36*bloom,0.,1.);
        vec3 tint=mix(vec3(.37,.31,.23),vec3(.34,.41,.48),zinc);
        diffuseColor.rgb=mix(diffuseColor.rgb,tint,.12*seenWear*bloom);
        diffuseColor.rgb*=1.+seenWear*(.19*bright-.32*stain-.16*max(pitch,0.));
        kRough=mix(kRough,.51-.30*bright+.19*stain,.76*seenWear);
      }else if(cell==14. || cell==20.){
        // Rubbed leather and black rubber lighten on contact. Preserve the
        // middle values of tyres so a wet sidewall never reads as chrome.
        float leather=float(cell==14.);
        float burnish=smoothstep(.35,.94,.51*crest+.43*bareEdge+.22*g);
        float recess=smoothstep(.31,.64,.77-pat.a);
        diffuseColor.rgb*=1.+seenWear*(.23*burnish-.16*recess);
        diffuseColor.rgb+=vec3(.042,.023,.009)*leather*burnish*seenWear;
        kRough=mix(kRough,.86-.15*leather-(.23+.14*leather)*burnish,.87*seenWear);
        kSlope+=vec2(.074,-.042)*seenWear*(pat.a-.43);
      }else if(cell==28. || cell==29.){
        // Twisted cable strands turn across a coil. Flat webbing has a
        // longitudinal taped edge and a different direction of weave.
        float coil=float(cell==28.);
        float closeStrand=1.-smoothstep(.006,.026,hardwarePx);
        float twist=sin(dot(uv,mix(vec2(47.,226.),vec2(144.,99.),coil))+h*2.7);
        float braid=closeStrand*twist*(.26+.74*crest);
        diffuseColor.rgb*=1.+seenWear*(.19*crest+.14*braid-.09);
        kSlope+=vec2(.07,.11)*braid;
        kRough=mix(kRough,.92-.16*crest-.06*coil,seenWear);
      }else if(cell==30.){
        // Paper stock absorbs light. At close range the fibrous cut edge
        // separates from a crease in the surface of the printed sheet.
        float paperWick=smoothstep(.28,.84,.57*pat.a+.43*h);
        float paperEdge=smoothstep(.12,.82,bareEdge);
        float furrow=abs(fract(faceCoord.x+.047*faceCoord.y)-.49);
        float crimp=(1.-smoothstep(.006,.026,furrow))*(1.-smoothstep(.008,.028,hardwarePx));
        float nap=.44*paperWick+.56*g;
        diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.03,.99,.92)
           *(.84+.31*nap-.11*crimp)+vec3(.047,.038,.026)*paperEdge,seenWear);
        kSlope.x+=seenWear*(.17*crimp+.077*(paperWick-.5));
        kRough=mix(kRough,.91+.06*nap-.12*paperEdge,seenWear);
      }else if(cell==4.){
        // Plank end grain is pale where the finish has been worn away.
        float pores=1.-smoothstep(.13,.46,pat.a);
        float splinter=bareEdge*smoothstep(.45,.7,h);
        diffuseColor.rgb*=1.+seenWear*(.18*crest-.24*pores);
        diffuseColor.rgb+=vec3(.081,.054,.026)*splinter*seenWear;
        kRough=mix(kRough,.63+.21*pores+.08*splinter,.68*seenWear);
        kSlope.y+=.095*(pat.a-.48)*seenWear;
      }
    }
`;
