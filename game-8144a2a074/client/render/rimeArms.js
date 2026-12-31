// Local model space. Wood grain and metal edges use the armory renderer,
// with the same outlines and rig origins in the world and on the player.
export function rimeArms(workshop){
  const build=f=>t=>f(t,workshop(t));
  return {
    'carbine-rime':build(rime), 'smg-tug':build(tug), 'carbine-larch':build(larch),
    'smg-shrew':build(shrew), 'revolver-bison':build(bison), 'rifle-sleet':build(sleet)
  };
}
const ink=0x121619,black=0x26292b, iron=0x3a4346, blue=0x34414a;
const steel=0x646f75, nickel=0x939f9f,brass=0xb59864,silver=0xbac2bf;
function muzzle(t,end,r,metal){
  if(t.attach('muzzle'))return;
  t.tube(end-3,0,3.34,r,metal);
  t.tube(end+.22,0,t.studio?2.05:.78,r*.67,ink);
}
function latch(t,x,y,c){
  const z=t.studio?17:t.floor?16:16.55;
  t.box(x,y,16,4.77,2*z,c);
  if(t.studio)for(let i=0;i<4;i++)t.box(x+1.44+3.7*i,y+.3,1.21,4.1,2*z,black);
}

// Rime Scout. A pale birch sporter with a rolled comb, steel butt plate,
// narrow wrist, recessed blue action and ice-safe loop lever.
function rime(t,{loft,pin,trigger,stamp}){
  const {box,tube,panel,attach,studio}=t;
  const birch=0xd7b985,sap=0xe4cb9c,oak=0xac8054,flake=0x7b8c94;
  if(!attach('stock')){
    loft([[0,0,-44,8],[3,3,-46,11],[10,3,-45,11.53]],iron,'rubber');
    loft([[8,2,-44,10.57],[21,6,-42,12.31],[92,5,-26,12.76],[127,-6,-21,10.44],
      [147,-6,-23,9.73],[171,-8,-27,11.37],[191,-8,-23,11.43]],birch,'wood',.72);
    loft([[13,4,-9,10.6],[21,9,-8,11.83],[77,8,-6,11.88],[98,4,-5,10.86]],sap,'wood');
    panel([[25,-7],[86,-7],[104,-12],[83,-20],[38,-28],[22,-23]],25.84,sap,0,true);
    panel([[11,-43],[14,-42],[14,3],[10,3]],22.14,oak,0,true);
    panel([[132,-13],[151,-10],[177,-16],[162,-27],[141,-22]],21.79,oak,0,false,'check');
    pin(17,-34,11.7,2.25,steel);
    if(studio)for(let i=0;i<7;i++)box(.33,-39+i*5.38,3.23,2.1,20.14,steel);
  }
  loft([[160,3,-17,9.73],[171,10,-16,12.2],[267,9,-17,12.38],[291,6,-13,11.3]],blue);
  loft([[159,-10,-18,9.62],[174,-8,-24,11.45],[236,-7,-26,12.67],
    [285,-8,-26,13.04],[356,-10,-23,12.2],[402,-11,-19,10.67],[413,-13,-17,7]],birch,'wood',.65);
  box(229,-28,51,6,24.73,iron);
  panel([[181,-21],[190,-23],[197,-38],[192,-40],[184,-33]],8.81,steel);
  panel([[192,-40],[197,-37],[222,-37],[226,-41],[205,-43]],8.82,steel);
  panel([[222,-38],[231,-22],[236,-23],[229,-38],[225,-41]],8.78,steel);
  trigger(205,-23);
  stamp('rime',166,-4.81,12.58,5.54,blue);
  stamp('33',200,-5.13,12.64,4.76,iron);
  box(217,-6.3,55,11.4,1.6,ink,12.2);
  let actionStart=t.faces.length;
  box(221,-4.81,46,8.54,1.78,nickel,12.62);box(226,1.42,38,1.1,1.4,silver,13.24);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
  box(182,-3,68,3,1.94,steel,-12.52);
  actionStart=t.faces.length;
  box(217,-6,6.72,6.29,8.77,iron,16.28);
  panel([[216,-4],[220,-4],[215,-15],[211,-14]],6.7,steel,20.65);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
  box(209,-16,7.86,5.47,7.3,black,20.35);
  pin(173,-14.4,12.62,2.47);pin(283,-15,13.29,2.33);
  tube(279,0,175.9,5.66,flake,0,'satin');tube(281,0,32,8.2,blue);
  loft([[285,2,-12,10.4],[300,3,-15,11.88],[368,1,-13,10.72],[398,-3,-14,9.84]],sap,'wood');
  box(300,-7,75,3.8,24.68,oak);box(304,-6.4,66,2.39,24.88,iron);
  loft([[393,3,-21,11.27],[397,3,-21,11.45],[401,1,-20,10.82]],iron);
  if(!attach('optic')){
    box(181,8,76,4.4,13.53,iron);
    for(const z of [-6,6])box(183,12,10,8,3.7,black,z);
    panel([[402,4],[414,15],[421,15],[424,4]],6.45,iron);box(414,14,5,4,4,brass);
  }
  box(219,-8,6.5,4.8,10.5,blue,-18.75);box(220,-7,4.6,3.3,9.4,nickel,-19.18);
  tube(431,0,13,6.02,iron);muzzle(t,456,6.82,flake);
}

