// Each accessory is drawn in its existing local frame. The same faces are
// transformed into the installed weapon, down to the optical surface normals.
import { mill } from './surveyFittings.js';
export const canterSupply={
  'fit-signal-red-dot':signal,'fit-canter-rail':canter,
  'fit-night-ferry-can':ferry,'fit-contour-rest':contour,
  'fit-tackle-fold':tackle,'fit-slope-magnifier':slope,
  'fit-spindle-prism':spindle,'fit-vesper-tube':vesper
};
const ink=0x141a1f,black=0x272d32,rubber=0x313639,iron=0x404a51;
const steel=0x58646b,pewter=0x808a89,zinc=0xa7adaa,brass=0xb79257;
function screw(t,x,y,z,r,c=pewter){
  t.stud(x,y,z-2.66,r,c);
  t.box(x,y,z-.1,1.14*r,.63,.2,ink);
}

// Signal. The small red emitter sits inside a blackened optical well.
// An inset pressure key runs across a copper saddle between the clamp ears.
function signal(t,L,c,a){
  const {turn}=mill(t),{box}=t;
  box(9,3.17,0,28.38,10.33,15.82,black,2.06);
  box(10.5,5.91,0,24.22,6.32,17,c,1.93,'satin');
  box(11.1,8.44,0,15.87,3.12,13.37,a,1.46,'rubber');
  for(let i=0;i<4;i++)box(6.3+3.01*i,9.69,0,1.18,.56,10.21,rubber,.24);
  turn([[-9,3.33],[-8.36,5.31,steel],[-6.33,6.02,black],[-4.25,6.02,iron],
    [-2.62,5.35,c],[13.56,5.35,iron],[15.2,6.2,steel],[19.54,6.2,black],
    [21.63,7.35,c],[23.15,7.35,black],[24.21,6.86,steel],[27.12,6.86,black],
    [28.36,7.31,steel],[30.68,7.31,iron],[31.2,6.49,black],[31.2,5.93,pewter],
    [29.88,5.451,ink]],{n:16,lenses:{1:[0xff4545,5.451]}});
  box(5.92,.29,7.49,12.26,6.21,2.91,iron,1.24);
  box(5.94,.29,8.97,8.73,1.65,.72,ink,.47);
  box(8.75,.29,9.34,2.36,1.11,.12,0xe94e46,.31,'glass');
  screw(t,17.7,3.73,9.4,2.56);
}

// Canter. Low olive saddle on a raked open brace. The relieved back
// clears the drum. The sloping rubber pad carries four transverse steps.
function canter(t,L,c,a){
  const {box,tape,panel}=t,h=-27-294/Math.hypot(49,17);
  box(29.91,1.33,0,56.18,6.39,20.68,iron,1.74);
  box(27,4.14,0,54,2.72,22.27,steel,.59,'satin');
  box(30.2,-4.4,0,51.34,11.86,23.14,c,2.24);
  box(28.2,-3.2,0,27.15,3.72,23.76,black,1.8);
  box(28.2,-3.2,0,21.37,1.52,23.88,iron,.69);
  tape(9.96,-8.23,51.12,-26.7,0,8.24,21.14,c);
  tape(31.37,-7.4,25.36,-16.82,0,4.22,17.24,iron);
  panel([[44,h+5.01],[50,h+3.91],[55.11,h+4.01],[55.11,-6],[45.14,-6]],0,21.39,c,1.23);
  tape(9.2,-12.48,49.31,-29.81,0,4.44,24,black,'rubber');
  for(let i=0;i<4;i++){
    const u=14.4+8.34*i,v=-15.37-3.61*i;
    tape(u,v,u+4.38,v-1.89,0,5.42,23.74,rubber,'check');
  }
  box(50.36,h+3.91,0,10.47,7.82,23.62,ink,2.11,'rubber');
  screw(t,9.7,-5.93,14.5,4.12,a);screw(t,49.33,-5.2,13.31,2.94);
}

// Night Ferry. A broad marine-blue jacket, a knurled rear lock,
// narrow identification band and a recessed, rolled steel front.
function ferry(t,L,c,a){
  const {turn}=mill(t);
  turn([[0,7.94],[1.2,12.94,iron],[4.1,13.97,steel],[7.29,13.97,black],
    [8.37,15.54,steel],[15.32,15.54,iron],[16.73,14.19,black],[22.14,14.19,steel],
    [23.71,15.64,c],[29.91,15.64,c],[30.42,15.28,iron],[32.29,15.28,a],
    [32.92,15.64,c],[86.68,15.64,c],[89.13,14.32,iron],[98.63,14.32,black],
    [100.18,15.26,steel],[108.35,15.26,iron],[111,13.33,steel],
    [111,11.85,pewter],[108.43,10.36,black],[107.8,8.27,ink],[109.43,7.81,steel],
    [109.66,5.43,iron],[107.11,4.74,ink]],{n:16});
  for(let i=0;i<4;i++){
    const x=9+i*1.63;
    turn([[x,15.46],[x+.19,16,black],[x+.89,16,iron],[x+1.08,15.46,black]],{n:16,ends:false});
  }
  for(const x of [90.65,94.29])turn([[x,14.24],[x+.46,15.12,steel],[x+1.71,15.12,iron],[x+2,14.24,black]],{n:16,ends:false});
  t.box(56.36,0,15.54,27.99,4.76,.81,black,.72);
  for(let j=0;j<5;j++)t.box(47.53+j*2.39,0,15.94,1.12,2.37,.12,j===2?a:steel);
}

