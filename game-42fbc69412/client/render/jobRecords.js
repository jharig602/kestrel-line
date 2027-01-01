// Each record has a single drawing in paper coordinates (X right, Y down).
// The two outputs share silhouettes, print registration and cover hardware.
// Only the inventory card gets the evidence tab. No lighting is drawn in.
import {equipmentTools} from './equipment.js';

const cache=new Map(), tau=Math.PI*2, ink=0x233039, plum=0x633838, cream=0xf7ebce,
 red=0xae3026, brass=0xc89851, steel=0xbfcac8, blue=0x285472, pen=0x34455a;
const css=c=>'#'+c.toString(16).padStart(6,'0');
const box=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
const bevel=(x,y,w,h,r)=>[[x+r,y],[x+w-r,y],[x+w,y+r],[x+w,y+h-r],
 [x+w-r,y+h],[x+r,y+h],[x,y+h-r],[x,y+r]];
const oval=(x,y,a,b=a,n=14)=>Array.from({length:n},(_,j)=>
 [x+a*Math.cos(j*tau/n),y+b*Math.sin(j*tau/n)]);
const area=p=>p.reduce((v,[x,y],i)=>{const [u,w]=p[(i+1)%p.length];return v+x*w-y*u;},0);

// Small, solid letterpress marks for the floor. Draw fine typesetting on
// the large card without adding geometry for unreadable body text.
// Stroke indices run along a three by three type case.
const type={
 A:'60128 35', B:'602586 35', C:'2068', D:'601576', E:'2068 35', F:'206 35',
 G:'206854', H:'06 28 35', I:'02 17 68', J:'0286', K:'06 238', L:'068',
 M:'60428', N:'6082', O:'02860', P:'60253', Q:'02860 48', R:'60253 48',
 S:'203586', T:'02 17', U:'0682', V:'072', W:'06482', X:'08 26', Y:'042 47',
 Z:'0268', '0':'02860 26','1':'317 68','2':'025368','3':'0286 45',
 '4':'035 28','5':'203586','6':'206853','7':'026','8':'02860 35','9':'6853025'
};

