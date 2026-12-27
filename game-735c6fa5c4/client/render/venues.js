import { alleys } from '../../shared/world/maps/passages.js';
// A building's use determines its materials, wall fittings and light. Different
// locations with the same use get their own weave, pigment and trim choices.
const trades = {
  medical:'chemist isolation clinic netaid rescue ward aid rinkaid',
  clerks:'customs post registry mail scale watch bank stationer police dispatch parcels switchman bridge payroll ranger assay office pilot ticket',
  lodging:'flats pension dockers chalet-n chalet-e chalet-w suite upstairs hotel staff pine hare stag dorm lodge hides refuge refuge-b barracks bunk hideout',
  dining:'bakehouse union waiting restaurant kitchen tavern club festival canteen',
  market:'mezzanine wine bazaar auction tackle luggage stores stores-south custody records archives bondhouse warehouse reserves cache vault-store net bond sorting vaulted cold',
  transit:'north-line south-line bypass lobby stands cinema coach pedestrian booths',
  sports:'parachute annex nursery barn skate slalom-store rental lift outfit boathouse',
  green:'seed glasshouse',
  works:'garage garage-row print diesel depot parts foundry engine distillery turbine generators workshop pumps pump-hall compressor boiler refit mill batteries winch motor shed fuel boatyard pulley aerial pulper turbines winding',
  lab:'escape sluice exchange switchgear radio array screen weather broadcast rectifier plates cryolab seals bunker ups astronomy comms cooling',
  water:'laundry cistern-pine intake baths spa vault pump bores culvert tail drain cistern sump filter gallery',
};
const categories = Object.fromEntries(Object.entries(trades).flatMap(([type,ids])=>ids.split(' ').map(id=>[id,type])));
const palette = {
  medical:['#295e61','#386975','#526e65'], clerks:['#36606d','#503a38','#385051'],
  lodging:['#78322f','#385442','#35476e','#845635'], dining:['#892d24','#894326','#335557'],
  market:['#576344','#535767','#745032'], transit:['#27626d','#743c31','#453252'],
  sports:['#2a536b','#873624','#255a47'], green:['#2d5034','#305552'],
  works:['#88421b','#78552b','#475765'], lab:['#224557','#33476a','#345b59'],
  water:['#276876','#2c5474','#3b6966'], passage:['#404447','#324755','#4d4039'],
};
const warm=[1,.57,.26],cool=[.52,.86,1],white=[.83,1,.9];
const profiles=new WeakMap();
export function venue(map,q) {
  if(!q) return null;
  if(profiles.has(q)) return profiles.get(q);
  const type=q.id?.endsWith('-link')?'passage':q.id==='watch'&&map.id==='blackpine'?'lab':categories[q.id];
  if(!type) {profiles.set(q,null);return null}
  let seed=17;
  for(const ch of map.id+q.id) seed=(seed*31+ch.charCodeAt(0))>>>0;
  const colors=palette[type], tone=colors[seed%colors.length];
  const coolRoom=['lab','medical','water','green'].includes(type);
  const lamp=type==='medical'?white:coolRoom?cool:['lodging','dining','clerks'].includes(type)?warm:null;
  const trim=coolRoom?'#8ce9d8':type==='works'?'#ffb03e':type==='sports'?'#f3e2c1':'#d7b376';
  const style={type,tone,seed,trim,lamp,id:q.id};
  profiles.set(q,style);
  return style;
}

