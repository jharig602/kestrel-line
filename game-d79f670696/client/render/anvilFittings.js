import {mill} from './surveyFittings.js';

export const anvilSupply={
  'fit-twin-gate-scope':twinGate, 'fit-sidetrack-canted-sight':sidetrack,
  'fit-narrow-cut-light':narrowCut, 'fit-vantage-variable':vantage,
  'fit-reed-adjustable':reed, 'fit-wye-compensator':wye
};
export const anvilMods={'mod-baffle':baffle,'mod-hush':hush,'mod-halo':halo,'mod-willow':willow};
const black=0x23282c,ink=0x12191f,iron=0x3a4954,steel=0x627077;
const silver=0x9ca7a6,bronze=0x996944,brass=0xd0a264;

// Two independent optical paths. Keep both surfaces behind their own
// retaining rims. The short upper tube looks over the objective bell.
function twinGate(t,L,c,a){
  const {turn}=mill(t),{box,stud}=t;
  turn([[-26.9,8.25],[-25.71,11.43,steel],[-23.8,11.43,ink],[-20.11,12.06,c],
    [-15.41,12.06,black],[-13.94,10.48,steel],[-10.61,9.78,c],[-9.33,10.66,black],
    [-5.42,10.66,iron],[-4.53,9.28,steel],[18.22,9.28,c],[21.41,11.23,iron],
    [25.86,11.23,black],[35.21,14.79,c],[40.27,14.79,iron],[41.47,15,a],
    [42.51,15,ink],[43.57,14.32,steel],[51.83,14.32,c],[52.3,13.87,iron],
    [52.3,12.74,silver],[50.27,11.85,ink],[47.72,11.85,black]],
    {y:23.5,n:t.compact?8:12,lenses:{0:[0x276376,8.25],1:[0x64bdce,11.85]}});
  // Relief flats between the bells clear both sightlines without moving glass.
  const split=t.faces.length;
  for(const p of new Set(t.faces.flatMap(f=>f.pts))){
    if(p[1]>35.35)p[1]=35.35+.095*(p[1]-35.35);
  }
  turn([[3.47,4.31],[4.9,6.18,steel],[9.32,6.18,black],[10.36,5.77,silver],
    [22.18,5.77,iron],[26.51,7,c],[29.4,7,black],[30.31,6.82,a],[36.11,6.82,black],
    [37.33,6,steel],[35.32,5.53,ink]],{y:41.5,n:t.compact?8:12,lenses:{1:[0xe4a149,5.53]}});
  for(const p of new Set(t.faces.slice(split).flatMap(f=>f.pts))){
    if(p[1]<35.97)p[1]=35.97-.11*(35.97-p[1]);
  }
  box(9,0,0,59,9,21.78,black,1.52);
  box(8.74,4.12,0,54.13,3.45,22.36,steel,.83);
  for(const x of [-7.5,20.63]){
    box(x,11.36,0,10.49,14.32,18.72,iron,1.81);
    box(x+.61,33.13,0,8.74,8.31,9.55,black,1.49);
    stud(x,.43,10.77,3.38,steel);
    box(x,.43,13.25,4.3,.77,.37,ink);
  }
  box(8.81,34.11,0,22.3,4.39,12.87,iron,1.22);
  stud(8.37,22.71,10.84,5.44,steel);
  stud(8.37,22.71,12.36,4.73,c);
  box(8.37,22.71,14.84,5.71,1,.31,a);
}

