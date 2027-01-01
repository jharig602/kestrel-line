import {mill} from './surveyFittings.js';

// Local artwork. Dimensions are the existing model-space bounds, including
// the mounting shoes, bezel lips and barrel caps used for pickup placement.
export const ashMods={
  'mod-skate':skate,'mod-reed':reed,'mod-talon':talon,'mod-bark':bark,
  'mod-fern':fern,'mod-cinder':cinder,'mod-fins':fins
};
const ink=0x12171a,black=0x232b30,iron=0x424d53,steel=0x737f83,
  zinc=0xa6afac,brass=0xc49250,bronze=0x956539,oxide=0x78503f;

function screw({stud,box},x,y,r,z){
  stud(x,y,z,r,ink);
  stud(x,y,z+.31,r*.72,steel);
  box(x-r*.46,y-.23,r*.92,.46,2*z+.83,black);
}

// Skate. Low swept toe, a split shoe and cold blue ski-boot ribs.
function skate(t){
  const {box,panel,stud}=t;
  panel([[-7,2],[-6,-2],[-1,-5],[37,-5],[41,-2],[41,2]],20.71,iron);
  box(-5.4,-1.93,44.7,1.67,21.93,black);
  panel([[1.13,-4.11],[35.42,-4.13],[39,-9.3],[33.72,-12.24],[6.71,-10.17]],18.49,0x436681);
  panel([[21.16,-9.93],[38.23,-8.14],[35.63,-22.19],[30.82,-27],[26,-26.1]],17.8,black,0,false,'rubber');
  panel([[25.14,-11.33],[34.46,-10.21],[32.71,-20.12],[28.99,-23.03]],18.28,0x466276);
  for(const x of [1.8,33.06]){
    stud(x,-2.19,12.72,3.47,black);
    screw(t,x,-2.19,2.81,12.985);
  }
  for(let j=0;j<3;j++){
    const y=-12.31-j*3.21;
    panel([[26+j,y],[34-j*.58,y+.56],[33.7-j*.58,y-.54],[26.4+j,y-1.11]],19,iron);
  }
  box(11.21,-7.35,8.62,1.22,18.81,zinc);
}

// Bark. Curved walnut cheeks over a black palm swell, rolled heel and
// exposed bronze ferrule. Clear the box behind the rear lip of the shoe.
function bark(t){
  const {panel,box,stud}=t;
  panel([[2.58,3],[2.58,1.81],[5.07,-8],[43,-8],[46,-4],[46,3]],22.06,black);
  // The thin rear ears straddle the Anvil and Sleet box corners, including
  // the lighting bevel. Keep their original mounting reference at x = 0.
  for(const side of [-1,1])panel([[0,2.96],[4.86,-.69],[8.14,-2.28],[10.16,2.61]],.71,iron,side*12.42);
  box(2.76,-2.25,41.54,2.61,23.28,iron);
  for(const x of [8.23,37.36]){
    stud(x,-1.61,12.72,3.21,bronze);
    screw(t,x,-1.61,2.64,12.985);
  }
  panel([[5.33,-6.91],[41.56,-6.67],[40.26,-15.13],[32.57,-24.62],[17.03,-31.47],[9.76,-23.62]],20.8,0x663b27,0,true);
  panel([[9.38,-20.21],[28.76,-24.11],[24.91,-34.18],[17.61,-39],[10.43,-38.26],[7.21,-34.82]],20.13,black,0,false,'rubber');
  panel([[7.83,-9.34],[38.63,-9.11],[35.27,-17.21],[20.49,-30.62],[13.03,-29.56]],21.58,0x9c633b,0,true);
  panel([[11.47,-11.06],[34.55,-11.38],[30.97,-16.44],[19.18,-25.32],[15.04,-24.32]],22.11,0x764128,0,false,'check');
  for(let j=0;j<4;j++){
    const x=14.04+4.69*j;
    panel([[x,-12.61],[x+1.18,-12.62],[x+3.11,-21.33+2.19*j],[x+2.12,-21.73+2.19*j]],22.73,0xa46b43);
  }
  screw(t,16.11,-33.03,2.91,10.24);
  box(4.16,-7.74,38.74,1.49,22.38,brass);
}