// Harbour Tug. Salt-grey barrel over a green wraparound shroud.
// The fixed bridge rises above the receiver but clears a fitted sight.
function tug(t,{loft,pin,trigger,stamp}){
  const {box,tube,panel,attach,studio}=t,sea=0x476e66,deep=0x314e4b,stone=0x9fa193;
  if(!attach('stock')){
    loft([[0,3,-47,9.44],[3,6,-49,11.51],[12,5,-48,10.91]],black,'rubber');
    panel([[8,4],[17,2],[19,-29],[11,-44],[7,-44]],21.38,sea);
    panel([[11,-37],[76,-11],[84,-16],[15,-45]],13.57,steel);
    tube(9,-4,78,7.74,iron);tube(14,-4,47,9.06,deep,0,'rubber');
    pin(12,-35,11.42,3.64,stone);
  }
  loft([[74,4,-19,9.6],[83,10,-21,12.65],[179,11,-20,13.76],[204,5,-17,11.45]],sea,'satin',.43);
  box(86,-11,112,2.71,27.28,deep);
  panel([[79,-14],[185,-14],[187,-28],[149,-32],[89,-24]],25.31,deep);
  panel([[84,-19],[113,-22],[101,-73],[77,-71],[77,-55]],21.1,black);
  panel([[88,-27],[108,-30],[99,-67],[79,-66],[79,-57]],22.3,sea,0,false,'rubber');
  for(let j=0;j<6;j++)box(89-j*1.44,-34-j*4.91,16,2.1,22.59,deep);
  box(76,-75,26,5.34,22.87,ink);box(150,-34,37,15,25.31,iron);
  box(148,-35,41,4.24,26.23,stone);
  box(104,-42,34,3.19,9.85,iron);
  panel([[134,-40],[143,-22],[149,-22],[141,-42],[136,-42]],10,iron);
  trigger(121,-23);
  stamp('tug',92,-6.46,13.12,7.64,deep);
  box(125,-5,49,10,2.2,ink,13.1);
  let actionStart=t.faces.length;
  box(129,-3.65,39,7.32,1.76,stone,13.68);
  box(133,1.55,30,1.33,1.4,silver,14);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
  latch(t,114,-17,steel);pin(84,-12,13.21,2.36,stone);pin(174,-17,13.32,2.66);
  if(!attach('optic')){
    panel([[86,8],[95,8],[110,30],[101,31]],12.44,deep);
    panel([[153,30],[165,30],[180,8],[169,8]],12.44,deep);
    loft([[99,31,22,7.75],[103,34.52,25,8.94],[164,34.52,25,8.94],[168,31,22,7.75]],sea);
    for(const z of [-5,5])box(105,30,10,4,3.72,iron,z);
    panel([[245,3],[253,27],[262,27],[265,3]],8.25,deep);
    box(255,25,6,8.77,4.2,stone);
  }
  tube(184,0,117,7.6,stone,0,'satin');
  loft([[189,6,-18,10.8],[198,10,-22.5,13.48],[247,10,-22.5,13.72],
    [259,9,-20.7,13.41],[268,4,-14,10.44]],sea,'polymer',.63);
  for(let j=0;j<6;j++){
    const x=201+8.44*j;
    panel([[x,4],[x+5,4],[x+3,-8],[x-2,-8]],27.71,black);
    if(studio)box(x,-6.73,2.1,8.72,27.97,iron);
  }
  tube(265,0,8.34,10.22,black);tube(278,0,17.43,9.57,steel);
  for(let j=0;j<3;j++)tube(281+4.43*j,0,1.53,9.76,iron);
  muzzle(t,302,8.24,stone);
}

