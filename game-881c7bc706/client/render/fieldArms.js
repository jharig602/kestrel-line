import { legend } from './metalwork.js';

// The five issued designs have different silhouettes. Only workshop operations
// are shared. All surfaces use local space for the existing lighting and rig.
export const fieldArms={
  'carbine-marker':marker, 'smg-cutter':cutter, 'shotgun-drover':drover,
  'pistol-mk3':vessel, 'smg-rattle':rattle
};
const ink=0x151a1d, black=0x25282a, blue=0x39444d, gunmetal=0x535d62;
const nickel=0x8a9190, alloy=0xa9afab, oil=0x78422b, amber=0xbb8b56;
function workshop({faces,box,panel,stud,tube,studio,attach}){
  // Cross sections are [distance, crown, toe, half width]. Power controls
  // the radius of the shoulders, from rounded sheet to a tightly folded lip.
  function loft(stations,color,material='satin',power=.52){
    const n=studio?20:12,grain=material==='wood';
    const arc=v=>Math.abs(v)<1e-9?0:Math.sign(v)*Math.abs(v)**power;
    const face=pts=>faces.push({pts,material,grain,color});
    let previous;
    for(const [x,top,bottom,half] of stations){
      const rim=Array.from({length:n},(_,i)=>{
        const a=i*2*Math.PI/n;
        return [x,(top+bottom+(top-bottom)*arc(Math.sin(a)))*.5,half*arc(Math.cos(a))];
      });
      if(!previous)face(rim);
      else for(let j=0;j<n;j++){
        const k=(j+1)%n;
        face([previous[j],rim[j],rim[k],previous[k]]);
      }
      previous=rim;
    }
    face(previous.slice().reverse());
  }
  function pin(x,y,z,r=1.8,metal=gunmetal){
    stud(x,y,z,r,ink);
    if(studio){
      stud(x,y,z+.22,r*.73,metal);
      box(x-r*.52,y-.28,1.04*r,.56,2*z+.67,black);
    }
  }
  function stamp(key,u,v,z,h=4){
    const width=key.length*h*.96,letters=legend(key);
    for(const side of [-1,1]){
      const w=z*side;
      box(u-1.1,v-.9,width+2.2,h+1.8,1.3,black,w);
      const d=w+.7*side;
      const pts=[[u,v,d],[u+width,v,d],[u+width,v+h,d],[u,v+h,d]];
      faces.push({pts:side>0?pts:pts.reverse(),color:black,stamp:{u,v,width,height:h,side,letters}});
    }
  }
  function trigger(x,y){
    const sweep=[[-4,3,2.7],[-3.6,-1,2],[-4.4,-4.1,-1],[-4.5,-7.5,-2.1],[-3.6,-9.7,-1.3],[-1.2,-11.5,1.5],[2.7,-12.4,3.9]];
    for(let i=1;i<sweep.length;i++){
      const [l,u,r]=sweep[i-1],[a,v,b]=sweep[i];
      panel([[x+l,y+u],[x+r,y+u],[x+b,y+v],[x+a,y+v]],4.6,gunmetal,0,false,'rolled');
    }
  }
  function crown(end,r){
    if(attach('muzzle'))return;
    tube(end-3.1,0,2.8,r,gunmetal);
    tube(end-.3,0,.3,r*.68,0x101418);
  }
  return {loft,pin,stamp,trigger,crown};
}