// Offset optical axis with an open, diagonal mounting shoe.
function sidetrack(t,L,c,a){
  const {turn}=mill(t),{box,stud,tape}=t;
  turn([[-11.91,6.38],[-10.42,8.34,steel],[-5.17,8.34,ink],[-4.62,9.44,iron],
    [-2.48,9.44,c],[-1.17,8.74,black],[12.67,8.74,iron],[17.73,11.3,c],
    [21.39,11.3,black],[22.34,10.81,steel],[24.41,10.81,a],[25.92,10.33,black],
    [33.27,10.33,c],[35.5,9.71,steel],[35.5,9.27,black],[33.21,8.69,ink]],
    {y:23,z:16,n:t.compact?8:12,lenses:{0:[0x71441e,6.38],1:[0xdb894b,8.69]}});
  box(9,0,0,53,9,21.17,black,1.42);
  box(8.53,3.4,0,48.1,3.41,23,iron,.86);
  for(const x of [-5.43,14.67]){
    const quad=[[4.07,2],[4.07,11.32],[14.47,21.24],[19.56,12.58]].map(([v,w])=>[x,v,w]);
    const back=quad.map(([u,v,w])=>[u+6.87,v,w]);
    t.join(quad,back,iron,'satin');
    t.face(quad,steel);t.face(back.reverse(),iron);
    stud(x+.79,-.54,10.4,3.24,steel);
  }
  box(5.66,31.42,16,11.21,5.73,11.38,iron,1.44);
  box(5.66,34.01,16,8.12,2.26,9.68,black,.87);
  for(let j=0;j<3;j++)tape(2.61+2.84*j,20.48,3.62+2.84*j,25.23,24.96,1.47,.83,c);
}

// Vantage variable scope. Tapered objective bell, rear magnification
// collar and a separate marked elevation drum above the saddle.
function vantage(t,L,c,a){
  const {turn}=mill(t),{box,stud}=t;
  turn([[-31.1,9.77],[-31.1,12.23,black],[-29.43,13.37,iron],[-26.28,13.37,ink],
    [-25.31,13,steel],[-17.27,13,c],[-16.75,13.83,black],[-9.77,13.83,iron],
    [-8.87,12.42,a],[-7.36,11.17,steel],[-4.67,9.28,c],[15.21,9.28,c],
    [17.17,10.62,iron],[20.88,10.62,black],[22.41,9.66,steel],[30.12,9.66,c],
    [42.31,15.46,c],[45.48,15.46,black],[46.79,16,a],[47.86,16,black],
    [48.82,15.37,steel],[59.27,15.37,c],[60.1,14.48,iron],
    [60.1,13.11,steel],[57.85,12.64,ink],[54.23,12.64,black]],
    {y:24,n:t.compact?8:12,lenses:{0:[0x327477,9.77],1:[0xdb894b,12.64]}});
  turn([[29.72,6.72],[35.4,6.72,iron],[36.89,8.27,steel],[40.78,8.27,black],
    [41.47,7.76,silver],[42.42,8.31,black],[46.8,8.31,iron],[48,7.68,steel]],
    {axis:1,x:6.37,n:t.compact?8:12});
  box(9,0,0,60,9,22,black,1.73);
  for(const x of [-5.21,21.39]){
    box(x,10.14,0,11.13,13.91,17.62,iron,1.67);
    stud(x,.5,10.93,3.46,steel);
  }
  if(!t.compact)for(let i=0;i<5;i++)box(.93+i*2.72,44.37,8.23-.27*(i-2)**2,.78,i===2?3.38:1.91,.58,a);
  box(-13.81,37.36,2.43,4.18,7.84,5.57,iron,.81);
  stud(6.07,23.32,10.46,6.31,steel);
  stud(6.07,23.32,13.27,5.79,black);
  box(6.07,23.32,15.73,7.16,.92,.45,a);
}

// Focused field light. The tail clears the projecting belt boxes.
function narrowCut(t,L,c,a){
  const {turn}=mill(t),{box,stud}=t;
  turn([[-9,2.82],[-8.3,4.07,black,'rubber'],[-4.67,4.07,ink,'rubber'],[-3.67,3.68,steel],
    [1.68,3.68,black],[3.69,8.44,c],[5.13,8.44,iron],[6.11,7.78,steel],
    [22.36,7.78,c],[24.51,9.21,iron],[28.74,9.21,black],[32.46,12.24,c],
    [34.72,12.24,iron],[35.76,13.45,a],[37.74,13.45,black],[39.3,12.72,steel],
    [48.91,12.72,c],[51.2,11.74,steel],[51.2,11,black],[50.16,10.27,silver],
    [46.14,10.27,ink]],{n:t.compact?8:12,lenses:{1:[0xffefc7,10.27]}});
  box(12.65,5.72,0,22.87,7.91,15.78,black,1.25);
  box(13.27,9.76,0,21.63,3.94,19.11,steel,.83);
  box(13.47,11.48,0,17.78,2.33,14.6,iron,.81);
  box(13.24,.28,8.37,17.57,8.61,5.84,black,1.73);
  box(15.98,.49,11.21,11.97,4.8,1.24,c,1.33);
  stud(9.14,.12,12.78,4.25,steel);
  box(9.14,.12,15.27,5.43,.94,.46,ink);
  if(!t.compact)for(let j=0;j<4;j++)box(13.41+j*2.18,.32,11.77,1.15,3.18,.91,a,.27);
}

