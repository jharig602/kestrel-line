// Four long rifles, in the same local art coordinates as the armory (see ridgeArms.js).
// They share a bolt or a carrier, the well and the guard. Everything that gives one its outline is its own.
import {mill} from './surveyFittings.js';

// fieldModels mounts muzzle parts two units behind the nominal tip.
// With the factory crown or brake removed, extend the barrel into that socket.
const ink=0x141a1c, tyre=0x262928, iron=0x3d484c, steel=0x687575, bright=0xb2bbb3, brass=0xca9144, rust=0xc85728;

/** Receiver, rail, guard and trigger. `lever` is a turned-down bolt handle, otherwise there is a door and a charging handle. */
function action(t,{loft,pin,stamp,trigger},{name,body,trim,floor,lever=null,tall=0,first=171}){
  const {box,panel,tube,stud,attach}=t,fine=t.studio&&!t.floor;
  loft([[158,4,-11,10],[165,11+tall,-14,13],[182,13+tall,-15,14.4],[268,13+tall,-15,14.4],[282,11,-14,13.4],[293,7,-11,11.2]],body,'satin',.44);
  panel([[162,-11],[282,-11],[277,-14.5],[166,-14.5]],29.4,ink);
  stamp(name,first,-6.4,14.6,5.6,0x282b30);
  // The open side of the action, with the bright bolt lying in it.
  panel([[219,-6],[223,5],[268,5],[274,1],[267,-7]],2.7,ink,14.3);
  let actionStart=t.faces.length;
  box(228,-4.6,36,8.4,2.1,bright,15.1);box(230,2.2,31,1,2,steel,15.7);box(262,-5,3.6,8.8,2.7,trim,15.5);
  if(lever){
    // Root, shank and knob, swept back and down out of the way of the thumb.
    panel([[207,-1],[214,2],[222,-10],[215,-13]],5,steel,17.4);
    panel([[214,-10],[221,-8],[227,-24],[220,-27]],5,steel,20.5);
    if(lever==='ball'){stud(222.5,-28,25,5.8,ink);stud(222.5,-28,25.4,3.8,body);tube(217.5,-28,10,5.4,tyre,20.5);}
    else{panel([[214,-23],[229,-22],[231,-37],[225,-42],[215,-38]],11,tyre,21.5,false,'rubber');if(fine)for(let j=0;j<4;j++)box(216,-37+j*3.6,13,1.1,11.8,iron,21.5);}
    tube(166,4+tall*.4,44,5.6,bright,0,'rolled');tube(160,4+tall*.4,8,7.4,iron);
  }else{
    box(196,-3.6,45,5.8,2.6,ink,-14);panel([[203,-4],[216,-4],[218,3],[209,6],[203,3]],7,tyre,-16.6);tube(222,-8.3,38,1.4,tyre,15);
  }
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
  for(const x of [170,212,277])pin(x,-14.3,14.8,2.5,steel);
  panel([[217,-14],[272,-14],[267,-26],[221,-27]],27,floor);
  panel([[220,-23],[268,-22],[268,-27.4],[220,-28.4]],28.6,tyre);
  panel([[186,-38],[211,-39],[213,-43],[184,-42]],10,iron);panel([[208,-43],[213,-42],[223,-24],[218,-21]],10,iron);
  trigger(201,-21);pin(188,-13,15.2,3.2,tyre);stud(198,-13.4,15.4,1.4,rust);
  for(const x of [174,250]){box(x,9,24,5+tall,19,ink);for(let j=0;j<3;j++)box(x+j*8,13+tall,5,2.1,22,steel);}
}
/** A pistol grip on its own, for the two with a chassis. */
function grip({panel,studio,floor,box},{pin},skin,back){
  panel([[158,-16],[193,-18],[179,-68],[170,-74],[147,-70],[155,-43]],23,back,0,false,'rubber');
  panel([[164,-25],[187,-25],[175,-65],[154,-65]],24.2,skin,0,false,'check');
  panel([[147,-68],[175,-70],[172,-76],[146,-73]],25.4,tyre);pin(171,-33,12.7,2.3);pin(162,-59,12.7,2.3);
  if(studio&&!floor)for(let j=0;j<5;j++)box(158-1.4*j,-38-5*j,14,1.1,24.8,back);
}

