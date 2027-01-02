// Fine relief follows the 2 m material tiles in materials.js. Fade marks
// smaller than a pixel and reuse the wall's existing noise and wear samples.
export const wallFinish = `
  {
    float px=max(fwidth(uv.x),fwidth(uv.y));
    float closeUp=1.-smoothstep(.008,.037,px);
    // Broad, interrupted marks remain visible after the tiny fasteners
    // fade out. U is set only on exposed ground-floor faces in wallGeometry.
    // Use local height so a lifted building still weathers at its footing.
    float fitting=abs(vFaceUV.x);
    if(fitting>.5 && uLayer>=6. && uLayer<=8.){
      float h=vFaceUV.y*2.;
      float along=dot(vW,side);
      float plane=dot(vW.xz,abs(kFace.xz));
      float rain=clamp(uStorm.x,0.,1.);
      float reach=1.-smoothstep(.03,.09,px);
      float fieldAge=.5+.5*sin(along*1.43+plane*3.13+big*4.2);
      float grit=.48*salt+.34*run+.18*fieldAge;
      float age=smoothstep(.33,.68,.48*fieldAge+.32*big+.20*run);
      // Downpipes sit 26 cm off-centre. A leaking collar stains behind
      // the pipe. The two corners of a grille drip from the lower sill.
      float off=fract(along)-.5;
      float drip=0., leak=0.;
      if(fitting>1.5){
        float pipe=1.-step(2.5,fitting);
        float gap=mix(abs(off)-.29,off+.26*sign(vFaceUV.x),pipe);
        float drop=mix(.96,1.38,pipe)-h;
        float width=.024+.028*pipe+.047*max(drop,0.)+.034*salt;
        float dist=abs(gap+.047*(grit-.5));
        leak=(1.-smoothstep(.035,.21,dist))*smoothstep(.05,.66,drop);
        drip=(1.-smoothstep(width*.34,width+px,dist))*smoothstep(-.04,.03,drop)
            *(1.-smoothstep(.25+.44*grit,1.17+.37*pipe,drop));
      }
      float splash=.07+.24*age+.17*(grit-.5)+.18*leak;
      float soil=(1.-smoothstep(splash-.065,splash+.09,h))*(.26+.74*age);
      float streak=age*smoothstep(.49,.69,.68*run+.32*grit)
                   *smoothstep(.84-1.3*grit,1.61,h);
      float wash=reach*min(1.,.76*streak+.84*drip+.45*soil+.34*leak);
      diffuseColor.rgb*=1.-wash*(vec3(.27,.32,.36)+.17*rain);
      if(uLayer==8.){
        // Coating fails along wet seams and in sheltered rib troughs.
        float pit=smoothstep(.49,.79,.61*grit+.39*(1.-a.a));
        float bloom=reach*min(.66,(.54*soil+.43*drip+.53*streak)*(.28+pit));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.144,.049,.019)*(.66+.62*salt),bloom);
      }else{
        // Exposed aggregate follows the cast joints or the large running
        // bond in surface.js. Pale salt collects just above the splash line.
        vec2 unit=uLayer==7.?vec2(.48,.205):vec2(1.,170./256.);
        vec2 cell=(uLayer==7.?vec2(along,vW.y):2.*fract(uv))/unit;
        if(uLayer==7.)cell.x+=.5*mod(floor(cell.y),2.);
        vec2 edge=(.5-abs(fract(cell)-.5))*unit;
        float chip=(1.-smoothstep(.012,.054+px,min(edge.x,edge.y)))
                   *smoothstep(.54,.72,grit+.08*soil)*age*reach;
        float chalk=(1.-smoothstep(.017,.094,abs(h-splash-.045)))
                    *age*smoothstep(.39,.58,grit)*reach*(1.-.62*rain);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.29,.246,.191),.36*chalk);
        diffuseColor.rgb*=1.-.34*chip;
        s0+=vec2(.11,-.16)*chip;
      }
    }
    if(uLayer==6.){
      // Rust bleeds from recessed ties into the formwork below them.
      vec2 q=mod(fract(uv)*512.,vec2(256.,170.));
      vec2 tie=vec2(abs(q.x-128.)-88.,mod(q.y-6.,80.)-40.);
      float radius=length(tie);
      float bore=1.-smoothstep(3.,8.+px*240.,radius);
      float bevel=1.-smoothstep(0.,3.+px*180.,abs(radius-7.));
      float weep=(1.-smoothstep(2.,9.,abs(tie.x+3.*salt-1.5)))*smoothstep(2.,9.,tie.y)
                 *(1.-smoothstep(9.,40.,tie.y))*smoothstep(.34,.7,run);
      diffuseColor.rgb*=1.+closeUp*(.17*bevel-.38*bore-vec3(.08,.29,.43)*weep);
      s0+=tie*(.017*bevel*closeUp);
    }else if(uLayer==7.){
      // Staggered bonds. Keep the lime within the original mortar beds.
      vec2 brick=uv*vec2(8.,16.);
      brick.x+=.5*mod(floor(brick.y),2.);
      float kiln=fract(dot(floor(brick),vec2(.6743,.3279)));
      vec2 inner=(.5-abs(fract(brick)-.5))*vec2(64.,32.);
      float fired=smoothstep(1.,5.+px*140.,min(inner.x,inner.y)+salt-.5);
      diffuseColor.rgb*=1.+closeUp*fired*(kiln-.5)*vec3(.43,.22,.14);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.18,.158,.13)*(.65+salt),
                           closeUp*(1.-fired)*(.4-.23*uPatina));
    }else if(uLayer==8.){
      // Raised ribs polish through the coating. Runoff stays in troughs.
      float crown=smoothstep(.55,.91,a.a);
      float oxide=smoothstep(.36,.74,.51*run+.32*salt+.29*foot);
      diffuseColor.rgb*=1.+(crown-.5)*.25*closeUp;
      diffuseColor.rgb+=vec3(.023,.031,.036)*crown*(1.-oxide);
      if(closeUp>.001){
        // Centre each rubber washer on the screw baked into the sheet.
        // The course repeats every 64 by 128 texels, with y facing down.
        vec2 pitch=vec2(64.,128.);
        vec2 pin=mod(uv*512.-vec2(2.5,20.5)+pitch*.5,pitch)-pitch*.5;
        float radius=length(pin);
        float gasket=1.-smoothstep(4.,7.+px*130.,radius);
        float head=1.-smoothstep(1.,4.+px*90.,radius);
        float stain=(1.-smoothstep(2.,9.,abs(pin.x+3.*salt-1.5)))
                    *smoothstep(3.,9.,pin.y)*(1.-smoothstep(10.,56.,pin.y));
        float rust=closeUp*oxide*(stain+.36*foot*(1.-crown));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.22,.063,.019),rust*.63);
        diffuseColor.rgb*=1.-.56*gasket*closeUp;
        diffuseColor.rgb+=vec3(.19,.21,.22)*head*closeUp;
        s0+=pin*(.041*head*closeUp);
      }
    }else if(uLayer==9.){
      // Exposed plies around split edges and oval knots in each veneer.
      float board=uv.x*4.;
      float seed=fract(floor(board)*.618);
      vec2 p=vec2(fract(board)-.24-seed*.5,(fract(uv.y)-.73+.46*seed)*1.68);
      float rings=length(p)+.035*(salt-.5);
      float knot=1.-smoothstep(.02,.12,rings);
      float split=1.-smoothstep(.015,.15,min(fract(board),1.-fract(board))+.09*(run-.5));
      float fibre=abs(fract(board*6.+.62*run+1.35*knot)-.5);
      float wear=smoothstep(.39,.71,.49*salt+.33*run+.36*split+.27*foot);
      diffuseColor.rgb*=mix(vec3(1.),vec3(1.21,.93,.69),wear);
      diffuseColor.rgb*=1.+closeUp*(.37*(fibre-.25)*wear-.38*knot-.17*split);
    }else if(uLayer==10.){
      // World-space strata run across neighbouring rock faces. Broken
      // mineral seams catch light above the darker shale beneath.
      float bed=vW.y*1.93+dot(vW.xz,vec2(.21,-.14))+.73*big+.18*salt;
      float seam=fract(bed)-.5;
      float cut=1.-smoothstep(.012,.105+px*2.,abs(seam));
      float spar=1.-smoothstep(.01,.088+px*2.,abs(seam-.115));
      float vein=smoothstep(.32,.69,.62*run+.38*salt);
      float exposed=1.-smoothstep(.027,.086,px);
      diffuseColor.rgb*=1.+exposed*(spar*vein*vec3(.62,.52,.39)-.32*cut);
      s0.y+=exposed*.115*(spar-cut);
    }
  }
`;