// Telescoping Reed. Short stocks have the same seven cheek ribs.
// Keep the original toe height as the rear strut changes angle.
function reed(t,L,c,a){
  const {turn}=mill(t),{box,stud,tape,panel}=t;
  const span=L*.525,reach=span-12;
  const toe=Math.min(-42,-37-6*reach/Math.hypot(reach,21));
  turn([[6,5.76],[12.41,6.72,iron],[span,6.72,black],[span+1.71,6.15,steel],
    [L-14.33,6.15,iron],[L-13.93,7,steel],[L-10.86,7,black],
    [L-9.34,6.44,steel],[L+1,6.44,iron]],{y:-5,n:t.compact?8:12});
  box(5.62,(toe+1)*.5,0,10.38,1-toe,23.63,black,3.21,'rubber');
  for(let i=0;i<5;i++)box(1.12,-5.21-i*7.52,0,4.24,2.41,26,iron,.76);
  panel([[9.61,-39.44],[16.77,-39.44],[24.33,-12.36],[21.73,.52],[10.37,-.41]],0,22.03,a,1.03);
  tape(15.61,-35.49,span+3.5,-12.24,0,8.12,17.61,iron);
  tape(18.52,-34.17,span+1.15,-13.52,0,2.13,18.22,c);
  box(14+span*.5,-5.84,0,span,18.32,22.34,a,3.31);
  box(13+span*.5,5.28,0,span-3.34,12.44,24.73,c,3.51,'rubber');
  box(15.19+span*.5,-14.78,0,span*.51,6.84,17.89,black,1.42);
  for(let i=0;i<7;i++)box(19.87+i*(span-14)/6,3.31,0,2.14,8.48,25.27,iron,.77,'rubber');
  stud(17.73,-7.12,12.76,4.17,steel);
  box(17.73,-7.12,15.27,5.73,.87,.46,ink);
  box(span+.31,-6.64,11.43,12.17,4.16,1.24,steel,.83);
}

// Wye. Three open side windows with swept Y-shaped ribs and bright edges.
function wye(t,L,c,a){
  const {turn}=mill(t),{box,tape}=t;
  turn([[0,8.73],[.98,10.84,iron],[2.48,10.84,ink],[3.61,13,steel],
    [8.41,13,iron],[9.27,11.74,bronze],[10.61,11.74,black],[11.48,12.43,c],
    [13.87,12.43,c],[13.87,6.72,iron],[37.31,6.72,black],[37.31,11.33,iron],
    [38.51,12.35,steel],[41.84,12.35,c],[45,10.81,iron],[45,6.04,silver],[42.11,5.42,ink]],{n:t.compact?8:12});
  for(const side of [-1,1]){
    box(25.31,side*9.1,0,25.47,5.57,15.43,iron,1.46);
    tape(24.44,-9.13,24.44,-.44,side*8.65,4.14,5.59,c,'satin');
    tape(24.69,-1.83,18.68,9.11,side*8.47,3.73,5.62,c,'satin');
    tape(24.33,-1.61,31.37,9.26,side*8.46,3.74,5.61,c,'satin');
    tape(24.38,-1.49,24.38,-7.47,side*11.32,1.38,.47,bronze,'satin');
  }
}

