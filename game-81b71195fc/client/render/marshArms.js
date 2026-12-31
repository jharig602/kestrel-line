// The lock keeper's Sluice and the hill farms' Plover. Inventory-space
// artwork only. Magazines, anchors and loose fittings stay in fieldModels.
import {mill} from './surveyFittings.js';

const ink=0x11191c, rubber=0x242f32, iron=0x404d52, blue=0x34424c,
  steel=0x718084, silver=0xb7bcb7, brass=0xd3a15c, bone=0xe0d6ab;
const pair=[-1,1];

// A little triangular nick, carried on only one side of the casting.
// Avoid stippling the small field mesh with subpixel marks.
function nick({panel},x,y,z,w,c=silver){
  panel([[x,y],[x+w,y+.32],[x+w*.24,y-.66]],.19,c,z,false,'rolled');
}

export function sluice(t,{loft,pin,stamp,trigger}){
  const {box,panel,tube,stud,attach,studio,floor}=t;
  const {turn}=mill(t);
  const fine=studio&&!floor, teal=0x387267, tide=0x57948a, deep=0x244344;
  const orange=0xe96532, enamel=0xe5cba3, pewter=0x64726f;
  if(!attach('stock')){
    // Open web and hollow cheek rest. The triangular daylight and the
    // safety stripe survive even in the small pack illustration.
    loft([[0,-3,-46,9.3],[3,2,-50,12.3],[9,3,-50,12.7],[13,1,-47,11.9]],rubber,'rubber');
    loft([[11,1,-45,11.6],[16,3,-48,12],[24,2,-46,11.4],[31,1,-33,9.2]],teal,'polymer');
    panel([[15,-48],[22,-36],[109,-15],[134,-13],[128,-22],[45,-44],[24,-49]],15.8,deep,0,false,'polymer');
    panel([[24,-45],[31,-39],[109,-19],[100,-24],[43,-43]],16.7,teal,0,false,'polymer');
    tube(18,-6.2,139,7.8,iron,0,'satin');
    tube(44,-6.2,77.7,8.35,ink);
    loft([[13,2,-13,9],[22,7,-17,12.8],[78,7.8,-16,13.3],
      [94,6,-14,12.2],[107,1,-13,10.1]],teal,'polymer',.45);
    loft([[17,4,-2,10.5],[26,10,-1.1,13],[78,10,-1,13.5],[92,6,-.6,12.4],
      [98,3,1,10]],rubber,'rubber');
    panel([[25,-3],[80,-3],[89,-6],[81,-12],[27,-12]],26.9,deep,0,false,'check');
    for(let j=0;j<5;j++){
      const u=32+9.62*j;
      panel([[u,-11],[u+3,-11],[u+6,-4],[u+3,-4]],27.4,teal,0,false,'rolled');
    }
    panel([[89,-9],[97,1],[104,.1],[98,-12],[93,-13]],25.3,orange);
    // A pair of boat-paint registration bands, worn back to the teal.
    for(const x of [52,59])panel([[x,-40],[x+2.6,-39.3],[x+4,-33],[x+1.4,-33.7]],17.1,enamel,0,false,'rolled');
    loft([[111,-1,-20,8.3],[123,3,-24,10.9],[149,3,-22,12],[166,1,-17,11.7]],teal,'polymer');
    panel([[124,-4],[149,-4],[145,-16],[120,-16]],24.2,deep,0,false,'check');
    box(152,-21,8,23,25.6,iron);
    pin(143,-11,12.7,3.1,steel);
    stud(20,-35,12.5,5.1,pewter);stud(20,-35,12.8,3.1,ink);
    if(fine){
      for(let j=0;j<7;j++)box(1.8,-43.2+j*6.4,4.7,2.3,25.7,iron);
      nick(t,32,-1.8,13.1,9);nick(t,91,-10,12.68,4.8,enamel);
      for(const x of [115,118])tube(x,-6.2,1.1,8.84,pewter);
    }
  }
  // Cast shoulders, green salt-resistant housing and a dry, exposed
  // steel slide. The reverse face has its own shorter relief.
  loft([[157,2,-15,11.5],[162,7,-20,13.7],[177,12,-22,15.3],
    [263,12,-22,15.3],[278,10,-20,14.9],[291,5,-16,10.6]],pewter,'satin',.42);
  panel([[157,-8],[171,-10],[279,-10],[275,-23],[265,-29],[219,-29],
    [209,-20],[165,-20]],29.37,blue);
  panel([[169,5],[178,10.8],[260,10.8],[275,7],[269,4],[174,4]],29.4,teal,0,false,'polymer');
  box(172,-11.9,100,1.9,31.1,ink);
  stamp('sluice',174.5,-5.9,15.49,6.87,deep);
  panel([[222,-7],[225,3],[267,3],[269,0],[265,-7]],2.12,ink,15.07);
  let actionStart=t.faces.length;
  box(231,-5.5,29.6,7.1,1.72,steel,15.71);
  box(232,-1.2,27,1.44,1.1,silver,16.18);
  box(258,-5.7,2,7.2,1.43,brass,16.24);
  box(228,-4.7,5.3,5.2,4.1,iron,17);
  box(224,-4.8,12,4.9,2.5,rubber,19.52);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
  box(222,-5.2,41,6.1,1.4,deep,-15.12);
  box(226,-3.8,30,2.9,1.12,pewter,-15.48);
  for(const x of [165.8,217.9,274.1])pin(x,-5.5,15.68,2.56,steel);
  // Rolled skirt meets the shared detachable magazine.
  panel([[213,-17],[273,-16],[270,-29],[218,-30]],30.7,deep,0,false,'polymer');
  panel([[217,-25],[271,-24],[270,-29],[217,-31]],32.05,rubber);
  box(227,-22.9,33,2.5,31.31,tide);
  stud(221,-18,15.86,3.62,ink);stud(221,-18,16.21,2.12,orange);
  // Grip and scalloped bow sit outside the reload envelope.
  loft([[145,-60,-68,7.3],[151,-38,-72,10.61],[162,-16,-72,12.4],
    [174,-15,-68,12.1],[187,-17,-29,10.2],[192,-16,-22,8.9]],deep,'polymer');
  panel([[150,-62],[163,-26],[183,-28],[171,-64],[158,-67]],24.96,rubber,0,false,'check');
  panel([[145,-65],[174,-67],[172,-74],[145,-72],[143,-69]],24.27,ink);
  box(151,-71.6,17,2.6,24.8,orange);
  pin(162,-58,12.93,2.2,steel);
  panel([[180,-37],[207,-40],[211,-44],[178,-42]],9.2,rubber);
  panel([[207,-40],[216,-19],[222,-21],[211,-44]],9.1,rubber);
  trigger(199,-22.6);
  panel([[177,-16],[193,-14],[199,-17],[194,-20],[176,-20]],30.7,iron);
  pin(177.8,-17,15.74,3.18,steel);
  box(190,-17.8,5.1,2.6,31.58,orange);
  if(fine){
    for(let i=0;i<5;i++)box(164-i*1.54,-33-i*4.3,11.1,1.07,25.5,iron);
    for(const i of [176,180.2,184.4])box(i,6.4,2.1,3,29.96,tide);
    nick(t,188,5.2,15.31,9.5);nick(t,267,-27,16.08,2.1);
    nick(t,193,-12.7,-14.97,11,steel);
  }
  if(!attach('optic')){
    loft([[170,12,7,7.6],[177,14,9,9.5],[260,14,9,9.5],[270,11,7,7]],rubber);
    for(let j=0;j<8;j++)box(177+j*11.42,13.8,7.61,2.84,20.2,iron);
    panel([[174,15],[181,24],[189,24],[194,15]],14.5,ink);
    box(180,21,9.3,2.93,15.3,steel);box(181,21.8,2.6,2.31,15.9,enamel);
  }
  // High, open shroud with inclined bridges. A broad rubber palm inset
  // echoes the pebbled cheek rest. Keep the exposed nose short and dark.
  tube(278,0,attach('muzzle')?209:192,9.48,blue,0,'satin');
  tube(285,-17.6,131,7.2,rubber);
  loft([[279,6,-17,10.7],[285,9,-20,13.3],[308,9,-20,13.4],[314,6,-16,11.8]],deep,'polymer');
  loft([[301,10,5,10.2],[309,13.7,5.5,12.8],[391,13.7,5,12.7],[407,9.4,3.8,10.4]],teal,'polymer');
  loft([[279,-9,-22,10],[289,-7,-27,14],[299,-6,-30.3,15.2],[370,-6,-31,15.6],
    [390,-6,-34,16.6],[400,-7,-32,15.4],[410,-10,-24,11]],teal,'polymer');
  // Opposed webs flank the keyplate with two banks of fish gills.
  for(const side of pair)for(let j=0;j<3;j++){
    const u=354+side*(13.7+j*14.4);
    panel([[u,-8],[u+5.3*side,-8],[u+11.67*side,7.2],[u+6.37*side,7.2]],
      27.47,j===2?deep:teal,0,false,'polymer');
  }
  panel([[340,-7],[345,11],[363,11],[368,-7],[354,-10]],28.7,deep,0,false,'polymer');
  panel([[344,-3],[348,7],[360,7],[364,-3],[354,-6]],29.44,teal);
  for(const y of [-3,1.5]){
    panel([[348,y+2],[353,y],[360,y+2],[358,y+3.4],[353,y+2],[350,y+3.4]],
      30.1,enamel,0,false,'rolled');
  }
  panel([[295,-12],[388,-12],[381,-26],[302,-26]],31.3,deep,0,false,'check');
  for(let j=0;j<7;j++){
    const u=304+11.3*j;
    panel([[u,-24],[u+4.4,-24],[u+7.6,-13.6],[u+3.2,-13.6]],32.22,rubber,0,false,'rolled');
    if(fine)panel([[u+.1,-23.4],[u+1.1,-23.4],[u+3.93,-14],[u+3.1,-14]],32.47,tide,0,false,'rolled');
  }
  for(const x of [292.2,393.5])pin(x,-18.4,16.84,2.73);
  panel([[399,-29],[404,-25],[412,5],[406,8]],26.16,orange);
  panel([[405,-24],[413,-24],[420,5],[413,10]],24.48,iron);
  box(287,-6.1,13.8,8.8,27.53,rubber);
  box(289,-3.9,9.6,4.23,28.37,orange);
  turn([[408,7.4],[414,7.4,iron],[415,8.1,steel],[418,8.1,rubber],[419,7.2,orange],
    [424,7.2,orange],[426,5.4,iron]],{y:-17.6});
  turn([[415,10],[418,11.7,steel],[425,11.7,rubber],[426,10.1,iron],[431,10.1,iron]]);
  if(!attach('optic')){
    panel([[412,9],[426,8],[422,20],[417,22],[415,18]],7.7,rubber);
    tube(416,20.8,6,1.97,orange);
  }
  if(!attach('muzzle')){
    turn([[466,9.47],[470,11.3,iron],[474,11.3,steel],[475,12.1,iron],
      [484,12.1,rubber],[486,12.1,pewter],[488,10.6,steel],[488,7.9,ink],[480,7.4,ink]]);
    if(fine)for(let i=0;i<3;i++)tube(475.4+2.86*i,0,1.22,12.24,iron);
  }
}