// Larch Match. Varnished beech, deep competition cheek piece on posts,
// fine stop lines on the underside and a hooded aperture near the muzzle.
function larch(t,{loft,pin,stamp,trigger}){
  const {box,tube,panel,attach,studio}=t;
  const beech=0xbb7237,amber=0xd59550,oil=0x754426,blued=0x374346;
  if(!attach('stock')){
    loft([[0,-1,-42,8],[4,2,-47,11.47],[11,3,-46,11.41]],black,'rubber');
    loft([[9,-2,-45,10.9],[19,-4,-43,12.64],[72,-7,-36,13.56],[110,-9,-23,12.18],
      [136,-12,-31,11.21],[152,-9,-36,12.14],[172,-6,-24,11.43]],beech,'wood');
    for(const x of [28,85]){
      box(x,-12,8,18,12,steel);box(x+2,-9.74,2,11,13,nickel);
      pin(x+4,-15,13.32,2.37,brass);
    }
    loft([[17,9,1,9.86],[25,14,-2,12.45],[88,14,-2,13.22],[105,8,1,10.17]],amber,'wood');
    panel([[35,-19],[62,-17],[79,-22],[68,-27],[34,-29]],27.28,0xc88647,0,true);
    for(let j=0;j<3;j++)box(39+j*3,-22-j*2.17,22-j*1.21,.49,27.45,amber);
    panel([[129,-15],[148,-9],[165,-15],[155,-31],[140,-32]],24.53,oil,0,false,'check');
    box(9,-40,3.87,36,23.7,steel);
  }
  loft([[157,5,-14,10.44],[172,10,-18,12.8],[273,9,-18,12.76],[299,6,-11,10]],blued);
  loft([[159,-8,-26,10.81],[183,-8,-25,11.5],[258,-6,-27,12.11],
    [328,-7,-24,13.3],[393,-9,-21,12.67],[427,-10,-16,9.13]],beech,'wood');
  box(233,-28,45,5,24.57,black);
  panel([[177,-21],[187,-21],[192,-36],[185,-39]],10.4,blued);
  box(185,-41,39,4.14,10,blued);panel([[221,-40],[229,-24],[235,-24],[226,-41]],10,blued);
  trigger(204,-24);
  box(179,-4.4,50,8.72,26.21,iron);stamp('larch',183,-3.7,13.21,6.92,black);
  let actionStart=t.faces.length;
  box(232,-5.9,43,10,26.2,ink);box(235,-5,35,8.21,26.4,nickel);box(240,.41,24,1.32,26.65,silver);
  box(222,-7,6,5,45.34,iron);box(220,-9,10,9,48,steel);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
  if(studio)for(let i=0;i<3;i++)box(221+i*3,-8,1,7,48,black);
  for(const x of [174,290])pin(x,-13,12.81,2.45,brass);
  tube(287,0,194,6.84,blued,0,'satin');tube(288,0,28,9.75,iron);
  loft([[298,0,-16,11.23],[314,1,-19,13.66],[396,0,-18,13.02],[421,-3,-16,9.48]],amber,'wood');
  box(311,-21,94,3.5,25.97,iron);box(316,-20.31,78,1.41,26.41,steel);
  if(studio)for(let i=0;i<13;i++)box(320+i*5.8,-20.62,1.16,2,26.7,ink);
  if(!attach('optic')){
    box(174,9,25,4,16,blue);tube(177,14,10,6,black);tube(176,14,3,4.31,steel);
    tube(175,14,2,2.88,ink);
    box(431,4,13,9,7.43,black);tube(430,14,17,6,blued);
    tube(446,14,1.7,4.34,ink);box(447,10,1.1,5,1.27,brass);
  }
  tube(435,0,29,8.19,iron);tube(461,0,3,8.72,brass);tube(465,0,12,8,blued);
  muzzle(t,482,7.22,steel);
}

