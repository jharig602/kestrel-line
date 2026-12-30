// The rail frame is local to each fitting. Surface normals and lenses
// follow the same transform as the mounting hardware, including pistols.
import { mill } from './surveyFittings.js';

export const buskerSupply={
  'fit-busker-ring':busker, 'fit-porthole-flood':porthole,
  'fit-pivot-grip':pivot, 'fit-barge-lamp':barge,
  'fit-fuchsia-line':fuchsia, 'fit-skiff-palm-rest':skiff,
  'fit-pinpoint-glass':pinpoint
};
const ink=0x10171b,black=0x272b2e,iron=0x3a4449,steel=0x626d70;
const grey=0x839295,aluminium=0xb4bab7,bronze=0x98744e;
// A dial has one inlaid mark. Do not stack a plain screw slot
// behind the coloured index at the same depth.
function dial(t,x,y,z,r,c){
  t.stud(x,y,z-2.61,r,c);
}
function screw(t,x,y,z,r,c=steel){
  dial(t,x,y,z,r,c);
  t.box(x,y,z-.07,r*1.09,.52,.14,ink);
}

// Busker Ring. Open blue hoop with a gold front coating. The inset
// reverse pane, rubber windage wheel and chamfered shoe have separate rims.
function busker(t,L,c,a){
  const {turn}=mill(t),{box}=t;
  box(9,-.65,0,31,7.7,21,black,1.75);
  box(9,3.33,0,26.26,4.34,22.38,steel,1.05,'satin');
  box(8,4.12,0,11.73,4.47,13.64,iron,1.71);
  turn([[4.2,10.67],[3,11.26,black],[2.1,11.7,steel],[2.1,12.82,black],
    [2.98,13.41,iron],[5.11,13.41,c],[6.84,13.67,steel],[10.17,13.67,c],
    [11.04,13.58,c],[13.84,14,c],[14.46,14,a],[15.41,13.05,c],
    [15.41,11.76,black],[14.14,11.26,bronze],[13.97,11.06,black]],
    {n:24,y:18,lenses:{0:[0x576d7b,10.67],1:[0xdb894b,11.06]}});
  turn([[30.83,2.84],[31.74,3.26,steel],[32.36,2.9,iron]],{axis:1,x:8.44});
  // Keep the adjuster outside the rear glass, even at oblique angles.
  const wheel=Array.from({length:12},(_,i)=>[8.38+4.72*Math.cos(i*Math.PI/6),18+4.72*Math.sin(i*Math.PI/6)]);
  t.panel(wheel,12.84,2.1,iron,.44,'satin');
  box(8.38,18,13.94,1.3,4,.12,a);
  screw(t,1.5,-.5,12.78,2.17);screw(t,17,-.5,12.78,2.17);
}

// Porthole Flood. Brass-toned body, enamel saddle and a dished silver
// reflector surrounded by a pressure ring. Broad fins cool the lamp head.
function porthole(t,L,c,a){
  const {turn}=mill(t),{box}=t;
  box(8,6.2,0,28,9.1,16.88,a,2.26);
  box(8,9.33,0,22,3.68,17.22,black,.84);
  turn([[-9,6.83],[-8,8.36,iron],[-6,8.36,black],[-5.1,7.4,bronze],
    [15,7.4,c],[17,8.88,bronze],[20.8,10.28,steel],[22.7,11.45,a],
    [24.4,11.45,iron],[25.38,10.26,black],[31.25,10.26,iron],
    [32,10.94,steel],[36.13,10.94,c],[36.91,10.71,bronze],[39.2,10.71,steel],
    [39.2,9.92,black],[37.26,8.69,aluminium]],{n:16,lenses:{1:[0xffefc7,8.69]}});
  for(const x of [25.98,28.69])turn([[x,11.34],[x+1.33,11.34,grey]],{n:16});
  for(let i=0;i<3;i++)box(2.41+4.15*i,-.7,0,2.46,7.25,15.34,bronze,1);
  dial(t,7,4.11,13.5,4.13,steel);box(7,4.11,13.43,5.17,1.22,.14,a);
}

// Pivot Grip. A single tilted grip with an exposed cross hinge,
// compressed rubber folds and a metal plug in the bottom of the handle.
function pivot(t,L,c,a){
  const {box,tape}=t;
  box(15,.1,0,30,9.2,23,black,2.24);
  box(15,4,0,27,3,21.8,steel,.91);
  box(14,-7,0,25,15,20.92,c,4);
  const dist=Math.hypot(9,44);
  const toe=5-396/dist,bottom=-47-81/dist;
  tape(14,-8,5,-43,0,16.61,19.43,iron,'rubber');
  box(toe+9,bottom+4.47,0,18,8.94,21.27,black,2.99,'rubber');
  box(5,bottom+1.2,0,9.9,2.4,19,steel,1.12,'satin');
  for(let i=0;i<6;i++){
    const u=5.43-i*1.24,v=-13-i*5.41;
    tape(u,v,u+15.98,v-4.08,0,3.41,21.11,i===1?c:black,'rubber');
  }
  dial(t,14,-7,13.73,6.51,iron);screw(t,14,-7,14.5,4.3,a);
}

