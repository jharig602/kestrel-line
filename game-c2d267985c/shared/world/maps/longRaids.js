// Optional continuous long raids. All dimensions are in one-metre cells.
// The original district retains its world coordinates, stairs and quest IDs.
import { makeRng } from '../../core/rng.js';
import { MAT } from '../../sim/materials.js';

import { corridors, roadMask } from './corridors.js';
import { SURFACES } from '../floors.js';
export const regions={
  checkpoint:[976,496,36,4,'Border Depot|Weighbridge|Transit Camp|Customs Annex|Red Junction|Oil Exchange|South Barracks|Radio Farm|Gatehouse|Crossroads'],
  freight:[1140,428,38,4,'Container Port|Dry Dock|Fish Market|Freeport|Breakers Yard|North Pier|Harbour Office|Lost Cargo|Channel Bridge|Coal Siding'],
  mill:[672,436,31,4,'Kiln Row|Pulpworks|Mill Cottages|Sorting Office|Water Tower|Switch House|Log Exchange|Timber Yard|Lower Locks|Silage Plant'],
  blackpine:[1440,1000,48,5,'Ranger Camp|Cedar Hollow|Pine Lodge|High Meadow|Fox Hunt|North Clearing|Dry Creek|Spruce Fork|Scout Camp|Lookout'],
  resort:[1420,812,46,5,'Lake Club|Hillside Villas|West Cabins|Bus Terminus|Snow School|Ridge Lodge|Power Yard|Pine Court|Chapel Green|Summit Hotel'],
  quarry:[784,516,35,4,'Test Pit|Equipment Park|Gravel Wash|Foreman Camp|Slag Heap|Drill Tower|Cut Stone|Sorting Belt|Boulder Road|Dredge Works'],
  relay:[626,968,38,4,'Cable Station|Radio Hill|Doppler Site|Supply Camp|Generator Yard|Air Strip|East Relay|Fog Station|Motor Pool|Signal School'],
  tunnels:[368,242,25,3,'Ore Line|Valve Bank|Crosscut|Power Train|Boring Hall|Coal Seam|Deep Store|Service Loop|Pump Room|Motor Works'],
};
export const longRaids=new URLSearchParams(globalThis.location?.search).get('scale')==='long';

