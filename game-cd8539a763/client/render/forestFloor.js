// Stamp the soil where the vegetation actually grows, before road paint,
// traffic, weather and mission markings. One temporary strip per district.
import {makeRng} from '../../shared/core/rng.js';
import {MAT} from '../../shared/sim/materials.js';
import {thawed} from '../../shared/world/day.js';

const tile=80,variants=8,tau=Math.PI*2;

function patch(g,kind,n){
  const r=makeRng(4173+n*113+kind*733).next;
  const winter=kind===1||kind===4,ash=kind===2,brush=kind>=3;
  // A shaded well under the canopy. The long side carries needles and
  // windblown litter out from under the branches into the light.
  const well=winter?'#3a54698a':ash?'#211b19b4':brush?'#26321e88':'#34251998';
  const fringe=winter?'#c2d9ed65':ash?'#59463e72':brush?'#78803861':'#86623762';
  function wash(x,y,radius,color){
    const fill=g.createRadialGradient(x,y,0,x,y,radius);
    fill.addColorStop(0,color);fill.addColorStop(1,color.slice(0,7)+'00');
    g.fillStyle=fill;g.fillRect(x-radius,y-radius,radius*2,radius*2);
  }
  wash(0,0,26,well);
  const angle=r()*tau;
  for(let i=0;i<5;i++){
    const a=angle+i*2.4,d=11+r()*9;
    const x=Math.cos(a)*d,y=Math.sin(a)*d;
    wash(x,y,12+r()*6,fringe);
    if(!brush){
      // Tapered root, dark soil at its lower edge, light on the crown.
      const bend=r()*5-2;
      g.save();g.rotate(a);
      g.fillStyle=winter?'#233a4e79':'#1c181696';
      g.beginPath();g.moveTo(0,-2);g.lineTo(d*.55,bend-1);
      g.lineTo(d+3,1);g.lineTo(d*.55,bend+2);g.lineTo(0,3);g.fill();
      g.strokeStyle=winter?'#d1e2f698':ash?'#746c5c6a':'#a38a5991';
      g.lineWidth=1.15;g.beginPath();g.moveTo(0,-1);g.lineTo(d*.55,bend-.5);g.lineTo(d,0);g.stroke();
      g.restore();
    }
    // Little fans of litter in pockets rather than a uniform grain.
    for(let k=0;k<(kind===0?17:9);k++){
      const u=x+(r()-.5)*17,v=y+(r()-.5)*16;
      const turn=a+(r()-.5)*2.8,reach=1.7+r()*3.6;
      const dx=Math.cos(turn)*reach,dy=Math.sin(turn)*reach;
      g.lineWidth=1+r();
      g.strokeStyle='#161b1873';g.beginPath();g.moveTo(u,v+1);g.lineTo(u+dx,v+dy+1);g.stroke();
      g.strokeStyle=ash?(k%3?'#322b25ac':'#a6a19682'):winter?(k%3?'#78695281':'#edf7fc99'):
        brush?(k%3?'#747e30ab':'#c7b865a1'):(k%3?'#93602a96':'#ddb576ac');
      g.beginPath();g.moveTo(u,v);g.lineTo(u+dx,v+dy);g.stroke();
    }
  }
  // Small shaded crescents of needle duff with a windward copper edge.
  // Baked once per dry conifer stamp, even in the densest stand.
  if(kind===0){
    for(let j=0;j<7;j++){
      const a=angle+(r()-.5)*3.9,d=12+r()*15;
      const x=d*Math.cos(a),y=d*Math.sin(a);
      wash(x,y,7+r()*5,j%2?'#7a4b24ad':'#53351688');
      for(let n=0;n<12;n++){
        const u=x+10*(r()-.5),v=y+10*(r()-.5),turn=a+.74*(r()-.5);
        g.lineWidth=1.22;g.strokeStyle=n%3?'#412915c4':'#d09a53dd';
        g.beginPath();g.moveTo(u,v);g.lineTo(u+6*Math.cos(turn),v+6*Math.sin(turn));g.stroke();
      }
    }
  }
  wash(0,0,10,'#151819c0');
}

