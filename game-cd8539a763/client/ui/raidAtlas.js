import {liveSurvey,surveyWeather,drawStorm} from './liveSurvey.js';
import { squadPins,playerBadges } from './squadPins.js';
import { cutaway } from './cutaway.js';
import { questInk } from './questSignals.js';
import { bossAreas,highlights,skulls } from './bossAreas.js';
import { survey,frame,hazardSigns,mapLabel,approachName,plotBorder,borderLabels } from './recon.js';
import { rallyPanel } from './rally.js';
import { focusFor } from './raidOrders.js';
import { orderPanel } from './orderPanel.js';
import { h } from './dom.js';
import { colourOf } from './squad.js';
import { guide, drawWalk, routeCard, routeRange, status, tint } from './exfil.js';
import { terrainChart,chartStairs } from './terrainChart.js';
import { threatText } from '../../shared/data/threat.js';
import { drawGrid, gridEnabled } from './mapGrid.js';
import { gridName, GRID_METRES } from '../../shared/world/mapGrid.js';
import { SQUAD } from '../../shared/tuning.js';

const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const middle=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2});
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const active=m=>!m.how||m.how===3;

// Only visible label rectangles are targets. Use stable journal order when
// several objectives share a marker, even if the selected one draws first.
export function hitTargets(hits,p){
  const label=hits.find(q=>q.w&&Math.abs(q.x-p.x)<=q.w/2&&Math.abs(q.y-p.y)<=q.h/2);
  const near=hits.filter(q=>q.e&&distance(q,p)<19).sort((a,b)=>distance(a,p)-distance(b,p));
  const group=label?[label]:near.filter(q=>distance(q,near[0])<3);
  return [...new Set(group.flatMap(q=>q.peers?.length?q.peers.map(t=>t.pin):[q.e]).filter(e=>e&&!e.watch))];
}

export function camera(bounds,w,h,zoom=1,focus=null){
  const centre={x:bounds.x+bounds.w/2,y:bounds.y+bounds.h/2};
  const fit=Math.min((w-32)/bounds.w,(h-32)/bounds.h);
  const k=Math.max(.01,fit)*zoom;
  const limit=(axis,span,px)=>{
    const d=Math.max(0,(span-(px-32)/k)/2);
    return clamp(focus?.[axis]??centre[axis],centre[axis]-d,centre[axis]+d);
  };
  const x=limit('x',bounds.w,w),y=limit('y',bounds.h,h);
  const dx=w/2-x*k,dy=h/2-y*k;
  return {k,x,y,dx,dy,screen:p=>({x:p.x*k+dx,y:p.y*k+dy}),world:p=>({x:(p.x-dx)/k,y:(p.y-dy)/k})};
}

// Intersect the centre-to-objective ray with the viewport. An off-screen
// quest points the way without moving the map under the player's finger.
export function indicator(p,w,h){
  const a=w/2,b=h/2,dx=p.x-a,dy=p.y-b;
  if(Math.abs(dx)<=a&&Math.abs(dy)<=b)return {...p,outside:false};
  const t=Math.min(Math.max(0,a-16)/(Math.abs(dx)||.001),Math.max(0,b-16)/(Math.abs(dy)||.001));
  return {x:a+dx*t,y:b+dy*t,angle:Math.atan2(dy,dx),outside:true};
}

// Reproject scenery only when the camera, floor or visible ground conditions change.
function scenery(g,w,h,cam,chart,map,sector,overlay){
  const {k,dx,dy}=cam;
  const river=['freight','mill','blackpine'].includes(map.id);
  const bg=g.createLinearGradient(0,0,w,h);
  bg.addColorStop(0,river?'#163e49':'#172933');bg.addColorStop(1,river?'#0a222f':'#09141b');
  g.fillStyle=bg;g.fillRect(0,0,w,h);
  if(river){
    g.fillStyle='#a2dfef17';
    for(let y=0;y<h;y+=7)for(let x=(y*137)%69;x<w;x+=53)g.fillRect(x,y,4+(23*x+y)%18,.8);
  }
  if(chart.canvas)g.drawImage(chart.canvas,dx+k*chart.x,dy+k*chart.y,k*chart.w,k*chart.h);
  if(overlay)g.drawImage(overlay,dx+k*chart.x,dy+k*chart.y,k*chart.w,k*chart.h);
  plotBorder(g,map,cam,w,h);
  chart.slice?.draw(g,cam);
  if(sector){
    const east=sector.axis==='x',line=(east?dx:dy)+k*sector.edge;
    g.save();g.fillStyle='#210b11aa';
    if(east)g.fillRect(line,dy,k*(map.w-sector.w),k*map.h);
    else g.fillRect(dx,line,k*map.w,k*(map.h-sector.h));
    g.beginPath();g.moveTo(east?line:dx,east?dy:line);
    g.lineTo(east?line:dx+k*map.w,east?dy+k*map.h:line);
    g.strokeStyle='#ffbd55';g.setLineDash([8,4]);g.lineWidth=3;g.stroke();
    if(line>=0&&line<=(east?w:h)){
      const tx=east?line+13:w/2,ty=east?h/2:line+13;
      g.translate(tx,ty);if(east)g.rotate(Math.PI/2);
      g.fillStyle='#281314ed';g.fillRect(-80,-9,160,18);
      g.textAlign='center';g.textBaseline='middle';g.font='bold 11px system-ui';
      g.fillStyle='#ffca81';g.fillText('VIPERS ONLY',0,0);
    }
    g.restore();
  }
  const step=[.05,.1,.2,.5,1,2,5,10,15,20,30,40,50,75,100,150,200,250,500].find(n=>n*k>48)||500;
  drawGrid(g,map,cam,w,h);
  return step;
}

