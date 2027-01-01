// Ridge patrol equipment, in the same local art coordinates as the armory.
// The receiver carries the furniture. Magazines and fittings are separate.
import {mill} from './surveyFittings.js';

const ink=0x141a1c, tyre=0x262928, iron=0x3d484c, steel=0x687575,
  bright=0xb2bbb3, brass=0xca9144, ivory=0xe5d4a3, rust=0xc85728;

// Half-round ends for milled openings, their lips and the inset controls.
function recess(t,x,y,length,r,half,color){
  const path=[],n=t.studio?6:3;
  for(const s of [1,-1])for(let j=0;j<=n;j++){
    const a=Math.PI*(j/n-.5);
    path.push([x+s*(length*.5-r+r*Math.cos(a)),y+s*r*Math.sin(a)]);
  }
  t.panel(path,2*half,color,0,false,'rolled');
}

export function bearing(t,{loft,pin,stamp,trigger}){
  const {box,stud,panel,tube,attach}=t,{turn}=mill(t);
  const sage=0x7c8556,reed=0x505e3c,fir=0x334337;
  const fine=t.studio&&!t.floor;

  // The adjustable skeleton butt has an exposed slide, rubber heel and
  // orange fabric pull tab threaded through a slot in the lower strut.
  if(!attach('stock')){
    turn([[39,7.7],[92,7.7,ink],[94,8.5,steel],[124,8.5,iron],
      [124,10.1,ink],[129,10.1,tyre],[131,9,steel],[138,9,iron]],{y:-5});
    loft([[0,2,-45,8],[2,5,-49,11],[7,5,-51,12.8],[10,2,-49,11]],tyre,'rubber',.35);
    panel([[7,3],[22,5],[30,-9],[23,-39],[12,-50],[7,-49]],22.8,reed,0,false,'polymer');
    panel([[10,-49],[12,-40],[70,-16],[89,-14],[85,-21],[24,-49]],16,sage,0,false,'polymer');
    panel([[25,-44],[26,-41],[63,-24],[57,-29]],17.5,reed);
    loft([[8,4,-9,9],[16,9,-16,12],[73,9,-19,13.5],[89,4,-14,12],[95,1,-9,9]],sage,'polymer');
    loft([[13,6,-1,11.2],[21,12,-3,13],[65,12,-4,14.1],[80,7,-5,13],[85,3,-4,12]],fir,'rubber');
    // A rolled edge and two woven wraps keep the loose end tucked in.
    panel([[20,4],[66,4],[73,1],[23,1]],27.9,reed,0,false,'rubber');
    for(const x of [24,32]){
      loft([[x,12.5,-4,14.2],[x+4,12.5,-4,14.2]],x===24?rust:0xa94924,'cloth',.38);
      if(fine)box(x+.4,-1,3.2,.7,28.8,ivory);
    }
    recess(t,54,-9,55,3,13.7,reed);
    recess(t,49,-9,39,1.7,14,ink);
    box(54,-10,12,2,28.7,steel);
    panel([[64,-15],[81,-12],[83,-17],[77,-22],[67,-22]],22,tyre);
    pin(15,-34,12.2,5.3,steel);
    stud(15,-34,12.7,2.8,ink);
    pin(84,-8,13.6,2.7);
    panel([[31,-34],[38,-31],[41,-38],[34,-42]],19.6,rust,0,false,'cloth');
    box(33,-37,4.9,1.1,20.4,ivory);
    for(let j=0;j<4;j++)box(97+6*j,-8,3.5,3,17.3,ink);
    if(fine)for(let j=0;j<8;j++)box(.7,-44+j*5.8,4.2,2.2,24.1,iron);
  }

  // Layered alloy action. Ejection door to starboard, sliding handle to
  // port. The two cast shoulders meet along the narrow black seam.
  loft([[130,6,-12,9],[135,11,-14,12.6],[145,13,-14,14],
    [238,13,-14,14],[249,12,-14,13],[260,8,-12,10]],iron,'satin',.33);
  panel([[131,-8],[254,-8],[248,-18],[231,-24],[152,-23],[132,-18]],26.8,reed,0,false,'polymer');
  box(132,-10,119,1.6,28.5,ink);
  box(143,7.2,102,1.8,27.9,steel);
  stamp('BEARING',147,-4.5,14.1,5.7);
  panel([[196,-5.5],[198,4.7],[237,4.7],[241,1.1],[236,-6.1]],2.5,ink,13.8);
  let actionStart=t.faces.length;
  box(205,-4,30,7.6,1.9,steel,14.5);
  box(214,-3,14,2.9,1.6,iron,15.2);
  box(208,2.1,24,1,1.8,bright,15.25);
  box(232,-4,2.3,7,1.7,brass,15.3);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
  tube(196,-7.3,43,1.35,tyre,14.6);
  box(192,-3.4,51,6,2.7,ink,-13.7);
  box(199,-2.1,26,3.4,2.5,steel,-14.1);
  panel([[201,-4],[213,-4],[215,2],[207,5],[201,3]],7.4,tyre,-16.3);
  for(const x of [138,186,243])pin(x,-15,14.2,2.5);
  panel([[151,-12],[167,-15],[168,-18],[151,-18]],29.3,iron);
  pin(152,-15,15.3,3.8,bright);
  stud(167,-12.3,14.6,1.55,rust);

  // Flared well, ribbed rubber backstrap and swept guard.
  panel([[191,-12],[244,-12],[237,-29],[195,-31]],28.5,sage,0,false,'polymer');
  panel([[193,-28],[238,-26],[239,-31],[192,-33]],30,tyre);
  panel([[197,-17],[229,-17],[225,-24],[199,-25]],29.1,reed);
  for(let j=0;j<4;j++)box(211+5*j,-24,2.7,6,29.8,fir);
  pin(201,-20.5,15.8,3.5,brass);
  panel([[138,-18],[165,-20],[148,-74],[123,-70],[126,-55]],22,tyre,0,false,'rubber');
  panel([[140,-25],[160,-27],[147,-67],[128,-63]],23.3,reed,0,false,'check');
  panel([[124,-67],[148,-71],[149,-76],[121,-72]],24.2,fir);
  pin(145,-31,12.3,2.4);pin(137,-59,12.3,2.4);
  if(fine)for(let j=0;j<5;j++)box(139-1.45*j,-38-4*j,11.3,1.1,23.8,fir);
  panel([[154,-38],[184,-39],[185,-43],[153,-42]],10,tyre);
  panel([[182,-43],[187,-42],[196,-24],[191,-21]],10,tyre);
  trigger(173,-22);

  // Split olive heat shield with an exposed dark barrel. Each inclined web
  // is a pair of ribs, leaving the slots and the axial bore independent.
  tube(250,0,attach('muzzle')?188:183,5.8,ink);
  loft([[250,8,3,11],[259,12.5,3,14],[371,12.5,3,14],[389,8,3,11]],sage,'polymer',.43);
  loft([[250,-4,-14,11],[258,-4,-20,14],[355,-4,-20,14.5],[387,-4,-14,12]],reed,'polymer');
  for(let j=0;j<10;j++){
    const x=253+j*13.8;
    for(const side of [-1,1])panel([[x,-8],[x+5,-8],[x+10,6],[x+5,6]],4.4,sage,side*11.5,false,'polymer');
  }
  panel([[258,-7],[373,-7],[368,-15],[265,-17]],29.4,fir);
  for(let j=0;j<6;j++)recess(t,273+j*16.5,-11.5,12,2.3,14.95,ink);
  pin(260,-10,15.2,2.5);pin(371,-10,15.2,2.5);
  loft([[381,9,-15,13],[385,11,-16,14],[391,11,-14,14],[396,7,-9,10]],iron);
  box(385,-12,3.2,19,28.3,rust);
  // Thin exposed metal on the two contact edges, broken at the corners.
  if(fine){
    panel([[189,8.3],[204,8.5],[211,8.9],[193,8.9]],28.3,bright);
    panel([[228,7.8],[240,8.2],[236,8.7]],28.25,bright);
    panel([[359,5.9],[375,6.4],[366,6.9]],28.2,ivory);
    box(385.3,3.2,2.6,1.9,28.9,ivory);
  }
  turn([[394,8],[399,8,tyre],[400,7,steel],[407,7,iron],[408,6,bright]]);
  box(137,10.3,246,3.1,17.5,ink);
  for(let j=0;j<30;j++)box(139+8.1*j,13.2,5.5,3,20,iron);
  if(!attach('optic')){
    panel([[140,14],[155,14],[151,22],[147,25],[142,24]],15,tyre);
    pin(147,19,8.1,2.6,steel);
    panel([[371,14],[384,8],[381,24],[377,26]],9,ink);
    tube(376,24,5,1.6,rust);
  }
  if(!attach('muzzle')){
    turn([[409,6],[411,8.2,steel],[415,8.2,iron],[416,7.6,ink],
      [418,7.6,brass],[419,9.3,iron],[435,9.3,tyre],[438,8.2,steel],
      [438,5.1,iron],[435,4.8,ink]]);
    for(let j=0;j<3;j++)box(421+j*5,-3.3,2.8,6.6,18.7,ink);
  }
}

