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

// Only the outside rim can lose its fence. An open path, extraction gap,
// inland partition or yard fence cannot join a hazard run by proximity.
const rims=new WeakMap();
export function dangerRim(map) {
  if(rims.has(map))return rims.get(map);
  const {w,h,grid:{cells}}=map;
  const run=new Uint8Array(w*h);
  rims.set(map,run);
  if(!sectors[map.id]?.some(k=>k<2))return run;
  const at=(x,y)=>x<0||x>=w||y<0||y>=h?MAT.VOID:cells[y*w+x];
  const sites=boundarySites(map).filter(q=>!q.rock);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    if(at(x,y)!==MAT.FENCE)continue;
    let rim=false,outer=false;
    for(const [side,[dx,dy]] of directions.entries()){
      if(at(x+dx,y+dy)!==MAT.VOID)continue;
      outer=true;
      if(sectors[map.id][side]<2)rim=true;
    }
    if(!outer)continue;
    let nearest=Infinity,kind=-1;
    for(const q of sites) {
      const d=(x-q.x)**2+(y-q.y)**2;
      if(d<nearest){nearest=d;kind=q.kind;}
    }
    if(nearest<49?kind>=0&&kind<2:rim&&kind<2&&kind>=0)run[x+y*w]=kind+1;
  }
  // At a stepped corner the diagonal cell abuts the void and both
  // neighbours belong to the same rim. Omit the orphan upright as well.
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
    const i=x+w*y;
    if(cells[i]!==MAT.FENCE||run[i])continue;
    for(const dx of [-1,1])for(const dy of [-1,1]){
      if(at(x+dx,y+dy)===MAT.VOID&&run[i+dx]&&run[i+w*dy])run[i]=run[i+dx];
    }
  }
  return run;
}

