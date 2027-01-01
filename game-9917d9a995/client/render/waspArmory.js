// Local art coordinates only. One mesh for each loose part follows the
// inventory, raid and inspection transforms without painted contact shadows.
import {mill} from './surveyFittings.js';

const ink=0x11161a, black=0x242b31, iron=0x424e57, steel=0x737f83, tin=0xa5adab;
const brass=0xb9894c, honey=0xc98c32, ochre=0x95652d;
export const waspMods={'mod-wedge':wedge};

// An open ochre frame with a curved rubber contact strip, relief cuts and
// countersunk hardware. Leave the centre clear enough to see the far edge.
function wedge(t){
  const {box,panel,stud}=t;
  panel([[0,-4],[3,-7],[49,-7],[52,-4],[52,2],[0,2]],21.32,iron);
  box(.54,-1.14,50.92,1.85,22.97,black);
  box(4.71,-7.58,42.58,2.72,19.31,ochre);
  panel([[37.9,-7.51],[46.49,-6.57],[46.73,-30.47],[40.32,-32.73],[38.67,-25.44]],18.84,0x805334);
  panel([[2.41,-5.88],[7.13,-6.46],[45.08,-29.34],[43.37,-33.62],[36.14,-32.55],[3.03,-14.21]],19.17,0xb4834a);
  panel([[2.89,-10.03],[40.32,-29.81],[46.77,-30.26],[45.53,-34],[36.66,-34],[3.69,-16.67]],20.43,black,0,false,'rubber');
  panel([[39.35,-8.46],[43.96,-8.43],[44.56,-24.07],[40.23,-22.07]],19.64,ochre);
  for(let i=0;i<6;i++){
    const x=6.88+i*4.82,y=-13.2-i*2.54;
    panel([[x,y],[x+1.84,y-.87],[x+2.95,y-5.33],[x+.77,y-4.21]],21.08,iron);
  }
  for(const x of [5.76,45.68]){
    stud(x,-3.12,12.61,3.52,ink);
    stud(x,-3.12,13.4,2.45,steel);
    box(x-1.64,-3.58,3.28,.9,26.8,black);
  }
  if(t.studio)for(let i=0;i<4;i++)box(15+i*5.58,-5.44,3.7,1.68,21.97,ink);
}

// Summit. A floating, russet cheek cushion sits over two fluted posts.
// Keep the same attachment sleeve on compact, carbine and long stocks.
export function summitCheek(t,L){
  const {box,panel,stud,studio}=t;
  const end=L*.7, rear=0x4f594c, leather=0x976342, welt=0x69462f;
  mill(t).turn([[15,6.5],[20,8.41,iron],[end+3,8.41,black],[end+4,7.13,steel],
    [L-9,7.13,iron],[L-7,8.02,black],[L-2,8.02,steel],[L,7.73,ink],[L+34,7.73,black]],{y:-5.5});
  panel([[-2,-41],[1,-47],[8.33,-46.61],[9,3.86],[4.19,6.12],[-1.62,2.1]],25,black,0,false,'rubber');
  panel([[6.32,-44.83],[16.91,-40.71],[21.01,-8.31],[14.11,6.14],[6.32,4.94]],23.47,rear);
  panel([[10.22,-44.82],[10.17,-37.63],[end-4,-11.62],[end-1,-16.92],[20.41,-43.46]],15.32,rear);
  panel([[11,-16.82],[end-9,-21.31],[end+3,-13.57],[end+4,1.53],[15.74,3.92],[10.23,-1.56]],22.58,0x69725c);
  box(14.14,-9.43,end-15.87,6.19,23.37,0x363e33);
  box(18,-7.55,end-24,2.46,24.19,iron);
  box(20,-7.26,(end-26)*.57,.83,24.62,tin);
  box(end-18.83,-19.92,9.63,4.21,22.83,black);
  for(const x of [18.8,end-10.7]){
    box(x-4.19,-1.36,8.38,12.71,14.38,steel);
    box(x-2.12,.34,4.24,7.17,15.41,black);
    stud(x,-12.8,12.61,3.85,black);
    stud(x,-12.8,13.51,2.47,brass);
  }
  panel([[6.83,7.5],[13.65,17.8],[end-9.77,17.8],[end+6.03,9.55],[end+4.53,6.53],[12.17,5.66]],32.07,welt);
  panel([[6.84,11.79],[10.38,18.61],[16.31,21],[end-10.37,21],[end-3.71,18.79],
    [end+6.31,10.39],[end+4.11,9.37],[11.54,8.74]],33,leather,0,false,'rubber');
  stud(12.66,-34.74,12.88,4.26,iron);stud(12.66,-34.74,13.16,2.84,ink);
  for(let j=0;j<7;j++)box(-1.97,-39.11+j*6.21,4.13,2.33,25.81,iron);
  if(studio){
    for(let j=0;j<9;j++)box(13.97+j*(end-14.11)/9,7.24,(end-14.11)/14,.92,32.67,0xb58455);
    for(let j=0;j<4;j++)box(L-18-j*4.39,-6.81,2.66,2.91,14.93,ink);
  }
}

