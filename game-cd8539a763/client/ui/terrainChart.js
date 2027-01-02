// The raid already painted the rails, tracks, district markings and trails.
// Use that canvas as the decal layer over the actual floor masks. No second
// WebGL render, scene capture, actors or loot state are needed.
import { DECK } from '../../shared/sim/deck.js';
import { MAT } from '../../shared/sim/materials.js';
import { makeRng } from '../../shared/core/rng.js';

const land = {
  garrison:['#918565','#655843'],
  checkpoint: ['#667151','#475747'], freight: ['#817665','#585853'],
  mill: ['#78845a','#4a6550'], blackpine: ['#728854','#395845'],
  resort: ['#c7d5d9','#849dac'], relay: ['#b8c7cc','#7a919c'],
  tunnels: ['#595752','#353e45']
};
const walls = {
  [MAT.BRICK]:'#db9c79',[MAT.CONCRETE]:'#d3cdba',[MAT.SHEET]:'#acbdc1',
  [MAT.PLYWOOD]:'#d4ad73',[MAT.GLASS]:'#7acede',[MAT.SNOWBANK]:'#dae6eb',
  [MAT.ROCK]:'#68757b',[MAT.LOW]:'#987856',[MAT.TALL]:'#737d82'
};

export function extent(f) {
  if (!f.basement && !f.deck.includes(DECK.NONE)) return {x:0,y:0,w:f.w,h:f.h};
  let l=f.w,t=f.h,r=-1,b=-1;
  for(let i=0;i<f.deck.length;i++) if(f.deck[i]!==DECK.NONE){
    const x=i%f.w,y=Math.floor(i/f.w);
    l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
  }
  if(r<0)return {x:0,y:0,w:f.w,h:f.h};
  return {x:l,y:t,w:r-l+1,h:b-t+1};
}

