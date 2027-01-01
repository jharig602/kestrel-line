// The existing swatch contains the dye or rust colour and its luminance.
// Keep the pattern locked to the same projection as the object. Sample the
// pixel size before branching so an edge between surfaces can still fade out.
export const fieldWear = /* glsl */`
    float weavePx=1.4*max(fwidth(uv.x),fwidth(uv.y));
    if(cell==15.){
      // Folds preserve the dye. Exposed seams and the tops of the threads
      // lose colour first. Resolve the diagonal ribs only on close objects.
      float ridge=smoothstep(.32,.69,pat.a*.73+.27*d);
      float polish=clamp(.59*ridge+.64*kLip,0.,1.);
      float rib=0.;
      if(weavePx<.009){
        vec2 yarn=uv*1.4;
        rib=sin(410.*yarn.x+202.*yarn.y+.75*h)*(1.-smoothstep(.003,.009,weavePx));
      }
      vec3 dye=mix(original,worn,.72);
      float value=dot(dye,vec3(.21,.72,.07));
      worn=mix(dye,vec3(value),.24*polish)*(.92+.22*polish+.062*rib);
      kSlope+=vec2(.031,-.019)*rib;
      kRough=mix(.94,.72,polish);
    }else if(cell==5.){
      // Exposed edges are abraded to steel. Moisture leaves a darker band
      // below the chipped scale and deposits orange oxide on the rim.
      float crust=smoothstep(.23,.8,rust*.64+runOff*.23+.24*d);
      float rubbed=clamp(kLip*(.32+.68*chipMask),0.,1.);
      float margin=4.*crust*(1.-crust);
      vec3 scale=mix(vec3(.087,.031,.015),vec3(.31,.097,.026),pat.a);
      worn=mix(worn,scale,.56*crust)+vec3(.041,.014,.002)*margin;
      worn=mix(worn,vec3(.225,.213,.194)*(.59+.58*g),.66*rubbed);
      kRough=mix(mix(kRough,.94,crust),.39,rubbed);
      kSlope+=vec2(d-.5,pat.a-.5)*.18*margin*(1.-rubbed);
    }else if(cell==13.){
      // Ceramic tile and dull recessed grout. The grout band fades away
      // as the tile shrinks below a few pixels, avoiding sparkling lines.
      vec2 jointDist=abs(fract(uv*3.5)-.5);
      float pitch=min(jointDist.x,jointDist.y);
      float grout=(1.-smoothstep(.009,.028+2.*weavePx,pitch))*(1.-smoothstep(.017,.063,weavePx));
      float glaze=smoothstep(.21,.66,pat.a*.81+.19*g);
      worn=mix(worn,original*(.91+.27*glaze),.5);
      worn*=1.-.29*grout;
      kRough=mix(.28+.12*(1.-glaze),.88,grout);
      kSlope+=vec2(pat.a-.42,d-.51)*.027*(1.-grout);
    }else if(cell==6.){
      // A narrow pour joint breaks up vertical faces. Filter it out before
      // adjacent formwork bands approach the same screen pixel.
      float side=1.-w.y;
      float joint=abs(fract(uv.y*1.82+.013*(h-.5))-.5);
      float seam=side*(1.-smoothstep(.005,.023+weavePx,joint))
                     *(1.-smoothstep(.015,.07,weavePx));
      float grit=smoothstep(.45,.72,.64*pat.a+.36*d);
      float chalk=clamp(.48*grit+.32*kLip+.18*runOff,0.,1.);
      worn=mix(worn,original*vec3(1.28,1.25,1.16),chalk);
      worn*=1.-.18*seam-.20*side*(1.-foot)*(.45+g);
      kSlope+=vec2(grit-.45,pat.a-.46)*.09;
      kRough=mix(.91,.76,chalk);
    }
`;
