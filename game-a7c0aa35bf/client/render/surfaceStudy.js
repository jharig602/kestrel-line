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
    vec4 plate=swatch(47.,p);
    a.rgb=mix(a.rgb,plate.rgb*(.87+.53*mid),clean*.68);
    kRough=mix(kRough,.72-.51*plate.a,.66);
  }
}
#ifdef GROUND
#if COUNTRY == 0
{
  vec2 p=vW.xz;
  float grain=texture2D(uDetail,p*.18).r;
  float rangeFade=1.-smoothstep(.055,.12,length(fwidth(p)));
  // Per-floor occlusion is packed into the cover map. It survives
  // roof cutaways and contains only permanent scenery.
  // Local wear follows the landing of the coach and the arc of the
  // articulated truck. Distances are expressed in metres, in map space.
  if(uStorey==0.&&uRegionID==1.&&p.x>108.&&p.x<133.&&p.y>48.&&p.y<69.){
    vec2 nearCab=p-vec2(125.5,54.);
    float approach=nearCab.y-.64+.59*nearCab.x-.024*nearCab.x*nearCab.x;
    float tread=abs(abs(approach)-.81);
    float smear=(1.-smoothstep(.042,.176,tread))*smoothstep(-14.,-6.,nearCab.x)*(1.-smoothstep(-1.,1.,nearCab.x));
    a.rgb*=1.-smear*(.37+.41*grain);
    float litter=length((nearCab+vec2(3.74,1.21))*vec2(.44,.85));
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
  float contact=texture2D(uSnow,vW.xz/uSize).g;
  a.rgb*=1.-contact*(.67+.22*scuff);
  kPool*=1.-.82*contact;
}
#endif
#endif
`;

export const propStudy=`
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
