// Issued profiles retain the original rig coordinates, part transforms and
// magazine paths. The benchtop meshes add finer markings, pins and knurls.
export function emberArms(workshop){
  const build=model=>t=>model(t,workshop(t));
  return {
    'rifle-cirque':build(cirque), 'carbine-rook':build(rook),
    'smg-kite':build(kite), 'smg-dart':build(dart),
    'pistol-fjord':build(fjord), 'pistol-adler':build(adler)
  };
}
const ink=0x13181b,black=0x24282a,iron=0x364049,steel=0x58636a,
  satin=0x879294,nickel=0xb4b8b2,bronze=0xb99863;
const lateral=t=>t.studio?17:t.floor?16:16.55;

function controls(t,left,right,reach){
  for(const [side,[x,y,w,h,metal]] of [[-1,left],[1,right]]){
    t.box(x,y,w,h,reach-10.9,metal,side*(reach+10.9)/2);
    if(t.studio)for(let j=0;j<4;j++)t.box(x+w*(.12+.22*j),y+h*.13,.89,h*.74,.32,ink,side*(reach-.16));
  }
}
function bore(t,end,r,metal){
  if(t.attach('muzzle'))return;
  const extra=t.studio?2.27:1;
  t.tube(end-2.51,0,2.98,r,metal);t.tube(end+.44,0,extra-.44,r*.69,ink);
}

// Cirque .338. Free-floating blue barrel, raised comb on twin supports,
// glacial blue anodised chassis with an open steel bolt and thumb shelf.
function cirque(t,{loft,pin,stamp,trigger}){
  const {box,stud,tube,panel,studio,attach}=t;
  const ice=0x618aa2,blue=0x35556c,slate=0x3c4c57;
  if(!attach('stock')){
    loft([[0,-3,-45,9.35],[3,1,-49,11.41],[10,1,-48,12.23]],black,'rubber');
    box(9.67,-46,5.77,44,22.61,steel);
    tube(11,-30,42,4.4,iron);tube(11,-9,44,6.47,steel);
    panel([[29,-3],[148,-3],[162,-10],[152,-23],[75,-21],[46,-35],[30,-35]],21.35,blue);
    panel([[38,-16],[82,-16],[63,-23],[48,-29],[38,-29]],22.41,ink);
    for(const x of [49,99]){box(x,-8.3,8.46,18.47,12.66,satin);pin(x+4,-10,11.38,3,steel)}
    loft([[29,10,2,8.14],[40,16,-1,13.43],[92,16,-2,14.21],[114,14,-2,13.48],[126,7,.61,9.62]],slate,'rubber');
    box(37,-2.34,78,3.29,23.5,ice);
    box(34,-41,17,8,15.2,iron);pin(42,-37.1,9.1,2.1,bronze);
    if(studio)for(let j=0;j<6;j++)box(1.74,-42+j*6.76,4.91,3.35,23.63,iron);
  }
  loft([[132,1,-16,9.31],[153,6,-22,12.41],[183,7,-23.91,12.99],[271,6,-25.77,13.13],
    [309,2,-21,13.71],[395,-1,-19,12.47],[414,-3,-15,9.91]],blue,'satin',.4);
  panel([[152,-18],[195,-22],[184,-49],[180,-71],[151,-74],[146,-67],[157,-29]],23.26,black,0,false,'rubber');
  panel([[160,-29],[187,-29],[177,-56],[174,-67],[151,-68]],24.71,slate,0,false,'check');
  box(149,-75,32,6.69,25.82,iron);pin(166,-60,12.55,2.42);
  panel([[183,-38],[222,-39],[228,-43],[182,-42]],11.51,iron);
  panel([[219,-41],[225,-21],[231,-20],[228,-43]],11.5,iron);
  trigger(202,-24.1);
  panel([[229,-17],[283,-17],[279,-30],[232,-30]],25.72,slate);
  box(233,-31.14,45,3.32,26.2,black);
  tube(157,0,156.2,11.87,iron);
  box(154,-6,152,12,24.03,slate);
  panel([[208,-6],[211,6],[278,6],[286,1],[278,-6]],1.47,ink,12.51);
  let actionStart=t.faces.length;
  tube(212,.2,64,4.68,steel,10.02);tube(216,.62,45.47,3.23,satin,11.71);
  box(201,-.72,5.76,6.02,42.56,steel);
  stud(203.7,1.64,24,3.41,iron);
  box(184,-10.5,23.56,5.1,5.71,steel,20);
  box(180,-14,13,11.24,10,black,21);
  for(let i=0;i<4;i++)box(181.61+3*i,-13.42,1,9.78,10.6,steel,20.7);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
  stamp('cirque',246,-16.3,13.42,5.21,iron);
  for(const x of [158,217,288])pin(x,-13,13.53,2.89,satin);
  if(!attach('optic')){
    box(164,9,132,5,16.1,black);
    for(let j=0;j<14;j++)box(165+j*9.43,13.52,6.11,2.46,18.35,steel);
    box(174,15.2,11,4.8,9.35,black);
  }
  tube(298,0,27,12,steel);tube(322,0,231,8.24,ice);tube(329,0,77,10,blue);
  for(let j=0;j<7;j++){
    const x=301+j*14.55;
    panel([[x,-12.61],[x+3,-6.43],[x+12,-6.43],[x+9,-12.61]],27.04,iron);
    panel([[x+1,-11.7],[x+3.9,-7.6],[x+10.34,-7.6],[x+8,-11.7]],27.37,ink);
  }
  box(305,-19,94,3.11,22.89,black);tube(408,0,5.21,9.27,satin);
  tube(531,0,7.14,8.84,steel);tube(536,0,29.56,10.31,slate);
  if(!attach('muzzle'))for(let j=0;j<3;j++)tube(541+j*7.56,0,3.6,10.62,black);
  bore(t,567,9.5,steel);
  if(studio)for(let j=0;j<5;j++)tube(420.41+j*3.74,0,1.54,8.34,blue);
}