// Searchable storage shares its timber and enamel with other furnishings.
// Restrict the detail to broad faces of the same stock, leaving fittings alone.
export const storageFinish = `
  if(finish==36.){
    float crossGrain=faceCoord.y;
    float grain=abs(fract(6.*crossGrain+.39*h+.17*d)-.5);
    float visible=1.-smoothstep(.041,.11,max(footprint.x,footprint.y));
    float splinter=kLip*smoothstep(.33,.64,h);
    diffuseColor.rgb*=1.+visible*(grain-.25)*vec3(.49,.63,.74);
    diffuseColor.rgb+=vec3(.099,.061,.023)*splinter;
    kRough=mix(kRough,.82-.14*d,visible*.66);
  }else if(finish==33.){
    float edge=min(border.x,border.y);
    float steel=1.-smoothstep(.035,.105,max(footprint.x,footprint.y));
    float press=1.-smoothstep(.008,.035,abs(edge-.083));
    float worn=kLip*smoothstep(.41,.67,d);
    diffuseColor.rgb*=1.+steel*(.085-.31*press);
    diffuseColor.rgb+=vec3(.063,.089,.099)*worn;
    kSlope+=steel*press*(faceCoord-.5)*.21;
    kRough=mix(kRough,.32+.23*g,.57*steel);
  }
`;