export function forestFloor(g,map,P,at){
  if(!map.land||map.light==='dark')return;
  const {w,h,walls}=map.floors[0],cells=walls.cells;
  const winter=!thawed(map);
  const strip=document.createElement('canvas');
  strip.width=variants*tile;strip.height=tile*5;
  const ink=strip.getContext('2d'),ready=new Set();
  if(!ink)return;
  function stamp(x,y,bush){
    if(at(x,y)!=='snow')return;
    const u=x+.5,v=y+.5;
    const charred=map.id==='blackpine'&&Math.hypot((u-104)/1.45,v-25)<18+3*Math.sin(u*.42);
    const row=charred?2:(bush?3:0)+(winter?1:0);
    // Restrict the whole stamp to natural ground, including the corners.
    // The surface name 'snow' also denotes turf in thawed districts.
    const hash=Math.imul(x+43,73856093)^Math.imul(y+17,19349663);
    let radius=1.68+((hash>>>8)&255)*.0028;
    for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){
      const edge=Math.max(Math.abs(i),Math.abs(j))-.5;
      if(edge>=radius||edge<0)continue;
      const material=cells[(y+j)*w+x+i];
      if(at(x+i,y+j)!=='snow'||material!==MAT.OPEN&&material!==MAT.TREE)radius=edge;
    }
    if(radius<1)return;
    if(!ready.has(row)){
      for(let n=0;n<variants;n++){
        ink.setTransform(1,0,0,1,(n+.5)*tile,(row+.5)*tile);
        patch(ink,row,n);
      }
      ready.add(row);
    }
    const n=(hash>>>16)%variants;
    g.drawImage(strip,n*tile,row*tile,tile,tile,u-radius,v-radius,2*radius,2*radius);
  }
  g.save();g.scale(P,P);
  for(let i=0;i<w*h;i++)if(cells[i]===MAT.TREE)stamp(i%w,Math.floor(i/w),false);
  for(const q of map.land.brush||[])stamp(Math.floor(q.x),Math.floor(q.y),true);
  g.restore();
}

// Wind catches litter against the foot of a wall. Leave doors, interiors
// and open decks clear, and never place a search target in this paint.
export function wallLitter(g,map,P,at,wall) {
  if(map.light==='dark'||!thawed(map))return 0;
  const f=map.floors[0],r=makeRng(f.w*213+f.h*778).next;
  const walls=new Set([MAT.CONCRETE,MAT.BRICK,MAT.SHEET,MAT.PLYWOOD]);
  const edges=[[1,0],[0,1],[-1,0],[0,-1]],ink=['#5d4837ae','#b38951a4','#75663dbd','#362f2b88'];
  let count=0;
  g.save();g.scale(P,P);
  for(let y=1;y<f.h-1;y++)for(let x=1;x<f.w-1;x++){
    if(wall(x,y)!==MAT.OPEN || (at(x,y)!=='snow' && at(x,y)!=='road'))continue;
    for(const [dx,dy] of edges){
      if(!walls.has(wall(x+dx,y+dy)))continue;
      const edgeX=x+.5+dx*.5,edgeY=y+.5+dy*.5;
      g.save();g.translate(edgeX,edgeY);g.rotate(Math.atan2(dy,dx));
      g.fillStyle='#15161745';g.fillRect(-.12,-.5,.12,1);
      g.fillStyle='#241f1a24';g.fillRect(-.26,-.5,.26,1);
      if(r()<(dx>0?.43:dy>0?.21:.085)){
        const anchor=r()*.5-.25;
        for(let i=0,n=5+Math.floor(8*r());i<n;i++){
          const u=-.06-.44*r()**2,v=anchor+.4*(r()-.5);
          g.fillStyle=ink[Math.floor(r()*ink.length)];
          g.beginPath();g.ellipse(u,v,.044+.048*r(),.024+.016*r(),r()*Math.PI,0,tau);g.fill();
        }
        count++;
      }
      g.restore();
    }
  }
  g.restore();return count;
}