// Paired tapered strokes describe the bird on the Plover's escutcheon.
function flight({panel},x,y,z,scale,c){
  for(const side of pair){
    const points=[[0,0],[6*side,3.8],[12*side,4.5],[6*side,5.4],[0,2.7]];
    panel(points.map(([u,v])=>[x+u*scale,y+v*scale]),z*2,c,0,false,'rolled');
  }
}

export function plover(t,{loft,pin,stamp,trigger}){
  const {box,panel,tube,stud,attach,studio,floor}=t;
  const {turn}=mill(t);
  const fine=studio&&!floor, chestnut=0x9e562c, walnut=0x733920, maple=0xc68649;
  const sable=0x4d2b20, pewter=0x89928e, blued=0x374249, plum=0x582d24;
  if(!attach('stock')){
    // Narrow wrist, high comb and a dark cut of figured walnut. The
    // ivory line separates the wood from a well-used leather butt pad.
    loft([[0,-9,-46,9.7],[3,-5,-51,11.95],[9,-4,-52,12],[13,-6,-51,11.98]],plum,'rubber',.64);
    loft([[10,-4,-52,12.15],[12.8,-3.8,-52.2,12.27]],bone,'satin');
    loft([[12,-4,-52,12.3],[21,-2,-51,13.4],[41,0,-45,14.1],
      [74,1.8,-36,13.85],[97,2.8,-31,12.56],[108,.4,-29,12.07],
      [118,-6.7,-26,11.4],[130,-9,-24,10.8],[143,-7,-24,10.34],
      [159,.7,-26,11.7],[173,.2,-23,12.1]],chestnut,'wood',.65);
    panel([[21,-11],[37,-7],[89,-5],[106,-12],[91,-21],[40,-33],[23,-31]],28.23,walnut,0,true,'wood');
    panel([[26,-12],[42,-9],[89,-7],[101,-12],[88,-18],[41,-29],[27,-27]],28.97,chestnut,0,true,'wood');
    panel([[25,-29],[46,-29],[74,-22],[47,-31],[36,-33]],28.8,maple,0,true,'wood');
    panel([[112,-16],[130,-11],[151,-12],[147,-20],[117,-23]],22.82,walnut,0,false,'check');
    // Oval inlaid escutcheon with a pair of brass wings.
    stud(49,-18,14.61,7.84,brass);stud(49,-18,14.83,6.73,sable);
    flight(t,49,-19.4,15.1,.473,bone);
    panel([[154,-1],[158,0],[160,-25],[156,-25]],24.32,sable);
    panel([[156,-1],[157.4,.2],[159,-23],[157.8,-24]],24.67,brass);
    pin(141,-16,11.91,2.17,brass);
    box(31,-50.5,6.17,6.76,8.9,blue);
    stud(34,-52.3,4.9,3.38,brass);stud(34,-52.3,5.15,1.83,ink);
    if(fine){
      for(let j=0;j<5;j++)box(2.52,-44+j*7.64,4.2,3.71,24.16,sable);
      nick(t,60,-20.3,14.7,9.2,maple);nick(t,63,-21.6,14.69,4.1,maple);
      nick(t,27,-7,-13.28,8.1,bone);
      for(const x of [123,128,133])panel([[x,-21],[x+1.3,-21],[x+4,-14],[x+2.7,-14]],23.12,sable,0,false,'rolled');
    }
  }
  // Bright sides and an arched spine flowing down into the bird's head
  // grip. Leave a slim rolled edge around the dark enamel maker's mark.
  loft([[158,1,-18,10.73],[164,6,-18,12.54],[175,10,-18,13.17],[191,12,-18,14],
    [254,12,-18,14.12],[268,10,-17,13.8],[282,8,-16,12],[289,5,-11,9.8]],pewter,'satin',.54);
  panel([[162,-10],[175,-11],[273,-11],[265,-21],[225,-21],[212,-18],[169,-17]],26.07,blued);
  panel([[166,2],[182,9],[251,9.5],[273,5.3],[205,7],[178,6.6]],26.58,silver,0,false,'satin');
  panel([[170,-5],[176,3.8],[210,3.8],[216,-2],[211,-9],[176,-9]],28.85,brass);
  stamp('plover',175.05,-6.24,14.62,6.21,blued);
  panel([[219,-2],[225,4.4],[263,4.4],[268,-.2],[263,-7],[222,-7]],1.8,ink,13.81);
  let actionStart=t.faces.length;
  box(227,-5.7,31.9,8.62,1.52,steel,14.5);
  box(229,.17,28.6,2.31,1.57,silver,14.84);
  box(256,-4.8,2.4,6.61,1.17,brass,15.37);
  stud(232,-2.46,15.71,3.72,blue);
  box(228,-4.1,12.9,3.72,4.41,iron,17.35);
  box(228.91,-5,12.12,5.52,2.42,walnut,20);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
  panel([[240,-6],[260,0],[262,-4],[255,-7]],1.13,blue,-14.2);
  flight(t,247,-4,14.94,.78,brass);
  pin(166,-7.1,13.26,2.7,brass);pin(275,-3.7,13.64,2.93,steel);
  panel([[214,-13],[275,-13],[273,-22],[267,-28],[219,-26]],29,iron,0,false,'satin');
  panel([[217,-22.7],[272,-23.7],[269,-29],[219,-27]],31.1,blue);
  panel([[221,-24],[270,-25],[269,-26.4],[221,-25.3]],31.67,brass,0,false,'rolled');
  for(const x of [223,265])pin(x,-18.16,14.88,2.25,brass);
  // Bell heel with a horn end cap. A small bright release breaks up
  // the dark curve of the bow, clear of the magazine.
  loft([[142,-49,-58,7.5],[146,-34,-62,10.12],[151,-19,-64,11.6],
    [160,-13,-65,12.93],[170,-14,-61,12.67],[181,-16,-37,10.14],[191,-14,-20,7.46]],chestnut,'wood',.67);
  panel([[147,-55],[155,-29],[164,-21],[177,-23],[165,-58],[152,-61]],26.36,walnut,0,false,'check');
  panel([[141,-56],[168,-62],[167,-67],[143,-62]],24.11,sable);
  panel([[142,-58],[168,-64],[167,-65.21],[142,-59.31]],24.63,bone);
  pin(158,-42,13.45,2.4,brass);
  panel([[174,-36],[185,-38],[202,-38],[211,-34],[213,-37],[204,-41.6],[183,-41.6],[173,-39]],8.3,blue);
  panel([[209,-37],[217,-16],[221,-18],[213,-37]],8.9,blue);
  trigger(198,-19.6);
  panel([[168,-15],[182,-15],[188,-18],[181,-21],[169,-20]],27.2,blued);
  stud(179,-17.4,14.3,2.66,brass);
  if(fine){
    for(const x of [182,187,192])box(x,-13.21,3.32,1.28,27,brass);
    for(let i=0;i<4;i++)box(231+i*7,-19,4.8,2.6,29.72,blued);
    nick(t,183,5.46,13.71,6.2);nick(t,239,-20.15,14.75,7.6,steel);
    nick(t,163,-53,-13.27,3.1,maple);
  }
  // Slender sporting rib, shadowed clear space between the bridges,
  // and a small front bead in place of the Sluice's hood.
  tube(277,0,attach('muzzle')?219:208.5,7.58,blued,0,'satin');
  tube(284,-14.4,125.8,5.63,iron,0,'satin');
  turn([[281,7.21],[287,9.13,steel],[292,9.13,iron],[294,8.6,brass],[296,7.81,blued]]);
  turn([[388,6.14],[393,7.31,blue],[398,7.31,steel],[399,7.48,brass],[408,7.48,iron],
    [412,5.87,steel],[413,4.37,blue]],{y:-14.4});
  box(287,10.23,194,2.17,5.7,iron);
  for(let j=0;j<9;j++){
    const x=287+23.07*j;
    panel([[x,6.8],[x+8,6.8],[x+6.5,10.5],[x,10.5]],6.2,steel,0,false,'rolled');
  }
  if(!attach('optic')){
    box(183,10.4,47,2.92,9.16,iron);
    panel([[183,13],[188,18],[195,18],[200,13]],11.94,blued);
    box(187,16.5,8,1.5,12.7,bone);
    box(469,12.2,9.7,2.38,5.5,blue);
    tube(471,15.24,5.28,1.81,brass);
  }
  // A long, shallow schnabel forepiece. The dark saddle and slim ivory
  // spacer follow the swell of the palm, ending in a horn nose.
  loft([[278,-3.4,-17,9],[285,.13,-23,12.37],[300,1.4,-26,13.69],
    [329,.2,-28,14.7],[364,-1,-25,14.06],[379,-1.2,-23.7,13.96],[387,-.2,-27,14.47],
    [392,-2,-25,13.5],[396,-6,-19,9.3]],chestnut,'wood',.67);
  panel([[294,-7],[308,-4.6],[359,-5.9],[377,-9],[362,-20],[316,-22.3],[302,-18]],29.74,walnut,0,true,'wood');
  panel([[301,-8.1],[311,-6.35],[358,-7.4],[371,-9.72],[360,-18.41],[317,-20.36],[305,-16.87]],30.25,sable,0,false,'check');
  panel([[305,-8.6],[311,-7.2],[358,-8.3],[351,-9.42],[313,-8.6]],30.67,maple,0,true,'wood');
  loft([[387,-.2,-27,14.52],[389.41,.14,-27.2,14.7]],bone,'satin',.62);
  loft([[389,-.4,-27,14.76],[396,-1.6,-25,13.81],[401,-7,-17.7,9.37]],sable,'wood',.56);
  pin(292.61,-12.4,13.81,2.53,brass);
  pin(380.4,-12.8,14.22,2.24,brass);
  if(fine){
    nick(t,350,-15.28,15.2,6.63,chestnut);
    nick(t,329,-11.71,-15.24,4.63,maple);
    for(const x of [404,407])tube(x,-14.4,.81,7.63,blue);
    for(const side of pair){
      panel([[348,-17.9],[353,-13.57],[348,-9.66],[343,-13.57]],.55,maple,15.16*side,true,'wood');
      panel([[348,-16.3],[351,-13.57],[348,-11],[345,-13.57]],.42,brass,15.53*side);
    }
  }
  if(!attach('muzzle')){
    turn([[483,7.58],[486,8.77,blued],[488,8.77,steel],[489.3,8.92,brass],
      [494,8.92,iron],[497,8.26,silver],[497,6.33,steel],[489,5.96,ink]]);
  }
}