function signAtlas(highway,hash){
  const c=document.createElement('canvas');c.width=512;c.height=highway?1024:512;
  const g=c.getContext('2d');
  notices.forEach((text,i)=>{
    const red='#9a241a',ink='#261f19',cream='#f0e6c8',warning=i<2||i===6;
    g.save();g.translate(i%2*256,(i>>1)*128);
    g.fillStyle='#77523a';g.fillRect(0,0,256,128);
    g.fillStyle=warning?cream:'#e8b644';g.fillRect(4,4,248,120);
    g.lineWidth=4;g.strokeStyle=warning?red:ink;g.strokeRect(10,10,236,108);
    const disk=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()};
    if(i===6){
      disk(56,64,35,red);g.fillStyle=cream;g.fillRect(30,57,52,14);
    }else if(i===0){
      disk(56,56,29,ink);g.fillRect(39,66,34,22);
      for(const x of [44,68])disk(x,54,8,cream);
      g.fillStyle=cream;g.fillRect(52,65,7,8);
      g.lineWidth=6;g.strokeStyle=ink;
      for(const a of [-1,1]){g.beginPath();g.moveTo(25,94-a*11);g.lineTo(87,94+a*11);g.stroke()}
    }else if(i===1){
      disk(56,64,31,red);disk(56,64,25,cream);
      g.fillStyle=ink;g.fillRect(54,25,4,78);g.fillRect(17,62,78,4);disk(56,64,7,red);
    }else{
      g.fillStyle=ink;g.beginPath();g.moveTo(55,23);g.lineTo(92,97);g.lineTo(18,97);g.fill();
      g.fillStyle='#f1bd39';g.fillRect(51,49,8,24);disk(55,84,5,'#f1bd39');
    }
    g.fillStyle=warning?red:ink;g.fillRect(100,24,136,30);g.fillStyle=cream;
    g.font='bold 26px sans-serif';g.textAlign='center';g.fillText(i===6?'STOP':'DANGER',168,49,124);
    g.fillStyle=ink;g.font='900 43px sans-serif';g.fillText(text,168,97,139);
    for(let k=0;k<850;k++){
      const x=hash(k,i+3)*255,y=hash(k+8,i+1)*127;
      g.fillStyle=k%3?'#60321930':'#faf2cb49';
      g.fillRect(x,y,1+hash(i,k)*3,Math.min(x,256-x,y,128-y)<13?4:1.5);
    }
    for(const x of [17,239])for(const y of [18,110]){
      g.fillStyle='#93361575';g.fillRect(x-2,y,4,hash(x,y)*16+4);
      disk(x,y,4,'#422c1f');disk(x-1,y-1,2,'#c4c4ad');
    }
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

export function boundary(map,props,land,mesh,skin,dispose,hash,afloat){
  const sites=boundarySites(map);
  if(!sites.length)return;
  const highway=map.id==='checkpoint',boards=new Builder(),tex=signAtlas(highway,hash);
  if(highway)for(let x=-48;x<map.w+48;x+=12){
    const c=[.51,.52,.54];
    boards.quad([x,-.016,-1.8],[x+12,-.016,-1.8],[x+12,-.016,-8.2],[x,-.016,-8.2],
      [0,1,0],[[0,.002],[1,.002],[1,.498],[0,.498]],c);
  }
  dispose.push(tex);
  for(const {x,y,dx,dy,kind,rock} of sites){
    // Enamel plate on the inside of the wire or a single driven post.
    // Side gates turn towards the approach. The panel stays upright.
    const free=rock||kind<2;
    const X=x+.5-dx*(rock?.57:.18),Y=y+.5-dy*(rock?.57:.18);
    const yaw=Math.atan2(-dx,-dy)+(dx?dx*.53:0)+(hash(x,y)-.5)*.15;
    const cs=Math.cos(yaw),sn=Math.sin(yaw),w=free?1.14:1.03;
    const bottom=(rock&&dy>0?2.83:free?.89:1.04)+.10*hash(y,x);
    const h=w*.66;
    const point=(u,v,o)=>[X+cs*u+sn*o,bottom+v,Y-sn*u+cs*o];
    const bar=(u,v,o,a,b,d,c)=>props.box(...point(u,v,o),a,b,d,c,yaw,.12);
    if(free){
      bar(0,-bottom-.15,-.068,.105,bottom+h+.16,.10,'#51473b');
      bar(0,-bottom,-.068,.21,.16,.20,'#59574e');
      bar(0,-.18,-.068,.11,.095,.105,'#be4d30');
    }else{
      for(const v of [.11,h-.14])bar(0,v,-.086,.86,.046,.18,'#50514b');
    }
    bar(0,-.016,0,w+.036,h+.032,.054,'#644531');
    bar(0,h+.007,0,w+.034,.016,.064,'#a89e88');
    const u=(kind%2)/2,height=highway?.125:.25,v=1-(kind>>1)*height;
    for(const face of [1,-1]){
      const pt=(a,b)=>point(a*w*face*.5,b*h,face*.032);
      boards.quad(pt(-1,0),pt(1,0),pt(1,1),pt(-1,1),[sn*face,0,cs*face],
       [[u+.003,v-height+.003],[u+.497,v-height+.003],[u+.497,v-.003],[u+.003,v-.003]],[1,1,1]);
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
    // Sparse hazard markers on the far side of the verge.
    if(!rock && (kind===0||kind===1)){
      const A=x+.5+dx*2.3,B=y+.5+dy*2.3;
      for(let s=-1;s<=1;s++){
        const a=A+dy*s*2.5,b=B-dx*s*2.5;
        if(a>=0&&a<map.w&&b>=0&&b<map.h&&map.grid.cells[Math.floor(b)*map.w+Math.floor(a)]!==MAT.VOID)continue;
        if(kind===0){
          land.box(a,-.32,b,.09,1.24,.09,'#4d4033');
          land.box(a,.71,b,.12,.17,.12,'#f15c30');

        }else{
          for(let d of [-1,1])land.limb([a-d*.57,-.28,b-.3],[a+d*.57,.98,b+.3],.16,'#72665a');
          land.limb([a,.35,b-.88],[a,.35,b+.88],.17,'#44413b');
        }
      }
    }
  }
  mesh(boards,skin({map:tex,emissiveMap:tex,emissive:0xffffff,emissiveIntensity:.085}),{cast:false});
  outerWorks(map,land,hash,afloat);
}

// Leave a lane for the continuation of the highway and the northern goods line.
export function verge(map,x,y){
  return (map.id==='checkpoint'||map.id==='freight')&&y<=0&&y>=-10&&x>=-48&&x<=map.w+48;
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

function outerWorks(map,b,hash,afloat){
  const {id,w}=map;
  if(id==='checkpoint'||id==='freight'){
    const rail=id==='freight';
    b.box(w/2,-.29,-5,w+96,.26,6.45,rail?'#554f45':'#41454a');
    for(let side of [-1,1]){
      if(rail)for(let track of [-.77,.77])b.box(w/2,.063,-5+side*1.58+track,w+96,.105,.085,'#a3a29d');

    }
    if(rail)for(let x=-48;x<w+48;x+=.82)b.box(x,-.025,-5,.22,.088,5.72,'#463628');
    for(let x=-31;x<w+36;x+=18){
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
      const coat=k?'#8b4431':'#405866',trim=k?'#ad6245':'#658391';
      b.box(X,.69,-6.6,10.36,2.52,2.57,coat);
      // Folded sides, door runners and faded cargo panels on the goods line.
      for(let j=-11;j<=11;j++)b.box(X+j*.44,.75,-5.28,.076,2.38,.075,trim);
      b.box(X,.74,-5.21,2.74,2.35,.09,coat);
      for(const v of [.76,3.08])b.box(X,v,-5.15,3.05,.085,.08,'#373e40');
      for(const offset of [-1.29,0,1.29])b.box(X+offset,.78,-5.15,.069,2.35,.09,trim);
      b.box(X-3.5,2.22,-5.21,1.56,.48,.035,'#dbcaa8');
      for(let n=-2;n<=2;n++)b.box(X-3.5+n*.25,2.3,-5.18,.13,.3,.04,coat);
      for(let p=-5;p<=5;p++)b.box(X+p,3.21,-6.6,.09,.065,2.5,'#777774');
    }
  }
  if(id==='relay'||id==='resort'){
    const ski=id==='resort';
    for(let x=-46;x<w+42;x+=26){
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
  const free=afloat;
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
