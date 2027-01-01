// Small personal finds. XY is the label plane, Z is thickness, in millimetres.
// The pickup pass supplies the lighting, cast shadow and uniform floor scale.
import {equipmentTools} from './equipment.js';

const ink=0x192632,iron=0x435565,steel=0x96aab2,nickel=0xd4dfd9,brass=0xd3a154,bronze=0x86532b,
  cream=0xf8eabe,red=0xc74331,teal=0x19777b,umber=0x815234,green=0x455d46;
const tau=Math.PI*2,sides=[-1,1],cache=new Map();
const loop=(n,f)=>Array.from({length:n},(_,i)=>f(i*tau/n,i));
function tools(){
  const kit=equipmentTools(),{join,face,panel}=kit;
  const circle=(x,y,r,n)=>loop(n,a=>[x+r*Math.cos(a),y+r*Math.sin(a)]);
  const disc=(x,y,z,r,d,c,m='satin',n=16)=>panel(circle(x,y,r,n),z,d,c,0,m);
  // Open both ends of the bore so the deck is visible through an eyelet.
  function ring(x,y,z,r,hole,d,c,n=20,m='satin'){
    const rim=(R,Z)=>circle(x,y,R,n).map(([u,v])=>[u,v,Z]);
    const A=rim(r,z-d/2),B=rim(r,z+d/2),C=rim(hole,z+d/2),D=rim(hole,z-d/2);
    join(A,B,c,m);join(B,C,c,m,true);join(C,D,c,m);join(D,A,c,m);
  }
  // Revolve a measured section about the handle or bottle axis.
  function turn(profile,c,m='satin',n=16){
    const rings=profile.map(([y,r,h=r])=>loop(n,a=>[r*Math.cos(a),y,-h*Math.sin(a)]));
    for(let i=1;i<rings.length;i++)join(rings[i-1],rings[i],c,m);
    face(rings[0].slice().reverse(),c,m);face(rings.at(-1),c,m);
  }
  // A circular cord with a true cross section, including its cut ends.
  function cable(path,r,c,m='rubber',n=6){
    const rings=path.map(([x,y,z],i)=>{
      const a=path[i-1]||path[i],b=path[i+1]||path[i],h=Math.hypot(b[0]-a[0],b[1]-a[1]);
      return loop(n,t=>[x+(a[1]-b[1])*r*Math.cos(t)/h,y+(b[0]-a[0])*r*Math.cos(t)/h,z+r*Math.sin(t)]);
    });
    for(let j=1;j<rings.length;j++)join(rings[j-1],rings[j],c,m);
    face(rings[0].slice().reverse(),c,m);face(rings.at(-1),c,m);
  }
  return {...kit,ring,disc,turn,cable};
}
function oxygen({ring,box,panel,tape,disc}){
  panel([[-26,-43],[26,-43],[26,17],[13,30],[-13,30],[-26,17]],0,3,nickel,.7,'satin');
  panel([[-24,-41],[24,-41],[24,16],[12,28],[-12,28],[-24,16]],1.65,.65,teal);
  ring(0,36,0,12,8,2.4,steel,24);
  disc(0,21,2,4.7,1.6,brass);disc(0,21,3,2.5,.6,ink);
  ring(-6,2,2.16,10,6.4,.64,cream,16);
  for(const [x,y,a,b] of [[6,2,13,2],[13,2,13,-2],[13,-2,6,-7],[6,-7,14,-7]])
    tape(x,y,a,b,2.22,2.2,.66,cream);
  box(0,-17,2.09,47,4,.57,cream);
  for(const s of sides)tape(10*s,-24,0,-34,2.21,4,.64,cream);
}
function pull({turn,cable,box}){
  turn([[-81,12],[-77,20],[-70,23],[-59,18],[-45,12],[-13,9],[-5,12],[2,12]],0xae672e,'wood');
  for(const y of [-75,-67])turn([[y,23.1],[y+2.7,23.1]],0x64351c,'wood');
  turn([[0,13],[12,13],[17,6],[20,5]],brass);
  const wire=[[0,17,0],[0,32,0],[23,34,0]];
  for(let j=0;j<=51;j++){
    const t=j*tau/20-.71,r=43-j*.23;
    wire.push([r*Math.cos(t),59+.69*r*Math.sin(t),j*.21-4]);
  }
  wire.push([-50,51,7],[-58,38,7]);
  cable(wire,2.8,steel,'satin');box(-36,57,0,18,11,21,red,2,'cloth');
}
function filter({turn,box,tape,disc,face}){
  turn([[-38,33],[-32,44],[26,44],[33,38],[42,28],[49,27]],0xd1aa72,'cloth',20);
  turn([[-24,45.1],[16,45.1]],cream,'cloth',20);
  for(const y of [-22,10])turn([[y,45.59],[y+4,45.59]],teal,'cloth',20);
  box(0,49,0,64,10,26,0xc89455,1,'cloth');
  for(let j=-3;j<=3;j++)tape(8*j,46,9*j,53,13.1,1.5,1,bronze,'cloth');
  // Lay the seal flat on the slanted shoulder of the wrapper.
  const wrap=[[24,44.6],[26,44.6],[33,38.6],[42,28.6],[44,27.2]];
  for(let i=1;i<wrap.length;i++){
    const [a,b]=wrap[i-1],[u,v]=wrap[i];
    face([[-7,a,b],[7,a,b],[7,u,v],[-7,u,v]],red,'cloth');
  }
  box(0,44,20,14,2,16,red);
  disc(0,24,43.9,7.6,2.4,0xb73321,'polymer');
  tape(-4,25,-1,22,45.3,2,1,cream);tape(-1,22,4,27,45.4,2,1,cream);
  // Pleated filter stencil on the central paper band.
  box(0,-4,45.6,25,17,1.8,teal,1);
  for(let j=-2;j<=2;j++)tape(j*4-1,-10,j*4+1,2,46.9,1.8,1,cream);
}
function striker({turn,ring}){
  turn([[-104,9],[-98,15],[-90,11],[-80,9],[-74,21],[-64,30],[-51,32],
    [-39,28],[-27,15],[-19,11],[43,8],[57,14],[67,10]],0xb47f42,'satin',20);
  turn([[-59,32.4],[-49,32.4]],brass);
  turn([[35,10],[42,11]],iron);
  turn([[-48,32.14],[-46,31.97]],bronze);
  turn([[-100,14],[-98,15.45]],bronze);
  turn([[-24,15],[-18,15]],bronze);
  ring(0,80,0,21,11,17,iron,24);
}
function minute({ring,panel,tape,disc}){
  // The upper blade is bent away from the axis, just past twelve.
  panel([[-11,-30],[11,-30],[8,41],[-8,41]],0,5,0x274559,1,'satin');
  panel([[-8,39],[8,39],[17,87],[6,98],[-5,88]],0,5,0x274559,.8,'satin');
  panel([[-20,85],[33,82],[8,127]],0,6.7,brass,.9,'satin');
  panel([[-7,88],[14,87],[8,114]],3.62,.68,0x274559,0,'satin');
  tape(0,2,0,40,3,2.2,1,brass);tape(0,40,7,88,2.95,2.2,1.2,brass);
  // Brass counterpoise and a pierced collar at the pivot. Keep the blue
  // point long enough for the broken bend to register from above.
  ring(0,-44,0,26,13,7,0x274559,24);
  ring(0,-44,3.72,25,20,1.1,brass,24);
  ring(0,0,0,26,19,6,brass,20);
  tape(-24,0,24,0,0,6,4,0x274559);
  ring(0,-44,3.75,16,13,1.1,brass,24);
  disc(0,0,1,16,9,brass);disc(0,0,6.2,10,2.5,iron);disc(0,0,8,5,2.4,brass);
}
function echoTape({box,ring,disc,panel}){
  box(0,0,0,101,64,10,ink,4);
  box(0,5,5,92,46,1.7,0xcf8c2d,3);
  box(0,15,6,85,14,1.2,cream,1);
  box(0,-3,6,79,21,2,iron,4);
  box(0,-3,7.4,23,10,1.2,0x618488,1,'glass');
  box(-5,-3,8.1,6,9,.6,0x713d2e);
  for(const s of sides){
    disc(22*s,-3,7,10,2,ink);ring(22*s,-3,8,7.9,4.5,1.6,nickel,12);
    for(const y of [-27,27])disc(s*46,y,5.8,1.6,1.7,steel,'satin',8);
  }
  for(const x of [12,19,26])box(x,15,6.89,3,10,1,red);
  // The recording index sits beside the three pulse marks.
  for(let j=0;j<6;j++)box(-33+j*5,16,6.82,j%2?1.5:3.4,6,1,ink);
  panel([[-36,-31],[36,-31],[31,-20],[-31,-20]],6.1,3,iron,.7);
  for(const s of sides)disc(25*s,-26,8,2.7,1,ink,'rubber',8);
}
function canteen({turn,box,tape,cable}){
  turn([[-75,39,19],[-70,54,25],[-61,58,28],[35,58,28],[53,47,23],[62,21,15]],green,'polymer',20);
  turn([[59,21,14],[66,19,13]],steel);
  turn([[65,23,16],[84,23,16],[87,20,14]],brass);
  for(const x of [-1,1])tape(x*6,69,0,81,16,2.4,1,bronze);
  box(0,74,16.2,8,1.8,1.4,bronze);
  cable([[18,70,0],[50,67,0],[65,49,0],[57,17,0]],4,umber,'cloth');
  turn([[-24,58.9,29],[5,58.9,29]],umber,'cloth',20);
  box(0,-10,29,31,26,4,brass,3,'satin');box(0,-10,32,22,16,3,umber,1,'cloth');
  box(0,-10,34,3,21,2,brass);
  for(const s of sides)box(36*s,-10,23.4,5,26,4,bronze,0,'cloth');
}
function microphone({turn,cable,box,tape}){
  turn([[-54,13],[32,16],[38,19]],iron);
  turn([[35,19],[43,24],[61,25],[71,21],[77,11],[78,5]],steel,'satin',20);
  for(let j=0;j<6;j++){
    const y=43+j*4,r=j<5?26.19:25.19;
    turn([[y,r],[y+1.76,r]],ink,'rubber',20);
  }
  turn([[49.51,27],[54,27]],nickel,'satin',20);
  for(const s of sides)box(14*s,54,21.8,2.8,27,3.4,iron,.7);
  turn([[-42,19],[-35,21],[-4,18],[20,22],[27,17]],0x9d8554,'cloth');
  for(let j=0;j<3;j++)tape(-17,-32+j*15,15,-18+j*15,19,6,5,0x79633a,'cloth');
  turn([[-11,21],[-4,21]],0x5a3721,'cloth');
  box(0,32,16,10,7,3,red,1);
  cable([[0,-51,0],[0,-68,0],[-9,-75,0],[-27,-75,0],[-38,-67,0],[-43,-26,0],
    [-52,-19,0],[-62,-24,0],[-65,-38,0],[-63,-55,0]],3,ink);
  box(-63,-56,0,11,21,11,iron,1,'satin');box(-63,-70,0,4,11,4,brass);
}
function plateNegative({box,disc,panel,tape}){
  box(0,0,0,103,78,3.6,0x7fbac6,2,'glass');
  box(0,0,2,96,71,.6,0x1b2d46,1,'glass');
  box(27,16,2.48,22,30,.4,steel,1);
  box(27,16,2.8,18,26,.35,0x365077,0,'glass');
  function person(x,y,z,r){
    box(x,y-1.92*r,z,r*2.63,r*1.86,.65,0x83adb8,r*.55);
    disc(x,y,z+.12,r,.86,0xbfd7cf,'glass',10);
    for(const s of sides)tape(x+r*s*.64,y-r*1.24,x,y-r*2.14,z+.38,1.44,.27,0x44627d,'glass');
  }
  person(27,21,3.21,3.8);
  for(const [x,y] of [[-37,3],[-23,12],[-7,14],[9,6],[34,-4]])person(x,y,2.57,5.6);
  panel([[-41,-27],[43,-27],[24,-9],[-22,-9]],2.96,.84,0x6189a0,0,'glass');
  for(const x of [-23,-5,15])box(x,-15,3.55,10,2,.5,nickel,.5);
}
function ribbon({box,disc,ring,tape}){
  // One black/red ribbon, wound onto two slotted Bakelite flanges.
  tape(-29,26,32,6,0,10,2,ink,'cloth');tape(-29,19,32,-1,.35,6,2,red,'cloth');
  for(const s of sides){
    const x=s*29,y=-s*10;
    disc(x,y,-8,24,2.4,ink);
    disc(x,y,-3,22,8,red,'cloth');disc(x,y,4,22,7,0x372c3e,'cloth');
    disc(x,y,8,24,2,iron);ring(x,y,9.45,24,21,1.4,ink);
    for(let j=0;j<5;j++)disc(x+14*Math.cos(tau*j/5),y+14*Math.sin(tau*j/5),9.5,4,1.6,ink,'rubber',8);
    ring(x,y,10,7,3,3,brass,12);
  }
  box(0,13,0,4,18,10,brass,1);
  tape(-44,-5,-23,-29,-5,9,2,ink,'cloth');
  tape(-39,-4,-18,-28,-4,6,2,red,'cloth');
}
function rollCall({ring,disc,box,tape}){
  disc(-8,4,-7,53,2,steel);
  disc(-8,4,0,48.4,13,0x523327,'rubber',24);
  ring(-8,4,7.4,53,46,2.8,nickel,28);
  for(let j=0;j<3;j++){
    const a=tau*j/3+.36;
    tape(-8,4,-8+48*Math.cos(a),4+48*Math.sin(a),7.55,16,2.8,nickel);
  }
  disc(-8,4,9.35,20,3.5,0x38698a);disc(-8,8,11.38,5,1.4,ink);
  for(const y of [-3,-8,-13])box(-13,y,11.37,6,1.62,.9,cream);
  box(-10,-8,11.42,1.65,11,.9,cream);
  for(const s of sides)box(-3+3*s,-8,11.42,1.65,11,.9,cream);
  for(const y of [-3,-13])box(-3,y,11.37,6,1.61,.9,cream);
  tape(-12,-44,34,-44,0,2,11,0x533628,'rubber');
  tape(34,-44,59,-30,0,2,11,0x533628,'rubber');
  tape(58,-31,64,-25,0,7,11,red);
}
function runoff({turn,box,tape}){
  // Faceted jam jar with the fines separated at the foot of the sample.
  turn([[-51,30],[-47,35],[-40,36]],0x779692,'glass',20);
  turn([[-40,36],[-30,36]],0x66533d,'cloth',20);
  turn([[-30,36],[16,36]],0x768383,'glass',20);
  turn([[16,36],[24,36],[30,34],[35,30],[41,31]],0x9cc4c1,'glass',20);
  turn([[35,32],[38,32]],nickel);
  turn([[39,35],[50,35],[52,33]],red,'satin',20);
  turn([[39,35.7],[41,35.7]],bronze);
  for(let i=-4;i<=4;i++){
    const u=i*6;box(u,46,Math.sqrt(35**2-u**2),1.6,7,1.7,0xd66242);
  }
  tape(-21,-10,21,-2,35.2,21,3.8,cream,'cloth');
  tape(-15,-7,3,-3,37.63,2.7,1.7,iron);
  tape(8,-9,13,3,37.63,3,1.7,teal);
}
const builders={
  'proof-airtag':oxygen,'proof-bellwire':pull,'proof-cartridge':filter,
  'proof-clapper':striker,'proof-clockhand':minute,'proof-echo':echoTape,
  'proof-flask':canteen,'proof-mic':microphone,'proof-negative':plateNegative,
  'proof-ribbon':ribbon,'proof-rollcall':rollCall,'proof-runoff':runoff
};
export function jobObjectModel(id){
  if(!Object.hasOwn(builders,id))return null;
  if(!cache.has(id)){
    const kit=tools();
    builders[id](kit);
    cache.set(id,kit.faces);
  }
  return cache.get(id);
}

