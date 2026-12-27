/** Scenery only. Anchor boards to solid perimeter cells, never to a
 * path, a search target, or a fence inside a compound. */
import { THREE, Builder } from './surface.js';
import { MAT } from '../../shared/sim/materials.js';

const notices = ['MINES','SNIPERS','PORT LIMIT','THIN ICE','BLAST AREA','ROCKFALL','NO ENTRY','DEEP WATER'];
const sectors = {
  checkpoint:[1,0,6,0], freight:[1,2,2,6], mill:[7,7,7,7], blackpine:[0,7,0,7],
  resort:[5,3,3,5], quarry:[4,7,4,4], relay:[1,5,5,1], tunnels:[4,6,4,6]
};
const directions = [[0,-1],[1,0],[0,1],[-1,0]];
export function boundarySites(map) {
  if(!sectors[map.id]) return [];
  const {w,h,grid:{cells}}=map, used=new Uint8Array(w*h), result=[];
  const at=(x,y)=>x<0||x>=w||y<0||y>=h ? MAT.VOID : cells[y*w+x];
  // Prefer straight sections over corners. In the mine only mark the
  // outer galleries, not the narrow rock pillars dividing parallel cuts.
  for(const flat of [true,false])for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const m=at(x,y);
    if(used[y*w+x]||m!==MAT.ROCK&&m!==MAT.FENCE)continue;
    if(map.id==='tunnels'&&Math.min(x,w-1-x,y,h-1-y)>14)continue;
    for(const [side,[dx,dy]] of directions.entries()){
      if(at(x-dx,y-dy)!==MAT.OPEN)continue;
      if(flat&&(at(x-dy,y+dx)!==m||at(x+dy,y-dx)!==m)) continue;
      let d=1;
      while(d<4 && at(x+dx*d,y+dy*d)===m)d++;
      if(at(x+dx*d,y+dy*d)!==MAT.VOID)continue;
      // Avoid misleading pointers at the actual extraction markers.
      if(map.extracts.some(e=>Math.hypot(x+.5-e.x,y+.5-e.y)<5))continue;
      const kind=sectors[map.id][side];
      result.push({x,y,dx,dy,kind,rock:m===MAT.ROCK});
      for(let j=Math.max(0,y-13);j<=Math.min(h-1,y+13);j++)
        for(let i=Math.max(0,x-13);i<=Math.min(w-1,x+13);i++)if((i-x)**2+(j-y)**2<169)used[j*w+i]=1;
      break;
    }
  }
  return result;
}

function signAtlas(highway,hash){
  const c=document.createElement('canvas');c.width=512;c.height=highway?1024:512;
  const g=c.getContext('2d');
  notices.forEach((text,i)=>{
    const gold=i===0||i===1||i===4?'#ff643d':'#ffbf46';
    g.save();g.translate(i%2*256,(i>>1)*128);
    g.fillStyle='#131a20';g.fillRect(0,0,256,128);
    g.strokeStyle='#ffe8b2';g.lineWidth=3;g.strokeRect(6,6,244,116);
    g.fillStyle=gold;
    for(let x=12;x<230;x+=25){
      g.beginPath();g.moveTo(x,27);g.lineTo(x+10,12);g.lineTo(x+24,12);g.lineTo(x+14,27);g.fill();
    }
    g.beginPath();g.moveTo(38,34);g.lineTo(63,79);g.lineTo(13,79);g.fill();
    g.fillStyle='#1e1a16';g.fillRect(35,49,6,16);g.fillRect(35,69,6,6);
    g.fillStyle='#fff3d4';g.font='900 44px sans-serif';g.fillText(text,70,76,170);
    g.fillStyle=gold;g.fillRect(12,86,232,29);
    g.fillStyle='#181813';g.font='bold 24px sans-serif';g.textAlign='center';g.fillText('KEEP OUT',128,109);
    g.restore();
  });
  if(highway){
    // The repeatable asphalt shares the warning texture and draw call.
    g.translate(0,512);
    g.fillStyle='#494d51';g.fillRect(0,0,512,512);
    for(let i=0;i<4;i++){
      const y=70+i*124;
      const strip=g.createLinearGradient(0,y-39,0,y+39);
      strip.addColorStop(0,'#20232d00');strip.addColorStop(.5,'#171e2560');strip.addColorStop(1,'#20232d00');
      g.fillStyle=strip;g.fillRect(0,y-39,512,78);
    }
    g.fillStyle='#d6d3b1';g.fillRect(0,20,512,8);g.fillRect(0,484,512,8);
    g.fillStyle='#e7ad55';g.fillRect(24,251,152,10);g.fillRect(280,251,152,10);
    for(let j=0;j<7;j++){
      g.beginPath();g.moveTo(hash(6,j)*512,0);
      let x=hash(6,j)*512;
      for(let y=0;y<80+hash(9,j)*400;y+=7){
        x+=(hash(j,y)-.5)*20;g.lineTo(x,y);
      }
      g.strokeStyle='#11151b88';g.lineWidth=1.5;g.stroke();
    }
    for(let i=0;i<16000;i++){
      g.fillStyle=i%2?'#11182160':'#ddd2b12c';
      g.fillRect(hash(i,33)*512,hash(14,i)*512,1+hash(i,3)*3,2.5);
    }
  }
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
  return t;
}

