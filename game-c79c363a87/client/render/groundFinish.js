// Work from the existing height, traffic, relief and weather samples.
// The nearest level of detail is in world metres. Fade it with the same
// footprint as the floor atlas so distant joints do not sparkle on phones.
export const groundFinish=/* glsl */`
#ifdef GROUND
{
  float cleanFloor=(1.-marks.a)*fineView;
  if(cleanFloor>.001){
    vec2 metres=vW.xz;
    float grit=.53*scuff+.47*pigment;
    float traffic=smoothstep(.37,.69,.45*mid+.32*big+.23*scuff);
    if(base==2.){
      // Dry oak silvers on the long edges first. Wax survives in the
      // middle of the board. Follow the existing 25 cm courses.
      float board=metres.y*4.;
      float grain=fract(floor(board)*.618034)*.83+.17*big;
      float along=abs(fract(board)-.5);
      float cut=smoothstep(.28,.436,along)*(1.-smoothstep(.436,.5,along));
      float endWear=cleanFloor*(.21+.79*traffic)*cut;
      float varnish=cleanFloor*(1.-cut)*smoothstep(.42,.78,a.a);
      a.rgb*=1.+cleanFloor*(grain-.5)*.174;
      a.rgb=mix(a.rgb,a.rgb*vec3(1.07,1.17,1.25)+vec3(.021,.016,.008),.68*endWear);
      kRough=mix(kRough,.34+.16*grit,.54*varnish);
      kRough=mix(kRough,.81,endWear);
      kSlope.y+=endWear*.074*sign(fract(board)-.5);
    }else if(base==3.&&finishCode!=12.&&finishCode!=13.&&finishCode!=17.){
      // Follow the existing 50 cm enamel or large poured slabs. Keep
      // the hotel carpets and green felt on their own fabric response.
      bool slab=finishCode>=16.;
      vec2 course=metres/(slab?vec2(2.2,1.7):vec2(.5));
      vec2 edge=abs(fract(course)-.5);
      float face=1.-smoothstep(.403,.49,max(edge.x,edge.y));
      float recess=cleanFloor*(1.-face);
      float chip=smoothstep(.54,.78,grit+.12*min(edge.x,edge.y));
      float polishFloor=traffic*cleanFloor*face;
      kPool*=1.-.91*recess;
      kRough=mix(kRough,slab?.52:.256,polishFloor*.63);
      kRough=mix(kRough,.89,recess);
      a.rgb*=1.-recess*chip*.29;
      if(slab){
        // Casts cure at different rates. Water breaks down the cement
        // paste beside a control joint, leaving rough aggregate exposed.
        float castTone=fract(dot(floor(course),vec2(.38197,.75488)));
        float bare=cleanFloor*(1.-smoothstep(.015,.18,marks.a));
        float joint=min((.5-edge.x)*2.2,(.5-edge.y)*1.7);
        float erode=.43*mid+.37*scuff+.2*pigment;
        float spall=bare*smoothstep(.41,.64,erode)*(1.-smoothstep(.01,.15,joint+.1*(.5-grit)));
        float stone=smoothstep(.42,.67,a.a+.28*(pigment-.5));
        a.rgb*=1.+bare*(.126*(castTone-.5)+.13*(grit-.5))-.38*spall;
        a.rgb+=vec3(.102,.092,.078)*stone*spall;
        kSlope+=vec2(scuff-.5,pigment-.5)*(.32*spall);
        kRough=mix(kRough,.91,spall);
      }else{
        // Soften the alternating ceramic base tint without flattening
        // grout, chips or the broad lighting variation across rooms.
        float value=dot(a.rgb,vec3(.27,.62,.11));
        a.rgb*=1.+cleanFloor*face*(.09-.21*smoothstep(.085,.29,value));
      }
    }else if(base==4.){
      // The diamond pattern and fasteners stand proud in material alpha.
      // Burnish these ridges. Retain oxide where a boot cannot reach.
      float raised=smoothstep(.47,.68,a.a);
      float worn=cleanFloor*raised*(.25+.75*traffic);
      float oxide=cleanFloor*(1.-raised)*smoothstep(.46,.74,.44*mid+.56*grit);
      a.rgb=mix(a.rgb,a.rgb*vec3(1.24,.79,.58),oxide*.62);
      a.rgb+=worn*vec3(.053,.064,.068);
      kRough=mix(kRough,.79,oxide*.59);
      kRough=mix(kRough,.21,worn*.82);
      kSlope*=1.+.24*worn;
    }else if(base==1.&&!(uRegionID==5.&&metres.x>45.&&metres.x<76.&&metres.y>90.&&metres.y<107.)){
      // Old asphalt bleaches around exposed stones. Dark binder beds
      // retain moisture. Keep the runoff and repair masks in charge.
      float pavement=cleanFloor*(1.-verge)*(1.-kPool);
      float gravel=smoothstep(.46,.7,a.a+.18*(grit-.5));
      float binder=(1.-gravel)*pavement*(.29+.71*traffic);
      float raised=pavement*gravel*(1.-uStorm.x);
      a.rgb*=1.-binder*(.15+.22*uStorm.x);
      a.rgb+=vec3(.023,.022,.018)*raised;
      kRough=mix(kRough,.83,raised*.44);
      kRough=mix(kRough,.29,binder*uStorm.x);
      // Older exposed aggregate surrounds smoother patches of fresh
      // bitumen. Keep the repair lip off lane paint, shoulders and ice.
      if(uStorey==0. && cover<.414 && marks.a<.18){
        float dryBase=pavement*(1.-smoothstep(.015,.18,marks.a))
                     *(1.-smoothstep(.0,.12,max(uYear.z,uSettled.y)))
                     *(1.-smoothstep(.0,.24,max(kWater,kPool)));
        float grade=.61*mid+.25*big+.14*scuff+.09*(pigment-.5);
        float seal=dryBase*smoothstep(.555,.61,grade);
        float rim=dryBase*(1.-smoothstep(.006,.044,abs(grade-.56)));
        float worn=dryBase*(1.-smoothstep(.31,.47,grade))*gravel;
        a.rgb*=1.-(.18*seal+.14*rim)*(1.-.54*uStorm.x);
        a.rgb+=vec3(.026,.024,.021)*worn*(1.-uStorm.x);
        kRough=mix(kRough,min(kRough,.49-.22*uStorm.x),.74*seal);
        kSlope*=1.-.27*seal;
      }
    }else if(base==5.){
      // Light mineral fragments catch the sun along bedding planes.
      // The green verge and snow remain under their seasonal material.
      float rock=cleanFloor*(1.-verge);
      float plane=fract(dot(metres,vec2(-.49,1.23))+.41*mid+.33*big+.057*scuff);
      float vein=1.-smoothstep(.017,.117,abs(plane-.5));
      float split=rock*smoothstep(.33,.61,grit)*vein;
      float bed=rock*(1.-smoothstep(.15,.38,a.a));
      a.rgb+=split*vec3(.064,.049,.037);
      a.rgb*=1.-bed*(.16+.14*uStorm.x);
      kRough=mix(kRough,.48,.55*split);
      kSlope+=vec2(-.058,.113)*split*sign(plane-.5);
    }
  }
}
#endif
`;