// Feed lips and heel follow the moving magazine. These same surfaces are
// used when an issue magazine lies on the floor or is out during a reload.
export function issueMagazine(id,{box,panel,stud,studio}){
  if(id==='pistol-mk3'){
    panel([[7,-91],[33,-91],[46,-23],[22,-23]],18,gunmetal);
    box(20,-26,27,4,19,black);
    for(let j=0;j<6;j++)stud(36-j*1.6,-34-j*9,9.4,1.2,ink);
    panel([[4,-94],[35,-94],[37,-89],[5,-89]],24,black,0,false,'polymer');
    box(4,-95,32,2.5,25,ink);
    return;
  }
  if(id==='smg-rattle'){
    panel([[154,-16],[175,-16],[180,-101],[159,-101]],16,0x494944);
    panel([[156,-20],[158,-20],[163,-99],[161,-99]],17,0x68665f);
    panel([[171,-20],[173,-20],[178,-99],[176,-99]],17,0x353633);
    box(157,-103,25,4,19,black);box(158,-102,23,.9,19.2,gunmetal);
    if(studio)for(let i=0;i<4;i++)stud(165+i*.7,-49-i*12,8.25,1.08,ink);
    box(153,-22,23,4,17,black);
    return;
  }
  const marker=id==='carbine-marker',w=marker?32:21,h=marker?70:83;
  const point=(s,u)=>[(marker?208:154)+u+(marker?14:10)*s*s,-16-h*s+u*.18*s];
  function stripe(u,v,d,c){
    const n=studio?8:5;
    for(let i=0;i<n;i++){
      const a=i/n,b=(i+1)/n;
      panel([point(a,u),point(a,v),point(b,v),point(b,u)],d,c,0,false,'rolled');
    }
  }
  stripe(0,w,17.5,marker?0x373b33:0x2d3338);
  stripe(.3,2.4,18.4,marker?0x494d43:gunmetal);
  stripe(w-2,w-.2,18.3,black);
  if(marker){
    stripe(10,13.3,18.6,0x464d40);
    stripe(21,24.3,18.6,0x464d40);
    for(const t of [.34,.48,.62,.76,.9]){
      panel([point(t,2),point(t,30),point(t+.043,30),point(t+.043,2)],19,0x50564a);
    }
  }else{
    stripe(6,9,18.4,blue);
    if(studio)for(let i=0;i<5;i++)stud(...point(.42+i*.11,15),9.2,1.15,ink);
  }
  panel([point(.96,-1.8),point(.96,w+1.8),point(1.021,w+1.8),point(1.021,-1.8)],21,black);
  box(marker?207:153,-22,w+2,4,19,ink);
}

