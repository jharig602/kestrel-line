import {approach,backdrop,yard,outskirts,exteriorPlant} from './outlands.js';
import {valleyHeight,leaveClear,stream} from './valley.js';
import { bandAt } from '../../shared/world/border.js';
// One sheet follows the actual deck, including bays cut into the rectangular
// grid. Each corner has one height, normal and shore sample on both sides
// of the old map rectangle. Nothing here participates in the simulation.
import { Builder } from './surface.js';
import { roll } from './wild.js';
import { verge } from './horizon.js';
import { MAT } from '../../shared/sim/materials.js';
import { DECK } from '../../shared/sim/deck.js';

export const apron=40;
// Kestrelhorn has a dry alpine rim. Its outer ring of empty cells is the
// raid boundary, not a channel. Keep its hills on the seasonal ground shader.
export const hasRiver=id=>['checkpoint','mill','quarry','blackpine','freight','tunnels'].includes(id);

/** The rim is one broken ridge, not a row of blocks: its height belongs to corners, not tiles. */
export function ridge(map, x, y, hash) {
  const south = y >= map.h - 2;
  if(map.land && !south && (map.id==='resort'||map.id==='relay')){
    const e=map.land.relief[Math.max(0,Math.min(map.h-1,y))*map.w+Math.max(0,Math.min(map.w-1,x))];
    const slope=map.id==='relay'?(map.h-y)*.67:0;
    return 2.2+Math.min(6,Math.max(0,e-slope)*.009)+roll(x/3,y/3)*.42;
  }
  return (south ? 0.85 : 2.35) + roll(x * 0.9, y * 1.1) * (south ? 0.22 : 0.5) + hash(x, y) * (south ? 0.25 : 0.75);
}

