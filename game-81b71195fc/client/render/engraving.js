// Die-stamped, single-line capitals. The existing 5x5 legend still supplies
// the label and small icon fallback. Rounded cuts replace the visible dots
// in the enlarged inspection view. Each pair is a column and row.
import {legend} from './metalwork.js';
const cuts={
 A:'082048 1535',B:'08003041433404 3445473808',C:'4130100107183847',
 D:'08002041472808',E:'40000848 0434',F:'400008 0434',G:'41301001071838474525',
 H:'0008 4048 0444',I:'0040 2028 0848',J:'10404738180706',K:'0008 400448',
 L:'000848',M:'0800254048',N:'08004840',O:'011030414738180701',
 P:'08003041433404',Q:'011030414738180701 2548',R:'08003041433404 2448',
 S:'413010010314344547381807',T:'0040 2028',U:'000718384740',
 V:'002840',W:'0008244840',X:'0048 4008',Y:'002440 2428',Z:'00400848',
 3:'004023334547381807'
};
const glyphs=new Map();
function trace(path){
  const strokes=[];
  for(const line of path.split(' ')){
    for(let i=2;i<line.length;i+=2){
      const x=+line[i-2],y=+line[i-1],dx=line[i]-x,dy=line[i+1]-y;
      if(dx||dy)strokes.push({x,y,dx,dy,d:1/(dx*dx+dy*dy)});
    }
  }
  return strokes;
}
for(const [key,path] of Object.entries(cuts))glyphs.set(legend(key).join(''),trace(path));
export function engraving({letters}){
  const text=[];
  for(let i=0;i<letters.length;i+=25)text.push(glyphs.get(letters.slice(i,i+25).join('')));
  return text;
}
export function etch(text,u,v,pixel){
  const t=u*text.length,path=text[Math.floor(t)];
  if(!path)return 0;
  const x=(t-Math.floor(t))*6-1,y=v*9-0.5;
  let best=4;
  for(const s of path){
    const a=x-s.x,b=y-s.y;
    const k=Math.max(0,Math.min(1,(a*s.dx+b*s.dy)*s.d));
    const dx=a-k*s.dx,dy=b-k*s.dy;
    best=Math.min(best,dx*dx+dy*dy);
  }
  return Math.max(0,Math.min(1,.5+(.56-Math.sqrt(best))/pixel));
}

// Only use true circular bolt caps on the receiver sides. Square mounting
// pads with clipped corners and other eight-sided plates are excluded.
export function boltFace({pts,material,edge,grain}){
  if(edge||grain||pts.length!==8||material==='glass'||material==='rubber')return;
  const x=(pts[0][0]+pts[4][0])*.5,y=(pts[0][1]+pts[4][1])*.5;
  const r=Math.hypot(pts[0][0]-x,pts[0][1]-y);
  if(r<.7||r>5.6)return;
  for(let i=0;i<8;i++){
    const p=pts[i],q=pts[(i+1)%8];
    if(p[2]!==pts[0][2]||Math.abs(Math.hypot(p[0]-q[0],p[1]-q[1])-r*.765367)>.002)return;
  }
  return {x,y,r};
}