// Called inside the seasonal ground block, before the existing pack blend.
// No new snow on sheltered floors, painted markings or the skating rink.
export const snowFinish=/* glsl */`
#ifdef GROUND
{
  bool rink=uRegionID==5.&&p.x>45.&&p.x<76.&&p.y>90.&&p.y<107.;
  float snowMask=rink?0.:outside*(1.-marks.a)*(1.-lane)*fineView;
  float settling=snowMask*(1.-crusted);
  float pocket=clamp(.62*(.52-snow.a)+.38*(.5-seed),-.4,.4);
  layer=clamp(layer*(1.+settling*pocket),0.,1.);
  float windward=driftLine*.5+.5;
  float compact=snowMask*smoothstep(.54,.81,grain+.21*windward);
  ice*=mix(vec3(1.),vec3(.786,.887,1.038),compact);
  ice+=vec3(.062,.054,.042)*snowMask*windward*fleck;
  kPool*=1.-layer*snowMask;
  snowRough=mix(.92,.49,compact);
}
#endif
`;

// The lower shoulder collects damp fines. Loose angular chips work their
// way into both the cracked edge of the tar and the first tufts of grass.
// Reuse the continuous survey edge where present. Tracks in Blackpine
// have only the red channel, so follow the actual rock-to-field boundary.
export const roadVerge=/* glsl */`
#if defined(GROUND) && COUNTRY == 0
{
  bool rink=uRegionID==5.&&p.x>45.&&p.x<76.&&p.y>90.&&p.y<107.;
  float pack=max(uYear.z,uSettled.y);
  if(outside>.0 && (base==1.||base==5.) && pack<.12 && !rink){
    float survey=texture2D(uSnow,vW.xz/uSize).g;
    float level=survey>0.?mix(cover,survey,.68):cover;
    // The constant 40/255 centre and 105/255 wall aprons must stay
    // clean. Erosion widens only where the survey crosses open ground.
    float margin=smoothstep(.414,.565,level)*(1.-smoothstep(.677,.987,level));
    float paint=1.-smoothstep(.035,.38,marks.a);
    float dryBed=1.-smoothstep(.0,.12,max(kPool,kWater));
    float weight=outside*paint*margin*dryBed*(1.-smoothstep(.0,.12,pack));
    if(weight>.001){
      float scatter=.51*mid+.32*big+.17*dry;
      float grit=.41*grass.a+.34*seed+.25*scuff;
      float edge=level+.34*(scatter-.5)+.21*(grit-.5);
      float torn=1.-smoothstep(.0,.16,abs(edge-.53));
      float apron=smoothstep(.46,.81,edge);
      float moss=apron*smoothstep(.29,.67,grain+.24*(scatter-.5));
      float stone=smoothstep(.39,.64,grit+.17*(mid-.5));
      float soak=clamp(.26*uClimate.x+.86*uStorm.x,0.,1.);
      // Dry road dust, iron-rich quarry spoil and compressed forest loam.
      vec3 loam=uRegionID==6.?vec3(.192,.102,.058):vec3(.122,.084,.051);
      vec3 fines=loam*(.58+.81*scatter)*(1.-soak*vec3(.48,.52,.57));
      vec3 chips=mix(vec3(.194,.182,.159),vec3(.291,.224,.15),float(uRegionID==6.));
      chips*=(.73+.64*seed)*(1.-.23*soak);
      vec3 bed=mix(fines,chips,stone*(.52+.36*torn)*fineView);
      bed=mix(bed,field,moss*(uTerrain>1.5?.21:.72));
      float wash=weight*(.38+.34*torn+.18*apron);
      under=mix(under,bed,wash);
      kSlope+=vec2(scuff-grass.a,seed-mid)*(.28*wash*fineView);
      float rough=.87-.46*soak*(1.-stone);
      kRough+=(rough-kRough)*wash;
    }
  }
}
#endif
`;