// Reed. Satin green sleeve with heat-stained steel cap and raised bands.
function reed(t){
  const {turn}=mill(t);
  turn([[-.12,6.4],[.88,9.32,steel],[5.36,9.32,black],[6.7,11.74,iron],
    [8.54,11.74,bronze],[9.36,11.11,black],[17.38,11.11,iron,'check'],
    [18.41,12,steel],[19.8,12,ink],[21.34,11.6,0x909476],[54.55,11.6,0x5f7156],
    [55.22,12,0x7f8868],[57.71,12,black],[58.77,11.3,steel],[61.3,11.3,iron],
    [64.38,9.83,oxide],[65.21,8.34,steel],[65.21,5.43,iron],[63.47,4.81,ink]]);
  for(const x of [27.11,48.26])t.tube(x,0,1.62,11.94,0x3e4b38);
  if(t.studio){
    for(const x of [10.7,12.8,14.9])t.tube(x,0,.74,11.32,black);
    t.box(30.13,-2.07,12.8,4.14,23.25,0x414939);
    t.box(31.74,-.38,5.62,.76,23.63,0xb5b59e);
  }
}

// Talon. Open jaw with swept paired shields and a short exposed core.
function talon(t){
  const {turn}=mill(t);
  turn([[-.12,7.3],[1.24,11.42,iron],[7.33,11.42,black],[8.55,13,steel],
    [11.79,13,iron],[13.13,6.3,black],[35.53,6.3,0x66493c],
    [36.91,12.1,iron],[40.72,12.1,black],[43.21,9.31,steel],[43.21,6.11,iron],[41.16,5.33,ink]]);
  for(const side of [-1,1]){
    const strip=(points,w,c)=>t.panel(points.map(([x,y])=>[x,y*side]),w,c);
    strip([[9.33,11.43],[36.72,11.71],[39.7,8.12],[11.17,7.52]],12.71,iron);
    strip([[10.53,11.81],[33.9,12.38],[36.21,10.56],[10.58,10.03]],13.42,steel);
    strip([[17.72,11.27],[22.86,11.33],[28.63,4.01],[22.7,3.66]],17.18,bronze);
    strip([[18.33,10.29],[20.66,10.16],[25.12,4.36],[22.89,4.32]],17.89,oxide);
  }
  if(t.studio)for(const x of [2.87,5.25])t.tube(x,0,.83,11.71,steel);
}

// Fin. Five individual cooling discs with a contrasting external spine.
function fins(t){
  const {turn}=mill(t);
  turn([[-.12,7.33],[1.41,9.32,steel],[6.32,9.32,iron],[7.19,11.18,bronze],
    [8.92,11.18,brass],[9.8,7.74,ink],[37.91,7.74,black],[39.22,10.31,steel],
    [42.26,10.31,iron],[45.21,8.18,steel],[45.21,5.17,black],[43.27,4.81,ink]]);
  for(let j=0;j<5;j++)t.tube(10.81+j*5.57,0,2.81,12-.52*j,j===4?bronze:steel);
  t.panel([[7.92,-1.24],[39.14,-1.43],[39.16,1.52],[8.02,1.89]],18.01,iron);
  if(t.studio)for(const x of [3.72,40.34])t.tube(x,0,.64,x<8?9.66:10.58,black);
}

// Fern. Deep anodised casting with a cut-back tail switch, top pressure
// plate and an individually glazed green emitter.
function fern(t){
  const {turn}=mill(t);
  turn([[0,2.21],[.84,2.93,steel],[5.64,2.93,black],[7.73,7.7,iron],
    [30.83,7.7,black],[32.54,10.33,steel],[36.17,10.33,ink],[37.44,11,0x687354],
    [42.38,11,0x415340],[44.91,10.32,steel],[46.73,8.21,iron],[46.73,7.13,ink],
    [45.87,6.7,steel]],{lenses:{1:[0x56ec7b,6.7]}});
  t.panel([[6.47,-5.27],[11.33,-10.21],[29.77,-10.21],[34.44,-6.31],
    [31.23,8.56],[27.02,11.32],[11.38,11.32],[6.47,6.1]],20.86,0x4d614d);
  t.box(12.61,9.58,13.64,3.42,13.47,ink);
  t.box(9.72,-5.11,19.94,11.31,21.44,black);
  t.box(13.12,-1.82,10.73,3.14,21.83,0x79a566);
  for(const x of [10.72,28.33]){
    t.stud(x,.49,11.78,2.36,steel);
    t.stud(x,.49,12,1.47,ink);
  }
  if(t.studio)for(let j=0;j<4;j++)t.box(14.61+j*2.71,11.91,1.23,.84,14.1,iron);
}

