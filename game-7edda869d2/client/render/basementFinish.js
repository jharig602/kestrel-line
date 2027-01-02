// Flush floor insets for the seven basement suites. Draw only the upper
// faces. There is no pit, walkable-water volume or extra physics material.
import {THREE} from './surface.js';
import {MAT} from '../../shared/sim/materials.js';
import {DECK} from '../../shared/sim/deck.js';
const wet=new Set(['cistern','drain','cold','pulper','filter','vaulted','sluice','cistern-pine','culvert','boathouse','laundry','boiler','bores','intake','tail','cooling']);
const dry=new Set(['hideout','custody','ticket','pedestrian','switchgear','waiting','wine','seals','refuge','ups','bunker','exchange','escape']);
export const basementFinish=id=>wet.has(id)||dry.has(id);
const shade=new Map();
function rgb(c){
 if(!shade.has(c))shade.set(c,new THREE.Color(c).toArray());
 return shade.get(c);
}
const slate='#293138',iron='#49525a',nickel='#929a96',cream='#e0d4b2',brass='#cf9137',red='#b14c35';
const teal='#26706c',green='#236250',sand='#bc985d',black='#161f26',blue='#51838f';
const pair=[-1,1];
const blend=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
// Waterline on the wall skin. The rust line is interrupted wherever the
// neighbouring floor cell carries a cabinet, stair or an evidence prompt.
export function floodLine(id,p,h,k){
 if(!wet.has(id)||['cold','boiler','laundry','cooling'].includes(id))return;
 const mineral=id==='bores',clay=id==='intake'||id==='tail';
 const level=(id==='vaulted'?.86:clay?.49:.62)+h*.035;
 p(0,.107,.009,.996,level-.107,.014,clay?'#584732':mineral?'#526e67':'#35484b');
 p(0,level,.013,.996,.042,.016,clay?'#ae8551':mineral?'#b0b89a':'#827660');
 if(h>.24)p(k*.56-.28,level-.04,.021,.24+h*.16,.04,.01,'#8f8570');
 if(k>.5)p(.22,level-.22,.019,.046,.235,.011,'#605648');
}