// Give player, exit, stair and objective symbols first choice of space.
function draw(g,w,h,cam,chart,map,z,me,exits,route,tasks,mates,zoom,names,board,areas,overview,band){
  const {k,dx,dy,screen}=cam;
  const small=w<640||h<400, size=small?11:13;
  const sector=me?.sector||board?.sector;
  g.clearRect(0,0,w,h);
  if(!z)drawStorm(g,cam,map,band);
  if(!z)for(const line of [map.land?.railway,map.land?.tramway])if(line){
    const a=screen(line.from),b=screen(line.to),p=screen(line.stop);
    g.save();
    g.strokeStyle='#19262ac4';g.lineWidth=Math.max(2,k*1.35);
    g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke();
    g.lineWidth=Math.max(1,k*.62);g.strokeStyle='#cbd6d1ba';
    g.setLineDash([Math.max(2,k*.25),Math.max(2,k*.6)]);g.stroke();
    g.fillStyle='#eaba74';g.fillRect(p.x-4*k,p.y-1,8*k,2);
    g.restore();
  }
  const badges=highlights(g,areas,cam,z,overview,sector,w,h);
  if(route){
    g.save();g.translate(dx,dy);drawWalk(g,route,z,k,6/k);g.restore();
  }
  board?.draw(g,cam,z);
  const busy=[],labels=[],hits=[],objectives=[];
  const reserve=(x,y,a,b)=>busy.push([x-a/2,y-b/2,x+a/2,y+b/2]);
  const visible=(p,r)=>p.x>=-r&&p.y>=-r&&p.x<=w+r&&p.y<=h+r;
  const button=(x,y,r,c,ink='#0c1c23',at={x,y})=>{
    g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=c;g.fill();
    g.strokeStyle=ink;g.lineWidth=2;g.stroke();reserve(at.x,at.y,r*2+4,r*2+4);
  };
  const text=(s,x,y,c,font)=>{
    g.fillStyle=c;g.font=font;g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y);
  };
  // The fitted view favors major routes. Zooming reveals building and prop
  // names. Objectives, exits, crew and boss markers retain their own priority.
  const overviewNames=overview && zoom<1.3;
  // The selected order must win label placement even if two tasks are at
  // the same site. The route plan is local and never changes squad drawings.
  const selectedPriority=5;
  const chosen=t=>board?!!board.target&&board.target===t?.at:t?.kind==='quest'&&t.pin?.pinned;
  const target=board?.target||tasks.find(chosen)?.pin;
  const team=board?.orders?.some(t=>t.owners);
  const occupied=new Set();
  if(team){
    for(const marker of squadPins(board.orders,z,screen,target)){
      const {p,task,rows}=marker;
      const site=map.zones.find(q=>q.id===(task.placeId||task.zone));
      for(const t of rows)occupied.add(t.placeId||t.zone);
      objectives.push(marker);
      reserve(p.x,p.y,24,24);
      labels.push({p,rows,name:marker.cluster?marker.cluster+' stops':task.via||(site&&mapLabel(map,site))||task.name,
        priority:chosen(task)?selectedPriority:3,c:questInk(task),offset:32});
    }
  }
  for(const q of map.zones){
    if(occupied.has(q.id))continue;
    if(q.id?.startsWith('out-')||q.id?.startsWith('outer-')||sector&&(sector.axis==='x'?q.x0:q.y0)>=sector.edge)continue;
    if(!q.name||(q.z||0)!==z)continue;
    const stops=team?[]:tasks.filter(t=>t.zone===q.id&&!t.done&&!t.held&&!t.delivery);
    const pins=stops.filter(t=>t.pin&&!t.pin.watch);
    const task=stops.find(chosen)||stops.find(t=>t.pin?.pinned)||pins.find(t=>t.story)||pins[0]||stops.find(t=>t.stop)||stops[0];
    const p=screen(task?.stop || {x:(q.x0+q.x1+1)/2,y:(q.y0+q.y1+1)/2});
    const area=(q.x1-q.x0)*(q.y1-q.y0);
    if(!task&&(!names||!z&&overviewNames&&!q.openAir&&area<(small?240:172)))continue;
    if(task){
      objectives.push({p,task,peers:pins.filter(t=>!t.stop||distance(screen(t.stop),p)<=10)});
      reserve(p.x,p.y,22,22);
      for(const t of stops)if(t!==task && t.stop){
        const extra=screen(t.stop);
        if(Math.hypot(extra.x-p.x,extra.y-p.y)>10){
          objectives.push({p:extra,task:t,peers:pins.filter(s=>s.stop&&distance(screen(s.stop),extra)<=10)});reserve(extra.x,extra.y,22,22);
        }
      }
    }
    labels.push({p,peers:pins,name:mapLabel(map,q),priority:chosen(task)?selectedPriority:task?3:1,c:task?(task.kind==='quest'?questInk(task):'#ffd084'):'#fffbed',area,offset:task?32:z?Math.min(h/2,(q.y1-q.y0+1)*k/2+14):0});
  }
  if(names&&(!z||!small&&zoom<1.3))for(const site of map.land?.sites||[]){
    if(!site.name||sector&&site[sector.axis]>=sector.edge)continue;
    if(labels.some(l=>l.name===site.name))continue;
    if(z&&map.floors[z].deck[Math.floor(site.y)*map.w+Math.floor(site.x)])continue;
    labels.push({p:screen(site),name:site.name,priority:z?0:1,c:z?'#c7d5d9':'#fff1d1',area:500,offset:0});
  }
  if(names&&!z&&zoom>=2)for(const q of map.land?.cover||[]){
    if(q.start<0)continue;
    const p=screen({x:q.x+q.w/2,y:q.y+q.h/2});
    labels.push({p,name:map.spawns[q.start].name,priority:0,c:'#f5ca74',offset:13+q.h*k/2});
  }
  if(names&&!overviewNames&&(k>=4||zoom>=1.3))for(const m of map.marks||[])if((m.z||0)===z){
    labels.push({p:screen({x:m.x+m.w/2,y:m.y+m.h/2}),name:m.name,priority:0,c:'#f3cc91',offset:14+m.h*k/2});
  }
  if(!team)for (const t of tasks) if (t.via && t.at && !t.done && !t.held && !t.delivery && !t.exitId && (t.at.z||0)===z) {
    const p=screen(t.at);
    objectives.push({p,task:t});reserve(p.x,p.y,22,22);
    labels.push({p,peers:[t],name:t.via,priority:chosen(t)?selectedPriority:3,c:t.kind==='quest'?questInk(t):'#ffd084',offset:24});
  }
  for(const {at,name} of board?.elsewhere?.(z)||[]){
    const p=screen(at);if(!visible(p,0))continue;
    button(p.x,p.y,6,'#ffe09e');labels.push({p,name,priority:4,c:'#ffe09e',offset:22,sides:true});
  }
  const flights=[];
  if(!z||k>=2)for(const s of chart.stairs){
    const p=screen(s);
    if(!visible(p,10))continue;
    const near=flights.find(q=>distance(q,p)<(small?15:19));
    if(near){if(near.up!==s.up)near.both=true;continue;}
    flights.push({...p,up:s.up});
  }
  for(const p of flights){
    button(p.x,p.y,small?7:9,'#143638','#94e9da');
    text(p.both?'↕':p.up?'↑':'↓',p.x,p.y,'#adffef','bold '+(small?13:16)+'px sans-serif');
  }
  // Keep numbered exit hits separate from a quest that requires that exit.
  for(const t of tasks)if(t.exitId&&t.at&&t.pin&&!t.pin.watch&&(t.at.z||0)===z){
    const at=screen(t.at),p={x:at.x+(at.x>w/2?-30:30),y:at.y};
    objectives.push({p,task:t});
  }
  // Where an ambush is lying in wait: all of it, not only the thing in the middle.
  for(const {area} of tasks)if(area&&!z){
    const p=screen(area);g.save();g.beginPath();g.arc(p.x,p.y,area.r*k,0,Math.PI*2);
    g.fillStyle='#ffb23b26';g.fill();g.setLineDash([9,6]);g.lineWidth=2;g.strokeStyle='#ffc467';g.stroke();g.restore();
  }
  for(const {p,task,peers} of objectives){
    const activity=task.kind==='activity'||task.kind==='event';
    if(!board&&task.pin&&!task.pin.watch)hits.push({e:task.pin,peers,...p});
    if(task.pin?.pinned)button(p.x,p.y,15,'#fffbe5');
    if(activity)button(p.x,p.y,10,'#ffc467');
    else{
      g.save();g.translate(p.x,p.y);g.rotate(Math.PI/4);g.fillStyle=questInk(task);g.strokeStyle='#062438';g.lineWidth=2;
      g.fillRect(-8,-8,16,16);g.strokeRect(-8,-8,16,16);g.restore();
    }
    const seq=board?.stops?.indexOf(task.key)??(task.step||0)-1;
    text(seq>=0?String(seq+1):activity?'+':task.story?'★':'!',p.x,p.y+1,'#071b29','bold '+(seq>=9?11:14)+'px sans-serif');
    if(peers?.length>1){
      button(p.x+11,p.y-9,7,'#f6f5da');
      text(peers.length,p.x+11,p.y-9,'#08121e','bold 10px sans-serif');
    }
  }
  if(team)for(const marker of objectives){
    if(!marker.players||!visible(marker.p,0))continue;
    const tag=playerBadges(g,marker,small,w,h,busy,chosen(marker.task));
    reserve(tag.x,tag.y,tag.w,tag.h);
    hits.push({...tag,rows:marker.rows},{...marker.p,rows:marker.rows});
  }
  exits.forEach((e,i)=>{
    if((e.z||0)!==z)return;
    const p=screen(e),r=small?10:12;
    if(!visible(p,r))return;
    hits.push({e,...p});
    if(e.pinned||tasks.some(t=>t.exitId===e.id&&t.pin?.pinned))button(p.x,p.y,r+4,'#ffca72');
    button(p.x,p.y,r,tint(e));
    text(i+1,p.x,p.y+.5,'#07181d','bold '+size+'px sans-serif');
    if(names&&(!small||zoom>1.2||e.pinned))labels.push({p,name:e.name,priority:2,c:tint(e),offset:r+(e.pinned?21:16)});
  });
  for(const m of mates.filter(active)){
    const p=screen(m);
    if(!visible(p,10))continue;
    g.globalAlpha=m.z===z?1:.55;
    button(p.x,p.y,6,colourOf(m.n));g.globalAlpha=1;
    labels.push({p,name:m.name+(m.z===z?'':' · other floor'),priority:4,c:colourOf(m.n),offset:22});
  }
  if(me&&(me.z||0)===z){
    const p=screen(me);
    const approach=names && !z && approachName(map,me);
    if(approach)labels.push({p,name:approach,priority:2,c:'#ffd39a',offset:24});
    g.save();g.translate(p.x,p.y);g.rotate(me.aim||0);
    button(0,0,small?10:12,'#e67c22','#131d21',p);g.strokeStyle='#fff8dd';g.lineWidth=1.3;g.stroke();
    g.beginPath();g.moveTo(9,0);g.lineTo(-5,-6);g.lineTo(-2,0);g.lineTo(-5,6);g.closePath();
    g.fillStyle='#fff';g.fill();g.restore();
  }
  if(target&&!target.watch&&(target.z||0)===z){
    const pin=objectives.find(q=>chosen(q.task));
    const p=pin?.p||screen(target);
    const {x,y,outside,angle}=indicator(p,w,h);
    g.save();g.translate(x,y);
    g.beginPath();
    if(outside){
      g.rotate(angle);g.moveTo(11,0);g.lineTo(-8,-8);g.lineTo(-5,0);g.lineTo(-8,8);g.closePath();
      g.fillStyle='#ffe28c';g.fill();
    }else g.arc(0,0,18,0,Math.PI*2);
    g.strokeStyle='#07161e';g.lineWidth=outside?4:7;g.stroke();
    g.strokeStyle='#ffe28c';g.lineWidth=outside?1.5:3;g.stroke();
    g.restore();reserve(x,y,40,40);
  }
  skulls(g,badges,busy,labels,names,w,h,cam,map);
  if(!z&&chart.sites)borderLabels(g,chart.sites,cam,w,h,busy);
  labels.sort((a,b)=>b.priority-a.priority||b.area-a.area);
  for(const {p,c,name,priority,offset,peers,rows,sides} of labels){
    if(!visible(p,0))continue;
    const font=(priority===0?'500 ':'bold ')+(priority===0?size-1:size)+'px Arial,sans-serif';
    g.font=font;
    const a=g.measureText(name).width+9,b=size+6;
    const selected=priority===selectedPriority;
    const center=clamp(p.x,a/2+2,w-a/2-2);
    if(Math.abs(center-p.x)>a*.45&&!selected)continue;
    const offsets=offset?[-offset,offset,-offset-b,offset+b]:[0,-b-4,b+4];
    // A crowded phone map can have pins immediately above and below the
    // chosen stop. Try the sides before giving up on the selected label.
    const positions=offsets.map(off=>[center,off]);
    if(sides)for(const off of [-3*offset,3*offset])positions.push([center,off]);
    if(selected||sides){
      const side=a/2+24;
      for(const off of [0,-b,b])positions.push([p.x-side,off],[p.x+side,off]);
    }
    for(const [x,off] of positions){
      if((selected||sides)&&(x<a/2+2||x>w-a/2-2))continue;
      const y=p.y+off;
      if(y<b/2+2||y>h-b/2-2||busy.some(([l,t,r,d])=>l<x+a/2+2&&r>x-a/2-2&&t<y+b/2+2&&d>y-b/2-2))continue;
      reserve(x,y,a,b);
      g.fillStyle=selected?'#ffe28c':priority>1?'#07161eeb':'#07161ebf';g.beginPath();g.roundRect(x-a/2,y-b/2,a,b,3);g.fill();
      text(name,x,y+.5,selected?'#111b23':c,font);
      if(rows)hits.push({rows,x,y,w:a,h:b});
      if(!board&&peers?.some(t=>t.pin&&!t.pin.watch))hits.push({peers,x,y,w:a,h:b});
      break;
    }
  }
  return hits;
}