// Rook 18. Short blue carbine with a raised carry loop and contrasting
// steel heat shield. A separate latch and heel sit below the tapered butt.
function rook(t,{loft,pin,stamp,trigger}){
  const {box,panel,tube,attach,studio}=t;
  const navy=0x293e53,blue=0x405d77,ash=0x788287;
  if(!attach('stock')){
    loft([[0,-4,-43,8],[3,1,-47,11.71],[11,1,-46,12.47]],black,'rubber');
    tube(11,-7,124.52,8.47,iron);
    panel([[9,1],[72,1],[98,-4],[95,-13],[38,-20],[9,-20]],22.13,navy);
    panel([[9,-20],[33,-20],[19,-45],[10,-46]],22.13,navy);
    loft([[8,1,-10,9.3],[19,4,-13,13.51],[78,4,-12,13.41],[96,-1,-11,10.17]],blue,'polymer');
    panel([[19,-36],[61,-13],[83,-11],[76,-18],[22,-43]],14.53,iron);
    box(41,-27,24,5.33,15.43,steel);pin(63,-21.54,11.46,3.17,bronze);
    tube(117,-7,14,9.61,steel);
    if(studio)for(let j=0;j<5;j++)box(19+j*10.5,-8.71,4.32,8.13,27.14,navy);
  }
  loft([[122,2,-14,9.8],[131,11,-19,12.32],[166,12.14,-22,13.25],[240,11.9,-20,13.31],
    [252,7,-16,10.39]],navy,'satin',.38);
  panel([[127,-9],[249,-9],[247,-29],[204,-31],[196,-23],[153,-26],[127,-19]],25.71,blue);
  panel([[139,-20],[173,-23],[167,-35],[153,-68],[129,-72],[126,-65]],22.91,black);
  panel([[142,-28],[164,-29],[151,-65],[130,-65]],24.32,navy,0,false,'check');
  panel([[126,-65],[155,-66],[154,-75],[129,-75]],25.27,iron,0,false,'rubber');
  box(162,-42,34,3.73,10.72,iron);
  panel([[193,-40],[199,-21],[204,-23],[197,-42]],10.71,iron);trigger(180,-23.2);
  panel([[205,-15],[247,-15],[248,-29],[240,-33],[204,-32]],26.7,navy);
  box(204,-33,42,3.41,27.66,iron);
  panel([[176,6],[229,6],[237,2],[232,-6],[173,-5]],1.51,ink,13.01);
  let actionStart=t.faces.length;
  box(179,-3.47,47.53,7.51,1.49,ash,13.57);box(183,.6,40,1.5,1.37,nickel,13.89);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
  stamp('rook',141,-2.71,13.34,5.02,blue);
  controls(t,[139,-16,22,4.67,iron],[193,-17,9.47,5.37,steel],lateral(t));
  for(const x of [134,166,236])pin(x,-13,13.69,2.55);
  if(!attach('optic')){
    panel([[132,9],[142,29],[150,27],[146,9]],13.52,iron);
    panel([[214,9],[207,27],[215,29],[235,10]],13.51,iron);
    panel([[141,23],[143,30.44],[214,30.44],[222,23]],15.41,steel);
    box(153,28,52,2.16,16.44,black);
  }
  tube(241,0,120.51,6.46,iron);
  loft([[245,8,-15,10.21],[255,11,-19,13.44],[308,10,-19,13.64],[318,6,-14,10.91]],ash,'satin',.58);
  for(let i=0;i<6;i++){
    const u=256+i*8.89;
    panel([[u,-5.79],[u+3,3],[u+8,3],[u+5,-5.79]],27.33,black);
    box(u,-15.8,3.43,6.88,25.17,blue);
  }
  tube(316,0,8,9.41,black);
  panel([[314,3],[320,19],[325,19],[331,4]],7.55,iron);
  box(320,18,5,4,3.83,bronze);
  tube(342,0,19.61,8.94,navy);tube(345,0,3,9.24,steel);
  bore(t,363,8.25,ash);
}