// Marker. Olive adjustable butt with a cutout and a ventilated two-piece
// handguard. The detachable bridge leaves a clear sight line under optics.
function marker(t){
  const {panel,box,tube,stud,attach,studio}=t;
  const {loft,pin,stamp,trigger,crown}=workshop(t);
  const sage=0x65694b, web=0x494d39, clay=0x817c5b;
  if(!attach('stock')){
    tube(48,-5,86,7.8,blue);
    tube(122,-5,7,9,black);
    loft([[0,2,-54,8],[3,5,-57,11],[9,5,-56,11]],black,'rubber');
    loft([[8,5,-24,11],[14,7,-21,12],[74,6,-19,13],[87,3,-14,11],[91,0,-10,9]],sage,'polymer');
    panel([[7,4],[20,-6],[23,-43],[9,-55]],21,sage,0,false,'polymer');
    panel([[12,-53],[12,-45],[74,-15],[87,-12],[73,-23]],16,web,0,false,'polymer');
    panel([[34,-15],[68,-15],[60,-25],[46,-25]],13,black);
    loft([[14,7,-3,10],[22,10,-4,12],[70,9,-5,13.4],[81,5,-5,12]],web,'polymer');
    pin(16,-41,11.7,3.7);
    pin(56,-12,13.2,1.9);
    box(25,-13,42,2.2,25.5,web);
    if(studio)for(let i=0;i<8;i++)box(-.55,-46+i*6,1.4,1.5,17,ink);
  }
  loft([[128,5,-17,9],[134,11,-19,11.5],[242,11,-19,12],[256,6,-16,11]],0x474f4a);
  panel([[132,-8],[251,-9],[245,-30],[207,-34],[194,-23],[146,-23],[132,-18]],24.2,web,0,false,'polymer');
  box(132,-9.4,120,1.7,25,ink);
  panel([[201,-18],[246,-18],[246,-32],[205,-35]],25.3,sage,0,false,'polymer');
  panel([[203,-33],[245,-30],[246,-34],[203,-37]],26.2,web);
  panel([[137,-20],[165,-20],[146,-74],[123,-71],[126,-57]],21,web,0,false,'check');
  panel([[142,-28],[159,-28],[145,-66],[129,-65]],22,sage,0,false,'check');
  panel([[122,-69],[147,-72],[147,-76],[122,-73]],22.6,black);
  box(153,-42,33,2.5,9,web);
  panel([[183,-42],[191,-41],[199,-20],[193,-20]],9,web);trigger(172,-22);
  panel([[193,-5],[197,4],[235,4],[238,-2],[235,-6]],2.6,ink,11.9);
  box(207,-4.6,25,7.1,2.4,gunmetal,12.45);box(208,.8,23,.85,2.6,nickel,12.65);
  panel([[194,-7.9],[235,-7.9],[233,-14.8],[198,-14.8]],2.4,blue,12.3);
  tube(193,-7.2,44,1.3,black,13.6);
  box(188,-3,53,4,2,blue,-12);
  box(152,-16.5,12,2.3,27,black);
  pin(152,-15,14.3,3.1);pin(138,-13,13.2);pin(190,-15,13);pin(239,-13,13.35);
  stud(214,-22,13.4,2.9,black);stud(214,-22,13.7,1.7,gunmetal);
  stamp('marker',151,-5,12.3,4.5);
  if(studio){
    for(let i=0;i<5;i++)box(212+i*5,-30+i*.43,2.1,3.7,25.6,web);
    for(let i=0;i<4;i++)box(141-i*2.3,-35-i*7,9.8,1,22.2,web);
    stud(162,-13,12.5,1.05,0xbf603b);
    box(140,-5,4,10,25,blue);
  }
  box(135,9,114,4,18,black);
  for(let j=0;j<16;j++)box(136+j*7,13,4.7,2.8,20,blue);
  if(!attach('optic')){
    panel([[139,14],[156,14],[164,31],[153,32]],16,web);
    panel([[211,30],[223,31],[241,14],[225,14]],16,web);
    loft([[151,30,27,8],[157,35,26,9],[216,35,26,9],[224,30,26,7]],web,'polymer');
    box(151,33,12,4,12,black);pin(155,22,8.8,2.8);
  }
  // The slots pass all the way through the fore-end to the barrel.
  tube(249,0,179,5,black);
  loft([[251,-4,-17,11],[259,-4,-20,13],[337,-4,-20,13],[353,-4,-15,11]],sage,'polymer');
  loft([[253,11,4,10],[264,14,4,12],[342,14,4,12],[352,10,4,10]],web,'polymer');
  for(let j=0;j<10;j++){
    const x=254+j*10;
    panel([[x,-7],[x+3.5,-7],[x+6,6],[x+2.5,6]],24,sage,0,false,'polymer');
    if(studio)box(x+3,-13,4.8,1.4,26.5,web);
  }
  box(259,13,84,1.6,12,blue);
  for(let j=0;j<12;j++)box(260+j*7,14.55,4.6,2.5,16,black);
  pin(344,-10,13,2.1);pin(261,-10,13.6,2.3);
  tube(351,0,12,7.8,blue);tube(356,0,3,8,gunmetal);
  panel([[351,3],[359,3],[376,31],[370,31]],7,black);
  panel([[375,3],[382,3],[379,30],[373,31]],7,blue);
  box(368,28,12,4,8,blue);box(373,32,2.3,3,2,black);
  tube(375,0,9,6.4,blue);tube(403,0,5,6,gunmetal);tube(408,0,20,6.5,black);
  for(let i=0;i<3;i++)box(414+i*4,-2,2.3,4,13.3,ink);
  crown(431,6.5);
}

