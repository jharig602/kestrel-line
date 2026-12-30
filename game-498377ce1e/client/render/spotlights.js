import { fixtures,circuitAt } from '../../shared/world/controls.js';
import { MAT } from '../../shared/sim/materials.js';
import { DECK } from '../../shared/sim/deck.js';
import { lineOfSight } from '../../shared/sim/grid.js';
import { daylight } from '../../shared/world/day.js';

export function duskSwitch(minute){return lightsAt(daylight(minute))}
export function lightsAt(light){
  const t=Math.max(0,Math.min(1,(.58-light)/.39));
  return t*t*(3-2*t);
}

// Select the clear side of a real loading door, with a solid jamb to
// support the lamp. Favour paved aprons and avoid lighting open forest.
const wall=new Set([MAT.BRICK,MAT.SHEET,MAT.CONCRETE,MAT.PLYWOOD]);
function exterior(f,x,y){
  if(x<0||y<0||x>=f.w||y>=f.h)return false;
  const i=Math.floor(x)+Math.floor(y)*f.w;
  return f.deck[i]===DECK.SOLID && f.walls.cells[i]===MAT.OPEN &&
    (f.openAir?.[i]||f.surface[i]<2||f.surface[i]===5);
}
export function spotlights(map){
  if(map.light==='dark'||map.id==='practice')return [];
  const f=map.floors[0],candidates=[];
  for(const d of fixtures(map).doors){
    if(d.z)continue;
    for(const sign of [-1,1])for(const end of [1,-1]){
      const step=end*(d.width+1)/2;
      const dx=d.horizontal?0:sign,dy=d.horizontal?sign:0;
      const u=d.x+(d.horizontal?step:0),v=d.y+(d.horizontal?0:step);
      if(!wall.has(f.walls.cells[Math.floor(v)*f.w+Math.floor(u)]))continue;
      const x=u+dx*.81,y=v+dy*.81;
      let reach=0,paved=0;
      for(let k=0;k<12;k++){
        const a=x+dx*k,b=y+dy*k;
        if(!exterior(f,a,b))break;
        reach++;
        if(f.surface[Math.floor(a)+Math.floor(b)*f.w]===1)paved++;
      }
      if(reach<5)continue;
      const mount={x,y,z:0,spot:true,dx,dy,up:2.52,r:Math.min(reach+1,12),
        colour:[1,.78,.47],power:1.33,score:paved+reach*.52+d.width};
      // Use the same service radius and closest switch as all other lights.
      const panel=circuitAt(map,mount);
      if(panel)candidates.push({...mount,circuit:panel.id});
    }
  }
  const result=[];
  for(const lamp of candidates.sort((a,b)=>b.score-a.score)){
    if(result.some(p=>p.circuit===lamp.circuit||Math.hypot(p.x-lamp.x,p.y-lamp.y)<16))continue;
    result.push(lamp);
  }
  return result;
}

// Sparse texels for a tilted cone striking the pavement. Calculate wall
// occlusion once. Neither dusk nor a change in cloud cover rebakes the district.
export function conePixels(map,light,P){
  const {x,y,dx,dy,r}=light,f=map.floors[0],pixels=[];
  for(let j=Math.max(0,Math.floor((y-r)*P));j<Math.min(f.h*P,(y+r)*P);j++){
    for(let i=Math.max(0,Math.floor((x-r)*P));i<Math.min(f.w*P,(x+r)*P);i++){
      const a=(i+.5)/P,b=(j+.5)/P;
      const forward=(a-x)*dx+(b-y)*dy,side=(a-x)*dy-(b-y)*dx;
      if(forward<0||forward>=r)continue;
      const width=.76+forward*.39;
      const q=(side/width)**2+((forward-r*.45)/(.55*r))**2;
      if(q>=1||!exterior(f,a,b)||!lineOfSight(f.walls,x,y,a,b))continue;
      const value=Math.min(1,(1-q)*2.2)*(.96-.54*q);
      pixels.push(j*f.w*P+i,Math.round(255*value));
    }
  }
  return pixels;
}

export function poolMap(map,lights){
  const P=map.land?2:4;
  const width=map.w*P,height=map.h*P,data=new Uint8Array(width*height);
  const cones=lights.map(light=>({light,pixels:conePixels(map,light,P)}));
  function refresh(){
    data.fill(0);
    for(const {light,pixels} of cones){
      if(light.off)continue;
      for(let i=0;i<pixels.length;i+=2){
        const index=pixels[i];
        data[index]=Math.max(data[index],pixels[i+1]);
      }
    }
  }
  refresh();
  return {width,height,data,refresh};
}

export function spotlightHead(b,l){
  const {x,y,dx,dy}=l;
  const box=(back,h,w,a,d,col)=>b.box(x-dx*back,h,y-dy*back,dx?d:w,a,dx?w:d,col);
  box(.34,1.61,.24,.49,.13,'#101c23');
  box(.31,1.67,.085,.92,.085,'#41474b');
  box(.16,2.43,.09,.08,.42,'#555e63');
  box(.04,2.41,.73,.35,.27,'#182329');
  box(-.11,2.45,.61,.23,.045,'#ddd5bd');
  box(.02,2.76,.81,.05,.44,'#464d4f');
}
