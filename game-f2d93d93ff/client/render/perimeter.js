import {quarryCut} from './quarryCut.js';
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
const chip=new THREE.OctahedronGeometry(1,0).rotateZ(.38).rotateX(.22);
function outcrop(b,m,c,shade,small=false){
  const start=b.uv.length;
  b.add(small?chip:stone,m,c,shade);
  b.finish(start,small?55:8);
}
const faces=[[0,-1],[1,0],[0,1],[-1,0]];
// Shoreline pieces share the prop batch. Keep their UVs off the bevels
// used for manufactured edges, and interpolate the slope through bends.
const coords=Array(4).fill([.5,.5]);
const accents={
  quarry:'#ff9950',mill:'#efba6c',checkpoint:'#e8aa47',freight:'#ec934d',blackpine:'#a6bf76',
  resort:'#74bfd6',relay:'#de6a44',tunnels:'#61bcb1'
};
// Walk both ways along the wet/dry boundary. The five-point average
// rounds stair steps, without cutting between opposite banks of a narrow
// channel. Leave ambiguous diagonal crossings on the survey.
export function bankOffsets(edge){
  const cache=new Map();
  function neighbours(x,z){
    const nw=edge(x-1,z-1),ne=edge(x,z-1),sw=edge(x-1,z),se=edge(x,z);
    const list=[];
    if(nw!==ne)list.push([x,z-1]);
    if(sw!==se)list.push([x,z+1]);
    if(nw!==sw)list.push([x-1,z]);
    if(ne!==se)list.push([x+1,z]);
    return list;
  }
  return (x,z)=>{
    const key=x+65536*z;
    if(cache.has(key))return cache.get(key);
    const sides=neighbours(x,z);
    let u=0,v=0;
    if(sides.length===2)for(const [a,b] of sides){
      const next=neighbours(a,b);
      const [c,d]=next.length===2?next.find(([i,j])=>i!==x||j!==z):[a,b];
      u+=2*(a-x)+(c-x);
      v+=2*(b-z)+(d-z);
    }
    const offset=[u/9,v/9];
    cache.set(key,offset);
    return offset;
  };
}

export function shoreline(map,land,wild,props,hash,shorelineWater) {
  if (!map.contour || map.id==='tunnels'||map.id==='freight') return;
  const {w,h,deck,walls}=map.floors[0];
  const gaps=dangerRim(map);
  const river=hasRiver(map.id,map.land);
  const edge=(x,y)=>x<0||y<0||x>=w||y>=h||map.land?.overWater?.[x+y*w]||deck[x+y*w]===DECK.NONE;
  const relax=bankOffsets((x,y)=>!!edge(x,y));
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
        const [sx,sz]=relax(u,v);
        const drift=.16*Math.sin(u*.91+v*.46)+.09*Math.cos(v*.83-u*.43);
        const reach=.91+.29*hash(u,v+7)+drift,lip=.41+.08*hash(v,u)-bend;
        const shelf=reach*(.43+.21*hash(u+9,v));
        return {
          base:[u+sx+ax*reach,-.313,v+sz+ay*reach],
          shingle:[u+sx*.57+ax*shelf,-.106-.074*hash(v+7,u),v+sz*.57+ay*shelf],
          crest:[u,.042,v],rim:[u-ax*lip,.009,v-ay*lip],reach,
          normal:[ax*.25,.968,ay*.25]
        };
      };
      if(map.id==='quarry'&&x>54&&x<150&&y>44&&y<116){
        // Shared corner offsets roll each grid step into its neighbours.
        // The exposed lip overhangs by at most 18 cm. Its dusty shoulder
        // rests on the playable side and leaves the true drop readable.
        const shoulder=s=>{
          const {crest,rim,normal}=corner(s);
          const run=.29+.42*hash(crest[0]+39,crest[2]);
          const lip=[crest[0]+normal[0]*run,.013+.046*run,crest[2]+normal[2]*run];
          return {crest,rim,lip};
        };
        const a=shoulder(-.5),b=shoulder(.5);
        land.quad(a.lip,b.lip,b.rim,a.rim,[0,1,0],coords,
          [.27+.08*k,.18+.08*k,.103],[.16,.13+.045*k,.074]);
        const down=[-dx,0,-dy];
        land.quad([a.crest[0],-.011,a.crest[2]],[b.crest[0],-.011,b.crest[2]],b.lip,a.lip,
          down,coords,[.14,.09,.051],[.22,.14,.086]);
        const [u,,v]=point((k-.5)*.87,-.11-.36*hash(x+3,y),0);
        if(k<.74)wild.add('stone',u,v,.009,{size:.54+.87*k,tall:.53+.32*k});
        if(k>.63&&walls.cells[nx+w*ny]===MAT.OPEN){
          wild.add('grass',u,v,.004,{size:.72+.56*k,tall:.47+.28*k});
        }
        // Leave the submerged toe darker than the two dry spoil benches.
        quarryCut(land,point(-.5,0,0),point(.5,0,0),(j,p,q)=>{
          const grain=hash(x+j,y-j);
          if(grain<(j===14?.57:.36))return;
          const size=.2+.56*grain;
          const [u,h,v]=p.map((a,i)=>(a+q[i])*.5);
          outcrop(land,matrixAt(u,h-.12,v,size,size*(j===14?1.23:.67),size*.69,k*6.28),
            j===14?'#504942':k>.58?'#84614e':'#ae8b69',.48);
          // Flat flakes cluster against a parent block. Use the actual
          // bench edge for the support height, including on sloped beds.
          if(j!==14&&grain>.71){
            const r=.14+.26*k,t=.12+.12*grain;
            const [X,Y,Z]=p.map((s,i)=>s+(q[i]-s)*t);
            outcrop(land,matrixAt(X,Y-.043,Z,r*1.68,r*.74,r,grain*9),'#9c8875',.38,true);
          }
        },relax);
        continue;
      }
      const left=corner(-.5),right=corner(.5);
      const ice=map.id==='resort',soil=ice?[.35,.38,.41]:[.21,.175,.114];
      const band=(a,b,c,d)=>{
        const offset=land.n.length;
        land.quad(left[a],right[a],right[b],left[b],left.normal,coords,c,d);
        for(let i=0;i<3;i++)land.n[offset+3+i]=land.n[offset+6+i]=right.normal[i];
      };
      // A drowned toe, a broken wet strip and a dry shoulder. Keep
      // the crest on the actual deck and let only the wet edge wander.
      const gravel=[.111+.07*k,.112+.056*k,.092+.033*k];
      band('base','shingle',[.051,.088,.092],gravel);
      band('shingle','crest',gravel,soil);
      band('crest','rim',soil,ice?[.7,.76,.85]:[.24,.19,.12]);
      const [px,,py]=point(k*.56-.28,.14+k*.21,0);
      const r=.27+.26*hash(y+4,x);
      if(k<.54)outcrop(land,matrixAt(px,-.14,py,r*1.47,r*.79,r,k*6.28),k>.29?'#867762':'#565853',.44);
      if(k<.39){
        const t=.16+.51*k,r=.092+.123*hash(x-7,y);
        const [a,h,b]=left.shingle.map((n,i)=>n+(right.shingle[i]-n)*t);
        outcrop(land,matrixAt(a,h-.018,b,r*1.63,r*.67,r*.78,k*12),'#928577',.36,true);
      }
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
