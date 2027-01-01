// The four receivers stay in the original art space. No world-space
// adjustments are needed when held, shouldered, inspected or dropped.
export function buskerArms(workshop){
  const build=model=>t=>model(t,workshop(t));
  return {
    'shotgun-patrol':build(freight),'carbine-basin':build(basin),
    'carbine-slate':build(slate),'rifle-pike':build(pike)
  };
}
const ink=0x131719,black=0x24292c,iron=0x384045,spring=0x586167;
const steel=0x76848b,pewter=0xa7b1b2,silver=0xc1caca,brass=0xb6935b;
function endcap(t,end,r,c){
  if(t.attach('muzzle'))return;
  t.tube(end-3.3,0,3.51,r,c,0,'satin');
  t.tube(end+.19,0,t.studio?2.08:.81,r*.68,ink);
}
function paddle(t,x,y,w,c){
  const z=t.studio?17:t.floor?16:16.55;
  t.box(x,y,w,5.41,z*2,c);
  if(t.studio)for(let i=0;i<5;i++)t.box(x+1+i*w*.18,y+.41,w*.067,4.59,z*2,iron);
}

// Freight Marshal. Blued night-shift repeater. Its laminated slide runs
// below the barrel and between the keeper bands around the lower tube.
function freight(t,{loft,pin,stamp,trigger}){
  const {tube,panel,box,attach,studio}=t;
  const blue=0x364867,bright=0x597190,slate=0x404f65,dark=0x343941;
  if(!attach('stock')){
    loft([[0,0,-49,9.44],[4,2,-53,12.68],[13,2,-52,12.55]],black,'rubber');
    loft([[11,2,-51,11.36],[17,3,-49,12.31],[38,3,-40,12.84],[103,-2,-22,11.54],
      [132,-7,-24,9.21],[145,-8,-24,9.11],[172,-5,-23,11.33]],slate,'polymer',.68);
    loft([[23,2,-11,11.88],[31,6,-11,12.3],[82,6,-9,11.78],[106,-2,-11,9.73]],black,'rubber');
    box(13,-44,3,43,24.91,steel);
    panel([[21,-19],[97,-11],[76,-22],[30,-37],[21,-36]],25.91,dark,0,false,'check');
    pin(29,-30,13.16,3.42);pin(122,-15,10.71,2.53);
    for(let i=0;i<6;i++)box(.48,-44+i*6.77,4.1,2.36,20.22,dark);
  }
  loft([[150,0,-20,9.2],[161,10,-24,13.3],[259,11,-24,13.19],[278,8,-21,12.97],
    [293,4,-17,10.77]],blue,'satin',.42);
  panel([[160,-15],[189,-19],[187,-33],[164,-71],[136,-69],[138,-57]],22.33,dark);
  panel([[161,-26],[180,-27],[159,-65],[143,-63],[145,-52]],23.11,slate,0,false,'check');
  panel([[139,-66],[168,-68],[165,-75],[134,-74]],23.87,black);
  pin(151,-58,11.67,2.05);
  panel([[180,-26],[188,-27],[192,-43],[186,-41]],9.61,black);
  box(189,-43,33,3.56,9.51,black);
  panel([[218,-40],[224,-24],[231,-24],[223,-43],[219,-43]],9.61,black);
  trigger(203,-26);
  box(173,-20,99,2.05,26.36,spring);
  box(216,-8.84,55,14.32,27.22,ink);
  let actionStart=t.faces.length;
  box(219,-6.42,50,10.62,27.62,spring);box(224,.46,43,2.42,27.97,steel);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
  stamp('night',166,-6,13.56,6.51,slate);
  pin(167,-14.71,13.34,2.33);pin(271,-15.23,13.23,2.68,steel);
  actionStart=t.faces.length;
  paddle(t,255,-7,12.24,black);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
  if(!attach('optic')){
    box(169,8,32,4.38,11.21,black);box(173,12,9,5,12.13,steel);
    for(const side of [-1,1])box(174,12.3,8,4.7,2.16,black,5.46*side);
  }
  tube(274,0,229,8.67,blue,0,'satin'); tube(280,-17.11,186.71,7.26,dark);
  tube(458,-17.11,8.13,8.23,spring);tube(466,-17.11,12.13,8.03,slate);
  tube(474,-17.11,3.71,8.32,brass);
  for(const x of [288,443]){
    tube(x,0,7.39,10.46,black);tube(x,-17.11,7.39,8.26,iron);
    box(x,-17,7.41,17,16.72,iron);
  }
  // The palm centre projects to 370.43, clear of the receiver and bands.
  actionStart=t.faces.length;
  loft([[304,-12,-24,11.1],[317,-7.6,-31,13.67],[329,-6.71,-33,14.21],
    [410,-7.41,-32,14.47],[429,-9,-28,13.89],[435,-14,-24,11.18]],dark,'rubber',.61);
  for(let i=0;i<8;i++){
    const x=322+i*12.34;
    panel([[x,-10],[x+7.42,-10],[x+5.56,-29],[x-.91,-29]],29.12,slate);
    if(studio)box(x+1.66,-27,1.13,15.67,29.28,bright);
  }
  box(317,-11,103,2.46,28.24,bright);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
  box(298,7,185,2.16,5.77,steel);
  box(476,7,9,5.61,5.16,iron);box(477,12,6,2.43,3.22,brass);
  tube(487,0,15.13,9.19,iron);endcap(t,505,9.77,blue);
}