// Cutter. Telescoping rails, rolled spine, angled charging lever, compact
// ribbed lower grip and shrouded three-lug nose.
function cutter(t){
  const {panel,box,tube,stud,attach,studio}=t;
  const {loft,pin,stamp,trigger,crown}=workshop(t);
  const slate=0x374348, grip=0x263135, enamel=0x556167;
  if(!attach('stock')){
    loft([[0,6,-46,7],[3,8,-48,9.8],[10,7,-47,10]],black,'rubber');
    panel([[9,6],[24,4],[30,-13],[13,-46],[8,-46]],17,slate,0,false,'polymer');
    for(const z of [-9,9]){
      box(17,-9,76,7,4.3,gunmetal,z);
      box(20,-8,63,2.2,4.6,nickel,z);
    }
    panel([[9,-43],[13,-44],[58,-7],[47,-7]],7.8,grip);
    pin(16,-15,10.3,2.9);pin(11,-36,10,2.2);
  }
  tube(80,1,122,10.7,gunmetal);
  loft([[76,5,-16,9],[82,8,-19,10.7],[186,8,-20,11.2],[202,3,-15,10]],enamel);
  tube(80,9,126,4.2,blue);
  box(78,-10,122,1.25,23,ink);
  panel([[82,-9],[195,-9],[189,-23],[100,-25],[85,-21]],23.6,slate,0,false,'polymer');
  panel([[93,-21],[113,-21],[99,-71],[77,-70],[77,-61]],20,grip,0,false,'check');
  panel([[94,-27],[108,-27],[97,-64],[81,-64]],21,slate,0,false,'check');
  box(76,-72,24,4,21,black);
  panel([[147,-17],[183,-17],[179,-39],[150,-40]],22.8,grip,0,false,'polymer');
  box(149,-41,31,4.2,24,black);
  box(103,-44,34,3,10,grip);
  panel([[134,-44],[141,-42],[149,-22],[143,-22]],10,grip);
  trigger(122,-24);pin(161,-31,12.2,2.4);
  box(94,-17.8,14,3,25,ink);
  pin(95,-16,13.5,3.1);pin(85,-15,12.8);pin(188,-14,12.7);
  stud(107,-14,12.3,1.2,0xb2593d);
  panel([[147,-5],[149,4],[181,4],[187,-1],[184,-6]],2.4,ink,10.9);
  box(158,-4,23,6.8,2,0x818787,11.55);
  box(156,-2,21,1.3,2.4,nickel,11.8);
  box(143,-4,48,4,2.2,blue,-11.1);
  stamp('cutter',103,-5,11.6,4.8);
  // The rear drum can remain mounted beside the low optic shoe.
  box(78,10,17,4,13,black);tube(82,16,9,4.5,blue);
  tube(89,16,2.4,4.8,gunmetal);
  box(104,12,67,2.7,12,blue);
  for(let i=0;i<9;i++)box(105+i*7,14.6,5,2.1,16,gunmetal);
  tube(192,8,65,5,gunmetal);
  tube(199,0,82,5.1,blue);
  loft([[193,1,-18,11],[199,4,-21,13],[232,3,-17,13.6],[254,1,-9,9.7]],slate,'polymer');
  for(let i=0;i<7;i++){
    const x=201+i*6;
    panel([[x,-15],[x+2.2,-15],[x+5,1.2],[x+2.2,1.2]],27.2,grip,0,false,'polymer');
  }
  box(210,7,30,1.8,11,ink);
  box(226,8,4.7,5.4,13,black,-9.4);box(223,9,10,3.7,5.4,grip,-16.2);
  tube(249,0,11,7.3,black);tube(261,0,5,6.6,gunmetal);
  panel([[248,3],[258,2],[255,17],[249,17]],9,blue);
  tube(248,17,8.4,5.3,black);
  tube(256.25,17,.5,3.3,gunmetal);
  tube(267,0,4,5.9,black);tube(280,0,15,5.4,black);crown(296,5.6);
  if(studio){
    for(const x of [201,240])pin(x,-6,14.2,1.6);
    for(let j=0;j<4;j++)box(12,-38+j*6.6,1.5,2.3,19.5,black);
  }
}