// A bounded raster owned by each visited floor. Invalidate on raid change, even on
// the same map, since the set of active extraction markings can change.
const cache=new WeakMap();
export function terrainChart(map,z,decal) {
  const f=map.floors[z];
  if(decal && cache.has(decal))return cache.get(decal);
  const {x:l,y:t,w,h}=extent(f), P=Math.min(12,Math.floor(2480/Math.max(w,h)),Math.floor(Math.sqrt(3100000/(w*h))));
  const canvas=document.createElement('canvas');
  canvas.width=w*P; canvas.height=h*P;
  // The planner reads back a one-shot chart. Keep the raid decal path
  // eligible for GPU copies when its source is already on the GPU.
  const g=canvas.getContext('2d',{willReadFrequently:!decal}), cells=f.walls.cells;
  const rng=makeRng(763*map.w+map.h*7+z),random=rng.next;
  const cold=map.id==='relay'||map.id==='resort';
  const colors=land[map.id]||land.checkpoint;
  const fill=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
  const dot=(c,x,y,r)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill();};
  g.scale(P,P);g.translate(-l,-t);
  // Run-length masks retain islands, door gaps, cliff edges and the river.
  const deck=new Path2D(), surfaces=['','#51575a','#816b50','#6c8080','#586975','#4c5152'];
  for(let y=t;y<t+h;y++)for(let x=l;x<l+w;){
    if(f.deck[y*f.w+x]===DECK.NONE){x++;continue;}
    const start=x;
    while(x<l+w&&f.deck[y*f.w+x]!==DECK.NONE)x++;
    deck.rect(start,y,x-start,1);
  }
  g.save();
  const tone=g.createLinearGradient(l,t,l+w,t+h);
  colors.forEach((c,i)=>tone.addColorStop(i,c));fill(tone,l,t,w,h);
  for(let j=0;j<Math.min(7500,w*h/33);j++){
    const x=l+random()*w,y=t+random()*h,r=2+random()*10;
    const shade=g.createRadialGradient(x,y,0,x,y,r);
    shade.addColorStop(0,j%2?'#101a2066':'#eae59234');shade.addColorStop(1,'#17252d00');
    fill(shade,x-r,y-r,2*r,2*r);
  }
  for(let y=t;y<t+h;y++)for(let x=l;x<l+w;){
    const s=f.surface[y*f.w+x],start=x++;
    while(x<l+w && s===f.surface[y*f.w+x])x++;
    if(s)fill(surfaces[s],start,y,x-start,1);
  }
  for(let i=0;i<Math.min(38000,w*h*.7);i++)fill(i%2?'#08151725':'#fcf2d323',l+random()*w,t+random()*h,.08+random()*.5,.16);
  if(!z && map.land){
    for(const line of [...map.land.roads,map.land.rail].filter(Boolean)){
      g.beginPath();for(const [x,y] of line)g.lineTo(x,y);
      g.lineWidth=1.2;g.strokeStyle=line===map.land.rail?'#201c18':'#e2c987';
      g.setLineDash(line===map.land.rail?[2,1]:[5,6]);g.stroke();
    }
    g.setLineDash([]);
  }
  if(decal){g.drawImage(decal,0,0,f.w,f.h);decal.drawLines?.(g);}
  // Draw each static obstruction in the exact cells it occupies. Keep the
  // cutaway rooms light enough to see their doors even during a night raid.
  const forest=[];
  for(let i=0;i<cells.length;i++){
    const m=cells[i];if(!m||f.deck[i]===DECK.NONE)continue;
    const x=i%f.w,y=Math.floor(i/f.w);
    if(m===MAT.TREE){forest.push([x+.5,y+.5,1.25+random()*.95]);continue;}
    const d=m===MAT.LOW?.22:m===MAT.FENCE?.17:.53;
    const parts=f.walls.parts?.[i];
    if(parts) for(const p of parts)fill('#0a131b70',p.x0+d*.4,p.y0+d*.45,p.x1-p.x0,p.y1-p.y0);
    else fill('#0a131b70',x+d*.7,y+d,1,1);
  }
  for(let i=0;i<cells.length;i++){
    const m=cells[i];if(!m||m===MAT.TREE||f.deck[i]===DECK.NONE)continue;
    const x=i%f.w,y=Math.floor(i/f.w);
    const parts=f.walls.parts?.[i];
    if(parts){
      for(const p of parts){
        const width=p.x1-p.x0,height=p.y1-p.y0;
        fill('#19252a',p.x0,p.y0,width,height);
        fill(walls[m]||'#697172',p.x0+.025,p.y0+.025,width-.05,height-.05);
      }
      continue;
    }
    if(m===MAT.FENCE){
      const vertical=cells[i-f.w]===m||cells[i+f.w]===m;
      fill('#272f32',x+(vertical?.29:0),y+(vertical?0:.29),vertical?.42:1,vertical?1:.42);
      fill('#d6caa8',x+.33,y+.33,.34,.34);continue;
    }
    const box=m===MAT.LOW||m===MAT.TALL, rock=m===MAT.ROCK;
    fill(rock?'#29353d':'#19252a',x,y,1,1);
    const left=!box&&cells[i-1]===m?0:.1,top=!box&&cells[i-f.w]===m?0:.11;
    fill(walls[m]||'#697172',x+left,y+top,1-left-(cells[i+1]===m&&!box?0:.09),1-top-(cells[i+f.w]===m&&!box?0:.14));
    if(top)fill('#fff2c884',x+.1,y+.11,.8,.14);
    if(rock)fill('#15273553',x+random()*.4,y+random()*.4,.6,.58);
  }
  for(const q of map.fittings||[])if((q.z||0)===z){
    const {x,y,w,h,kind}=q;
    if(q.openSpan)continue; // Keep the crane aisle visible.
    const wagon=kind==='wagon';
    fill('#18252a',x,y,w,h);
    fill(wagon?(x%3?'#b0613e':'#76898a'):kind==='machine'?'#799092':kind==='ward'?'#9bb2ab':'#a38a65',x+.12,y+.12,w-.24,h-.24);
    fill('#f7e9bf77',x+.15,y+.13,w-.3,.18);
    for(let j=.55;j<w-.2;j+=wagon?.65:1)fill('#1a2a324d',x+j,y+.28,.12,h-.52);
  }
  for(const [x,y,r] of forest)dot('#091c23a3',x+.67*r,y+.77*r,r*.94);
  for(const [x,y,r] of forest){
    dot('#112d29',x,y,r);
    for(let n=0;n<7;n++){
      const a=n*.898+random()*.19;
      dot(n>2&&n<6?'#3e6247':'#244535',x+Math.cos(a)*r*.52,y+Math.sin(a)*r*.52,r*.49);
    }
    dot(cold?'#a3beba':'#597955',x-r*.15,y-r*.23,r*.52);
    dot(cold?'#dae4df':'#859859',x-r*.25,y-r*.42,r*.21);
    dot('#172d27',x,y,.26);
  }
  for(const m of map.marks)if((m.z||0)===z){
    if(m.openSpan)continue;
    fill('#2d271e',m.x,m.y,m.w,m.h);
    fill('#cb8d45',m.x+.13,m.y+.13,m.w-.26,m.h-.26);
    fill('#ffe0a6',m.x+.2,m.y+.15,m.w-.4,.25);
    dot('#694931',m.x+m.w/2,m.y+m.h/2,Math.min(m.w,m.h)*.28);
  }
  if(!z)for(const {x,y,r} of map.land?.brush||[]){
    dot('#284c39',x,y,1.03);dot('#668650',x-.22,y-.17,.71);
    dot('#4a7146',x+.51,y+.03,.45+r*.16);
  }
  if(!z)for(const {x,y,w,h,material,kind,start} of map.land?.cover||[]){
    const vehicle=['tow','van','tram','medic','shuttle','cat','skidder','trailer'].includes(kind);
    const c=kind==='medic'?'#ece9d7':vehicle?'#ad6842':walls[({R:MAT.ROCK,b:MAT.BRICK,s:MAT.SHEET,w:MAT.PLYWOOD})[material]]||'#b3aea1';
    fill('#1d282b',x,y,w,h);
    fill(c,x+.09,y+.09,w-.18,h-.18);
    if(vehicle)fill('#28414b',x+.17,y+.38,w-.34,.49);
    if(kind==='medic'){
      fill('#c23824',x+.4,y+h/2-.14,w-.8,.28);
      fill('#c23824',x+w/2-.14,y+h/2-.6,.28,1.2);
    }
    if(start>=0)fill('#f5ca74',x+.08,y+.09,.17,h-.18);
  }
  // Mask once, after painting. Clipping every tree, tie and fleck against
  // the whole district is expensive on software and phone GPUs.
  g.globalCompositeOperation='destination-in';
  g.fillStyle='#fff';
  g.fill(deck);
  g.restore();
  const stairs=chartStairs(f);
  const chart={canvas,x:l,y:t,w,h,stairs};
  if(decal)cache.set(decal,chart);
  return chart;
}

export function chartStairs(f){
  const stairs=[];
  f.deck.forEach((v,i)=>{
    if(v===DECK.STAIR_UP||v===DECK.STAIR_DOWN)stairs.push({x:i%f.w+.5,y:Math.floor(i/f.w)+.5,up:v===DECK.STAIR_UP});
  });
  return stairs;
}