// Basin AR. Hammered copper cheek rest, old walnut and a punched
// quarry ownership mark. A relieved lower guard follows the bowed box.
function basin(t,{loft,pin,stamp,trigger}){
  const {tube,panel,box,attach,studio}=t;
  const copper=0xb36543,russet=0x773d29,sheen=0xd18f68,oak=0x995031;
  if(!attach('stock')){
    loft([[0,0,-43,9.12],[3,3,-47,11.06],[10,3,-47,11.77]],black,'rubber');
    loft([[8,2,-46,11.06],[18,4,-44,12.84],[76,5,-32,12.33],
      [118,-2,-21,10.34],[137,-1,-21,11.14]],oak,'wood');
    loft([[16,4,-9,11.87],[24,9,-9,13.25],[93,9,-8,12.45],[110,3,-7,10.73]],copper,'satin',.58);
    panel([[17,-13],[92,-13],[63,-24],[21,-34]],25.88,russet,0,true);
    box(24,-6.77,67,2.08,26.51,sheen);
    for(const x of [31,86])pin(x,-3,13.43,2.05,brass);
    pin(17,-36,12.28,2.77);
  }
  loft([[123,2,-16,10.81],[135,10,-23,12.12],[238,10,-23,13.84],
    [255,5,-19,11.54]],iron,'satin',.44);
  panel([[130,-17],[163,-16],[155,-37],[134,-73],[108,-71],[111,-55]],22.27,russet,0,true);
  panel([[131,-27],[151,-26],[130,-67],[114,-66],[119,-48]],23.07,oak,0,false,'check');
  box(107,-75,30,5.67,23.77,black);pin(125,-57,11.73,2.11);
  panel([[153,-20],[161,-22],[164,-39],[158,-39]],9.84,black);
  box(158,-41,37,3.56,9.74,black);
  panel([[191,-38],[199,-22],[208,-22],[196,-41]],9.74,black);
  trigger(179,-22);
  panel([[198,-16],[245,-15],[242,-34],[205,-30]],24.74,iron);
  box(204,-33,39,4.37,25.71,spring);
  stamp('basin',135,-5.31,12.74,6.24,black);
  for(const [x,y] of [[145,-13],[150,-13],[147.5,-16.8]])pin(x,y,13.18,1.89,copper);
  box(178,-8,56.51,13.67,27.51,ink);
  let actionStart=t.faces.length;
  box(182,-6.32,47,10.32,27.82,steel);box(183,-4,43,2.11,28.23,pewter);
  paddle(t,198,-5,10.48,iron);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
  pin(239,-12,13.81,2.36);box(174,-19,24,3.47,26.31,copper);
  if(!attach('optic')){
    box(135,9,88,3.17,14.24,black);
    for(let i=0;i<7;i++)box(141+i*11,12,6.33,1.96,15.86,spring);
    for(const s of [-1,1])box(144,12,12,8,3.48,black,s*5.21);
  }
  tube(245,0,234.9,5.61,iron,0,'satin');tube(252,0,21,8.3,black);
  loft([[249,6,-16,10.73],[264,7,-23,12.17],[281,7,-25,13.41],
    [367,6,-24,13.16],[387,2,-21,12.77],[397,0,-16,11.24]],oak,'wood',.61);
  for(const x of [263,379]){
    loft([[x,7,-22,13.48],[x+3,7,-23,13.92],[x+8,7,-21,13.48]],black);
    pin(x+4,-9,13.84,2.12,brass);
  }
  box(279,-16,94,3.52,26.68,russet);
  for(let i=0;i<7;i++){
    const x=279+13.41*i;
    panel([[x,-1],[x+9.26,-1],[x+7.19,-7.74],[x-2.16,-7.74]],26.93,ink);
    if(studio)box(x,-8.3,7.88,.77,27.11,sheen);
  }
  tube(401,0,10,7,steel);
  panel([[406,4],[421,17],[428,17],[429,4]],6.71,black);
  box(422,15,4.88,5,4.21,brass);
  tube(456,0,18,7.57,black);tube(473,0,6,8,steel);
  endcap(t,481,8.06,iron);
}