// Cinder. Offset hinged lid, copper index tab and a shallow amber lens.
function cinder(t){
  const {turn}=mill(t);
  turn([[0,2],[.68,2.74,black],[6.12,2.74,iron],[8.14,7.56,steel],
    [28.11,7.56,iron],[30.22,9,0x85533f],[33.46,9,bronze],[34.43,8.47,black],
    [38.77,8.47,iron],[41.73,7.32,steel],[41.73,6.53,ink],[40.63,6.03,bronze]],{lenses:{1:[0xffac49,6.03]}});
  t.panel([[6.34,-4.68],[11.72,-8.56],[28.81,-8.56],[33.17,-2.82],[29.71,7.31],
    [10.54,7.31],[6.34,4.47]],19.46,black);
  t.panel([[8.47,5.17],[30.62,5.17],[26.64,12.03],[14.41,12.03]],17.41,steel);
  t.box(13.07,10.82,14.11,2.18,19.33,iron);
  t.stud(14.47,-.13,11.44,5.87,iron);
  t.stud(14.47,-.13,11.62,3.68,oxide);
  t.box(21.66,-4.31,6.14,9.23,20.1,0xa55c36);
  t.box(11.47,-.68,6.12,1.13,23.6,zinc);
  if(t.studio){
    for(let j=0;j<3;j++)t.box(23.17,-2.71+j*2.47,3.19,.92,20.62,ink);
  }
}