export function boundary(map,props,land,mesh,skin,dispose,hash){
  const sites=boundarySites(map);
  if(!sites.length)return;
  const highway=map.id==='checkpoint',boards=new Builder(),tex=signAtlas(highway,hash);
  if(highway)for(let x=-12;x<map.w+12;x+=12){
    const c=[.51,.52,.54];
    boards.quad([x,-.016,-1.8],[x+12,-.016,-1.8],[x+12,-.016,-8.2],[x,-.016,-8.2],
      [0,1,0],[[0,.002],[1,.002],[1,.498],[0,.498]],c);
  }
  dispose.push(tex);
  for(const {x,y,dx,dy,kind,rock} of sites){
    const X=x+.5,Y=y+.5+(dy===-1?.83:.5);
    const bottom=rock ? (map.id==='tunnels'?2.17:3.25) : dy===-1?.78:2.04;
    // Bank the face towards the overhead camera. Keep lettering upright
    // on all sides, even on a north-south run of chain link.
    const tilt=dy<0?.79:.32;
    const pt=(s,t)=>[X+s*1.34,bottom+t*tilt,Y-t*(1.29-tilt*.65)];
    const u=(kind%2)/2,height=highway?.125:.25,v=1-(kind>>1)*height;
    boards.quad(pt(-1,0),pt(1,0),pt(1,1),pt(-1,1),[0,.85,.53],
      [[u+.003,v-height+.003],[u+.497,v-height+.003],[u+.497,v-.003],[u+.003,v-.003]],[1,1,1]);
    for(const side of [-1,1]){
      const a=X+.98*side;
      props.box(a,-.23,y+.5+(dy===-1?.16:0),.105,bottom+tilt+.19,.105,'#4b4132');
      props.box(a,bottom-.29,y+.5+(dy===-1?.16:0),.114,.16,.114,'#ffac3f');
    }
    if(map.id==='tunnels' && dy===-1){
      // Recessed steel bracing on sealed gallery faces.
      const face=y+1.05;
      for(let side of [-1,1]){
        props.box(X+side*.94,0,face,.12,2.16,.1,'#835b3b');
        props.limb([X+side*.9,.12,face],[X-side*.9,1.93,face],.12,'#785136');
      }
      props.box(X,1.93,face,2.22,.17,.14,'#845a3d');
    }
    // Rusted crosses and low wire pickets beyond the fence.
    if(!rock && (kind===0||kind===1)){
      const A=x+.5+dx*2.3,B=y+.5+dy*2.3;
      for(let s=-1;s<=1;s++){
        const a=A+dy*s*2.5,b=B-dx*s*2.5;
        if(a>=0&&a<map.w&&b>=0&&b<map.h&&map.grid.cells[Math.floor(b)*map.w+Math.floor(a)]!==MAT.VOID)continue;
        if(kind===0){
          land.box(a,-.32,b,.09,1.24,.09,'#4d4033');
          land.box(a,.71,b,.12,.17,.12,'#f15c30');
          for(const h of [.26,.58])land.limb([a,h,b],[a+dy*2.5,h,b-dx*2.5],.024,'#574b39');
        }else{
          for(let d of [-1,1])land.limb([a-d*.57,-.28,b-.3],[a+d*.57,.98,b+.3],.16,'#72665a');
          land.limb([a,.35,b-.88],[a,.35,b+.88],.17,'#44413b');
        }
      }
    }
  }
  mesh(boards,skin({map:tex,emissiveMap:tex,emissive:0xffffff,emissiveIntensity:.69}),{cast:false});
  outerWorks(map,land,hash);
}

// Leave a lane for the continuation of the highway and the northern goods line.
export function verge(map,x,y){
  return (map.id==='checkpoint'||map.id==='freight')&&y<=0&&y>=-10&&x>=-14&&x<=map.w+14;
}
function tower(b,x,y){
  const steel='#3e4646',paint='#807b56';
  for(let s of [-1,1])for(let t of [-1,1]){
    b.box(x+s*1.08,-.32,y+t*.91,.16,5.12,.16,steel);
    b.limb([x+s*1.08,.1,y+t*.91],[x-s*1.08,2.58,y+t*.91],.085,steel);
  }
  b.box(x,2.48,y,3.4,.2,2.87,'#5c5c52');
  b.box(x,2.68,y,2.53,1,2.12,paint);
  b.box(x,3.68,y,2.42,.89,2.01,'#182934');
  for(let s of [-1,1]){
    b.box(x+s*.59,3.7,y+1.02,1.05,.75,.045,s<0?'#ffc574':'#cf7f42');
    b.box(x+s*.59,3.7,y+1.05,.08,.75,.05,steel);
  }
  b.box(x,4.46,y,2.98,.23,2.58,'#343c40');
  b.box(x,4.69,y,2.78,.05,2.43,'#969790');
  b.box(x+.8,4.74,y,.055,1.75,.055,steel);
  b.box(x+.8,6.49,y,.11,.14,.11,'#fa5030');
  b.box(x,3.04,y+1.26,1.54,.11,.65,'#202428');
}

