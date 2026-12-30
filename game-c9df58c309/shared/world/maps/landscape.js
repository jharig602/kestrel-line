import { passages, keepClear } from './passages.js';
// All substantial furniture has a matching footprint in the simulation.
// A role describes the business in a building, independent of its floor material.
const rooms={
  ward:'ward isolation chemist clinic aid netaid rinkaid rescue infirmary',
  desk:'assay office customs registry post mail watch bank stationer police dispatch parcels switchman bridge payroll ranger hides watch-house',
  bunk:'pension flats dorm dockers staff lodge chalet-n chalet-e chalet-w suite pine hare stag refuge refuge-b bunk',
  meal:'canteen bakehouse union restaurant kitchen tavern club festival waiting',
  pew:'cinema coach stands ticket lobby pedestrian',
  machine:'cryolab boiler cooling pumps batteries plates garage garage-row print diesel depot parts foundry engine distillery turbine generators workshop pump-hall winding winch motor refit compressor mill shed',
  screen:'screen seals radio array broadcast weather astronomy switchgear exchange comms sluice rectifier',
  plant:'glasshouse seed',
  rack:'warehouse bondhouse luggage bond sorting stores stores-south records reserves vaulted cache cold watchroom custody bazaar',
  ski:'annex rental nursery skate barn parachute outfit lift',
  pool:'baths spa laundry bores cistern sump vault filter',
  log:'landing burn tarn',
};
const use=Object.fromEntries(Object.entries(rooms).flatMap(([type,list])=>list.split(' ').map(id=>[id,type])));
export const yardLines=[28,35,41,87,93];

export const yardEnd = line => line <= 41 ? 282 : 138;