// Kite 10. A turquoise, clamshell upper sweeps into a deep, ribbed front
// sleeve. A single offset spar holds the folded steel shoulder shoe.
function kite(t,{loft,pin,stamp,trigger}){
  const {box,panel,tube,attach,studio}=t,sea=0x3d7779,teal=0x285456;
  if(!attach('stock')){
    panel([[0,-3],[9,2],[13,-1],[17,-37],[14,-42],[5,-43]],16.8,iron);
    panel([[0,-4],[4,-2],[9,-39],[5,-43],[1,-37]],20.81,black,0,false,'rubber');
    panel([[8,-32],[10,-39],[70,-13],[75,-3],[59,-6]],10.49,steel);
    tube(9,-5,70,5.28,teal);tube(11,-5,45.6,6.14,sea);
    box(65,-19,13,21,19.6,black);pin(71,-8.8,12.17,5.19,satin);
    pin(11,-33,10.21,2.68,bronze);
  }
  loft([[70,1,-12,9.1],[79,9.6,-16,12.7],[97,13,-17,13.59],[185,12,-20,13.66],
    [211,11,-19,13.16],[226,6,-12,8.76]],sea,'polymer',.48);
  panel([[77,-10],[196,-9],[188,-24],[161,-23],[109,-26],[84,-23]],25.31,teal);
  panel([[82,-19],[113,-20],[112,-34],[102,-72],[79,-73],[77,-67]],23.88,teal,0,false,'rubber');
  panel([[86,-27],[109,-27],[99,-65],[82,-66]],25.14,black,0,false,'check');
  box(77,-75,27,6.61,24.42,iron);
  panel([[108,-38],[138,-38],[143,-42],[105,-42]],11.51,iron);
  panel([[138,-38],[149,-29],[155,-29],[143,-42]],11.51,iron);
  trigger(126,-24.33);
  panel([[146,-13],[193,-15],[188,-36],[147,-35]],26.18,iron);
  box(147,-37,41,4,27.46,black);box(154,-29,27,3.61,26.61,steel);
  panel([[130,-5],[132,7],[176,7],[182,1],[179,-6]],1.5,ink,13.15);
  let actionStart=t.faces.length;
  box(134,-3.41,39,7.64,1.74,steel,13.54);box(141,1.4,29,2.2,1.42,nickel,13.94);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
  stamp('kite',95,-4,13.51,5.38,teal);
  controls(t,[89,-16,16,5.5,black],[138,-16.5,8.4,6.2,bronze],lateral(t));
  for(const x of [84,116,181])pin(x,-12.69,13.57,2.49);
  if(!attach('optic')){
    box(84,10.1,103,4.32,13.66,black);
    for(let i=0;i<10;i++)box(86+9.72*i,14.14,6.1,2.14,15.6,steel);
    box(93,15.69,11,4.31,9.66,black);
  }
  tube(213,0,86,5.97,steel);
  loft([[189,7,-16,11.39],[198,9,-23,13.66],[241,9,-22,13.86],[253,5,-17,11.28]],teal,'rubber');
  for(let i=0;i<6;i++){
    const x=198+7.93*i;
    panel([[x+2.76,6],[x+5.74,6],[x+4,-18],[x,-18]],28.04,black);
  }
  tube(250,0,11,9.18,iron);tube(264,0,25,8.13,black);tube(288,0,11.37,7.6,steel);
  panel([[250,4],[254,18],[260,18],[265,4]],8.13,iron);
  box(255,16,4,3,3.14,bronze);
  bore(t,301,7.53,iron);
  if(studio)for(let i=0;i<6;i++)tube(267+i*3.46,0,1.53,8.31,steel);
}

