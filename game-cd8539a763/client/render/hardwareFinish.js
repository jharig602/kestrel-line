// The GRIME projection covers 1.4 metres per UV unit. Keep machined lines
// straight, but vary the sample along them with the existing cloud fields.
// A second copy of the same swatch would add a fetch to every prop.
export const hardwareUV = /* glsl */`
    float hardwarePx=1.4*length(fwidth(uv));
    float closeHardware=1.-smoothstep(.013,.055,hardwarePx);
    if(cell==17.){
      // Brushed steel. Offset adjacent cut faces without rotating the brush.
      coord=uv*vec2(1.27,2.23)+vec2(.31*g+.13*drip,.053*g+.024*d);
    }else if(cell==25.){
      // Saw-cut ends of timber and compressed sheet fibres.
      coord=uv*vec2(1.17,1.53)+vec2(.064*g,.028*d);
    }else if(cell==26.){
      // Pine has two courses per cell. Keep their combined height near
      // 40 cm and shear the knots along the grain to break vertical stacks.
      coord=uv*vec2(1.33,3.51);
      coord.x+=.26*coord.y+.41*g;
      coord.y+=.052*d+.079*g;
    }else if(cell==22. && finish<42.){
      // Enamel. Keep rust streaks vertical while varying their spacing.
      coord=uv*vec2(1.11,1.43)+vec2(.24*drip+.083*g,.21*g+.16*d);
    }else if(cell==23.){
      // The six stamped louvres occupy one panel. The atlas was uploaded
      // top row first, whereas the unit box has its origin at the bottom.
      coord=vec2(faceCoord.x,1.-faceCoord.y);
    }
`;

// Use the texel already read for the colour pass. Its alpha is the original
// image luminance, so highlights and recesses stay registered with the art.
export const hardwareFinish = /* glsl */`
    if(cell==17.){
      float score=smoothstep(.48,.76,pat.a+.09*(h-.5));
      float oil=runOff*smoothstep(.18,.48,.72-pat.a);
      float polish=clamp(score+.65*kLip,0.,1.);
      float pit=oxidation*smoothstep(.11,.39,.5-pat.a);
      diffuseColor.rgb*=1.+closeHardware*(.29*polish-.21*oil-.24*pit);
      diffuseColor.rgb+=vec3(.048,.055,.061)*score*closeHardware;
      kRough=mix(kRough,.46-.23*polish-.13*oil+.29*pit,.78*closeHardware);
      kSlope.y+=closeHardware*.09*(pat.a-.39);
    }else if(cell==25.){
      float splits=1.-smoothstep(.2,.49,pat.a+.09*(h-.5));
      float flecks=smoothstep(.46,.76,.75*pat.a+.25*d);
      diffuseColor.rgb*=1.+closeHardware*(.24*flecks-.33*splits);
      kSlope+=vec2(.094*(pat.a-.5),.112*(flecks-splits))*closeHardware;
      kRough=mix(kRough,.77+.16*splits-.09*flecks,.61);
    }else if(cell==26.){
      // Ragged saw fibres scatter light around knots and split edges.
      float deep=1.-smoothstep(.27,.59,pat.a);
      float torn=smoothstep(.69,.89,pat.a+.13*(h-.5))*smoothstep(.28,.68,d);
      float amber=smoothstep(.083,.29,pat.r-pat.b);
      diffuseColor.rgb*=1.+closeHardware*(.19*torn-.32*deep
                            +amber*vec3(.069,.006,-.083));
      kSlope.y+=closeHardware*(.087*torn-.104*deep);
      kRough=mix(kRough,.69+.19*torn+.09*deep,.64*closeHardware);
    }else if(cell==22. && finish<42.){
      // Scuffs lift enamel from the sill and panel edges. Anchor
      // the bare patches to the object, independent of zoom or light.
      float visible=span*(1.-smoothstep(.035,.105,hardwarePx));
      float edge=1.-smoothstep(.0,.105,min(border.x,border.y));
      float damage=.39*g+.34*d+.27*(1.-pat.a)+.21*edge+.13*runOff+.12*(1.-foot);
      float primer=smoothstep(.618,.689,damage);
      float bare=smoothstep(.683,.755,damage);
      float oxide=smoothstep(.063,.225,pat.r-pat.b+.092*oxidation+.091*runOff);
      vec3 substrate=mix(vec3(.217,.244,.253),vec3(.162,.052,.014),oxide);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.254,.207,.139),.55*primer*visible);
      diffuseColor.rgb=mix(diffuseColor.rgb,substrate*(.53+.81*d),.87*bare*visible);
      kRough=mix(kRough,.67,primer*visible);
      kRough=mix(kRough,.26+.58*oxide,bare*visible);
      kSlope+=vec2(d-.5,g-.5)*(.23*(primer-bare)*visible);
    }else if(cell==6.){
      // Cast blocks lose paste at corners before their faces wear through.
      float visible=span*(1.-smoothstep(.035,.105,hardwarePx));
      vec2 corner=1.-smoothstep(vec2(.0),vec2(.16),border);
      float damage=smoothstep(.61,.81,.48*g+.34*d+.18*h+.21*(corner.x+corner.y));
      float spall=visible*damage*max(corner.x,corner.y);
      float stone=smoothstep(.36,.64,pat.a+.19*(d-.5));
      diffuseColor.rgb*=1.-spall*.39;
      diffuseColor.rgb+=spall*stone*vec3(.117,.109,.096);
      kRough=mix(kRough,.91,spall);
      kSlope+=vec2(d-.5,g-.5)*(.31*spall);
    }else if(cell==23.){
      // Let the unmarked base show on slender fittings where the entire
      // grille would be compressed to a few pixels.
      float panel=1.-smoothstep(.043,.13,max(footprint.x,footprint.y));
      float cavity=1.-smoothstep(.037,.16,pat.a);
      float rim=smoothstep(.32,.56,pat.a+.06*(d-.5));
      float dust=runOff*(1.-cavity);
      vec3 grille=diffuseColor.rgb*(1.-.61*cavity+.24*rim-.17*dust);
      diffuseColor.rgb=mix(original,grille,panel);
      kRough=mix(kRough,.51+.38*cavity-.23*rim,panel*closeHardware);
      kSlope.y+=.094*(rim-cavity)*panel*closeHardware;
    }
`;