// Shrew. Short copper-coloured receiver, bent steel wire heel, folded
// rear notch, and a deep black checkered nose with a forward hand stop.
function shrew(t,{loft,pin,stamp,trigger}){
  const {box,tube,panel,attach,studio}=t,oxide=0x985640,red=0xbb7052,coal=0x454648;
  if(!attach('stock')){
    for(const z of [-7.8,7.8]){
      tube(6,-6,86,2.74,steel,z);tube(58,-6,31,4.13,black,z);
      panel([[7,-36],[9,-41],[81,-15],[81,-10]],4.92,steel,z);
    }
    panel([[0,-37],[1,-5],[6,-2],[10,-5],[13,-40],[8,-45],[3,-44]],20.39,black,0,false,'rubber');
    pin(6,-36,10.67,2.83);pin(6,-7,10.67,2.78);
  }
  loft([[72,4,-18,9],[83,12,-23,12.32],[180,11,-22,13.4],[197,6,-18,11]],oxide,'satin',.43);
  panel([[80,-10],[185,-10],[183,-26],[145,-32],[84,-23]],26.18,coal);
  box(80,-12.3,109,2.46,26.62,black);box(145,-35,35,16,25.47,oxide);
  box(142,-36,40,3.82,26.43,coal);
  panel([[85,-21],[109,-21],[112,-31],[103,-72],[82,-71],[80,-55]],21.68,black);
  panel([[88,-29],[107,-32],[99,-66],[84,-66],[83,-56]],22.85,coal,0,false,'check');
  box(80,-75,25,5,23.32,ink);pin(92,-57,11.76,2.32,brass);
  box(107,-41,25,3.91,8.87,black);panel([[129,-40],[141,-23],[146,-23],[134,-41]],8.9,black);trigger(121,-24);
  box(122,-5,42,9.63,26.62,ink);
  let actionStart=t.faces.length;
  box(128,-3,32,6.47,26.86,steel);
  box(130,1.14,26,1.34,27.01,nickel);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
  stamp('shrew',84,-5.44,12.84,6.43,oxide);
  latch(t,101,-17.4,red);pin(79,-10.67,12.98,2.57);pin(174,-17,13.35,2.77);
  box(82,9,94,5,16.81,coal);
  if(!attach('optic')){
    for(let i=0;i<8;i++)box(86+10*i,12,6.8,3,18.7,black);
    for(const z of [-5,5])box(83,14,11,6,3.47,iron,z);
    panel([[225,8],[230,17],[239,17],[241,6]],7.13,black);
    box(232,16,3,3,4.1,red);
  }
  tube(185,0,103,6.44,iron);
  loft([[183,6,-16,9.98],[191,9,-21,13],[238,9,-21,13.76],[247,7,-17,10.6]],black,'rubber');
  panel([[231,-15],[243,-13],[248,-30],[245,-35],[239,-34],[233,-24]],23.68,oxide);
  for(let j=0;j<6;j++)box(195+6.52*j,-18,2.29,16.54,27.88,coal);
  loft([[186,5,-3,11.73],[197,9,-5,13.97],[234,9,-5,14.03],[241,6,-3,12]],red);
  if(studio)for(let j=0;j<4;j++)box(202+7*j,-2,4.82,4.19,28.28,black);
  tube(246,0,13,9,iron);tube(256,0,3,9.54,red);tube(266,0,18,8.52,black);
  muzzle(t,288,7.66,steel);
}