// Six-shell Drover. The curved wrist is part of the stock. The upper
// ventilated rib and the lower magazine tube remain distinct from the bore.
function drover(t){
  const {panel,box,tube,stud,attach,studio}=t;
  const {loft,pin,stamp,trigger,crown}=workshop(t);
  const cherry=0x9d5733, russet=0x713e28, blued=0x303b43;
  if(!attach('stock')){
    loft([[0,-3,-59,8],[2,0,-62,11],[8,1.5,-61,12]],0x352625,'rubber');
    loft([[8,1.5,-61,12],[10,1.7,-60.4,12]],0x9c907b);
    loft([[10,1.7,-60.4,12],[17,2.5,-58.5,12.7],[61,1,-42,13.5],
      [93,-1,-30,12],[103,-3,-28,10],[113,-8,-27,9.2],[122,-11,-29,9.4],
      [134,-10,-34,10.1],[148,-6,-40,11.3],[158,0,-37,11.7],[167,6,-24,11.6]],cherry,'wood',.74);
    loft([[18,-3,-22,9],[27,1,-23,13.1],[52,1,-18,14.2],[84,-2,-14,12.7],[98,-5,-12,9]],cherry,'wood',.79);
    panel([[135,-14],[153,-11],[157,-23],[150,-33],[137,-28]],22.8,russet,0,false,'check');
    panel([[145,-37],[158,-34],[156,-40],[149,-42]],21,black);
    box(39,-52,9,3.8,7,blued);
    box(40,-56,2,5,3,blued);box(46,-56,2,5,3,blued);box(40,-57,8,1.7,3,blued);
    if(studio)for(let i=0;i<8;i++)box(-.2,-53+i*6.5,2,1.9,17,black);
  }
  loft([[157,2,-27,10.6],[164,8,-25,12.1],[180,11,-23,12.8],
    [266,11,-22.6,12.6],[279,8,-20,11.9],[285,7,-17,10.8]],blued,'satin',.4);
  panel([[167,-14],[258,-14],[250,-24],[173,-25]],24,blue);
  box(162,-24,46,2.6,17,ink);
  box(159,-25,9,3.6,11,black);
  panel([[159,-23],[164,-23],[168,-36],[164,-39]],9,black);
  panel([[164,-39],[168,-36],[195,-36],[194,-39]],9,black);
  panel([[193,-39],[196,-36],[203,-22],[206,-22],[200,-37]],9,black);
  trigger(178,-22);
  // Recessed breech with a polished carrier and a right-hand charging knob.
  panel([[209,-6],[212,5.6],[260,5.5],[265,1],[261,-7.4],[214,-8.4]],2.2,ink,12.3);
  panel([[228,-6.7],[230,4.6],[258,4.5],[262,.5],[259,-6.7]],2.1,nickel,12.65);
  box(231,1.8,27,1.9,2.2,alloy,12.8);box(223,-4,14,4,2.5,blue,12.5);
  box(239,-3.5,5,4.8,10,gunmetal,17);
  box(237,-4.4,9,6.5,5.6,blued,23);
  pin(173,-12,13.6,2);pin(206,-13.6,13.7,1.9);pin(268,-10,13);
  stud(253,-14,13.4,2.7,black);stud(253,-14,13.8,1.9,gunmetal);
  stamp('drover',174,-6.8,12.9,4.25);
  tube(274,0,199.9,7.55,blued);
  tube(280,-16,151,6.45,blue);
  tube(282,-16,16,7.3,gunmetal);
  tube(420,-16,11,7,black);
  tube(429,-16,4,6,gunmetal);
  box(405,-17,6,17,11,black);
  tube(404,0,8,8.1,blue);tube(404,-16,8,7.1,black);
  box(281,10.5,191,2.2,5.3,blue);
  for(let i=0;i<11;i++)box(281+i*18,7,6.8,4.1,4,blued);
  box(462,12.3,5.5,2.4,2.6,amber);
  tube(470,0,3,7.9,gunmetal);crown(476,7.75);
  loft([[278,-4,-24,10],[284,-3,-27,13],[300,-4,-29,14],[344,-5,-28,14.6],
    [358,-6,-26,13.4],[371,-7,-24,11.8],[377,-10,-20,8.5]],cherry,'wood',.75);
  for(let i=0;i<9;i++){
    const x=295+i*6.2;
    const w=14+Math.min(i,6)*.095;
    loft([[x,-5,-27,w],[x+.9,-4.5,-28.9,w+.5],[x+2.3,-5,-28,w]],russet,'wood',.73);
  }
  if(studio){
    box(286,-13.3,74,1.4,29.3,oil,0,true);
    for(let i=0;i<4;i++)tube(420+i*2.45,-16,1,7.25,gunmetal);
    for(const x of [174,197,251,265])box(x,10,2,1.25,2.5,ink);
  }
}

