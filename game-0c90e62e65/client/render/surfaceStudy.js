// Reuse the terrain array. Entries 32–47 are colour textures. The fourth
// channel stores luminance, used sparingly as a dirt/roughness mask.
export const groundStudy=`
if(uPatina>.5){
  vec2 p=vW.xz;
  float grain=texture2D(uDetail,p*.18).r;
  float wear=smoothstep(.29,.69,.48*mid+.24*big+.28*grain);
  float clean=1.-signalPaint;
  if(base==1.){
    // Use two independent orientations across a block, with road pigment
    // and wet depressions retained from the district's own ground masks.
    vec4 roadA=swatch(44.,mat2(.88,.475,-.475,.88)*p*.86+.68*driftUV);
    vec4 roadB=swatch(44.,mat2(-.56,.828,.828,.56)*p*1.29+vec2(.38,.73)+.33*driftUV);
    vec4 tar=mix(roadA,roadB,.18+.59*wear);
    // The leaf and tyre imagery is a close view of ~1 m of tarmac.
    // Suppress light outliers so an oak leaf cannot look like a pothole.
    vec4 aggregate=swatch(0.,p*.221+driftUV*.17);
    tar.rgb=mix(aggregate.rgb,min(tar.rgb,vec3(.179,.165,.144)),.48+.24*mid);
    vec3 asphalt=tar.rgb*vec3(.69,.76,.84)*(.71+.52*big+.33*grain);
    float pavement=(1.-verge)*(.86-.31*uStorm.x);
    if(uRegionID==2.)pavement*=.54;
    if(uRegionID==6.)asphalt*=vec3(1.16,.98,.83);
    a.rgb=mix(a.rgb,asphalt,clean*pavement*(1.-kPool));
    a.rgb*=1.-signalPaint*.55*clamp(1.-tar.a*1.53,0.,1.)*(1.-verge);
    kSlope=mix(kSlope,vec2(roadA.a-roadB.a,tar.a-.34)*.31,.59*pavement*(1.-kPool));
    kRough=mix(kRough,.83-.24*wear,pavement*(1.-uStorm.x));
  }
  if((base==5.||base==1.)&&uTerrain<1.5){
    bool snow=uTerrain<.5;
    vec2 u=mat2(.82,.57,-.57,.82)*p+driftUV*.74;
    vec4 field=swatch(snow?45.:46.,u*(snow?.56:.63));
    vec4 detail=swatch(snow?45.:46.,p.yx*(snow?.91:.92)+.57+driftUV*.21);
    vec4 bed=mix(field,detail,.18+.67*wear);
    float coverage=clean*verge;
    if(snow){
      // Leave broad clean banks between patches of churned snow.
      float tracked=smoothstep(.32,.66,.62*big+.38*mid);
      vec3 bank=bed.rgb*vec3(1.05,1.03,1.)*(.69+.43*mid);
      a.rgb=mix(a.rgb,bank,coverage*(.19+.68*tracked));
      kSlope+=vec2(field.a-detail.a,bed.a-.67)*coverage*.46;
    }else{
      vec3 debris=bed.rgb*vec3(.93,1.05,.86)*(.63+.64*mid+.23*grain);
      a.rgb=mix(a.rgb,debris,coverage*(.66+.23*wear));
      kSlope+=coverage*vec2(detail.a-.29,field.a-.29)*.31;
    }
  }
  if(base==2.){
    // Align the four courses in each sample with the existing 25 cm joints.
    vec4 oak=swatch(41.,p*vec2(.36,1.));
    a.rgb=mix(a.rgb,oak.rgb*(.57+.56*mid+.4*grain),clean*.65);
    kRough=mix(kRough,.74-.35*wear,.72*clean);
  }
  if(base==4.){
    // Keep the bolt grid in the base material. The light patch baked
    // into the steel reference should not repeat at every panel centre.
    // Continuous UVs keep derivatives small where neighbouring plates meet.
    vec2 steelUV=mat2(.77,.23,-.23,.77)*p+.64*driftUV;
    vec4 plate=swatch(47.,steelUV);
    vec3 lot=fract(floor(p).xyx*vec3(.1031,.11369,.13787));
    lot+=dot(lot,lot.yzx+19.19);
    float roll=fract((lot.x+lot.y)*lot.z);
    float zinc=clamp(plate.a-.47,-.22,.17);
    vec3 brushed=plate.rgb*(.82+.42*mid-.71*zinc);
    a.rgb=mix(a.rgb,brushed,clean*(.27+.19*roll));
    a.rgb*=1.+clean*(roll-.5)*.15;
    kRough=mix(kRough,.57-.21*zinc+.13*(roll-.5),clean*.57);
  }
}
#ifdef GROUND
#if COUNTRY == 0
{
  vec2 p=vW.xz;
  float grain=texture2D(uDetail,p*.18).r;
  float rangeFade=1.-smoothstep(.055,.12,length(fwidth(p)));
  // Finish after the swatches. A vehicle-width repair or a snowbank
  // should still read at normal camera distance, even with mipmapping.
  if(uStorey==0.&&(uRegionID==1.||uRegionID==5.)&&(base==1.||base==5.)){
    bool winter=uRegionID==5.&&uYear.z>.15;
    float path=base==1.?1.-verge:0.;
    float laneWear=0., shoulder=0.;
    if(uRegionID==1.&&p.x>=105.&&p.x<234.){
      // Match the lanePaint easing at both ends of the customs plaza.
      bool entry=p.x<134.;
      float u=smoothstep(0.,1.,entry?(p.x-105.)/29.:(234.-p.x)/22.);
      float spacing=mix(entry?3.15:.85,4.,u);
      float crossRoad=p.y-mix(entry?72.5:72.,68.5,u);
      float edge=abs(crossRoad)-mix(entry?3.15:3.4,16.,u);
      float falloff=smoothstep(105.,116.,p.x)*(1.-smoothstep(225.,234.,p.x));
      float strip=1.-smoothstep(.25,1.62,edge+.59*(mid-.5)+.29*(grain-.5));
      path=max(path,strip*falloff);
      shoulder=falloff*(1.-smoothstep(.28,2.54,abs(edge-.32)));
      float offset=abs(mod(crossRoad,spacing)-spacing*.5);
      laneWear=(1.-smoothstep(.06,.57,abs(offset-.81)))*falloff*strip*u;
    }
    if(winter){
      // Leave the ice, its painted rings and the tiled forecourt alone.
      bool rink=p.x>45.&&p.x<76.&&p.y>90.&&p.y<107.;
      // The existing line atlas carries the plough and tyre paths.
      float chalk=max(ink.r,ink.g);
      path=max(path,smoothstep(.17,.42,ink.a)*(1.-smoothstep(.08,.3,chalk))*float(ink.b<.11));
      if(rink)path=0.;
      laneWear=smoothstep(.34,.81,ink.a)*(1.-smoothstep(.04,.19,chalk));
      shoulder=smoothstep(.12,.66,ink.a)*smoothstep(.03,.24,ink.b-ink.r);
    }
    if(path>.001){
      vec2 wobble=vec2(mid,grain)-.5;
      vec2 tear=vec2(texture2D(uCloud,p*.41).r,texture2D(uCloud,p.yx*.53).r);
      vec2 buckled=p+driftUV*1.84+wobble*.43+.116*vec2(scuff,big)+.46*tear;
      vec4 slab=fragments(buckled*vec2(.29,.39));
      float mask=smoothstep(.46,.65,.48*mid+.35*grain+.17*tear.x);
      float lip=(1.-smoothstep(.003,.058,slab.y))*mask;
      float crack=(1.-smoothstep(.003,.018,slab.y))*mask;
      float grit=uPatina>.5?swatch(44.,p*.48+driftUV*.29).a:grain;
      float tar=(.046+.071*big+.069*grain+.081*(scuff-.5))*(.41+1.56*grit);
      tar*=.94+.14*slab.z+.10*slab.w;
      vec3 baseTar=tar*(winter?vec3(.44,.46,.49):vec3(.83,.81,.78));
      vec3 finish=mix(baseTar,a.rgb,winter?.15:.278);
      float pigment=smoothstep(.13,.58,max(marks.r,marks.g))*marks.a;
      if(winter){
        pigment*=1.-smoothstep(.01,.09,ink.b-ink.r);
        finish*=.52+.54*grain+.41*scuff;
      }
      float scrape=clamp(.61+.57*grain-.39*lip-.31*scuff,0.,1.);
      finish*=1.-(.19+.3*mask)*laneWear-.14*lip;
      finish=mix(finish,marks.rgb*.94,min(1.,pigment*scrape*(.56+grit)));
      finish*=1.-.89*crack;
      float flecks=smoothstep(.47,.73,.68*grain+.32*scuff);
      if(winter){
        float slush=shoulder*smoothstep(.32,.65,.33*mid+.21*grain+.28*scuff+.18*grit);
        slush+=.27*smoothstep(.59,.77,.4*grain+.6*scuff)*(1.-laneWear);
        finish=mix(finish,vec3(.44,.49,.52),slush*.82);
      }else{
        vec2 cell=p*8.;
        vec2 seed=gritSeed(floor(cell));
        float debris=1.-smoothstep(.12,.41,length(fract(cell)-.25-.5*seed));
        finish=mix(finish,vec3(.48,.246,.063)*(.56+seed.x),debris*step(.58,seed.y)*clamp(shoulder*.44+lip*flecks,0.,1.)*smoothstep(.36,.64,grain)*(.4+seed.x));
      }
      a.rgb=mix(a.rgb,finish,path*(1.-.81*kPool)*(1.-.33*uStorm.x));
      kRough=mix(kRough,(winter?.53:.79)-.18*laneWear,path*(1.-uStorm.x));
    }
  }
  // Local wear follows the landing of the coach and the arc of the
  // articulated truck. Distances are expressed in metres, in map space.
  if(uStorey==0.&&uRegionID==1.&&p.x>108.&&p.x<133.&&p.y>48.&&p.y<69.){
    vec2 nearCab=p-vec2(122.5,54.5);
    float approach=nearCab.y-.64+.59*nearCab.x-.024*nearCab.x*nearCab.x;
    float tread=abs(abs(approach)-.81);
    float smear=(1.-smoothstep(.042,.176,tread))*smoothstep(-14.,-6.,nearCab.x)*(1.-smoothstep(-1.,1.,nearCab.x));
    a.rgb*=1.-smear*(.37+.41*grain);
    float litter=length((nearCab+vec2(1.74,1.21))*vec2(.44,.85));
    float margin=(1.-smoothstep(1.3,4.6,litter))*(.27+.73*grain);
    vec2 cell=p*9.;
    vec2 seed=gritSeed(floor(cell));
    float leaf=(1.-smoothstep(.127,.37,length(fract(cell)-.25-.5*seed)))*step(.59,seed.x);
    a.rgb=mix(a.rgb,vec3(.42,.197,.035)*(seed.y+.58),margin*leaf*.83*rangeFade);
  }
  if(uStorey==0.&&uRegionID==5.&&p.x>77.&&p.x<96.&&p.y>89.&&p.y<104.){
    vec2 fromCoach=p-vec2(84.,100.);
    float along=fromCoach.x;
    float curve=fromCoach.y+.054*along*along+.12*grain;
    float cut=abs(abs(curve)-.68);
    float arc=smoothstep(-1.,.5,along)*(1.-smoothstep(6.3,9.,along));
    float churn=arc*(1.-smoothstep(.055,.392,cut+.09*scuff));
    float pocket=(1.-smoothstep(.96,2.38,length(vec2((p.x-82.)*.45,fromCoach.y))))*grain;
    float mud=clamp(churn+.86*pocket,0.,1.);
    a.rgb=mix(a.rgb,vec3(.073,.059,.044)*(.48+grain),.86*mud);
    kRough=mix(kRough,.43,mud);
  }
  if(finishCode==12.||finishCode==13.){
    vec3 carpet=a.rgb;
    float raised=texture2D(uDetail,p*.38).r;
    float dye=dot(carpet,vec3(.36,.47,.17));
    a.rgb=mix(carpet,vec3(dye),.21)*(.49+.41*raised);
  }
}
#endif
#endif
`;