// Contour. Burgundy shell, double stitched grey comb and a recessed
// release lever. The stock length follows each receiver's own socket.
function contour(t,x,c,a){
  const {turn}=mill(t),{box,panel,tape}=t;
  const span=x*.451,run=span-12,lower=Math.min(-48,-43-6*run/Math.hypot(run,27));
  turn([[9,6.15],[18,6.95,steel],[x-14,6.95,iron],[x-12,7,pewter],[x+1,7,ink]],{y:-5});
  box(5.6,(lower+2)/2,0,13.2,2-lower,26,black,4.68,'rubber');
  box(13.92,-21.63,0,6.81,44.38,23.6,iron,2.74);
  panel([[15,lower+6.22],[15+span,-17.92],[15+span,1.13],[15,1.13]],0,22.69,c,1.52);
  tape(15.77,lower+6.03,11+span,-16.89,0,5.17,23.11,iron);
  for(let i=0;i<3;i++){
    const u=22.7+(span-17)*.193*i;
    tape(u,-19.62,u-1.93,-26.38+i*1.54,0,2.83,23.02,black);
  }
  box(16.45+span/2,-7.64,0,span+5.57,19.36,23.97,c,3.52);
  box(16+span/2,3.63,0,span+7.75,13.74,24.67,rubber,4.23,'rubber');
  box(16+span/2,1.77,0,span+5.4,3.36,24.83,black,1.02);
  for(let j=0;j<7;j++)box(22.6+j*(span-14)/6,2,0,2.11,.68,25.27,a,.25);
  box(16+span*.58,-11.2,0,span*.6,6.12,24.88,black,2.61);
  box(17+span*.58,-11.27,0,span*.43,3.28,25.22,steel,1.44);
  for(let i=0;i<6;i++)box(2.37,-6.73-6.22*i,0,6.27,2.86,25.92,iron,1.43);
  screw(t,18.64,-9.83,15.5,3.78);screw(t,14.56,-34.82,13.31,2.18);
}

// Tackle. Rust-coloured folding frame with a short cheek strip,
// exposed hinge pin and a split rubber pad at the heel.
function tackle(t,x,c,a){
  const {turn}=mill(t),{box,tape}=t;
  turn([[9,5.41],[15,6.19,steel],[x-15,6.19,a],[x-12,7,iron],[x+1,7,ink]],{y:-5});
  box(5.4,-17.52,0,12.8,38.96,26,black,4.51,'rubber');
  box(13,-17.27,0,8.26,34,21.77,c,3.41);
  box(16+x*.183,-3.43,0,x*.366,11.83,21.13,c,3.44);
  box(16+x*.183,.95,0,x*.366+1,6.1,22.06,rubber,2.94,'rubber');
  tape(14,-30.19,x-14,-11.07,0,6.53,14.21,c);
  tape(18,-29.69,x-17,-11.94,0,1.93,14.47,iron);
  tape(19,-9.21,28,-27,0,4.12,13.22,a);
  box(x-11.4,-6.33,0,19.59,18.73,20.41,a,3.48);
  turn([[-14.28,4],[-12.92,5.12,steel],[-9.2,5.12,iron],[-8,4.06,pewter],
    [-4,4.06,black],[-1.43,4.77,steel],[2.91,4.77,black],[4,3.67,zinc]],{axis:1,x:x-9,z:7.21});
  for(const y of [-8,-14,-24,-30])box(2.36,y,0,6,3,25.77,iron,1);
  screw(t,17,-5,15.5,3.21,brass);screw(t,x-13,-6,12.14,2.52);
}

