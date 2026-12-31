// Local weapon surfaces. All illumination comes from the armory and field.
import {mill} from './surveyFittings.js';
const ink=0x151a1d,black=0x282e32,iron=0x39464f,steel=0x59676d;
const nickel=0x94a4a6,bronze=0xb5874c,night=0x2a414c;

// Meadow. Recess the green emitter inside an oxidized copper collar and
// keep the underside of its tail switch clear of the three belt boxes.
export function meadow(t,L,c,a){
  const {turn}=mill(t),{box,stud}=t;
  const green=0x83f994;
  turn([[-9,2.93],[-8.42,4.06,black,'rubber'],[-5.04,4.06,ink,'rubber'],
    [-4.37,3.68,nickel],[1.83,3.68,iron],[3.35,6.64,c],[5.21,6.64,c],
    [5.9,6.18,steel],[16.37,6.18,black],[18.83,7.8,iron],[20.69,7.8,a],
    [21.55,7.23,steel],[26.42,7.23,c],[26.83,7.69,bronze],[28.12,7.69,ink],
    [29.12,7.33,steel],[33.58,7.33,black],[35.2,6.83,iron],[35.2,6.39,nickel],
    [33.77,5.8065,ink]],{n:12,lenses:{1:[green,5.8065]}});
  box(10.8,5.3,0,23.31,7.38,14.71,iron,1.23);
  box(10.51,8.37,0,22.64,2.74,17,black,.96);
  box(11.09,9.26,0,16.6,1.48,11.9,a,.56);
  box(11.76,1.29,6.71,12.96,7.46,3.12,black,1.55);
  stud(9.51,1.36,7.27,3.18,steel);
  box(9.51,1.36,9.71,3.88,.68,.28,ink);
  box(15.17,1.24,8.47,1.36,2.66,.69,green,.36,'glass');
  box(9.91,1.27,-6.85,12.21,5.46,2.01,ink,1.14,'rubber');
  for(let j=0;j<3;j++)box(6.22+j*3.42,1.18,-7.77,1.47,3.9,.54,steel,.37);
}

