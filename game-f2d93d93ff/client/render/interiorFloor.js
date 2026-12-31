import {makeRng} from '../../shared/core/rng.js';
import {DECK} from '../../shared/sim/deck.js';
import {textile} from './interiors.js';

const desks=new Set(['desk','writing','guestDesk','chart','console','radio','interview','microphone','scope','watch']);
const work=new Set(['machine','tools','engine','wheel','mould','valves','levers','roller','line','breakers','stove','oven','wash','pass']);
const paperwork=new Set(['books','ticket','pigeon','sorting','till','screen','diagram','reception','keys','host']);
const crates=new Set(['rack','parts','stock','pallet','lockers','barrels','scale','bags','fabric','bales']);
const meals=new Set(['mess','dining','meal','coffee','family','stove','oven','wash','pass','bread','dough']);
const traffic=new Set(['cables','counter','glass','bed','berth','sofa','bunk','ward','chair','waiting','ski','pew','exam','shower','bath','plant']);

// A strip of open floor on the long side of the fitting. For a rotated
// cabinet the front edge faces west, as in roomModels. Never paint through
// a partition, over a flight of stairs, or across a change in flooring.
function aisle(f,q,floor,at,wall,open) {
  const clear=(a,b)=>a>q.x0&&a<q.x1&&b>q.y0&&b<q.y1&&at(a,b)===q.surface&&
    wall(a,b)===open&&floor.deck[b*floor.w+a]===DECK.SOLID;
  const turn=f.h>f.w, length=turn?f.h:f.w;
  const x=turn?f.x:f.x+length/2,y=turn?f.y+length/2:f.y+f.h;
  for(const sign of [1,-1]){
    const u=turn&&sign===-1?x+f.w:x,v=!turn&&sign===-1?y-f.h:y;
    let depth=2;
    for(let i=0;i<length;i++){
      const a=turn?u-(sign===1?1:0):f.x+i,b=turn?f.y+i:v-(sign===-1?1:0);
      if(!clear(a,b)){depth=0;break}
      if(depth===2&&!clear(turn?a-sign:a,turn?b:b+sign))depth=1;
    }
    if(depth){
      const first=turn?u-(sign===1?1:0)+f.y*floor.w:f.x+(v-(sign===-1?1:0))*floor.w;
      return {u,v,length,turn,first,depth,angle:(turn?Math.PI/2:0)+(sign<0?Math.PI:0)};
    }
  }
}

// Two operators can share a narrow aisle, particularly at right-angle
// workbenches. Give the first mat the space and leave the others as wear.
function reserve(edge,w,used) {
  const step=edge.turn?w:1;
  for(let i=0;i<edge.length;i++)if(used.has(edge.first+i*step))return false;
  for(let i=0;i<edge.length;i++)used.add(edge.first+i*step);
  return true;
}