export function extendDistrict(def,core) {
  const {id}=core,[w,h,minutes,active,names]=regions[id];
  const W=core.w,H=core.h, mine=id==='tunnels', forest=id==='blackpine';
  const rng=makeRng(w*113+h), spots=names.split('|');
  const grid=Array.from({length:h},(_,y)=>new Uint8Array(w).fill(46));
  const set=(x,y,c)=>{grid[y][x]=c.charCodeAt(0);};
  const rect=(x,y,a,b,c)=>{for(let i=y;i<y+b;i++)grid[i].fill(c.charCodeAt(0),x,x+a);};
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)set(x,y,def.floors[0][y][x]);
  const zones=[...def.zones], extracts=[...core.extracts],spawns=[...core.spawns],fittings=[...core.fittings];
  const runs=[...(core.contour?.runs||[])];
  const rim=mine?'R':'f';
  rect(W,0,w-W,1,rim);rect(0,H,1,h-H,rim);rect(w-1,0,1,h,rim);rect(0,h-1,w,1,rim);

  // Cut staggered passages through only the last fence or rock lip of the
  // district. Seek a clear interior landing on each row, never a building.
  for(const east of [true,false]){
    const length=east?W:H, breadth=east?H:W;
    const xy=(i,j)=>east?[i,j]:[j,i];
    let last=-12;
    for(let j=4;j<breadth-4;j++){
      if(j-last<19)continue;
      const openings=[];
      for(let side=0;side<4;side++){
        let i=length-1;
        for(;i>1;i--){
          const [x,y]=xy(i,j+side),m=core.grid.cells[y*W+x];
          if(m===MAT.OPEN){openings.push(i);break;}
          if(![MAT.VOID,MAT.FENCE,MAT.ROCK].includes(m))break;
        }
      }
      if(openings.length!==4||Math.min(...openings)<length*.52)continue;
      openings.forEach((k,s)=>{for(let i=k+1;i<length;i++)set(...xy(i,j+s),'.');});
      last=j;
    }
  }

  const nearCore=(x,y)=>x<W+8&&y<H+8;
  const addZone=(name,x,y,a,b,surface)=>{
    zones.push({id:'outer-'+zones.length,name,x0:x,y0:y,x1:x+a-1,y1:y+b-1,surface,openAir:!mine,z:0});
  };
  const {fields,roads,rail}=corridors[id], mask=roadMask(id,w,h);
  const field=(x,y,pad=0)=>fields.some(([a,b,c,d])=>((x-a)/(c+pad))**2+((y-b)/(d+pad))**2<1);
  const blocked=(x,y)=>x<3||y<3||x>=w-3||y>=h-3||nearCore(x,y)||mask[y*w+x];
  const towns=[],surface=mine?'rock':'road';
  // Sparse rest stops off the road, with enough space for a clear approach.
  const budget=mine?3:forest?7:10;
  for(let attempt=0;attempt<500&&towns.length<budget;attempt++){
    const path=rng.pick(roads),k=rng.int(1,path.length-1),[u,v]=path[k-1],[a,b]=path[k];
    const t=rng.next(),offset=(rng.chance(.5)?1:-1)*rng.range(30,47)/Math.hypot(a-u,b-v);
    const x=Math.round(u+t*(a-u)-(b-v)*offset),y=Math.round(v+t*(b-v)+(a-u)*offset);
    if(nearCore(x-19,y-18)||x<26||y<21||x>w-26||y>h-21||field(x,y,24))continue;
    if(towns.some(t=>Math.hypot(t.x-x,t.y-y)<Math.max(55,Math.min(w,h)*.24)))continue;
    let clear=true;
    for(let i=-18;i<=18;i+=3)for(let j=-15;j<=15;j+=3)if(mask[(y+j)*w+x+i])clear=false;
    if(!clear)continue;
    const n=towns.length,name=spots[n];
    towns.push({x,y,name});
    addZone(name,x-17,y-14,35,29,surface);
    const dense=!forest&&n%3===0;
    const walls=mine?'s#':forest?'ww':id==='resort'?'bw':'bsw#';
    // Each courtyard has a north/south passage. Bays vary in depth, side,
    // wall finish, access, equipment and supplies. No sealed rooms.
    for(const s of [-1,1]){
      const a=rng.int(6,11),b=rng.int(5,9),u=x+(s<0?-a-3:4),v=y+rng.int(-11,2);
      const mat=rng.pick([...walls]);
      if(dense || (s<0 && n%3===1)) {
        rect(u,v,a,1,mat);rect(u,v+b-1,a,1,mat);
        rect(u,v,1,b,mat);rect(u+a-1,v,1,b,mat);
        rect(u+2,v+b-1,2,1,'.');rect(s<0?u+a-1:u,v+2,1,2,'.');
        set(u+2,v,'g');
        addZone(null,u+1,v+1,a-2,b-2,forest?'wood':'metal');
      }
      set(u+1,v+1,rng.pick([...'CAMTFL']));
      if(a>=8)set(u+a-2,v+b-2,rng.pick([...'CTAL']));
      if(dense)rect(u,v+b+2,a-2,1,rng.pick(['o','f','o']));
    }
    spawns.push({id:'road-'+n,x:x+.5,y:y+.5,z:0,radius:1.42,mark:null});
  }
  const east=w-8,south=h-8;
  for (const [n,[x,y]] of [[east,18],[east,h*.38],[east,h*.74],[east,south],[w*.64,south],[w*.33,south],[16,south],[w*.63,8],[8,h*.65]].entries()) {
    const u=Math.floor(x),v=Math.floor(y);
    if(nearCore(u,v)||towns.some(t=>Math.abs(t.x-u)<21&&Math.abs(t.y-v)<18))continue;
    extracts.push({id:'outer-'+n,name:['East Spur','Motor Transfer','Old Footpath','Last Convoy','South Cut','Shuttle Stop','West Break','Night Patrol','Boundary Trail'][n],kind:n%3===2?'trail':'gate',
      approach:(u===east?'East':v===south?'South':v===8?'North':'West')+' perimeter',x:u+.5,y:v+.5,z:0,radius:2.25,
      require:n===1||n===5?{fee:3500}:n===3||n===7?{after:270}:null});
  }
  const reserved=[...towns,...extracts];
  const clear=(x,y)=>!blocked(x,y)&&!reserved.some(t=>Math.abs(x-t.x)<20&&Math.abs(y-t.y)<18);
  const hills=[];
  // Solid rock under each crest shares its exact footprint with sight, shots
  // and pathfinding. Reject whole ridges at roads, meadows and settlements.
  const relief=new Uint8Array(w*h);
  const target=Math.round(w*h/(mine?2100:id==='freight'?15600:7600));
  for(let trial=0;trial<target*10&&hills.length<target;trial++){
    const x=rng.int(6,w-7),y=rng.int(6,h-7);
    const a=rng.int(8,mine?20:32),b=rng.int(3,mine?9:7);
    const angle=mine?(rng.chance(.5)?Math.PI/2:0):.69*Math.sin(x/145+y/174)+rng.range(-.32,.32)+(id==='relay'?1.57:0);
    const cs=Math.cos(angle),sn=Math.sin(angle),height=mine?2:rng.range(2.6,5.1);
    const cells=[];
    let ok=true;
    scan:for(let j=-a-3;j<=a+3;j++)for(let i=-a-3;i<=a+3;i++){
      const u=Math.abs((i*cs+j*sn)/a),v=Math.abs((j*cs-i*sn)/b);
      const d=mine?Math.max(u,v):u*u+v*v;
      if(d>1)continue;
      const k=(y+j)*w+x+i;
      if(!clear(x+i,y+j)||field(x+i,y+j,3)||relief[k]){ok=false;break scan;}
      cells.push([x+i,y+j,Math.round(10*(1.3+(height-1.3)*(1-d)))]);
    }
    if(!ok)continue;
    hills.push({x,y,a,b,angle,height});
    for(const [u,v] of cells)for(let j=-2;j<=2;j++)relief.fill(1,(v+j)*w+u-2,(v+j)*w+u+3);
    for(const [u,v,z] of cells){set(u,v,'R');relief[v*w+u]=z;}
  }
  // Uneven stands follow folds of land, leaving wide breaks and isolated
  // trees. The clear halo keeps diagonal gaps from sealing a pocket.
  if(!mine){
    const count=Math.round(w*h/(forest?3400:id==='freight'?11500:6900));
    for(let i=0;i<count;i++){
      const a=rng.int(3,w-4),b=rng.int(3,h-4),r=rng.range(9,45);
      for(let j=0;j<r*(forest?.91:.65);j++){
        const theta=rng.next()*6.283,d=r*Math.sqrt(rng.next());
        const x=Math.round(a+d*Math.cos(theta)),y=Math.round(b+d*.68*Math.sin(theta));
        if(!clear(x,y)||field(x,y,2)||relief[y*w+x])continue;
        if([-1,0,1].some(k=>grid[y+k].subarray(x-1,x+2).some(c=>c!==46)))continue;
        set(x,y,'t');
      }
    }
  }
  const landscape={roads,rail,fields,hills,relief,mask,towns};
  const floors=[grid.map(row=>String.fromCharCode(...row)),...def.floors.slice(1).map(rows=>
    Array.from({length:h},(_,j)=>(rows[j]||'').padEnd(w,'~')))];
  return {...def,landscape,floors,zones,extracts,spawns,fittings,minutes,active,contour:{...def.contour,runs,area:w*h}};
}

export function finishDistrict(map,district){
  const {mask,relief,...land}=district.landscape, floor=map.floors[0];
  const road=SURFACES.indexOf(map.id==='tunnels'?'rock':'road');
  for(let i=0;i<mask.length;i++){
    if(mask[i]===2 && (i%map.w>=map.core.w||Math.floor(i/map.w)>=map.core.h))floor.surface[i]=road;
    if(relief[i]===1)relief[i]=0;
  }
  map.land={...land,relief};
}