// Hail 50. The open ice-blue jacket carries nine separate ribs on each
// flank. Its charcoal inner tube shows through real gaps in the side walls.
// The receiver ends at the feed plane shared by all three box sizes.
export function hail50(t,{loft,pin,stamp}){
  const {box,panel,tube,attach,studio}=t;
  const frost=0x80adbd,glacier=0x507f91,storm=0x39596a;
  const rubber=0x24292b,grain=0x3c4448;
  if(!attach('stock')){
    loft([[0,1,-53,9.4],[3.2,4.2,-56,11.43],[10.78,3.81,-55.1,12]],rubber,'rubber');
    panel([[9.41,3.21],[23.91,2.44],[37.6,-35.81],[21.1,-53.31],[9.41,-54.72]],21.23,glacier);
    panel([[16.8,-52.71],[23.22,-39.73],[96.61,-12.91],[114.67,-14.02],[93.3,-25.92]],
      16.91,storm,0,false,'polymer');
    panel([[32.47,-39.11],[74.9,-23.51],[67.37,-28.23],[29.66,-42.14]],17.31,frost);
    tube(48,-5.26,90,7.81,iron);
    loft([[12.54,4,-19,10.23],[24,6.21,-21,12.3],[76,5.92,-18.91,12.44],
      [91.8,4.08,-15.8,10.89],[98.44,1.33,-13.04,10.79]],glacier,'polymer');
    loft([[13,4.31,-4.17,10],[21.12,8.67,-3.09,12.74],[70,8.44,-2.09,12.8],[82,4.66,-1,11.09]],night,'rubber');
    panel([[22.82,-8.37],[79.27,-8.66],[74.56,-13.89],[25.16,-15.67]],25.47,storm);
    box(27.48,-11.39,35.64,1.18,25.67,frost);
    pin(18.36,-42.53,11.17,4.38,steel);
    pin(86.14,-9.46,12.13,2.21);
    if(studio){
      for(let j=0;j<7;j++)box(.39,-46.71+j*6.65,3.23,1.41,23.02,grain);
      for(let j=0;j<3;j++)tube(103.5+j*5.41,-5.26,1.48,8.14,steel);
    }
    box(112,-20.64,21.47,23,23.43,black);
    tube(122,-5,9.07,10.07,storm);
  }

  // Feed cover, receiver and catch. The barrel axis and trigger anchor
  // follow the same drawing coordinates as the original public rig.
  loft([[128.3,5.31,-14.1,10.42],[135.8,9.92,-16.55,14.26],
    [181,11.12,-14.66,14.57],[188.33,11.37,-12.08,14.41],
    [253.81,10.4,-12.08,14.28],[268.13,7.33,-10.62,12.94]],iron,'satin',.39);
  loft([[135.51,9.69,.53,12.22],[145,14.72,1.51,15.27],
    [230.56,14.53,1.42,15.56],[245.23,12.81,1.12,14.8],[252,8.09,1.49,12.92]],storm);
  box(139,.54,104.62,2.34,31.48,black);
  box(143,3.21,86.6,1.18,31.21,frost);
  box(179.44,-12.16,77.84,2.13,31,night);
  panel([[130.17,-8.23],[181.3,-10.72],[184.42,-22.1],[165.13,-25.73],[135.42,-23.69]],
    26.63,night);
  stamp('hail',139.49,-8.81,14.57,7.61,black);
  pin(136.58,-14.84,13.74,2.63,steel);
  pin(157.91,-15.58,13.79,3.48,nickel);
  pin(244.02,5.85,15.84,3.84,steel);
  box(149.43,-19.13,9.46,2.33,28.68,steel);
  box(161.36,-15.12,2.82,1.81,27.62,0xc87244);
  panel([[187.41,-8.08],[191.73,-.54],[229.7,-.45],[234.86,-4.45],
    [231.5,-9.04],[191.34,-9.03]],30.14,ink);
  let actionStart=t.faces.length;
  box(193.48,-6.59,32.68,4.57,30.61,steel);
  box(195.12,-4.68,25.19,1.07,30.76,nickel);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
  for(const s of [-1,1]){
    box(202.62,5.3,28.31,4.27,1.18,night,s*15.52);
    box(205.46,6.33,17.22,1.13,1.08,steel,s*16.06);
    box(225.39,5.87,4.18,3.81,2.94,nickel,s*15.88);
    box(242.12,-9.68,7.97,8.34,2.02,black,s*14.57);
    box(243.23,-8.12,5.84,4.33,1.66,glacier,s*15.71);
  }
  if(studio){
    for(const u of [146.23,155.42,164.61,173.8])pin(u,7.83,15.58,1.52);
    box(173.33,-7.43,8.52,2.61,30.44,black);
    box(174.31,-6.63,4.81,.97,30.66,bronze);
    for(let j=0;j<4;j++)box(234.42+j*1.38,-8.01,.61,6.24,29.68,steel);
  }
  // A swept grip and an open trigger guard leave daylight ahead of the hand.
  panel([[140.74,-20.57],[165.21,-24.06],[148.62,-71.82],[123.2,-69.83],[126.21,-55.04]],
    21.07,rubber,0,false,'rubber');
  panel([[142.28,-29.87],[159.39,-32.04],[147.1,-66.43],[128.79,-65.1],[130.71,-54.32]],
    22.47,night,0,false,'check');
  box(122.18,-75,27.94,5.68,23.31,black);
  for(let j=0;j<4;j++){
    const u=142.62-j*2.52,v=-34.37-j*7.84;
    panel([[u,v],[u+10.76,v-1.32],[u+9.33,v-4.87],[u-1.12,v-3.98]],22.78,grain,0,false,'rolled');
  }
  pin(136.14,-59.82,11.91,2.23);
  box(156.36,-42.71,23.29,3.51,9.44,iron);
  panel([[174.13,-42.12],[181.14,-20.17],[185.58,-19.86],[179.48,-42.56]],9.82,iron);
  // Bent trigger. The two pieces overlap inside the elbow.
  panel([[166.07,-22.18],[172.54,-21.83],[169.83,-32.93],[166.45,-33.68]],5.12,steel,0,false,'rolled');
  panel([[166.47,-32.12],[169.67,-31.48],[174.61,-36.61],[169.02,-36.23]],4.91,steel,0,false,'rolled');
  if(!attach('optic')){
    panel([[140.01,13.73],[146.64,20],[157.29,20],[165.93,14.02]],15.04,black);
    for(let j=0;j<7;j++)box(170.23+j*9.95,13.4,7.11,3.94,18.33,iron);
    panel([[380.58,5.22],[388.43,17.97],[397.83,17.93],[401.98,5.91]],9.93,iron);
    box(390.13,16.16,5.81,3.71,5.36,bronze);
  }

  // Grooved forward jacket with cut-through vents, support pad and barrel.
  tube(248,0,212,6.42,steel);
  tube(258,0,114,8.63,black);
  loft([[253.91,7.73,-11.13,12.91],[258.9,11.05,-11.21,14.48],
    [276.1,10.87,-11.37,14.84],[281,7.49,-11.23,13.53]],glacier);
  loft([[265.98,-7.01,-16.7,12.53],[272,-5.49,-19.28,14.48],
    [354.5,-5.86,-19.15,14.59],[372.87,-6.95,-13.61,11.22]],storm);
  loft([[270.31,10.81,5.26,12.78],[278.24,12.46,5.53,14.07],
    [359.14,11.39,5.21,13.84],[375.43,8.88,4.21,11.18]],glacier);
  for(let j=0;j<9;j++){
    const u=272.9+j*10.09;
    for(const s of [-1,1]){
      panel([[u,-7.37],[u+4.69,7.06],[u+9.1,7.04],[u+4.23,-7.69]],
        3.17,glacier,s*12.62,false,'rolled');
      if(studio)panel([[u+1.56,-5.61],[u+5.69,5.84],[u+6.62,5.32],[u+2.37,-5.82]],
        .46,frost,s*14.17);
    }
    if(studio)tube(u+6,0,1.47,8.94,iron);
  }
  box(272.43,-14.77,82.18,5.99,30.19,night);
  box(278.55,-12.39,51.12,1.49,30.63,frost);
  pin(348.33,-11.7,15.38,2.78,nickel);
  loft([[361.87,10.36,-15.14,14.12],[369.23,10.84,-15.34,13.93],[379.74,6.39,-9.08,9]],glacier);
  tube(378,0,8.42,10.48,night);
  tube(382.21,0,2.31,10.81,nickel);
  if(!attach('grip')){
    for(const s of [-1,1]){
      tube(306.18,-19.32,83.44,2.54,iron,s*10.3);
      tube(313.31,-19.32,38.75,3.03,steel,s*10.3);
      box(302.23,-23.77,10.41,9.37,7.33,rubber,s*10.3);
      panel([[375.76,-8.53],[383.63,-6.68],[392.91,-19.52],[385.7,-23.67]],
        6.38,iron,s*10.31);
    }
    pin(384.69,-15.31,13.61,3.61,steel);
  }
  tube(388.21,-7.89,34.61,2.61,iron);
  tube(408.41,0,11.64,7.09,iron);
  tube(417.66,0,4.36,7.84,black);
  if(!attach('muzzle')){
    const end=studio?464.27:463;
    tube(436.43,0,8.51,8.23,black);
    tube(440.11,0,2.52,8.61,steel);
    tube(444.79,0,end-444.99,8.04,iron);
    for(let j=0;j<3;j++)box(447.31+j*4.39,-3.81,2.72,7.74,16.22,ink);
    tube(end-.31,0,.31,5.09,ink);
  }else tube(455.32,0,6.68,5.47,black);
}