// Sulfur. Narrow cylindrical head above an asymmetric battery box. The
// yellow glass is recessed so a side view picks up the nickel bezel.
export function sulfur(t){
  const {box,stud}=t, shale=0x4a5251, yellow=0xffdb35;
  const {turn}=mill(t);
  turn([[-9,3.86],[-8.33,4.57,iron],[-3.47,4.57,black],[-2.83,6.29,steel],
    [15.07,6.29,shale],[16.13,7.71,black],[19.27,7.71,iron],[19.87,7.14,steel],
    [26.13,7.14,black],[26.91,8.25,ochre],[29.06,8.25,brass],[29.6,7.91,ink],
    [34.97,7.91,iron],[35.41,8.17,tin],[37.85,8.17,iron],[39.2,7.12,black],
    [39.2,5.7,steel],[37.49,5.27,ink],[37.27,4.48,brass]],
    {n:t.compact?8:16,lenses:{1:[yellow,4.48]}});
  box(5.67,1.03,0,22.37,14.27,17,shale,2.45,'satin');
  box(5.38,8.22,-.71,18.98,3.56,14.39,black,1.23,'rubber');
  box(6.84,2.19,8.47,18.92,8.51,1.27,ink,1.31);
  box(11.76,2.16,9.51,5.62,4.78,.81,honey,1.15);
  stud(2.83,2.31,7.8,3.3,steel);
  box(2.82,2.37,10.19,3.61,.83,.22,ink);
  for(let j=0;j<3;j++)box(3.1+j*4.28,-4.32,8.33,2.41,1.52,1.62,iron,.32);
  if(!t.compact)for(let j=0;j<4;j++)box(-1.54+j*4.56,9.38,-.36,2.18,1.21,9.61,iron,.28);
}

