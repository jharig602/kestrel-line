import { objectivePlace } from '../../shared/world/floors.js';
import { extent } from './terrainChart.js';
import { boundarySites,bandAt,MINES,PAD } from '../../shared/world/border.js';

// The offline camera, loading screen, route planner and raid use one projection.
export function frame(map,z=0,roofs=true){
  const bounds=z?extent(map.floors[z]):{x:-16,y:-16,w:map.w+32,h:map.h+32};
  const aerial=(!z&&(roofs||map.id==='tram'))||map.id==='tunnels';
  const file=(map.land?'long/':'')+map.id+(aerial?'':'-'+z)+'.webp';
  return {...bounds,file};
}

// Only the current overheads are registered. Old storey photos predate
// these districts. Upper storeys now share a separate strip in cutaway.js.
export const pixelsPerMetre=8;
export function hasRecon(map,z=0){
  return !z && !!map.land?.entries && !!map.id && map.id!=='practice' && typeof Image!=='undefined';
}

// Keep decoded scenery only. Never cache markers, positions or squad drawings.
const recent=new Map();
export function survey(map,z=0,roofs=true){
  if(!roofs || !hasRecon(map,z))return null;
  return plate(frame(map));
}

export function plate(spec){
  const key=spec.file;
  const hit=recent.get(key);
  if(hit){
    recent.delete(key);recent.set(key,hit);return hit;
  }
  const image=new Image(),chart={...spec};
  recent.set(key,chart);
  // Keep two districts, with optional interior photos for each.
  const same=[...recent.keys()].filter(file=>file.endsWith('-levels.webp')===key.endsWith('-levels.webp'));
  if(same.length>2)recent.delete(same[0]);
  image.decoding='async';
  chart.ready=new Promise(resolve=>{
    const fail=()=>{
      if(recent.get(key)===chart)recent.delete(key);
      chart.failed=true;resolve(false);
    };
    image.onload=async ()=>{
      // Reject a cached file from a different projection or district size.
      if(image.naturalWidth!==spec.w*pixelsPerMetre || image.naturalHeight!==spec.h*pixelsPerMetre)return fail();
      // Pay the first decode during menu time, before a canvas needs the pixels.
      try { await image.decode?.(); } catch { return fail(); }
      chart.canvas=image;resolve(true);
    };
    image.onerror=fail;
  });
  image.src=new URL('../recon/'+key,import.meta.url).href;
  return chart;
}

// Only label the local position. No other arrival points are shown.
// Where two starts reference one landmark, use their most separated axis.
export function approachName(map,me){
  if(!me||me.z||!map.spawns?.length)return '';
  const s=map.spawns.find(p=>!p.z&&Math.hypot(me.x-p.x,me.y-p.y)<=7);
  if(!s?.name)return '';
  const peers=map.spawns.filter(p=>p.name===s.name);
  if(peers.length===1)return s.name;
  const span=k=>Math.max(...peers.map(p=>p[k]))-Math.min(...peers.map(p=>p[k]));
  const axis=span('x')>span('y')?'x':'y';
  const side=peers.sort((a,b)=>a[axis]-b[axis]).indexOf(s);
  const ends=axis==='x'?['West','East']:['North','South'];
  return s.name+' · '+(side===0?ends[0]:side===peers.length-1?ends[1]:'Central');
}

// Use the district's job IDs only for display. Missions keep their stored names.
export function mapLabel(map,zone){
  if(map.id==='checkpoint' && zone.name==='Motor Pool')return objectivePlace(map,zone.id);
  if(map.id==='mill' && !zone.z){
    const bank={lock:'North',span:'Central',weir:'South'}[zone.id];
    if(bank)return bank+' · '+zone.name;
  }
  return zone.name;
}

export function hazardSigns(map){
  return map.grid?.border?boundarySites(map).filter(s=>s.kind<2):[];
}

