import {approach} from './outlands.js';
import { hasRiver } from './country.js';
import { dangerRim } from './horizon.js';
// Everything here joins the existing terrain batches or the baked floor atlas.
// The collision rim is authored in the same tile grid used by the route chart.
import { THREE, matrixAt } from './surface.js';
import { DECK } from '../../shared/sim/deck.js';
import { MAT } from '../../shared/sim/materials.js';

// One rounded, fractured profile per batch. Offset every duplicate of a
// vertex alike so the joins remain watertight along the waterline.
const stone=new THREE.IcosahedronGeometry(1,1);
const p=stone.attributes.position;
for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  const radius=.94+.11*Math.sin(5*x+3*z)*Math.cos(4*y-z)+.06*Math.cos(7*z+x);
  p.setXYZ(i,x*radius+.13*y,Math.min(.78+.12*x,y*radius),z*radius-.12*x);
}
stone.computeVertexNormals();
function outcrop(b,m,c,shade){
  const start=b.uv.length;
  b.add(stone,m,c,shade);
  b.finish(start,8);
}
const faces=[[0,-1],[1,0],[0,1],[-1,0]];
// Shoreline pieces share the prop batch. Keep their UVs off the bevels
// used for manufactured edges, and interpolate the slope through bends.
const coords=Array(4).fill([.5,.5]);
const accents={
  quarry:'#ff9950',mill:'#efba6c',checkpoint:'#e8aa47',freight:'#ec934d',blackpine:'#a6bf76',
  resort:'#74bfd6',relay:'#de6a44',tunnels:'#61bcb1'
};
export function shoreline(map,land,wild,props,hash,shorelineWater) {
  if (!map.contour || map.id==='tunnels'||map.id==='freight') return;
  const {w,h,deck,walls}=map.floors[0];
  const gaps=dangerRim(map);
  const river=hasRiver(map.id,map.land);
  const edge=(x,y)=>x<0||y<0||x>=w||y>=h||map.land?.overWater?.[x+y*w]||deck[x+y*w]===DECK.NONE;
  for(let y=-1;y<=h;y++)for(let x=-1;x<=w;x++){
    const k=hash(x+125,y);
    if(!edge(x,y)){
      if(walls.cells[x+y*w]===MAT.FENCE && !gaps[x+y*w] && (x+y)%4===0){
        props.box(x+.5,1.47,y+.5,.11,.29,.11,'#232832');
        props.box(x+.5,1.53,y+.5,.12,.13,.12,accents[map.id]);
      }
      continue;
    }
    // A dry outer cell can be the continuation of a street or forest.
    // Reserve the bank mesh for actual water and avoid curbside boulders.
    if(map.land&&(x<=0||x>=w-1||y<=0||y>=h-1)){
      if(river&&shorelineWater&&!shorelineWater(x,y))continue;
      if(approach(map,x+.5,y+.5)<.9)continue;
    }
    const bank=!edge(x-1,y)||!edge(x+1,y)||!edge(x,y-1)||!edge(x,y+1);
    if(!river&&bank&&k<.32){
      const r=.18+.25*hash(y,x+3);
      outcrop(land,matrixAt(x+.5,-.06,y+.5,r*1.6,r*.83,r,k*6.28),map.id==='checkpoint'?'#786e5b':'#a0a9b4',.42);
    }
    // Make a continuous sloped bank between the playable edge and the lower
    // water plane. Shared corner samples keep adjacent strips joined.
    if(river && bank && (!map.land||x>=0&&x<w&&y>=0&&y<h))for(const [dx,dy] of faces){
      const nx=x+dx,ny=y+dy;
      if(nx<0||ny<0||nx>=w||ny>=h||edge(nx,ny))continue;
      // Leave water under the timber landing and both moored hulls.
      if(map.id==='blackpine'&&((nx>=85&&nx<88&&ny>=123&&ny<130)||
        (nx>=77&&nx<88&&ny>=120&&ny<123)))continue;
      const X=x+.5+dx*.5,Y=y+.5+dy*.5;
      const point=(along,out,h)=>[X-dy*along-dx*out,h,Y+dx*along-dy*out];
      // Use the normal of all wet neighbours at a vertex. Adjacent faces
      // then meet even on a bend, instead of exposing a vertical tile edge.
      const corner=s=>{
        const [u,,v]=point(s,0,0);
        let ax=0,ay=0,wet=0;
        for(const i of [-1,0])for(const j of [-1,0])if(edge(u+i,v+j)){
          ax+=i+.5;ay+=j+.5;wet++;
        }
        const len=Math.hypot(ax,ay);
        ax=len?ax/len:-dx;ay=len?ay/len:-dy;
        // Round both sides of the staircase by a quarter tile on each
        // axis. Retain the actual grid edge under the crest of the bank.
        const bend=(2-wet)*Math.SQRT1_2*.5;
        const reach=.84+.24*hash(u,v+7)+bend,lip=.41+.08*hash(v,u)-bend;
        return {
          base:[u+ax*reach,-.254,v+ay*reach],
          crest:[u,.042,v],rim:[u-ax*lip,.009,v-ay*lip],reach,
          normal:[ax*.25,.968,ay*.25]
        };
      };
      if(map.id==='quarry'&&x>54&&x<150&&y>44&&y<116){
        // Continuous rock face, broken by benches, talus and seams of dark shale.
        const tint=['#aa9073','#866952','#967e66','#6c5b50','#69594c','#544943'];
        for(let i=0;i<6;i++){
          const h=-2.28*(i+1),depth=.56+i*.46;
          const [u,,v]=point(0,depth/2,0);
          land.box(u,h,v,dx?depth:1.02,2.31,dy?depth:1.02,tint[i]);
          const [a,,c]=point(.28-k*.51,depth,0);
          const size=.61+.51*hash(x+i,y-i);
          outcrop(land,matrixAt(a,h+.8+size*.37,c,size,1.24+k,size+.24,k*6.28),tint[(i+(k>.72?1:0))%6],.48);
          if(i%2===0)land.box(u,h+.28,v,dx?depth+.22:1.06,.17,dy?depth+.22:1.06,'#54483b');
        }
        continue;
      }
      const left=corner(-.5),right=corner(.5);
      const ice=map.id==='resort',soil=ice?[.35,.38,.41]:[.21,.175,.114];
      const band=(a,b,c,d)=>{
        const offset=land.n.length;
        land.quad(left[a],right[a],right[b],left[b],left.normal,coords,c,d);
        for(let i=0;i<3;i++)land.n[offset+3+i]=land.n[offset+6+i]=right.normal[i];
      };
      band('base','crest',[.096,.14,.15],soil);
      band('crest','rim',soil,ice?[.7,.76,.85]:[.24,.19,.12]);
      const [px,,py]=point(k*.56-.28,.14+k*.21,0);
      const r=.27+.26*hash(y+4,x);
      if(k<.54)outcrop(land,matrixAt(px,-.14,py,r*1.47,r*.79,r,k*6.28),k>.29?'#867762':'#565853',.44);
      if(k<.32&&map.id!=='resort'){
        wild.add('grass',px,py,-.05,{size:1.51,tall:1.3+k});
        if(k<.15)wild.add('grass',px+dy*.36,py-dx*.36,-.05,{size:1.3,tall:1.85});
      }
      if(k>.58)land.quad(point(-.41,left.reach+.15,-.247),point(.29,right.reach+.124,-.247),
        point(.23,right.reach+.094,-.247),point(-.36,left.reach+.091,-.247),[0,1,0],coords,[.12,.23,.24]);
    }
  }
}

