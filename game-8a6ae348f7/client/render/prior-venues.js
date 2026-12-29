import { makeRng } from '../../shared/core/rng.js';
import { localWall } from './fittingsWall.js';
import {design,roomFinish,lightFor} from './prior-districts.js';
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
  const plan=design(map.id,q.trade||q.id);
  const type=q.id?.endsWith('-link')?'passage':q.id==='watch'&&map.id==='blackpine'?'lab':map.id==='resort'&&q.id==='garage'?'sports':categories[q.trade||q.id]||(plan?'works':null);
  if(!type) {profiles.set(q,null);return null}
  let seed=17;
  for(const ch of map.id+q.id) seed=(seed*31+ch.charCodeAt(0))>>>0;
  const colors=palette[type], tone=colors[seed%colors.length];
  const coolRoom=['lab','medical','water','green'].includes(type);
  const lamp=type==='medical'?white:coolRoom?cool:['lodging','dining','clerks'].includes(type)?warm:null;
  const trim=coolRoom?'#8ce9d8':type==='works'?'#ffb03e':type==='sports'?'#f3e2c1':'#d7b376';
  const style={type,tone,seed,trim,lamp,id:q.id,...plan};
  if(plan)style.lamp=lightFor(plan.style,seed);
  profiles.set(q,style);
  return style;
}

// Paint in metres in the local detail layer. Only paint spans belonging to this
// surface. An inset courtyard, ice rink or yard keeps its own deck color.
export function inlays(g,map,z,P,at,bounds) {
  g.save();g.scale(P,P);
  for(const q of map.zones){
    if((q.z||0)!==z||q.openAir||!q.name)continue;
    if(bounds&&(q.x1+1<bounds[0]||q.y1+1<bounds[1]||q.x0>bounds[2]||q.y0>bounds[3]))continue;
    const profile=venue(map,q);
    if(!profile)continue;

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
    roomFinish(g,profile,q,w,d);
    g.strokeStyle='#07101147';g.lineWidth=2.05;g.strokeRect(0,0,w,d);
    g.restore();
  }
  // Slush, gutter channels, drains and worn loading lines in the new lanes.
  g.save();
  if(map.land&&map.id==='mill'){g.translate(0,map.h);g.rotate(-Math.PI/2)}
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
  g.restore();
  for(const f of map.fittings||[]) if(f.z===z && f.kind!=='wagon'){
    if(bounds&&(f.x+f.w+2<bounds[0]||f.y+f.h+2<bounds[1]||f.x>bounds[2]+2||f.y>bounds[3]+2))continue;
    if(f.kind==='machine') machineWear(g,f,at);
    g.fillStyle='#0d101767';g.fillRect(f.x-.09,f.y-.06,f.w+.18,f.h+.24);
  }
  g.restore();
}

// Replaces one of the generic wall fittings. The callbacks use tangent, height
// and depth coordinates, so alcoves and side walls get the same treatment.
export function wallDisplay(v,p,k) {
  if(localWall(v,p,k))return;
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

// The oily crescent is where the operator stands. Keep the marks on the
// same floor finish, even when the machine backs onto an exterior wall.
function machineWear(g,f,at){
  const rng=makeRng(31*f.x+121*f.y+f.z);
  const deck=at(f.x,f.y);
  if(!['metal','tile','rock'].includes(deck))return;
  g.save(); g.beginPath();
  for(let x=f.x-1;x<=f.x+f.w;x++)for(let y=f.y-1;y<=f.y+f.h;y++){
    if(at(x,y)===deck)g.rect(x,y,1,1);
  }
  g.clip();g.translate(f.x+f.w/2,f.y+f.h);
  const u=rng.range(-.27,.27)*f.w;
  for(let i=0;i<42;i++){
    const a=rng.range(.1,3),r=rng.range(.34,.71);
    g.fillStyle=i%3?'#33281921':'#d2b98e25';
    g.beginPath();g.ellipse(u+Math.cos(a)*r,.05+Math.sin(a)*r,rng.range(.09,.34),rng.range(.035,.14),a*.22,0,Math.PI*2);g.fill();
  }
  g.lineWidth=.036;g.strokeStyle='#191c20a8';
  for(const offset of [-.31,.31]){
    g.beginPath();g.arc(u+offset,.06,.61,.38,1.93);g.stroke();
  }
  const leak=(rng.chance(.5)?1:-1)*(f.w/2-.15);
  for(let i=0;i<24;i++){
    const d=rng.range(.04,.28)*(1-i/26);
    g.fillStyle=i%4?'#151a1c48':'#49331645';
    g.beginPath();g.ellipse(leak+rng.range(-.21,.21),rng.range(-.21,.56),d,.65*d,rng.range(0,3),0,Math.PI*2);g.fill();
  }
  g.restore();
}
