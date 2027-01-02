import {roadLayout} from './roadLayout.js';
// Desired pools along each approach. Coordinates lie on lane axes. The
// footing is derived from that lane's surveyed radius and clear shoulder.
// Prefer alternating sides. A corner or driveway can override that choice.
import {heightAt} from '../../shared/world/maps/grades.js';
import {DECK} from '../../shared/sim/deck.js';

const routes={
  mall:[[22,22],[46,22],[81,22],[117,22],[155,22],[187,22],[204,22],[35,135],[61,135],[156,135]],
  garrison:[[11,68],[37,68],[58,68],[79,68],[120,68],[143,68],[164,68],[190,68],
    [100,11],[100,28],[100,46],[100,89],[100,110],[100,126],[44,42],[44,88],[156,46],[156,93],[70,35],[133,101]],
  checkpoint:[
    // West bank, bridge approach, inbound and outbound customs lanes.
    [12,72],[32,72],[53,72],[75,72],[89,72],[117,72],[134,69],[159,69],[186,69],[212,69],[233,72],
    [17,28],[35,40],[56,44],[76,46],[82,20],[32,60],[52,58],[26,94],[49,94],[74,111],[52,121],
    [129,25],[157,30],[184,33],[211,37],[232,55],[145,88],[183,88],[214,88],[138,108],[173,110],[199,114]
  ],
  freight:[
    // Bonded yard, dock perimeter and freight office access. No poles
    // through the central four tracks or the crane's travelling gantry.
    [28,71],[55,71],[77,51],[77,26],[97,61],[132,63],[156,58],[177,28],[177,53],
    [225,28],[225,50],[206,71],[65,106],[66,126],[87,98],[111,100],[128,128],
    [84,145],[110,146],[148,146],[180,128],[178,100],[246,113],[246,136]
  ],
  mill:[
    [12,79],[32,79],[58,74],[71,72],[114,72],[136,72],[159,72],
    [34,18],[34,42],[34,61],[41,99],[42,121],[138,22],[138,49],[138,95],[123,110],[114,128]
  ],
  blackpine:[
    // Only settled stretches get utility poles. Leave the burn, meadow,
    // lakeshore and deep forest trails dark.
    [23,65],[39,52],[54,22],[56,75],[45,111],[43,133],[69,104],
    [154,55],[177,64],[197,62],[192,18],[167,103],[204,90]
  ],
  resort:[
    [98,125],[98,101],[83,88],[69,70],[80,56],[98,53],[116,56],[129,70],[116,86],
    [25,86],[48,86],[149,90],[172,94]
  ],
  quarry:[
    [21,82],[44,73],[53,51],[77,39],[101,39],[127,39],[150,48],[160,68],[156,95],
    [140,112],[111,115],[81,115],[51,107],[178,82],[196,99],[196,132],[170,145],[85,145],[41,145]
  ],
  relay:[
    [34,144],[69,144],[112,137],[152,133],[150,118],[113,118],[84,111],[102,90],
    [29,85],[55,85],[75,71],[75,47],[90,33],[119,33],[141,54],[122,76],[92,76],
    [166,77],[190,77],[210,62],[210,27],[179,10],[166,36],[155,99],[180,108]
  ]
};

// Model, mounting height, arm reach, radius, power, colour in linear RGB.
const sodium=[1,.535,.193],warm=[1,.695,.361],mercury=[.623,.838,1];
const heritage=['coach',3.46,0,7.7,.85,warm];
const highway=['cobra',5.69,1.43,11.8,1.28,sodium];
const industrial=['flood',6.36,1.16,12.7,1.2,mercury];
const trail=['shepherd',3.73,.83,7.5,.82,[1,.57,.254]];
const ice=['cobra',5.16,1.18,10.7,1.08,[.763,.921,1]];
function type(id,x,y){
  switch(id){
    case 'mall':return x>185?industrial:heritage;
    case 'garrison':return x<24||x>176?industrial:heritage;
    case 'checkpoint':return x<91&&y<68?heritage:highway;
    case 'freight':return y>92?highway:industrial;
    case 'mill':return x<110?highway:heritage;
    case 'blackpine':return x<140?trail:highway;
    case 'resort':return y>105?ice:heritage;
    case 'quarry':return y<120?industrial:highway;
    case 'relay':return y>110?highway:ice;
  }
}

