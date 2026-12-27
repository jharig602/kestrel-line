import {fleet,livery,trimFor} from '../render/districtArt.js';
import {roadPaint} from '../render/roadwork.js';
// North-up relief and building chart, generated from the compiled walk grid.
// A metre raster keeps even the wilderness chart inside the texture budget.
export function longSurvey(map){
 const {land:l,w,h,id}=map, grid=map.grid.cells,f=map.floors[0];
 const mine=id==='tunnels',ice=id==='resort'||id==='relay',pine=id==='blackpine';
 const base=({freight:[141,128,103],mill:[125,143,93],quarry:[169,127,87],blackpine:[95,123,80],resort:[195,211,218],relay:[163,184,197],tunnels:[117,116,104]})[id]||[131,141,98];
 const canvas=document.createElement('canvas'),k=Math.min(5,Math.max(2,Math.floor(2900/Math.max(w,h))));
 canvas.width=w*k;canvas.height=h*k;
 const tex=document.createElement('canvas');tex.width=w;tex.height=h;
 const t=tex.getContext('2d'),pixels=t.createImageData(w,h),p=pixels.data,g=canvas.getContext('2d');
 const height=l.relief;
 let state=w;
 const rnd=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
 for(let i=0;i<grid.length;i++){
   const x=i%w,y=(i/w)|0,m=grid[i],z=height[i];
   const dx=(height[i+2]||z)-(height[i-2]||z),dy=(height[i+2*w]||z)-(height[i-2*w]||z);
   const shade=Math.min(48,Math.max(-58,(dx+dy)*(ice?.51:1.55)));
   const grain=8*Math.sin(x/25+y/37)+Math.cos(y/14-x/21)*6+Math.sin(x*.28+y*.23)*3;
   const rock=m===3,water=m===9;
   const c=water?(ice?[118,164,179]:[42,88,102]):rock?(mine?[28,37,43]:ice?[124,144,163]:id==='quarry'?[113,83,65]:[116,109,88]):f.surface[i]===1?[90,92,88]:f.surface[i]===5&&!mine?[142,122,95]:base;
   const contours=ice||id==='quarry'?z%40===0&&z!==0?13:0:0;
   const value=(mine||water?0:shade+grain-contours)+(rnd()-.5)*(mine?14:22)+(ice&&rock?Math.min(43,z*.047):0);
   for(let a=0;a<3;a++)p[4*i+a]=c[a]+value;
   p[4*i+3]=255;
 }
 t.putImageData(pixels,0,0);g.scale(k,k);g.drawImage(tex,0,0);
 roadPaint(g,map,1,true);
 const box=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x,y,a,b)};
 for(let i=0;i<grid.length;i++){
   const x=i%w,y=Math.floor(i/w),m=grid[i];
   if(m===3&&mine&&(!grid[i+1]||!grid[i+w]))box(x,y,1,1,'#887c67');
   if(m>=1&&m<=7&&m!==3)box(x,y,1,1,m===7?'#3e433c':m===6?'#70afb6':'#202932');
   if(m===11||m===10)box(x,y,1,1,m===10?'#977347':'#4d4541');
 }
 // Roads, sheds and roofs share one palette throughout each district.
 const drawRoof=(x,y,a,b,c,trim)=>{
  box(x+1,y+1,a+1,b+1,'#17242877');box(x-.4,y-.4,a+.8,b+.8,'#253539');box(x,y,a,b,c);
  box(x,y,a,b*.5,'#ffffff24');box(x,y+b*.5,a,b*.5,'#0a152422');
  box(x,y+b*.5,a,.39,'#f4e2c898');box(x+1,y+1,1.6,1.6,'#252e36b0');
  for(let u=1;u<a;u+=1.4)box(x+u,y,.15,b,'#191f2e35');
  if(!trim)return;
  for(const v of [y-.85,y+b-.85]){
   box(x+a/2-2,v+.42,4.5,1.92,'#1c242dcc');
   box(x+a/2-2,v,4,1.72,trim);box(x+a/2-2,v,4,.28,'#ede2be');
  }
  for(const u of [x-.85,x+a-.85])box(u,y+b/2-2,1.72,4,trim);
  for(let u=4;u<a-3;u+=5){
   box(x+u,y+2,2.8,1.94,'#28363a');
   box(x+u+.18,y+2.14,2.45,1.28,ice?'#bdd2d8':'#86a4a6');
   box(x+u+1.3,y+2,.23,1.47,'#434f53');
  }
  box(x+a-3.6,y+b-3.5,2.2,2.4,'#1f2c34');
  box(x+a-3.8,y+b-3.8,2.1,2.2,'#9e9c8c');
  box(x+a-3.55,y+b-3.5,1.52,1.52,'#444d4b');
 };
 if(!mine)for(const q of map.zones){
  if(q.z||q.openAir||!['metal','wood','tile'].includes(q.surface)||q.id?.startsWith('out-'))continue;
  drawRoof(q.x0,q.y0,q.x1-q.x0+1,q.y1-q.y0+1,ice?'#889aa4':q.surface==='metal'?'#586971':q.surface==='wood'?'#785442':'#875750');
 }
 for(const {x,y,rx,ry,wall} of l.blocks)drawRoof(x-rx,y-ry,rx*2+1,ry*2+1,ice?'#889aa4':wall==='s'?'#586971':wall==='w'?'#785442':'#875750',trimFor(id,wall));
 for(const {x,y,rx,ry,type} of l.props){
  const a=rx*2+1,b=ry*2+1;
  box(x-rx+.6,y-ry+1,a,b,'#151b2090');
  if(fleet.includes(type)){
   g.save();g.translate(x+.5,y+.5);if(ry>rx)g.rotate(Math.PI/2);
   const color=livery(type,x,y);
   box(-3.42,-1.43,6.84,2.86,'#222729');
   box(-3.32,-1.23,6.64,2.46,color);
   if(type==='wagon'){
    for(let j=-3;j<=3;j++)box(j,-1.22,.23,2.44,'#d3d2b254');
   }else{
    const u=type==='truck'?2:type==='snowcat'?1:0;
    box(u-1.93,-1.03,3.74,2.06,'#183039');
    box(u-1.19,-.98,2.36,1.96,type==='car'?color:'#c6c5ad');
    if(type==='truck'||type==='snowcat')box(-3.2,-1.13,3.1,2.26,'#56634e');
    for(const j of [-1,.67])box(3.04,j,.35,.38,'#fce3a0');
   }
   g.restore();
  }else if(['dish','tank'].includes(type)){
   for(const [r,c] of [[rx+.5,'#303638'],[rx,'#d3c8ae'],[rx-.49,type==='dish'?'#edead6':'#898477'],[.8,'#3e4d50']]){
    g.fillStyle=c;g.beginPath();g.arc(x+.5,y+.5,r,0,7);g.fill();
   }
  }else{
   g.save();g.translate(x+.5,y+.5);if(ry>rx)g.rotate(Math.PI/2);
   const L=Math.max(a,b),D=Math.min(a,b);
   box(-L/2,-D/2,L,D,'#2e3739');
   if(type==='box'||type==='tent'||type==='timber'){
    const c=type==='box'?'#a45743':type==='tent'?'#717951':'#956341';
    box(-L/2+.1,-D/2+.12,L-.2,D-.24,c);
    box(-L/2,-D/2,L,D/2,'#fff6d93b');
    for(let i=-L/2+.5;i<L/2;i+=type==='box'?.72:2)box(i,-D/2,.19,D,'#30292299');
   }else if(type==='stone'){
    for(let j=-1;j<=1;j++){
     g.fillStyle=ice?'#c2cdd2':'#946f4d';g.beginPath();g.arc(j*2,.15*j,1.36,0,7);g.fill();
    }
   }else if(type==='barrier'||type==='conveyor'){
    for(let j=1;j<L;j+=1.6)box(j-L/2,-D/2,.8,D,'#db9f45');
   }else{
    box(-L*.43,-D*.43,L*.86,D*.86,type==='sentry'?'#666f54':'#6b8188');
    box(-L*.37,-.32,L*.74,.64,'#dab265');box(-.3,-D*.34,.6,D*.68,'#f1d598');
   }
   g.restore();
  }
 }
 if(mine)for(const [x,y,rx,ry] of l.rooms){
  for(const u of [-1,1])for(const v of [-1,1]){
   const a=x+.5+(rx-1)*u,b=y+.5+(ry-1)*v;
   box(a-(u>0?2:0),b,2,.45,'#deb673');box(a,b-(v>0?2:0),.45,2,'#deb673');
  }
 }
 for(let i=0;i<grid.length;i++)if(grid[i]===12){
   const x=i%w+.5,y=(i/w|0)+.5,r=1.2+rnd()*(pine?3.4:2.3);
   for(let j=0;j<3;j++){
     g.fillStyle=j===0?'#0a1a1ab0':j===1?(ice?'#425963':'#203f32'):(ice?'#81969a':rnd()>.5?'#567144':'#436044');
     g.beginPath();g.arc(x+r*(.6-j*.44),y+r*(.69-j*.48),r*(1-j*.22),0,7);g.fill();
   }
 }
 return canvas;
}