// Paint in metres once at level load. Only paint spans belonging to this
// surface. An inset courtyard, ice rink or yard keeps its own deck color.
export function inlays(g,map,z,P,at) {
  g.save();g.scale(P,P);
  for(const q of map.zones){
    if((q.z||0)!==z||q.openAir||!q.name)continue;
    const profile=venue(map,q);
    if(!profile)continue;
    const {type,tone,seed,trim}=profile;
    const w=q.x1-q.x0+1,d=q.y1-q.y0+1;
    g.save();g.translate(q.x0,q.y0);
    g.beginPath();
    for(let y=0;y<d;y++){
      let start=-1;
      for(let x=0;x<=w;x++){
        const owns=x<w&&at(q.x0+x,q.y0+y)===q.surface;
        if(owns && start<0) start=x;
        if(!owns && start>=0){g.rect(start,y,x-start,1);start=-1}
      }
    }
    g.clip();
    const rect=(c,...r)=>{g.fillStyle=c;g.fillRect(...r)};
    const border=(c,t,x,y,W,D)=>{g.strokeStyle=c;g.lineWidth=t;g.strokeRect(x,y,W,D)};
    const band=(c,y,h)=>rect(c,0,y,w,h);
    const stripe=(c,x,s)=>rect(c,x,0,s,d);
    const cross=(x,y)=>{rect('#f6eacdca',x-.28,y-.84,.56,1.68);rect('#f6eacdca',x-.84,y-.28,1.68,.56)};
    const ring=(x,y,r,c,t)=>{g.strokeStyle=c;g.lineWidth=t;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.stroke()};
    rect(tone+'44',0,0,w,d);
    if(['transit','clerks','lodging'].includes(type)){
      // Wall-to-wall runners with a contrasting woven edge and brass inlay.
      const width=Math.min(3+seed%3,w-2), u=(w-width)/2;
      stripe(tone+'d0',u,width);
      for(const x of [u+.09,u+width-.17])stripe(trim+'ce',x,.08);
      for(let y=1.4;y<d;y+=1.6){
        g.save();g.translate(w/2,y);g.rotate(Math.PI/4);border(trim+'76',.075,-.4,-.4,.8,.8);g.restore();
      }
      if(type==='clerks'||q.id==='lobby'){
        band(tone+'b5',d*.5-1,2);
        for(const r of [1.5,1.8,2.3])ring(w/2,d/2,r,trim+'ae',.09);
        const n=6+seed%6;
        for(let j=0;j<n;j++){
          g.save();g.translate(w/2,d/2);g.rotate(j*Math.PI*2/n);rect(trim+'ae',-.06,1,.12,1.21);g.restore();
        }
      }
    } else if(['medical','dining','water','green'].includes(type)) {
      // Encaustic and glazed tiles. Kitchens get a coarser checker.
      const step=type==='dining'?1:type==='water'?.55:.78;
      for(let y=0,j=0;y<d;y+=step,j++)for(let x=step*(j%2);x<w;x+=step*2)
        rect(tone+(type==='dining'?'94':'68'),x,y,step,step);
      border(trim+'8c',.14,1.28,1.28,w-2.56,d-2.56);
      if(type==='medical'){
        band('#beddd4a1',d*.5-.15,.3);stripe('#beddd4a1',w*.5-.15,.3);
        rect('#862d2bec',w*.5-1.18,d*.5-1.18,2.36,2.36);cross(w*.5,d*.5);
      }
      if(type==='water')for(let j=0;j<3;j++)border('#86e5e48e',.12,1.6+j*.33,1.6+j*.33,w-3.2-j*.66,d-3.2-j*.66);
      if(type==='green')for(let x=1;x<w-1;x+=4)stripe('#432e20a4',x,.33);
    } else if(type==='works'||type==='market'||type==='passage') {
      const along=w>=d;
      if(!along){g.translate(w,0);g.rotate(Math.PI/2)}
      const a=along?w:d,b=along?d:w;
      for(const y of [b*.5-1.35,b*.5+1.15]){
        rect('#181c23ac',0,y-.08,a,.38);
        for(let x=.2;x<a;x+=1.55)rect(trim+'c7',x,y,1.25,.2);
      }
      if(type==='works') {
        for(let x=1;x<a;x+=1.15){
          g.save();g.translate(x,1.28);g.rotate(.6);rect('#f9bd537f',0,0,.38,.9);g.restore();
        }
      } else if(type==='market') {
        for(let x=1;x<a-3;x+=4)for(const y of [1,b-3])border('#e3ca9585',.1,x,y,3,2);
      }
    } else {
      // Thick rubber cable traces in control rooms, ski tracks in rentals.
      for(const x of [1.7,w-2.2]) {
        stripe(tone+'c0',x,.55);stripe(trim+'9d',x+.14,.09);stripe(trim+'9d',x+.32,.07);
      }
      if(type==='lab')for(let i=0;i<3;i++)ring(w/2,d/2,1+i*.61,trim+'77',.08);
      if(type==='sports') for(let y=1;y<d;y+=1.5){
        g.fillStyle=trim+'94';g.beginPath();g.moveTo(w/2,y);g.lineTo(w/2+.5,y+.7);g.lineTo(w/2-.5,y+.7);g.fill();
      }
    }
    // A darker skirt holds the room against its walls, independently of lighting.
    border('#07101152',2.4,0,0,w,d);
    g.restore();
  }
  // Slush, gutter channels, drains and worn loading lines in the new lanes.
  if(z===0)for(const [x,y,n] of alleys[map.id]||[]){
    const u=map.id==='relay'||map.id==='mill'?x+1:x-2;
    g.fillStyle='#2d323799';g.fillRect(u,y,2,n);
    g.fillStyle='#161f29b8';g.fillRect(u+.13,y,.22,n);
    for(let j=0;j<n;j++){
      g.fillStyle='#caa551be';g.fillRect(u+1.7,y+j,.13,.63);
      if(j%4===1){
        g.fillStyle='#242f39';g.fillRect(u+.15,y+j,.72,.68);
        for(let i=0;i<4;i++){
          g.fillStyle='#819095';g.fillRect(u+.19,y+j+.07+i*.16,.63,.066);
        }
      }
    }
  }
  for(const f of map.fittings||[]) if(f.z===z && f.kind!=='wagon'){
    g.fillStyle='#0d101767';g.fillRect(f.x-.09,f.y-.06,f.w+.18,f.h+.24);
  }
  g.restore();
}