// Dart Courier. Twin wire rails, short orange-lacquer jacket and steel
// spine. The nose shield terminates immediately in front of the support hand.
function dart(t,{loft,pin,stamp,trigger}){
  const {box,panel,tube,attach,studio}=t,orange=0xc46934,umber=0x814129;
  if(!attach('stock')){
    tube(6,-5,79,3.79,steel);tube(9,-28,77,3.08,iron);
    panel([[0,-4],[3,0],[8,0],[14,-34],[11,-39],[5,-39]],11.43,black);
    panel([[9,-26],[48,-5],[53,-6],[11,-30]],5.17,steel);
    box(69,-31,17,29,18,iron);
    for(const y of [-5,-28])pin(76,y,10.87,3.41,satin);
    box(69,-21,13,8.66,21.58,umber);
  }
  loft([[71,3,-11,9],[79,10,-13,12.38],[186,10,-13,12.7],[197,5,-10,10.3]],iron);
  panel([[77,-7],[192,-6],[189,-17],[167,-20],[149,-22],[92,-24],[77,-18]],25.45,orange);
  panel([[88,-19],[118,-22],[113,-31],[96,-71],[72,-72],[69,-66]],21.56,black);
  panel([[91,-26],[111,-29],[94,-66],[73,-66]],23.92,umber,0,false,'check');
  for(let i=0;i<4;i++)box(90-i*3.1,-33-i*8,15,2.87,24.13,iron);
  panel([[69,-65],[99,-66],[96,-75],[71,-75]],25.59,iron);
  box(106,-42,34,5,10.51,black);
  panel([[136,-37],[141,-21],[146,-21],[140,-42]],10.51,black);
  trigger(123,-22.74);
  panel([[141,-12],[181,-13],[180,-29],[141,-29]],26.08,black);
  box(140,-30,41,3.76,27.1,steel);
  panel([[117,-4],[119,6],[161,6],[167,2],[165,-5]],1.73,ink,12.25);
  let actionStart=t.faces.length;
  box(122,-2.33,37.46,6.41,1.28,steel,13.21);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
  stamp('dart',89,-4.16,12.72,4.5,ink);
  controls(t,[90,-14,17.44,4.51,steel],[127,-17,10.64,5.26,black],lateral(t));
  pin(81,-12,13.07,2.46);pin(169,-12,13.68,2.39,bronze);
  if(!attach('optic')){
    box(78,9.4,101,3.42,13.16,black);
    for(const s of [-1,1])box(88,12.65,9,7.35,3.61,iron,5.76*s);
    box(97,13.1,29,2.51,10.32,steel);box(99,12.51,5,3.82,12.41,black);
  }
  tube(185,0,76.37,6.41,iron);
  loft([[179,8,-15,11.69],[188,10.52,-20,13.06],[223,10,-19,13.43],[232,6,-13,11.14]],orange,'satin',.48);
  for(let j=0;j<4;j++){
    const x=188+9*j;
    panel([[x,3],[x+5,4],[x+7,-5],[x+1,-5]],26.94,ink);
    box(x,-15,6.14,5.18,26.29,umber);
  }
  box(192,-21,27.15,4.31,21.62,iron);
  panel([[218,6],[222,17],[229,17],[232,4]],8.64,black);
  tube(229,0,8.43,9.74,steel);tube(242,0,19.69,8.81,black);
  bore(t,263,8.51,steel);
  if(studio)for(let j=0;j<6;j++)box(175+j*3.36,6,1.76,3.56,20.06,steel);
}