// World coordinates carry the same snow grain over banks and wall skirts.
export const powder=`
{
  vec2 xy=vW.xz+vW.y*vec2(.061,-.094);
  float drift=texture2D(uCloud,xy*.31).r;
  vec4 snow=texture(uMat,vec3(xy*.225+.027*drift,0.));
  float fleck=texture2D(uDetail,xy*2.65).r;
  float fine=texture2D(uDetail,xy*vec2(.68,3.1)+drift*.22).r;
  float packing=uPatina>.5?swatch(45.,xy*.29+.11*drift).a:snow.a;
  float ice=smoothstep(.26,.71,.37*fine+.29*packing+.34*drift);
  float trace=sin(37.*xy.y+9.*xy.x+drift*18.+3.*fine);
  float crust=.71+.31*snow.a+.29*(fleck-.5)+.23*(packing-.5)+.037*trace;
  diffuseColor.rgb=mix(vec3(.63,.735,.819),vec3(.94,.968,.984),ice)*crust;
  kSlope=vec2(fleck-.5,fine-.5)*.21+vec2(.014,.036)*trace;
  kRough=.94-.19*ice;
  if(uClimate.w>.5){
    vec4 bank=texture(uMat,vec3(xy*.52,11.));
    vec3 soil=mix(vec3(.136,.087,.044),vec3(.064,.109,.035),uYear.x);
    float skin=smoothstep(.15,.71,uYear.z+.36*(drift-.5)+.18*(fine-.5));
    diffuseColor.rgb=mix(.37*bank.rgb+soil*(.36+fleck+.42*bank.a),diffuseColor.rgb,skin);
  }
}
`;

