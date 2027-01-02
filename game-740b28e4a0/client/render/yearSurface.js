import {freshPowder} from './freshPowder.js';
import {snowFinish,roadVerge} from './groundFinish.js';
// Broad windward ridges and damp pockets, shared by blades and the soil
// they grow on. Wavelengths of 5–20 metres, independent of texture repeats.
export const soilColour=/* glsl */`
float dryField(vec2 p){
  vec2 bend=p+1.9*sin(p.yx*vec2(.32,.41)+uRegionID);
  vec2 n=sin(vec2(dot(bend,vec2(.37,.19)),dot(bend,vec2(-.26,.64))));
  return smoothstep(-.77,.82,dot(n,vec2(.67,.43))+.25*sin(dot(p,vec2(.98,.74)))-.31*uClimate.x);
}
vec3 meadowTint(float dry){
  vec3 living=mix(vec3(.061,.124,.035),vec3(.189,.218,.073),uYear.w);
  vec3 hay=mix(vec3(.191,.119,.052),vec3(.275,.221,.091),uYear.x);
  return mix(mix(vec3(.108,.076,.041),living,uYear.x),hay,dry);
}
`;

// The same world-space fields are sampled by the terrain and its borders.
// The pack is a persistent depth, independent of falling snow and camera motion.
export const seasonGround=/* glsl */`
#if COUNTRY != 3
if(uClimate.w>.5 && (base==0.||base==1.||base==5.)){
  float outside=1.;
  #ifdef GROUND
    outside=(1.-texture2D(uLamp,vW.xz/uSize).a)*float(uStorey==0.);
  #endif
  #if COUNTRY == 2
    // The river mesh also holds every dry bank, island and distant hill.
    // Only fade the seasonal pack on the way into the actual water.
    outside=1.-smoothstep(.015,.39,vFaceUV.x);
  #endif
  vec2 p=vW.xz;
  vec4 grass=texture(uMat,vec3(p*.32+driftUV*.19,11.));
  float seed=texture2D(uDetail,p*1.75).r;
  float grain=.39*mid+.23*big+.21*seed+.17*grass.a;
  float turf=base==0.?1.:smoothstep(.16,.78,cover+.35*(grain-.5));
  vec3 straw=mix(vec3(.09,.051,.028),vec3(.32,.214,.085),grain);
  vec3 fresh=mix(vec3(.052,.132,.021),vec3(.203,.273,.067),uYear.w);
  vec3 field=mix(straw,fresh,uYear.x);
  field*=.4+.62*grain+.55*grass.a+.8*(seed-.5);
  field+=.23*grass.rgb;
  float dry=dryField(p);
  float summer=float(uRegionID==3.||uRegionID==4.)*(1.-uYear.z);
  vec3 meadow=meadowTint(dry);
  if(uRegionID==4.){
    // Shaded moss gives way to dry bronze needles on higher ground.
    meadow=mix(meadow,mix(vec3(.058,.079,.031),vec3(.198,.113,.046),dry),.54);
  }
  field=mix(field,meadow*(.48+.68*grain+.32*grass.a+.39*(seed-.5)),.73*summer);
  float petals=smoothstep(.64,.81,seed)*smoothstep(.46,.71,mid);
  field+=uYear.w*petals*vec3(.41,.36,.22);
  field=mix(field,vec3(.45,.128,.024),uYear.y*smoothstep(.52,.77,seed)*.7);
  float growth=uTerrain>1.5?.25:uTerrain<.5?.99:.65;
  float pigment=marks.a;
  if(uTerrain<.5) pigment*=1.-smoothstep(.27,.63,marks.b)*(1.-uYear.z);
  vec3 under=mix(a.rgb,mix(field,marks.rgb,pigment),turf*growth);
  float bareRoad=summer*(1.-turf)*(1.-marks.a)*float(base==1.||base==5.);
  under*=mix(vec3(1.),mix(vec3(.73,.79,.84),vec3(1.31,1.19,1.08),dry),bareRoad);
  under*=1.-.19*uClimate.x;
  ${roadVerge}
  float crusted=smoothstep(.33,.74,uYear.z*.97+.96*(grain-.5)+.15*turf);
  float lane=0.;
  if(uRegionID==1.&&p.x>=105.&&p.x<234.){
    bool entry=p.x<134.;
    float u=smoothstep(0.,1.,entry?(p.x-105.)/29.:(234.-p.x)/22.);
    float width=mix(entry?3.15:.85,4.,u);
    float along=p.y-mix(entry?72.5:72.,68.5,u)+.16*(mid-.5);
    float limit=entry?mix(3.15,16.,u)/width:4.;
    float band=abs(mod(along,width)-width*.5);
    lane=(1.-smoothstep(.085,.39,abs(band-.796)+.16*(seed-.5)))
      *(1.-smoothstep(limit-.1,limit+.19,abs(along)/width))*u;
  }
  float layer=outside*crusted*mix(.26+.24*(grain-.5),.99,turf)*(1.-.57*marks.a)*(1.-.76*lane);
  vec4 snow=texture(uMat,vec3(p*.225,0.));
  vec3 ice=vec3(.71,.794,.884)*(.51+.67*snow.a+.38*(grain-.5)+.33*(seed-.5));
  float snowRough=.92;
  ${snowFinish}
  a.rgb=mix(mix(a.rgb,under,outside),ice,layer);
  kSlope=mix(kSlope,vec2(seed-.5,snow.a-.5)*.22,layer);
  kRough=mix(kRough,snowRough,layer);
  kSnowMass=layer;
  ${freshPowder}
}
#endif
`;
export const seasonObjects=/* glsl */`
#if defined(SWAY) || defined(GRIME) || defined(STONE) || defined(BANK) || defined(ROOF)
if(uClimate.w>.5) {
  float grove=texture2D(uCloud,vW.xz*.064).r;
  float scatter=texture2D(uDetail,vW.xz*.67+vW.y*.09).r;
  float coating=smoothstep(.23,.76,uYear.z+.47*(grove-.5)+.68*(scatter-.5));
  #ifdef SWAY
    float lightness=dot(diffuseColor.rgb,vec3(.27,.61,.12));
    float stem=0.;
    #if defined(DECIDUOUS) && !defined(LINDEN)
      stem=1.-step(.1,vFaceUV.x);
    #elif defined(USE_MAP)
      stem=1.-step(.055,vMapUv.x);
    #endif
    vec3 leaf=mix(vec3(.152,.104,.043),vec3(.048,.127,.019),uYear.x);
    #ifdef DECIDUOUS
      #ifdef DOGWOOD
        // Dull wine reds, rusty tips and lingering olive leaves on the same bush.
        float rank=max(0.,(vFaceUV.x-.25)/.75);
        float warmth=min(1.,.49*grove+.27*scatter+.51*rank);
        vec3 summer=mix(vec3(.029,.064,.018),vec3(.098,.172,.037),warmth);
        vec3 fall=mix(vec3(.068,.071,.023),vec3(.235,.042,.021),smoothstep(.26,.71,warmth));
        fall=mix(fall,vec3(.31,.116,.028),smoothstep(.63,.88,warmth));
        leaf=mix(summer,vec3(.127,.192,.047),uYear.w*.69);
        leaf=mix(leaf,fall,uYear.y);
      #else
      // Preserve each tree's pigment through the summer recolour. The ratio
      // survives the tint ramp across each spray. Pale new growth gathers on
      // the exposed ends, with a cooler cast inside the crown. Both ends of
      // the palette match the linear luminance of the original summer green.
      float pigment=vColor.r/max(.001,vColor.r+vColor.g);
      float tip=clamp(vColor.g*2.4+.32*(scatter-.5),0.,1.);
      float warmth=smoothstep(.385,.705,pigment+.17*(tip-.42));
      vec3 summer=mix(vec3(.039,.124,.075),vec3(.113,.107,.029),warmth);
      leaf=mix(leaf,summer,uYear.x*(1.-uYear.z));
      vec3 spring=mix(vec3(.058,.148,.028),vec3(.156,.266,.037),smoothstep(.33,.72,grove+.34*(scatter-.5)));
      leaf=mix(leaf,spring,uYear.w);
      #ifdef LINDEN
        // Concentrate a few pale blossoms at the tips of selected sprays.
        float buds=step(.72,vFaceUV.y)*smoothstep(.58,.72,scatter)*smoothstep(.6,.9,vMapUv.x);
        leaf=mix(leaf,vec3(.59,.401,.213),buds*uYear.w);
      #endif
      vec3 fire=mix(vec3(.43,.049,.008),vec3(.81,.385,.013),smoothstep(.35,.63,grove+.4*(scatter-.5)));
      leaf=mix(leaf,fire,uYear.y);
      leaf=mix(vec3(.064,.045,.034),leaf,max(uYear.x,max(uYear.w,uYear.y)));
      #endif
    #elif defined(PINE)
      // Keep the instance tint and warm outer tips through the seasonal
      // recolour. The separate rime blend below stays neutral.
      float growth=clamp(1.65*vColor.r/max(.001,vColor.r+vColor.b)-.19,0.,1.);
      leaf=mix(vec3(.016,.053,.042),vec3(.058,.084,.026),growth)
          +uYear.w*vec3(.049,.079,.003);
      #ifndef UNDERSTORY
        // Cool blue-grey needles near the trunk, dull brass on older exposed
        // tips. Avoid the snow side of the atlas and retain winter colours.
        float needles=1.-step(.5,vFaceUV.x);
        float summer=needles*uYear.x*(1.-uYear.z)*(1.-uYear.w);
        leaf+=mix(vec3(.001,-.001,.007),vec3(.016,-.005,.002),growth)*summer;
      #endif
      coating*=smoothstep(.17,.59,scatter);
    #endif
    float lum=.34+min(2.2,lightness*4.9);
    vec3 green=leaf*lum*(.63+.76*scatter);
    #ifdef UNDERSTORY
      // Keep stems and seed heads distinct from the background but follow
      // the same dry swales. Retain the wood and snow blends below.
      vec3 bed=meadowTint(dryField(vW.xz));
      #ifdef BLADE
        green=mix(green,bed*(.94+.51*scatter)*lum,.74);
      #else
        green=mix(green,bed*(.85+.41*scatter)*lum,.38*(1.-uYear.y));
      #endif
    #endif
    vec3 rime=vec3(.61,.73,.84)*(.25+.32*lum+.43*scatter);
    vec3 bark=diffuseColor.rgb;
    #if defined(DECIDUOUS) && !defined(LINDEN)
      bark=mix(bark,vec3(.56,.62,.69),coating*smoothstep(.46,.96,kFace.y)*.66);
    #endif
    kSnowMass=coating*(1.-stem);
    diffuseColor.rgb=mix(mix(green,rime,coating),bark,stem);
  #else
    float openAir=1.-texture2D(uLamp,vW.xz/uSize).a;
    #ifdef ROOF
      openAir=1.;
    #endif
    float cap=coating*smoothstep(.53,.99,kFace.y)*openAir;
    #ifdef ROOF
      cap=coating*smoothstep(.47,.94,kFace.y)*(.64+.36*scatter);
    #endif
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.66,.74,.82)*(.68+.57*scatter),cap*.82);
    kRough=mix(kRough,.94,cap);
  #endif
}
#endif
`;
