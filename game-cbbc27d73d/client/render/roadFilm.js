// The vehicle is still in its own frame here, nose towards +X. Bake dirt
// into enamel alone, leaving glass, lamps, running gear and decals intact.
const clamp=x=>Math.max(0,Math.min(1,x));
export const trailerRear=-4.869, trailerFront=1.794;
export function serviceAge(f){
  const h=Math.imul(73856093,f.x)^Math.imul(19349663,f.y);
  const n=Math.imul(h^(h>>>16),0x45d9f3b)>>>0;
  return .19+.81*n/4294967296;
}

export function roadFilm(b,begin,f){
  if(f.kind==='wreck')return; // fire damage has its own palette
  const age=serviceAge(f),phase=age*17;
  const freight=f.kind==='semi',van=f.kind==='van';
  const shoulder=freight?1.22:van?1.02:.87;
  const sill=freight?1.34:van?.97:.79;
  const half=Math.max(f.w,f.h)*.5;
  for(let i=begin,j=begin/3*2;i<b.p.length;i+=3,j+=2){
    if(Math.floor((b.uv[j]+.25)/4)!==42)continue;
    const x=b.p[i],y=b.p[i+1],z=b.p[i+2];
    const top=Math.max(0,b.n[i+1]);
    const flank=clamp(Math.abs(z)/shoulder);
    const wave=.5+.29*Math.sin(x*3.72+phase+z)+.21*Math.sin(7.3*z-1.29*x);
    // Tyres throw the heaviest road film along the rocker and boot.
    const rear=clamp((-x+.45)/half);
    const splash=clamp(1.33-y/sill)*(.34+.52*flank+.29*rear)*(.64+.48*wave);
    const ledge=top*flank**4;
    const dust=age*(.57*splash+.26*ledge+.12*rear+.12*wave);
    // Pale chalking follows the exposed crown. Cooler paint still shows
    // through the thin dust near the roof centre.
    const fade=age*top*(1-flank)*(.042+.065*wave);
    const shade=Math.max(.1,1-dust-.09*age*flank*flank);
    b.c[i]=b.c[i]*shade+dust*.123+fade*.48;
    b.c[i+1]=b.c[i+1]*shade+dust*.099+fade*.49;
    b.c[i+2]=b.c[i+2]*shade+dust*.071+fade*.51;
    if(f.body&&f.body!=='patrol'&&top>0&&y>.55){
      // On older cars clear coat goes cloudy in broad patches. Runoff
      // pools against one drip edge, baked in the car's local frame.
      const sun=clamp((age-.32)*1.5)*top;
      const bloom=clamp((wave-.31)*1.8)*sun*sun;
      const streak=clamp((flank-.54)*2.6)*sun*(.55+.45*Math.sin(phase+3*x+2*z));
      const transfer=1-.32*bloom-.49*streak;
      b.c[i]=b.c[i]*transfer+.119*bloom+.058*streak;
      b.c[i+1]=b.c[i+1]*transfer+.124*bloom+.039*streak;
      b.c[i+2]=b.c[i+2]*transfer+.121*bloom+.023*streak;
    }
    if(freight&&y>3.33&&y<3.355&&x<=trailerFront&&top>.9){
      // Water sits against folded joints and runs to the gutter. Cooler
      // housing and rear corners leave broader dirt shadows.
      const bay=(x-trailerRear)*8/(trailerFront-trailerRear);
      const joint=Math.max(0,1-5*Math.abs(bay-Math.round(bay)));
      const lip=clamp((Math.abs(z)-.76)*2.14);
      const drain=clamp(1.27-Math.hypot((x-1.04)*1.18,z*.95));
      const stain=age*(joint*(.12+.26*wave)+lip*(.26+.28*wave));
      const value=1-stain-.42*drain;
      b.c[i]=b.c[i]*value+stain*.144;
      b.c[i+1]=b.c[i+1]*value+stain*.074;
      b.c[i+2]=b.c[i+2]*value+stain*.029;
    }
  }
}
