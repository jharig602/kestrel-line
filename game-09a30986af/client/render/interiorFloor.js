import {makeRng} from '../../shared/core/rng.js';
import {DECK} from '../../shared/sim/deck.js';
import {textile} from './interiors.js';

const desks=new Set(['desk','writing','guestDesk','chart','console','radio','interview','microphone','scope','watch']);
const work=new Set(['machine','tools','engine','wheel','mould','valves','levers','roller','line','breakers','stove','oven','wash','pass']);
const storage=new Set(['rack','books','stock','parts','lockers','cables','bags','fabric','keys','counter','glass','bed','berth','sofa']);

// A strip of open floor on the long side of the fitting. For a rotated
// cabinet the front edge faces west, as in roomModels. Never paint through
// a partition, over a flight of stairs, or across a change in flooring.
function aisle(f,q,floor,at,wall,open) {
  const turn=f.h>f.w, length=turn?f.h:f.w;
  const x=turn?f.x:f.x+length/2,y=turn?f.y+length/2:f.y+f.h;
  for(const sign of [1,-1]){
    const u=turn&&sign===-1?x+f.w:x,v=!turn&&sign===-1?y-f.h:y;
    let clear=true;
    for(let i=0;i<length;i++){
      const a=turn?u-(sign===1?1:0):f.x+i,b=turn?f.y+i:v-(sign===-1?1:0);
      if(a<=q.x0||a>=q.x1||b<=q.y0||b>=q.y1||at(a,b)!==q.surface||
         wall(a,b)!==open||floor.deck[b*floor.w+a]!==DECK.SOLID){clear=false;break}
    }
    if(clear){
      const first=turn?u-(sign===1?1:0)+f.y*floor.w:f.x+(v-(sign===-1?1:0))*floor.w;
      return {u,v,length,turn,first,angle:(turn?Math.PI/2:0)+(sign<0?Math.PI:0)};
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
    if(!q||(!desks.has(kind)&&!work.has(kind)&&!storage.has(kind)))continue;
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
    g.translate(x,0);
    const desk=desks.has(kind),station=work.has(kind);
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
  }
}