// Vessel Mk3. A bright, rounded slide with opposing serrations above a
// forged lower frame. Both walnut scales are separate from the moving mag.
function vessel(t){
  const {box,panel,stud,tube,studio}=t;
  const {loft,pin,stamp,trigger,crown}=workshop(t);
  const brushed=0x909899, polished=0xb4b5af, steel=0x4c545a;
  loft([[5,6,-9,9],[11,11.6,-10,11.6],[36,12.4,-10,12],
    [129,12.2,-10,12],[156,10.6,-9.8,11.8],[165,7.7,-9.3,10.6]],brushed,'satin',.5);
  tube(160,0,6.35,6.6,blue);crown(169,6.9);
  tube(153,-11,10.6,3.3,gunmetal);
  panel([[6,-10],[157,-10],[152,-18],[104,-22],[27,-23],[7,-16]],22.9,steel);
  box(14,-11.6,137,1.6,24,black);
  panel([[7,-16],[51,-17],[62,-31],[41,-49],[10,-39]],23.4,steel);
  panel([[18,-26],[56,-26],[37,-91],[1,-91],[2,-79]],22.9,blue);
  panel([[19,-32],[52,-33],[35,-88],[3,-87],[5,-76]],26.3,0x8f482f,0,true);
  panel([[20,-38],[46,-39],[33,-82],[9,-81]],27,0x603321,0,false,'check');
  stud(26,-58,13.76,4.7,0x462919);stud(26,-58,14,3.7,amber);
  panel([[23.8,-57],[28.2,-57],[26,-60]],28.3,0x613824);
  if(studio){
    for(let i=0;i<5;i++)box(109+i*3,-18.5,1,2.6,23.4,gunmetal);
    for(const x of [17,21,25])box(x,13.7,1.9,1.9,8,blue);
  }
  pin(30,-44,13.8,3.2,polished);pin(22,-75,13.8,3,polished);
  box(2,-91,35,2.2,24,ink);
  // The trigger sits inside a hollow guard, with no backing panel.
  box(48,-41,34,3.2,10,steel);
  panel([[79,-41],[86,-39],[92,-20],[87,-19]],10,steel);
  box(84,-22,15,3.6,13,steel);
  trigger(66,-22);
  panel([[5,-7],[10,1],[4,15],[0,13]],8,steel);
  stud(5,12,4.3,4.6,blue);stud(5,12,4.55,2.2,black);
  box(15,10,13,4,14,black);
  for(const z of [-4.6,4.6])box(17,13,6,3.6,4,ink,z);
  box(148,10,6,4,3.7,black);box(149,13.3,4,1.8,2.1,amber);
  for(let i=0;i<9;i++){
    const x=17+i*2.65;
    panel([[x,-6],[x+1.1,-6],[x+3.5,6.2],[x+2.4,6.2]],24.3,steel,0,false,'rolled');
  }
  panel([[79,-4],[82,8],[112,8],[113,-4]],2.6,black,11.2);
  panel([[82,-2],[84,7],[105,7],[105,-2]],2.6,polished,11.5);
  box(84,11,25,1.6,14,steel,3);
  box(84,11.8,20,1.3,12,polished,3);
  box(20,-19,23,3.5,3,blue,-12);
  pin(45,-24,12.5,3.3);pin(67,-15,12.2,2.5);pin(15,-22,12.3,2.7);
  stud(38,-30,13,2.5,black);stud(38,-30,13.35,1.85,gunmetal);
  stamp('mk3',48,-5,12.25,4.6);
  if(studio){
    box(105,-16,39,1.5,23.3,gunmetal);
    box(16,-18,16,2.6,26,blue);
    for(let i=0;i<5;i++)box(17+i*3,-18,.8,2.4,26.3,steel);
  }
}