function draft(id,g,w,h,serial){
 const kit=g?null:equipmentTools(),name=records[id];
 if(!name)return null;
 const mini=g&&Math.min(w,h)<50;
 let seed=id.split('').reduce((n,s)=>n+s.charCodeAt(0),0);
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 if(g){
  g.save();g.scale(w/100,h/100);g.save();
  g.translate(49,47);if(mini)g.scale(.91,.91);g.rotate(name[0]);g.translate(-49,-47);
  g.lineJoin='round';g.lineCap='round';
 }
 function trace(points){
  g.beginPath();g.moveTo(...points[0]);
  for(let j=1;j<points.length;j++)g.lineTo(...points[j]);
  g.closePath();
 }
 function face(points,c,z,d=0,finish='polymer'){
  if(g){
   trace(points);
   if(d>=1.5&&id!=='proof-ash'&&id!=='proof-fifth'){
    g.strokeStyle=css(d>=2?ink:0x614f3c);
    g.lineWidth=mini?2.8:1.25;
    g.stroke();
   }
   g.fillStyle=css(c);g.fill();return;
  }
  const p=points.map(([x,y])=>[3*(x-50),3*(50-y)]);
  if(area(p)<0)p.reverse();
  if(d)kit.panel(p,3*(z-d*.5),d*3,c,0,finish);
  else kit.face(p.map(([x,y])=>[x,y,3*z]),c,finish);
 }
 function stock(points,c,z,d,m='polymer'){
  face(points,c,z,d,m);
  if(!g||mini)return;
  // Random flecks are pulp, dye variation and foxing, not illumination.
  g.save();trace(points);g.clip();
  const dyed=m==='cloth',count=dyed?600:340;
  // Fibres thicken at the cut edges. Let the underlying dye through.
  const tint=g.createLinearGradient(12,15,80,79);
  tint.addColorStop(0,'#bb712c22');tint.addColorStop(.42,'#fff4cd20');
  tint.addColorStop(.79,'#bb905d0c');tint.addColorStop(1,'#a36b2e25');
  g.fillStyle=tint;g.fillRect(0,0,100,100);
  trace(points);g.strokeStyle=dyed?'#d6b06855':'#99643936';
  g.lineWidth=dyed?1.47:.96;g.stroke();
  if(dyed){
   g.lineWidth=.21;g.strokeStyle='#ffedcf29';
   for(let i=-80;i<=80;i+=1.2){
    g.beginPath();g.moveTo(i,0);g.lineTo(i+97,100);g.stroke();
   }
  }
  for(let i=0;i<count;i++){
   const x=random()*100,y=random()*100;
   g.fillStyle=i%3?'#65472a28':'#fff9ca38';
   g.fillRect(x,y,random()*(dyed?1.7:.85)+.22,dyed?.25:random()*.47+.14);
  }
  g.restore();
 }
 function rect(x,y,w,h,c,z,d=0,m){face(box(x,y,w,h),c,z,d,m);}
 function dot(x,y,r,c,z,d=0,n=12){face(oval(x,y,r,r,n),c,z,d);}
 function stroke(pts,width,c,z,thick=0,m){
  if(g){
   g.strokeStyle=css(c);g.lineWidth=width;g.beginPath();g.moveTo(...pts[0]);
   for(let i=1;i<pts.length;i++)g.lineTo(...pts[i]);g.stroke();return;
  }
  for(let i=1;i<pts.length;i++){
   const [x,y]=pts[i-1],[u,v]=pts[i],r=width/(2*Math.hypot(x-u,y-v)),a=(v-y)*r,b=(x-u)*r;
   face([[x+a,y+b],[u+a,v+b],[u-a,v-b],[x-a,y-b]],c,z,thick,m);
  }
 }
 function label(text,x,y,size,width,c,z,fine=false){
  if(g){
   g.fillStyle=css(c);g.font='bold '+size+'px monospace';g.textAlign='center';g.textBaseline='middle';
   g.fillText(text,x,y,width);return;
  }
  if(fine)return;
  const pitch=width/text.length;
  for(let j=0;j<text.length;j++){
   const glyph=type[text[j]];if(!glyph)continue;
   for(const chain of glyph.split(' '))stroke([...chain].map(i=>[
    x-width*.5+(j+.5+(i%3-1)*.327)*pitch,
    y+(Math.floor(i/3)-1)*size*.39
   ]),Math.min(size*.14,pitch*.22),c,z);
  }
 }
 function seal(x,y,r,c,z){
  const line=oval(x,y,r,r,18);
  stroke([...line,line[0]],1.25,c,z);
  if(g&&!mini){trace(oval(x,y,r-1.55));g.strokeStyle=css(c);g.lineWidth=.42;g.stroke();}
 }
 // Change the pen angle, loops, indentation and tail by signatory.
 function script(x,y,w,c,z,i=0){
  const a=i%4,tilt=(i%3-1)*.63;
  const sequence=[
   [[0,.2],[.09,-2.6],[.063,.6],[.29,-1],[.18,-.65],[.37,.32],[.51,-1.8],[.47,.23],[.69,-.82],[.72,.05],[1,-.95]],
   [[0,-.8],[.16,-2.35],[.09,.12],[.23,-.1],[.38,-1.7],[.32,.31],[.74,-.52],[.93,-1.49],[.8,-1.7],[.58,.8],[1,.2]],
   [[.04,-2],[.24,-2.6],[.22,-.65],[.09,.3],[.18,-.8],[.59,-.7],[.57,.22],[.78,-1.2],[.63,-1.1],[.86,.12],[1,-.7]],
   [[0,-1.4],[.25,-2],[.15,.34],[.39,-1],[.57,-2.34],[.38,.24],[.64,-.67],[.72,.16],[1,-1.16]]
  ][a];
  stroke(sequence.map(([u,v])=>[x+w*u,y+v+tilt*u]),w<14?.65:.92,c,z);
 }
 function rules(x,y,w,step,n,c,z,thick=.6){
  for(let i=0;i<n;i++)rect(x,y+step*i,w,thick,c,z);
 }
 function eyelet(x,y,r,z){
  dot(x,y,r,steel,z,.9);dot(x,y,r*.52,ink,z+.17);
 }
 name[1]({kit,face,stock,rect,dot,stroke,label,seal,script,rules,eyelet,random,g,mini});
 if(!g)return kit.faces;
 g.restore();
 if(serial){
  // Match the brass evidence tab, including the second series tint.
  const badge=(x,y,a,b,c,r=0)=>{
   g.fillStyle=c;g.beginPath();g.roundRect(x,y,a,b,r);g.fill();
  };
  badge(28,68,67,27,'#0d151d',5);badge(30,69,63,23,serial>=20?'#ffa669':'#ffd07c',4);
  badge(32,70,58,2,'#ffebbb');
  g.fillStyle='#141b25';g.beginPath();g.arc(36,81,3,0,tau);g.fill();
  g.font='900 17px monospace';g.textAlign='center';g.textBaseline='alphabetic';
  g.fillText('EV '+String(serial).padStart(2,'0'),65,87,50);
 }
 g.restore();return true;
}
export function jobRecordModel(id){
 if(!Object.hasOwn(records,id))return null;
 if(!cache.has(id))cache.set(id,draft(id));
 return cache.get(id);
}
export function jobRecordArt(g,d,w,h){
 if(!d||!Object.hasOwn(records,d.id))return false;
 return draft(d.id,g,w,h,d.serial);
}