export function mapSheet(map,me,exits,tasks,mates=[],onPick=()=>{},floors=[],board=null,channel=null,section,renderIcon,view=null,pings=[],bodyArea=null,inv=null){
  const overlay=liveSurvey(map),conditions=h('small.survey-weather');
  let weather;
  exits=exits.map(e=>({...e}));
  let pins=[],picked,walks,panel;
  function prepare(list){
    pins=list.map(t=>me&&!board?focusFor(map,t):null);
    tasks=list.map((t,i)=>({...t,pin:pins[i],stop:t.action?(pins[i]?.watch?null:pins[i]||t.at):null}));
    picked=exits.find(e=>e.pinned)||pins.find(p=>p?.pinned);
    walks=new Map(pins.filter(p=>p&&!p.watch).map(p=>[p,guide(map,p,me?.sector)]));
  }
  prepare(tasks);
  let z=me?.z||0, playerFloor=z;
  const guides=exits.map(e=>guide(map,e,me?.sector)),paths=new Map();
  const measure=()=>{
    if(!me)return;
    if(picked?.task&&!picked.watch)paths.set(picked,walks.get(picked)(me));
    exits.forEach((e,i)=>{
      const path=guides[i](me);
      e.walk=path?.metres;paths.set(e,path);
    });
  };
  measure();
  const canvas=h('canvas',{'aria-label':map.name+' raid map'}),g=canvas.getContext('2d');
  const note=h('div.exit-note'),level=h('b'),scale=h('span.chart-scale'),ratio=h('span.chart-ratio');
  const cards=exits.map((e,i)=>routeCard(e,i,me,choose));
  let names=true,zoom=1,focus=null,cam,chart,hits=[],width=0,height=0,dirty=true;
  const button=(title,s,onclick)=>h('button',{type:'button',title,'aria-label':title,onclick},s);
  const base=h('canvas',{'aria-hidden':'true'}),bg=base.getContext('2d');
  let aerial,backdrop,step;
  const bounds=map.land?frame(map):{x:0,y:0,w:map.w,h:map.h};
  const hasDanger=!!map.grid.border?.field?.some(Boolean);
  const sites=hasDanger?hazardSigns(map):[];
  const floorName=i=>i===map.basement?'Basement':i?'Floor '+(i+1):'Ground';
  const levels=!board&&map.floors.length>1&&h('select.chart-level',{'aria-label':'Map floor',
    onchange:()=>{z=Number(levels.value);dirty=true;redraw();}},
    map.floors.map((_,i)=>h('option',{value:String(i)},floorName(i))));
  const retry=button('Retry satellite image','Retry',()=>{chart=null;dirty=true;redraw();});
  retry.hidden=true;
  const minus=button('Zoom out','−',()=>change(zoom/1.7));
  const plus=button('Zoom in','+',()=>change(zoom*1.7));
  const home=button('Center on player','Locate',()=>{z=me?.z||0;change(Math.max(zoom,2.4),me);});
  const reset=button('Show whole map','Fit',()=>change(1));
  const toggle=button('Toggle place names','Names',()=>{
    names=!names;toggle.setAttribute('aria-pressed',String(names));dirty=true;redraw();
  });
  toggle.setAttribute('aria-pressed','true');
  let showWeather=true;
  const storms=button('Toggle rain and snow overlay','Storms',()=>{
    showWeather=!showWeather;
    storms.setAttribute('aria-pressed',String(showWeather));dirty=true;redraw();
  });
  storms.setAttribute('aria-pressed','true');
  const areas=bossAreas(map);
  let showBoss=true;
  const boss=button('Toggle possible boss spawns','Boss',()=>{
    showBoss=!showBoss;hint.hidden=!showBoss;boss.setAttribute('aria-pressed',String(showBoss));dirty=true;redraw();
  });
  boss.setAttribute('aria-pressed','true');
  const rally=channel&&rallyPanel(channel,exits,choose);
  const caption=areas.length>2?'Possible boss spawns · Zoom in to separate markers':areas[0]?.box?'The boss may be in either marked building':
    'Possible boss spawn'+(areas[0]?.z?' · Floor '+(areas[0].z+1):'');
  const hint=h('p.boss-key',{},'☠  '+caption);
  if(board&&areas.length)board.side.append(hint);
  const options={inv}, availability=h('div.order-group');
  const exitList={el:h('div.exit-list',{},rally?.el,availability,note,cards),count:cards.length};
  const team=h('div.atlas-team',{'aria-label':'Center on squadmate'});
  const crew=new Map();
  function updateCrew(){
    if(board||!me)return;
    const visible=mates.filter(m=>active(m)&&Number.isFinite(m.x)&&Number.isFinite(m.y));
    for(const [key,btn] of crew)if(!visible.some(m=>(m.id??m.n)===key)){btn.remove();crew.delete(key);}
    for(const m of visible){
      const key=m.id??m.n;
      if(!crew.has(key)){
        const btn=button('Locate '+m.name,'',()=>{
          const who=mates.find(q=>(q.id??q.n)===key&&active(q));
          if(who){z=who.z||0;change(Math.max(zoom,3),who);}
        });
        btn.style.setProperty('--mate',colourOf(m.n));team.append(btn);crew.set(key,btn);
      }
      const label=m.name+' · '+Math.round(distance(me,m))+' m'+(gridEnabled()?' · '+gridName(m.x,m.y):'')+(m.how===3?' · Down':(m.z||0)!==(me.z||0)?' · Other floor':'');
      if(crew.get(key).textContent!==label)crew.get(key).textContent=label;
    }
  }
  const scope=h('select',{'aria-label':'Map markers',onchange:()=>{dirty=true;redraw();}},
    [['','All markers'],['quests','Quests'],['pinned','Pinned jobs'],['events','Activities']].map(([value,label])=>h('option',{value},label)));
  if(!board)panel=orderPanel(tasks,pins,picked,choose,exitList,section,renderIcon,options);
  const sheet=h('div.sheet.atlas',{},
    h('section.chart',{},
      h('div.chart-bar',{},h('strong',{},'↑ N'),level,levels,retry,scale),
      canvas,base,
      h('div.chart-controls',{},minus,ratio,plus,reset,!board&&home,toggle,areas.length>0&&boss)),
    board?.side || h('aside.legend',{},
      h('div.chart-title',{},h('b.line-stamp',{},'KL 217'),me?.sector?'WEASEL SECTOR':'LINE SURVEY'),h('h3',{},map.name),
      view&&map.light!=='dark'&&map.id!=='practice'&&h('div.atlas-weather',{},conditions,view.weather?.band&&storms),h('div.atlas-tools',{},scope,h('small.live-route')),team,
      panel?.root,
      h('div.chart-key',{},h('span',{},'➤ You'),h('span',{},'↕ Stairs'),h('span',{'data-track':'story'},'★ Story'),h('span',{'data-track':'contractor'},'◆ Viper'),h('span',{'data-track':'scav'},'◆ Weasel'),h('span',{},'● Activity')),
      areas.length>0&&hint,
      me?.sector&&h('p.danger-key',{},'Snipers fire on Weasels past the amber line. Vipers can cross.'),
      hasDanger&&h('p.danger-key',{},'Red hatching marks lethal ground. Turn back at the warning signs.'),
      h('p',{},map.blurb),map.id!=='practice'&&h('p.came',{},threatText(map).join('. '))));
  function update(){
    updateCrew();
    availability.textContent=exits.filter(e=>!e.blocked).length+' / '+exits.length+' open now';
    const current=sheet.querySelector('.live-route');
    if(current)current.textContent=picked?(picked.watch?'Following · ': 'Tracking · ')+(picked.title||picked.name):availability.textContent;
    rally?.paint(mates,picked);
    cards.forEach((card,i)=>{
      const e=exits[i],range=card.lastElementChild;
      card.setAttribute('aria-pressed',String(e===picked));
      if(me&&range.firstChild)range.firstChild.data=routeRange(e,e.walk??distance(me,e));
      range.lastElementChild.textContent=status(e);
      card.style.setProperty('--signal',tint(e));
    });
    if(picked?.watch){note.textContent='Choose an exit to replace the tracked objective';return;}
    if(picked?.task){
      const route=paths.get(picked);
      note.textContent=picked.name+' · '+(route?routeRange(picked,route.metres)+(route.turn?' · '+route.turn:''):'See marker');
      return;
    }
    note.textContent=picked?(picked.walk!=null?routeRange(picked,picked.walk)+' · ':'')+picked.name+' · '+status(picked):'Select an exit to track it';
  }
  function choose(e,reveal=false){
    picked=picked===e&&!reveal?null:e;
    if(picked?.kind==='quest'&&!picked.watch){
      z=picked.z||0;
    }
    exits.forEach(q=>q.pinned=q===picked);
    pins.forEach(p=>{if(p)p.pinned=p===picked;});
    panel?.update(picked,true);
    if(picked?.task)measure();
    onPick(picked);update();dirty=true;redraw();
  }
  let fallback;
  function selectFrame(){
    const shot=aerial=survey(map),slice=cutaway(map,z,floors[z]?.chartPaint);
    // Give the planner photo a chance to decode before building a second map.
    // A live player always gets immediate terrain, even without a connection.
    const offline=()=>fallback??=terrainChart(map,0,floors[0]?.chartPaint);
    const pending=chart={...(shot?.canvas || (board && shot && !shot.failed) ? shot : offline()),slice,stairs:chartStairs(map.floors[z]),sites,floorIndex:z};
    const showOffline=()=>{
      if(chart!==pending || !canvas.isConnected || chart.canvas)return;
      Object.assign(chart,offline());backdrop=null;dirty=true;redraw();
    };
    const timer=!pending.canvas && setTimeout(showOffline,700);
    // Images can finish in either order. Invalidate the cached backdrop
    // only for this selection, without changing zoom, position or drawings.
    for(const image of [shot,slice?.photo])if(image&&!image.canvas)image.ready.then(()=>{
      if(chart!==pending||!canvas.isConnected)return;
      if(image===shot){
        if(timer)clearTimeout(timer);
        if(!shot.canvas)return showOffline();
        Object.assign(chart,shot);fallback=null;
      }
      backdrop=null;dirty=true;redraw();
    });
  }
  function redraw(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const next=surveyWeather(map,view);
    if(weather?.key!==next?.key||showWeather&&weather?.band?.slot!==next?.band?.slot)dirty=true;
    if(weather?.label!==next?.label)conditions.textContent=next?.label||'';
    weather=next;
    if(!dirty&&width===w&&height===h)return;
    dirty=false;width=w;height=h;
    const dpr=Math.min(2,devicePixelRatio||1,Math.sqrt(3000000/(w*h)));
    if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
      base.width=canvas.width=Math.round(w*dpr);base.height=canvas.height=Math.round(h*dpr);
      backdrop=null;
    }
    g.setTransform(dpr,0,0,dpr,0,0);
    if(!chart||chart.floorIndex!==z)selectFrame();
    const loaded=!!aerial?.canvas;
    retry.hidden=!(aerial?.failed||chart.slice?.photo?.failed);
    const title=map.id==='tunnels'?'Tunnel scan':'Satellite';
    const source=loaded?title:aerial&&!aerial.failed?'Loading…':'Offline map';
    if(levels)levels.value=String(z);
    level.textContent=board&&z?source+' · '+floorName(z):source;
    cam=camera(bounds,w,h,zoom,focus);focus=cam;
    const sector=me?.sector||board?.sector;
    const key=[w,h,dpr,cam.dx,cam.dy,cam.k,sector?.edge,sector?.axis,weather?.key,gridEnabled()].join('/');
    if(backdrop?.chart!==chart||backdrop.key!==key){
      bg.setTransform(dpr,0,0,dpr,0,0);
      step=scenery(bg,w,h,cam,chart,map,sector,overlay(chart,weather));backdrop={chart,key};
    }
    const marks=board?.orders??(!scope.value?tasks:tasks.filter(t=>t.pin?.pinned||
      (scope.value==='pinned'?t.starred:scope.value==='quests'?t.kind==='quest':t.kind!=='quest')));
    hits=draw(g,w,h,cam,chart,map,z,me,exits,paths.get(picked),marks,mates,zoom,names,board,showBoss?areas:[],!z&&loaded,showWeather?weather?.band:null);
    if(bodyArea&&bodyArea.z===z){
      const p=cam.screen({x:bodyArea.col*GRID_METRES,y:bodyArea.row*GRID_METRES}),k=GRID_METRES*cam.k;
      g.save();g.fillStyle='#edb97126';g.strokeStyle='#edb971';g.lineWidth=2;g.setLineDash([5,4]);
      g.fillRect(p.x,p.y,k,k);g.strokeRect(p.x,p.y,k,k);g.setLineDash([]);
      g.font='bold 12px system-ui';g.textAlign='center';g.textBaseline='top';g.fillStyle='#fff1dc';
      const caption='Body · '+bodyArea.name,tw=g.measureText(caption).width+12;
      if(p.x+k>0&&p.x<w&&p.y+k>0&&p.y<h){
        const x=clamp(p.x+k/2,tw/2,w-tw/2),y=clamp(p.y+2,0,h-19);
        g.fillStyle='#211b12ec';g.fillRect(x-tw/2,y,tw,18);
        g.fillStyle='#ffdc96';g.fillText(caption,x,y+3);
      }
      g.restore();
    }
    for(const ping of pings)if((ping.z||0)===z){
      const p=cam.screen(ping);if(p.x<12||p.y<12||p.x>w-12||p.y>h-12)continue;
      g.save();g.strokeStyle=ping.foe?'#ff6b56':colourOf(ping.n);g.lineWidth=2;
      g.beginPath();g.moveTo(p.x,p.y-8);g.lineTo(p.x+8,p.y);g.lineTo(p.x,p.y+8);g.lineTo(p.x-8,p.y);g.closePath();g.stroke();
      if(gridEnabled()){
        g.font='bold 12px system-ui';g.textAlign='center';g.textBaseline='bottom';
        g.strokeStyle='#101820';g.lineWidth=3;const labelY=p.y<28?p.y+24:p.y-10;
        g.strokeText(gridName(ping.x,ping.y),p.x,labelY);
        g.fillStyle='#fff';g.fillText(gridName(ping.x,ping.y),p.x,labelY);
      }
      g.restore();
    }
    scale.textContent=step<1?Math.round(step*100)+' cm':step+' m';scale.style.width=step*cam.k+'px';
    ratio.textContent=Number(zoom.toFixed(1))+'×';
    minus.disabled=reset.disabled=zoom===1;plus.disabled=zoom>=(map.land?32:10);
  }
  function change(value,centre=focus){
    zoom=clamp(value,1,map.land?32:10);focus=centre;dirty=true;redraw();
  }
  function move(from,to,factor){
    if(!cam)return;
    const p=cam.world(from),v=clamp(zoom*factor,1,map.land?32:10),k=cam.k*v/zoom;
    change(v,{x:p.x-(to.x-width/2)/k,y:p.y-(to.y-height/2)/k});
  }
  const local=e=>{const r=canvas.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top};};
  canvas.onwheel=e=>{e.preventDefault();move(local(e),local(e),Math.exp(-e.deltaY*.002));};
  function jobAt(p){
    if(!board)return;
    return (hits.find(q=>q.w&&Math.abs(p.x-q.x)<=q.w/2&&Math.abs(p.y-q.y)<=q.h/2)||
      hits.filter(q=>!q.w&&distance(q,p)<17).sort((a,b)=>distance(a,p)-distance(b,p))[0])?.rows;
  }
  canvas.ondblclick=e=>{const p=local(e);if(!jobAt(p)&&!hitTargets(hits,p).length&&!hits.some(q=>distance(p,q)<18))move(p,p,1.85);};
  canvas.panMap=(x,y)=>move({x,y},{x:0,y:0},1);
  if(board) {
    board.refresh=()=>{dirty=true;redraw();};
    board.jump=floor=>{z=floor;dirty=true;redraw();};
  }
  const pointers=new Map();
  let writing=null;
  let tap;
  function pinAt(p){
    if(board){
      const rows=jobAt(p);
      if(rows)board.pick(rows);
      return;
    }
    const choices=hitTargets(hits,p);
    if(!choices.length)return;
    const next=choices[(choices.indexOf(picked)+1)%choices.length];
    choose(next,next.kind==='quest');
  }
  canvas.onpointerdown=e=>{
    if(e.button!==0)return;
    if(board && cam && writing===null && board.down(cam.world(local(e)),z)) {
      if(e.isTrusted) canvas.setPointerCapture(e.pointerId);
      writing=e.pointerId;
      return;
    }
    if(!e.isTrusted && !board){pinAt(local(e));return;}
    if(e.isTrusted) canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,local(e));tap=pointers.size===1?local(e):null;
  };
  canvas.onpointermove=e=>{
    if(writing===e.pointerId) {board.move(cam.world(local(e)));return;}
    const old=pointers.get(e.pointerId);if(!old)return;
    const p=local(e);pointers.set(e.pointerId,p);
    if(tap&&distance(tap,p)>5)tap=null;
    if(pointers.size===1&&!tap)move(old,p,1);
    if(pointers.size===2){
      const other=[...pointers.values()].find(q=>q!==p);
      move(middle(other,old),middle(other,p),distance(other,p)/Math.max(1,distance(other,old)));
    }
  };
  canvas.onpointerup=e=>{
    if(writing===e.pointerId) { board.move(cam.world(local(e)));board.end(false);writing=null;return; }
    if(!pointers.delete(e.pointerId)||!tap)return;
    tap=null;
    pinAt(local(e));
  };
  canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(writing===e.pointerId){board.end(true);writing=null;}pointers.delete(e.pointerId);tap=null;};
  sheet.exitIds=exits.map(e=>e.id).join();
  sheet.section=()=>panel?.active();
  if(!board)sheet.refreshOrders=list=>{
    const parent=panel.root.parentNode,top=parent.scrollTop;
    prepare(list);
    paths.clear();measure();
    const next=orderPanel(tasks,pins,picked,choose,exitList,panel.active(),renderIcon,options);
    panel.root.replaceWith(next.root);
    panel=next;parent.scrollTop=top;
    dirty=true;update();redraw();
  };
  // Called by the raid clock. Only redraw if the visible state has changed.
  let nextFrame=0,key='';
  sheet.refreshExits=(current,player=me,team=mates,now=performance.now(),marks=pings)=>{
    if(now<nextFrame)return;
    nextFrame=now+125;
    panel?.tick();
    me=player;mates=team;pings=marks.filter(p=>now-p.at<SQUAD.MARK_TIME*1000);
    if(me&&(me.z||0)!==playerFloor){playerFloor=z=me.z||0;dirty=true;}
    const position=p=>[Math.round(p.x*5),Math.round(p.y*5),p.z,p.how,p.n,p.name];
    const signature=JSON.stringify([me&&position(me),Math.round((me?.aim||0)*30),mates.map(position),pings.map(p=>[p.n,p.x,p.y,p.z,p.at])]);
    let changed=key!==signature;
    if(changed){key=signature;measure();dirty=true;}
    for(const e of exits){
      const n=current.find(q=>q.id===e.id);
      if(n&&(n.blocked!==e.blocked||n.cost!==e.cost)){
        dirty ||= !!n.blocked!==!!e.blocked||e.cost!==n.cost;
        changed=true;e.blocked=n.blocked;e.cost=n.cost;
      }
    }
    if(changed)update();
    else if(rally)rally.paint(mates,picked);
    redraw();
  };
  if (board && typeof ResizeObserver==='function') {
    const size=new ResizeObserver(redraw); size.observe(canvas);
    sheet.dispose=()=>size.disconnect();
  }
  update();requestAnimationFrame(redraw);
  return sheet;
}