// Paint once in the existing floor atlas. Use each anchor's own seed so
// editing a room leaves the finish everywhere else exactly where it was.
export function interiorFloor(g,map,z,wall,at,open) {
  const floor=map.floors[z], rooms=new Map(),used=new Set();
  for(const q of map.zones){
    if((q.z||0)===z&&!q.openAir&&q.name&&['wood','tile','metal'].includes(q.surface))rooms.set(q.id,q);
  }
  for(const f of map.fittings||[]){
    if((f.z||0)!==z)continue;
    const q=rooms.get(f.venue),kind=f.model||f.kind;
    if(!q)continue;
    const desk=desks.has(kind),station=work.has(kind);
    let type='dust';
    if(desk||paperwork.has(kind))type='paper';
    else if(crates.has(kind))type='packing';
    else if(meals.has(kind))type='food';
    else if(station)type='oil';
    else if(!traffic.has(kind))continue;
    const edge=aisle(f,q,floor,at,wall,open);
    if(!edge)continue;
    const {u,v,length,angle}=edge;
    const r=makeRng(f.x*1439+f.y*5381+z*11+map.w).next;
    const fabric=textile(map,z,f.x,f.y),steel=q.surface==='metal';
    const width=Math.min(length-.12,1.46+r()*.88);
    const x=(r()-.5)*(length-width)*.82;
    g.save();g.translate(u,v);g.rotate(angle);
    // Dirt collects just below the toe kick, while repeated reaching
    // removes the old wax and flattens carpet pile further out.
    const rim=g.createLinearGradient(0,0,0,.29);
    rim.addColorStop(0,'#18130f81');rim.addColorStop(.36,'#31221a3b');rim.addColorStop(1,'#31221a00');
    g.fillStyle=rim;g.fillRect(-length/2,0,length,.29);
    g.save();g.translate(x,0);
    if(station&&!fabric&&length>1&&r()<.64&&reserve(edge,floor.w,used)){
      // Ribbed anti-fatigue rubber with a worn bevel. Some machine
      // operators have a faded yellow edge, kitchens use plain mats.
      g.fillStyle='#151d20ce';g.fillRect(-width/2,.05,width,.85);
      g.fillStyle='#68726983';g.fillRect(-width/2,.05,width,.055);
      g.fillStyle='#58646591';
      for(let i=0;i<5;i++)g.fillRect(-width/2+.08,.17+i*.138,width-.16,.065);
      if(steel&&r()<.58){
        g.fillStyle='#d2974ba3';
        for(const sign of [-1,1])g.fillRect(sign*(width/2-.067)-.037,.12,.074,.7);
      }
    }else if(desk&&length>1&&!fabric&&r()<.5&&reserve(edge,floor.w,used)){
      // A cloudy chair protector with a thin lip towards the room.
      g.fillStyle=steel?'#47565f92':'#73655170';g.fillRect(-width/2,.018,width,.935);
      g.fillStyle='#d7c89d76';g.fillRect(-width/2,.889,width,.048);
    }
    g.translate(0,.49);
    g.save();g.scale(width*.49,.47);
    const polish=g.createRadialGradient(0,0,0,0,0,1);
    const tone=fabric?'#d99f74':station?'#8e6044':steel?'#b4bdb8':'#d3b58a';
    polish.addColorStop(0,tone+'54');polish.addColorStop(.5,tone+'37');polish.addColorStop(1,tone+'00');
    g.fillStyle=polish;g.fillRect(-1,-1,2,2);
    g.restore();
    if(desk&&!fabric){
      const a=r()*Math.PI*2;
      g.lineWidth=.057;g.strokeStyle='#1e1b1865';
      for(let i=0;i<3;i++){
        const start=a+i*1.87;
        g.beginPath();g.arc(0,0,.29+.095*r(),start,start+.43+.74*r());g.stroke();
      }
    }
    g.restore();
    residue(g,r,edge,type,fabric);
    g.restore();
  }
}