function segment(a,b){
  const [x,y]=a;
  const vx=b[0]-a[0],vy=b[1]-a[1],length=Math.hypot(vx,vy);
  return {x:x+.5,y:y+.5,dx:vx/length,dy:vy/length,length};
}

export function streetFixtures(map,blocked){
  const sites=routes[map.id],lights=[];
  if(!sites||!map.land?.lines)return lights;
  const segments=[],f=map.floors[0];
  for(const {points,kind,r} of roadLayout(map)){
    if(!['road','trail','drive','rail'].includes(kind))continue;
    for(let j=1;j<points.length;j++){
      const a=points[j-1],b=points[j];
      if(a[0]===b[0]&&a[1]===b[1])continue;
      segments.push({...segment(a,b),kind,r:kind==='rail'?2.51:kind==='trail'?Math.max(2.5,r):r});
    }
  }
  const along=(l,x,y)=>Math.max(0,Math.min(l.length,(x-l.x)*l.dx+(y-l.y)*l.dy));
  const distance=(l,x,y)=>{
    const t=along(l,x,y);
    return Math.hypot(x-l.x-t*l.dx,y-l.y-t*l.dy);
  };
  const free=(x,y)=>{
    if(x<2||y<2||x>f.w-2||y>f.h-2)return false;
    for(let v=Math.floor(y)-1;v<=Math.floor(y)+1;v++)for(let u=Math.floor(x)-1;u<=Math.floor(x)+1;u++){
      const i=v*f.w+u;
      if(f.deck[i]!==DECK.SOLID||f.walls.cells[i]||map.land.overWater?.[i])return false;
    }
    if(map.id==='checkpoint'&&x>119&&x<222&&y>48&&y<89)return false;
    if(map.id==='freight'&&y>66&&y<98&&x>133&&x<154)return false;
    if(map.id==='resort'&&x>42&&x<79&&y>88&&y<110)return false;
    return !blocked(x,y,3.1,3.1);
  };
  for(const [index,[a,b]] of sites.entries()){
    const [fixture,up,reach,r,power,colour]=type(map.id,a,b);
    let best;
    for(const lane of segments){
      if(lane.kind!==(map.id==='blackpine'?'trail':'road')||distance(lane,a+.5,b+.5)>5)continue;
      for(const delta of [0,-2,2,-4,4,-6,6]){
        const t=along(lane,a+.5,b+.5)+delta;
        if(t<3.7||t>lane.length-3.7)continue;
        const u=lane.x+lane.dx*t,v=lane.y+lane.dy*t;
        for(const side of [-1,1]){
          const dx=side*lane.dy,dy=-side*lane.dx;
          const baseX=u-dx*(lane.r+.87),baseY=v-dy*(lane.r+.87);
          const x=baseX+reach*dx,y=baseY+reach*dy;
          if(!free(baseX,baseY)||!free(x,y))continue;
          if(segments.some(l=>distance(l,baseX,baseY)<l.r+.53))continue;
          if(lights.some(l=>Math.hypot(l.x-x,l.y-y)<12.2))continue;
          const grade=Math.abs(heightAt(map,baseX,baseY)-heightAt(map,x,y));
          if(grade>.173)continue;
          const penalty=Math.hypot(a+.5-u,b+.5-v)+grade*9+(side===(index%2?1:-1)?0:1.3);
          if(!best||penalty<best.penalty)best={x,y,baseX,baseY,dx,dy,penalty};
        }
      }
    }
    if(best){
      const {x,y,baseX,baseY,dx,dy}=best;
      lights.push({x,y,z:0,dx,dy,baseX,baseY,colour,up,r,power,kind:'street',fixture,exterior:true});
    }
  }
  return lights;
}