export function finishBasement(b,map,z,busy){
 const f=map.floors[z];
 if(!f?.basement)return;
 for(const q of map.zones){
  if(q.z!==z||!basementFinish(q.id))continue;
  room(b,f,q,busy);
 }
}
function room(b,f,{x0,y0,x1,y1,id},busy){
 const w=x1-x0+1,d=y1-y0+1,open=new Uint8Array(w*d);
 let stair;
 for(let v=0;v<d;v++)for(let u=0;u<w;u++){
  const i=(v+y0)*f.w+x0+u;
  if(f.deck[i]===DECK.STAIR_UP)stair=[u,v];
  if(f.walls.cells[i]===MAT.OPEN&&f.deck[i]===DECK.SOLID&&!busy.has(i))open[v*w+u]=1;
 }
 const clear=(u,v)=>u>=0&&v>=0&&u<w&&v<d&&open[v*w+u];
 // Draw narrow stripes, scratched panels and water glints on separate
 // elevations in millimetres. Clip each rectangle to the available cells.
 function plate(x,y,W,D,c,mm=9,other=c){
  const left=x-W/2,right=x+W/2,top=y-D/2,bottom=y+D/2,h=mm*.001;
  for(let v=Math.floor(top);v<bottom;v++)for(let u=Math.floor(left);u<right;u++){
   if(!clear(u,v))continue;
   const l=x0+Math.max(left,u+.001),r=x0+Math.min(right,u+.999);
   const a=y0+Math.max(top,v+.001),e=y0+Math.min(bottom,v+.999);
   if(r<=l||e<=a)continue;
   const start=rgb(c),end=rgb(other),tint=u=>c===other?start:blend(start,end,(u-x0-left)/W);
   b.quad([l,h,a],[l,h,e],[r,h,e],[r,h,a],[0,1,0],[[0,0],[0,e-a],[r-l,e-a],[r-l,0]],tint(l),tint(r));
  }
 }
 function wash(u,v,c=blue){
  const k=(u*41+v*13)%11;
  plate(u+.5,v+.5,1,1,k%2?c:black,7,k%2?black:c);
  plate(u+.35+k*.026,v+.19+k*.046,.21+k*.033,.053,'#77969a',10);
  if(k<6)plate(u+.45,v+.29+k*.066,.22,.035,'#496971',11);
 }
 function grate(u,v,c=blue,cross=false){
  if(!clear(u,v))return;
  wash(u,v,c);
  for(let j=0;j<5;j++){
   const t=j*.2+.1;
   plate(u+(cross?t:.5),v+(cross?.5:t),cross?.074:1,cross?1:.074,iron,16,nickel);
  }
  for(const a of [.062,.938]){
   plate(u+(cross?.5:a),v+(cross?a:.5),cross?1:.094,cross?.094:1,nickel,19,iron);
  }
 }
 function channel(u,start,end,c=blue){
  for(let v=start;v<=end;v++){
   grate(u,v,c);
   if(v%3===1)plate(u+.5,v+.048,.92,.096,brass,21);
  }
 }
 function hatch(u,v,c=brass){
  const x=u+.5,y=v+.5;
  plate(x,y,.96,.96,black,22);
  plate(x,y,.84,.84,iron,24,nickel);
  for(const s of pair){
   plate(x+s*.29,y,.062,.28,slate,26);
   plate(x,y+s*.35,.76,.044,c,27);
  }
 }
 function residue(u,v,c,n){
  for(let j=0;j<n;j++){
   const x=u+.5+.35*Math.cos(j*2.36),y=v+.5+.38*Math.sin(j*3.78);
   plate(x,y,.055+.034*(j%4),.049+.013*(j%3),j%2?c:'#806b47',25+j*.18);
  }
 }
 function hatchway(u,v,c){
  for(const s of pair){
   plate(u+.5+s*1.22,v+.5,.18,3.7,c,14);
   for(let j=-2;j<=2;j++)plate(u+.5+j*.4,v+.5+s*1.76,.26,.23,j%2?c:cream,16);
   plate(u+.5+s*1.03,v+.5,.065,3.7,cream,16);
  }
 }
 function path(u,v,length,c,sign=1){
  for(const s of pair)plate(u+length/2,v+.5+s*.67,length,.1,c,9);
  for(let j=0;j<length-1;j+=3){
   for(const s of pair)for(let i=0;i<3;i++)plate(u+j+.51+i*.12*sign,v+.5+s*(2-i)*.109,.16,.146,c,11+i);
  }
 }
 function mat(u,v,width,height,c){
  plate(u+width/2,v+height/2,width,height,slate);
  for(let j=0;j<height*4;j++)plate(u+width/2,v+.125+j*.25,width-.15,.108,iron,12);
  for(const s of pair)plate(u+width/2+s*(width/2-.075),v+height/2,.13,height,c,14);
 }
 switch(id){
  case 'cistern':
  case 'cistern-pine':{
   const fire=id==='cistern-pine',stripe=fire?red:brass;
   for(let u=5;u<=10;u++)for(let v=5;v<=11;v++){
    if(u===5||u===10||v===5||v===11||v===8)grate(u,v,fire?teal:blue,v===8);
    else wash(u,v,fire?'#214a42':'#285468');
   }
   for(const a of [4.82,11.18])plate(a,8.5,.16,7.63,stripe,15);
   for(const a of [4.82,12.18])plate(8,a,6.26,.16,stripe,16);
   for(let j=0;j<2;j++)plate(10.32+j*.37,3.5,.17,3,j?nickel:stripe,13);
   hatch(11,3,stripe);break;
  }
  case 'drain':
  case 'tail':
  case 'culvert':
  case 'intake':{
   const rock=id==='tail'||id==='intake',pine=id==='culvert',u=id==='drain'?6:8;
   channel(u,1,16,rock?'#755c4b':pine?teal:blue);
   if(pine||id==='intake'){
    channel(u+2,1,16,rock?'#724a32':'#395653');
    for(let v=1;v<=16;v++){
     wash(u+1,v,rock?'#725141':'#28625a');
     if(v===4||v===13||v===2)grate(u+1,v,nickel,true);
     if(v%3===2)residue(u+1,v,pine?'#b29036':sand,9);
    }
   }
   if(id==='tail')for(let j=0;j<13;j++){
    const x=6.48+.18*(j%2),y=4.65+j*.52;
    plate(x,y,.135,.19,'#303539',12);
    plate(x,y+.17,.138,.087,'#363b3f',12);
   }
   hatch(u,8,rock?red:brass);
   if(id==='drain')for(const v of [3,4,14])residue(u+1,v,sand,6);
   if(id==='intake')for(let x=11;x<15;x++)grate(x,12,'#76574a',true);
   break;
  }
  case 'pulper':{
   // Shallow circular strainer. Chords shorten near the lip instead
   // of drawing an open ring or a hole through the collision deck.
   for(let i=-14;i<=14;i++){
    const t=i*.17,width=2*Math.sqrt(6.25-t*t);
    plate(8.25,7+t,width,.17,iron,10,nickel);
    plate(8.25,7+t,width-.49,.17,'#302a25',12,'#916b46');
    plate(8.25,7+t,width-.35,.064,nickel,15);
   }
   for(const s of pair)plate(8.25+s*.94,7,.12,4.36,iron,18);
   for(const u of [6,8,9])residue(u,9,'#dcc89e',9);
   for(let v=3;v<8;v++)grate(11,v,'#6e5746');
   break;
  }
  case 'filter':
   for(let v=5;v<12;v++){
    grate(7,v,'#797259');
    for(const x of [5.5,9.5])plate(x,v+.5,2.75,.91,'#816448',9,'#ceb580');
   }
   for(let u=4;u<11;u++)grate(u,4,sand,true);
   hatch(7,11);break;
  case 'bores':
   for(const [cx,cy,r] of [[5.64,8.3,1.52],[10.46,8.5,1.27]]){
    plate(cx,cy,3.77,.25,teal,7);
    for(let j=-14;j<=14;j++){
     const t=j/15,depth=2*r*Math.sqrt(1-t*t),y=cy+r*t;
     plate(cx,y,depth+.39,r/15,'#a99676',9,'#756658');
     plate(cx,y,depth,r/15,'#215d65',11,'#61a09d');
     if(j%4===0)plate(cx+.43*Math.sin(j),y,.56+.19*Math.cos(j),.056,'#a2c8bc',13);
    }
   }
   for(let t=0;t<36;t++)plate(8,2.35+t*.35,1.34,.319,t%3?'#977757':'#77553c',16);
   break;
  case 'vaulted':
   for(let j=2;j<=5;j++)for(let i=1;i<=6-j;i++)wash(i,j,'#574f43');
   for(let i=2;i<5;i++)residue(i,4,'#a0875c',6);
   mat(9,12,4,2,'#947454');break;
  case 'laundry':case 'cold':case 'cooling':case 'boiler':case 'sluice':case 'boathouse':{
   const u={laundry:10,cold:6,cooling:11,boiler:9,sluice:12,boathouse:4}[id];
   const c=id==='boiler'?red:id==='cold'?nickel:blue;
   channel(u,2,id==='sluice'||id==='boathouse'?15:7,c);
   for(let j=2;j<=5;j++)wash(u-1,j,c);
   if(id==='cold'||id==='boathouse')for(let i=1;i<=3;i++)grate(i,13,c,true);
   if(id==='sluice'&&stair)hatchway(...stair,brass);
   if(id==='laundry')mat(4,12,4,2,teal);
   if(id==='cooling')hatch(u,7,teal);
   break;
  }
  case 'escape':case 'seals':
   if(stair)hatchway(...stair,id==='escape'?green:brass);
   for(const y of [3,13])path(1,y,14,id==='escape'?cream:brass,y===3?1:-1);
   if(id==='escape'&&stair){
    const [x,y]=stair;
    for(const s of pair){
     plate(x+.5,y+.5+s*3.18,1.48,2.38,green,8);
     plate(x+.5,y+.5+s*3.37,.17,1.05,cream,10);
     for(const a of pair)for(let j=0;j<4;j++)plate(x+.5+a*j*.107,y+.5+s*(2.73+j*.116),.176,.16,cream,11+j);
    }
   }
   break;
  case 'refuge':
   plate(8,8,4,4,green);
   for(const s of pair)for(const t of pair){
    plate(8+s*1.52,8+t*1.77,.62,.14,cream,13);
    plate(8+s*1.77,8+t*1.52,.14,.62,cream,14);
   }
   plate(8,8,.64,2.18,cream,16);plate(8,8,2.18,.64,cream,17);
   break;
  case 'ticket':case 'pedestrian':case 'waiting':
   for(const y of [3,13])path(1,y,14,y===3?brass:blue,y===3?1:-1);
   if(id==='ticket')for(let j=0;j<4;j++)plate(7.7+j*.94,8,.102,4.5,cream);
   if(id==='waiting')mat(5,7,6,2,'#875743');break;
  case 'switchgear':case 'ups':case 'exchange':
   mat(5,2,7,2,id==='ups'?red:id==='exchange'?blue:brass);
   for(const y of [5.3,5.54])plate(8,y,9,.135,iron);
   hatch(4,5,id==='ups'?red:cream);break;
  case 'hideout':mat(7,5,4,3,'#775343');hatch(9,6);break;
  case 'custody':path(1,4,11,brass);mat(4,14,4,2,blue);break;
  case 'wine':for(const y of [6,11])for(let i=0;i<10;i++)plate(3.5+i,y,.92,.88,i%3?'#695547':'#796957');break;
  case 'bunker':mat(5,6,5,4,green);path(5,14,8,cream);break;
 }
}
