// Built per placed object *before* the map combines its meshes. Each record
// selects substrate, recess darkness and corner radius in millimetres.
// Explicitly tagged glass, seals, webbing, etc. retain their own material.
export const materials=['asphalt','snow','lake','shoal','planks','oxide','concrete','brick','forest','granite','ballast','spruce','zinc','ceramic','leather','cloth','plate','steel','ribs','stripe','rubber','window','paint','vents','bark','logs','pine','slate','rope','webbing','paper','wool',
  'stamped roof','container steel','burnt panel','reflected trees','service panel','walnut','carton','quilt',
  'mixer','old boards','masonry','stucco','worn pavement','churned snow','ground litter','steel tread'];
export const furniture={
  interior:[26,34,14],
  bagsCart:[14,32,13], battery:[17,26,4], bits:[17,41,2], blocks:[6,27,16],
  bones:[9,19,9], bunk:[15,32,20], cart:[4,31,6], coal:[10,34,14],
  compactor:[16,43,9], concrete:[6,35,22], deadfall:[24,41,11], desk:[26,27,6],
  diesel:[23,44,7], drill:[17,39,6], drums:[5,34,10], excavator:[5,44,16],
  flat:[4,44,5], forklift:[16,43,10], hoist:[17,41,6], hopper:[18,39,12],
  hoses:[20,47,18], iso:[18,37,7], jacks:[17,39,11], loco:[5,43,14],
  machine:[23,41,6], meal:[26,28,5], mixer:[22,39,8], oil:[22,46,13],
  pallet:[26,37,8], pew:[4,33,8], pickup:[22,42,16], pipes:[17,42,6],
  plant:[11,28,8], pool:[13,27,14], pulp:[25,33,6], pump:[22,35,12],
  quayCrane:[16,46,8], rack:[17,30,4], railcar:[18,47,13], reels:[28,38,20],
  refuse:[5,48,12], saloon:[22,34,18], screen:[17,28,3], sedan:[22,39,19],
  semi:[22,48,17], ski:[26,27,3], skiRack:[4,33,5], skip:[18,49,18],
  sled:[26,33,6], snowdrift:[1,18,26], snowmobile:[20,39,18], spare:[20,45,15],
  spools:[28,36,12], stone:[9,39,16], tanker:[5,45,18], tow:[16,43,11],
  tower:[17,40,7], trolley:[22,35,8], tyres:[20,49,18], valves:[17,44,7],
  van:[22,39,21], wagon:[18,44,9], ward:[15,26,21], wheels:[20,48,14], wreck:[5,55,12]
};
export const monument={
  bronzeHawk:[9,32,18],surveyCoach:[22,42,19],gateCistern:[5,45,18],
  arcadeClock:[17,28,8],coachBoard:[17,29,8],dockScales:[16,39,14],fareBox:[22,34,7],
  'tram-board':[9,29,13],'paint-rig':[18,48,15],'turning-lathe':[18,48,15],'old-clock':[9,29,13],'sand-hopper':[18,48,15],'coal-heap':[9,29,13],
  fieldWard:[22,36,20],datumStone:[9,29,13],gateLorry:[18,48,15],
  lorry:[18,48,15],bus:[22,42,19],shrine:[9,29,13],watertower:[5,45,18],
  helicopter:[17,44,16],statue:[9,32,18],scanner:[23,34,9],ambulance:[22,36,20],
  tram:[18,44,12],marquee:[12,31,12],shunter:[5,46,11],flatbed:[4,43,7],
  punchclock:[17,35,5],bobbin:[28,38,13],gantry:[16,38,9],fuelrack:[5,41,12],
  anchor:[5,42,16],capstan:[17,41,9],paddle:[4,40,9],reels:[28,42,12],
  press:[17,45,16],chimney:[7,36,11],float:[24,47,13],awning:[15,26,5],
  gauge:[22,28,8],davit:[5,44,7],tower:[4,36,13],kilns:[7,41,18],
  skidder:[5,48,17],hide:[24,28,7],canoes:[4,33,6],silo:[12,40,12],
  windfall:[24,39,21],tent:[15,36,19],coach:[22,42,17],pylon:[17,36,11],
  stand:[26,28,6],bell:[17,31,12],fountain:[9,35,22],groomer:[16,49,14],
  gondola:[22,33,19],kiln:[7,39,16],sleigh:[4,35,7],score:[23,29,6],
  crusher:[16,49,19],coreborer:[17,47,11],hopper:[18,48,15],dumper:[5,52,18],
  cable:[20,46,12],shaft:[16,50,9],core:[9,42,12],bank:[10,46,20],
  dish:[22,29,6],medevac:[22,36,14],auger:[17,43,8],belfry:[4,34,11],
  kiosk:[12,35,13],radome:[22,25,16],windmill:[12,32,9],scope:[17,31,12],
  beacon:[5,35,9],loco:[5,50,17],borer:[17,53,15],icefall:[1,27,24],
  valve:[5,43,16],clock:[17,28,7],fan:[17,44,9],liftcage:[16,48,7],
  rotor:[17,47,10],muckcart:[5,54,15]
};
export const containerSkins={
  crate:[26,31,6],duffel:[15,43,14],drum:[5,42,8],pallet:[26,39,5],trunk:[14,39,9],
  pack:[29,45,19],cooler:[22,31,12],ammobox:[17,40,6],tube:[17,37,8],belt:[29,41,6],
  ordnance:[26,42,6],magazines:[17,47,4],medbox:[22,31,9],trauma:[15,37,17],
  firstAid:[15,28,8],cold:[22,34,11],toolbox:[5,39,7],tote:[29,43,8],pail:[12,38,7],
  roll:[14,45,11],case:[20,37,9],locker:[23,40,6],single:[23,37,4],cage:[17,48,5],
  wardrobe:[4,33,7],cabinet:[22,30,6],mail:[12,36,4],archive:[30,29,4],card:[26,33,5],
  gunSafe:[17,42,9],pistolCase:[20,43,14],
  safe:[17,44,10],vault:[16,48,14],cash:[17,35,6]
};
// Sample nearby occluders in a small object-local height grid. No persistent
// shadow map, no access to another location or to dynamic entities.
export function refit(b,start,profile) {
  // A snow surface needs continuous normals across its skirt.
  if(!profile||profile===furniture.snowdrift||b.p.length===start)return;
  const [stock,depth,radius]=profile,{p,n,c,uv}=b;
  let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity;
  for(let i=start;i<p.length;i+=3){
    x0=Math.min(x0,p[i]);x1=Math.max(x1,p[i]);z0=Math.min(z0,p[i+2]);z1=Math.max(z1,p[i+2]);
  }
  const grid=new Float32Array(18*18).fill(-100);
  const sx=15/Math.max(.2,x1-x0),sz=15/Math.max(.2,z1-z0);
  const cell=i=>19+Math.floor((p[i]-x0)*sx)+18*Math.floor((p[i+2]-z0)*sz);
  for(let i=start;i<p.length;i+=3){const k=cell(i);grid[k]=Math.max(grid[k],p[i+1]);}
  const dirs=[-18,18,-1,1,-17,17,-19,19];
  for(let i=start;i<p.length;i+=3){
    const j=i/3*2,k=cell(i),y=p[i+1];
    let shade=0;
    for(const d of dirs)shade+=Math.min(1,Math.max(0,(grid[k+d]-y)*4));
    const s=(1-depth*.00125*shade)*(.69+.31*Math.min(1,Math.max(0,y*3.5)));
    const finish=Math.floor((uv[j]+.25)*.25);
    if(c[i]>1||c[i+1]>1||c[i+2]>1)continue;
    // Reserve narrow, bright hardware and rubber edges. Dark recesses
    // remain dark so small catches, vents and stamped numbers read clearly.
    const l=(c[i]+c[i+1]*2+c[i+2])*.25;
    if((finish===0&&l>.035)||(finish===6&&stock===26)||(finish===4&&stock===29))
      uv[j]+=4*(10+stock-finish);
    for(let u=0;u<3;u++)c[i+u]*=s;
    // Reconstruct wear on each object's local axes. Break up the colour
    // across board ends, cold-rolled panels and oxidised bases. Preserve
    // painted indicators, windows, skin and water.
    if(finish<42&&finish!==1&&finish!==7){
      const u=p[i]-x0,v=p[i+2]-z0;
      const cut=Math.sin(u*11+stock+3*v)*Math.cos(v*17+y*5.1);
      const grain=Math.sin(47*v+u*1.9+11*y);
      const wet=Math.max(0,1-y*4.6);
      const wood=[4,24,25,26,37,41].includes(stock);
      const iron=[5,12,16,17,18,22,23,32,33,34].includes(stock);
      const k=1+cut*(wood?.126:.067)+grain*(wood?.099:.025)-.143*wet;
      const oxide=iron?Math.max(0,cut+.38*wet-.51)*.166:0;
      c[i]=c[i]*k+oxide;c[i+1]=c[i+1]*k+.37*oxide;c[i+2]=c[i+2]*k+.091*oxide;
    }
    if(finish===1||finish===7)continue;
    // Bias the panel normals toward the bevel on exposed box corners.
    const nx=n[i],ny=n[i+1],nz=n[i+2],q=radius*.004;
    if(Math.max(Math.abs(nx),Math.abs(ny),Math.abs(nz))<.999)continue;
    const dx=(p[i]-x0)*sx/7.5-1,dz=(p[i+2]-z0)*sz/7.5-1;
    const a=nx+dx*q,h=ny+(y>.12?1:-1)*q,t=nz+dz*q;
    const norm=1/Math.hypot(a,h,t);
    n[i]=a*norm;n[i+1]=h*norm;n[i+2]=t*norm;
  }
}