export const trunkFinish = `
  #if defined(LINDEN) || (defined(VEIL) && (defined(PINE) || defined(DECIDUOUS)))
  {
    // Stem vertices carry a constant atlas coordinate. Sprigs interpolate
    // through the same region, so check the derivatives before shading bark.
    float barkPx=length(fwidth(vW));
    float stemSpan=fwidth(vFaceUV.x);
    if(vFaceUV.x<.055 && stemSpan<.00001 && abs(kFace.y)<.79){
      float across=dot(vW.xz,vec2(6.81,4.17));
      float sharp=1.-smoothstep(.026,.092,barkPx);
      #if defined(DECIDUOUS) && !defined(LINDEN)
        float scar=abs(fract(vW.y*5.9+.47*leafShade)-.5);
        float fleck=smoothstep(.16,.34,abs(fract(across+.29*vW.y)-.5));
        outgoingLight*=1.+sharp*(.088-.55*fleck*(1.-smoothstep(.036,.18,scar)));
      #else
        float ridge=abs(fract(across+.6*leafShade+.18*vW.y)-.5);
        outgoingLight*=1.+sharp*(.14-.46*(1.-smoothstep(.04,.26,ridge)));
      #endif
    }
  }
  #endif
`;

// Modulate the existing reflected light only. Transmission from occupied
// rooms is added after this, and the pane's opacity and depth stay untouched.
export const windowFinish = `
  {
    vec2 edge=min(vFaceUV,1.-vFaceUV);
    float seal=1.-smoothstep(.008,.072,min(edge.x,edge.y));
    float skyBand=abs(fract(dot(vW.xz,vec2(.53))+.32*vW.y)-.5);
    float glint=1.-smoothstep(.012,.112,skyBand);
    float track=abs(fract(dot(vW.xz,vec2(7.31))+.067*vW.y)-.5);
    float wet=uStorm.x*(1.-smoothstep(.024,.096,track))*(1.-smoothstep(.035,.12,fwidth(vFaceUV.x)));
    outgoingLight*=1.-seal*vec3(.36,.25,.19)+vec3(.14,.21,.26)*(glint+wet);
  }
`;
