import { makeRng } from '../../core/rng.js';

// Re-centre the old camps and their connected underground passages together.
// Exit positions are already in the final coordinate system (siteExits).
export function basin(def,site){
  const {size:[w,h],runs,name,center:[cx,cy]}=site;
  const dx=14,dy=26, H=def.floors[0].length,W=def.floors[0][0].length;
  for(const group of [def.spawns,def.posts,def.fittings,def.marks]){
    for(const p of group){p.x+=dx;p.y+=dy;}
  }
  for(const q of def.zones){q.x0+=dx;q.x1+=dx;q.y0+=dy;q.y1+=dy;}
  def.trails=def.trails.map(t=>t.map(([x,y])=>[x+dx,y+dy]));
  def.trails.push([[9,91],[17,91]],[[63,14],[63,21]],[[127,12],[129,16]],
    [[194,115],[184,116]],[[105,193],[105,189]],[[32,164],[32,158]]);
  // Vary the shore in broad coves. The ring is a forest road, so it can
  // cross the former fence line without running through a retained building.
  const rng=makeRng(7741);
  const a=Array.from({length:h},(_,y)=>Array.from({length:w},(_,x)=>{
    const u=x-101,v=y-100,r=Math.hypot(u,v),t=Math.atan2(v,u);
    const radius=97+1.8*Math.cos(t*5)+1.5*Math.sin(t*9)+.9*Math.cos(t*17);
    const inside=x>dx&&y>dy&&x<dx+W-1&&y<dy+H-1;
    const c=inside?def.floors[0][y-dy][x-dx]:'.';
    if(r<=radius)return c;
    if(!'.tR'.includes(c))throw Error('Bank crosses structure at '+[x,y]);
    return '!';
  }));
  const clear=new Set();
  function clearing(x,y,r){
    for(let j=Math.ceil(y-r);j<=y+r;j++)for(let i=Math.ceil(x-r);i<=x+r;i++){
      if(Math.hypot(i-x,j-y)>r)continue;
      clear.add(j*w+i);
      if('Rt!'.includes(a[j][i]))a[j][i]='.';
    }
  }
  for(const [r,...line] of runs)for(let i=1;i<line.length;i++){
    const [x,y]=line[i-1],[u,v]=line[i];
    for(let k=0;k<=36;k++)clearing(x+(u-x)*k/36,y+(v-y)*k/36,r);
  }
  for(const pt of [...def.extracts,...def.spawns])clearing(Math.floor(pt.x),Math.floor(pt.y),4);
  for(const p of def.marks)clearing(p.x+1,p.y+1,3);
  for(const [x,y,c] of site.caches){
    clearing(x,y,2);
    if(a[y][x]!=='.')throw Error('Occupied cache '+[x,y]);
    a[y][x]=c;
  }
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
    if(a[y][x]==='!' && [-1,0,1].some(d=>a[y+d].slice(x-1,x+2).includes('.')))a[y][x]='f';
  }
  // Small groves break up the newly accessible belt on either side of the road.
  for(let n=0;n<900;n++){
    const t=rng.range(0,Math.PI*2),r=rng.range(74,98);
    const x=Math.round(101+Math.cos(t)*r),y=Math.round(100+Math.sin(t)*r);
    if(clear.has(y*w+x)||[y-1,y,y+1].some(j=>a[j].slice(x-1,x+2).some(c=>c!=='.')))continue;
    a[y][x]=n%9?'t':'R';
  }
  def.floors=def.floors.map((rows,z)=>!z?a.map(row=>row.join('')):
    Array.from({length:h},(_,y)=>('~'.repeat(dx)+(rows[y-dy]||'')).padEnd(w,'~')));
  def.zones.push({id:'blackpine-spur',name,x0:cx-4,x1:cx+4,y0:cy-3,y1:cy+3,z:0,surface:'snow',openAir:true});
  def.contour={runs,W,H,area:a.reduce((n,row)=>n+row.filter(c=>c!=='!').length,0)};
  return def;
}
