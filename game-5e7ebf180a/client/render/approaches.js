// Baked at load time. Follow walkable ground from a real doorway to the
// nearest drive. The chart reuses these paths at its own resolution.
import { MAT } from '../../shared/sim/materials.js';
import { makeRng } from '../../shared/core/rng.js';
import { fleet } from './districtArt.js';

const paths=new WeakMap();
export function entries(map){
 if(paths.has(map))return paths.get(map);
 const {w,h,land,grid:{cells}}=map;
 const parent=new Int32Array(w*h).fill(-1),queue=new Int32Array(w*h);
 let tail=0;
 for(const {x,y,rx,ry} of land.blocks)
   for(let j=y-ry;j<=y+ry;j++)parent.fill(-2,j*w+x-rx,j*w+x+rx+1);
 for(const {points,kind} of land.lines){
   if(!['road','trail','drive'].includes(kind))continue;
   for(let j=1;j<points.length;j++){
     const [x,y]=points[j-1],[a,b]=points[j],n=Math.ceil(Math.hypot(a-x,b-y))||1;
     for(let k=0;k<=n;k++){
       const i=Math.round(x+(a-x)*k/n)+w*Math.round(y+(b-y)*k/n);
       if(cells[i]||parent[i]!==-1)continue;
       parent[i]=i;queue[tail++]=i;
     }
   }
 }
 for(let k=0;k<tail;k++){
   const i=queue[k];
   for(const d of [-w,1,w,-1,-w-1,1-w,w+1,w-1]){
     const j=i+d;
     if(parent[j]!==-1||cells[j]!==MAT.OPEN)continue;
     if(Math.abs(d)>1&&Math.abs(d)!==w){
       const side=d>0?w:-w;
       if(cells[i+side]||cells[j-side])continue;
     }
     parent[j]=i;queue[tail++]=j;
   }
 }
 const links=[];
 for(const {x,y,rx,ry,wall} of land.blocks){
   let best;
   for(const [u,v] of [[0,ry+1],[-rx-1,0],[rx+1,0],[0,-ry-1]]){
     let i=(y+v)*w+x+u;
     if(parent[i]<0)continue;
     const points=[[x+u-Math.sign(u),y+v-Math.sign(v)]];
     while(true){
       points.push([i%w,Math.floor(i/w)]);
       if(parent[i]===i)break;
       i=parent[i];
     }
     if(!best||points.length<best.points.length)best={points,wall};
   }
   if(best)links.push(best);
 }
 paths.set(map,links);
 return links;
}

export function approaches(g,map,P,chart=false){
 const {land,id}=map;
 const winter=id==='resort'||id==='relay';
 g.save();g.scale(P,P);g.translate(.5,.5);
 g.lineJoin='round';g.lineCap='round';
 const stroke=(color,w,dash=[])=>{
   g.setLineDash(dash);g.lineWidth=w;g.strokeStyle=color;g.stroke();
 };
 // Use the original routes for the survey too. On the ground the
 // original routeWear painter supplies these same alignments.
 if(chart)for(const [radius,...line] of land.localRuns){
   g.beginPath();
   for(const p of line)g.lineTo(...p);
   stroke(winter?'#8799a5aa':id==='blackpine'?'#a99064b0':'#545659a8',Math.min(7,radius*1.53));
   stroke('#e4c894a6',.2,[1.1,2.4]);
 }
 if(id==='tunnels'){g.restore();return}
 for(const {points,wall} of entries(map)){
   const yard=wall==='s';
   g.beginPath();g.moveTo(...points[0]);
   for(let i=1;i<points.length-1;i++){
     const [x,y]=points[i],[a,b]=points[i+1];
     g.quadraticCurveTo(x,y,(x+a)/2,(y+b)/2);
   }
   g.lineTo(...points.at(-1));
   stroke(winter?'#61748548':'#402b1c53',yard?3.5:2.1);
   stroke(winter?'#c2cfd8be':yard?'#998a73b9':'#bc9d6fc4',yard?2.89:1.56);
   if(yard){stroke('#3028254b',1.94);stroke('#ae9f838f',1.19)}
   else if(!chart)stroke('#36252035',.46,[.58,.83]);
 }
 g.restore();
}