// Slate Patrol. Compact railway-issue gun. A triangular stock leads
// into an anodised blue upper and a short, lobed composite handguard.
function slate(t,{loft,pin,trigger,stamp}){
  const {box,panel,tube,attach,studio}=t;
  const blue=0x365673,deep=0x2d4355,oxide=0x4a708d,stone=0x94a2a8;
  if(!attach('stock')){
    loft([[0,0,-42,8.43],[3,4,-47,11.12],[13,4,-46,11.54]],black,'rubber');
    panel([[8,4],[18,4],[24,-22],[16,-43],[10,-45]],20.76,deep);
    tube(19,-3,118,7.62,spring);tube(103,-3,30,8.31,black);
    loft([[12,5,-10,11.7],[21,8,-14,12.83],[83,8,-15,12.74],[96,4,-11,11.77]],blue,'polymer');
    panel([[12,-37],[73,-9],[94,-12],[15,-44]],12.01,deep);
    box(29,-9,43,5.89,25.69,iron);box(32,-8,26,3.82,26.17,steel);
    pin(17,-28,10.7,3.13);pin(84,-6,13.11,2.85);
  }
  loft([[124,3,-15,10.63],[133,10,-22,13.48],[239,10,-22,13.68],[256,6,-17,11.42]],blue,'satin',.38);
  panel([[136,-17],[163,-15],[156,-41],[145,-74],[117,-72],[119,-58]],22.39,black);
  panel([[137,-27],[157,-25],[143,-69],[123,-68]],23.12,deep,0,false,'check');
  for(let j=0;j<5;j++)box(133-j*2.13,-35-j*6.29,17.91,2.12,23.61,black);
  box(116,-75,32,5.28,24.27,iron);
  box(157,-40,8,21,9.43,black);box(159,-41,39,3.91,9.11,black);
  panel([[192,-39],[199,-21],[207,-22],[199,-41]],9.42,black);
  trigger(178,-22);
  panel([[199,-12],[246,-13],[245,-34],[201,-29]],25.16,deep);
  box(201,-33,45,4.25,26.12,iron);
  box(132,-15,106,2.64,27.11,deep);stamp('slate',135,-6.1,13.72,7.19,deep);
  box(180,-7.83,53,12.96,27.57,ink);box(182,-6.49,49,10.32,27.97,spring);
  let actionStart=t.faces.length;
  box(183,-.18,46,2.11,28.21,steel);paddle(t,217,-5.22,14.28,stone);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
  pin(145,-15,13.75,2.81);pin(234,-15,13.78,2.77);
  if(!attach('optic')){
    box(134,9,116,4.22,17.89,deep);
    for(let j=0;j<12;j++)box(135+j*9.72,13,6.71,3.14,20,iron);
    for(const s of [-1,1])box(143,15,9.27,5,3.79,black,s*5.07);
  }
  tube(246,0,145.97,6.32,iron);
  loft([[246,7,-15,11.22],[256,10,-19,13.34],[294,9,-23,14.18],[341,9,-23,13.82],
    [357,6,-16,12.11]],deep,'polymer',.57);
  box(252,8,97,2.66,17.48,black);
  for(let j=0;j<7;j++)box(254+j*13.42,10,8.43,2.77,18.25,spring);
  box(267,-17.74,78,6.2,28.37,blue);
  for(let j=0;j<6;j++){
    const x=269+j*13.59;
    panel([[x,-4.1],[x+4.7,3.24],[x+10.04,3.24],[x+5.67,-4.1]],28.57,ink);
    if(studio)box(x+.71,-5.17,4.66,.93,28.74,oxide);
  }
  pin(259,-8,13.92,2.68,steel);pin(346,-9.6,13.93,2.45);
  box(347,7,11.42,9,8,black);box(350,15,4.74,5,4.73,stone);
  tube(362,0,11.47,7.22,spring);tube(372,0,21,7.94,iron);
  for(const x of [376,382,388])tube(x,0,1.81,8.11,black);
  endcap(t,395,8.19,steel);
}

