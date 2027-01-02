// Both snippets are confined to the skinned material. Reuse its existing
// bind-space wear samples so folds follow a sleeve through the walk cycle.
export const garmentFold=/* glsl */`
  float sleeve=smoothstep(.135,.215,abs(vP.z));
  float waist=1.-smoothstep(.03,.17,abs(vP.y-.97));
  float elbow=sleeve*(1.-smoothstep(.055,.23,abs(vP.y-1.14)));
  float tension=cloth*max(knees,max(elbow,waist));
  // Gather fabric at the joints. Resolve the wide diagonal fold before
  // the fine weave, and filter it out where a pixel spans half a cycle.
  float bias=vP.y+mix(.27*vP.x-.22*vP.z,.41*vP.x+.25*abs(vP.z),sleeve);
  float pleat=sin(33.*bias+1.35*(fold-1.));
  float gather=tension*(1.-smoothstep(.042,.095,fwidth(bias)));
  diffuseColor.rgb*=1.+.34*gather*pleat;
  // The recess under the collar falls into shade, while the shell on
  // either shoulder sees the sky. Leave skin and lenses alone.
  float yoke=1.-smoothstep(.035,.125,abs(vP.y-1.365));
  float collar=1.-smoothstep(.062,.18,length(vP.xz));
  diffuseColor.rgb*=1.+cloth*yoke*(.15-.48*collar);
  // Broad rubs polish hard kit, while the nap in recessed cloth is dull.
  kitPolish=smoothstep(.33,.69,.46*fold+.54*dirt-.23+.09*pleat*gather);
  float shell=hard*(1.-smoothstep(.13,.25,vP.x));
  diffuseColor.rgb*=1.+shell*.34*(kitPolish-.53);
  kRough+=shell*(.11-.22*kitPolish)+.09*cloth*(.4-kitPolish);
`;

// Apply after incident lighting, before the existing darkness attenuation.
// Only active snowfall collects on upward-facing shoulders, packs and hats.
// Ground snow left over from yesterday must not frost a freshly spawned coat.
export const garmentWeather=/* glsl */`
    float shellTop=smoothstep(1.17,1.34,vP.y);
    float wornGear=gear*(1.-smoothstep(.13,.25,vP.x));
    float exposedKit=(clothFace+wornGear)*shellTop*smoothstep(.43,.91,kFace.y);
    float polish=(kitPolish-.5)*wornGear;
    outgoingLight+=reflected*(.32*polish*glint+exposedKit*filmWet*(.03+.21*kitPolish)*(.35+.65*glint));
    // Wind folds travel across loose sleeves and hems in garment coordinates.
    // Use integrated phase for gust transitions and the reduced-motion flag.
    float cuff=smoothstep(.14,.225,abs(vP.z));
    float hem=1.-smoothstep(.02,.16,abs(vP.y-.93));
    float windCloth=clothFace*open*max(cuff,hem)*uSnowDrift.z;
    float ripple=sin(19.*vP.y+8.*vP.z-6.283185*uSnowDrift.x);
    float darkWet=clothFace*open*uSky.z*(.095+.095*shellTop);
    outgoingLight*=1.-darkWet+.115*ripple*windCloth;
    float dusting=open*uSky.w*exposedKit*smoothstep(.32,.7,kitPolish);
    vec3 frost=vec3(1.56,1.72,1.89)*min(.42,ambient);
    outgoingLight=mix(outgoingLight,frost,.55*dusting);
`;