// Derive hatching from the very same risk cells used by the host. Cache
// runs and their hatching in world units, with readable screen-size labels.
const layers=new WeakMap();
function overlay(map){
  if(layers.has(map))return layers.get(map);
  const areas=Array.from({length:3},()=>Array.from({length:6},()=>new Path2D())),line=new Path2D();
  const {grid,w,h}=map;
  for(let y=-PAD;y<h+PAD;y++)for(let x=-PAD;x<w+PAD;){
    const cell=bandAt(grid,x,y);
    if(!cell){x++;continue;}
    const kind=cell&3,start=x++,distance=Math.max(0,(cell>>2)-7);
    while(x<w+PAD&&bandAt(grid,x,y)===cell)x++;
    areas[kind][distance].rect(start,y,x-start,1);
    for(let a=start;a<x;a++)if(bandAt(grid,a,y)<4){
      for(const [dx,dy] of [[0,1],[1,0],[0,-1],[-1,0]]){
        const i=a+dx,j=y+dy;
        if(i<0||j<0||i>=w||j>=h||bandAt(grid,i,j))continue;
        const u=a+.5+.5*dx,v=y+.5+.5*dy;
        line.moveTo(u-dy*.5,v-dx*.5);line.lineTo(u+dy*.5,v+dx*.5);
      }
    }
  }
  const out={areas,line};layers.set(map,out);return out;
}
export function plotBorder(g,map,cam,w,h){
  if(!map.grid.border)return;
  const {areas,line}=overlay(map),{k,dx,dy}=cam;
  g.save();g.translate(dx,dy);g.scale(k,k);
  for(const kind of [1,2])for(let fade=0;fade<6;fade++){
    const mines=kind===MINES;
    g.save();g.clip(areas[kind][fade]);g.globalAlpha=.81*(1-fade/6);
    g.fillStyle=mines?'#b62a1970':'#8a211b80';g.fillRect(-PAD,-PAD,map.w+2*PAD,map.h+2*PAD);
    g.lineWidth=1.15/k;g.strokeStyle=mines?'#ffc48699':'#ff79669c';
    const n=map.w+map.h+PAD*2;
    g.beginPath();
    for(let x=-n;x<n;x+=Math.max(1,9/k)){
      g.moveTo(x,-PAD);g.lineTo(x+(mines?n:-n),n-PAD);
    }
    g.stroke();g.restore();
  }
  g.lineWidth=2.2/k;g.strokeStyle='#ff7359';g.stroke(line);g.restore();
}

export function borderLabels(g,sites,cam,w,h,busy){
  const {screen,k}=cam;
  const small=h<370||w<580,marked=[];
  for(const q of sites){
    const {x,y}=screen({x:q.x+.5+q.dx*6,y:q.y+.5+q.dy*6});
    if(marked.some(m=>m.kind===q.kind&&Math.hypot(x-m.x,y-m.y)<(small?109:184)))continue;
    if(x<10||x>w-10||y<10||y>h-10)continue;
    const mine=q.kind===0,text=mine?'MINES':'SNIPERS',ink=mine?'#ffd08c':'#ffa594';
    const vertical=q.dx!==0&&k<6;
    const clear=(a,b)=>x>=a&&x<=w-a&&y>=b&&y<=h-b&&!busy.some(([l,t,r,u])=>x+a+6>l&&x-a-6<r&&y+b+4>t&&y-b-4<u);
    const half=small?33:39;
    const full=clear(vertical?9:half,vertical?half:9);
    if(!full&&(!clear(11,11)||k<4))continue;
    marked.push({x,y,kind:q.kind});
    const a=full?half:10,b=9;
    busy.push(vertical?[x-b,y-a,x+b,y+a]:[x-a,y-b,x+a,y+b]);
    g.save();g.translate(x,y);if(vertical&&full)g.rotate(q.dx*Math.PI/2);
    g.fillStyle='#281714f0';g.strokeStyle=ink;g.lineWidth=1.15;
    g.fillRect(-a,-b,2*a,2*b);g.strokeRect(-a,-b,2*a,2*b);
    g.translate(-a+10,0);
    g.beginPath();
    if(mine){
      g.moveTo(0,-6);g.lineTo(-6,5);g.lineTo(6,5);g.closePath();
      g.moveTo(0,-2.6);g.lineTo(0,1.3);g.moveTo(0,2.5);g.lineTo(0,3.5);
    }else{
      g.arc(0,0,4.5,0,Math.PI*2);g.moveTo(-7,0);g.lineTo(7,0);g.moveTo(0,-7);g.lineTo(0,7);
    }
    g.stroke();
    if(full){g.fillStyle=ink;g.font='bold '+(small?10:11)+'px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,a-1,.7,2*a-23);}
    g.restore();
  }
}
