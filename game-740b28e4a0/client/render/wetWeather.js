// Inside the road's wet film block, before the existing meniscus. rainFilm
// already combines retained moisture and the floor's shelter mask.
export const groundWeather=/* glsl */`
#ifdef GROUND
if(uStorey==0. && rainFilm>.001 && wet>.001){
  bool rink=uRegionID==5. && vW.x>45. && vW.x<76. && vW.z>90. && vW.z<107.;
  float thawed=uClimate.w>.5?smoothstep(.8,2.4,uClimate.y):1.;
  float snowCover=max(max(uSky.w,uYear.z),uFront.y);
  float film=rainFilm*wet*(1.-marks.a)*thawed*(1.-snowCover);
  // Clear glaze on exposed pavement. The wet reservoir persists as the
  // shower passes, then fades with drainage or warming.
  if(!rink && uClimate.w>.5 && uClimate.y<=0.){
    float glaze=rainFilm*wet*(1.-marks.a)*(1.-snowCover)*(.48+.52*kPool);
    kRough=mix(kRough,.085,glaze);
    a.rgb+=vec3(.037,.054,.068)*glaze*(.6+.4*big);
  }
  if(!rink && film>.001){
    // The open sky reflects in deeper pockets long after the drops stop.
    // Do not introduce a second lightning flash in reduced-flash mode.
    float pool=film*kPool;
    float flash=min(uFront.w,uStorm.z);
    float lip=4.*kPool*(1.-kPool);
    vec3 skyTint=vec3(.026,.043,.061)*(.71+.46*big+.82*flash);
    a.rgb+=skyTint*pool*(.43+lip);
    kRough=mix(kRough,.115+.049*uFront.x,pool*.65);

    // dx/dy are the existing derivatives of world metres divided by four.
    float pixel=4.*max(length(dx),length(dy));
    float closeRain=1.-smoothstep(.029,.112,pixel);
    float falling=closeRain*uSky.z;
    if(falling>.002){
      // Narrow moving threads drain through aggregate lows into the pool.
      // Anchor the channels to the road and advect only their highlights.
      vec2 p=mat2(.8,-.6,.6,.8)*vW.xz;
      float channel=abs(fract(p.y*2.7+2.1*mid+.46*runoff+.29*big)-.5);
      float thread=1.-smoothstep(.022,.113+.36*pixel,channel);
      float crest=abs(fract(p.x*1.46+1.9*bed+.28*runoff-uTime*.84)-.5);
      float pulse=1.-smoothstep(.018,.23,crest);
      float drain=film*falling*thread*(1.-kPool)*smoothstep(.49,.61,basin)
                 *smoothstep(.32,.66,.64*runoff+.36*mid);
      float flow=drain*(.23+.77*pulse)*(.56+.44*uFront.z);
      kSlope+=vec2(-.054,.072)*flow;
      kRough=mix(kRough,.19,drain*.54);
      a.rgb+=skyTint*flow;

      rainBasin=pool;
    }
  }
}
#endif
`;

// Apply after the last road and water swatches. The main water sheet
// has no asphalt branch. The ground pass already masks sheltered pools,
// soil hollows, painted lines, frozen ground and the skating rink.
export const rainImpacts=/* glsl */`
#if (defined(GROUND) && COUNTRY == 0) || COUNTRY == 2
if(uSky.z>.002 && uSurvey<.5 && uRegionID!=8.){
  #ifdef GROUND
    float pool=max(rainBasin,kWater*(1.-marks.a))*float(uStorey==0.);
  #else
    // Broken waves hide small impacts. They read further on still water.
    float pool=water*(1.-.54*min(1.,rippleStrength));
  #endif
  float pixel=4.*max(length(dx),length(dy));
  float frost=max(max(uYear.z,uSettled.y),max(uSky.w,uFront.y));
  float thaw=uClimate.w>.5?smoothstep(.8,2.4,uClimate.y):1.;
  float falling=uSky.z*thaw*(1.-frost)*(1.-smoothstep(.043,.126,pixel));
  if(pool*falling>.003){
    // Stagger the rows. The cell controls the clock only, so two
    // successive drops need not have the same size, centre or strength.
    vec2 cell=mat2(.8,-.6,.6,.8)*vW.xz*1.31;
    float row=floor(cell.y);
    cell.x+=fract(row*(.1031*row+.234));
    vec2 key=floor(cell),seed=gritSeed(key);
    float cycle=seed.x+uTime*(1.17+.83*seed.y);
    float age=fract(cycle);
    vec2 drop=gritSeed(key+fract(floor(cycle)*vec2(.414214,.618034))*23.);
    float strength=smoothstep(.0,.24,.135+.795*uSky.z-drop.x);
    vec2 centre=.5+.22*(fract(seed+drop)-.5);
    centre.x+=.024*age*uFront.x;
    vec2 delta=fract(cell)-centre;
    float radius=length(delta);
    float width=.022+min(.051,pixel*.76);
    float wave=radius-age*.277*(.71+.29*drop.y);
    float front=1.-smoothstep(.0,width,abs(wave));
    float wake=1.-smoothstep(.0,width,abs(wave+.069));
    float life=smoothstep(.0,.09,age)*(1.-smoothstep(.38,1.,age));
    float hit=pool*falling*life*strength*(.031/width)*(.72+.41*uFront.z);
    // A brief rebound at the point of impact, then a crest and a dim
    // trough. Only the portion facing the sky glints. Fade subpixel lips.
    vec2 radial=mat2(.8,.6,-.6,.8)*delta/max(radius,.024);
    float bead=(1.-smoothstep(.04,.24,age))*(1.-smoothstep(.0,width,radius));
    float glint=.56+.44*dot(radial,vec2(.6,-.8));
    float light=(.84*front-.25*wake)*glint+.49*bead;
    kSlope+=radial*(front-.63*wake)*hit*.24;
    a.rgb=max(vec3(0.),a.rgb+vec3(.082,.112,.136)*light*hit);
  }
}
#endif
`;
