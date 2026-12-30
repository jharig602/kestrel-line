import {mill} from './surveyFittings.js';

const ink=0x14181b,black=0x242a2f,iron=0x364248,steel=0x66747a,nickel=0x9da4a4;
const blue=0x344858,slate=0x435260,bronze=0xb38950,ivory=0xe3dac8;

// Hollow. Green enamel cylinder with a long stepped collet, knurled
// locking ring and a dished, heat-stained nose. Only the body turns.
export function hollowSilencer(t){
  const {turn}=mill(t),fern=0x476257,patina=0x394d49;
  turn([[-.12,6.32],[.32,10.87,steel],[1.42,11.83,black],[5.75,11.83,black],
    [7.1,13.28,steel],[9.2,13.28,iron],[10.31,15,nickel],[18.7,15,black],
    [20,14.25,iron],[21,13.07,steel],[23.5,13.07,bronze],[24.11,13.58,iron],
    [61.32,13.58,fern],[65.13,13.16,patina],[75.07,13.16,black],
    [76.13,13.61,patina],[81.54,13.61,iron],[83.33,13.61,bronze],
    [86.21,12.54,steel],[86.21,10.21,iron],[84.11,9.42,black],
    [84.23,6.34,steel],[85.49,5.93,steel],[85.49,4.11,ink],[79,4.11,ink]],
    {n:t.studio&&!t.floor?24:undefined});
  for(const x of [27,54.32,59.11,63.4])t.tube(x,0,1.33,13.79,patina);
  if(t.studio){
    for(let i=0;i<3;i++)t.tube(11.4+i*2.27,0,.71,15,steel);
    t.box(31,-1.62,16,3.24,27.44,iron);
    for(let i=0;i<5;i++)t.box(32+i*2.97,-.72,1.54,1.44,27.53,bronze);
  }
}

// The supply fittings share the same model on the ground, in the
// catalogue and on the rail. Their vertices are local to each call.
export const hollowSupply={
  'fit-cabin-pad':cabin, 'fit-forge-handguard':forge, 'fit-stove-can':stove,
  'fit-spool-suppressor':spool, 'fit-pylon-stock':pylon, 'fit-pinecone-hush':pinecone,
  'fit-ledger-dot':ledger, 'fit-parade-reflex':parade, 'fit-tailboard-stock':tailboard,
  'fit-bluebell-pointer':bluebell
};
function screw(t,x,y,z,r,metal=nickel){
  t.stud(x,y,z-2.5,r,metal);
  t.box(x,y,z+.03,1.05*r,.53,.11,ink);
}

// Cabin Pad. Dense ribbed heel, cushioned blue roll on the top edge,
// and a silver adjuster over a deep open cheek cut.
function cabin(t,x,c,a){
  const {turn}=mill(t),{box,tape,stud}=t,span=x*.45;
  turn([[9,5.21],[18,6.82,steel],[x-12,6.82,iron],[x-9,7,nickel],[x+1,7,iron]],{y:-5});
  const run=.377*x-12,lower=Math.min(-51,-46-6*run/Math.hypot(run,30));
  box(6,(lower+2)/2,0,14,2-lower,26,black,4,'rubber');
  box(14,-23,0,5,47,23,steel,1.63,'satin');
  box(19,-21,0,8,42,21,c,3);
  box(15+span/2,-9,0,span,21.71,22.76,c,4.18);
  box(17+span/2,-2,0,span-4,8,23.82,black,3.21,'rubber');
  box(17+span/2,-12,0,span-6,2.71,23.45,iron,1);
  tape(18,-42,14+span,-13,0,8.91,14.31,c);
  tape(19,-40,14+span,-11,0,2.47,14.62,steel);
  for(let j=0;j<7;j++)box(2.37,-6-j*6.43,0,5.26,2.3,25.84,iron,1.04);
  box(15+span*.73,-10,12,span*.39,4.91,4.28,steel,1.62);
  stud(22,-13,13,3.55,a);box(22,-13,15.32,4,.83,.31,black);
  screw(t,18,-36,12,2.36);
}

// Forge Handguard. Perforated blue heat shield over a rubber-lined
// valley, two steel clamps and distinct high and low side pins.
function forge(t,x,c,a){
  const {box,tape,stud}=t;
  box(36.5,0,0,73,8.4,21.2,iron,2.25,'satin');
  box(36.5,3.4,0,68,4.2,22.46,steel,1.5);
  box(36.5,-9.75,0,72,18,23.3,c,4.31);
  box(36.5,-17.21,0,59,5.58,24,black,2.14,'rubber');
  for(let i=0;i<5;i++){
    const u=16+i*9.65;
    tape(u,-6,u+4,-14,0,5.47,23.86,black);
    tape(u+.97,-7,u+4.26,-13,.27,2.43,23.61,iron);
  }
  for(const u of [7.65,65.2]){
    box(u,-7.11,0,7.14,21.47,23.91,slate,1.81);
    stud(u,-3.6,12,3.11,a);box(u,-3.6,14.43,3.94,.74,.14,iron);
  }
  box(37,-.8,0,46.45,1.23,22.86,nickel);
}