export function yards(g,map,P){
 const {id,land}=map,ice=id==='resort'||id==='relay';
 const random=makeRng(map.w*37+map.h).next;
 const box=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const frame=(c,t,x,y,w,h)=>{g.lineWidth=t;g.strokeStyle=c;g.strokeRect(x,y,w,h)};
 g.save();g.scale(P,P);g.translate(.5,.5);
 for(const {x,y,rx,ry,wall} of land.blocks){
   const steel=wall==='s',wood=wall==='w';
   g.save();g.translate(x,y);
   const w=rx*2+1,h=ry*2+1;
   frame('#171c20a1',.52,-w/2,-h/2,w,h);
   frame(ice?'#65768972':wood?'#62482569':'#44403877',.64,-w/2-.58,-h/2-.58,w+1.16,h+1.16);
   for(let side=0;side<4;side++){
     const Y=(side%2?rx:ry)+.5;
     box(wood?'#765334bf':'#44484bbe',-1.83,Y,3.66,1.52);
     for(let j=0;j<4;j++)box(wood?'#bf9069ab':'#b6ae9180',-1.75,Y+.1+.36*j,3.5,.16);
     if(steel)for(const u of [-1.79,1.6]){
       box('#f5c34bc7',u,Y,.19,2.39);
       box('#f5c34b9b',u+(u<0?-.5:0),Y+2.2,.69,.19);
     }
     g.rotate(Math.PI/2);
   }
   g.restore();
 }
 for(const {x,y,rx,ry,type} of land.props){
   const a=Math.max(rx,ry)+.5,b=Math.min(rx,ry)+.5;
   const wheels=fleet.includes(type),logs=type==='timber',tent=type==='tent';
   g.save();g.translate(x,y);if(ry>rx)g.rotate(Math.PI/2);
   if(!logs&&type!=='stone'){
     const size=a+.82;
     g.save();g.scale(1,(b+.94)/size);
     const oil=g.createRadialGradient(0,0,0,0,0,size*1.37);
     oil.addColorStop(0,'#101419bf');oil.addColorStop(.6,'#30291f67');oil.addColorStop(1,'#30291f00');
     g.fillStyle=oil;g.fillRect(-size*1.4,-size*1.4,2.8*size,2.8*size);
     g.restore();
   }
   if(wheels){
     for(const s of [-1,1]){
       const tread=type==='snowcat'?.51:.26;
       for(let j=0;j<21;j++){
         const t=j/21;
         g.globalAlpha=.65*(1-t);
         box(ice?'#627487':'#382c21',-1-j*.29,s*1.04-t*t*.63,.22,tread);
       }
       g.globalAlpha=1;
     }
   }else if(logs||type==='stone'){
     for(let i=0;i<41;i++){
       const u=(random()-.5)*(a*2+1.9),v=(random()-.5)*(b*2+1.72);
       box(i%2?'#3e342781':logs?'#d9aa69bf':'#a58a6fac',u,v,.19+random()*.32,.15);
     }
   }else if(tent){
     box('#54432eb0',-a-.87,-.71,2*a+1.74,1.42);
     for(let i=0;i<5;i++)box('#b5955f9c',a+i*.2,-.71,.11,1.42);
   }else if(type!=='barrier'){
     box('#353536ae',-a-.38,-b-.38,2*a+.76,2*b+.76);
     frame('#d6c6959f',.19,-a-.38,-b-.38,2*a+.76,2*b+.76);
     for(const u of [-a,a])for(const v of [-b,b]){
       box('#e9a738de',u-.48,v-.48,.96,.96);
       box('#282725b5',u-.24,v-.24,.48,.48);
     }
   }
   g.restore();
 }
 g.restore();
}
