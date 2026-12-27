import { dangerRim } from './horizon.js';
// Everything here joins the existing terrain batches or the baked floor atlas.
// The collision rim is authored in the same tile grid used by the route chart.
import { THREE, matrixAt } from './surface.js';
import { DECK } from '../../shared/sim/deck.js';
import { MAT } from '../../shared/sim/materials.js';

const stone=new THREE.IcosahedronGeometry(1);
const faces=[[0,-1],[1,0],[0,1],[-1,0]];
const coords=[[0,0],[1,0],[1,1],[0,1]];
const accents={
  quarry:'#ff9950',mill:'#efba6c',checkpoint:'#e8aa47',freight:'#ec934d',blackpine:'#a6bf76',
  resort:'#74bfd6',relay:'#de6a44',tunnels:'#61bcb1'
};
export function shoreline(map,land,wild,props,hash) {
  if (!map.contour || map.id==='tunnels') return;
  const {w,h,deck,walls}=map.floors[0];
  const gaps=dangerRim(map);
  const river=map.id==='quarry'||map.id==='mill'||map.id==='freight'||map.id==='blackpine';
  const snow=map.id==='resort'||map.id==='relay';
  const tone=map.id==='quarry'?[.016,.145,.159]:river?[.026,.103,.136]:snow?[.31,.40,.51]:[.087,.10,.052];
  const edge=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&deck[x+y*w]===DECK.NONE;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const k=hash(x+125,y);
    if(!edge(x,y)){
      if(walls.cells[x+y*w]===MAT.FENCE && !gaps[x+y*w] && (x+y)%4===0){
        props.box(x+.5,1.47,y+.5,.11,.29,.11,'#232832');
        props.box(x+.5,1.53,y+.5,.12,.13,.12,accents[map.id]);
      }
      continue;
    }
    const bank=!edge(x-1,y)||!edge(x+1,y)||!edge(x,y-1)||!edge(x,y+1);
    const v=.82+.18*Math.cos(y*.37+x*.22)+.08*k;
    const color=tone.map(c=>c*(bank?.62:v));
    land.quad([x,-.26,y+1],[x+1,-.26,y+1],[x+1,-.26,y],[x,-.26,y],[0,1,0],coords,color);
    // Make a continuous sloped bank between the playable edge and the lower
    // water plane. Shared corner samples keep adjacent strips joined.
    if(river && bank)for(const [dx,dy] of faces){
      const nx=x+dx,ny=y+dy;
      if(nx<0||ny<0||nx>=w||ny>=h||edge(nx,ny))continue;
      const X=x+.5+dx*.5,Y=y+.5+dy*.5;
      const point=(along,out,h)=>[X-dy*along-dx*out,h,Y+dx*along-dy*out];
      const reach=s=>.26+.54*hash(X-dy*s,Y+dx*s+7);
      const left=reach(-.5),right=reach(.5);
      land.quad(point(-.5,left,-.245),point(.5,right,-.245),point(.5,-.105,.022),point(-.5,-.105,.022),
        [-dx*.43,.9,-dy*.43],coords,[.038,.074,.078],[.145,.128,.083]);
      const [px,,py]=point(k*.56-.28,.14+k*.21,0);
      const r=.27+.26*hash(y+4,x);
      land.add(stone,matrixAt(px,-.14,py,r*1.3,r*.81,r,k*6.28),k>.6?'#736d5c':'#565853',.44);
      if(k<.38)wild.add('grass',px,py,-.05,{size:1.72,tall:1.37+k});
      if(k>.58)land.quad(point(-.41,left+.15,-.247),point(.29,right+.124,-.247),
        point(.23,right+.094,-.247),point(-.36,left+.091,-.247),[0,1,0],coords,[.12,.23,.24]);
    }
    if(river && k<.36){
      const a=x+.1, b=a+.16+hash(y,x)*.63, d=y+.17+hash(x,y)*.66;
      land.quad([a,-.25,d+.03],[b,-.25,d+.03],[b,-.25,d],[a,-.25,d],[0,1,0],coords,[.075,.18,.23]);
    }else if(!river && k<.22){
      wild.add(snow?'stone':k<.11?'juniper':'grass',x+.5,y+.5,-.26,{size:.7+k*3});
    }
  }
}

export function routeWear(g,map,P) {
  if(!map.contour)return;
  const mine=map.id==='tunnels', yard=map.id==='freight', road=map.id==='checkpoint';
  const hard=map.id==='quarry'||mine||yard||road||map.id==='mill', color=accents[map.id];
  g.save();g.scale(P,P);g.lineJoin='round';g.lineCap='round';
  for(const [r,...path] of map.contour.runs){
    const pathLine=(width,col,dash=[])=>{
      g.strokeStyle=col;g.lineWidth=width;g.beginPath();g.setLineDash(dash);
      for(const [x,y] of path)g.lineTo(x+.5,y+.5);
      g.stroke();
    };
    if(map.id==='mill'&&path[0][1]===120&&path[1][1]===120){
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