// Stove Can. A short frosted metal body, thick locking sleeve, rear
// undercut and stepped charcoal end plug.
function stove(t,x,c,a){
  const {turn}=mill(t),ice=0x7298a8;
  turn([[0,6.51],[.62,10.51,iron],[3.91,10.51,steel],[4.53,11.76,a],
    [9.17,11.76,black],[9.91,12,nickel],[12,12,a],[12.92,10.89,steel],
    [16.8,10.89,iron],[19,11.43,ice],[39.4,11.43,c],[41,11.21,ice],
    [42.14,11.21,bronze],[43.71,10.33,iron],[49,10.33,a],[51.74,11.19,steel],
    [54.18,11.19,iron],[55,10.31,black],[55,7.86,steel],[53.26,7.18,iron],
    [53.26,4.51,black],[50,4.51,ink]],{n:16});
  t.box(29,-.31,0,12.72,3,22.96,a,1);
  for(let j=0;j<3;j++)t.box(26.24+j*2.61,-.27,0,1.22,1.57,23.17,nickel);
}

// Spool Suppressor. Two broad copper end rings over a slender sleeve
// with a knurled winding collar at the rear. Recessed crown at the tip.
function spool(t,x,c,a){
  const {turn}=mill(t),copper=0x9b5b39;
  turn([[0,6.3],[1.33,10.24,black],[5.62,10.24,steel],[7.48,13.71,copper],
    [13.84,13.71,c],[14.46,14,nickel],[17.6,14,iron],[21.1,10.57,black],
    [25.1,10.57,a],[26.2,10.86,iron],[62.18,10.86,slate],[64.91,10.86,a],
    [68.54,13.76,steel],[70.11,13.76,copper],[77.73,13.76,c],[78.68,13.22,copper],
    [80.37,13.22,iron],[83,11.53,black],[86,11.53,steel],[86,9.1,iron],
    [83,8.38,black],[83.43,4.49,nickel],[79.52,4.49,ink]],{n:16});
  for(const u of [28.5,32.2,55.66,59.36])turn([[u,10.52],[u,11.42,steel],[u+1.76,11.42,black],
    [u+1.76,10.52,iron]],{ends:false});
}

// Pylon Stock. Triangular open frame, twin pins and a small split shoe.
function pylon(t,x,c,a){
  const {turn}=mill(t),{box,tape,stud}=t;
  turn([[6,5.61],[16,6.42,steel],[x-18,6.42,iron],[x-15,7,nickel],[x+1,7,black]],{y:-5});
  box(5,-19,0,12,42,26,black,4.22,'rubber');
  box(13,-19,0,8,38,21,c,2.9);
  tape(15,-35,x-16,-9,0,6.84,15.82,c);
  tape(15,-34.8,x-16,-8.8,0,2.1,16.21,iron);
  tape(x*.47,-8,x*.37,-27,0,6.92,12.47,steel);
  box(x-13,-7.4,0,18.41,14.61,19.76,c,2.23);
  stud(18,-6,13,3.92,a);box(18,-6,15.27,4,.81,.31,black);
  screw(t,x-14,-7.11,11.45,3.34);screw(t,13,-30,11.44,2.43);
  for(let j=0;j<4;j++)box(1.42,-8-j*7,0,4,3,26,iron,1.98);
}

// Pinecone Hush. Offset rings form the orange stepped cover. The
// outer scales ridge progressively towards a narrower front shoulder.
function pinecone(t,x,c,a){
  const {turn}=mill(t);
  turn([[0,7],[1.34,12.41,steel],[3.47,12.41,a],[5.34,14.3,black],
    [12,14.3,iron],[14.27,13.2,nickel],[56.45,13.2,a],[61,12.45,iron],
    [64.61,11.93,steel],[68,11.93,black],[71.47,12.45,c],[74,11.83,iron],
    [74,9.2,steel],[70.45,7.91,ink],[71,5.45,slate],[69.27,4.12,ink]],{n:16});
  for(let j=0;j<5;j++){
    const u=15+8.31*j,r=15-j*.23;
    turn([[u,12.88],[u+1.24,r,steel],[u+5.87,r-.08,j%2?0xc06e2a:c],
      [u+7.87,12.88,black]],{n:16,ends:false});
  }
}

