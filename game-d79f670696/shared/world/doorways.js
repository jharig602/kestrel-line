import { MAT } from '../sim/materials.js';
import { DECK } from '../sim/deck.js';

const wall=m=>[MAT.BRICK,MAT.GLASS,MAT.CONCRETE,MAT.PLYWOOD,MAT.SHEET].includes(m);
// Detect the jambs, even when a supply box occupies the opening itself.
// Protect both sides of each threshold and the entire width of double doors.
export function thresholds(f){
  const {w,h,walls:{cells}}=f, keep=new Set();
  for(let i=0;i<cells.length;i++){
    if(!wall(cells[i]))continue;
    for(const d of [1,w]){
      const normal=d===1?w:1;
      for(let n=1;n<=4;n++){
        const end=i+n*d;
        if(end>=cells.length||d===1&&end%w<n)break;
        if(!wall(cells[end]))continue;
        if(n>1&&(wall(cells[i-d])||wall(cells[end+d]))){
          for(let j=i+d;j<end;j+=d){
            if(cells[j]===MAT.VOID||wall(cells[j-normal])||wall(cells[j+normal]))continue;
            for(const k of [j-normal,j,j+normal])if(k>=0&&k<w*h)keep.add(k);
          }
        }
        break;
      }
    }
  }
  return keep;
}

// Move the actual container, preserving its stable quest ID. Only choose
// ordinary floor tiles in the same room with unbroken circulation around them.
export function clearDoors(def,f,z){
  const {w,h,walls:{cells}}=f,keep=thresholds(f);
  const reserved=new Set();
  for(const a of [...def.spawns||[],...def.extracts||[],...def.posts||[]]){
    if((a.z||0)===z)reserved.add(Math.floor(a.x)+w*Math.floor(a.y));
  }
  const dirs=[1,w,-1,-w];
  for(const [i,d] of f.deck.entries())if(d===DECK.STAIR_UP||d===DECK.STAIR_DOWN)
    for(const s of [0,...dirs])reserved.add(i+s);
  const adjacent=i=>dirs.filter(d=>cells[i+d]===MAT.OPEN);
  const safe=i=>{
    const open=adjacent(i);
    if(open.length<2)return false;
    // No severed corridor, even if the room has only one way in.
    const seen=new Set([i+open[0]]);
    for(const k of seen)for(const d of dirs){
      const j=k+d;
      if(j!==i&&cells[j]===MAT.OPEN&&Math.abs(j%w-i%w)<=2&&Math.abs(j/w-i/w)<2.5)seen.add(j);
    }
    return open.every(d=>seen.has(i+d));
  };
  for(const c of f.containers){
    const x=Math.floor(c.x),y=Math.floor(c.y),at=x+y*w;
    if(!keep.has(at))continue;
    const room=def.zones?.findLast(q=>(q.z||0)===z&&q.x0<=x&&x<=q.x1&&q.y0<=y&&y<=q.y1);
    const seen=new Set([at]);let best=null,cost=Infinity;
    for(const i of seen){
      const a=i%w,b=Math.floor(i/w),d=Math.hypot(a-x,b-y);
      if(d>9)continue;
      for(const k of dirs)if(cells[i+k]===MAT.OPEN&&Math.abs((i+k)%w-a)<=1)seen.add(i+k);
      if(i===at||a<1||b<1||a>=w-1||b>=h-1||keep.has(i)||reserved.has(i)||f.deck[i]!==DECK.SOLID)continue;
      const outside=room&&(a<room.x0||a>room.x1||b<room.y0||b>room.y1);
      const score=d+(outside?20:0)+(f.surface[i]!==f.surface[at]?8:0)-dirs.filter(k=>wall(cells[i+k])).length*1.4;
      if(score<cost&&safe(i)){best=i;cost=score;}
    }
    if(best==null)continue;
    cells[best]=cells[at];cells[at]=MAT.OPEN;
    c.x=best%w+.5;c.y=Math.floor(best/w)+.5;
  }
  // Loose, anonymous crate scenery may be omitted. Designed furnishings,
  // landmarks, searchable boxes and structural obstacles keep their identity.
  for(const a of [...def.fittings||[],...def.marks||[]])if((a.z||0)===z)
    for(let y=a.y;y<a.y+a.h;y++)for(let x=a.x;x<a.x+a.w;x++)reserved.add(y*w+x);
  for(const c of f.containers)reserved.add(Math.floor(c.x)+w*Math.floor(c.y));
  for(const i of keep)if(!reserved.has(i)&&cells[i]===MAT.LOW)cells[i]=MAT.OPEN;
}