export const propStudy=`
// Local finishes for outcrops, fallen trees, packed snow and basin water.
// Keep the fallback colour and geometry when optional sheets are offline.
if(finish>=55.&&finish<=59.){
  kLip=0.;
  if(finish==55.){
    vec2 q=vec2(vW.x+.42*vW.y,vW.z-.61*vW.y);
    vec4 granite=uField>.5?swatch(9.,uv*.82):vec4(.31,.3,.28,.44);
    float dirt=texture2D(uCloud,q*.23).r;
    float grain=texture2D(uDetail,q*2.35).r;
    float fault=abs(fract(vW.y*2.4+q.x*.71+.53*dirt+.16*d+.18*grain)-.5);
    float fissure=1.-smoothstep(.005,.048,fault);
    float moss=smoothstep(.54,.73,.53*dirt+.23*grain+.24*g)*smoothstep(.0,.64,kFace.y);
    vec3 flake=mix(vColor.rgb,granite.rgb,.41)*(.49+1.81*granite.a)*(.43+1.04*grain);
    diffuseColor.rgb=mix(flake,vec3(.137,.135,.043)*(.27+1.47*d),moss*.77)*(1.-fissure*.61);
    // Wet fissures retain a dark seam between the larger glints of mica.
    float crystal=smoothstep(.57,.8,.43*granite.a+.57*grain)*(1.-moss);
    float soak=uStorm.x*smoothstep(.26,.77,dirt+fissure*.58);
    diffuseColor.rgb*=1.-.27*soak;
    diffuseColor.rgb+=crystal*vec3(.089,.082,.071);
    kRough=.87-.28*crystal-.24*soak;
    kSlope=vec2(granite.a-.45,grain-.5)*.54;
  }else if(finish==56.){
    vec2 p=faceCoord*vec2(2.41,1.86);
    vec4 bark=uField>.5?swatch(24.,p):vec4(.25,.16,.08,.32);
    float split=smoothstep(.61,.94,sin(93.*p.x+6.*g+2.7*d));
    float peel=smoothstep(.482,.621,.46*g+.32*bark.a+.22*d);
    vec3 stem=mix(vColor.rgb*2.16,bark.rgb,.36)*(.62+2.1*bark.a);
    diffuseColor.rgb=mix(stem,vec3(.39,.217,.094)*(.71+.52*g),peel)*(.97-.47*split);
    // Rain collects in longitudinal bark cracks and exposed sapwood
    // stays lighter. Preserve the saw cut on the separate end-cap tag.
    float gap=split*(1.-peel);
    float absorb=uStorm.x*(.21+.57*gap+.13*drip);
    diffuseColor.rgb*=1.-absorb*vec3(.36,.41,.47);
    kSlope=vec2(bark.a-.37-.17*gap,d-.5)*.51;
    kRough=.86-.18*peel-.25*absorb;
  }else if(finish==57.){
    vec2 p=faceCoord-.5;
    float ring=length(p)+.013*g+.024*d;
    float split=1.-smoothstep(.001,.014,abs(p.y+.41*p.x+.034*d));
    diffuseColor.rgb=vColor.rgb*(1.04+.21*sin(179.*ring)-.65*split+.41*(d-.5));
    kRough=.82;
  }else if(finish==58.){
    // Feather the skirt into the deck with stationary grains. The second
    // coordinate stores metres above the local terrain before grading.
    float dust=texture2D(uDetail,vW.xz*4.26).r;
    float spread=texture2D(uCloud,vW.xz*1.71).r;
    float depth=faceCoord.y+.067*(spread-.5)+.089*(dust-.5);
    if(depth<.046)discard;
    ${powder}
    // A bank is a cover object, independent of nearby trees. As snow
    // recedes, expose gravel seams and chipped rock on the steeper faces.
    if(uClimate.w>.5 && uYear.z<.8){
      vec2 bankUV=vW.xz+vec2(.39,-.74)*depth+.11*spread;
      vec4 rock=uField>.5?swatch(9.,bankUV*.57):texture(uMat,vec3(bankUV*.5,5.));
      float seam=abs(fract(4.7*depth+.6*bankUV.y+.88*spread+.21*dust)-.5);
      float cut=1.-smoothstep(.014,.085,seam);
      float showing=smoothstep(.15,.61,1.-kFace.y+.49*spread+.22*(dust-.5));
      showing*=smoothstep(.06,.28,depth)*(1.-smoothstep(.08,.67,uYear.z));
      vec3 ledge=mix(vec3(.104,.078,.051),rock.rgb,.57);
      ledge*=(.4+1.51*rock.a)*(.48+dust)*(1.-.49*cut);
      diffuseColor.rgb=mix(diffuseColor.rgb,ledge,showing);
      kSlope+=showing*vec2(dust-.5,rock.a-.47)*.53;
    }
    float loose=smoothstep(.024,.23,depth);
    float grit=uField>.5?swatch(1.,vW.xz*.41).a:dust;
    diffuseColor.rgb*=mix(.48+.28*grit+.42*dust,1.,loose);
    kSlope+=vec2(dust-.5,grit-.5)*(.47-.34*loose);
    // The upper lip is scoured on the windward side. Narrow deposits
    // on the lee face follow the same front as the loose grains.
    float windward=dot(kFace.xz,vec2(-.963,-.270));
    float ridge=smoothstep(.27,.59,.48*grit+.39*spread+.13*dust);
    float fresh=uFront.y*loose*ridge*smoothstep(-.52,.41,kFace.y);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.61,.72,.82),fresh*(.28-.15*windward));
    kRough=mix(kRough,.63+.22*ridge,fresh);
  }else{
    // A shallow moving lens over the submerged tile grid. Accumulate
    // the reflection in the same pass as the permanent fittings.
    vec2 p=vW.xz;
    float wave=sin(p.y*33.+g*12.+uTime*.79)+sin(p.x*21.+p.y*7.+d*4.-uTime*.66);
    vec2 grid=abs(fract((p+.007*wave)*9.)-.5);
    float jointLine=smoothstep(.46,.5,max(grid.x,grid.y));
    float glimmer=smoothstep(1.21,2.,wave)*smoothstep(.26,.64,g);
    float rim=smoothstep(0.,.21,min(border.x,border.y));
    diffuseColor.rgb=vColor.rgb*(.62+.78*rim+.24*wave-.31*jointLine)+vec3(.51,.71,.72)*glimmer;
    kSlope=vec2(wave*.031,(g-.5)*.17);kRough=.138;
  }
}

if(uPatina>.5){
  if(finish>=46.&&finish<=54.){
    // Face-fit trim on manufactured parts, world scale on the continuous
    // trailer, burnt shell and flat timber. The two spaces never slide.
    float slot=finish-14.;
    vec2 local=clamp(faceCoord,vec2(0.),vec2(1.));
    vec2 fieldUV=vec2(uv.x,-uv.y);
    if(slot==32.)local=fieldUV*vec2(.61,.85);
    if(slot==33.)local=fieldUV*vec2(1.02,.91);
    if(slot==34.)local=twist*.77;
    if(slot==35.)local=vec2(uv.x*.74,-vW.y*.88+.57);
    if(slot==37.)local=fieldUV*vec2(.68,1.25);
    if(slot==39.)local=fieldUV*vec2(.98,1.32);
    vec4 chip=swatch(slot,local);
    float bias=.92+.19*g-.33*runOff;
    vec3 authored=chip.rgb*bias;
    if(slot==32.)authored*=.33+.92*vColor.rgb;
    if(slot==33.)authored*=.94+1.18*vColor.rgb;
    if(slot==36.)authored*=.63+1.7*vColor.rgb;
    if(slot==37.)authored*=.71+1.35*vColor.rgb;
    if(slot==38.)authored*=.64+vColor.rgb;
    if(slot==39.)authored=vColor.rgb*(.15+2.97*chip.a)*(.67+.53*g);
    diffuseColor.rgb=mix(vColor.rgb*.66,authored,slot==35.?.96:.91);
    kSlope=vec2(.1*(d-.5),.15*(chip.a-.46));
    kRough=slot==35.?.13:slot==39.?.92:slot==34.?.88:.65-.27*chip.a;
  }else if(finish==42.){
    // Dust follows the actual panels, with broad reflected sky on their
    // crowns and a darker, dirtier sill below the doors.
    vec4 paint=swatch(32.,vec2(uv.x*.53,-uv.y*.72));
    float grit=smoothstep(.11,.51,1.-paint.a);
    float dirt=clamp(.21*grit+.22*runOff+.25*(1.-foot)+.16*kLip,0.,.64);
    diffuseColor.rgb*=.76+.37*paint.a-.27*dirt;
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.071,.057,.036),dirt*.46);
    kRough=.25+.46*dirt;
  }else if(finish==43.){
    vec4 pine=swatch(35.,vec2(uv.x*.76,-vW.y*.81+.67));
    diffuseColor.rgb=mix(diffuseColor.rgb,pine.rgb,.6);
    kRough=.135;
  }
}
`;

export const reflectedSky=`
if(uPatina>.5&&(enamelID==42.||enamelID==43.||enamelID==49.)){
  vec2 sky=reflectedRay.xz+vec2(.14*vW.x,.13*vW.z);
  vec2 projected=vec2(dot(sky,vec2(.69,.53)),.53-.51*reflectedRay.y-.22*cloudBand+.08*vW.y);
  vec4 trees=swatch(35.,projected);
  float glass=float(enamelID!=42.);
  float light=open*(1.-uNight);
  float hot=smoothstep(.48,.82,trees.a);
  vec3 reflected=trees.rgb*vec3(.47,.59,.71)*(.41+.72*cloudBand);
  outgoingLight=mix(outgoingLight,outgoingLight*.51+reflected*.59+env*.1,glass*light);
  outgoingLight+=light*(1.-glass)*reflected*(.069+.21*fresnel+.074*hot);
}
`;