// Slope. A bronze-orange bell and a ribbed eyecup on a matte
// hinged cradle. The adjustment turret runs across the centreline.
function slope(t,L,c,a){
  const {turn}=mill(t),{box,tape}=t;
  box(9,-.79,0,60,7.42,20.78,black,1.86);
  box(8,3.02,0,55.78,4.96,22.29,steel,1.44);
  tape(-12,3,-4,14,0,8,15,iron);tape(24,3,17,15,0,8,14,iron);
  turn([[-17.08,9.24],[-19.36,10.52,black],[-19.36,12.21,iron],
    [-17.97,13.34,rubber],[-8.54,13.34,black],[-7.12,11.18,steel],
    [14.67,11.18,iron],[18.13,12.26,steel],[23.32,14.62,c],
    [26.92,14.62,c],[28.19,14.21,a],[31.84,14.21,black],
    [32.72,15,steel],[39.12,15,c],[41.25,13.84,iron],
    [41.25,12.83,zinc],[39.13,11.85,ink]],{n:20,y:22.5,lenses:{0:[0x556984,9.24],1:[0x64bdce,11.85]}});
  for(const x of [-16.53,-13.77,-11.01]){
    turn([[x,13.28],[x+.43,13.87,rubber],[x+1.63,13.87,iron],[x+1.92,13.28,ink]],{n:16,y:22.5,ends:false});
  }
  for(const x of [-5.86,10.28]){
    turn([[x,11.09],[x+.41,12.41,steel],[x+4.72,12.41,black],[x+5.43,11.09,iron]],{y:22.5,n:16,ends:false});
  }
  turn([[32.84,5.24],[34,6.12,iron],[36.53,6.12,black],[37.6,5.37,steel]],{axis:1,x:5});
  turn([[10.11,4.62],[12.73,5.43,a],[14.57,5.43,steel],[15,4.68,black]],{axis:2,x:5,y:22.5});
  box(5,22.5,14.96,1.11,5.12,.08,c);
  screw(t,-13,-.29,13.71,2.66);screw(t,30,-.29,13.71,2.66);
}

// Spindle. Blue faceted prism body with a low cutaway foot,
// separate steel collars, brass index and a shallow windage cover.
function spindle(t,L,c,a){
  const {turn}=mill(t),{box,panel}=t;
  box(9,-.54,0,60,7.92,21,black,2.24);
  box(10,3.11,0,47,4.78,21.81,a,1.46);
  panel([[-9,3],[20,3],[24,14],[-8,14]],0,17.32,iron,1.16);
  turn([[-14.33,8.43],[-16.19,9.57,black],[-16.19,11.22,steel],
    [-14.72,11.89,iron],[-10.36,11.89,c],[-9.74,10.54,black],
    [15.83,10.54,a],[17.71,12.42,steel],[21.93,13.37,a],[25.12,13.37,c],
    [26.11,14,pewter],[30.44,14,c],[31.43,12.92,a],
    [32.8,12.19,black],[31.29,11.06,iron]],{n:20,y:22,lenses:{0:[0x53768b,8.43],1:[0xdb894b,11.06]}});
  panel([[-10,12],[10,9.41],[18,13.84],[18,29.43],[13,33.22],[-6.8,33.22],[-10,28.62]],0,21.97,a,1.64);
  box(3.54,22.17,0,22.22,16.73,22.18,c,3.78);
  box(3.54,22.17,0,17.86,11.62,22.42,a,2.56);
  turn([[10.81,4.72],[12.47,5.53,steel],[13.61,5.53,iron],[13.86,4.88,black]],{axis:2,x:3.54,y:22.17});
  box(3.54,22.17,13.93,6.11,1.3,.14,brass);
  box(2,33.92,0,11.52,4.88,11.83,black,1.51);
  screw(t,-14,-.28,12.96,2.37);screw(t,31.14,-.28,12.96,2.37);
}

// Vesper. Long graphite sleeve with three fine longitudinal flutes,
// a brass locking collar and castellated steel rim at the muzzle.
function vesper(t,L,c,a){
  const {turn}=mill(t);
  turn([[0,6.76],[1.86,10.52,black],[6.47,10.52,iron],[7.44,11.17,pewter],
    [10.46,11.17,black],[12.17,13,steel],[16.46,13,a],[17.59,11.69,iron],
    [25.92,11.69,black],[27.88,12.13,steel],[80.58,12.13,c],
    [82.44,11.86,steel],[88.21,11.86,iron],[88.82,12.37,a],[90.16,12.37,brass],
    [91.54,12.94,steel],[96.44,12.94,black],[100,10.46,iron],[100,9.53,zinc],
    [98.34,7.93,ink],[98.86,5.84,steel],[97.11,4.21,black]],{n:16});
  for(let j=-1;j<=1;j++){
    const y=j*4.6,d=j?23.17:24.73;
    t.box(53.42,y,0,44.27,2.4,d,iron,1.18);
    t.box(53.77,y,0,40.51,1.17,d+.17,black,.57);
  }
  for(let i=0;i<8;i++){
    const r=i*Math.PI/4;
    t.box(94.11,11.72*Math.sin(r),11.72*Math.cos(r),3.12,2.51,2.51,steel,.4);
  }
}