export function routeWear(g,map,P) {
  if(!map.contour)return;
  const mine=map.id==='tunnels', yard=map.id==='freight', road=map.id==='checkpoint';
  const hard=map.id==='quarry'||mine||yard||road||map.id==='mill', color=accents[map.id];
  g.save();g.scale(P,P);g.lineJoin='round';g.lineCap='round';
  for(const [r,...path] of map.land?.localRuns||map.contour.runs){
    const pathLine=(width,col,dash=[])=>{
      g.strokeStyle=col;g.lineWidth=width;g.beginPath();g.setLineDash(dash);
      for(const [x,y] of path)g.lineTo(x+.5,y+.5);
      g.stroke();
    };
    if(map.id==='mill'&&path[0][map.land?0:1]===120&&path[1][map.land?0:1]===120){
      pathLine(.11,'#433627');
      pathLine(4.7,'#422f2077',[.08,.39]);
      pathLine(.13,'#e8c483',[1.1,3]);
    }else if(hard){
      pathLine(Math.min(8,r*1.6),'#141c249d');
      pathLine(Math.min(7.6,r*1.5),yard?'#5d6974d9':'#41484dc4');
      pathLine(.13,color+'cd',[1.45,.95]);
    } else {
      pathLine(4.2,'#2d262624');
      pathLine(2.6,map.id==='blackpine'?'#ab834e9c':'#7b91ad59');
      pathLine(1.35,map.id==='blackpine'?'#573f2b66':'#e1edf161');
    }
    g.setLineDash([]);
    for(let j=1;j<path.length;j++){
      const [x,y]=path[j-1],[u,v]=path[j], length=Math.hypot(u-x,v-y);
      g.save();g.translate(x+.5,y+.5);g.rotate(Math.atan2(v-y,u-x));
      for(const s of [-1,1]){
        g.fillStyle=hard?'#0d15234a':'#30405433';
        g.fillRect(0,s*.79,length,.18);
        for(let a=.8;a<length;a+=.43)g.fillRect(a,s*.79,.08,.19);
        for(let a=2;a<length-1;a+=6){
          g.fillStyle=color+'dc';g.fillRect(a,s*Math.min(3,r*.72),1,.14);
          if(hard)for(let n=0;n<4;n++)g.fillRect(a+n*.25,s*Math.min(3,r*.72),.13,s*.44);
        }
      }
      g.restore();
    }
  }
  g.restore();
}