// Ledger Dot. A small olive tube on a deep two-bolt shoe. The amber
// dished front and blue eyepiece remain independent lens surfaces.
function ledger(t,x,c,a){
  const {turn}=mill(t),{box,stud}=t;
  box(9,-.61,0,49,7.78,20.16,black,1.85);
  box(9,2,0,45,3.63,23,steel,1.63);
  box(10,6.2,0,21,7.91,12.62,iron,2.17);
  for(const u of [-6,24])screw(t,u,.08,12.24,2.37);
  turn([[-7.16,7.43],[-8.11,7.52,black],[-8.11,8.83,steel],[-4.6,9.1,black],
    [-2.71,9.83,c],[11.33,9.83,c],[12.82,9.13,iron],[16.18,9.13,blue],
    [18.47,10.2,steel],[24.33,10.2,c],[25.37,9.57,black],
    [25.37,8.17,steel],[22.45,7.77,iron]],{n:20,y:18,lenses:[[0x4b9d9d,7.43],[0xd69a5a,7.77]]});
  turn([[21,4.72],[26,4.72,blue],[26.56,5.13,bronze],[28.62,5.13,black],[29.4,4.37,iron]],
    {axis:1,x:5,ends:iron});
  stud(6,18,11,5.22,black);box(6,18,13.33,6.2,1.19,.31,a);
  box(6,28.61,0,3.55,1.44,1.34,nickel);
}

// Parade Reflex. Red, open-sided frame around a fine glass surface.
// Leave the gap between the thin uprights clear when viewed obliquely.
function parade(t,x,c,a){
  const {box,stud,tape,faces}=t;
  box(9,-.51,0,35,7.98,22.94,black,2.42);
  box(9,4,0,31,5.94,23.67,c,1.6);box(11,7,0,21,4.14,21.51,iron,1.42);
  for(const s of [-1,1]){
    const z=s*13.91;
    box(7,17.3,z,13.15,22.83,4.63,c,2.37);
    tape(-3,6,3,30,z,3.45,4.97,black);
    box(7,30.45,z,14.21,7.14,4.93,steel,1.77);
    box(8,12.48,s*15.65,7.94,3.86,1.7,iron,1.03);
  }
  box(6,33.1,0,15.44,3.8,32.71,c,1.45);
  box(9,31.26,0,9.6,1.71,27.41,black);
  const pts=[[6,9,-11.72],[6,9,11.72],[9,31,11.72],[9,31,-11.72]];
  for(const [side,col] of [[pts,0xa87552],[pts.slice().reverse(),0x516e78]]){
    faces.push({pts:side,color:col,material:'glass',lens:[20,0,12.27]});
  }
  stud(15,5,10.34,4.24,a);screw(t,15,5,13.38,2.64,black);
  box(20,7.54,0,8,1.1,9.1,black);
}

// Tailboard. Ash-green brace with a stitched olive cheek rest and
// a narrow hinged toe. The heel follows the receiver length.
function tailboard(t,x,c,a){
  const {turn}=mill(t),{box,tape,stud}=t,span=.414*x;
  turn([[8,6.14],[x-18,6.14,steel],[x-13,7,black],[x+1,7,iron]],{y:-5});
  box(6,-21,0,14,46,26,black,3.65,'rubber');
  box(14,-19,0,7.75,39,22.47,c,1.77);
  box(14+span*.5,-10,0,span,21.39,22.79,c,3.58);
  box(16+span*.5,-3.19,0,span-4,10.38,23.37,0x55563f,2.9,'rubber');
  tape(15,-39,span+3,-16,0,12,21,iron);
  tape(15,-39,span+3,-16,0,5.71,21.47,c);
  // Keep all eight ribs when the cheek rest telescopes for a shorter receiver.
  const pitch=(span-14)/7;
  for(let i=0;i<8;i++)box(21+i*pitch,-5.6,0,2.41,.73,23.61,a);
  for(let i=0;i<4;i++)box(3,-11-i*7,0,6,3.41,25.41,steel,1.25);
  stud(19,-12,13,3.71,steel);box(19,-12,15.37,4.47,.81,.22,ink);
  screw(t,span+3,-15,12.18,2.48);
}

// Bluebell Pointer. Copper saddle against a short blued diode housing,
// shoulder ring and shielded blue lens on the forward face.
function bluebell(t,x,c,a){
  const {turn}=mill(t),{box,stud}=t;
  box(8,3,0,26,12.45,17,c,2.85);box(5,8.2,0,17,3.6,14.72,a,1.28);
  turn([[-9,4.7],[-8.55,5.47,black],[-4.86,5.47,iron],[-3,5.74,black],
    [13,5.74,a],[15.68,6.9,iron],[17.47,6.9,0x658dd1],[19.27,6.54,steel],
    [23.38,6.54,iron],[24.1,6.11,c],[26.41,6.11,c],[27.2,5.6,black],
    [27.2,4.67,ink],[25.46,4.37,blue]],{n:16,lenses:{1:[0x74acfe,4.37]}});
  stud(7,2,6.45,3.93,black);box(7,2,8.87,4.42,1.49,.11,0x669fe6);
  for(let j=0;j<3;j++)box(-.93+j*3.21,6,0,1.27,3.27,16.97,steel);
}
