import { sectorNav, findPath, clearWalk } from '../../shared/world/nav.js';
import {flightAt} from '../../shared/world/flights.js';
import { h, mk } from './dom.js';

export const exitDistance = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
// Use the same estimates for labels and ranking. A tie keeps map order.
// Navigation and the actual extraction radius always use the original metres.
export const exitBand = metres => 25*Math.round(metres/25);
export function routeRange(target,metres) {
  if(target.task && !target.exitId)return Math.round(metres)+' m';
  const band=exitBand(metres);
  return band?'~'+band+' m':'Nearby';
}
export const status = e => e.blocked || (e.cost ? mk(e.cost) : 'Free');
export const tint = e => e.blocked ? '#ffd078' : e.cost ? '#9edfff' : '#84efbe';

// Cache the planned walk. Update the bearing as the player advances, only
// searching again after a deviation. Never include live actor information.
export function guide(map, e, sector=null) {
  const nav=sectorNav(map,sector);
  let path=[], remaining=[], cursor=0, lastSearch=-Infinity;
  return (me, now=performance.now())=>{
    let best=Infinity;
    for(let i=Math.max(0,cursor-5);i<Math.min(path.length,cursor+16);i++){
      const d=path[i].z===me.z?exitDistance(path[i],me):Infinity;
      if(d<best){best=d;cursor=i;}
    }
    if((best>2 || !clearWalk(nav,me,path[cursor])) && now-lastSearch>750){
      path=findPath(nav,me,e)||[];
      cursor=0; lastSearch=now;
      remaining=new Array(path.length).fill(0);
      for(let i=path.length-2;i>=0;i--) remaining[i]=remaining[i+1]+exitDistance(path[i],path[i+1]);
    }
    const start=path[cursor];
    if(!start || start.z!==me.z) return null;
    let k=cursor;
    while(k+1<path.length && k<cursor+9 && clearWalk(nav,me,path[k+1])) k++;
    const stair=path[k+1] && path[k+1].z!==me.z;
    // Point along the run once entered, instead of back at the approach.
    const target=stair && flightAt(map,me.x,me.y,me.z)?k+1:k;
    return {path,cursor,target:path[target],metres:remaining[target]+exitDistance(me,path[target]),
      turn:stair?(me.z===map.basement || path[k+1].z!==map.basement && path[k+1].z>me.z?'Stairs up':'Stairs down'):''};
  };
}

export function drawWalk(g,route,z,k,scale) {
  if(!route) return;
  g.save(); g.lineJoin='round'; g.lineCap='round';
  // All of the way there, whatever floor is being looked at: what is on another floor is faint, so the line always reaches the building.
  for(const here of [false,true]){
    g.beginPath(); let on=false;
    for(let i=route.cursor;i<route.path.length;i++){
      const p=route.path[i];
      if((p.z===z)!==here){on=false;continue;}
      if(on)g.lineTo(p.x*k,p.y*k); else g.moveTo(p.x*k,p.y*k);
      on=true;
    }
    g.globalAlpha=here?1:.45; g.setLineDash([]);
    g.strokeStyle='#04131a'; g.lineWidth=k*scale*.72; g.stroke();
    g.strokeStyle='#ffc66c'; g.lineWidth=k*scale*.38; g.setLineDash([k*scale,k*scale*.66]); g.stroke();
  }
  g.restore();
}

export function routeCard(e,i,me,onPick) {
  const label = h('span',{},h('strong',{},e.name),h('small',{},e.approach||e.kind||''));
  const range = me ? routeRange(e,e.walk??exitDistance(me,e)) : '';
  return h('button.exit-choice',{type:'button',style:'--signal:'+tint(e),onclick:()=>onPick(e)},
    h('i',{},String(i+1)),label,h('span',{},range,h('small',{},status(e))));
}

export function exitRow(e,i,me,route,compact=false) {
  const a=route?.target||e;
  const degrees = Math.atan2(a.y-me.y,a.x-me.x)*180/Math.PI+90;
  const label = route?.turn || e.name;
  const detail = (compact && e.wait ? e.blocked?.replace('Opens in ','Opens ') : e.blocked) || routeRange(e,route?.metres??exitDistance(me,e));
  return h('div.exit-row'+(e.pinned?'.pinned':''),{style:'--signal:'+tint(e)},
    h('i',{style:'transform:rotate('+degrees+'deg)'},'↑'),
    h('span',{},e.task?(e.kind==='quest'?'◆ ':'● ')+label:(i+1)+' · '+label),h('em',{},detail));
}

export function drawExit(g,view,me,e,i,extracting) {
  if(e.z!==me.z) return;
  const [x,y]=view.project(e.x,e.y,e.z,0);
  if(x < -80 || y < -80 || x>view.w+80 || y>view.h+80) return;
  g.save();g.shadowBlur=0;
  const colour=tint(e), inside=exitDistance(e,me)<=e.radius;
  // Project the real extraction circle onto the ground, including perspective.
  g.beginPath();
  let top=y;
  for(let j=0;j<=36;j++){
    const t=j*Math.PI/18;
    const [u,v]=view.project(e.x+Math.cos(t)*e.radius,e.y+Math.sin(t)*e.radius,e.z,.03);
    top=Math.min(v,top);g.lineTo(u,v);
  }
  g.fillStyle=colour+(inside?'24':'12'); g.fill();
  g.strokeStyle='#04121bb0';g.lineWidth=4;g.stroke();
  if(!inside)g.setLineDash([8,5]);
  g.lineWidth=2;g.strokeStyle=colour;g.stroke();g.setLineDash([]);
  if(!extracting){
    const text=(i+1)+'  '+e.name.toUpperCase()+'   ·   '+status(e);
    g.font='600 12px system-ui';g.textAlign='center';g.textBaseline='middle';
    const w=g.measureText(text).width+20,px=Math.max(w/2+4,Math.min(view.w-w/2-4,x)),py=top-14;
    g.fillStyle='#07151cf2';g.fillRect(px-w/2,py-10,w,21);
    g.fillStyle=colour;g.fillRect(px-w/2,py+10,w,2);g.fillText(text,px,py);
  }
  g.restore();
}

// Aim is in world radians, clockwise from east. The map is north up.
// Round before wrapping so a heading just west of north never reads 360°.
export function heading(aim) {
  const degrees=((Math.round(aim*180/Math.PI)+90)%360+360)%360;
  const point=['N','NE','E','SE','S','SW','W','NW'][Math.round(degrees/45)%8];
  return point+' '+String(degrees).padStart(3,'0')+'°';
}

// Start the briefing on the first playable frame, after the loading screen.
// The clock is local to the HUD. No simulation ticks or raid timers change.
export function exitBriefing() {
  const duration=8000;
  let until=null;
  return {
    reset(){until=null;},
    toggle(now){until=until===null||now<until?0:now+duration;},
    visible(now,covered){
      if(covered)return false;
      until??=now+duration;
      return now<until;
    }
  };
}
