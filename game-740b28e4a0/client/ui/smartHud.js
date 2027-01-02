import { smartTier } from '../../shared/items/smartGlasses.js';
import { castRay } from '../../shared/sim/grid.js';
import { wallsOf } from '../../shared/world/floors.js';
import { obscured } from '../../shared/sim/throws.js';
import { VISION } from '../../shared/tuning.js';
import { heading } from './exfil.js';

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const glassesTier=s=>smartTier(s.inv?.equip||s.me?.gear);
// Geometry only: never cast rays against actors, even if present in a
// client's snapshot. Fog/smoke can withhold a reading, never extend it.
export function terrainRange(map,me,point,weather={}) {
  if(me.dazzled||!point||!point.every(Number.isFinite))return null;
  const dx=point[0]-me.x,dy=point[1]-me.y,d=Math.hypot(dx,dy);
  if(d<.5)return null;
  const reach=VISION.CONE_RANGE*clamp(1-(weather.fog||0)*.78-(weather.snow||0)*.30,.18,1);
  const ray=castRay(wallsOf(map,me.z),me.x,me.y,dx/d,dy/d,Math.min(d,reach));
  if(!ray.hit&&d>reach)return null;
  const at={x:me.x+dx/d*Math.max(0,ray.dist-.08),y:me.y+dy/d*Math.max(0,ray.dist-.08),z:me.z};
  if(obscured(me,at,me.clouds)||me.whiteout&&ray.dist>23)return null;
  return Math.round(ray.dist);
}
const bearing=(me,p)=>heading(Math.atan2(p.y-me.y,p.x-me.x)).split(' ')[0]+' '+Math.round(Math.hypot(p.x-me.x,p.y-me.y))+' m'+((p.z||0)!==(me.z||0)?' · Other floor':'');
const known=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y);
export function smartReadout(s) {
  const tier=glassesTier(s),me=s.me;
  if(!tier||s.dead||s.watching||s.down||s.bagOpen||s.practice||me.dazzled)return null;
  const aim=heading(me.aim),degrees=Number(aim.match(/\d+/)?.[0]||0);
  const point=s.view.unproject(s.cursor.x,s.cursor.y,me.z);
  const read={tier,aim,degrees,range:terrainRange(s.map,me,point,s.view.weather)};
  if(tier>=2){
    read.rounds=me.weapon?Math.max(0,Math.floor(me.weapon.mag||0)):null;
    // Only the squad's existing radio positions and known map objectives.
    // These are text bearings, not markers attached to hidden actors.
    const mates=(s.mates||[]).filter(p=>known(p)&&!p.you&&(p.how===0||p.how===3||p.how==null));
    const nearest=mates.sort((a,b)=>Math.hypot(a.x-me.x,a.y-me.y)-Math.hypot(b.x-me.x,b.y-me.y))[0];
    if(nearest)read.squad='Squad · '+bearing(me,nearest);
    const goal=s.tracked||s.exits?.find(e=>e.pinned)||s.fieldRoute?.items?.find(t=>t.step||t.starred)?.pin;
    if(known(goal)&&!goal.watch)read.objective='Objective · '+bearing(me,goal);
  }
  if(tier>=3&&Number.isFinite(s.view.weather?.wind))
    read.wind='Wind '+s.view.weather.wind.toFixed(1)+' m/s · ESE';
  return read;
}
export function drawSmartGlasses(g,s,read=smartReadout(s)){
  if(!read)return;
  const {w,h}=s.view,x=w/2,compact=h<500;
  const tools=s.tools;
  const busy=tools&&(tools.used||tools.glass||tools.range!=null);
  const y=Math.max(busy?94:72,h*.115),width=Math.min(290,w*.58);
  g.save();g.font='600 11px system-ui';g.textAlign='center';g.textBaseline='middle';
  g.fillStyle='#0b1a1ee6';g.strokeStyle='#8de0d4b0';g.lineWidth=1;
  g.fillRect(x-width/2,y,width,35);g.strokeRect(x-width/2,y,width,35);
  g.save();g.beginPath();g.rect(x-width/2+2,y+2,width-4,31);g.clip();
  for(let offset=-60;offset<=60;offset+=5){
    const deg=(Math.round(read.degrees/5)*5+offset+360)%360;
    const relative=((deg-read.degrees+540)%360)-180;
    const at=x+relative*width/120,major=deg%45===0||(width>=236&&deg%15===0);
    g.strokeStyle=major?'#8de0d4':'#67958e';g.beginPath();g.moveTo(at,y+29);g.lineTo(at,y+(major?18:25));g.stroke();
    if(major){g.fillStyle='#c6efea';const cardinal=['N','NE','E','SE','S','SW','W','NW'];g.fillText(deg%45===0?cardinal[deg/45]:String(deg),at,y+8);}
  }
  g.restore();g.fillStyle='#fff3ab';g.beginPath();g.moveTo(x-4,y+33);g.lineTo(x+4,y+33);g.lineTo(x,y+25);g.fill();
  const rows=[read.squad,read.objective,read.wind].filter(Boolean);
  // Short landscape screens keep auxiliary bearings below the sight line.
  const rowTop=compact?Math.max(y+45,h*.68):y+43;
  rows.forEach((text,i)=>{const at=rowTop+i*15;g.fillStyle='#0b1a1ee6';g.fillRect(x-width/2,at-7,width,15);g.fillStyle='#b6e5de';g.fillText(text,x,at,width-10);});

  const range=read.range==null?'— m':read.range+' m',label=range+(read.rounds!=null?'  ·  '+read.rounds+' rd':'');
  g.font='bold 12px system-ui';const rw=g.measureText(label).width+14;
  const cx=clamp(s.cursor.x,rw/2+3,w-rw/2-3);
  const blocked=at=>at<12||at>h-12||Math.abs(cx-x)<(rw+width)/2&&(
    at>y-12&&at<y+47||rows.length&&at>rowTop-18&&at<rowTop+rows.length*15+4);
  const cy=[30,-30,52,-52].map(d=>s.cursor.y+d).find(at=>!blocked(at))??
    clamp(s.cursor.y+30,12,h-12);
  g.fillStyle='#0b1a1ee6';g.fillRect(cx-rw/2,cy-10,rw,20);g.strokeStyle='#8de0d488';g.strokeRect(cx-rw/2,cy-10,rw,20);g.fillStyle='#c6f5eb';g.fillText(label,cx,cy);
  g.restore();
}