// Bison Seven. A long brushed barrel with a ventilated rib, black antler
// scales and seven scallops around a separate fluted steel cylinder.
function bison(t,{loft,pin,stamp,trigger}){
  const {tube,box,panel,stud,studio,attach,faces}=t;
  const antler=0x322e2d,groove=0x1d1d1d,horn=0x544944,brushed=0xa8afae;
  loft([[0,7,-12,7],[13,18,-21,11.81],[29,14,-29,12.31],[41,7,-30,10.87]],steel);
  panel([[-5,14],[2,19],[15,9],[15,1],[8,0]],10.35,iron);
  box(-5,14,10.45,6.1,11.61,steel);
  panel([[5,-14],[33,-22],[42,-84],[30,-89],[7,-87],[-3,-72],[-2,-43]],23.24,steel);
  panel([[7,-16],[31,-23],[39,-82],[29,-86],[6,-84],[-2,-68],[0,-45]],27.82,antler);
  // Raised pale veins stop at different heights on each scale.
  for(let i=0;i<6;i++){
    const x=4.11+i*4.37,y=-79+(i%3)*5;
    panel([[x,-42],[x+1.05,-31],[x+2.61,-42],[x+5,y],[x+3.44,y-2]],
      28.43,i%2?groove:horn);
    if(studio)panel([[x+1.15,-42],[x+1.96,-36],[x+3.21,-61],[x+2.85,-60]],28.62,0x6c5d4d);
  }
  stud(18,-33,14.61,6.13,brass);stud(18,-33,14.94,4.46,black);
  pin(22,-65,14.68,3.36,nickel);
  panel([[17,9],[32,23],[98,23],[121,11],[113,8]],18.61,steel);
  if(!attach('optic')){
    box(23,20,16,5,13.91,iron);
    for(const z of [-5,5])box(25,23,9,4,3.52,black,z);
  }
  panel([[19,-12],[100,-16],[106,-24],[94,-32],[30,-32]],21.91,steel);
  panel([[30,-31],[35,-31],[42,-47],[36,-48]],9.13,steel);
  box(36,-50,28,4.21,9.24,steel);
  panel([[61,-48],[71,-30],[77,-30],[66,-50]],9.32,steel);
  trigger(53,-31);pin(24,-11,12.74,3.33,brass);
  box(11,-6,15,6.33,5.36,iron,-12.53);
  const moving=t.faces.length;
  const count=7,n=count*(studio?12:6),rad=2*Math.PI/n,y=-5.5;
  tube(33,y,3.52,24.6,iron);tube(36,y,2.87,24.47,brushed);
  const ring=(x,flute)=>Array.from({length:n},(_,i)=>{
    const a=i*rad,r=24.18-flute*Math.max(0,Math.cos(a*count))**1.64;
    return [x,y+r*Math.sin(a),r*Math.cos(a)];
  });
  let prev=ring(38.7,0);
  for(const [x,d] of [[43,0],[50,2.87],[76,2.87],[82,0],[87,0]]){
    const next=ring(x,d);
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      faces.push({pts:[prev[i],next[i],next[j],prev[j]],color:d&&Math.cos((i+.5)*rad*count)>.1?steel:brushed,material:'satin'});
    }
    prev=next;
  }
  tube(86.83,y,2.47,23.9,nickel);
  for(let i=0;i<count;i++){
    const a=Math.PI/2+2*Math.PI*i/count,b=y+15.41*Math.sin(a),z=15.41*Math.cos(a);
    tube(89,b,.61,5.47,iron,z);if(studio)tube(89.52,b,.18,4.22,ink,z);
  }
  for(let i=moving;i<t.faces.length;i++)t.faces[i].moving=true;
  loft([[90,13,-27,12.04],[102,14,-24,11.65],[115,11,-14,10.51],[227,10,-14,10.17],
    [233,6,-10,9.46]],brushed,'satin');
  tube(102,-13,84,4.51,steel);tube(105,-13,19,5.2,iron);
  box(107,14,117,3.4,8.62,iron);
  for(const x of [107,138,173,210])box(x,8,9,8,8.54,steel);
  stamp('bison',127,-6.33,10.46,6.42,steel);
  panel([[205,16],[216,23],[222,23],[225,16]],6.41,black);box(215,22,4,3,4.13,brass);
  tube(220,1,15,9.77,nickel);
  if(!attach('muzzle')){tube(234,1,3,9.91,steel);tube(236,1,2,6.17,ink)}
}