// Fjord 10. Burnt-orange winter frame, short rear spur, contrasting blued
// grip and a white inlaid mountain badge on the scalloped grip.
function fjord(t,{loft,pin,stamp,trigger}){
  const {panel,stud,box,tube,attach,studio}=t;
  const orange=0xd46f32, ember=0x934222, blue=0x345566, snow=0xc2dce2;
  let actionStart=t.faces.length;
  loft([[1,-1,-9,9.21],[6,9,-10,11.67],[14,12.66,-10,12.52],
    [86,12.66,-10,12.77],[104,11.21,-10,12.71],[177,11.21,-10,12.49],
    [187,5.33,-9,10.11]],orange,'satin',.38);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
  panel([[-7,7],[-5,10],[5,7],[13,-7],[7,-12],[-2,-4]],11.72,iron);
  stud(.5,1.31,6.4,3.71,steel);stud(.5,1.31,6.57,2.3,ink);
  panel([[-6,-11],[4,-8],[185,-9],[177,-15],[106,-20],[27,-24],[5,-18]],23.41,ember);
  box(5,-11.37,176,2.14,24.83,ink);
  actionStart=t.faces.length;
  panel([[16,9],[78,9],[95,12],[26,12.74]],23.7,0xe18e51);
  for(let j=0;j<7;j++){
    const x=9+4.33*j;
    panel([[x,-6],[x+2.31,-6],[x+6.42,7],[x+4.26,7]],25.91,ember);
  }
  panel([[63,-4],[65,7],[100,7],[104,1],[100,-5]],1.74,ink,12.82);
  box(69,-2.74,30,8.43,1.55,steel,13.34);box(73,3,23,1.41,1.22,nickel,13.82);
  box(70,11.33,30,2.11,10.18,iron,2.94);box(72,12.13,25,1.78,8.4,steel,2.91);
  stamp('fjord',111,-3.68,12.91,5.28,ember);
  for(let i=0;i<4;i++){
    const x=150+i*5.62;
    panel([[x,-7],[x+2.2,-7],[x+5.1,6],[x+3,6]],25.64,ember);
  }
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
  panel([[45,-13],[172,-13],[155,-22],[89,-25],[49,-24]],22.11,orange);
  for(let i=0;i<5;i++)box(100+10.4*i,-23.8,5.7,4.92,22.93,steel);
  tube(180,0,7.64,8.52,iron);
  if(!attach('muzzle')){tube(186,0,4.22,7.73,steel);tube(190,0,1.4,5.56,ink)}
  actionStart=t.faces.length;
  if(!attach('optic')){
    panel([[15,10],[17,17],[29,17],[35,10]],16.9,black);
    for(const s of [-1,1])box(17,16,8,5,4.18,iron,s*6.26);
  }
  panel([[164,10],[171,15],[175,15],[179,10]],6.1,black);box(171,14.1,3,2.11,6.32,snow);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
  panel([[8,-16],[54,-22],[51,-36],[36,-92],[3,-92],[1,-73]],23.43,orange,0,false,'rubber');
  panel([[12,-24],[47,-29],[33,-87],[6,-87],[4,-75]],25.28,iron,0,false,'check');
  for(const [x,y] of [[44,-37],[40,-52],[36,-67]])stud(x,y,12.61,4.78,blue);
  panel([[9,-66],[14,-37],[42,-41],[37,-65]],25.79,blue);
  panel([[12,-60],[24,-41],[32,-56],[27,-53],[24,-49],[17,-60]],26.08,snow);
  panel([[21,-61],[32,-47],[37,-60],[32,-54],[26,-61]],26.13,orange);
  pin(20,-76,13.27,3.31,satin);
  box(3,-92,34,4,24.92,ink);
  box(45,-46,38,4.34,10.72,blue);
  panel([[79,-44],[84,-39],[85,-24],[92,-23],[90,-39],[83,-46]],10.66,blue);
  trigger(65,-24.37);
  controls(t,[13,-17.5,19,4.1,steel],[36,-20.81,21.21,4.8,iron],studio?16.57:14.9);
  pin(45,-25,12.69,2.51,bronze);
}

