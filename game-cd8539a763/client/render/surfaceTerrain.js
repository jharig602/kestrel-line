// All lengths below are in world metres. Keep the pattern stationary under
// zoom, with screen derivatives for the smallest gaps and raised edges.
export const terrainMath=`
vec2 gritSeed(vec2 p){
  vec3 h=fract(p.xyx*vec3(.1031,.1030,.0973));
  h+=dot(h,h.yzx+33.33);
  return fract((h.xx+h.yz)*h.zy);
}
float joint(vec2 uv,float width){
  vec2 d=abs(fract(uv+.5)-.5);
  vec2 aa=max(vec2(.0001),fwidth(uv)*.55);
  vec2 mask=1.-smoothstep(vec2(width),width+aa,d);
  return max(mask.x,mask.y);
}
// Distance to the nearest chip, distance to a fracture and local face angle.
vec4 fragments(vec2 p){
  vec2 cell=floor(p),f=p-cell;
  float nearD=8.,farD=8.;
  vec2 slope=vec2(0.);
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
    vec2 delta=vec2(float(i),float(j)),seed=gritSeed(cell+delta);
    vec2 v=delta+.12+.76*seed-f;
    float d=dot(v,v);
    if(d<nearD){farD=nearD;nearD=d;slope=seed-.5;}
    else farD=min(farD,d);
  }
  return vec4(sqrt(nearD),sqrt(farD)-sqrt(nearD),slope);
}
`;
export const terrainFinish=`
{
  // Paint and inlays must stay legible. Low contrast road fills can wear.
  float unpainted=1.-.91*signalPaint;
  float edge=4.*verge*(1.-verge);
  float rangeFade=1.-smoothstep(.034,.132,length(fwidth(m)));
  float grit=texture2D(uDetail,m*.46+driftUV*.34).r;
  float clump=smoothstep(.31,.71,.46*mid+.30*big+.24*grit);
  if(base==1.||base==5.||base==0.){
    float highway=base==1.?1.-verge:0.;
    float stone=base==5.?1.-verge:0.;
    // Tortuous frost fractures in patches of aged bitumen, grey crushed
    // aggregate along both lips and occasional straight-edged mill repairs.
    if(base==1.){
      vec2 buckle=vec2(texture2D(uCloud,m*.76).r,texture2D(uCloud,m.yx*.49+.65).r);
      vec2 path=m+vec2(mid,grit)*vec2(.36,.125)+driftUV*.85+.29*buckle;
      vec4 split=fragments(path*.74);
      float age=smoothstep(.38,.62,.42*mid+.27*big+.31*buckle.x)*smoothstep(.13,.48,buckle.y);
      float cut=(1.-smoothstep(.007,.027+.024*(1.-rangeFade),split.y))*age;
      float lip=(1.-smoothstep(.02,.098,split.y))*age;
      vec2 repair=(m+vec2(.028*grit,.022*scuff))/vec2(3.4,2.25);
      vec2 id=gritSeed(floor(repair));
      float fresh=step(.81,id.x)*smoothstep(.025,.083,min(.5-abs(fract(repair.x)-.5),.5-abs(fract(repair.y)-.5)));
      float seam=joint(repair,.004)*step(.81,id.x);
      float road=unpainted*highway;
      if(uRegionID==2.){
        // Freight apron: saw cuts, porous slabs and crumbled joint filler.
        vec2 slabs=(m+.023*grit)/vec2(4.75,5.4);
        float gap=joint(slabs,.004);
        float border=joint(slabs,.017);
        vec4 cement=swatch(6.,bend*.234);
        a.rgb=mix(a.rgb,cement.rgb*vec3(.72,.74,.76)*(.65+.45*grit),road*.55);
        a.rgb*=1.-road*(.58*gap+.27*border*grit);
      }else{
        a.rgb*=1.-road*(fresh*.46+.57*seam);
      }
      a.rgb*=1.+road*(.38*(grit-.47)+.24*lip-.83*cut);
      kSlope+=road*(1.-kPool)*split.zw*(lip*.31+.09*cut);
      kRough=clamp(kRough+road*(.13*lip-.12*fresh),.12,.99);
    }
    // Flaky shale beds emerge through fine scree. Larger rusty faces at the
    // quarry, smaller broken frost-heaved slabs on the alpine maps.
    if(base==5.||uTerrain>1.5){
      float yard=uTerrain>1.5?verge:0.;
      float weight=unpainted*clamp(stone+yard,0.,1.);
      vec2 strata=mat2(.90,.43,-.43,.90)*m;
      vec4 chip=fragments(strata*vec2(2.7,4.6)+.31*vec2(mid,grit));
      float facet=smoothstep(.012,.116,chip.y);
      float outcrop=smoothstep(.34,.68,.58*big+.42*mid);
      vec4 granite=swatch(9.,strata*.187+driftUV*.48);
      vec4 ballast=swatch(10.,bend*.331);
      vec3 rock=mix(ballast.rgb,granite.rgb,outcrop)*(.67+.65*grit+.48*chip.z);
      // Cool crushed faces, warmer fines in the cavities. The existing
      // cell distance supplies the edge fade without a second atlas read.
      float gravel=(1.-outcrop)*rangeFade;
      float broken=smoothstep(.31,.71,.62*ballast.a+.38*chip.z);
      float fines=(1.-facet)*(.64+.36*mid);
      rock*=mix(vec3(1.),mix(vec3(.84,.82,.79),vec3(1.16,1.19,1.21),broken)
                * (1.-vec3(.19,.26,.31)*fines),gravel);
      kSlope+=weight*gravel*chip.zw*(.087*broken-.061*fines);
      if(uRegionID==6.)rock*=mix(vec3(.71,.77,.85),vec3(1.32,.88,.61),clump);
      if(uRegionID==2.)rock*=vec3(.79,.82,.84);
      float strataLine=sin(strata.y*15.+mid*9.+grit*.8);
      rock*=.54+.48*facet+.14*strataLine*outcrop;
      a.rgb=mix(a.rgb,rock,.68*weight);
      kSlope+=weight*rangeFade*chip.zw*(.27+.4*(1.-facet));
      kRough=mix(kRough,.86-.25*granite.a+gravel*(.072*fines-.045*broken),weight*.72);
    }
    if(uTerrain<.5){
      // Sastrugi crossing the snowpack. A compact blue windward hollow,
      // a sunlit crest, then thaw debris where the cover is thin.
      float crest=sin(dot(m,vec2(2.14,5.3))+mid*7.+big*14.+.71*grit);
      float bank=smoothstep(.08,.94,crest);
      float lip=smoothstep(.66,.99,crest);
      float depth=smoothstep(.21,.82,.61*mid+.39*big);
      vec3 ice=mix(vec3(.57,.71,.89),vec3(1.09,1.08,1.05),depth);
      ice*=.81+.22*grit+.18*bank+.14*lip;
      a.rgb*=mix(vec3(1.),ice,verge*unpainted);
      a.rgb*=1.-.39*edge*unpainted;
      kSlope+=vec2(.06,.16)*(bank-.56*lip-.28)*verge;
      kRough=mix(kRough,.59+.31*depth,verge);
    }else if(uTerrain<1.5){
      // Tufts over a bed of desiccated needles and humus. Different canopy
      // density in Blackpine, the cut timber site and exposed city verges.
      vec4 litter=swatch(8.,mat2(.86,.51,-.51,.86)*m*.24+driftUV*.41);
      vec4 bark=swatch(24.,m.yx*vec2(.39,.68)+driftUV*.18);
      float coverG=smoothstep(.29,.69,mid*.43+big*.3+.27*litter.a);
      vec3 meadow=uRegionID==4.?vec3(.081,.139,.023):uRegionID==3.?vec3(.249,.193,.046):vec3(.159,.194,.046);
      vec3 leaf=mix(bark.rgb*vec3(.72,.59,.45),meadow,coverG);
      leaf=mix(leaf,litter.rgb,.49)*(.54+.93*grit+.52*(litter.a-.4));
      float needles=smoothstep(.64,.88,bark.a+.13*(grit-.5));
      leaf+=vec3(.13,.077,.021)*needles;
      a.rgb=mix(a.rgb,leaf,.66*unpainted*verge);
      a.rgb*=1.-.34*edge*(1.-grit)*unpainted;
      kSlope+=vec2(litter.a-.39,bark.a-.35)*.25*verge*rangeFade;
    }
  }else{
    float recess=0.,relief=0.;
    if(base==2.){
      // Staggered, 25 cm boards with a nail at each butt joint.
      vec2 pl=m/vec2(2.3,.25);
      pl.x+=gritSeed(vec2(floor(pl.y),9.)).x;
      vec2 end=abs(fract(pl+.5)-.5)*vec2(2.3,.25);
      float nail=1.-smoothstep(.012,.028,length(end-vec2(.046,.055)));
      recess=joint(pl,.009)*.73+nail*.52;
      float saw=texture2D(uDetail,m*vec2(.074,1.49)).r;
      relief=.56*(saw-.5)+.43*(gritSeed(floor(pl)).x-.5);
      a.rgb*=mix(vec3(1.),vec3(1.21,.98,.75),unpainted);
    }else if(base==4.){
      vec2 plate=m;
      vec2 rivet=abs(fract(plate+.5)-.5)-.07;
      float bolt=1.-smoothstep(.022,.043,length(rivet));
      float ox=smoothstep(.47,.76,.52*mid+.48*grit)*joint(plate,.069);
      recess=joint(plate,.011)*.75;
      relief=bolt*.87+.26*(scuff-.5);
      a.rgb=mix(a.rgb,vec3(.28,.084,.027),ox*unpainted*.76);
      kRough=mix(kRough,.34+.5*ox,.55);
    }else if(finishCode==12.||finishCode==13.||finishCode==17.){
      // Alternating pile direction on worn runners and woven green felt.
      float nap=texture2D(uDetail,m*vec2(.39,1.73)).r;
      relief=(nap-.5)*.66+.39*(clump-.5);
      float wear=smoothstep(.32,.71,mid*.62+nap*.38);
      if(finishCode==17.){
        vec3 felt=mix(vec3(.015,.066,.049),vec3(.109,.217,.166),wear);
        a.rgb=mix(a.rgb,felt*(.79+.4*nap),.87*unpainted);
      }else{
        // Faded paths, with a warmer red downstairs and deep mulberry upstairs.
        vec3 dye=finishCode==12.?vec3(1.29,.92,.69):vec3(.81,.77,1.16);
        a.rgb*=mix(vec3(1.),dye*(.69+.6*wear),unpainted);
      }
      kRough=.96;kPool=0.;
    }else{
      bool poured=finishCode==16.||finishCode==18.;
      vec2 course=m/(poured?vec2(2.2,1.7):vec2(.50));
      recess=joint(course,.01)*(poured?.44:.67);
      relief=.24*(gritSeed(floor(course)).x-.5)+.37*(grit-.5);
      if(poured){
        vec4 slab=swatch(6.,bend*.31);
        a.rgb=mix(a.rgb,slab.rgb*(finishCode==18.?vec3(.61,.83,1.):vec3(.94,.86,.78)),unpainted*.54);
        relief-=.24*(1.-smoothstep(.18,.33,slab.a));
      }
    }
    a.rgb*=1.+unpainted*(relief-clamp(recess,0.,.82)*(.41+.59*rangeFade));
    kSlope+=vec2(.19,-.23)*unpainted*(relief-recess)*rangeFade;
  }
}
`;