// Replaces one of the generic wall fittings. The callbacks use tangent, height
// and depth coordinates, so alcoves and side walls get the same treatment.
export function wallDisplay(v,p,k) {
  const {type,tone,trim,seed}=v;
  const metal='#323b40', white='#e1dcca', wood='#734427';
  const slab=(y,h,c,d=.06,w=.97,u=0)=>p(u,y,d/2,w,h,d,c);
  if(type==='medical'||type==='water'){
    slab(.3,1.18,tone);slab(1.39,.09,trim,.095);
    if(type==='medical'&&k<.46){
      slab(.67,.51,'#a8342a',.08,.51);slab(.85,.12,white,.1,.34);slab(.75,.32,white,.1,.12);
    }else{
      slab(.65,.63,white,.13,.8);slab(.83,.38,'#617a80',.14,.68);slab(.8,.055,metal,.16,.53);
    }
  }else if(type==='works'||type==='lab'){
    slab(.4,1,metal,.12,.84);slab(.56,.66,tone,.15,.69);
    for(let i=0;i<3;i++)slab(.7+i*.13,.047,i===0?trim:'#98a3a5',.16,.42-i*.055,-.05);
    slab(.48,.075,k<.23?'#ea603f':trim,.17,.22,.17);
  }else if(type==='sports'||type==='passage'){
    slab(.2,1.43,metal,.09);slab(.75,.13,trim,.14);
    for(let i=0;i<3;i++){
      slab(.28,1.24,i===1?tone:'#63747e',.153,.26,(i-1)*.31);
      slab(1.31,.07,white,.17,.16,(i-1)*.31);
    }
  }else if(type==='lodging'||type==='transit'){
    // A mountain print in a gilt frame.
    slab(.7,.76,wood,.07,.85);slab(.75,.66,trim,.08,.76);slab(.79,.58,tone,.1,.69);
    slab(1.12,.105,white,.11,.12,k>.5?.14:-.14);
    slab(.84,.12,'#6d967f',.11,.68);
    slab(.9,.13,white,.12,.38,.07);
  }else{
    // Files, canisters, dishes or grow trays.
    const colors=type==='dining'?[white,wood,'#548375']:type==='green'?['#476333','#688f52','#798644']:[tone,trim,'#b58961'];
    slab(.12,1.32,wood);
    for(const y of [.56,1.05]){
      slab(y,.055,metal,.19);
      for(let i=0;i<3;i++)slab(y+.06,.21+((seed+i)%3)*.057,colors[(i+seed)%3],.15,.21,(i-1)*.27);
    }
  }
}