// The locally stamped Rattle has wire furniture, oxidised sheet steel,
// welded collars, an unfinished hardwood grip and a perforated barrel cage.
function rattle(t){
  const {box,panel,tube,stud,attach,studio}=t;
  const {loft,pin,stamp,trigger,crown}=workshop(t);
  const iron=0x53534d, patina=0x70695a, chestnut=0x895035;
  if(!attach('stock')){
    for(const z of [-7,7]){
      tube(4,-3,80,2.8,iron,z);
      panel([[3,-43],[9,-45],[83,-16],[83,-10]],4.1,iron,z);
      panel([[1,-4],[6,-3],[9,-45],[4,-45]],4.8,iron,z);
    }
    loft([[0,0,-45,8],[3,1,-47,9.7],[7,-1,-45,9.1]],0x40372e,'rubber');

    loft([[12,1,-11,8.7],[19,4,-11,10.2],[52,4,-11,10.1],[65,1,-10,8.6]],oil,'wood');
    tube(65,-3,3.6,9.65,patina);
  }
  tube(73,0,158,11.7,iron);tube(74,0,8.2,12.6,gunmetal);
  tube(79,0,3,13.1,patina);tube(190,0,9,12.7,blue);
  panel([[77,-4],[201,-4],[199,-18],[179,-23],[90,-23],[77,-17]],21.8,iron);
  panel([[78,-11],[190,-11],[181,-18],[93,-21],[78,-17]],22.4,0x46483f);
  panel([[84,-20],[115,-20],[99,-74],[75,-72],[74,-65]],19,black);
  panel([[86,-25],[111,-25],[97,-70],[76,-68]],21.2,chestnut,0,true);
  panel([[89,-32],[106,-31],[95,-65],[80,-63]],22,oil,0,true);
  pin(94,-38,11.5,2.6,patina);pin(89,-58,11.5,2.4,patina);
  box(147,-37,35,22,22.5,black);box(149,-36,31,15.5,23,iron);
  box(151,-30,26,2.2,23.5,gunmetal);
  box(104,-42,31,2.3,9,iron);
  panel([[132,-42],[137,-40],[144,-16],[140,-16]],9,iron);trigger(122,-21);
  panel([[131,-3],[134,5],[176,5],[177,-3]],2.6,ink,11.1);
  box(156,-2.4,18,6.5,2,patina,11.9);
  box(157,-.5,15,2.2,2,nickel,12.3);
  box(146,-2,4.2,4.2,14,iron,18.9);
  box(144,-3,8,6,4,gunmetal,26);
  pin(82,-13,12,2.3);pin(111,-14,12.1);pin(184,-12,12.1,2.4);pin(162,-32,12.2,2);
  stamp('rattle',93,-5,11.7,4.1);
  box(83,10,15,4.5,12,black);box(86,14,4.7,4.7,7,iron);
  tube(222,0,90,4.8,black);
  loft([[198,-3,-16,10],[204,1,-20,13],[222,1,-21,13.7],[242,0,-16,12],[245,-4,-13,10]],chestnut,'wood',.65);
  for(const x of [207,235])pin(x,-9,13.7,2.1,patina);
  // Open webs wrap the barrel rather than painting holes onto a cylinder.
  tube(226,0,6,10.8,blue);
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3;
    tube(230,8*Math.sin(a),57,2.3,iron,8*Math.cos(a));
  }
  for(const x of [240,250,260,270,280])tube(x,0,3.8,10.6,iron);
  tube(284,0,8,10.7,blue);tube(290,0,3,9.9,patina);
  panel([[277,9],[282,17],[288,17],[289,8]],7,iron);
  box(283,16,3.4,4,3,blue);
  tube(305,0,7,5.7,iron);crown(314,6);
  if(studio){
    for(const x of [84,190,198,233,293])tube(x,0,.8,x<200?12:10,patina);
    for(let i=0;i<5;i++)box(206+5.6*i,-14,2.4,1,25.5,oil,0,true);
  }
}