// Wasp Nine. Twin folding rails, curved heel and split vent shroud. Rails
// stay empty through their gaps, so the level lights can pass through.
export function wasp(t,{loft,pin,stamp,trigger}){
  const {box,panel,tube,stud,attach,studio}=t;
  const upper=0x4d5d6b, lower=0x29353c, ash=0x343e43;
  if(!attach('stock')){
    panel([[0,-38.62],[2.31,-46.73],[9.67,-45.12],[14.31,-3.69],[10.52,3.72],[4.47,3.11]],18.31,black,0,false,'rubber');
    panel([[7.07,-42.38],[10.54,-45.86],[69.49,-17.85],[71.65,-11.83],[63.11,-10.31],[6.88,-37.25]],12.36,iron);
    tube(8.11,-2.63,66.45,4.42,steel);
    tube(16.96,-2.63,41.08,5.26,ink);
    loft([[10.61,3.94,-7.86,6.77],[15.6,7.62,-8.72,8.63],[49.32,7.38,-8.87,8.63],
      [57.43,4.21,-8.61,7.78],[60.27,-.25,-6.34,5.31]],ochre,'rubber');
    panel([[11.47,-3.96],[17.39,5.43],[49.24,5.41],[55.34,.37],[54.78,-5.63],[13.69,-5.87]],17.93,honey);
    panel([[7.47,-35.77],[10.77,-2.26],[17.43,-1.93],[15.86,-33.13]],14.44,ash);
    box(65.46,-19.72,17.62,26.31,19.44,black);
    mill(t).turn([[-19.87,6.68],[-17.11,6.68,steel],[-16.68,6.13,iron],
      [-.17,6.13,black],[.35,6.63,steel],[6.46,6.63,iron]],{axis:1,x:73.23});
    pin(10.34,-39.64,10.34,3.37);
    pin(74.19,-8.28,10.94,3.62,brass);
    if(studio&&!t.floor)for(let j=0;j<5;j++)box(1.1+j*.57,-34.16+j*6.59,3.97,2.71,18.7,iron);
  }

  // Curved crown over a stepped lower shell and a recessed opening.
  loft([[78.43,6.41,-14.94,9.67],[84.18,12.67,-14.78,13.61],[179.41,12.67,-14.78,13.61],
    [191.61,9.44,-12.73,11.61],[193.24,5.32,-9.81,10.49]],upper);
  panel([[80.18,-8.67],[186.84,-8.67],[180.47,-23.64],[148.26,-27.43],[114.16,-23.81],[92.18,-24.14],[80.18,-18.41]],24.72,lower);
  box(82.72,-10.43,99.67,1.51,27.43,ink);
  panel([[140.16,-5.83],[144.13,5.83],[178.62,5.83],[181.13,1.67],[177.84,-5.83]],2.67,ink,12.91);
  let actionStart=t.faces.length;
  box(151.73,-4.07,23.67,8.7,1.44,steel,13.99);
  box(153.47,2.18,20.78,1.17,1.61,tin,14.1);
  box(173.41,-3.82,2.31,8.07,2.17,ochre,14.18);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
  box(94.63,-2.61,52.38,4.66,2.12,ink,-13.36);
  box(101.11,-2.13,34.28,2.76,1.92,steel,-13.64);
  box(132.31,-3.31,8.54,6.68,4.36,black,-14.82);
  box(149.16,-4.59,3.87,8.63,3.8,iron,15.1);
  for(const x of [86.61,137.84,182.04])pin(x,-13.48,13.46,2.68);
  stamp('wasp',102.11,-3.19,13.64,5.88);
  panel([[147.31,-14.12],[179.42,-14.14],[176.08,-30.72],[147.24,-28.58]],25.76,iron);
  panel([[144.09,-25.39],[179.91,-26.91],[179.1,-31.72],[144.09,-29.47]],27.08,black);
  box(152.31,-22.51,18.82,3.61,26.47,lower);
  stud(152.12,-18.19,13.83,3.01,ink);
  stud(152.12,-18.19,14.18,1.91,honey);

  // The glove rests on a raked textured grip below the folding hinge.
  panel([[92.82,-18.49],[118.93,-21.75],[101.66,-70.13],[78.41,-65.31]],20.79,black,0,false,'rubber');
  panel([[95.6,-26.79],[113.08,-27.11],[100.18,-64.41],[82.3,-61.2]],21.78,ash,0,false,'check');
  panel([[78.01,-63.46],[102.79,-68.21],[102.19,-72.35],[76.38,-68.93]],22.81,iron);
  panel([[79.62,-65.61],[98.31,-69.23],[98.14,-70.77],[79.58,-67.38]],23.26,honey);
  for(const [x,y] of [[102.63,-32.12],[92.03,-56.79]])pin(x,y,11.33,2.49);
  panel([[105.16,-41.76],[135.64,-42.78],[136.11,-39.44],[106.44,-38.41]],8.71,lower);
  panel([[132.74,-42.54],[137.41,-41.38],[145.73,-22.67],[140.19,-22.32]],8.52,lower);
  trigger(125.43,-23.87);
  panel([[100.31,-15.43],[104.23,-12.51],[121.81,-15.17],[119.45,-18.64],[106.57,-18.48]],26.84,iron);
  pin(105.17,-15.38,14.07,3.51);
  box(115.14,-17.71,5.19,2.18,27.52,honey);
  if(studio&&!t.floor){
    for(let j=0;j<5;j++)box(95.37-j*1.26,-35.48-j*4.12,9.68,1.27,22.14,black);
    for(let j=0;j<3;j++)box(87.36+j*3.97,-3.47,1.8,8.26,27.71,iron);
    box(143.76,6.91,32.41,.91,25.31,steel);
  }

  box(91.43,10.42,88.71,4.21,18.56,black);
  for(let j=0;j<10;j++)box(94.14+8.32*j,14.42,5.84,2.67,20.12,iron);
  if(!attach('optic')){
    panel([[93.21,15.06],[102.92,14.08],[116.83,26.97],[106.16,29.41]],11.73,black);
    panel([[165.84,27.14],[175.72,14.13],[185.42,12.17],[176.38,28.16]],11.73,black);
    loft([[104.13,27.62,23.75,5.22],[109.31,30.12,23.75,7.41],[174.12,30.12,23.75,7.41],[179.14,27.12,23.75,4.73]],ash);
    box(110.19,28.77,9.81,3.03,8.67,black);
    box(118.49,25.56,46.11,1.56,15.01,honey);
    pin(108.22,23.53,7.71,2.38);
  }
  // Vent rows straddle the core, separated by inclined webs. The lower
  // moulding meets the same support palm in the idle and return poses.
  tube(185.37,0,93.91,5.69,ink);
  loft([[187.3,12.52,3.96,10.53],[195.13,14.26,4.05,14.61],[241.18,14.26,4.05,14.61],
    [249.19,9.86,4.35,11.26]],honey,'polymer');
  loft([[187.17,-5.12,-14.57,10.41],[194.33,-5.12,-21,14.13],[241.61,-5.12,-21,14.13],
    [249.29,-5.12,-12.1,10.03]],ochre,'polymer');
  for(let j=0;j<6;j++){
    const x=190.43+j*10.25;
    panel([[x,-6.48],[x+4.41,-6.48],[x+7.83,5.14],[x+3.42,5.14]],j===0||j===5?24.44:27.39,honey);
  }
  panel([[190.82,-7.13],[246.86,-7.13],[241.23,-15.97],[195.61,-15.97]],28.77,black);
  for(let j=0;j<4;j++)box(202.61+j*8.41,-13.73,4.27,4.72,29.41,iron);
  for(const x of [197.79,239.73])pin(x,-10.84,15.14,2.41);
  tube(245.82,0,7.61,10.51,iron);
  tube(252.18,0,5.18,9.74,black);
  panel([[248.17,5.21],[254.28,6.51],[253.98,20.27],[251.33,21.91],[249.41,20.81]],6.12,black);
  tube(250.61,21.03,3.84,1.26,honey);
  if(!attach('muzzle')){
    const end=studio?283.27:281;
    mill(t).turn([[265.72,5.53],[267.72,8.44,steel],[270.42,8.44,black],[271.11,8.11,ochre],
      [273.16,8.11,honey],[273.87,8.64,black],[279.84,8.64,iron],[end,7.23,steel],[end,4.27,black],[280.11,3.94,ink]]);
  }
}