// Sleet. Wide stamped cover, narrow cold-weather grip and shortened
// ventilated barrel jacket. The folded feet run under the exposed barrel.
function sleet(t,{loft,pin,stamp,trigger}){
  const {box,panel,tube,attach,studio}=t,slate=0x546d7d,storm=0x394e60,frost=0x85949a;
  if(!attach('stock')){
    loft([[0,1,-54,10],[4,4,-56,12.4],[12,4,-55,12]],black,'rubber');
    panel([[7,-6],[15,6],[99,5],[101,-17],[13,-28]],23.34,slate);
    panel([[99,5],[134,1],[141,-17],[101,-17]],23.34,slate);
    loft([[14,2,-12,12.12],[23,8,-10,13.2],[83,8,-8,13.48],[99,3,-8,11]],storm,'rubber');
    panel([[14,-54],[97,-17],[127,-16],[21,-55]],15.4,storm);
    panel([[10,-50],[12,-17],[29,-20],[38,-45],[21,-55]],22.17,slate);
    pin(19,-39,11.3,4.36,frost);
    box(116,-23,19,24,25.7,iron);
  }
  loft([[127,6,-18,12.22],[138,10,-20,14.77],[250,11,-14,15.02],[269,6,-13,13.27]],iron,'satin',.36);
  loft([[129,9,3,13.24],[140,15,2,15.82],[245,15,0,15.82],[263,10,-3,14.04]],slate);
  box(132,1.81,126,2.11,32.42,storm);box(145,6.42,79,3.46,31.94,frost);
  panel([[130,-11],[189,-11],[193,-24],[176,-26],[137,-25]],26.72,storm);
  panel([[141,-21],[167,-24],[150,-73],[124,-71],[125,-55]],22.17,black);
  panel([[144,-29],[162,-31],[147,-68],[128,-65],[130,-53]],23.13,storm,0,false,'check');
  box(123,-75,29,5.62,23.73,ink);
  box(156,-42,22,3.94,9.1,iron);panel([[175,-41],[185,-23],[191,-23],[181,-42]],9.12,iron);
  trigger(170,-22);pin(139,-15,14.13,2.87);
  box(189,-15,72,6.15,31.22,blue);box(189,-13,23,4.31,34.7,slate);
  box(195,-7,46,9.2,31.13,ink);
  let actionStart=t.faces.length;
  box(199,-5,39,5.89,31.42,steel);
  box(204,-2,29,1.16,31.62,silver);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
  stamp('sleet',145,-8.46,14.78,6.61,blue);
  if(!attach('optic')){
    panel([[142,14],[145,23],[161,23],[169,14]],18.46,iron);
    for(let j=0;j<7;j++)box(174+9*j,13.76,6.61,4,19.37,black);
    panel([[369,6],[380,18],[392,18],[398,6]],8.41,iron);
    box(384,17,6,5.88,4.35,frost);
  }
  tube(247,0,226,7.33,steel);tube(250,0,34,10.18,iron);
  loft([[256,9,-18,13.36],[271,12,-20,14.36],[340,11,-21,14.64],
    [365,8,-17,13.61],[372,4,-11,11.23]],storm,'satin');
  for(let j=0;j<8;j++){
    const x=273+10.44*j;
    panel([[x,-6],[x+2,6],[x+8.3,6],[x+6,-6]],29.62,ink);
    if(studio)panel([[x+1,-4],[x+3,4],[x+4.31,4],[x+2,-4]],29.78,steel);
  }
  box(260,-18,103,5.41,30.12,slate);box(273,-16,79,1.7,30.47,frost);
  tube(371,0,10,11.47,black);
  for(const side of [-1,1]){
    const z=side*9.93;
    tube(311,-21,82,2.67,steel,z);tube(317,-21,38,3.21,iron,z);
    box(307,-27,7,11.22,8,black,z);
    panel([[377,-7],[384,-5],[395,-21],[387,-25]],7.26,steel,z);
  }
  pin(385,-12,14.22,4.82,black);pin(385,-12,14.44,2.67,frost);
  tube(416,0,18,8.4,black);tube(433,0,36,10.44,blue);
  for(let i=0;i<3;i++)tube(439+i*9.1,0,4.67,10.76,iron);
  muzzle(t,474,9.41,frost);
}