// Ash .338. Sloping English comb and light ash forend meet the graphite
// action along the stock line. The asymmetric bolt is on the right only.
export function ashRifle(t,{loft,pin,stamp}){
  const {tube,panel,box,attach,studio}=t;
  const ash=0xc09561,heart=0x98623e,sap=0xdbb780,walnut=0x71472f;
  if(!attach('stock')){
    loft([[0,-4.11,-41.82,10.32],[3.63,-1.26,-46,12.01],[9.42,-.18,-45.83,12.41]],black,'rubber');
    loft([[9.21,-.24,-45.81,12.43],[11.34,.06,-45.49,12.51]],steel);
    loft([[11.16,.04,-45.52,12.53],[23.29,1.14,-42.33,13.62],
      [65.61,1.76,-30.22,13.39],[88.07,.21,-24.28,11.91],
      [110.23,-4.17,-23.32,10.47],[134.26,-6.78,-28.66,10.63],
      [153.84,-3.72,-31.21,11.58],[169.36,-2.76,-27.61,10.74]],ash,'wood',.64);
    loft([[14.17,.11,-12.37,12.31],[24.74,6.91,-15.46,14.77],
      [71.31,6.63,-12.95,14.49],[89.38,4.12,-9.57,13.21],[99.97,-1.42,-7.47,10.74]],sap,'wood');
    panel([[20.17,-10.43],[78.21,-8.93],[66.78,-15.12],[30.44,-17.56]],28.31,heart,0,true);
    panel([[17.24,-32.31],[58.93,-22.17],[87.13,-17.72],[39.97,-28.32]],26.48,sap,0,true);
    pin(18.43,-21.11,13.81,2.63,brass);
    box(30.61,-43.77,5.92,5.34,7.32,iron);
    box(26.26,-45.08,14.63,2.31,7.89,steel);
    if(studio)for(let j=0;j<6;j++)box(.81,-37.29+5.43*j,4.03,1.71,23.51,iron);
  }
  loft([[135.51,-7.22,-23.54,10.04],[150.37,-4.38,-32.39,11.94],
    [167.39,-3.84,-37.13,12.36],[179.31,-2.71,-33.44,12.92],
    [190.91,-2.34,-22.86,12.51],[205.61,-2.61,-13.53,11.83]],ash,'wood');
  panel([[128.93,-11.87],[151.76,-9.41],[180.44,-11.91],[172.93,-30.24],[156.87,-28.72]],25.72,heart,0,false,'check');
  panel([[149.36,-30.43],[174.76,-38.94],[179.16,-35.23],[149.67,-27.36]],23.41,walnut,0,true);
  pin(162.28,-19.24,13.21,2.84,brass);

  // Open guard and curved trigger below the receiver. Keep the original
  // three independent magazine surfaces and their reload axis clear.
  box(182.63,-40.71,37.67,3.36,8.79,iron);
  panel([[177.32,-27.64],[184.41,-40.32],[189.48,-39.63],[181.32,-24.13]],8.53,iron);
  panel([[215.72,-39.77],[220.34,-40.44],[230.42,-14.16],[225.37,-13.23]],8.63,iron);
  panel([[199.67,-14.21],[205.36,-14.81],[201.21,-24.41],[197.62,-23.62]],5.34,steel);
  panel([[197.9,-22.76],[200.93,-23.28],[202.27,-28.13],[199.49,-27.03]],5.47,steel);
  panel([[199.67,-26.89],[202.12,-27.45],[207.14,-30.13],[202.36,-30.16]],5.59,steel);
  loft([[161.54,3.87,-14.22,11.04],[179.17,8.34,-16.52,13.33],
    [222.43,8.73,-16.71,13.19],[231.16,8.47,-13.78,12.36],
    [281.38,7.81,-13.71,12.28],[291.47,5.36,-11.84,10.68]],black,'satin',.34);
  tube(165.37,4.32,131.64,8.91,iron);
  tube(161.23,4.32,13.42,7.36,steel);
  box(179.34,-1.63,61.23,11.62,27.32,ink);
  let actionStart=t.faces.length;
  tube(184.39,4.12,48.74,4.17,steel,10.41);
  box(184.72,3.13,46.66,1.62,29.32,zinc);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
  box(233.44,-14.31,45.12,3.32,25.91,iron);
  box(242.31,-12.13,26.52,.83,26.34,brass);
  stamp('ash',251.93,-7.97,12.52,6.13,black);
  pin(279.19,-5.34,12.76,2.39,steel);
  // Off-centre bolt throw and the opposing thumb catch.
  actionStart=t.faces.length;
  box(178.71,1.32,9.52,5.11,11.51,steel,15.47);
  panel([[179.49,5.44],[185.41,6.16],[179.97,-14.36],[174.03,-15.41]],5.38,zinc,20.52);
  tube(169.91,-14.64,13.51,5.82,iron,20.18);
  tube(172.31,-14.64,2.57,5.49,black,20.48);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
  box(174.19,-.33,11.21,4.16,9.72,iron,-15.28);
  panel([[174.31,.16],[181.21,3.21],[172.41,8.19],[164.68,8.47],[163.44,4.83]],6.42,steel,-20.79);
  if(!attach('optic')){
    for(const x of [186.21,241.74]){
      box(x,9.34,18.02,6.93,19.81,black);
      box(x-.83,14.82,19.84,2.28,22.86,steel);
    }
    panel([[189.36,16.22],[201.12,16.32],[198.83,24],[192.34,24]],14.49,iron);
    box(193.23,22.47,4.43,1.31,15.21,brass);
  }

  // Oil-finished forearm with a flush dark horn cap and a slim blued barrel.
  loft([[274.42,-2.83,-13.51,11.94],[286.26,-1.41,-17.16,13.14],
    [326.36,-1.33,-17.22,13.36],[375.48,-1.58,-14.36,11.31],
    [401.26,-1.79,-10.12,9.26]],ash,'wood');
  panel([[286.11,-5.32],[367.93,-4.83],[351.28,-10.72],[298.41,-12.71]],26.93,heart,0,false,'check');
  panel([[356.47,-10.84],[372.63,-4.63],[389.41,-4.92],[374.33,-9.43]],23.43,sap,0,true);
  loft([[400.71,-1.77,-10.23,9.37],[405.83,-1.96,-9.87,9.12],
    [411.67,-2.31,-6.71,7.24]],walnut,'wood');
  box(399.31,-9.11,2.71,7.63,18.82,brass);
  tube(276.33,0,37.71,8.24,steel);
  tube(298.14,0,9.42,8.62,black);
  tube(313.66,0,109.47,6.41,iron);
  tube(420.37,0,5.02,6.76,steel);
  tube(424.48,0,159.68,5.41,black);
  tube(552.14,0,12.81,6.12,iron);
  if(!attach('optic')){
    panel([[553.42,5.49],[563.57,5.87],[562.71,21.23],[559.47,21.34]],7.52,iron);
    tube(558.32,21.93,5.13,1.82,brass);
  }
  if(!attach('muzzle')){
    tube(578.83,0,6.14,6.47,iron);
    mill(t).turn([[584.31,5.83],[studio?587.27:586,5.83,steel],[studio?587.27:586,4.03,iron],[585.39,3.88,black]]);
  }
  if(studio){
    for(let j=0;j<5;j++)box(262.23+2.41*j,2.91,1.45,4.53,25.73,steel);
    for(const x of [166.34,169.61,280.12,284.23,288.34,292.45])
      tube(x,4.32,1.63,x<175?7.76:9.11,black);
    box(182.43,-9.64,52.32,1.09,26.93,brass);
    pin(221.36,-5.56,13.33,1.87);
    pin(378.46,-7.43,11.95,2.08,steel);
  }
}