// The following legacy slots use the receiver drawing tools. The low
// detail version keeps its silhouette while omitting micro ridges.
function baffle(t){
  const {turn}=mill(t);
  const rings=[];
  for(let j=0;j<4;j++){
    const x=6.38+8.12*j;
    rings.push([x,12.71,black],[x+1.24,15,steel],[x+4.68,15,iron],[x+5.78,12.71,ink]);
  }
  turn([[-.12,8.79],[.72,11.34,steel],[3.81,11.34,black],[5.61,12.71,iron],...rings,
    [38.46,12.71,black],[39.83,13.88,steel],[42.54,13.88,bronze],
    [43.27,13.91,brass],[45.28,13.91,bronze],[46.31,13.11,black],
    [49.66,13.11,iron],[51.21,11.53,steel],[51.21,7.11,black],[48.79,5.52,ink]]);
}
function hush(t){
  const {turn}=mill(t);
  turn([[-.12,8.56],[.98,10.57,iron],[4.31,10.57,steel],[5.47,12,black],
    [8.46,12,iron],[9.47,11.14,bronze],[10.69,11.14,brass],[11.89,10.39,steel],
    [17.38,10.39,black],[18.39,11.36,iron],[42.78,11.36,0x627582],
    [43.56,10.89,steel],[45.27,10.89,ink],[46.29,11.45,iron],[51.18,11.45,black],
    [52.19,11.72,steel],[55.26,11.72,iron],[57.21,10.49,black],
    [57.21,6.53,steel],[56.43,5.79,ink],[54.47,5.79,black]]);
  for(const side of [-1,1]){
    t.box(22.31,-2.68,14.41,5.37,.74,iron,side*11.17);
    t.box(23.91,-.74,8.77,1.26,.32,silver,side*11.52);
  }
  if(t.studio)for(let j=0;j<3;j++)t.tube(12.27+j*1.76,0,.79,10.74,iron);
}
function halo(t){
  const {turn}=mill(t),{box,stud}=t;
  turn([[-15.57,11.16],[-16.51,12.11,ink],[-16.51,15.44,steel],
    [-14.91,16.28,iron],[-11.33,16.28,black],[-9.72,14.46,bronze],[-7.96,14.46,brass],
    [-6.63,13.98,iron],[7.91,13.98,iron],[9.72,16.67,steel],[12.87,16.67,black],
    [13.83,18,brass],[16.52,18,bronze],[18.74,17.32,iron],
    [20.59,17.32,black],[21.62,16.49,steel],[21.62,15.24,black],
    [19.13,13.77,ink]],{y:24,lenses:{0:[0x72491c,11.16],1:[0xde8336,13.77]}});
  box(-22,-.4,44,7.81,22.68,black);
  box(-16.37,4.62,32.74,9.52,18.22,iron);
  stud(-.31,24,18.82,5.73,black);
  box(-3.62,23.41,6.61,1.08,38,steel);
  if(t.studio)for(let i=0;i<4;i++)box(-12.12+i*7.24,1.67,3.18,1.74,22.98,steel);
}
function willow(t){
  const {turn}=mill(t);
  turn([[-.12,8.02],[.72,9.33,steel],[9.42,9.33,iron],[10.83,10.76,bronze],
    [13.68,10.76,black],[15.31,12.5,steel],[17.78,12.5,ink],[18.42,11.72,bronze],
    [37.9,11.72,0x826343],[39.72,12.41,iron],[42.52,12.41,black],
    [43.84,11.32,steel],[45.74,11.32,brass],[48.69,11.32,bronze],
    [50.81,10.33,iron],[54.91,10.33,steel],[56.21,9.46,black],
    [56.21,7.98,silver],[53.61,7.41,ink]]);
  if(t.studio){
    for(let i=0;i<16;i++){
      const angle=i*Math.PI/8;
      const arc=(x,u,r)=>[x,r*Math.sin(angle+u),r*Math.cos(angle+u)];
      const rib=(x,d)=>[arc(x,d-.14,11.34),arc(x,d-.06,12.22),arc(x,d+.06,12.22),arc(x,d+.14,11.34)];
      const a=rib(18.16,0),b=rib(38.49,.18);
      for(let j=0;j<3;j++)t.faces.push({pts:[a[j],b[j],b[j+1],a[j+1]],color:j===1?bronze:iron,material:'satin'});
    }
  }
}
