// The courier's blue enamel and the boiler crew's ribbed copper jacket.
// Art coordinates in the standard equipment frame. The host supplies
// its own magazine, fittings, hand placement and inspection transform.
import {mill} from './surveyFittings.js';

const ink=0x11171a, coal=0x22292f, iron=0x404a50, steel=0x738187;
const nickel=0xb2bdb9, gold=0xd39c50, torch=0xffb33f;

// Needle. The bright ridge breaks into two long swept facets on either
// side of the ceramic slide. The dark seam continues under the nose.
export function needle(t,{loft,pin,stamp,trigger}){
  const {panel,box,stud,attach}=t, detail=t.studio&&!t.floor;
  const sea=0x306477, blue=0x204051, frost=0x7896a8, ice=0x67d6cf;
  let actionStart=t.faces.length;
  loft([[4,5.8,-6.3,8],[9,11.8,-7.4,12.7],[17,13.8,-7.4,13.2],
    [155,13.8,-7.4,13.2],[174,11.7,-7.1,12.6],[182,7.8,-5.2,10.4]],0x536978,'satin',.38);
  panel([[10,5.5],[18,11],[153,11],[173,8.8],[165,5.5]],26.2,frost);
  panel([[8,-4],[10,5.2],[173,5.2],[177,-1],[172,-4]],26.8,iron);
  box(12,-6.9,157,1.72,26.5,ink);
  box(38,8.1,91,1.15,26.7,nickel);
  for(const [a,n,run] of [[12,6,4.8],[141,5,6.2]]){
    for(let j=0;j<n;j++){
      const x=a+j*run;
      panel([[x,-4.2],[x+2.8,-4.2],[x+7.4,8.3],[x+4.6,8.3]],27.4,coal,0,false,'rolled');
      if(detail)panel([[x+2.8,-3.9],[x+3.6,-3.9],[x+8.1,8],[x+7.3,8]],27.6,steel,0,false,'rolled');
    }
  }
  stamp('needle',48,-3.5,13.54,6.65,blue);
  // A little brass flash shows on the opening side. The reverse carries
  // the courier's narrow enamel pennant instead of a second opening.
  panel([[92,-3.8],[96,7.4],[129,7.4],[133,3],[131,-3.8]],2.14,ink,12.95);
  box(99,-2,29,8.1,1.84,steel,13.51);
  box(100,3.5,27,1.37,1.02,nickel,14.1);
  box(125,-1.7,2.6,6.2,1.2,gold,14.2);
  panel([[93,-3],[101,4],[135,4],[122,-3]],1.26,blue,-13.3);
  panel([[97,-2],[103,2.3],[129,2.3]],1.23,ice,-13.62);
  // Flush polished spine and a short offset witness line.
  box(31,13.14,53,1.02,6.2,frost);
  box(35,13.8,21,.52,1.24,ice,-1.2);
  box(90,12.95,38,1.16,12.7,coal);
  box(99,13.53,25,1.22,8.4,steel);
  if(detail)for(let i=0;i<4;i++)box(139+6.5*i,13.1,3.82,1.22,7.34,blue);
  if(!attach('optic')){
    loft([[10,17.9,12,8],[13,19.5,12,9],[24,18.5,12,8.8],[29,14,12,6]],coal);
    box(11,18,11,2,3.8,ink);
    for(const s of [-1,1])box(9.6,15.6,1.2,2.3,2.3,ice,5*s);
    panel([[161,12],[166,18],[171,18],[172,11]],5,coal);
    box(165,16.1,5.6,2.1,5.4,ice);
  }
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
  const {turn}=mill(t);
  turn([[177,6.2],[182.7,6.2,coal],[184,6.65,steel],[186,6.65,iron]]);
  if(!attach('muzzle'))turn([[185.8,6.7],[187.4,6.7,coal],[188,5.8,nickel],
    [188,3.6,iron],[186.5,3.2,ink]]);

  // Tapered dust cover with an inset runner and five milled toes.
  panel([[0,-8],[7,-5.9],[173,-6.7],[171,-13.6],[152,-20.8],[87,-22],
    [52,-21.8],[17,-18.7],[2,-13]],24.8,blue,0,false,'polymer');
  panel([[75,-9],[163,-9],[151,-16],[89,-17]],25.2,sea);
  panel([[93,-10.1],[150,-10.1],[144,-12],[99,-12]],25.7,coal);
  for(let i=0;i<5;i++)box(100+i*10,-21.2,6.3,3.8,25.6,iron);
  panel([[43,-45.8],[79,-45.6],[88,-40.4],[86,-38],[78,-41.9],[44,-41.9]],10.8,blue);
  panel([[83,-40],[88,-40.5],[95,-20.6],[88,-19.8]],11.7,blue);
  trigger(66,-23.1);
  panel([[63.9,-25],[64.8,-24],[64.1,-30],[65,-34],[63.4,-32]],5.61,gold);

  // The split grip shells sit over a rubber spine. A small, raised
  // compass needle and two contrasting edge strips identify the set.
  panel([[11,-13],[58,-17],[53,-29],[47,-44],[37,-83],[38,-89],[1,-89],
    [0,-81],[10,-33]],25.5,coal,0,false,'rubber');
  panel([[10,-19],[55,-19],[51,-30],[36,-84],[2,-84],[4,-67]],26.6,sea,0,false,'polymer');
  panel([[14,-28],[46,-28],[43,-42],[32,-79],[7,-79],[8,-61]],27.6,blue,0,false,'check');
  panel([[9,-68],[16,-33],[19,-33],[14,-66],[10,-75]],28,coal);
  panel([[31,-76],[39,-44],[41,-44],[34,-72]],28,ice);
  stud(28,-43,14.45,8.1,coal);stud(28,-43,14.71,6.65,sea);
  panel([[22,-49],[26.1,-41],[34,-37],[30,-45]],30.12,gold);
  panel([[22,-49],[26.1,-41],[28,-43]],30.52,nickel);
  pin(22,-70,14.2,3.3);
  pin(43,-23.7,14.35,3.6,gold);
  panel([[1,-83],[37,-84],[38,-89],[34,-90],[1,-89]],28.5,iron);
  box(6,-88,20,1.8,29.1,ice);
  panel([[28,-11],[31,-8],[66,-9],[61,-13],[37,-15]],26.7,coal);
  box(35,-11.8,23,2.1,27.4,steel);
  pin(32,-11.5,14.3,3.5);
  pin(74,-13.6,13.3,2.5);
  box(54,-12,6,2.4,27.8,ice);
  if(detail){
    for(let i=0;i<5;i++)box(15-i*.65,-54-i*2.9,16.8,.94,28.27,iron);
    for(let i=0;i<4;i++)box(35+i*3.8,-12.5,1.44,3.7,27.78,coal);
    box(105,-11.5,11,.72,26.1,nickel);
  }
}