// Keep the silhouette legible in the half-resolution upper-floor atlas.
// Group debris around one foot of the fitting and leave some stations
// clean. Only extend drag marks where the next metre is clear too.
function residue(g,r,{length,depth},type,fabric) {
  if(r()<.22)return;
  const oil=type==='oil'&&!fabric,food=type==='food',paper=type==='paper',packing=type==='packing';
  const trailChance=oil||packing ? .81 : .43;
  if(depth>1&&length>1&&r()<trailChance){
    // A dull trail of transferred grime, feathering into the floor.
    g.save();g.translate((r()-.5)*(length-1.84),1);
    g.rotate((r()-.5)*.58);g.scale(.45+.22*r(),.83);
    const trail=g.createRadialGradient(0,-.22,0,0,0,1);
    const tone=oil?'#9c502b':packing?'#5f4021':fabric?'#b39268':'#928269';
    trail.addColorStop(0,tone+'a5');trail.addColorStop(.65,tone+'59');trail.addColorStop(1,tone+'00');
    g.fillStyle=trail;g.beginPath();g.arc(0,0,1,0,Math.PI*2);g.fill();
    if(!fabric){
      for(let j=0;j<5;j++){
        const x=r()-.5,y=r()-.64;
        g.fillStyle=j%2?'#20190fa5':'#dab27670';g.fillRect(x,y,.06+.04*r(),.15+.28*r());
      }
    }
    g.restore();
  }
  const side=r()<.5?-1:1;
  g.scale(side,1);
  g.translate((length-1)*(.22+.27*r()),.5);
  // A broken tide line in a dried spill. Widest at the source, then
  // dragged out in the direction of the operator's feet.
  const color=oil?'#160e0a':food?'#82431b':fabric?'#6c4a32':'#372318';
  const size=.62+.38*r();
  g.save();g.scale(size,size);
  const halo=g.createRadialGradient(0,-.07,0,0,-.07,.42);
  halo.addColorStop(0,color+'aa');halo.addColorStop(.62,color+'64');halo.addColorStop(1,color+'00');
  g.fillStyle=halo;g.fillRect(-.42,-.49,.84,.84);
  if(oil||food||r()<.4){
    g.fillStyle=color+(oil?'bb':'83');g.strokeStyle=oil?'#a76d3d9e':'#a477465e';
    g.lineWidth=.045;g.lineJoin='round';g.beginPath();
    for(let i=0;i<18;i++){
      const angle=Math.PI*i/9,radius=.21+.16*r();
      const x=Math.cos(angle)*radius,y=Math.sin(angle)*radius-.09;
      if(i)g.lineTo(x,y);else g.moveTo(x,y);
    }
    g.closePath();g.fill();g.stroke();
    for(let i=0;i<5;i++){
      const x=(r()-.5)*.68,y=.12+r()*.28;
      g.beginPath();g.arc(x,y,.025+r()*.053,0,Math.PI*2);g.fill();
    }
  }
  g.restore();
  if(length>1&&r()<(packing ? .87 : .34)){
    // Paired gouges follow a dragged crate. Offset the exposed wood
    // from the dark edge so it still reads under cool lighting.
    g.save();g.translate(-.52,.04);g.rotate(r()*.7-.35);
    const reach=.39+r()*.48;
    for(const y of [-.17,.17]){
      const w=reach*(.72+.28*r());
      g.fillStyle='#1414149c';g.fillRect(-w/2,y,w,.075);
      g.fillStyle=fabric?'#e5c2894e':packing?'#dbb475b8':'#c1b89f6c';
      g.fillRect(-w/2+.07,y+.062,w*.71,.054);
    }
    g.restore();
  }
  if(!(paper||packing)||r()>(paper ? .72 : .54))return;
  const count=2+Math.floor(r()*3);
  for(let i=0;i<count;i++){
    // A thin strip of tape or a folded, faded carbon copy. Avoid
    // pristine rectangles with an outline that could read as loot.
    const torn=i>1||packing&&i===1;
    const w=torn ? .11+r()*.13 : .27+r()*.1,h=torn ? .065+r()*.05 : .21+r()*.06;
    g.save();g.translate((r()-.5)*.43,(i?1:-1)*(.06+.14*r()));g.rotate(r()*2.6-1.3);
    g.fillStyle='#100f0ec7';g.fillRect(-w/2+.022,-h/2+.034,w,h);
    g.fillStyle=packing?(torn?'#d2a466dc':'#a46c3af0'):i?'#cbc3a7ef':'#a6bbc6f0';
    g.fillRect(-w/2,-h/2,w,h);
    if(!torn){
      g.fillStyle=packing?'#e4c078c5':'#535652b1';
      g.fillRect(-w*.39,-h*.26,w*.68,packing ? .095 : .05);
      g.fillStyle='#f6e9c78a';g.fillRect(-w/2,h*.3,w,.042);
    }
    g.restore();
  }
}