const records={
 'proof-ash':[-.15,({kit,stock,rect,stroke,rules,label,script,dot,random,g})=>{
  // Three brittle edges burn back at different rates. The intact left
  // edge carries the names. Each charcoal band has a real broken rim.
  const rim=[[18,8]];
  for(let k=1;k<=11;k++)rim.push([18+k*5.45,8+random()*6+(k===6?7:0)]);
  for(let k=1;k<=14;k++)rim.push([80-random()*5-(k===7?8:0),13+k*5]);
  for(let k=1;k<=11;k++)rim.push([78-k*5.45,87-random()*6-(k===8?6:0)]);
  const edge=(p,r)=>[43+(p[0]-43)*r,46+(p[1]-46)*r];
  // Draw uninterrupted paper bands on the card. In 3D only the
  // perimeter needs a wall. Omitting hidden sector walls also avoids
  // hairlines between adjacent patches.
  const band=(r,rate)=>rim.map((p,j)=>{
   const radius=.8+.051*Math.sin(j*7)+.022*Math.cos(j*4.7);
   return edge(p,radius+(1-radius)*r+rate*Math.sin(j*1.5));
  });
  const layers=[[rim,0x302521],[band(.78,.015),0x673622],[band(.51,.026),0x9e5829],
   [band(.23,.027),0xc2834c],[band(0,0),0xe6c99b]];
  if(g){
   for(const [ring,c] of layers)stock(ring,c,0,0);
   for(let i=0;i<120;i++){
    const j=Math.floor(random()*(rim.length-1)),a=rim[j],b=rim[j+1],t=random();
    const [x,y]=edge([a[0]*t+b[0]*(1-t),a[1]*t+b[1]*(1-t)],.77+random()*.20);
    dot(x,y,.14+random()*.53,random()>.4?0x915331:0x452619,1.4,0,5);
   }
  }else{
   const ring3=(p,z)=>p.map(([x,y])=>[3*(x-50),3*(50-y),z]);
   const centre=[-21,12,3],base=ring3(rim,0),edge3=ring3(rim,5);
   kit.join(edge3,base,0x443128);
   for(let j=0;j<rim.length;j++){
    const k=(j+1)%rim.length;
    kit.face([[centre[0],centre[1],0],base[j],base[k]],0xd3ae73);
   }
   let prev=edge3;
   for(let i=1;i<layers.length;i++){
    const next=ring3(layers[i][0],5-i*.5);
    const c=layers[i-1][1];
    for(let j=0;j<rim.length;j++){
     const k=(j+1)%rim.length;
     kit.face([prev[k],prev[j],next[j],next[k]],c);
    }
    prev=next;
   }
   for(let j=0;j<prev.length;j++)kit.face([centre,prev[(j+1)%prev.length],prev[j]],0xe6c99b);
  }
  rect(18.15,14,4.4,64,0xebcb96,1.74);
  label('PAY',37,24,11,25,plum,1.44);
  rect(24,31,37,2,plum,1.54);
  rules(24,36,35,6.5,6,0x9b7461,1.41);
  rect(46,35,1,34,0xb94c34,1.49);
  for(let i=0;i<5;i++){
   script(25,40+i*6.6,13+(i*2)%7,ink,1.58,i);
   rect(50,39+i*6.5,4+i%3,1.8,plum,1.54);
  }
  for(let k=0;k<14;k++)dot(61+Math.sin(k*17)*2,25+k*2.38,Math.abs(Math.cos(k))*.83+.23,0x834726,1.69,0,6);

  if(g)stroke([[18,9],[18,82]],1.6,0x604331,1.8);
 }],
 'proof-bench':[.11,({stock,face,stroke,label,rules,rect,dot})=>{
  // Three accordion folds with exposed buff backing and a folded corner.
  stock([[6,18],[32,16],[32,82],[6,80]],0x255773,2.1,2);
  stock([[32,16],[62,19],[62,79],[32,82]],0x326c86,1.8,1.8);
  stock([[62,19],[93,16],[93,70],[82,82],[62,79]],0x285f7e,2.2,2.1);
  const pale=0xb8d9d6;
  rules(10,33,77,6,6,0x558ba0,2.6,.42);
  for(let x=15;x<89;x+=7)rect(x,28,.46,41,0x51879a,2.61);
  label('BENCH',26,25,6.5,26,cream,2.75);
  stroke([[16,60],[16,42],[75,42],[75,61],[72,61],[70,47],[21,47],[19,60],[16,60]],1.5,cream,2.84);
  stroke([[12,42],[12,37],[78,37],[78,42],[12,42]],1.7,cream,2.88);
  stroke([[23,55],[68,55]],1.3,pale,2.76);
  for(const x of [20,70])dot(x,40,1.1,cream,2.9);
  for(let k=0;k<6;k++)stroke([[42+k*2.2,30+k*5],[43+k*2.2,32+k*5]],1.4,pale,2.88);
  stroke([[47,28],[63,61]],2.9,0xf4aa49,3.05);
  stroke([[15,64],[15,68],[76,68],[76,64]],1.2,cream,2.93);
  label('1750',45,73,5,18,pale,2.95);
  face([[82,82],[81,69],[93,70]],0xe0d5ae,3.4,1.6);
 }],
 'proof-bookings':[-.09,({stock,rect,stroke,script,label,rules,dot})=>{
  // Open cloth register. Separate page blocks rise away from the gutter.
  stock(bevel(6,15,87,67,3),0x72372c,3.2,3.2,'cloth');
  for(const x of [9,50]){
   stock(bevel(x,16,39,63,1.3),0xc1a579,6.9,3.7);
   rect(x+1,77,36,.55,cream,7.18);
   stock([[x,16],[x+35,13],[x+39,16],[x+39,76],[x,76]],x===9?0xecd7aa:0xf5e2b9,7.68,.88);
   rect(x+3,28,33,1.5,plum,8.17);
   rules(x+3,35,33,5,7,0x8c937e,8.07);
   rect(x+24,29,.75,39,0xa5624d,8.14);
   for(let j=0;j<7;j++){
    rect(x+4,31+j*5,2.6,2.5,j===4?red:blue,8.31);
    script(x+9,33+j*5,11,pen,8.24,j%2);
    rect(x+27,32+j*5,6,1.6,ink,8.32);
   }
  }
  label('BEDS',28,22,7,23,plum,8.31);
  label('30',70,21,13,16,red,8.31);
  label('PENSION',29,73,3.3,21,plum,8.25,true);
  rect(47,16,3,64,0x723324,8.28,2.65,'cloth');
  stroke([[49,52],[51,67],[55,84]],3.2,0xa22724,8.77,1.28,'cloth');
  for(const y of [26,70])dot(48.5,y,.85,brass,8.72);
 }],
 'proof-carbon':[.16,({stock,rect,stroke,rules,label,face,dot})=>{
  // Violet transfer slip, dark interleaf, blue duplicate and a bent clip.
  stock([[14,12],[69,6],[77,81],[21,87]],0x9ea5bf,1,1);
  stock([[16,10],[75,13],[71,89],[11,85]],0x30354e,1.9,.93);
  stock([[21,14],[82,14],[82,77],[78,82],[21,82]],0xbac9df,2.84,1);
  rect(23,14,5,68,0x8294ba,3.23);
  for(let y=20;y<=78;y+=7)dot(25.5,y,1.08,ink,3.38,0,7);
  rect(31,20,45,9,0x565283,3.21);
  label('COPY',59,24.5,7.6,25,0xe2dee3,3.54);
  rules(32,33,43,6,6,0x8983b7,3.3);
  for(let k=0;k<5;k++){
   const y=35+6*k;
   rect(34,y+1.1,10+k*3,1.4,0x9c9bb7,3.36);
   rect(33,y,10+k*3,1.75,0x696291,3.53);
   rect(64,y,8-k%3,1.5,0x565487,3.48);
  }
  label('TRANSFER',44,75,3.35,28,0x62638e,3.34,true);
  label('III',60,69,11,19,0x524770,3.49);
  face([[70,82],[70,71],[82,77],[78,82]],0xddd4d4,3.6,.85);
  const pin=[[38,25],[37,13],[38,10],[42,9],[45,11],[46,26],[44,28],[41,28],[40,17]];
  stroke(pin,2.5,0x52565e,3.89,2.25);
  stroke(pin,1.14,steel,4.46,1.37);
 }],
 'proof-claim':[-.14,({stock,face,rect,rules,stroke,label,seal,script})=>{
  stock(bevel(17,14,62,74,1.4),0x924835,1.78,1.78);
  stock([[14,10],[74,10],[74,74],[64,84],[14,84]],0xf0dba6,2.75,1.1);
  rect(14,10,60,14,0x99322c,3.14);
  label('CLAIM',44,17,9.5,39,cream,3.53);
  rect(19,27,24,3,plum,3.27);rect(19,32,19,1.4,plum,3.31);
  rect(19,35,22,1.4,0x81634b,3.27);
  label('LATE',56,55.6,4,13,red,3.32,true);
  seal(58,40,12,red,3.25);label('5',58,40,18,12,red,3.49);
  for(let k=0;k<3;k++){
   const y=41+k*6;
   rect(19,y,4,4,plum,3.28);rect(20,y+1,2,2,cream,3.55);
   rect(25,y+1,15-k,1.5,ink,3.27);
  }
  stroke([[18,47],[21,50],[25,44]],1.5,blue,3.76);
  rules(19,61,49,9,2,0x8f6e4d,3.18);
  script(28,67,30,blue,3.56,2);
  label('RAILWAY',34,76,4,25,plum,3.55,true);
  face([[64,84],[63,74],[74,74]],0xc0a47e,3.42,1.05);
 }],
 'proof-dental':[.088,({stock,stroke,rect,face,rules,label,script})=>{
  stock(bevel(10,16,79,66,2),0x246861,2.17,2.17,'cloth');
  stock(bevel(13,12,72,66,1),0xf3efdc,3.09,1);
  rect(13,12,72,10,0x267d78,3.55);
  label('DENTAL',40,17,7.8,39,cream,3.93);
  rect(74,12,4,10,cream,3.88);rect(71,15,10,4,cream,3.9);
  for(const q of [-1,1]){
   for(let i=0;i<8;i++){
    const x=20+i*8.2,y=44+q*(5.6+Math.abs(i-3.5)*1.47);
    const p=[[-3.2,-2],[-2.3,-5],[2.1,-5],[3.3,-2],[2.4,3],[.9,5],[-1.6,4],[-2.9,2]];
    face(p.map(([a,b])=>[x+a,y+b*q]),0x44746f,3.51);
    face(p.map(([a,b])=>[x+a*.7,y+b*q*.8]),cream,3.76);
   }
  }
  for(const x of [44.6,52.8])for(const d of [-1,1])
   stroke([[x-3.9,37.5-6*d],[x+3.9,37.5+6*d]],2.65,red,4);
  rect(18,43.7,62,.62,0x77a19d,3.58);
  rules(18,62,60,8,2,0x7c9e9d,3.45);
  script(56,68,20,pen,3.73,2);
  label('DEPOT ROAD',34,67,4.6,27,blue,3.52,true);
 }],
'proof-docket':[-.16,({face,stock,rect,dot,stroke,label,script,rules})=>{
  // Narrow, fan-fold fuel receipt with a torn tractor-feed edge.
  stock([[30,11],[74,14],[68,88],[25,83]],0xbe8053,1.2,1.2);
  stock(box(23,9,44,68),0xf2c57f,2.39,1.2);
  stock([[23,77],[67,77],[70,86],[26,86]],0xf3d293,2.76,1.28);
  for(let i=0;i<11;i++)face([[26+i*4,86],[30+i*4,86],[28+i*4,88.3]],0xe0bb85,2.76,1.13);
  rect(23,9,44,13,0x8f3926,2.84);
  label('FUEL',45,15.5,10,30,cream,3.17);
  for(let y=26;y<=74;y+=6)for(const x of [25,65])dot(x,y,.92,0x875334,2.83,0,7);
  face(bevel(31,27,15,20,2),ink,2.87);
  rect(34,30,9,6,cream,3.19);
  rect(29,46,19,2.6,ink,3.13);
  stroke([[45,35],[50,36],[50,44],[53,45],[55,43],[55,33],[52,30]],2.1,ink,3.06);
  rect(50,27,3,5,ink,3.15);
  rules(29,53,31,5,3,plum,2.83,.8);
  rect(31,55,11,2,ink,2.9);rect(47,55,10,2,ink,2.92);
  script(31,68,27,blue,3.15,2);rect(28,70,33,1,plum,3.1);
  label('AIR',47,81,6,17,red,3.21);
 }],
 'proof-enginebook':[.091,({stock,rect,face,label,stroke,rules,dot})=>{
  // Waxed cotton case, layered page edges and a keeper for a stub pencil.
  stock(bevel(17,8,59,82,3),0x193934,1.6,1.6);
  stock(bevel(18,7,56,80,2),0xd9c5a0,6.5,5);
  for(const x of [71.5,73])rect(x,11,.5,73,0xae8f68,6.8);
  stock(bevel(15,6,56,78,2),0x285548,7.9,1.62,'cloth');
  rect(15,8,8,74,0x55382e,8.9,2.1,'cloth');
  for(const y of [13,20,69,76])rect(15,y,8,2.3,brass,9.33,.9);
  for(let y=23;y<67;y+=3.1)rect(20,y,.62,1.88,0xc69769,9.36);
  rect(25,10,1.5,69,0x927451,8.51);
  for(const y of [9,79])rect(25,y,42,1,brass,8.47);
  for(const y of [7,73]){
   face(y===7?[[61,7],[69,7],[71,9],[71,17]]:[[61,83],[71,73],[71,81],[69,83]],brass,8.88,1.34);
   dot(68.4,y===7?10:80,.82,plum,9.08);
  }
  rect(29,21,36,22,0x75432d,8.54,1.15);
  rect(30,22,34,20,0xe2c893,8.83,.64);
  label('ENGINE',47,29,6.7,29,ink,9.2);
  label('NO',47,37,7,12,red,9.15);
  rules(32,55,29,5.4,3,0xb59a64,8.34,1);
  rect(74,18,6,49,0xb85b25,7.45,5.8);
  rect(76,18,2,49,0xffc05d,7.91,1);
  face([[74,18],[77,8],[80,18]],0xd6b474,7.6,3);
  face([[76,11],[77,8],[78,11]],ink,7.92,1);
  rect(73.8,66,6.4,6.1,steel,7.97,5.9);
  rect(74,72,6,4.3,0xab5646,7.48,5.72);
  for(const y of [29,55])rect(68,y,14,6,0x67442d,9.06,3,'cloth');
 }],
 'proof-fifth':[-.19,({face,rect,stroke,label,dot,seal,g})=>{
  // Actual open punch through the stub. A trapezoid from each sector
  // joins a circular cut to the outside edge, keeping every face convex.
  const x=78,y=47;
  const rim=[[69,25],[75,25],[82,25],[87,25],[91,29],[91,36],[91,43],[91,51],
   [91,58],[91,65],[87,69],[81,69],[75,69],[69,69],[69,61],[69,54],[69,47],[69,40],[69,33]];
  const cut=rim.map(([u,v])=>{const r=4.4/Math.hypot(u-x,v-y);return [x+(u-x)*r,y+(v-y)*r];});
  if(g){
   g.beginPath();
   for(const ring of [rim,cut]){
    g.moveTo(...ring[0]);for(const p of ring.slice(1))g.lineTo(...p);
    g.closePath();
   }
   g.fillStyle='#d4904f';g.fill('evenodd');
  }else{
   for(let j=0;j<rim.length;j++){
    const k=(j+1)%rim.length;
    face([rim[j],rim[k],cut[k],cut[j]],0xd4904f,1.41,1.41);
   }
  }
  face([[8,29],[12,25],[69,25],[69,69],[12,69],[8,65]],0xf2cb81,1.41,1.41);
  rect(11,30,54,8,0x82332b,1.92);
  label('RAIL',38,34,7.3,24,cream,2.2);
  rect(11,62,54,2.1,0x893724,1.86);
  label('5',27,49,20,16,ink,1.94);
  stroke([[40,44],[61,44]],1.7,ink,1.91);
  stroke([[40,54],[61,54]],1.7,ink,1.91);
  for(let j=0;j<5;j++)rect(41+4.6*j,46,1.8,6,ink,1.89);
  for(let k=0;k<7;k++)rect(68,27+6*k,1.6,3.1,plum,1.8);
  rect(74,31,13,2,plum,1.83);rect(74,60,13,2,plum,1.83);
  seal(x,y,5.32,plum,2);
  label('FARE',80,37,4.2,12,plum,1.92,true);
 }],
 'proof-guestlist':[.119,({stock,face,rect,stroke,dot,label,script,rules,eyelet})=>{
  // Hotel clipboard. Lifted page, hardwood sides and a steel spring clip.
  stock(bevel(16,8,66,83,3),0xa16a41,3.65,3.65,'wood');
  for(const x of [18,79])rect(x,13,.8,69,0x794226,4.1);
  stock([[21,15],[75,12],[78,84],[24,86]],0xc6ae87,4.55,1.4);
  stock([[21,13],[77,13],[77,73],[65,84],[21,84]],0xf2e6c8,5.32,1);
  rect(25,23,48,8,0x3a5568,5.77);
  label('GUESTS',49,27,7,33,cream,6.13);
  rules(26,38,46,7,6,0x788887,5.68);
  for(let j=0;j<6;j++){
   rect(27,34+j*7,3.5,2.9,j===4?red:ink,5.81);
   script(33,36.8+j*7,18+(j*5)%12,pen,5.97,j);
   rect(65,35+j*7,6,1.53,0x81644c,5.98);
  }
  rect(62,32,.85,42,0x945d50,5.84);
  face([[65,84],[64,73],[77,73]],0xcab790,6.2,1.44);
  face(bevel(31,8,36,12,2),0x656969,7.4,3.97);
  face(bevel(34,6,30,11,1),steel,8.63,2.95);
  rect(33,14,32,3,0x919994,9.03,1.54);
  eyelet(38,10,2,9.23);eyelet(60,10,2,9.23);
  stroke([[43,11],[43,5],[54,5],[54,11]],2.4,0x53595c,9.6,2.3);
 }],
 'proof-letter':[-.146,({stock,face,rect,stroke,label,seal,dot})=>{
  // Closed packet. The diagonal flaps have actual overlapping stock.
  stock(bevel(8,21,84,55,2),0xcda774,2,2);
  face([[9,22],[46,48],[9,74]],0xe7c591,2.81,1.04);
  face([[91,22],[91,74],[55,48]],0xd8b483,2.83,1.05);
  face([[10,75],[45,43],[54,43],[90,75]],0xf0d4a0,3.45,1.49);
  stock([[9,22],[91,22],[56,51],[44,51]],0xf2dfb8,4.1,2.2);
  stroke([[13,24],[45,49],[55,49],[87,24]],.98,0x9a7856,4.62);
  rect(17,26,13,10,0x476d7c,4.5);
  rect(19,28,9,6,0x99b8ac,4.73);
  seal(28,32,7.18,ink,4.9);
  seal(73,34,8.2,red,4.91);
  for(const y of [31,34,37])stroke([[65,y+2],[70,y-.6],[77,y+.8],[83,y-2]],1,red,5.03);
  label('POST',23,29,3.6,10,cream,4.94,true);
  dot(50,49,8.9,0x8d332b,5.49,2.32,17);
  dot(50.3,49,6.7,0xb94430,6.07,1.06);
  label('V',50,49,10,8,0xf5a05d,6.5);
  label('RETURNED',69,56,3.8,20,red,3.8,true);
  label('VESSEL',50,65,8,34,plum,3.98);
 }],
 'proof-pumplog':[.07,({stock,rect,stroke,label,rules,face,script,seal})=>{
  stock(bevel(12,11,75,78,3),0x325a68,2.54,2.54,'cloth');
  stock(bevel(15,10,69,76,1),0xb8af8f,5,2.7);
  stock(box(14,10,67,74),0xe3e3c6,5.91,1.17);
  rect(14,13,67,12,0x286475,6.43);
  label('PUMP',48,19,9,31,cream,6.76);
  for(let i=0;i<8;i++){
   const x=19+i*8.05;
   rect(x,11,3.1,3.4,ink,6.88);
   stroke([[x+1.5,13],[x+1.5,7]],2.6,0x42504f,8.41,3.2);
   stroke([[x+1.5,12.5],[x+1.5,7]],1,steel,8.72,1);
  }
  rules(20,30,55,5.6,8,0x829a91,6.33);
  for(let x=20;x<=75;x+=6)rect(x,30,.64,40,0x7a938c,6.35);
  stroke([[20,54],[28,54],[31,42],[37,49],[44,40],[50,52],[56,45],[61,46],[67,34],[74,35]],2.37,red,6.57);
  rect(65,29,1.08,40,0x994332,6.49);
  script(43,76,30,blue,6.52,2);
  seal(29,64,8.3,0x997042,6.54);
  face([[25,64],[28,60],[31,62],[30,67],[25,68]],0x95633c,6.54);
 }]
};