// Pike Eight. Lake warden's long rifle. Its numbered receiver carries
// a silver bolt on one side, above a sealed green wooden stock.
function pike(t,{loft,pin,trigger,stamp}){
  const {tube,panel,box,attach,studio}=t;
  const moss=0x54654f,green=0x6f8066,wax=0x384539,nickel=0xb7bdb4;
  if(!attach('stock')){
    loft([[0,-1,-49,9.54],[5,3,-53,11.77],[12,3,-51,11.91]],black,'rubber');
    loft([[9,1,-50,11.14],[24,7,-48,13.06],[82,8,-31,13.72],[117,-1,-21,11.33],
      [136,-8,-20,10.66],[154,-7,-26,11.13],[178,-7,-24,11.32]],moss,'wood',.69);
    loft([[18,5,-12,11.41],[29,12,-10,12.84],[82,12,-10,13.66],[99,3,-10,11.42]],green,'wood',.73);
    panel([[18,-16],[89,-12],[78,-23],[28,-39],[17,-36]],27.62,wax,0,false,'check');
    box(11,-46,3,45,24.11,steel);
    pin(25,-31,14.06,2.28,steel);pin(67,-21,14.03,2.26,steel);
    box(34,-46,9.22,6.68,7.44,iron);
  }
  loft([[149,-6,-18,10.13],[168,-4,-24,11.42],[216,-4,-27,13.2],
    [273,-5,-28,13.14],[345,-7,-25,13.21],[431,-9,-21,11.77],[464,-14,-19,9.41]],moss,'wood',.69);
  panel([[152,-14],[185,-20],[182,-36],[162,-73],[135,-68],[137,-54]],22.81,moss,0,true);
  panel([[151,-27],[176,-31],[157,-66],[140,-62]],23.62,wax,0,false,'check');
  panel([[135,-64],[163,-70],[162,-75],[132,-69]],24.37,black);
  pin(149,-55,12.24,2.67,brass);
  panel([[181,-25],[188,-25],[198,-40],[193,-43],[186,-38]],8.93,steel);
  box(192,-44,34,3.11,9.12,spring);
  panel([[223,-41],[229,-24],[237,-26],[227,-44],[223,-44]],9.04,steel);
  trigger(205,-26);
  box(230,-31,48,5.68,24.76,iron);box(232,-30,45,2.11,25.32,nickel);
  tube(160,0,135.72,10.52,spring,0,'satin');
  loft([[164,10,-8,11.63],[175,12,-9,13.14],[254,12,-9,13.37],[286,9,-8,11.77]],steel,'satin');
  stamp('pike',165,-4.54,13.46,6.67,iron);stamp('333',257,-4.44,13.46,5.22,spring);
  box(198,-5,54,12.84,27.23,ink);box(202,-3.61,46,9.81,27.56,pewter);
  let actionStart=t.faces.length;
  box(208,1.44,36,1.55,28.38,silver);
  box(191,-4,7,7,9.27,spring,16.49);
  panel([[191,-1],[198,-3],[189,-15],[184,-16]],6.56,pewter,20.31);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
  box(181,-20,10.39,9.02,8.07,black,19.965);
  box(178,-7,11,4.42,12.17,iron,-17.915);
  pin(174,-14,12.71,2.43);pin(280,-16.4,13.49,2.75);
  if(!attach('optic')){
    for(const x of [168,253]){
      box(x,9.45,26,5.02,16.76,black);
      box(x+5,14,12,3.37,20.78,steel);
    }
    for(const z of [-5,5])box(174,17,8,4,3.24,iron,z);
  }
  tube(281,0,279.81,5.74,steel,0,'satin');
  tube(285,0,46,8.05,spring,0,'satin');
  loft([[283,3,-12,11.48],[301,4,-14,12.63],[386,1,-14,11.82],[429,-1,-14,10.86],
    [451,-5,-15,9.03]],green,'wood',.72);
  box(300,-12,106,2.74,25.92,wax);
  for(let i=0;i<4;i++){
    const x=316+i*21.58;
    panel([[x,-3],[x+12,-3],[x+10,-6],[x-2,-6]],25.62,iron);
  }
  loft([[424,0,-21,11.86],[432,1,-21,12.36],[436,0,-21,11.87]],iron);
  pin(431,-14,12.54,2.28,steel);
  tube(526,0,10,6.67,iron);panel([[525,4],[539,15],[545,15],[549,4]],7.31,spring);
  box(539,14,5.73,5,4.47,brass);tube(551,0,8.74,6.19,spring);
  if(studio)for(let j=0;j<3;j++)tube(552+2*j,0,.84,6.46,nickel);
  endcap(t,562,6.78,steel);
}