// Lantern. Oil-finished timber around a blued action. A floating stitched
// comb and a narrow cut through the wrist keep the rear silhouette open.
export function lantern(t,{loft,pin,stamp,trigger,crown}){
  const {box,panel,tube,stud,attach}=t,{turn}=mill(t);
  const walnut=0x995532,heart=0x693925,gold=0xc98142,oil=0x523122;
  const leather=0x77362a,blue=0x374654,slate=0x536471,pewter=0x8a969b;
  const fine=t.studio&&!t.floor;
  if(!attach('stock')){
    loft([[0,-2,-51,8],[3,2,-56,10.7],[10,2,-55,13]],tyre,'rubber',.39);
    loft([[9,1,-54,12],[13,2,-54,13.4],[20,3,-53,14]],heart,'wood');
    loft([[19,3,-52,14],[35,4,-45,15.1],[67,4,-37,15.5],
      [91,2,-31,14.6],[117,-3,-23,12.8],[135,-6,-21,11.5],
      [150,-6,-23,12],[161,-2,-26,13.2],[173,-4,-25,12.5]],walnut,'wood',.72);
    // Raised side pieces are carved from a darker strip of heartwood.
    panel([[21,-15],[32,-10],[92,-11],[120,-16],[93,-22],[39,-36],[23,-35]],29.2,heart,0,true);
    panel([[22,-18],[38,-13],[88,-13],[108,-16],[49,-27],[29,-28]],30.4,walnut,0,true);
    panel([[23,-13],[34,-9],[84,-10],[101,-13],[42,-12]],30.6,gold,0,true);
    panel([[21,-45],[33,-42],[102,-30],[85,-37],[32,-50]],19.4,heart,0,true);
    pin(32,-23,15.8,3,brass);pin(82,-17,15.8,2.4,brass);
    for(const x of [34,85]){
      turn([[-6,4.3],[-2,4.3,ink],[0,3.3,steel],[10,3.3,pewter],[12,4,iron]],{axis:1,x});
      box(x-6,-1,12,4.2,19.3,tyre);
    }
    loft([[18,11,7,10],[24,16,7,13.1],[95,16,7,13.1],[109,10,6,10]],oil,'rubber');
    loft([[17,13,9,10],[23,20,10,14.5],[33,22,10,15],
      [86,22,10,15],[99,19,10,14],[110,12,8,11]],leather,'rubber',.61);
    if(fine){
      for(let j=0;j<13;j++)box(26+j*5.5,12.8,3.3,.87,29.75,0xe3ac64);
      for(let j=0;j<7;j++)box(1,-48+j*7.1,4.6,2.1,23,iron);
    }
    // A thin curved tie joins the heel of the grip to the stock, leaving
    // space above for the thumb and below for the sling stud.
    panel([[76,-32],[92,-30],[127,-53],[161,-61],[160,-69],[123,-60]],16.2,heart,0,true);
    panel([[82,-35],[94,-34],[129,-55],[157,-61],[156,-64],[126,-57]],17.1,walnut,0,true);
    pin(99,-41,9.2,2.4,brass);
    box(24,-52,9,5,10,tyre);
    recess(t,29,-55,13,3,3.5,steel);
    recess(t,29,-55,9,1.5,3.8,ink);
  }

  // The long rounded breech sits in a stepped bedding block. A return
  // lever on one side and a shallow fluted cover on the other.
  loft([[158,4,-11,10],[166,11,-14,13.2],[180,13,-15,14.6],
    [266,13,-15,14.6],[281,11,-13,13.6],[292,7,-11,11.3]],blue,'satin',.47);
  tube(165,7,114,5.7,slate,0,'rolled');
  panel([[157,-9],[288,-10],[278,-20],[221,-23],[171,-20],[160,-18]],28,iron);
  panel([[162,-10],[280,-10],[278,-13],[165,-13]],29.7,ink);
  panel([[175,6],[268,6],[278,3],[184,3]],28.1,slate);
  stamp('LANTERN',172,-6.2,14.7,6.1,0x282b30);
  panel([[220,-6],[224,5],[267,5],[274,1],[267,-7]],2.7,ink,14.3);
  let actionStart=t.faces.length;
  box(229,-4.8,34,8.7,2.1,pewter,15.2);
  box(236,-3.8,24,4,2,steel,15.8);
  box(231,2,28,1,2,bright,15.8);
  box(262,-5.2,3.8,9,2.7,brass,15.6);
  panel([[248,-2],[254,1],[265,-14],[259,-17]],4.6,slate,17.6);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
  panel([[257,-16],[263,-19],[271,-16],[269,-11],[261,-10]],8.7,tyre,21,false,'rubber');
  for(let j=0;j<3;j++)box(262+j*2.4,-16,1.1,4,1.6,iron,25);
  box(223,-5,46,8,2,ink,-14.3);
  for(let j=0;j<3;j++)box(225,-4+j*2.4,41,1.1,2,steel,-14.8);
  for(const x of [169,213,276])pin(x,-14.1,15,2.55,brass);
  panel([[218,-14],[272,-14],[266,-26],[222,-27]],27.3,slate);
  panel([[221,-23],[267,-22],[267,-27],[221,-28]],29,tyre);
  box(230,-24.7,28,1.1,29.7,pewter);
  pin(225,-19.4,14.7,2.3);
  panel([[160,-14],[195,-17],[181,-64],[173,-70],[150,-67],[159,-39]],24.1,walnut,0,true);
  panel([[167,-23],[189,-23],[177,-61],[156,-61]],25.2,heart,0,false,'check');
  panel([[152,-63],[179,-64],[176,-71],[150,-69]],26.7,tyre);
  panel([[151,-64],[179,-65],[177,-66.4],[151,-65.4]],27.2,brass);
  pin(174,-31,13.3,2.4,brass);pin(166,-55,13.3,2.4,brass);
  panel([[188,-38],[212,-39],[213,-43],[185,-42]],10,blue);
  panel([[209,-43],[214,-42],[223,-24],[218,-21]],10,blue);
  trigger(202,-21);
  box(186,-15,14,4.4,29.4,steel);
  pin(188,-13,15.3,3.5,tyre);stud(199,-13.6,15.6,1.4,rust);

  // Long tapered fore-end with inset checkering, brass ferrule, and a
  // folded rest below the free barrel. A pair of lugs frame the rear sight.
  tube(280,0,attach('muzzle')?277:275,5.1,blue,0,'satin');
  turn([[278,9],[283,10,steel],[292,10,blue],[295,8.8,pewter],
    [315,8.8,slate],[320,7.1,blue],[397,6.6,iron],[403,6.5,steel],
    [410,5.9,blue],[506,5.7,iron],[510,5.3,slate]]);
  loft([[279,3,-16,12],[287,5,-20,14.2],[310,4,-21,15],
    [360,3,-20,15],[399,1,-17,13.7],[421,-2,-12,11.8],[427,-5,-9,8.7]],walnut,'wood',.68);
  panel([[290,-3],[368,-4],[401,-8],[379,-13],[310,-17],[291,-11]],28.5,heart,0,true);
  panel([[298,-5],[357,-6],[387,-9],[359,-12],[313,-14],[298,-10]],29.2,oil,0,false,'check');
  panel([[291,-1],[347,-1],[388,-4],[359,-4],[297,-3]],28.9,gold,0,true);
  for(const x of [294,392])pin(x,-8.5,15.1,2.5,brass);
  // Brass lozenge let into the checkering, darkened at its centre.
  panel([[306,-9],[316,-5.7],[326,-9],[316,-12.3]],30.1,brass);
  panel([[310,-9],[316,-6.8],[322,-9],[316,-11.2]],30.6,heart);
  stud(316,-9,15.6,1.25,ivory);
  loft([[400,1,-16,13.6],[406,1,-15,13.5],[409,0,-14,13]],tyre);
  box(403,-13,2,12,27.5,brass);
  for(const s of [-1,1]){
    tube(415,-14,45,2.7,iron,8*s);
    tube(456,-14,9,3.8,tyre,8*s,'rubber');
  }
  box(409,-17,14,9,23.2,blue);
  pin(416,-13.3,12.6,3.4,pewter);
  for(const x of [175,250]){
    box(x,9,23,5,19,ink);
    for(let j=0;j<3;j++)box(x+j*7.6,13,5,2.1,22,slate);
  }
  if(!attach('optic')){
    panel([[173,13],[195,13],[202,17],[185,23],[176,21]],12,tyre);
    box(179,20,10,4.5,15,blue);
    pin(186,18.1,7.5,2.4,brass);
    turn([[503,5.4],[507,7.6,steel],[516,7.6,blue],[519,5.8,ink]]);
    panel([[504,5],[516,5],[514,19],[511,23],[508,21]],7.6,tyre);
    tube(508,21,6,1.4,brass);
  }
  if(!attach('muzzle')){
    turn([[534,5.1],[537,6.6,steel],[539,6.6,ink],[540,7.8,brass],
      [551,7.8,blue],[554,7.3,iron]]);
    if(fine)for(let j=0;j<4;j++)tube(541+j*2.8,0,1.2,8.1,tyre);
    crown(557,7.2);
  }
}