// Adler 45. Olive duty frame under a dark parkerised upper, dovetail sights,
// broad tang and raised stippled back strap. The heel sits above the floorplate.
function adler(t,{loft,pin,stamp,trigger}){
  const {box,panel,tube,stud,attach,studio}=t;
  const olive=0x69744a,moss=0x494f36,sage=0x90956a;
  let actionStart=t.faces.length;
  loft([[0,1,-6,9.19],[5,10.41,-9,11.8],[12,13.3,-9,12.66],
    [154,13.3,-9,12.9],[172,11.3,-8,12.26],[180,6,-6,9.39]],iron,'satin',.38);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
  panel([[4,-8],[178,-7],[177,-15],[87,-23],[12,-21],[.2,-14]],24.17,olive,0,false,'polymer');
  box(8,-10.2,168,2.21,24.83,ink);
  actionStart=t.faces.length;
  panel([[11,7],[24,12],[149,12],[163,7]],24.64,steel);
  for(let j=0;j<8;j++)box(10+j*4.3,-6,1.73,14.3,26.02,black);
  panel([[50,-4.21],[55,7.7],[87,7.7],[92,3],[90,-5]],1.83,ink,12.63);
  box(58,-3.1,30,8.77,1.78,steel,13.08);
  box(59,3.37,24,1.47,1.63,satin,13.48);
  box(54,12,32,1.94,13.67,ink,1.88);box(59,12.81,25,1.37,11.68,steel,1.94);
  stamp('adler',102,-4.34,12.86,5.79,black);
  panel([[132,-6],[150,-6],[167,2],[164,5],[151,1],[135,1]],25.93,black);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
  panel([[49,-18],[165,-12],[154,-24],[91,-26],[54,-24]],22.32,moss);
  for(let i=0;i<4;i++)box(110+i*11.13,-24.11,7.4,5.13,22.97,olive);
  tube(173,0,6.41,7.93,black);
  if(!attach('muzzle')){tube(179,0,3,7.47,satin);tube(181.8,0,1.6,5.63,ink)}
  actionStart=t.faces.length;
  if(!attach('optic')){
    box(8,11,23,5.67,16.41,black);
    for(const s of [-1,1]){box(11,16,11,6,5,black,s*5.48);box(14,17,4,3.77,5.33,sage,s*5.51)}
  }
  panel([[151,12],[157,17],[166,17],[171,11]],6.18,black);box(157,15,5,2.72,6.37,bronze);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
  panel([[12,-17],[57,-21],[53,-37],[37,-89],[4,-91],[.52,-73]],23.82,olive,0,false,'polymer');
  panel([[10,-26],[48,-33],[35,-79],[29,-87],[8,-85],[4,-77]],25.88,moss,0,false,'rubber');
  panel([[16,-32],[43,-36],[31,-81],[9,-80],[6,-73]],26.56,black,0,false,'check');
  panel([[4,-74],[8,-32],[14,-26],[7,-51],[4,-80]],26.13,sage);
  stud(25,-54,13.61,8.33,sage);stud(25,-54,13.87,6.78,moss);
  panel([[20,-56],[25,-49],[30,-56],[25,-53]],28.08,bronze);
  box(3,-92,35,4.81,24.37,ink);
  box(47,-47,43,4.71,11.1,olive);
  panel([[83,-43],[89,-39],[87,-24],[93,-23],[96,-39],[90,-47]],11.26,moss);
  trigger(68,-25.19);
  controls(t,[15,-17,29,4.56,black],[45,-18,17.7,5,steel],studio?16.57:14.9);
  pin(40,-25,12.94,2.87,steel);pin(17,-74,13.52,2.27,olive);
  if(studio)for(let i=0;i<4;i++)box(89.3+i*.26,-30-3*i,5.21,1.36,11.54,ink);
}
