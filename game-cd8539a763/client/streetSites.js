import {indoors} from '../shared/world/floors.js';
// Share physical sound sources and scenery without loading Three in the mixer.
import {fixtures} from '../shared/world/controls.js';
import {heightAt} from '../shared/world/maps/grades.js';
import {DECK} from '../shared/sim/deck.js';
const cache=new WeakMap();
export function streetSites(level){
  const map=level.baseMap||level;
  if(cache.has(map))return cache.get(map);
  const sites=[],f=map.floors?.[0];
  if(!map.land||!map.fittings||!map.zones||!f?.deck||map.id==='practice')return sites;
  const outside=(x,y)=>{
    const i=Math.floor(x)+Math.floor(y)*map.w;
    return x>1&&y>1&&x<map.w-1&&y<map.h-1&&!indoors(f,x,y,map.w)&&f.deck[i]===DECK.SOLID&&!f.walls.cells[i]&&!map.land.overWater?.[i];
  };
  const put=(kind,x,y,extra={})=>sites.push({kind,x,y,z:0,...extra});
  const doors=fixtures(map).doors.filter(d=>!d.z);
  const entries=doors.filter(d=>[-1,1].some(v=>outside(d.x+(d.horizontal?0:v),d.y+(d.horizontal?v:0))));
  const anchors=entries.length?entries:doors;
  const candidates=anchors.filter((d,i)=>i%Math.ceil(anchors.length/6)===0);
  for(const [i,d] of candidates.entries()){
    put('door',d.x,d.y,{door:d});
    if(i%2===0)put('sign',d.x,d.y,{door:d});
  }
  if(map.light!=='dark'){
    const car=map.fittings.find(a=>!a.z&&/^(pickup|saloon|sedan)$/.test(a.kind));
    if(car){
      const dir=car.rev?1:-1;
      put('engine',car.x+car.w/2+(car.w>car.h?dir*(car.w/2-.12):.32),
          car.y+car.h/2+(car.h>car.w?dir*(car.h/2-.12):.32));
    }
    // A span terminates on existing structural walls at both ends.
    const ends=entries.map(d=>({x:d.x+(d.horizontal?d.width/2+.44:0),y:d.y+(d.horizontal?0:d.width/2+.44)}));
    for(const a of ends){
      const b=ends.find(q=>{
        const d=Math.hypot(q.x-a.x,q.y-a.y);
        if(d<6||d>22)return false;
        for(let i=1;i<8;i++)if(indoors(f,a.x+(q.x-a.x)*i/8,a.y+(q.y-a.y)*i/8,map.w))return false;
        return true;
      });
      if(b){put('wire',a.x,a.y,{end:b});break;}
    }
    for(const a of ends.slice(0,2))put('flag',a.x,a.y);
    for(const q of map.zones.filter(q=>!q.z&&q.id?.includes('camp')).slice(0,2)){
      outer:for(let y=q.y0-2;y<=q.y1+2;y++)for(let x=q.x0-2;x<=q.x1+2;x++){
        if(outside(x+.5,y+.5)&&outside(x+1.5,y+.5)&&outside(x+.5,y+1.5)){
          put('ember',x+.5,y+.5);break outer;
        }
      }
    }
    // Release one trolley on an unobstructed grade, with a gradual stop.
    if(['mall','resort','checkpoint','mill','relay'].includes(map.id)){
      let best=null;
      for(const a of map.fittings.filter(a=>!a.z&&/^(pickup|saloon|sedan)$/.test(a.kind))){
        for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]]){
          const x=a.x+a.w/2+dx*(a.w/2+1),y=a.y+a.h/2+dy*(a.h/2+1);
          let h=heightAt(map,x,y),ok=true;
          for(let i=-1;i<=10;i++){
            const u=x+i*.5*dx,v=y+i*.5*dy,t=heightAt(map,u,v);
            if(!outside(u,v)||!outside(u+.38*dy,v-.38*dx)||!outside(u-.38*dy,v+.38*dx)||t>h+.025){ok=false;break;}
            h=t;
          }
          const drop=heightAt(map,x,y)-h;
          if(ok&&(!best||drop>best.drop))best={x,y,dx,dy,drop};
        }
      }
      if(best&&(best.drop>.03||map.id==='mall'))put('cart',best.x,best.y,best);
    }
  }
  cache.set(map,sites);return sites;
}