// Curlew. A thin honey-coloured farm stock in one sweep, a light barrel with nothing on it, and a small round bolt knob.
export function curlew(t,w){
  const {box,panel,tube,stud,attach}=t,{loft,pin,crown}=w,{turn}=mill(t),fine=t.studio&&!t.floor;
  const honey=0xb98a4e,dark=0x7d5429,pale=0xd9b277,blued=0x3f4d58;
  if(!attach('stock')){
    loft([[0,-9,-47,7],[3,-6,-51,9.6],[8,-6,-50,11]],tyre,'rubber',.4);
    loft([[7,-6,-50,11.4],[30,-3,-44,12.8],[74,-1,-33,12.6],[112,-5,-24,11],[136,-8,-22,10],[156,-6,-24,11],[176,-6,-25,12]],honey,'wood',.74);
    panel([[20,-15],[72,-11],[112,-14],[78,-23],[26,-37]],25.9,pale,0,true);
    panel([[132,-14],[163,-18],[175,-43],[165,-51],[152,-44]],18,honey,0,true);
    panel([[143,-20],[163,-22],[168,-41],[156,-41]],19.4,dark,0,false,'check');
    pin(24,-24,13.2,2.2,brass);box(30,-45,8,5,8,iron);
    if(fine)for(let j=0;j<6;j++)box(.8,-45+j*6.2,4.2,1.8,20,iron);
  }else panel([[146,-14],[180,-16],[176,-44],[166,-51],[152,-44]],18,honey,0,true);
  action(t,w,{name:'CURLEW',body:blued,trim:brass,floor:dark,lever:'ball',first:173});
  loft([[279,2,-15,11.6],[300,3,-18,12.6],[352,2,-17,12],[384,0,-13,10],[396,-4,-10,7]],honey,'wood',.7);
  panel([[300,-5],[352,-6],[372,-9],[346,-12],[304,-13]],25.8,dark,0,false,'check');
  for(let j=0;j<4&&fine;j++)box(306+j*13,-9.4,7,1,26.4,pale);
  pin(388,-6,9.4,2,brass);
  turn([[278,7.6],[290,7.6,blued],[330,5.6,blued],[430,4.7,iron],[attach('muzzle')?520:517,4.4,iron]]);
  if(!attach('optic')){panel([[176,14],[194,14],[199,19],[186,24],[178,22]],9,tyre);pin(187,19,5.6,2);panel([[488,4],[500,4],[498,17],[494,19],[491,17]],4.6,tyre);stud(494.6,16.5,2.8,1.5,brass);}
  crown(520,5.2);
}

// Thistle. Dark walnut with a raised cheek, a steel butt plate and a thistle-coloured stud. Iron sights on a stepped barrel.
export function thistle(t,w){
  const {box,panel,tube,stud,attach}=t,{loft,pin,crown}=w,{turn}=mill(t),fine=t.studio&&!t.floor;
  const walnut=0x5a3626,heart=0x3b231a,warm=0x8a5638,mauve=0x8d6aa8,blued=0x47505a;
  if(!attach('stock')){
    loft([[0,1,-55,8.6],[3,3,-57,10.8],[8,3,-57,12]],tyre,'rubber',.36);loft([[8,3.4,-57.4,12.2],[11,3.4,-57.4,12.2]],steel,'satin',.36);
    loft([[11,3,-56,12],[26,4,-53,14.4],[70,3,-41,15],[104,-1,-31,13.6],[132,-6,-25,11.7],[152,-6,-26,12.6],[176,-5,-27,13.4]],walnut,'wood',.7);
    // The cheek is carved from the same block, with a shadow line under it.
    loft([[26,9,-8,14.6],[36,14,-12,16.6],[82,14,-12,16.6],[96,8,-8,14.4],[108,0,-6,13]],walnut,'wood',.64);
    panel([[28,-13],[88,-13],[100,-9],[92,-15.6],[30,-16]],33.6,heart);
    panel([[20,-22],[40,-18],[96,-19],[72,-31],[26,-42]],30.2,warm,0,true);
    panel([[136,-16],[170,-20],[177,-50],[162,-60],[146,-52],[142,-34]],22,walnut,0,true);
    panel([[148,-24],[168,-26],[170,-49],[154,-50]],23.4,heart,0,false,'check');
    box(26,-60,11,6,9,iron);stud(31.5,-57,6,3.2,mauve);stud(31.5,-57,6.5,1.5,bright);
    if(fine)for(let j=0;j<9;j++)box(-.6,-50+j*5.8,2,1.5,19,iron);
  }else panel([[146,-14],[182,-16],[177,-50],[162,-60],[148,-52]],22,walnut,0,true);
  action(t,w,{name:'THISTLE',body:blued,trim:mauve,floor:heart,lever:'ball',first:170});
  loft([[279,4,-19,13.6],[304,5,-23,15],[372,4,-21,14.6],[424,1,-15,12.4],[438,-1,-12,10.6]],walnut,'wood',.68);
  panel([[302,-4],[378,-6],[402,-9],[370,-14],[306,-17]],30.4,heart,0,false,'check');
  panel([[296,1.4],[398,-.4],[412,-2],[300,-1]],29.6,warm,0,true);
  loft([[434,2,-13,12],[446,1,-12,11.4],[450,-1,-9,9]],iron,'satin');
  for(const x of [292,428])pin(x,-7,14.4,2.6,steel);
  box(400,-24,10,7,8,iron);stud(405,-21,5.4,2.8,mauve);
  turn([[278,9],[296,9,blued],[300,7.8,steel],[372,7.4,blued],[376,6.4,blued],[attach('muzzle')?566:563,5.6,iron]]);
  if(!attach('optic')){
    panel([[330,8],[352,8],[350,14],[334,20],[331,16]],10,tyre);box(332,17,3,6,12,iron);
    turn([[520,6],[523,8,iron],[534,8,iron],[537,6,ink]]);panel([[522,6],[535,6],[532,20],[528,24],[525,20]],6,tyre);stud(528.5,21,3.4,1.7,mauve);
  }
  crown(566,6.6);
}