// Stoker. A bent wire heel, a laced hide sleeve, a rolled grey receiver
// and a heat-darkened jacket over a short, ribbed walnut palm rest.
export function stoker(t,{loft,pin,stamp,trigger}){
  const {panel,box,stud,tube,attach}=t, detail=t.studio&&!t.floor;
  const {turn}=mill(t);
  const soot=0x3c4343, russet=0x974e30, copper=0xca7744, ember=0xeb6429;
  const hide=0x874d30, welt=0x512f22, walnut=0x945329;
  if(!attach('stock')){
    loft([[0,-5,-36,5],[2,1,-43,8],[7,3,-45,9],[11,1,-40,8],[13,-5,-34,6]],coal,'rubber');
    panel([[5,-42],[9,-45],[17,-42],[18,-36],[14,-5],[10,1],[7,-1]],13.7,iron);
    tube(10,-3,67,3.6,steel);
    tube(13,-37.2,26,3.05,iron);
    panel([[37,-40.3],[42,-40],[80,-20],[78,-13.9],[38,-34.2]],6.9,steel,0,false,'rolled');
    tube(31,-37.2,8,3.7,coal);
    loft([[15,1,-8,4],[17,4.8,-10,7.2],[55,4.8,-10,7.2],[59,2,-8,5]],hide,'rubber');
    box(17,-8,38,2.9,14.4,welt);
    for(const x of [16,52])tube(x,-2.7,4,8,welt);
    for(let i=0;i<7;i++){
      const x=22+i*4.2;
      panel([[x,-9],[x+1.7,-9],[x+3.4,-5],[x+1.7,-5]],15,gold,0,false,'rolled');
    }
    panel([[69,1],[79,3],[85,-16],[78,-25],[68,-22]],18.4,soot);
    turn([[-25,5],[-23,6,steel],[-20,6,coal],[-19,5,steel],[-6,5,iron],[-4,6,steel],
      [1,6,coal],[3,5,steel]],{axis:1,x:74});
    pin(11.2,-37.5,8.6,3,steel);
    pin(72,-12,10.45,3.3,gold);
    if(detail)for(let i=0;i<6;i++)box(1.4,-34+i*5,4.4,2.3,17.2,iron);
  }
  // Pressed receiver skirts overlap the round top tube. The high charging
  // tab and extractor opening occupy opposite faces above the maker plate.
  turn([[77,10.2],[79,13,steel],[83,13.5,iron],[86,13.5,coal],[87,12.6,steel],
    [186,12.6,soot],[188,13.5,steel],[192,13.5,coal],[195,12,iron]],{y:1.6});
  panel([[80,2],[190,2],[196,-9],[182,-24],[149,-28],[117,-20],[86,-19],[80,-14]],25.6,iron);
  box(84,-7.8,103,1.6,26.3,ink);
  panel([[82,-11],[139,-11],[145,-17],[138,-20],[93,-19]],26.4,soot);
  panel([[133,1],[136,8],[179,8],[182,3],[178,-4],[136,-4]],2.2,ink,12.11);
  let actionStart=t.faces.length;
  box(142,-2.5,33,9,1.58,steel,13.23);
  box(145,3.8,28,1.9,1.4,nickel,13.55);
  box(173,-2,3.4,7.9,1.7,copper,13.59);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
  box(92,1,39,5.8,1.8,ink,-12);
  box(98,2.7,28,1.85,1.4,steel,-12.6);
  box(103,-.2,10.6,8.5,4.6,iron,-14.31);
  box(105,-.5,6,9,2.8,coal,-16);
  stamp('stoker',92,-6.2,12.98,5.95);
  box(92,6.2,28,1.8,1.1,copper,12);
  panel([[144,-10],[182,-10],[179,-30],[144,-32]],26.8,soot);
  panel([[142,-27],[182,-25],[182,-30],[143,-32]],28.1,coal);
  panel([[147,-16],[174,-16],[171,-24],[149,-25]],27.5,iron);
  for(const x of [151,159,167])box(x,-23,3,6.1,28.1,coal);
  for(const x of [88,134,184])pin(x,-10.9,13.52,2.8);
  pin(150,-12,14.06,3.4,copper);
  if(detail){
    for(let i=0;i<4;i++)box(119+i*4.1,-15,2.5,2.2,27,steel);
    box(90,8.2,39,.83,1,steel,11.3);
    box(153,10,19,1.3,1,steel,9.62);
  }

  // A flared heel and a worn walnut insert below the stamped safety.
  panel([[85,-15],[114,-17],[110,-29],[95,-69],[69,-68],[73,-51]],21.5,coal,0,false,'rubber');
  panel([[87,-21],[109,-22],[95,-64],[73,-63]],22.8,walnut,0,true,'wood');
  panel([[88,-27],[104,-28],[93,-59],[77,-58]],23.4,hide,0,false,'check');
  for(const [u,v] of [[95,-32],[86,-54]])pin(u,v,12.02,2.56,gold);
  if(detail)for(let i=0;i<5;i++)box(86-i*.9,-37-i*2.83,11.3,1.3,23.81,welt);
  panel([[69,-65],[96,-66],[96,-72],[68,-70]],23.8,soot);
  box(72,-69.3,17,1.5,24.2,copper);
  panel([[103,-38],[129,-38],[134,-35],[132,-41],[105,-42]],10.3,coal);
  panel([[128,-38],[135,-21],[141,-21],[133,-41]],10.6,coal);
  trigger(120,-20.8);
  panel([[95,-12],[104,-10],[118,-16],[113,-19],[97,-17]],27.3,coal);
  pin(100,-14.7,14.13,3.7);
  box(110,-17.2,5.3,2.36,28.2,ember);

  // Copper cowl on two bands. Open gaps between the leaning vanes show
  // the dark inner cylinder turning through the light. The palm sits on
  // the level underside at (228, -18) across every pose.
  tube(191,0,95,6.8,coal);
  loft([[192,10,3,9],[199,13.6,3.4,14],[244,13.6,3.4,14],[253,9,3,9]],russet);
  loft([[193,-5,-12,10],[204,-5,-18,13.3],[249,-5,-18,13.3],[255,-5,-10,9]],walnut,'wood');
  for(let i=0;i<7;i++){
    const x=194+i*8.45;
    panel([[x,-6],[x+4.46,-6],[x+8.66,6.6],[x+4.2,6.6]],26.74,copper);
    if(detail)panel([[x+.36,-5],[x+1.74,-5],[x+5.97,6],[x+4.59,6]],27.1,steel,0,false,'rolled');
  }
  // Rolled lips catch the bench light between the blackened louvers.
  for(let i=0;i<5;i++){
    const x=202+i*8.5;
    box(x,12.6,4.6,1.14,14.6,ink);
    box(x+4.6,12.6,1.44,1.83,14.8,copper);
  }
  if(detail){
    box(199.8,8.24,44,1.9,27.6,welt);
    box(200.1,9.77,13.8,.65,27.82,gold);
    box(219.6,9.83,21.3,.53,27.81,copper);
    box(24.4,2.55,18.1,1,8.6,0xa4673d);
  }
  for(const x of [193,249]){
    tube(x,0,5.4,14.3,iron);
    tube(x+1.4,0,2.8,14.9,coal);
  }
  panel([[200,-6.5],[248,-6.5],[245,-15.5],[204,-15.5]],27,welt,0,true,'wood');
  for(let j=0;j<7;j++)box(205+j*5.8,-15.4,3.83,8.4,27.9,walnut,0,true);
  for(const x of [201,247])pin(x,-8.35,14.14,2.42,gold);
  box(97,12.6,82,3.2,17.3,coal);
  if(!attach('optic')){
    panel([[87,12],[92,23],[102,23],[110,13]],13.6,iron);
    box(89,20.3,9.5,4,15.1,coal);
    pin(98,17.3,7.4,2.5);
    panel([[241,10],[247,21],[252,21],[256,9]],7.3,coal);
    box(247,19.7,5.1,2.7,7.55,torch);
    for(let j=0;j<8;j++)box(110+j*8.7,15.2,5.9,2.4,18.2,iron);
  }
  if(!attach('muzzle')){
    turn([[262,6.72],[265,9.1,steel],[270,9.1,coal],[271,9.5,copper],[274,9.5,russet],
      [275,9.1,iron],[284,9.1,soot],[287,8.7,steel],[288,7.5,iron],[288,5,coal],[286,4.7,ink]]);
    for(let j=0;j<2;j++)box(276+j*4,-3.4,2.23,6.8,18.53,ink);
  }
}