// Barge Lamp. A short rubber shock sleeve with orange rail locks,
// a flared bell and a rolled dark protective rim around warm glass.
function barge(t,L,c,a){
  const {turn}=mill(t),{box}=t;
  box(10.14,6,0,25.79,8.44,16.43,c,1.81);
  box(8.6,8.3,0,19,3.2,17.72,black,1.04);
  turn([[-9,6.28],[-8.34,8.36,black],[-4.55,8.36,a],[-3.77,7.62,grey],
    [9.81,7.62,iron],[11.63,9.23,steel],[15.32,9.23,c],[16.81,10.45,black],
    [23.44,10.45,a],[25.45,9.73,black],[28.96,9.73,steel],[29.42,10.22,c],
    [31.77,10.22,c],[33.2,9.76,black],[33.2,8.63,black],[31.62,7.9,aluminium]],
    {n:16,lenses:{1:[0xffefc7,7.9]}});
  for(let i=0;i<4;i++)box(-1.7+3.21*i,0,0,1.34,7.98,16.46,a,.61);
  dial(t,5.3,3.36,12.5,3.84,black);
  box(5.3,3.36,12.43,4.62,1.07,.14,c);
}

// Fuchsia Line. A low pressure pad, glimpses of pink through the
// side window and an inset pink diode rather than a bright painted housing.
function fuchsia(t,L,c,a){
  const {turn}=mill(t),{box}=t,pink=0xff68cc;
  box(4.5,3.53,-.4,20,11.3,16.2,iron,2.44);
  box(17.7,7.7,0,13.6,4.2,14.26,iron,1.27);
  box(7.8,8.1,0,22.47,3.8,14.64,c,1.1);
  box(5,7.1,0,13.4,3.87,16.33,black,1.16,'rubber');
  turn([[-9,4.37],[-8.42,5.74,black],[-4,5.74,steel],[-2.74,5.08,iron],
    [11.3,5.08,a],[13.43,6.45,steel],[16.73,6.45,black],[17.58,6,pink],
    [20.27,6,iron],[22.33,5.82,c],[23.2,5.46,black],[23.2,4.9,black],
    [21.54,4.74,bronze]],{n:16,lenses:{1:[pink,4.74]}});
  box(5.26,2,8.13,11.74,5.16,.5,black,1);
  box(5.26,2,8.29,6,1.52,.42,pink,.43,'glass');
  screw(t,16.23,5.62,8.5,2.13,grey);
}

// Skiff Palm Rest. A tapered two-piece saddle over a raked, open
// support and a bright rear lock. The angled shoe defines its limits.
function skiff(t,L,c,a){
  const {box,tape}=t;
  box(22.5,0,0,45,8,21.31,iron,1.77);
  box(22.5,3.82,0,40.92,3.36,22.74,steel,1.56);
  box(22.5,-8,0,44.91,11.67,22.39,c,3.62);
  tape(5,-10,41,-27,0,12,21,black,'rubber');
  tape(7,-10,40,-25.58,0,6,21.56,c);
  box(39.5,-17.8,0,10.77,23.95,24,c,3.06);
  box(40.5,-23.2,0,8.93,13.86,23.84,black,2.11);
  for(let i=0;i<4;i++){
    const x=8.23+i*7.03,y=-13.72-i*3.31;
    tape(x,y,x+2.45,y+5.18,0,1.87,22.17,steel);
  }
  screw(t,9.44,-6.37,14.5,4.52,a);screw(t,38,-9.43,13.68,3.23);
  const xmax=44+3*5/Math.hypot(5,10);
  box(xmax-1.54,-21,0,3.08,7.84,15,steel,1.45);
}

// Pinpoint Glass. Blued sight tube inside two copper collars. The
// forward rim is pulled back around the glass to expose the inner lip.
function pinpoint(t,L,c,a){
  const {turn}=mill(t),{box}=t;
  box(9,-.47,0,59,8.06,21.64,black,1.66);
  box(9,3.09,0,55,4.66,23,steel,1.62);
  for(const x of [-1,20]){
    box(x,7.21,0,10.17,8.33,14.72,a,2.28);
    screw(t,x,1.3,13.5,3.02);
  }
  turn([[-12.1,7.03],[-13.99,7.34,steel],[-13.99,8.21,ink],[-12.9,9.32,iron],
    [-8.47,9.32,c],[-7.3,8.14,black],[15.43,8.14,a],[17.6,9.18,steel],
    [20.33,10.77,c],[22.41,11,iron],[26.71,11,black],[27.34,10.43,steel],
    [28.25,10.11,c],[28.25,9.47,iron],[25.9,8.69,bronze]],
    {y:18,n:20,lenses:{0:[0x587274,7.03],1:[0x64bdce,8.69]}});
  turn([[25,3.86],[26.72,4.47,steel],[27.25,5.47,c],[29.6,5.47,a],[30.14,4.81,steel]],{axis:1,x:9});
  dial(t,8.74,18,12.54,4.47,iron);
  box(8.74,18,12.44,.71,5.8,.2,aluminium);
}