// Skua. A grey-green chassis with an open butt, a slotted fore-end you can see the barrel through, and a short brake.
export function skua(t,w){
  const {box,panel,tube,stud,attach}=t,{loft,pin,crown}=w,{turn}=mill(t),fine=t.studio&&!t.floor;
  const moss=0x67756a,shade=0x46534b,lichen=0x9db3a2,dark=0x343c3f;
  if(!attach('stock')){
    loft([[0,4,-54,10],[4,6,-57,12.6],[10,6,-56,12]],tyre,'rubber',.36);
    panel([[9,4],[22,4],[24,-54],[10,-55]],21,shade);
    tube(20,-3,140,6.2,dark,0,'rolled');panel([[20,-46],[24,-55],[92,-34],[140,-27],[150,-20],[136,-18]],15,moss,0,false,'polymer');
    loft([[40,12,2,11],[46,16,1,13],[104,16,1,13],[112,11,2,11]],moss,'polymer',.55);
    for(const x of [54,96]){box(x,-7,6,12,9,steel);stud(x+3,-1,7.2,2.6,tyre);}
    pin(16,-20,11.4,3,steel);pin(16,-42,11.4,3,steel);panel([[126,8],[158,8],[160,-20],[130,-20]],20,moss,0,false,'polymer');
    if(fine){for(let j=0;j<8;j++)box(.8,-50+j*6.6,4,2.2,25,iron);for(let j=0;j<5;j++)box(50+j*11,14.8,6,1.4,21,shade);}
  }
  grip(t,w,moss,dark);
  action(t,w,{name:'SKUA',body:0x4d5853,trim:lichen,floor:moss,first:176});
  const end=430;
  loft([[288,12,5,12],[296,16,5,14.4],[end-12,16,5,14.4],[end,12,5,11.6]],moss,'polymer',.42);
  loft([[288,-7,-17,12],[298,-7,-23,14.6],[end-14,-7,-22,14.6],[end,-7,-16,11.8]],shade,'polymer',.42);
  for(let j=0;j<7;j++)for(const s of [-1,1])panel([[296+j*18,-9],[303+j*18,-9],[309+j*18,7],[302+j*18,7]],4.4,moss,s*12);
  box(282,16,end-292,3,16,ink);for(let j=0;j<16;j++)box(284+j*8.4,18.6,5.4,2.6,20,steel);
  for(const x of [304,end-22])pin(x,-15,15,2.6,lichen);
  tube(300,-26,96,2.6,iron,7);tube(300,-26,96,2.6,iron,-7);box(292,-29,12,9,22,dark);for(const s of [-1,1])tube(394,-26,8,4.2,tyre,7*s,'rubber');
  turn([[286,7],[attach('muzzle')?548:510,6.2,iron]]);tube(436,0,16,8.6,steel);
  if(!attach('optic')){panel([[178,15],[190,15],[188,25],[180,25]],10,tyre);panel([[end-14,20],[end-5,20],[end-7,32],[end-11,32]],6,tyre);stud(end-9,29,3.6,1.6,lichen);}
  if(!attach('muzzle')){
    turn([[506,6],[509,9.4,steel],[541,9.4,dark],[545,7.6,steel]]);
    for(let j=0;j<3;j++)box(515+j*9,-4.6,4.6,9.2,19.8,ink);crown(548,7.4);
  }
}

