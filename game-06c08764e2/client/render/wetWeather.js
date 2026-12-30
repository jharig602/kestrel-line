// Inside the road's wet film block, before the existing meniscus. rainFilm
// already combines retained moisture and the floor's shelter mask.
export const groundWeather=/* glsl */`
#ifdef GROUND
if(uStorey==0. && rainFilm>.001 && wet>.001){
  bool rink=uRegionID==5. && vW.x>45. && vW.x<76. && vW.z>90. && vW.z<107.;
  float thawed=uClimate.w>.5?smoothstep(.8,2.4,uClimate.y):1.;
  float snowCover=max(max(uSky.w,uYear.z),uFront.y);
  float film=rainFilm*wet*(1.-marks.a)*thawed*(1.-snowCover);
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
      float channel=abs(fract(p.y*2.7+2.1*mid+.46*runoff)-.5);
      float thread=1.-smoothstep(.022,.113+.36*pixel,channel);
      float crest=abs(fract(p.x*1.46+1.9*bed+.28*runoff-uTime*.84)-.5);
      float pulse=1.-smoothstep(.018,.23,crest);
      float drain=film*falling*thread*(1.-kPool)*smoothstep(.49,.61,basin);
      float flow=drain*(.23+.77*pulse)*(.56+.44*uFront.z);
      kSlope+=vec2(-.054,.072)*flow;
      kRough=mix(kRough,.19,drain*.54);
      a.rgb+=skyTint*flow;

      if(pool>.008){
        // One jittered impact per cell. Each new drop lands in a different
        // spot. Drift and radius stay inside the cell until the crest fades.
        vec2 cell=p*1.57;
        vec2 seed=gritSeed(floor(cell));
        float cycle=seed.x+uTime*(1.19+.73*seed.y);
        float age=fract(cycle);
        vec2 centre=.5+.21*(fract(seed+floor(cycle)*vec2(.414214,.618034))-.5);
        centre.x+=.034*age*uFront.x;
        vec2 delta=fract(cell)-centre;
        float radius=length(delta);
        float width=.022+min(.051,pixel*.83);
        float wave=radius-age*.277;
        float front=1.-smoothstep(.0,width,abs(wave));
        float wake=1.-smoothstep(.0,width,abs(wave+.064));
        float life=smoothstep(.0,.09,age)*(1.-smoothstep(.38,1.,age));
        float hit=pool*falling*life*(.022/width)*(.74+.64*uFront.z);
        // Transform the radial slope back out of the rotated impact grid.
        vec2 radial=mat2(.8,.6,-.6,.8)*delta/max(radius,.023);
        kSlope+=radial*(front-.63*wake)*hit*.34;
        a.rgb+=vec3(.088,.123,.164)*hit*(front+.21*wake);
      }
    }
  }
}
#endif
`;