export function country(map,wild,hash,land){
  const {w,h,id}=map,deck=map.floors[0].deck;
  const mine=map.light==='dark',river=hasRiver(id,map.land), alpine=id==='resort'||id==='relay';
  const R=apron,W=w+2*R+1,H=h+2*R+1;
  const index=(x,y)=>(y+R)*W+x+R;
  const inside=(x,y)=>x>=0&&x<w&&y>=0&&y<h&&!map.land?.overWater?.[y*w+x]&&(!map.contour||deck[y*w+x]!==DECK.NONE);
  const dist=new Float32Array(W*H).fill(1e4);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(inside(x,y)){
    const i=index(x,y);
    dist[i]=dist[i+1]=dist[i+W]=dist[i+W+1]=0;
  }
  // Two passes give an approximate distance in metres to the nearest
  // playable corner. A peninsula thus gets its own shore on both sides.
  for(const s of [1,-1]){
    for(let y=s>0?1:H-2;y>=1&&y<H-1;y+=s)for(let x=s>0?1:W-2;x>=1&&x<W-1;x+=s){
      const i=y*W+x;
      dist[i]=Math.min(dist[i],dist[i-s]+1,dist[i-s*W]+1,Math.min(dist[i-s*W-1],dist[i-s*W+1])+1.414);
    }
  }
  const heights=new Float32Array(W*H), wet=new Float32Array(W*H);
  for(let y=-R;y<=h+R;y++)for(let x=-R;x<=w+R;x++){
    const i=index(x,y), d=dist[i];
    if(!d && map.land && x>0 && y>0 && x<w-1 && y<h-1 && inside(x,y)&&inside(x-1,y)&&inside(x,y-1)&&inside(x-1,y-1))continue;
    const hill=roll(.24*x,.31*y),ridge=roll(.83*x,.76*y);
    // Taper the slope facing the camera. Keep road, tracks and cables clear.
    const lane=verge(map,x,y)&&y<0, cable=alpine&&y<=0&&y>=-7;
    // Long raids have inland boundaries. Continue water outside the map
    // only at real river mouths. A dry margin surrounds the inland lake.
    const bendX=id==='blackpine'&&y>h?Math.round(8*Math.sin((y-h)*.064)):0;
    const bendY=id==='blackpine'&&x<0?Math.round(4*Math.sin(x*.11)):0;
    const boundary=x<=0||x>=w||y<=0||y>=h;
    const channel=id==='checkpoint'&&boundary?Math.abs(x-stream(y))<=4.8:river&&(!map.land||(x>0&&y>0&&x<w&&y<h)||
      deck[Math.max(1,Math.min(h-2,y+bendY))*w+Math.max(1,Math.min(w-2,x+bendX))]===DECK.NONE);
    const coast=channel?-2:d;
    const rise=Math.max(0,coast);
    const grade=(.18+(alpine?.15:0)+hill*.1+ridge*.087);
    const lift=Math.min(y>=h?1.3:4.6,rise*grade);
    heights[i]=mine&&!channel?1.99+Math.min(1,d*.38)*(.23+hill*.42+ridge*.37)
      :lane?-.12:channel?(id==='quarry'&&x>54&&x<150&&y>44&&y<116?-12.6:-.26)+lift:Math.min(cable?.89:5,lift)*Math.min(1,d*.36);
    // A continuous scalar for the shader to break up into shingle,
    // shallows and deep water. Do not flood the northern railway.
    if(id==='checkpoint'&&x>0&&y>0&&x<w&&y<h&&(x<=1||x>=w-1||y<=1||y>=h-1)&&Math.abs(x-stream(y))>6){heights[i]=-.06;wet[i]=0;continue}
    if(id==='checkpoint'&&boundary&&!channel)heights[i]=valleyHeight(x,y)-.07;
    wet[i]=channel&&!lane?Math.min(d+0.35,1-coast):0;
  }
  if(alpine){
    // Join snow to the backs of cliffs. Pin the lip to the exact cap
    // vertices and feather its elevation into the hill over six metres.
    const lip=new Float32Array(W*H);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      if(map.grid.cells[y*w+x]!==MAT.ROCK)continue;
      for(let a=x;a<=x+1;a++)for(let b=y;b<=y+1;b++){
        if(inside(a-1,b-1)&&inside(a,b-1)&&inside(a,b)&&inside(a-1,b))continue;
        const i=index(a,b);
        if(lip[i])continue;
        lip[i]=ridge(map,a,b,hash);
        for(let dy=-6;dy<=6;dy++)for(let dx=-6;dx<=6;dx++){
          const j=i+dy*W+dx;
          if(dist[j]===0||dist[j]>6)continue;
          const t=Math.max(0,1-Math.sqrt(dx*dx+dy*dy)/6);
          const rise=lip[i]*t*(2-t)+.17*roll(a+dx,b+dy);
          heights[j]=Math.max(heights[j],rise);
        }
      }
    }
    for(let i=0;i<lip.length;i++)if(lip[i])heights[i]=lip[i];
  }
  // Continue solid ground under the signed approaches. Feather into the
  // original shore beyond the lethal area instead of clipping into a hill.
  if(map.grid.border)for(let y=-R;y<h+R;y++)for(let x=-R;x<w+R;x++){
    const code=bandAt(map.grid,x,y);
    if(!code)continue;
    const i=index(x,y),t=Math.max(0,((code>>2)-8)/5);
    heights[i]=heights[i]*t-.035*(1-t);
    wet[i]*=t;
  }
  if(id==='freight')for(let y=-R;y<=h+R;y++)for(let x=-R;x<=w+R;x++){
    const i=index(x,y);
    if(y<=11||y<=54&&x>=83&&x<=159){heights[i]=-.26;wet[i]=2.83}
    else if(y<70||y<104&&(x<=1||x>=w-1)||x>183&&x<245&&y>150){heights[i]=-.07;wet[i]=0}
  }
  const lanes=new Float32Array(W*H).fill(20);
  for(let y=-R;y<=h+R;y++)for(let x=-R;x<=w+R;x++){
    if(x>1&&x<w-1&&y>1&&y<h-1)continue;
    const i=index(x,y),lane=lanes[i]=approach(map,x,y);
    // The inner corner of a dry boundary was assigned shallow water
    // because it still lies one metre inside the rectangular array.
    if(map.land&&river&&x>=1&&y>=1&&x<=w-1&&y<=h-1&&wet[i]>0){
      const u=x===1?0:x===w-1?w:x,v=y===1?0:y===h-1?h:y;
      if(!wet[index(u,v)]){wet[i]=0;heights[i]=-.035}
    }
    heights[i]=backdrop(map,x,y,heights[i],wet[i],lane);
    // Match dry deck corners exactly so the vertical skirt cannot catch
    // the light through a narrow gap, especially at the southern edge.
    if(map.land&&!mine&&!dist[i]&&!wet[i])heights[i]=0;
  }
  // Carry the traversable grade through the last corner of each signed
  // cell, then roll up to the adjacent hills instead of a square trench.
  for(const {x,y,dx,dy,from,to} of map.grid.border?.sites||[]){
    for(let d=1;d<=15;d++)for(let a=from-4;a<=to+5;a++){
      const i=index(dx?x+dx*d+(dx<0?1:0):a,dy?y+dy*d+(dy<0?1:0):a);
      if(wet[i])continue;
      const t=Math.min(1,Math.max(0,(d-9)/6,(from-a)/4,(a-to-1)/4));
      heights[i]=-.035+(heights[i]+.035)*t*t*(3-2*t);
    }
  }
  // Use the terrain's triangle split for every footing.
  if(land)outskirts(map,land,hash,(x,y)=>{
    const X=Math.floor(x),Y=Math.floor(y),u=x-X,v=y-Y,i=index(X,Y);
    const at=f=>u+v<=1?f[i]*(1-u-v)+f[i+1]*u+f[i+W]*v:
      f[i+W+1]*(u+v-1)+f[i+1]*(1-v)+f[i+W]*(1-u);
    return {h:at(heights),wet:at(wet)};
  });
  const sheet=new Builder(),lookup=new Int32Array(W*H).fill(-1);
  // Signed lateral metres and surveyed width interpolate across the
  // centre of a bend. Keep both water coordinates free for the shore.
  const profile={};
  if(!mine)sheet.approach=[];
  const far=(a,b)=>id==='checkpoint'?a:a===-R+1?a-96:a===b+R-1?a+96:a;
  function vertex(x,y){
    const i=index(x,y);
    if(lookup[i]!==-1)return lookup[i];
    const dx=heights[i-1]-heights[i+1], dz=heights[i-W]-heights[i+W];
    const len=Math.hypot(dx,2,dz);
    const n=sheet.p.length/3;
    // Stretch only the last ring for ultrawide windows. UVs for the
    // material come from world position, independent of mesh density.
    sheet.p.push(far(x,w),heights[i],far(y,h));
    sheet.n.push(dx/len,2/len,dz/len);
    // Negative dry samples encode distance across the road shoulder.
    const lane=lanes[i],hard=yard(map,x,y);
    sheet.uv.push(wet[i],wet[i]>0?Math.min(12,dist[i]):hard?-1.3:
      lane<2?Math.max(-1,Math.min(0,(lane-.68)*.68)):Math.min(12,dist[i]));
    if(sheet.approach){
      const edge=approach(map,x,y,profile);
      if(edge<3&&!hard&&!wet[i])sheet.approach.push(profile.offset,profile.width);
      else sheet.approach.push(0,0);
    }
    const shade=.94+.095*roll(x*.37,y*.42);
    sheet.c.push(shade,shade,shade);
    return lookup[i]=n;
  }
  for(let y=1-R;y<h+R-1;y++)for(let x=1-R;x<w+R-1;x++){
    if(inside(x,y)||id==='freight'&&x>=184&&x<220&&y>=9&&y<68)continue;
    const a=vertex(x,y+1),b=vertex(x+1,y+1),c=vertex(x+1,y),e=vertex(x,y);
    sheet.i.push(a,b,c,a,c,e);
    const i=index(x,y),d=dist[i];
    if(approach(map,x+.5,y+.5)<.9||yard(map,x+.5,y+.5))continue;
    const exterior=x<0||x>=w||y<0||y>=h;
    if(exterior&&d<=36&&!(id==='checkpoint'&&leaveClear(x,y))&&!(alpine&&y<0&&y>=-7)){
      const u=.08+.84*hash(x,y),v=.08+.84*hash(y+11,x);
      const at=f=>u+v<=1?f[i]*(1-u-v)+f[i+1]*u+f[i+W]*v:
        f[i+W+1]*(u+v-1)+f[i+1]*(1-v)+f[i+W]*(1-u);
      exteriorPlant(map,wild,hash,x+u,y+v,at(heights),at(wet),d,approach(map,x+u,y+v));
      continue;
    }
    if(id==='freight'&&(y<103||y>150&&x>182&&x<246)||mine||d>35||(id==='checkpoint'&&leaveClear(x,y))||verge(map,x,y)||(alpine&&y<0&&y>=-7))continue;
    const k=hash(x+77,y+77),u=.14+.72*hash(x,y),v=.14+.72*hash(y+11,x);
    const X=x+u,Y=y+v;
    // Barycentric interpolation on the same diagonal as the two faces.
    const at=f=>f[i+W]*(1-u)+f[i+1]*u+(u+v-1)*(u+v>1?f[i+W+1]-f[i+1]:f[i+W]-f[i]);
    const water=at(wet),up=at(heights);
    if(water>.86)continue;
    const cluster=.5+.5*roll(X*.29,Y*.31);
    if(!bandAt(map.grid,X,Y)&&d>3.6&&water<.03&&k<.028+.104*cluster&&!(y>=h&&y<h+6)){
      wild.tree(X,Y,up-.15,true);
    }else if(k<.12+.15*cluster&&d>0){
      const rock=water>.03||id==='quarry'||(alpine&&k<.09);
      const kind=rock?'stone':['juniper','thicket','grass','stone'][Math.floor(hash(x+3,y+8)*4)];
      wild.add(kind,X,Y,up-.06,{size:(rock?1.23:.82)+hash(y+4,x)*.85});
    }
  }
  // The same samples keep boats off dry islands and out of the shallows.
  const afloat=(x,y)=>x>=0&&x<w&&y>=0&&y<h&&wet[index(x,y)]>1.15;
  const shorelineWater=(x,y)=>{
    const i=index(x,y);
    return Math.max(wet[i],wet[i+1],wet[i+W],wet[i+W+1])>.03;
  };
  return {sheet,afloat,shorelineWater};
}