export function landscape(def) {
  const floors=def.floors.map(rows=>rows.map(r=>[...r])), a=floors[0], w=a[0].length,h=a.length;
  const fittings=[],id=def.id;
  const fixed=[...def.extracts,...def.spawns,...def.posts,...def.marks.map(m=>({...m,x:m.x+m.w/2,y:m.y+m.h/2,radius:Math.hypot(m.w,m.h)/2}))];
  const reserved=(x,y,z)=>fixed.some(p=>(p.z||0)===z&&Math.hypot(p.x-x-.5,p.y-y-.5)<(p.radius||1)+.9);
  // Peel off the borders left behind by the two expansions. Preserve natural
  // ridges on the summit and actual cave walls underground.
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    if(a[y][x]!=='R')continue;
    const edge=x===0||x===w-1||y===0||y===h-1;
    if(edge) {
      if(id==='freight'||id==='checkpoint')a[y][x]=(x+y)%23<7?(id==='freight'?'#':'b'):'f';
      if(id==='blackpine')a[y][x]='f';
    } else if(id==='checkpoint'||id==='freight'||id==='resort'||
      (id==='relay' && (x===103||x===135||y===79||y===125)))a[y][x]='.';
  }
  function run(x,y,len,tile,vertical=false){
    for(let i=0;i<len;i++){
      const u=x+(vertical?0:i),v=y+(vertical?i:0);
      if(a[v][u]==='.'&&!reserved(u,v,0))a[v][u]=tile;
    }
  }
  if(id==='checkpoint'){
    // Low inspection islands, staggered vehicle chicanes and a walkable plaza.
    for(const [x,y,n] of [[14,42,9],[48,43,10],[80,43,7],[91,71,9],[7,74,13],[56,74,11]])run(x,y,n,'f');
    for(const y of [13,20,37,56])run(95,y,4,'b',true);
    for(const [x,y] of [[28,46],[39,51],[31,62],[36,70],[123,74],[132,82]])run(x,y,4,'o');
    def.zones.push({id:'square',name:'Cordon Square',x0:99,x1:130,y0:72,y1:78,surface:'road',z:0});
  }
  if(id==='freight'){
    // Both yards now connect to the quay. Relocate the truck off the rails.
    Object.assign(def.marks.find(m=>m.kind==='flatbed'),{y:37});
    Object.assign(def.marks.find(m=>m.kind==='shunter'),{x:6,y:27});
    for(const cy of yardLines) {
      const y=cy-1;
      for(let x=1;x<yardEnd(cy);x++){
        if(a[y][x]==='s'&&a[y+1][x]==='s'){
          const start=x;
          while(a[y][x]==='s'&&a[y+1][x]==='s') {
            a[y][x]=a[y+1][x]='v';x++;
          }
          fittings.push({kind:'wagon',x:start,y,z:0,w:x-start,h:2});x--;continue;
        }
        for(const v of [y,y+1]){
          if(a[v][x]==='C') {
            const dest=[y+2,y-1,y+3].find(k=>a[k][x]==='.'&&!reserved(x,k,0));
            if(dest==null)throw Error('No platform space');
            a[dest][x]='C';
          }
          a[v][x]='.';
        }
      }
    }
    for(const x of [28,66,106,130])run(x,110,6,'f');
  }
  if(id==='resort'){
    // A meandering belt of firs crosses the hill behind the chalets.
    for(let i=4;i<124;i+=4){
      run(i,54+Math.round(2*Math.sin(i/7)),1,'t');
      if(i%16===0)run(i+1,54,2,'n');
      if(i<88||i>104)run(i,93+Math.round(1.6*Math.cos(i/6)),1,'t');
    }
    for(let i=5;i<84;i+=6)run(103+Math.round(2*Math.sin(i/7)),i,1,'t');
  }
  if(id==='relay'){
    for(const x of [6,29,59,90,116]){run(x,78,6,'n');run(x+3,77,1,'t');}
    for(const y of [6,30,64,78,106])run(135,y,7,'f',true);
  }
  if(id==='tunnels'){
    // Open out the old crosscut into an octagonal blasting chamber.
    for(let y=73;y<=92;y++)for(let x=40;x<=60;x++){
      if(Math.abs(x-50)+Math.abs(y-83)<16&&a[y][x]==='R')a[y][x]='.';
    }
    for(const x of [43,55])for(const y of [78,87]){run(x,y,2,'#');run(x,y+1,2,'#');}
    def.zones.push({id:'blast',name:'Blast Chamber',x0:40,y0:74,x1:60,y1:91,surface:'rock',z:0});
  }
  // Furnish each place to suit its purpose. Leave room around every new
  // island and never cover a stair, search point, guard post or spawn.
  passages(def,a);
  const occupied=new Set();
  for(const q of def.zones){
    const kind=id==='blackpine'&&q.id==='watch'?'screen':use[q.id];
    if(!kind)continue;
    const z=q.z||0,g=floors[z], width=q.x1-q.x0+1,depth=q.y1-q.y0+1;
    const key=(x,y)=>z*w*h+y*w+x;
    function put(x,y,n,d,existing=false) {
      for(let j=y;j<y+d;j++)for(let i=x;i<x+n;i++)
        if(g[j][i]!== (existing?'o':'.')||occupied.has(key(i,j))||(!existing&&reserved(i,j,z)))return;
      if(!existing) for(let j=y-1;j<=y+d;j++)for(let i=x-1;i<=x+n;i++)
        if(g[j][i]!=='.')return;
      for(let j=y;j<y+d;j++)for(let i=x;i<x+n;i++) {g[j][i]='o';occupied.add(key(i,j));}
      fittings.push({kind,x,y,w:n,h:d,z,venue:q.id});
    }
    for(let y=q.y0;y<=q.y1;y++)for(let x=q.x0;x<=q.x1;x++) {
      if(g[y][x]!=='o'||occupied.has(key(x,y)))continue;
      let end=x+1;
      while(end<=q.x1&&g[y][end]==='o'&&!occupied.has(key(end,y)))end++;
      if(end-x>=2) {put(x,y,end-x,1,true);x=end-1;}
    }
    if(kind==='log')continue;
    const [n,d,sx,sy]=({
      bunk:[2,1,4,3],ward:[2,1,5,4],machine:[3,2,7,6],screen:[3,1,5,4],
      meal:[2,2,5,5],pew:[4,1,6,3],plant:[3,2,6,5],rack:[4,1,7,4],
      desk:[2,1,5,4],ski:[3,1,6,5],pool:[3,2,6,6]
    })[kind];
    for(let j=0;j<Math.floor((depth-4-d)/sy)+1;j++){
      const y=q.y0+2+j*sy;
      for(let x=q.x0+2+(j%2 && kind!=='pew' ? 1:0);x+n<=q.x1-1;x+=sx){
        if(x<q.x0+width/2 && x+n>q.x0+width/2-1)continue;
        if (!keepClear(id,q.id,x,y)) put(x,y,n,d);
      }
    }
  }
  return {...def,fittings,floors:floors.map(g=>g.map(r=>r.join('')))};
}