function outerWorks(map,b,hash){
  const {id,w}=map;
  if(id==='checkpoint'||id==='freight'){
    const rail=id==='freight';
    b.box(w/2,-.29,-5,w+26,.26,6.45,rail?'#554f45':'#41454a');
    for(let side of [-1,1]){
      if(rail)for(let track of [-.77,.77])b.box(w/2,.063,-5+side*1.58+track,w+26,.105,.085,'#a3a29d');

    }
    if(rail)for(let x=-12;x<w+12;x+=.82)b.box(x,-.025,-5,.22,.088,5.72,'#463628');
    for(let x=5;x<w;x+=18){
      b.box(x,-.27,-1.4,.18,3.7,.18,'#645343');
      b.box(x,3,-1.4,.18,.12,1.65,'#433b36');
      for(const line of [-1.94,-.86]){
        b.limb([x,3.1,line],[x+9,2.54,line],.026,'#1c2124');
        b.limb([x+9,2.54,line],[x+18,3.1,line],.026,'#1c2124');
      }
      if((x-5)%54===0)tower(b,x+5,-8.55);
    }
    if(rail)for(let x=12;x<w;x+=54)for(let k=0;k<2;k++){
      const X=x+k*11;
      b.box(X,.21,-6.6,10.94,.48,2.72,'#282a2d');
      b.box(X,.69,-6.6,10.36,2.52,2.57,k?'#8b4431':'#405866');
      for(let p=-5;p<=5;p++)b.box(X+p,3.21,-6.6,.09,.065,2.5,'#777774');
    }
  }
  if(id==='relay'||id==='resort'){
    const ski=id==='resort';
    for(let x=6;x<w;x+=26){
      if(!ski && x%52===6)tower(b,x+5,-2.5);
      const c='#46484b';
      b.box(x,-.3,-2.7,.34,4.42,.34,c);
      b.box(x,4.1,-2.7,.3,.32,3.3,c);
      for(let s of [-1,1]){
        const z=-2.7+s*1.35;
        b.limb([x,4.36,z],[x+13,3.65,z],.054,c);
        b.limb([x+13,3.65,z],[x+26,4.36,z],.054,c);
        if(ski){
          const X=x+13+s*5;
          b.box(X,2.93,z,.08,1.06,.08,c);
          b.box(X,1.5,z,1.78,.6,1.3,'#be4427');
          b.box(X,2.1,z,1.72,.77,1.26,'#22313a');
          b.box(X,2.87,z,1.86,.11,1.43,'#eee9de');
        }
      }
    }
  }
  if(id==='tunnels')return;
  // Place floating markers and workboats only on uninterrupted open water.
  if(!['freight','mill','blackpine','quarry'].includes(id))return;
  const free=(x,y)=>x>=0&&x<w&&y>=0&&y<map.h&&map.grid.cells[y*w+x]===MAT.VOID;
  for(let y=3;y<map.h-3;y+=7)for(let x=4;x<w-4;x+=10){
    if(!free(x,y)||!free(x-1,y)||!free(x+1,y)||!free(x,y-1)||!free(x,y+1))continue;
    const r=hash(x+17,y);
    if(r<.31){
      b.box(x,-.33,y,.7,.35,.7,'#973422');
      b.box(x,.02,y,.29,.67,.29,'#d34228');
      b.box(x,.39,y,.32,.15,.32,'#fff4d9');
      b.box(x,.7,y,.14,.23,.14,'#ff9332');
    }else if(r>.79 && id!=='blackpine'){
      let clear=true;
      for(let a=-4;a<=4;a++)for(let d=-2;d<=2;d++)if(!free(x+a,y+d))clear=false;
      if(!clear)continue;
      b.box(x,-.39,y,7.2,.61,2.36,'#252d30');
      b.box(x,.22,y,7.15,.17,2.42,'#a34c2c');
      b.box(x,.39,y,6.82,.06,2.2,'#82715b');
      b.box(x-1.9,.45,y,2.14,.72,1.81,'#ede0c1');
      b.box(x-1.9,1.17,y,2.04,.54,1.72,'#284149');
      b.box(x-1.9,1.71,y,2.34,.11,1.94,'#b75226');
      b.box(x-2.8,1.82,y,.09,1.08,.09,'#404449');
      b.box(x-2.8,2.87,y,.72,.095,.11,'#e6dec2');
      for(const side of [-1,1]){
        b.box(x-1.9,1.17,y+side*.866,.09,.55,.06,'#d7c79f');
        b.box(x+1.36,.97,y+side,4.2,.046,.046,'#e9ce9a');
        for(let k=0;k<=3;k++)b.box(x-.72+1.38*k,.45,y+side,.046,.52,.046,'#c7b992');
        for(let i=-2;i<=2;i++)b.box(x+1.39*i,.075,y+1.21*side,.41,.42,.13,'#131b1e');
      }
      for(let s of [-1,1])b.box(x+1.32,.45,y+.52*s,3.33,.17,.86,'#495753');
    }
  }
}