// Gannet. As long as somebody is tall: a pale bone chassis, a fluted barrel as thick as a wrist, a two-chamber brake and a foot under the butt.
export function gannet(t,w){
  const {box,panel,tube,stud,attach}=t,{loft,pin,crown}=w,{turn}=mill(t),fine=t.studio&&!t.floor;
  const bone=0xcfc5ab,sand=0x9f957c,ochre=0xd59a3c,dark=0x3a4044,coal=0x23282b;
  if(!attach('stock')){
    loft([[0,9,-50,12],[7,12,-54,15.6],[15,11,-52,14.6]],tyre,'rubber',.34);
    loft([[14,10,-13,13.6],[22,12,-15,15.6],[140,12,-15,15.6],[160,9,-15,14]],bone,'polymer',.36);
    panel([[14,-12],[34,-12],[42,-40],[30,-52],[15,-51]],24,sand,0,false,'polymer');
    panel([[34,-30],[40,-41],[118,-24],[150,-18],[140,-14],[100,-15]],17,bone,0,false,'polymer');
    loft([[46,17,10,12],[54,24,10,15],[112,24,10,15],[122,17,10,12]],coal,'rubber',.5);
    for(const x of [62,104])pin(x,4,17,3.4,ochre);panel([[30,4],[136,4],[136,-2],[30,-2]],32.2,sand);
    // The rear foot, wound down on a screw.
    tube(26,-58,14,4.4,steel);box(29,-64,8,16,8,steel);turn([[-74,8,tyre],[-68,10,tyre],[-64,10,ochre],[-61,6,steel]],{axis:1,x:33});
    if(fine)for(let j=0;j<8;j++)box(.8,-46+j*6.6,5,2.4,31,iron);
  }
  grip(t,w,sand,coal);
  action(t,w,{name:'GANNET',body:dark,trim:ochre,floor:sand,lever:'paddle',tall:3,first:171});
  panel([[208,-14],[284,-14],[284,-30],[270,-35],[214,-34]],31,sand,0,false,'polymer');pin(276,-24,16.4,3,ochre);
  loft([[284,14,-19,15],[296,17,-24,18],[392,17,-24,18],[408,12,-17,14.6]],bone,'polymer',.36);
  for(let j=0;j<5;j++)panel([[300+j*18,-8],[312+j*18,-8],[308+j*18,4],[296+j*18,4]],37,coal);
  panel([[296,-13],[396,-13],[390,-19],[302,-20]],37.2,sand);for(const x of [292,400])pin(x,-3,17.4,3.2,ochre);
  box(150,16.5,232,3,18,ink);for(let j=0;j<26;j++)box(152+j*8.8,19.2,5.6,2.6,22,iron);
  // Two legs folded forward under the barrel.
  box(384,-30,20,12,28,coal);for(const s of [-1,1]){tube(396,-25,78,3.4,steel,10*s);tube(470,-25,12,5.2,tyre,10*s,'rubber');}
  turn([[284,12],[404,12,dark],[410,10.6,steel],[attach('muzzle')?628:560,9.4,dark]]);
  if(!t.floor)for(let j=0;j<6;j++){const a=j*Math.PI/3+.3;box(420,10*Math.sin(a)-1.3,118,2.6,2.6,coal,9.6*Math.cos(a));}
  if(!attach('optic')){panel([[180,20],[194,20],[191,33],[183,33]],12,tyre);panel([[378,20],[390,20],[387,37],[382,37]],7,tyre);stud(384.5,34,4.2,1.9,ochre);}
  if(!attach('muzzle')){
    turn([[556,9],[560,13,steel],[568,13,dark]]);
    // Letterbox: two chambers, open to the sides, on a swept block.
    loft([[566,10,-10,16],[572,13,-13,21],[588,14,-14,23],[594,12,-12,20]],dark,'satin',.3);loft([[594,11,-11,18],[600,14,-14,23],[615,14,-14,23],[622,11,-11,17]],dark,'satin',.3);
    box(575,-7.4,11,14.8,47,ink);box(602,-7.4,11,14.8,47,ink);box(590,-12.4,4,24.8,42,ochre);crown(628,8.6);
  }
}