// Pack artwork uses the same material boundaries, fittings and dominant
// shapes. Leave the bottom edge free for the evidence tab on numbered finds.
export function jobObjectArt(g,d,w,h){
  if(!d||!Object.hasOwn(builders,d.id))return false;
  const black='#111e29',ivory='#fff0cd',rust='#98401f',scarlet='#d6442d',mint='#98dfcb';
  function wash(x,y,a,b,...inks){
    const t=g.createLinearGradient(x,y,a,b);
    inks.forEach((ink,i)=>t.addColorStop(i/(inks.length-1),ink));
    return t;
  }
  function rect(x,y,u,v,c,r=0){g.fillStyle=c;g.beginPath();g.roundRect(x,y,u,v,r);g.fill();}
  function path(c,n,...p){
    g.beginPath();
    for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);
    if(n){g.lineWidth=n;g.strokeStyle=c;g.stroke();}
    else{g.closePath();g.fillStyle=c;g.fill();}
  }
  function dot(x,y,r,c,n=0,a=0,b=tau){
    g.beginPath();g.arc(x,y,r,a,b);
    if(n){g.strokeStyle=c;g.lineWidth=n;g.stroke();}
    else{g.fillStyle=c;g.fill();}
  }
  function text(t,x,y,n,c,width){
    g.fillStyle=c;g.font='900 '+n+'px monospace';g.textAlign='center';g.fillText(t,x,y,width);
  }
  function rotate(angle){g.translate(50,50);g.rotate(angle);g.translate(-50,-50);}
  const chrome=(x,r)=>wash(x-r,0,x+r,0,'#4a616e','#e1ebe3','#8da8b0','#394e5e','#93a8b3');
  const gold=(x,r)=>wash(x-r,0,x+r,0,'#935527','#ffe9a8','#d99746','#80502c','#ffcc72');
  const zinc=wash(18,18,75,86,'#819392','#f2efe1','#818f94','#3b5062','#b0c5c3');
  const paper=wash(9,7,72,85,'#fff8dc','#eacc94','#b6804a');
  g.save();g.scale(w/100,h/100);g.lineJoin='round';g.lineCap='round';
  g.save();
  if(!d.serial){g.translate(2,2);g.scale(.96,.96);}
  if(d.serial){g.translate(8,1);g.scale(.81,.77);}
  switch(d.id){
    case 'proof-airtag': {
      rotate(.32);
      dot(50,15,12,black,5);dot(50,15,12,zinc,3);
      path(black,0,22,36,36,19,64,19,78,36,78,91,22,91);
      path(zinc,0,23,35,36,18,64,18,77,35,77,89,23,89);
      path(wash(26,24,68,80,'#60b99d','#117b7c','#0c4854'),0,26,36,38,21,62,21,74,36,74,86,26,86);
      dot(50,27,5,gold(50,5));dot(50,27,2.6,black);
      path('#eaf5e9',2.1,48,26,46,21,47,18);
      text('O',44,59,32,ivory,28);text('2',62,63,18,ivory,13);
      rect(26,65,48,3.7,'#f3bc54');
      path(ivory,4.4,39,74,50,82,61,74);
      for(const x of [30,70])dot(x,81,1.4,zinc);
      break;
    }
    case 'proof-bellwire': {
      rotate(-.32);
      for(let j=0;j<3;j++){
        g.save();g.translate(49-j,29+j);g.scale(1,.75);
        dot(0,0,32-5*j,black,5.5);dot(0,0,32-5*j,zinc,3.7);
        dot(0,0,32-5*j,'#e3eedf',1.4,3.54,5.18);g.restore();
      }
      path(black,5,39,41,50,50,50,58);
      path(zinc,3,39,41,50,50,50,58);
      path(black,4,27,24,14,21,11,36);
      path('#b5c6c6',2.2,27,24,14,21,11,36);
      rect(17,23,17,9,rust,2);rect(17,24,17,5,'#e65c3d',1);
      const handle=[39,50,61,50,57,62,59,70,66,80,65,86,58,93,42,93,35,86,34,80,41,70,43,62];
      path(black,3,...handle,39,50);
      path(wash(34,0,66,0,'#754026','#ffb958','#bd6728','#673416','#be6a2a'),0,...handle);
      rect(39,48,22,9,gold(50,11),2);
      for(const y of [57,76,81,87])path('#592811',1.8,38+(y<76?3:0),y,62-(y<76?3:0),y);
      path('#ffd186',1.4,47,60,46,70,42,76);
      break;
    }
    case 'proof-cartridge': {
      rotate(.093);
      const bag=[22,8,78,8,79,20,89,30,88,81,79,90,21,90,12,81,11,30,21,20];
      path(black,3,...bag,22,8);
      path(wash(11,0,89,0,'#a8743e','#f8ddb1','#dbb27d','#ad7447','#ce9a5d'),0,...bag);
      rect(21,7,58,9,paper,1);
      for(let x=23;x<79;x+=4)path('#a97447',1.3,x,8,x,14);
      for(const x of [20,28,71,78])path('#8d5b35',1.1,x,17,50+(x-50)*1.3,30);
      path('#fff1cc',1.2,17,30,28,18,44,22);
      rect(42,10,16,24,'#bc3724',1);dot(50,26,8.7,'#982d22');dot(50,25,6.3,'#e3542b');
      path(ivory,2,46,25,49,28,54,21);
      rect(12,36,76,40,wash(12,0,88,0,'#b79660','#fffbea','#eee0b5','#b99369'));
      for(const y of [37,70])rect(12,y,76,5,'#216d73');
      rect(30,45,40,22,'#1e4d53',3);
      for(let x=36;x<68;x+=6)path(mint,3,x-1,62,x+1,50);
      path('#84512b',2,14,80,26,87,74,87,86,80);
      break;
    }
    case 'proof-clapper': {
      rotate(.57);
      dot(50,15,11,black,7.5);dot(50,15,11,zinc,5.4);
      dot(50,15,11,ivory,1.2,2.1,4.4);
      rect(43,23,14,15,gold(50,7),4);
      path(black,2.7,43,31,57,31,59,66,41,66,43,31);
      path(gold(50,8),0,43,31,57,31,59,66,41,66);
      rect(42,33,16,4,'#4a3123',1);rect(41,55,18,5,gold(50,9),2);
      rect(41,83,18,12,gold(50,9),4);rect(42,88,16,2,rust);
      dot(50,73,17.8,black);
      dot(50,73,16.8,wash(35,61,62,83,'#753e20','#fff1b9','#cb813c','#68361a','#c58a47'));
      rect(33,71,34,6,gold(50,17),2);
      path('#ffdf8a',1.3,35,71,65,71);
      dot(45,65,2.6,'#fff5cb');
      break;
    }
    case 'proof-clockhand': {
      rotate(.68);
      dot(50,83,12.5,black,7.5);dot(50,83,12.5,'#416077',4.8);dot(50,83,10.5,'#ecc06c',1.4);
      path(black,4.3,44,73,46,43,49,19,57,19,54,43,56,73);
      path('#34536a',0,44,73,46,43,49,19,57,19,54,43,56,73);
      path('#ffe0a4',2.3,50,70,50,43,54,18);
      path('#51341f',3,41,25,57,1,64,26,41,25);
      path(gold(53,12),0,41,25,57,1,64,26);
      path('#fff5c9',1.3,45,23,56,5);path('#274559',0,46,22,56,8,60,23);
      dot(50,62,10.6,black);dot(50,62,9.3,gold(50,9));dot(50,62,5.5,black);dot(50,62,2.8,zinc);
      break;
    }
    case 'proof-echo': {
      rotate(-.107);
      rect(5,22,90,60,black,5);rect(5,19,90,59,zinc,5);rect(6,20,88,57,'#24333e',4);
      rect(10,23,80,40,wash(13,21,84,64,'#ffcf63','#d98427','#994725'),3);
      rect(14,26,72,13,ivory,1.6);
      text('ECHO',32,36,11,black,30);
      for(const x of [59,66,73])rect(x,28,3,9,scarlet);
      rect(15,40,70,20,'#394c59',9);rect(17,41,66,17,black,8);
      for(const x of [30,70]){
        dot(x,49,7.4,ivory);dot(x,49,4.3,black);
        for(let j=0;j<6;j++)dot(x+4*Math.sin(j*tau/6),49+4*Math.cos(j*tau/6),1.1,ivory);
      }
      rect(42,45,16,8,'#87a2a5',1);rect(44,45,5,8,'#563327');
      path('#41505b',0,17,77,23,65,77,65,83,77);
      for(const x of [27,73])dot(x,71,3,black);
      for(const x of [10,90])for(const y of [24,72])dot(x,y,1.5,chrome(x,2));
      break;
    }
    case 'proof-flask': {
      rotate(-.18);
      path(black,6,57,14,76,18,85,29,81,44);path('#a3693c',4.3,57,14,76,18,85,29,81,44);
      rect(37,12,26,14,zinc,2);
      const bottle=[37,19,63,19,76,26,81,36,81,80,75,91,26,91,19,80,19,36,24,27];
      path(black,3,...bottle,37,19);
      path(wash(19,0,81,0,'#344232','#99a579','#536943','#314630','#6a7750'),0,...bottle);
      path('#cacf94',2,24,49,24,36,30,27,40,23);
      rect(35,6,30,13,gold(50,15),3);
      for(let x=37;x<65;x+=3)rect(x,7,.9,4,rust);
      text('A',50,17,10,black,12);
      rect(19,52,62,18,wash(19,0,81,0,'#4d3324','#a47446','#704524','#56331d'),1);
      for(let x=22;x<80;x+=5)for(const y of [55,67])rect(x,y,2.7,.8,'#e4b37b');
      rect(40,53,20,16,gold(50,10),2);rect(43,56,14,10,'#54311d',1);rect(49,54,2.5,14,gold(50,3));
      for(const x of [27,70])rect(x,51,4,20,'#b37a43');
      path('#bad297',1.7,25,74,27,82,32,85);
      break;
    }
    case 'proof-mic': {
      rotate(.33);
      const lead=[57,77,53,91,36,92,30,85,30,65,24,59,17,61,16,76];
      path(black,5.8,...lead);path('#89999b',2.4,...lead);
      rect(13,73,7,12,zinc,2);rect(15,84,3,6,'#d5b770');
      rect(45,28,24,53,black,6);
      rect(44,38,26,38,chrome(57,13),5);
      rect(39,7,36,35,black,15);rect(40,7,34,32,chrome(57,17),14);
      for(let i=0;i<6;i++){
        const y=12+i*4,r=i===0?9:i===1?13:15;
        path('#172938',2.2,57-r,y,57+r,y);
      }
      rect(39,21,36,3.6,chrome(57,18),1);rect(43,36,28,4,zinc,1);
      rect(53,40,8,6,scarlet,1);
      path('#554322',0,38,46,74,44,71,59,73,77,45,80,39,72,42,62);
      path(wash(40,0,78,0,'#806335','#e8bf74','#9e7d43','#503d26'),0,39,45,73,45,70,58,72,75,45,78,40,72,43,60);
      for(let j=0;j<3;j++)path('#70512b',2.6,43,57+j*8,68,47+j*8);
      rect(41,57,31,5,'#452a1a',1);rect(43,58,28,1,'#ba8852');
      break;
    }
    case 'proof-negative': {
      rotate(-.103);
      rect(6,16,88,69,black,2);rect(6,14,88,68,zinc,2);
      rect(9,17,82,62,wash(10,19,88,75,'#122439','#51748a','#142337'),1);
      rect(64,21,20,25,'#a8c9c7');rect(66,23,16,21,'#243953');
      const sitter=(x,y,r)=>{
        rect(x-r*1.32,y+r*.98,r*2.64,r*2.18,'#a3c5c6',r*.76);
        dot(x,y,r,'#d0ebe2');
        path('#67889c',r*.23,x-r*.55,y+r*.56,x+r*.24,y+r*.59);
        path('#537587',r*.37,x-r*.6,y+r*1.26,x,y+r*2.1,x+r*.52,y+r*1.32);
      };
      sitter(74,31,3.8);
      for(const [x,y] of [[18,47],[31,38],[44,35],[57,42],[78,52]])sitter(x,y,5.6);
      path('#263953',0,14,72,34,56,71,56,86,72);path('#82afbb',0,15,70,34,54,71,54,86,70);
      for(const x of [34,47,62])rect(x-4,59,9,2.5,'#d8f0e4',1);
      path('#e1fffa73',1.4,12,29,23,20);path('#c1eeeea3',1.2,15,34,29,22);
      for(const x of [14,87])dot(x,74,1,'#e0ddd6');
      break;
    }
    case 'proof-ribbon': {
      path(black,11,27,28,76,45,72,73,27,53,31,33);
      path('#c12439',5,27,31,76,48,72,76,27,56,31,36);
      path(black,12,21,49,29,67,49,78);path('#d63641',6,18,50,26,70,47,81);
      for(const [x,y] of [[28,39],[72,56]]){
        dot(x,y+4,22.5,black);dot(x,y+2,22,'#9e2229');dot(x,y,22,black);
        dot(x,y,20.3,wash(x-21,y-20,x+16,y+22,'#78828c','#243241','#0d151d'));
        dot(x,y,17.4,'#13202a',1.8);
        for(let i=0;i<5;i++){
          const a=tau*i/5,u=x+12*Math.sin(a),v=y+12*Math.cos(a);
          dot(u,v,3.7,'#0b1018');dot(u,v,3.8,'#798792',.94,0,2.8);
        }
        dot(x,y,7,black);dot(x,y,5.5,gold(x,5.5));dot(x,y,2.7,black);
      }
      path('#e5b36f',2.5,47,46,50,38);
      break;
    }
    case 'proof-rollcall': {
      rotate(-.103);
      path(black,5,28,75,70,87,90,77);path('#a9744c',3.4,28,75,70,87,91,77);
      path(scarlet,5.3,84,81,91,75);
      dot(45,46,39,black);dot(45,43,39,zinc);dot(45,43,34.8,black);
      dot(45,43,33,'#563727');
      for(let r=22;r<33;r+=2.8)dot(45,43,r,'#866045',.84);
      for(let j=0;j<3;j++){
        const a=j*tau/3+.36;
        path(zinc,12,45,43,45+32*Math.cos(a),43-32*Math.sin(a));
      }
      dot(45,43,17,zinc);dot(45,43,15,'#2e5577');dot(45,39,4.4,black);dot(45,39,3.8,ivory,1.1);
      text('30',45,54,12,ivory,19);
      dot(45,43,37.2,'#fffef2',1.1,3,5.52);
      break;
    }
    case 'proof-runoff': {
      rotate(.093);
      rect(19,19,62,75,black,13);
      rect(20,19,60,73,wash(20,0,80,0,'#526769','#cdeae3','#729595','#afccc8','#52696b'),12);
      rect(24,27,52,61,'#334646',9);
      rect(25,29,50,57,wash(25,27,25,83,'#abc5bd','#758f91','#596764','#47352d'),8);
      path('#8c714e',0,25,71,34,73,40,71,56,74,66,72,75,72,73,83,63,86,33,86,26,82);
      for(let x=31;x<=69;x+=5)dot(x,79+Math.cos(x)*4,1.3,'#543d31');
      path('#e6f4e1',1.4,26,37,45,39,74,36);
      rect(23,17,54,9,zinc,4);
      rect(20,8,60,15,black,3);rect(20,7,60,13,wash(20,0,80,0,'#9e271a','#f47743','#ba3324','#732119','#d75c38'),3);
      for(let x=23;x<80;x+=5)rect(x,9,1.8,8,'#782116');
      path('#d4fff4aa',3,28,31,28,66);path('#d4fff488',1.4,71,44,71,67);
      rotate(-.27);rect(31,44,40,21,ivory,1);text('Q',40,60,18,'#304451',14);
      for(let j=0;j<3;j++)rect(50,48+j*4,12+j,1.4,'#46676d');
      rect(66,44,3,21,'#258077');
      break;
    }
  }
  g.restore();
  if(d.serial){
    rect(28,68,67,27,'#0d151d',5);
    rect(30,69,63,23,d.serial>=20?'#ffa669':'#ffd07c',4);
    rect(32,70,58,2,ivory);dot(36,81,3,black);
    text('EV '+String(d.serial).padStart(2,'0'),65,87,17,black,50);
  }
  g.restore();
  return true;
}
