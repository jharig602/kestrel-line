import {thresher} from './thresherArt.js';
import {sluice,plover} from './marshArms.js';
import {needle,stoker} from './forgeArms.js';
import {bearing,lantern} from './ridgeArms.js';
import {curlew,thistle,skua,gannet} from './longArms.js';
import { breakwater } from './finchArmory.js';
import { wasp } from './waspArmory.js';
import { cairn } from './cairnArms.js';
import { ashRifle } from './ashArmory.js';
import { anvil, spire } from './anvilArms.js';
import { finalStamp } from './finalStamp.js';
import { hail50 } from './longspurArmory.js';
import { buskerArms } from './buskerArms.js';
import { boar } from './boar.js';
import { rimeArms } from './rimeArms.js';
import { torchArms } from './torchArms.js';
import { emberArms } from './emberArms.js';
import { midnightArms } from './midnightArms.js';
import { legend } from './metalwork.js';

// The issued designs have different silhouettes. Only workshop operations
// are shared. All surfaces use local space for the existing lighting and rig.
// The small raid silhouettes use eight sides. Inspection retains the curved shoulders.
const equipped=illustrateModel=>t=>illustrateModel(t,workshop(t.floor?{...t,studio:false,sides:8}:t));
export const fieldArms={
  'shotgun-sluice':equipped(sluice), 'shotgun-thresher':equipped(thresher),
  'shotgun-plover':equipped(plover), 'pistol-needle':equipped(needle),
  'smg-stoker':equipped(stoker), 'carbine-bearing':equipped(bearing),
  'rifle-lantern':equipped(lantern),
  'rifle-curlew':equipped(curlew), 'rifle-thistle':equipped(thistle),
  'rifle-skua':equipped(skua), 'rifle-gannet':equipped(gannet),
  'rifle-breakwater':t=>breakwater(t,workshop(t.floor?{...t,studio:false}:t)),
  'smg-wasp':t=>wasp(t,workshop(t.floor?{...t,studio:false}:t)),
  'shotgun-cairn':t=>cairn(t,workshop(t)),
  'rifle-ash':t=>ashRifle(t,workshop(t)),
  'rifle-anvil':t=>anvil(t,workshop(t)),
  'rifle-spire':t=>spire(t,workshop(t)),
  'rifle-registrar':t=>finalStamp(t,workshop(t)),
  'rifle-hail':t=>hail50(t,workshop(t)),
  'shotgun-boar':t=>boar(t,workshop(t)),
  'carbine-marker':marker, 'smg-cutter':cutter, 'shotgun-drover':drover,
  'pistol-mk3':vessel, 'smg-rattle':rattle,
  'rifle-drift':drift, 'rifle-kestrel':kestrel, 'shotgun-farm':farm,
  'revolver-wren':wren, 'pistol-union':union, 'pistol-zarya':zarya,
  'pistol-volna':volna, 'shotgun-stub':stub, 'carbine-switch':switchback,
  'carbine-talus':talus, 'shotgun-bell':bell, 'rifle-signal':signal,
  ...buskerArms(workshop),
  ...midnightArms(workshop), ...emberArms(workshop), ...torchArms(workshop), ...rimeArms(workshop)
};
const ink=0x151a1d, black=0x25282a, blue=0x39444d, gunmetal=0x535d62;
const nickel=0x8a9190, alloy=0xa9afab, oil=0x78422b, amber=0xbb8b56;
export function workshop({faces,box,panel,stud,tube,studio,attach,sides}){
  // Cross sections are [distance, crown, toe, half width]. Power controls
  // the radius of the shoulders, from rounded sheet to a tightly folded lip.
  function loft(stations,color,material='satin',power=.52){
    const n=sides??(studio?20:12),grain=material==='wood';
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
  function stamp(key,u,v,z,h=4,plate=black){
    const width=key.length*h*.96,letters=legend(key);
    for(const side of [-1,1]){
      const w=z*side;
      box(u-1.1,v-.9,width+2.2,h+1.8,1.3,plate,w);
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
  let actionStart=t.faces.length;
  box(207,-4.6,25,7.1,2.4,gunmetal,12.45);box(208,.8,23,.85,2.6,nickel,12.65);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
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
  tube(375,0,9,6.4,blue);tube(403,0,5,6,gunmetal);tube(408,0,attach('muzzle')?22:20,6.5,black);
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
  let actionStart=t.faces.length;
  box(158,-4,23,6.8,2,0x818787,11.55);
  box(156,-2,21,1.3,2.4,nickel,11.8);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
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
  let actionStart=t.faces.length;
  panel([[228,-6.7],[230,4.6],[258,4.5],[262,.5],[259,-6.7]],2.1,nickel,12.65);
  box(231,1.8,27,1.9,2.2,alloy,12.8);box(223,-4,14,4,2.5,blue,12.5);
  box(239,-3.5,5,4.8,10,gunmetal,17);
  box(237,-4.4,9,6.5,5.6,blued,23);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
  pin(173,-12,13.6,2);pin(206,-13.6,13.7,1.9);pin(268,-10,13);
  stud(253,-14,13.4,2.7,black);stud(253,-14,13.8,1.9,gunmetal);
  stamp('drover',174,-6.8,12.9,4.25);
  tube(274,0,attach('muzzle')?201:199.9,7.55,blued);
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
  actionStart=t.faces.length;
  loft([[278,-4,-24,10],[284,-3,-27,13],[300,-4,-29,14],[344,-5,-28,14.6],
    [358,-6,-26,13.4],[371,-7,-24,11.8],[377,-10,-20,8.5]],cherry,'wood',.75);
  for(let i=0;i<9;i++){
    const x=295+i*6.2;
    const w=14+Math.min(i,6)*.095;
    loft([[x,-5,-27,w],[x+.9,-4.5,-28.9,w+.5],[x+2.3,-5,-28,w]],russet,'wood',.73);
  }
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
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
  let actionStart=t.faces.length;
  loft([[5,6,-9,9],[11,11.6,-10,11.6],[36,12.4,-10,12],
    [129,12.2,-10,12],[156,10.6,-9.8,11.8],[165,7.7,-9.3,10.6]],brushed,'satin',.5);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
  tube(160,0,t.attach('muzzle')?8:6.35,6.6,blue);crown(169,6.9);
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
  actionStart=t.faces.length;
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
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
  box(20,-19,23,3.5,3,blue,-12);
  pin(45,-24,12.5,3.3);pin(67,-15,12.2,2.5);pin(15,-22,12.3,2.7);
  stud(38,-30,13,2.5,black);stud(38,-30,13.35,1.85,gunmetal);
  actionStart=t.faces.length;
  stamp('mk3',48,-5,12.25,4.6);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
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
  let actionStart=t.faces.length;
  box(156,-2.4,18,6.5,2,patina,11.9);
  box(157,-.5,15,2.2,2,nickel,12.3);
  box(146,-2,4.2,4.2,14,iron,18.9);
  box(144,-3,8,6,4,gunmetal,26);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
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

// Drift Automatic. A heavy blued receiver, laminated reddish stock and
// a short oil-darkened grip. Keep the 152-unit rear hand and 208-unit well.
function drift(t){
  const {box,panel,stud,tube,attach,studio,floor}=t;
  const {loft,pin,stamp,trigger}=workshop(t);
  const birch=0x984b2c, red=0x78422d, dark=0x2c3339, slate=0x41494f;
  if(!attach('stock')){
    loft([[0,-2,-52,8],[2,.5,-55,10],[7,1,-55,11]],black,'rubber');
    loft([[7,1,-55,11],[9,1,-54.5,11.5]],gunmetal);
    loft([[9,1,-54.5,11.5],[17,2.2,-52,12],[56,2.5,-37.3,12.5],
      [82,1,-28,12.5],[90,-3,-25,11.3],[102,-5,-24,10.6],
      [118,-4,-25,10],[129,-2.6,-23,10.9],[134,-3,-22,10.7]],birch,'wood',.68);
    // Routing on both cheeks tapers out before the wrist.
    for(const s of [-1,1]){
      panel([[18,-11],[22,-8],[71,-8],[85,-11],[68,-15],[22,-16]],
        1.56,red,12.14*s,true);
      panel([[23,-10],[75,-10],[65,-12.8],[23,-13.6]],1.05,birch,s*12.92,true);
    }
    pin(22,-31,12.5,3.7,0x99805c);
    box(34,-45,11,3,8,black);
    for(const x of [36,43])box(x,-48,1.6,4.5,3,gunmetal);
    box(36,-49.3,8.6,1.6,3,gunmetal);
    if(studio)for(let i=0;i<8;i++)box(0,-46+i*6,1.7,1.1,17,ink);
  }

  loft([[125,-1,-24,11],[130,1,-24.5,11.9],[137,1,-21,12]],blue);
  panel([[130,0],[140,7],[249,6],[256,1],[255,-20],[249,-24],[138,-24],[130,-15]],24.5,slate);
  loft([[133,5,-2,9],[143,10.7,-3,11.4],[158,12,-3,12],
    [218,12,-3,12],[233,9.7,-2,11.6],[240,5,-1,10]],blue,'satin',.74);
  box(133,-4,119,2.2,25.5,dark);box(141,-2.6,91,.73,25.74,gunmetal);
  box(129,1,10,3.8,7,gunmetal);
  for(const x of [153,177,201]){
    loft([[x,11.8,.3,11.45],[x+1.8,12.8,.3,12.25],[x+4,11.8,.3,11.45]],slate,'satin',.77);
  }

  // Charging lever, folded selector and catch on the right. Separate
  // dovetail and stop plate on the left leave the dust cover uninterrupted.
  panel([[180,-6],[187,1],[211,5],[229,4],[235,-1],[231,-6]],2.6,ink,11.86);
  let actionStart=t.faces.length;
  panel([[199,-5],[202,3],[227,3],[231,-1],[229,-5]],2.8,gunmetal,12.46);
  box(211,1,16,1.1,2.9,nickel,12.7);
  box(195,-3,10,3,3.2,blue,13);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
  panel([[157,-17],[164,-12],[213,-7],[219,-8],[206,-12],[165,-18]],2.8,dark,12.98);
  box(204,-11.2,13,2.6,4,gunmetal,13.4);
  panel([[143,-7],[204,-7],[195,-15],[146,-15]],3.5,black,-13.02);
  box(145,-11,51,2.6,3.4,gunmetal,-13.7);
  const reach=studio?17:floor?16:16.55;
  box(192,-3.7,8.7,5,reach-12,slate,(reach+12)/2);
  box(139,-12,9,4,reach-12,dark,-(reach+12)/2);
  for(const [x,y,r] of [[139,-7,2],[144,-17,1.8],[159,-15,3.4],[183,-17,2],[240,-9,2],[249,-15,2.3]])pin(x,y,14.1,r);
  stamp('drift',211,-19,12.8,4.2);
  panel([[139,-22],[167,-22],[162,-31],[140,-30]],21,black);
  panel([[143,-27],[165,-27],[150,-72],[126,-70],[127,-58]],20,0x513027,0,false,'check');
  panel([[143,-32],[160,-32],[148,-66],[130,-64]],21.2,0x66382a,0,false,'check');
  panel([[125,-69],[151,-71],[150,-75],[125,-73]],22,dark);
  pin(146,-47,11.1,2.4);
  box(155,-42,36,2.6,9.4,black);
  panel([[188,-42],[193,-41],[199,-23],[195,-23]],9.4,black);
  panel([[197,-23],[206,-23],[202,-34],[197,-35]],10,blue);
  trigger(174,-22.7);
  panel([[204,-22],[248,-22],[246,-27],[208,-28]],24.8,dark);

  // A pressed heat shield above the wood has real gaps at the barrel.
  tube(245,0,191,5,blue);tube(258,8.2,106,5.1,dark);
  panel([[234,3],[239,13],[254,13],[261,6],[261,-3],[239,-3]],21,slate);
  box(227,12,28,3.5,10,black);box(238,12.6,5,5.5,17,gunmetal);
  for(const side of [-1,1])box(226,14,6,5.4,4.2,dark,side*4.4);
  loft([[255,1,-15,10.4],[262,1,-20,12],[278,1,-22,13.6],[325,-.5,-20,13.8],
    [343,-1,-18,12.9],[358,1,-15,11.4]],birch,'wood',.74);
  loft([[259,12,5,9.1],[266,15.7,5,10.6],[337,15.7,5,10.6],[350,12,4,9.2]],dark,'satin',.89);
  for(let i=0;i<8;i++)box(260+i*12,0,5.4,7,20,blue);
  for(const side of [-1,1]){
    panel([[269,-9],[276,-6],[337,-6],[344,-8.8],[334,-12],[279,-12]],
      1.65,red,13.05*side,true);
  }
  loft([[353,5,-16,11.8],[358,5,-16,11.7],[361,4,-11,9]],slate);
  tube(350,8.2,9,6.4,gunmetal);
  panel([[360,13],[368,13],[383,1],[382,-4],[362,-4]],12,blue);
  tube(363,0,21,6.9,blue);tube(355,-9,69,1.4,gunmetal);
  tube(411,0,14,6.6,dark);
  panel([[410,4],[415,15],[423,15],[425,3]],9,slate);
  for(const side of [-1,1])box(415,14,7,6,2.3,dark,side*4.6);
  box(417,13,3,6,2.2,gunmetal);
  box(415,-11.2,6,7.4,6,blue);
  tube(430,0,7,6.1,gunmetal);tube(436,0,15,7,dark);
  if(!attach('muzzle')){
    tube(450,0,studio?2:.7,6.85,gunmetal);
    tube(studio?452:450.7,0,studio?1.27:1.3,4.2,ink);
  }
  if(studio){
    for(const x of [438,442,446])tube(x,0,1,7.2,slate);
    for(let i=0;i<5;i++)box(243+i*2,15.5,.86,.5,6,nickel);
    pin(245,8,11.4,1.85);pin(367,8,6.28,1.96);
  }
}

// Kestrel Pattern Rifle. Sporting stock, long tapered fore-end, milled
// receiver and low tangent sight. The original rear hand rests at 181.
function kestrel(t){
  const {box,panel,tube,stud,studio,attach}=t;
  const {loft,pin,stamp,trigger}=workshop(t);
  const walnut=0x885031, varnish=0x704529, cut=0x543821;
  const charcoal=0x2c3439, steel=0x566166, blued=0x38444b;
  if(!attach('stock')){
    loft([[0,-2,-43,8.6],[2,.4,-46,11],[8,1,-46,11.3]],0x2b2321,'rubber');
    loft([[8,1,-46,11.35],[10,1.2,-45.8,11.45]],0xa28b68);
    loft([[10,1.2,-45.8,11.45],[18,2.1,-44.7,12.3],[56,4,-36,13.1],
      [97,5,-28.2,13.25],[108,3.4,-27,12.2],[119,-2,-26,10.8],
      [129,-6.7,-28,9.7],[141,-8,-33.8,10],[152,-5,-41,11.6],
      [162,-2,-39,11.4],[171,0,-25,11.7]],walnut,'wood',.75);
    loft([[20,-3,-21,10.3],[32,5.4,-23.6,13.5],[45,7.1,-22.7,14.5],
      [85,7.5,-17,14.4],[100,5.7,-12.6,13.7],[111,1,-9,11.7]],
      walnut,'wood',.7);
    panel([[134,-13],[149,-9],[160,-12],[157,-32],[148,-32],[136,-25]],
      23.2,varnish,0,false,'check');
    panel([[147,-37],[162,-36],[160,-42],[152,-43]],21.8,black);
    if(studio){
      pin(28,-30,12.4,2.65,amber);
      for(let i=0;i<7;i++)box(0,-40+i*5.6,1.4,1.62,16.8,ink);
    }
    box(49,-39,12,3.5,8,black);
    for(const x of [51,58])box(x,-42,1.68,4.6,3,gunmetal);
    box(51,-43,8.68,1.67,3,gunmetal);
  }
  // A separate wrist block remains with the action when stocks are swapped.
  loft([[159,-3,-36,11.8],[164,0,-41,12.5],[173,-2,-44,12],
    [182,-4,-34,11.85],[189,-6,-24,12.2],[199,-7,-22,12.6]],
    walnut,'wood',.55);
  panel([[162,-11],[183,-12],[187,-21],[174,-37],[165,-35]],25.3,cut,0,false,'check');
  panel([[166,-41],[176,-42],[173,-46],[165,-45]],20.4,black);
  loft([[160,2,-18,10.7],[168,9,-20,12],[184,11,-21,12],[266,11,-20,12.8],
    [277,8,-18,12.7],[287,6,-16,11]],charcoal,'satin',.59);
  panel([[182,-9],[282,-8],[286,-15],[278,-21],[186,-22]],26.2,walnut,0,true);
  panel([[185,-16],[239,-17],[236,-25],[189,-25]],21,blue);
  box(180,-26,55,4.2,16,black);
  box(183,-43,35,2.6,8,blued);
  panel([[181,-43],[186,-43],[190,-24],[186,-24]],8,blued);
  panel([[215,-43],[221,-42],[229,-25],[224,-25]],8,blued);
  trigger(204,-25);
  panel([[234,-18],[276,-17],[274,-26],[236,-26]],24.4,gunmetal);
  box(234,-27,41,2,25,black);pin(229,-21,13.4,2.3);
  // Full-width breech recess and one-sided swept charging lever.
  panel([[210,-6],[215,6],[259,6],[264,2],[260,-7]],2.5,ink,12.21);
  let actionStart=t.faces.length;
  panel([[222,-5],[226,5],[256,5],[259,2],[255,-5]],2.65,steel,12.66);
  box(224,2.4,28,1.34,2.72,nickel,12.88);
  box(227,-3.4,27,1.47,2.66,blue,12.86);
  box(233,-1.3,4,6.7,3.05,black,12.76);
  panel([[214,3],[220,3],[204,-15],[200,-14]],7,gunmetal,15.4);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
  panel([[197,-17],[201,-21],[206,-20],[208,-14],[203,-11],[199,-12]],9.4,blue,19.3);
  panel([[199,-16],[201,-18],[205,-17],[204,-14],[201,-13]],.85,gunmetal,23.45);
  // A slotted aperture adjustment wheel on the opposite flank.
  box(170,1,12,9,9,blue,-14);
  for(const [z,r,c] of [[-19,5.9,steel],[-21.5,5.3,black],[-23.3,4.45,gunmetal]]){
    panel(Array.from({length:12},(_,i)=>[176+r*Math.cos(i*Math.PI/6),6+r*Math.sin(i*Math.PI/6)]),
      z<-22?1.4:3.4,c,z);
  }
  box(173.7,5.52,4.6,.96,.6,ink,-23.7);
  stamp('kestrel',176,-6.7,12.5,4.08);
  pin(170,-11,13.5,1.8);pin(249,-14,13.7,2.1);pin(279,-12,13.6,2);
  if(!attach('optic')){
    for(const x of [179,244]){
      box(x,8,17,5,17,blued);box(x-1,12,19,2.63,20,steel);
      if(studio)box(x+1,14.3,7,.6,17,nickel);
    }
    box(168,10,9,6,8,blue);
    for(const side of [-1,1])box(169,15,7,6,3.4,black,side*4.3);
  }
  tube(276,0,246,5.61,blued);
  // Oil-finished tapered stock with inset checkering and a horn nose.
  loft([[273,-1,-19,12.3],[284,1,-23,13.4],[311,1.4,-22,13.85],
    [370,1,-20.6,13.28],[411,.8,-17.5,12],[421,-1,-16,11.42],
    [426,-2,-13.7,10.8]],walnut,'wood',.72);
  for(const s of [-1,1]){
    panel([[294,-10],[311,-5],[379,-5],[397,-10],[378,-15],[313,-16]],
      1.44,varnish,s*13.12,true);
    panel([[301,-10],[314,-6.7],[376,-6.4],[389,-9.9],[375,-13.4],[315,-14.6]],
      1.21,cut,s*13.41,false,'check');
  }
  loft([[422,-.4,-16,11.6],[426,-1,-15,11.35],[430,-3,-12,10.1]],0x312825,'polymer');
  tube(285,0,118,6.65,blue);
  tube(286,0,8,7.6,steel);
  panel([[276,6],[313,6],[306,11],[280,14]],10,gunmetal);
  box(278,13,12,3.2,13,black);
  for(const s of [-1,1])box(278,15,5,4.8,4,steel,s*4);
  pin(290,-12,13.84,1.83);pin(408,-9,12.85,2.2);
  box(397,-23,12,5,8,black);
  tube(485,0,8,6.3,gunmetal);tube(498,0,13,7,blue);
  panel([[494,5],[502,16],[510,16],[510,5]],6.2,gunmetal);
  for(const s of [-1,1])box(501,15,8,7,2.5,black,s*4.6);
  box(504,15,2.8,5.6,2.8,steel);box(504,19.8,2.8,1.3,2.9,amber);
  tube(518,0,8,6.35,blued);
  if(!attach('muzzle')){
    tube(525,0,studio?2:.7,6.5,steel);
    tube(studio?527:525.7,0,studio?1.27:1.3,4.12,ink);
  }
  if(studio){
    for(let j=0;j<5;j++)box(290+3*j,11.9-j*.23,1.06,.6,9,nickel);
    for(const x of [496,514])tube(x,0,1,5.96,steel);
  }
}

// Farm Double. Over-and-under sporting gun. The original upper tube,
// lower tube and rear hand remain on the same axes as the old illustration.
function farm(t){
  const {faces,box,panel,tube,stud,studio,floor,attach}=t;
  const {loft,pin,stamp,trigger}=workshop(t);
  const walnut=0x834528, root=0x613523, check=0x673825;
  const lock=0x756f62, pewter=0x989283, patina=0x554f45;
  const charcoal=0x263038, shine=0x404b50;
  if(!attach('stock')){
    loft([[0,-4,-45,8.8],[1.7,-1,-47,10.8],[7,0,-46.4,11.52]],0x312825,'rubber');
    loft([[7,0,-46.4,11.52],[8.73,.2,-46.14,11.72]],0xab956d);
    loft([[8.73,.2,-46.14,11.72],[22,1,-43.7,12.35],[72,.6,-31,13.51],
      [95,-.26,-26.5,12.58],[108,-3.62,-26,10.36],[119,-8.86,-28.46,9.82],
      [126,-10.75,-31.66,9.5],[136,-10,-37,10.46],[148,-6.25,-38,11],
      [158,-2,-29,11.61],[169,4,-23.14,12.35]],walnut,'wood',.76);
    loft([[15,-3,-24,9],[25,1,-23.88,12.25],[48,1.61,-20,13.68],
      [76,1,-15,13.65],[96,-1,-12,11.94],[105,-5,-11,9]],0x8a4b2c,'wood',.86);
    loft([[134,-30,-37.7,9],[140,-28,-39.5,10.68],[150,-24,-39.6,11.4],
      [158,-18,-37.67,11.41],[165,-14,-29,11.75]],root,'wood');
    panel([[135,-36.9],[157,-36],[156,-39.8],[142,-41.54]],19,black);
    panel([[130,-15],[147,-9],[154,-10],[157,-23],[150,-33],[140,-32]],22.85,check,0,false,'check');
    box(28,-43.2,10,3.5,7.45,black);
    box(29,-46.33,1.8,4,3,shine);box(36,-46.33,1.8,4,3,shine);
    box(29,-47,8.8,1.42,3,shine);
    if(studio){
      for(let i=0;i<7;i++)box(0,-40+i*5.5,1.22,1.18,16,ink);
      pin(148,-36.8,11.2,1.33,pewter);
    }
  }
  // The wrist stays with the action under replacement stocks.
  loft([[155,-3,-29,9.76],[162,2.8,-25.5,12],[174,7,-21.82,12.24],
    [195,7,-21.69,13.12],[207,6.94,-20.88,12.72]],walnut,'wood',.54);
  loft([[188,6.44,-18,11.93],[194,8,-21.85,13.26],[213,8.6,-23.3,13.43],
    [266,8.44,-23.2,13.69],[278,7.85,-21.64,12.89],[282,7.75,-20.52,11.55]],lock,'satin',.38);
  panel([[188,6],[199,5],[216,5],[214,-20],[188,-19],[181,-12],[181,0]],26.69,patina);
  panel([[182,1],[188,5.4],[213,4.7],[251,2],[254,-12],[249,-20],[196,-20],[182,-14]],27.42,pewter);
  panel([[184,.5],[188,4.2],[212,3.44],[245,.72],[249,-11],[242,-18],[198,-18.7],[184,-13.5]],27.62,lock);
  // Hinge pin, screw slots and a small engraved border on each lock plate.
  const width=studio?17:floor?16:16.55;
  stud(259,-10.2,14.45,8.05,patina);stud(259,-10.2,14.95,6.84,pewter);
  stud(259,-10.2,width-.4,5.6,lock);
  stud(259,-10.2,width,3.23,patina);
  box(256.79,-10.58,4.42,.78,width*2,black);
  pin(191,-7.29,14.12,2.48,pewter);pin(242,-12.5,14,1.68,pewter);
  stamp('farm',209.51,-10.11,13.46,3.69,patina);
  if(studio){
    for(const side of [-1,1]){
      for(const x of [201,232]){
        // Hollow roundel cut into the side plate.
        const at=(i,r)=>[x+r*Math.cos(i*Math.PI/8),-8.32+r*Math.sin(i*Math.PI/8),side*13.87];
        for(let i=0;i<16;i++){
          const pts=[at(i,3.19),at(i,3.71),at(i+1,3.71),at(i+1,3.19)];
          faces.push({pts:side>0?pts:pts.reverse(),color:patina});
        }
        for(const dy of [-1,1]){
          const pts=[[x,-8.3+dy*.34],[x-1.27,-8.3+dy*1.22],
            [x,-8.3+dy*2.72],[x+1.27,-8.3+dy*1.22]].map(([u,v])=>[u,v,side*13.89]);
          faces.push({pts:side*dy<0?pts:pts.reverse(),color:0xc9a876});
        }
      }
    }
    box(195,-15.74,39,.58,27.87,patina);
    box(196,-1.91,39,.46,27.87,pewter);
  }
  // A curved double trigger guard and top lever sit clear of the wood.
  panel([[157,-31],[158,-26],[180,-22],[193,-21],[187,-25]],10,black);
  panel([[186,-24],[189,-24],[193,-34.2],[198,-37],[193,-39],[189,-36]],8.43,charcoal);
  panel([[192,-38.74],[196,-36.72],[220,-37],[226,-34.66],[223,-39],[199,-40]],8.43,charcoal);
  panel([[222,-38],[227,-33.78],[231,-22],[235,-22],[230,-35.3],[225,-39]],8.43,charcoal);
  trigger(201,-22);trigger(214,-22);
  panel([[158,-1.4],[164,3.77],[176,7.46],[192,7.47],[192,.91],[166,-2.4]],9,shine);
  box(166,4,9,3.77,7.31,black);
  if(!attach('optic')){
    loft([[176,10.8,8,4.3],[182,13.41,7.69,5.4],[197,12,7.55,3],
      [211,11.35,7.6,4.92]],charcoal);
    if(studio)for(let i=0;i<4;i++)box(181+2*i,12.77,.82,.82,7.2,shine);
  }
  // The scope replaces the top lever. Seat its bridge on the curved lock.
  if(attach('optic'))box(191,5.5,54,4.5,16,charcoal);
  const moving=t.faces.length;
  // Separate bores and a raised, open sighting rib.
  for(const y of [0,-13]){
    tube(265,y,40,7.89,charcoal);
    tube(303,y,178.6,7.12,charcoal);
    tube(280,y,4.8,8.13,shine);
    tube(302,y,3.22,7.61,shine);
    if(y<0||!attach('muzzle')){
      const end=y<0?482.45:studio?484.27:483;
      tube(480,y,end-480-.22,7.34,shine);
      tube(end-.24,y,.24,5.87,0x10181b);
    }
  }
  box(296,-7.4,185,1.96,6.2,shine);
  box(268,10.3,213.65,2.08,5.92,charcoal);
  box(269,7.11,33,3.5,5.9,shine);
  for(let i=0;i<10;i++)box(310+i*18,6.15,5.85,4.36,4.86,charcoal);
  box(468,12.22,6.48,2.15,3.43,shine);
  tube(469,15,4.56,2,0xc58a43);
  loft([[275,-9.88,-20.47,9],[281,-6.5,-24.76,11.62],[292,-6.7,-27.6,12.89],
    [334,-7.07,-28.9,13.55],[370,-7.45,-27.4,12.94],[382,-7.59,-25.52,12.22],
    [392,-8.46,-19.96,9.7]],walnut,'wood',.68);
  panel([[297,-16],[309,-11.44],[363,-12.42],[376,-16.88],[365,-22.23],[309,-22.3]],27.37,check,0,false,'check');
  loft([[389,-7.65,-22.16,10.96],[394,-7.66,-21.23,9.92],[398,-8.46,-19.66,7.3]],root,'wood');
  pin(288,-16.9,13.16,1.99,pewter);pin(382,-16.42,12.78,1.87,pewter);
  box(306,-29,33,2.44,9.46,patina);
  box(309,-29.56,23,1.29,5.61,shine);
  if(studio){
    for(const u of [313,328])box(u,-30,1.5,1.22,4.23,pewter);
    tube(464,13.26,2.04,1.09,nickel);
  }
  for(let i=moving;i<t.faces.length;i++)t.faces[i].moving=true;
}

// Wren 38. Five flutes cut into a single drum, with a rounded lead-in
// and shoulder at either end. Only the cylinder swings out.
function wren(t){
  const {box,stud,panel,tube,faces,studio,attach}=t;
  const {loft,pin,stamp,trigger}=workshop(t);
  const steel=0x737d84, bright=0x9ea29e, shadowSteel=0x505960;
  const plum=0x6c354c, check=0x482536, rim=0x38232e;
  // Round-butt frame, exposed tang and two backstraps enclosing the grips.
  loft([[-2,1,-14,7],[4,9,-22,9.6],[16,14,-29,11.74],[30,17,-27,12.2],
    [37,16,-25,12.3]],steel,'satin',.67);
  panel([[4,-8],[31,-10],[39,-23],[34,-37],[31,-73],[1,-75],[-10,-65],[-8,-45]],22,shadowSteel);
  panel([[3,-18],[22,-20],[34,-28],[32,-44],[29,-69],[19,-74],[-2,-74],[-10,-65],[-8,-42]],26.15,rim);
  panel([[2,-20],[19,-21],[31,-28],[30,-44],[27,-68],[17,-73],[-2,-72],[-9,-64],[-7,-44]],27,plum,0,true);
  panel([[5,-27],[17,-27],[26,-34],[23,-63],[15,-69],[0,-67],[-5,-61],[-3,-44]],27.64,check,0,false,'check');
  stud(13,-36,14.12,6.77,rim);stud(13,-36,14.45,5.74,0xad875b);
  panel([[9,-33],[14,-35],[17,-32],[17,-35],[12,-40]],29.27,plum);
  pin(11,-57.42,14.05,3.18,bright);
  // Hammer spur and knurling, clear of the sight channel.
  panel([[7,4],[1,12],[-8,15],[-9,20],[-1,20],[12,13],[19,7]],8.23,shadowSteel);
  box(-8.6,18.62,8.08,2.33,10.47,steel);
  if(studio)for(let i=0;i<4;i++)box(-8.5+i*2.09,20.73,.77,.68,10.37,gunmetal);
  loft([[17,17,9,7.7],[24,22.7,12,10.6],[32,23.31,16.75,11.33],
    [77,23.37,16.9,11.12],[87,20.87,13.96,10.24],[96,16.63,8.54,9.2]],steel);
  if(!attach('optic')){
    box(24,22.17,13,2.11,15,gunmetal);
    for(const side of [-1,1])box(24,23.35,8.3,3.65,4.11,blue,side*5.24);
  }
  panel([[9,-11],[32,-10],[40,-24],[75,-25],[85,-21],[91,-28],[82,-33],[42,-33],[20,-25]],22.33,steel);
  // Split the curved guard into convex sections so the opening remains clear.
  panel([[28,-28],[36,-28],[40,-45],[46,-49],[39,-51],[34,-45]],9.6,shadowSteel);
  panel([[39,-51],[44,-48.39],[60,-48.84],[69,-46],[70,-49],[60,-52.6],[46,-53.31]],9.63,steel);
  panel([[68,-49.8],[66,-46.2],[72,-42],[75,-31],[80,-31],[76,-44]],9.63,steel);
  trigger(52,-31.45);
  pin(21,-16,12.73,2.38,bright);pin(27,9,12.22,1.79,alloy);
  pin(81,-24,12.33,2.03,alloy);
  box(13,-9,17,9.8,2.7,blue,-11.18);
  box(15,-8.11,13,8,3.4,bright,-12.71);
  if(studio)for(let j=0;j<5;j++)box(16+j*2.24,-7.66,.82,6.72,.67,gunmetal,-14.5);
  const moving=t.faces.length;
  const cy=-5.48, count=studio?60:30;
  tube(35,cy,3.63,24.6,shadowSteel);
  tube(37.52,cy,2.22,24.29,bright);
  const ring=(x,cut)=>Array.from({length:count},(_,i)=>{
    const a=i*2*Math.PI/count, flute=Math.max(0,Math.cos(a*5));
    const r=24.08-cut*flute**1.45;
    return [x,cy+r*Math.sin(a),r*Math.cos(a)];
  });
  let prior=ring(39,0);
  for(const [x,depth] of [[45,0],[48.63,2.88],[73.88,2.88],[77.3,.37],[79,0]]){
    const row=ring(x,depth);
    for(let j=0;j<count;j++){
      const k=(j+1)%count;
      const recessed=depth>0&&Math.cos((j+.5)*10*Math.PI/count)>.11;
      faces.push({pts:[prior[j],row[j],row[k],prior[k]],color:recessed?steel:bright,material:'satin'});
    }
    prior=row;
  }
  tube(78.6,cy,1.88,24.29,steel);
  tube(80.4,cy,.99,22.68,shadowSteel);
  for(let j=0;j<5;j++){
    const a=Math.PI/2+j*2*Math.PI/5;
    const y=cy+13.21*Math.sin(a),z=13.21*Math.cos(a);
    tube(81.36,y,.31,5.16,gunmetal,z);
    if(studio)tube(81.62,y,.25,4.09,ink,z);
  }
  for(let i=moving;i<t.faces.length;i++)t.faces[i].moving=true;
  // The forward frame bridges the cylinder to the short barrel and shroud.
  loft([[81.81,17.54,-25.97,10.2],[86,18,-26.7,12.23],[94,14.82,-16.47,11.42],
    [101,11.73,-13.57,10.51]],steel);
  tube(94,1,41,10.71,steel);
  tube(95,-13.21,34.58,4.37,bright);
  tube(97,-13.21,9.36,4.78,shadowSteel);
  tube(127,-13.21,4.2,4.63,gunmetal);
  box(96,10.88,39.31,3.37,8.16,shadowSteel);
  panel([[112,13.2],[119,19.87],[130,19.87],[134,13.2]],5.71,blue);
  box(119.89,18.77,8.9,1.68,5.91,0xbd7247);
  if(!attach('muzzle')){
    tube(133,1,3.36,10.91,bright);tube(136.24,1,1.31,9.17,steel);
    tube(137.52,1,.48,6.83,ink);
  }
  stamp('wren',104,-.74,10.28,3.91,shadowSteel);
  if(studio){
    pin(88.5,-14.7,11.93,1.7,bright);
    for(let i=0;i<4;i++)tube(123+i*1.12,-13.21,.47,4.52,steel);
  }
}

// Union .45. A substantial satin slide, checkered walnut scales with
// diamond clearances for the screws and a skeletonized single-action trigger.
function union(t){
  const {box,stud,panel,tube,studio,attach}=t;
  const {loft,pin,stamp}=workshop(t);
  const steel=0x636b6f, matte=0x414a51, brushed=0x808587;
  const walnut=0x864922, burl=0x935831, diamonds=0x69371e;
  let actionStart=t.faces.length;
  loft([[4,5.23,-8.9,9],[8,10.8,-9.34,11.3],[18,12,-9.73,12.14],
    [157,12,-9.73,12.14],[170,11.11,-9.43,12.04],[174,8.23,-8.99,10.73]],steel,'satin',.37);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
  panel([[9,-8.45],[40,-8.45],[43,-8.04],[165,-8.04],[173,-5.53],[168,-9.9],[9,-10.34]],24.55,matte);
  panel([[4,-9.52],[133,-9.52],[128,-17.56],[107,-21.01],[41,-24.17],[10,-20.49]],23.93,matte);
  tube(108,-12.64,64.5,4.6,steel);
  tube(166,-12.64,6.98,4.97,blue);
  tube(171,0,attach('muzzle')?3.57:5.7,8.71,gunmetal);
  if(!attach('muzzle')){
    tube(176.69,0,1.34,7.15,nickel);
    tube(177.93,0,.47,5.58,ink);
  }
  // Slide serrations and polished barrel hood on the ejection side.
  actionStart=t.faces.length;
  for(let i=0;i<10;i++){
    const x=15+2.47*i;
    panel([[x,-7.99],[x+1.31,-7.99],[x+4.58,6.72],[x+3.31,6.72]],24.86,blue,0,false,'rolled');
  }
  panel([[77,-2.17],[80,8.88],[118,8.88],[119.5,1.22],[114,-4.13],[81,-4.17]],1.37,ink,11.76);
  panel([[81,-2.64],[84,8.2],[114.86,8.2],[115.3,.43],[111.2,-2.68]],1.66,brushed,11.86);
  box(81,10,35,2.17,12.38,matte,4.91);
  box(83.2,11.46,29.89,1.16,10.1,nickel,4.17);
  box(84,3.39,28.38,1.03,1.42,nickel,12.13);
  stamp('union',46,-3.13,11.85,4.29,matte);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
  // Rounded beavertail, hammer, grip safety and barrel link area.
  panel([[-10,-8.98],[-8,-4.47],[11,-8.29],[23,-11.12],[20,-17.57],[4,-15.68]],14.06,steel);
  panel([[-5,9.36],[-3,14],[8,11.73],[15,1.26],[11,-8.9],[4,-9]],9.46,blue);
  stud(1,10.56,5.44,5.6,gunmetal);stud(1,10.56,5.51,2.51,ink);
  panel([[5,-12],[43,-15],[58,-24],[49,-41],[22,-49],[10,-34]],23.6,steel);
  panel([[11,-17],[52,-23.4],[33.77,-91],[-2.02,-91],[-3.61,-81.44],[8.55,-46.31]],23.34,matte);
  panel([[9.79,-27],[50.3,-28],[33.26,-90.1],[-.8,-90.1],[-2.4,-83.23]],25.15,walnut,0,true);
  panel([[13.13,-30.43],[47.16,-31.8],[31.47,-87.29],[1.63,-87.29]],26.15,burl,0,true);
  panel([[15.66,-33.54],[43.32,-34.68],[29.64,-83.21],[4.71,-83.21]],26.66,diamonds,0,false,'check');
  for(const [x,y] of [[29.16,-39.63],[17.64,-77.72]]){
    panel([[x,y+6.52],[x+6.34,y],[x,y-6.52],[x-6.34,y]],27,burl,0,true);
    pin(x,y,13.68,3.16,nickel);
  }
  box(1,-91,32.18,1.58,23.7,black);
  // The short trigger and bow are clear of the detachable magazine.
  panel([[44.65,-43.4],[45.2,-40.46],[77,-40.56],[84,-37.48],[81,-42.39],[73,-44.11]],9.66,matte);
  panel([[78,-42],[84,-36.92],[87,-22],[93,-19],[88,-37.87],[84,-41.71]],9.6,matte);
  panel([[50,-22],[68,-22],[65,-31],[67,-38.22],[50,-38.22]],8.41,brushed);
  for(let i=0;i<3;i++)stud(60-i%2*1.21,-25.72-4.69*i,4.44,1.83,ink);
  // Safety and slide catch sit on opposite flanks.
  const reach=studio?16.57:14.9;
  box(12,-16.9,24.21,5.17,3.14,blue,-12.12);
  panel([[37,-15.34],[62,-15],[65,-17.5],[40,-19.7]],3.33,steel,-12.45);
  box(13,-15.73,11,3.4,2*(reach-13.25),black,-13.25);
  stud(64,-17.7,12.93,3.05,blue);
  stud(64,-17.7,13.3,2.52,steel);
  box(54,-18.76,10.33,2.76,2*(reach-13.21),matte,13.21);
  pin(15,-22.37,12.21,2.05,brushed);pin(42.93,-26.43,12.59,2.74,steel);
  actionStart=t.faces.length;
  if(!attach('optic')){
    box(14,11.04,12.63,3.37,14.11,blue);
    for(const side of [-1,1])box(14.5,13.93,5.57,4.07,5.26,black,side*5.24);
  }
  panel([[156,11.1],[160,15.94],[166,15.94],[168,11.1]],4.14,blue);
  box(160,15.3,5.35,1.11,4.21,amber);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
  if(studio){
    for(let j=0;j<5;j++)box(14+j*1.95,-16.11,.61,3.87,.67,steel,-16.21);
    for(let j=0;j<6;j++){
      const x=3.71-j*.94, y=-58-j*4;
      panel([[x,y],[x+1.89,y],[x+1.5,y-1.51],[x-.37,y-1.51]],22.3,blue);
    }
  }
}

// Zarya 33. The rounded upper slide and narrow frame end at a separate
// barrel collar. Fluted red scales carry a raised, faceted star medallion.
function zarya(t){
  const {box,panel,stud,tube,faces,studio,attach}=t;
  const {loft,pin,stamp,trigger}=workshop(t);
  const blued=0x364354, satin=0x4d5e71, bright=0x7d8995;
  const crimson=0x742d28, oxide=0x4b211e, lacquer=0x963e31;
  let actionStart=t.faces.length;
  loft([[3,6.2,-9.42,7.2],[8,11.51,-10.14,10.42],[15,12.2,-10.65,11.25],
    [133,12.2,-10.65,11.25],[151,11.36,-10.27,11.01],[158,8.26,-9.22,9.4]],satin,'satin',.69);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
  panel([[8,-9.31],[13,3.22],[138,3.22],[155,.81],[155,-7.91],[142,-10.14],[12,-10.14]],22.57,blued);
  panel([[12,-10.08],[132,-10.08],[124,-16.93],[106,-20.23],[15,-21.04],[5,-16.86]],21.76,blued);
  box(10.61,-10.87,130.96,1.41,22.99,ink);
  // The wide and fine grooves alternate on this slide.
  actionStart=t.faces.length;
  for(let j=0;j<7;j++){
    const x=14+j*4;
    panel([[x,-8.3],[x+2.04,-8.3],[x+2.58,5.22],[x+.6,5.22]],23.15,blue,0,false,'rolled');
    if(studio)box(x+2.63,-8.24,.6,10.42,22.9,bright);
  }
  panel([[69,-3.1],[72,7.44],[102,7.44],[105,3],[101,-4.37],[71,-4.37]],1.42,ink,10.88);
  panel([[78,-2.6],[78,6.34],[100,6.34],[102,3.12],[99,-2.6]],1.51,bright,11.12);
  box(71.4,9.1,30.4,3.25,12.47,blue,3.53);
  box(75,11,20.87,1.7,7.5,nickel,3.46);
  stamp('zarya',110,-5.41,11.02,3.86,blue);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
  tube(94,-12.52,58,4.44,gunmetal);
  tube(123,-12.32,33,4.16,blued);
  // Carry the collar through the end of the slide into the shared socket.
  tube(155,0,4.69,8.91,blue);
  if(!attach('muzzle')){
    tube(159,0,2.51,7.01,nickel);tube(161.46,0,.84,6.37,satin);
    tube(162.27,0,1.13,4.56,ink);
  }
  panel([[-5,-8],[-3,-4],[10,-6],[25,-10],[24,-18],[5,-14.56]],15.82,blue);
  panel([[3,-7],[1,4.81],[-4,10.63],[.44,13.55],[13,5.91],[15,-7.96]],7.91,blued);
  if(studio)for(let j=0;j<5;j++)box(-3.85+j*1.33,10.23+j*.49,.7,1.62,8.12,gunmetal);
  panel([[7,-17.23],[44,-15.22],[58,-21],[49,-36],[29,-43],[10,-36]],22.49,blued);
  panel([[12,-22],[52.33,-22.46],[34.82,-91],[1,-91],[-2,-86]],22.55,blue);
  panel([[14,-25.89],[48.61,-26.2],[33.36,-88.71],[2.41,-88.68],[.63,-84.22]],24.6,oxide);
  panel([[15.91,-28],[46.22,-28.81],[31.11,-86.24],[3.91,-86.26],[2.94,-82]],25.53,crimson,0,false,'polymer');
  for(let j=0;j<11;j++){
    const x=17.43+2.41*j;
    panel([[x,-31.33],[x+1.41,-31.33],[x-11.56,-83.91],[x-12.86,-83.91]],26.19,
      j%2?0x8d3b33:lacquer,0,false,'rolled');
  }
  const cx=25.38,cy=-55.83;
  stud(cx,cy,13.32,11.17,oxide);
  stud(cx,cy,13.44,10.26,lacquer);
  stud(cx,cy,13.62,8.91,crimson);
  for(const side of [-1,1]){
    const v=i=>{
      const a=Math.PI/2+i*Math.PI/5, r=i%2?3.61:8.15;
      return [cx+r*Math.cos(a),cy+r*Math.sin(a),13.74*side];
    };
    for(let j=0;j<10;j++){
      const pts=[[cx,cy,14.47*side],v(j),v(j+1)];
      faces.push({pts:side>0?pts:pts.reverse(),color:j%2?0xb6674c:0x9c4c39,material:'polymer'});
    }
  }
  box(1.21,-91,32.42,1.89,23.28,blue);
  box(6.22,-90.62,2.35,9.8,6.63,blue);
  panel([[45,-42.2],[47,-39.1],[68,-39.76],[77,-38.5],[74,-42.55],[62,-43.7]],8.55,blue);
  panel([[70,-41.1],[77,-37.67],[82,-30.77],[81.36,-19.66],[86.2,-19.53],[85.23,-32.22],[79,-41.1]],8.75,blue);
  trigger(60.93,-21.34);
  pin(17.18,-20.87,11.86,1.64);pin(45.1,-24.51,11.99,2.73,bright);
  pin(73.16,-16,11.5,2.21,bright);
  const reach=studio?16.57:14.9;
  panel([[22,-14.8],[61,-14.91],[67,-19.4],[39,-19.7],[25,-18.46]],2.44,satin,-11.62);
  box(23,-18.27,13.21,4.35,reach-11.82,blue,-(reach+11.82)/2);
  box(27.55,-17.7,14.44,3.18,reach-11.23,gunmetal,(reach+11.23)/2);
  if(studio)for(let i=0;i<4;i++)box(24.43+i*2.91,-18.17,.76,4.1,.45,satin,-16.18);
  actionStart=t.faces.length;
  if(!attach('optic')){
    box(15.76,11.13,12.14,3.14,13.67,blue);
    for(const side of [-1,1])box(17,14,6.71,4,4.63,blued,side*4.23);
  }
  panel([[141,11.01],[146,15.81],[150.17,15.81],[152.4,10.75]],4.13,blue);
  box(146.6,15.61,2.86,1.11,4.22,nickel);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
}

// Volna K. Short round-topped slide, heel catch and deep amber grips.
// The standard Volna magazine and its collar continue into the grip well.
function volna(t){
  const {panel,box,tube,stud,studio,attach}=t;
  const {loft,pin,trigger,stamp}=workshop(t);
  const carbon=0x2b3035, worn=0x464b50, charcoal=0x20262a;
  const honey=0xb46b2e, scale=0x7c411f, border=0x5c2f19;
  let actionStart=t.faces.length;
  loft([[1,2.81,-9.46,7.7],[4,8.61,-10.23,10.71],[12,11.8,-11.08,11.6],
    [111,11.75,-11.23,11.73],[131.75,10.77,-11.26,11.13],[138.6,7.08,-9.65,9.85]],carbon,'satin',.68);
  panel([[4,-4],[8,2.2],[124,2.2],[137,-1.81],[137,-8.63],[132,-10.54],[9,-10.54]],23.1,charcoal);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
  panel([[1,-10.56],[131,-10.56],[122.41,-15.91],[96.11,-20.1],[18,-20.77],[4,-16.31]],22.18,worn);
  box(8,-11.84,116,1.4,23.18,ink);
  // Rear cuts and rounded extractor recess.
  actionStart=t.faces.length;
  for(let j=0;j<9;j++){
    const x=13.1+j*2.82;
    panel([[x,-8.42],[x+1.35,-8.42],[x+4.81,5.34],[x+3.5,5.34]],23.87,worn,0,false,'rolled');
  }
  panel([[62,-2.8],[64,6.19],[89,6.19],[91,1.6],[87,-4.96],[64,-5.18]],1.87,ink,10.94);
  panel([[67,-3.72],[68,5.52],[86.17,5.52],[88.82,1.46],[86.18,-3.72]],1.65,gunmetal,11.45);
  box(68.6,2.67,17.46,.92,1.35,nickel,11.73);
  box(65.7,9.11,21.34,2.82,11.56,charcoal,3.21);
  box(69.3,11.15,15.61,1.23,7.41,gunmetal,3.26);
  stamp('volna',95.3,-5.54,11.19,3.65,charcoal);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
  tube(133.5,0,7.36,8.78,gunmetal);
  if(!attach('muzzle')){
    tube(140.7,0,2.71,6.44,nickel);tube(143.4,0,1,4.76,ink);
  }
  tube(105,-10.87,29.73,3.26,carbon);
  panel([[-10,-11],[-7,-7.6],[12,-9.02],[26,-16.6],[12,-20.48],[-6,-16.97]],15.71,blue);
  panel([[-4,-6],[-2,6],[-4.7,12],[.65,13.54],[10,4.52],[11,-9]],7.43,gunmetal);
  actionStart=t.faces.length;
  if(!attach('optic')){
    box(13,10.7,13.92,3.5,14.6,black);
    for(const s of [-1,1])box(15,13.5,6.86,4.5,5.19,carbon,s*4.26);
  }
  panel([[116,10.18],[122,15.13],[126.3,15.13],[128.2,9.65]],4.19,charcoal);
  box(122.43,14.55,2.26,1.35,4.31,nickel);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
  // The lower front of the grip clears the magazine toe.
  panel([[6,-13.94],[46.3,-15.38],[56.41,-22.9],[49.5,-34.31],[28,-44.42],[8.7,-34.27]],22.76,carbon);
  panel([[9.5,-18.72],[51.73,-24.36],[33.9,-91],[-3.11,-91],[-7.3,-80.19]],23.36,carbon);
  panel([[8,-20.61],[48.53,-25.13],[32.5,-89.66],[-4.65,-89.66],[-8.43,-82.3],[-7.6,-64.46]],24.6,border);
  panel([[9.16,-22.88],[47.41,-26.18],[31.76,-88.13],[-3.77,-88.13],[-7.43,-80.12],[-5.86,-61.62]],25.76,honey,0,true);
  panel([[14.32,-29.19],[41.36,-31.37],[28.32,-81.04],[1.28,-81.14],[-.41,-73.34]],26.27,scale,0,false,'check');
  stud(22.92,-54.7,13.31,9.37,border);stud(22.92,-54.7,13.65,8.12,honey);
  stud(22.92,-54.7,13.86,6.8,scale);
  for(const s of [-1,1])panel([[18.18,-51.26],[20.67,-51.26],[23.05,-54.52],[25.46,-51.26],[27.76,-51.26],[23.05,-58.88]],.4,amber,s*13.96);
  pin(15.03,-75.05,13.43,2.48,nickel);
  box(.61,-91,33.61,2.35,24.23,black);
  box(-3.77,-90.61,5.85,4.16,11.18,blue);
  // Curved bow around the trigger and the two side controls.
  panel([[43.94,-43.31],[46.2,-39.9],[66,-40.83],[75.26,-38.18],[72.43,-42.66],[60.6,-44.1]],9.13,carbon);
  panel([[68.43,-41.58],[75.1,-36.89],[81.06,-28.44],[81,-20.08],[85.84,-18.91],[84.62,-31.7],[78,-40.66]],9.12,carbon);
  trigger(60.4,-20.21);
  const reach=studio?16.57:14.9;
  stud(13.52,-16.93,12.13,3.44,blue);
  box(10,-17.14,18.53,3.46,reach-11.33,gunmetal,-(reach+11.33)/2);
  box(37,-18.26,16.48,3.22,reach-10.83,blue,(reach+10.83)/2);
  pin(44.11,-22.6,12,1.83,gunmetal);
  if(studio){
    for(let i=0;i<5;i++)box(11.5+2.83*i,-16.93,.88,3.12,.29,nickel,-16.37);
    for(let i=0;i<4;i++)box(-3.55+i*1.46,11.5+.19*i,.61,1.94,8.27,blue);
  }
}

// Stub Twelve. Shortened single barrel, curved walnut grip, exposed
// breech, hammer and hinge. Keep the original thigh holster envelope.
function stub(t){
  const {box,panel,tube,stud,studio,attach}=t;
  const {loft,pin,trigger,stamp}=workshop(t);
  const walnut=0x804021, wear=0x99522c, root=0x59301f;
  const iron=0x3f4445, bright=0x81837f, pewter=0x77736a;
  // The two layered scales flare below the web of the hand.
  panel([[3,-7.6],[34,-9.81],[45.46,-19.23],[42.7,-33.29],[32,-52.15],[24,-79],[1,-80],[-7.11,-72],[-3.4,-55.08],[7.61,-26.7]],22.55,iron);
  panel([[7,-12.44],[25,-12.98],[43.12,-20.51],[38.42,-38.21],[31.58,-52.4],[28.33,-73.21],
    [20.4,-80.08],[-3.17,-80.48],[-10,-72.06],[-7.49,-54.67]],25.7,root,0,true);
  panel([[8.53,-14.1],[23.64,-14.08],[41.35,-21.1],[36.27,-37.73],[29.95,-51.33],[26.73,-72.56],
    [20.27,-78.47],[-2.2,-78.47],[-8.69,-71.44],[-6.58,-55]],27.21,walnut,0,true);
  panel([[11.28,-22.81],[32.2,-26.11],[23.07,-57.06],[19.16,-69.38],[2.73,-70.19],[-.47,-60.62]],27.79,wear,0,true);
  panel([[12.43,-25.77],[30.06,-28.19],[18.2,-66.9],[3.44,-66.9],[2.26,-60.91]],28.32,root,0,false,'check');
  panel([[-7,-75.92],[24,-75.63],[21,-81],[-4,-81]],24.61,0x44281f,0,true);
  pin(18,-39.63,14.37,3.24,pewter);
  pin(10.54,-62.11,14.35,2.54,pewter);
  // Exposed hammer spur, tang and case-hardened side plates.
  panel([[-5.3,5.2],[-7.24,12.88],[.34,14.51],[15.44,5.18],[20,-4],[11,-8]],9.83,iron);
  box(-7.63,12.9,9.15,2.77,10.61,blue);
  for(let i=0;i<4;i++)box(-6.73+i*2.13,15.49,.94,1.51,10.49,gunmetal);
  loft([[-.3,-2.23,-11.54,7.46],[3.58,3.77,-15.25,9.14],[14.2,8.51,-18.71,12.3],
    [28.87,10.08,-20.33,13.58],[77.47,10.94,-20.51,13.84],
    [92.17,9.7,-19.76,13.63],[102.51,7.43,-17.68,12.38]],iron,'satin',.5);
  panel([[14,-6.3],[23,5.67],[66.24,6.81],[83.01,.45],[85,-12.63],[74,-18.73],[29.88,-18.59]],27.93,pewter);
  panel([[18,-6.9],[25.04,4.23],[62.37,5.25],[75.86,.43],[78.39,-11.04],[71.15,-16.52],[30.88,-16.49]],28.34,0x5d5f5a);
  pin(28.56,-6.32,14.34,2.34,bright);pin(70,-10.05,14.39,1.98,bright);
  stamp('stub',40,-10.32,14.02,4.42,iron);
  stud(87,-8,15.76,8.5,iron);
  stud(87,-8,16.83,6.71,bright);
  stud(87,-8,18,4.63,gunmetal);
  panel([[84.4,-7.27],[89.52,-9.39],[89.75,-8.67],[84.68,-6.55]],35.99,ink);
  // A true opening inside the trigger guard, with a swept rearmost edge.
  panel([[33.73,-22.39],[39.45,-22],[44.18,-37],[50.03,-41.1],[42.83,-40.88],[38.77,-37.54]],8.46,iron);
  panel([[40.58,-40],[46.41,-38],[70.33,-38.03],[77.38,-34.67],[76.01,-39.71],[67.42,-42.93],[48.77,-42.76]],8.46,iron);
  panel([[71.8,-38.13],[77.23,-31.84],[80,-20.06],[85.12,-18.67],[81.5,-34.05],[77.19,-39.64]],8.47,iron);
  trigger(54.37,-20.71);
  panel([[33.61,-19.22],[49.5,-18.38],[42.15,-25.59],[34.82,-28.46]],14.6,iron);
  if(!attach('optic')){
    panel([[8.51,10.42],[10.53,12.82],[26.16,12.82],[44.21,8.51],[13,7.73]],8.84,blue);
    if(studio)for(let i=0;i<5;i++)box(12.1+i*2.39,12.6,.92,1.23,8.41,bright);
  }
  const moving=t.faces.length;
  // One wide bore with separate crown, band and sight bead.
  tube(94,0,39.23,12.38,blue);
  tube(113,0,111.52,11.22,0x323b41);
  tube(99,0,2.71,12.53,bright);
  tube(119,0,3.76,12.68,iron);
  tube(178,0,2.3,11.62,gunmetal);
  tube(219,0,5.74,11.65,blue);
  if(!attach('muzzle')){
    tube(224.73,0,2.39,11.81,bright);
    tube(227.11,0,.89,9.57,ink);
  }
  box(203,10.82,12.38,1.76,4.33,gunmetal);
  tube(209,14.3,3.93,2.53,amber);
  loft([[100,-8.76,-20,9.11],[106,-6.92,-26.62,11.53],[120,-6.88,-29.04,12.99],
    [149,-7.56,-27.34,13.66],[167,-8.93,-23.55,12.25],[177,-9.27,-17.62,8.96]],walnut,'wood',.68);
  panel([[110,-16.92],[120,-11.72],[153,-12.59],[165,-16.16],[150,-21.94],[119,-23.37]],27.64,root,0,false,'check');
  box(117,-29.4,22.58,1.93,8.84,gunmetal);
  pin(108,-17.88,12.54,1.54,nickel);pin(169,-16.3,11.9,1.61,nickel);
  for(let i=moving;i<t.faces.length;i++)t.faces[i].moving=true;
}

// Switchback. Molded ochre furniture on a dark upper, open carrying
// bridge and a two-piece vented handguard. Keep the existing curved box.
function switchback(t){
  const {box,panel,stud,tube,studio,attach,floor}=t;
  const {loft,pin,stamp,trigger}=workshop(t);
  const clay=0x8e7948, khaki=0xa18d58, olive=0x645b3a;
  const zinc=0x596067, steel=0x3e484f, rubber=0x242829;
  if(!attach('stock')){
    tube(55,-2,83,7.93,blue);
    tube(102,-2,27,8.37,zinc);
    tube(121,-2,8,9.33,black);
    loft([[0,4,-51,9.8],[2.43,7,-53,12.35],[8.33,8,-52.21,12.62]],rubber,'rubber');
    loft([[8,8,-51,11.63],[13,10,-49.51,12.1],[22,10.17,-47,12.76]],clay,'polymer');
    loft([[16,10.34,-21.37,12.61],[26,12.24,-19.2,13.53],[79,10.94,-15.41,13.62],
      [91,7.57,-10.85,12.21],[95,4.31,-8.21,9.92]],khaki,'polymer');
    panel([[17,-47.64],[17,-39.37],[73,-13.34],[92,-9.72],[89,-15.6],[27.26,-45.4]],19.19,olive,0,false,'polymer');
    panel([[52,-17.15],[81,-12.47],[82,-14.93],[60,-25.1]],22.47,clay,0,false,'polymer');
    panel([[27,-2.91],[30,4.03],[70,3.28],[81,-1.77],[76,-6.44],[33,-7.12]],27.5,olive,0,false,'polymer');
    pin(15.63,-38.1,12.71,3.59,nickel);
    pin(40.23,-10.69,13.87,2.24,zinc);pin(81.31,-9.08,13.3,2.18,gunmetal);
    if(studio){
      for(let j=0;j<8;j++)box(0,-47.11+j*6.63,1.81,2.1,18.1,ink);
      box(37,-4.14,28.35,1.6,28.04,khaki);
    }
  }
  // Upper and lower receivers, retaining ring, well and controls.
  loft([[125,4.46,-10.53,9],[130,10.22,-13.31,12.74],[139,12.62,-12.34,13.88],
    [241,12.62,-11.44,13.9],[253,10.14,-11.41,12.33],[258,6.26,-10,11.47]],steel,'satin',.36);
  panel([[133,-8.81],[245.86,-9.11],[241,-21.51],[166,-24.97],[151,-23.58],[139,-18.78]],25.68,blue);
  panel([[203,-13.12],[245.43,-12.14],[247.78,-26.63],[205.63,-30.69]],25.95,steel);
  panel([[204.19,-28.35],[247.02,-24.76],[249.16,-28.31],[203.93,-32.64]],27.26,blue);
  panel([[206,-6.77],[208.29,6.37],[239.23,6.26],[242.59,2.14],[240.17,-5.33]],2.06,ink,13.74);
  let actionStart=t.faces.length;
  panel([[215,-5.13],[215,5.12],[236.91,4.78],[238.9,1.71],[236.8,-4.69]],2.32,zinc,13.95);
  box(219,1.16,15.71,1.24,.91,nickel,14.74);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
  box(153,-6.47,59.93,3.83,3.58,ink,-12.52);
  const reach=studio?17:floor?16:16.55;
  box(163,-7.44,15.16,5.85,reach-12.88,zinc,-(reach+12.88)/2);
  box(195,-15.16,9.59,5.06,reach-11.78,gunmetal,(reach+11.78)/2);
  pin(145.74,-15.17,13.49,2.78);pin(232,-20.19,13.14,2.24);
  stud(160,-15.72,14.08,3.76,black);
  panel([[158,-15.16],[159,-17.66],[168,-15.33],[169,-13.12]],28.79,gunmetal);
  box(153,-10.03,2.68,1.95,28.1,0xc66c32);
  stamp('switch',157,-1.53,13.92,4.02,blue);
  // The grip stops at the original reload clearance below the guard.
  panel([[146,-20.3],[174,-22.76],[167,-39.63],[153,-69.71],[126.63,-69.71],
    [124,-64.32],[141.11,-30.69]],23.71,rubber,0,false,'rubber');
  panel([[146.33,-28.01],[166.48,-29.14],[151.48,-64.22],[130.32,-64.22]],24.4,0x363b39,0,false,'check');
  panel([[125,-66.54],[155,-66.31],[153.37,-75],[122.12,-75]],25.59,black,0,false,'rubber');
  box(164.11,-42.22,34.3,3.32,10.6,steel);
  panel([[194,-41.87],[198.6,-39.03],[203,-23.56],[207.13,-23.24],[203,-38.45],[200,-42.22]],10.6,steel);
  trigger(181,-23.4);
  if(!attach('optic')){
    // Real clearance under the carry handle. The front and rear supports
    // join the same upper surface used by the replacement optic mount.
    panel([[142,10.72],[151,31.6],[161,32.42],[157,10.72]],16.31,blue);
    panel([[221,10.84],[217.12,33.89],[225.42,33.89],[236.12,10.91]],17.11,blue);
    loft([[148,31.27,26.71,7.97],[153.71,35.88,26.63,9.64],[220,35.88,27.42,9.66],
      [226.91,31.32,26.52,8.24]],steel);
    box(160.9,29.12,54.58,3,19.76,black);
    box(150,18.83,9.78,2.57,18.27,zinc);
    if(studio){
      stud(155.85,28.18,11.7,5.32,black);stud(155.85,28.18,12.17,3.76,gunmetal);
      box(155.23,25.33,1.37,5.26,24.8,black);
    }
  }
  tube(249,0,159.5,5.52,blue);
  tube(251,-.04,11,11.99,black);
  // Gaps between the upper and lower shells expose the inner tube.
  tube(260,0,91.28,9.36,ink);
  loft([[260,9.28,2.55,11.09],[269,13.68,1.02,13.21],[334,12.46,1.16,13.69],
    [351,7.91,-.23,11.66]],khaki,'polymer');
  loft([[258,-5.24,-18.62,11.29],[268,-4.82,-22.42,13.52],[328,-5.16,-22.21,14.11],
    [348,-5.02,-18.61,12.61],[354,-3.96,-13.86,10.16]],clay,'polymer');
  for(let i=0;i<7;i++){
    const x=262+13.4*i;
    panel([[x,-8.9],[x+3.76,-8.77],[x+8.77,3.81],[x+4.62,3.86]],25.17,olive,0,false,'polymer');
  }
  box(272,-15.44,62.62,3.86,28.07,olive);
  pin(267,-11,13.6,2.17);pin(342,-9.77,13.4,2.17);
  tube(350,0,7.92,10.62,gunmetal);
  tube(360,0,10.44,7.77,black);
  panel([[360,4.3],[365.83,22.4],[371,22.4],[374,4.3]],9.17,blue);
  for(const side of [-1,1])box(364,20.71,7.15,6.31,2.14,black,side*4.81);
  box(366,21.65,2,4.16,2.66,nickel);
  tube(386,0,5.08,7.01,gunmetal);tube(391,0,17.09,7.47,black);
  if(!attach('muzzle')){
    for(let j=0;j<3;j++)tube(395.51+j*4.03,0,.97,7.77,zinc);
    tube(408,0,1.41,7.42,steel);
    tube(409.41,0,studio?2.86:1.59,4.79,ink);
  }
  if(studio){
    for(let j=0;j<3;j++)box(273+j*6.71,-19.58,3.92,2.11,27.62,khaki);
    for(let j=0;j<6;j++)box(132.21+j*1.49,-73.88,.72,2.1,25.91,gunmetal);
    for(let j=0;j<4;j++)box(132.03+j*4.47,-5.12,1.18,12,27.85,black);
  }
}

// Talus AR. Bronze composite furniture around a stepped phosphate upper.
// Receiver, sights and fore-end preserve the artwork's mount centerlines.
function talus(t){
  const {box,panel,tube,stud,studio,floor,attach}=t;
  const {loft,pin,stamp,trigger}=workshop(t);
  const dune=0xad7a49, sand=0xc59864, earth=0x735439, polymer=0x323330;
  const carbon=0x2b3133, iron=0x434d53, steel=0x606b70;
  if(!attach('stock')){
    // Collapsed cheek rest riding a pair of exposed rails.
    tube(47,-2,88,7.74,carbon);
    tube(89,-2,22,8.11,steel);
    tube(116,-2,9,9.89,gunmetal);
    tube(123,-2,8,10.36,black);
    // Vertical pivot block for the tunnel patrol's folding stock.
    box(116.67,-13.96,10.12,23.4,20.61,iron);
    box(118.24,-14.68,6.66,25.01,6.27,gunmetal,11.33);
    for(const y of [-12.69,-1.86,6.48])box(117.34,y,8.5,2.21,7.67,black,10.69);
    pin(121.68,-3.5,11.34,3.36,steel);
    for(const side of [-1,1])tube(52,-14.3,84,2.54,steel,6.1*side);
    loft([[0,2,-43,9.4],[2.44,5.56,-47,12.48],[10,6.94,-46,12.99]],black,'rubber');
    loft([[9,5.94,-45.99,12.76],[14,8.64,-43.7,13.1],[22,8.14,-40.44,12.5]],dune,'polymer');
    loft([[15,7.58,-19.9,12.64],[25,9.54,-19.87,13.37],[76,9.39,-16.65,13.3],
      [88,5.83,-14.4,12.39],[91,1.87,-11.76,9.46]],dune,'polymer');
    loft([[12,7.3,1.44,10.56],[23,12.37,1.18,13.59],[72,12.31,1.47,13.89],
      [81.44,7.51,1.13,13.51]],polymer,'rubber');
    panel([[16,-44.71],[19.11,-35.44],[69.5,-14.64],[86.13,-11.76],[81.14,-18.93],[27.73,-42.62]],20.24,dune,0,false,'polymer');
    panel([[16,-18.57],[17.6,-35.72],[23.22,-34.61],[29.64,-16.74]],20.52,earth);
    panel([[26,-7.82],[29.18,-3.61],[66.17,-4.09],[70.11,-7.63],[62.27,-10.33],[28.74,-11.14]],27.21,earth);
    box(33.4,-7.16,29.93,1.96,27.66,sand);
    panel([[54,-19.22],[71,-17.17],[74.11,-21.26],[69.61,-24],[59,-24]],22.1,carbon);
    stud(15.36,-35.36,13.06,5.21,black);stud(15.36,-35.36,13.35,3.34,steel);
    stud(15.36,-35.36,13.62,2.41,ink);
    pin(75.1,-11.04,13.58,2.41,nickel);
    if(studio){
      for(let j=0;j<7;j++)box(.14,-41.4+j*6.71,2.5,2.18,18.83,iron);
      for(let j=0;j<6;j++)box(36.46+j*5.27,-9.74,.66,5.71,27.82,earth);
    }
  }
  // Two receiver halves and a flared gate for the issued sand magazine.
  loft([[125.7,4.28,-13.28,9.72],[132,9.55,-14.38,13.28],
    [142,11.61,-12.72,13.9],[245.87,11.61,-12.65,13.96],
    [254.7,8.11,-12.24,12.38],[258.44,6.48,-10.39,11.16]],iron,'satin',.34);
  panel([[127.56,-10.55],[249.03,-10.14],[246.4,-22.01],[161,-24.43],[142,-20.72]],26.86,carbon);
  panel([[193.73,-17.07],[243.88,-12.56],[248.51,-30.47],[208,-34.24]],27.44,iron);
  panel([[203.38,-31.33],[248.43,-28.62],[250.96,-33.16],[205.7,-36.02]],28.37,carbon);
  panel([[143.44,4.21],[149.76,8.62],[184.34,8.6],[191.31,4.48],[184.74,.59],[149.88,.72]],28.13,blue);
  stamp('talus',153.54,2.71,14.23,4.2,carbon);
  panel([[193.52,-5.57],[197,5.81],[235.34,5.81],[238.29,2.72],[235.61,-5.67]],1.14,ink,13.8);
  let actionStart=t.faces.length;
  panel([[202.86,-3.41],[202.47,4.64],[232.6,4.57],[236.11,1.78],[233.62,-3.11]],1.53,steel,14);
  box(203,.71,27.73,1.16,.91,nickel,14.67);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
  box(141.23,-8.61,77.19,4.61,1.15,ink,-13.91);
  const reach=studio?17:floor?16:16.55;
  box(157.72,-9.11,19.33,5.88,reach-12.98,steel,-(reach+12.98)/2);
  box(206.41,-18.11,13.06,6.46,reach-12.74,gunmetal,(reach+12.74)/2);
  stud(158.18,-14.92,14.26,3.91,black);
  panel([[145.72,-10.8],[147.54,-9.21],[160,-13.51],[158.34,-16.54],[145,-12.59]],29.53,steel);
  box(151.53,-17.91,2.02,1.86,28.9,0xb7622d);
  pin(136.57,-14.61,13.85,2.43,nickel);pin(240.71,-20.35,13.93,2.37,steel);
  // Tapered rubber palm swell and an open guard.
  panel([[145,-19.83],[174.56,-23.42],[158,-68.63],[153.47,-72.35],[131.2,-72.39],
    [128.37,-66.28],[132.52,-50.96]],23.78,polymer,0,false,'rubber');
  panel([[148.19,-28.33],[167.29,-29.67],[154.88,-64.2],[133.72,-64.21]],24.55,0x494a42,0,false,'check');
  panel([[128.16,-66.21],[158.94,-67.11],[156.23,-75],[130.76,-75]],25.23,black,0,false,'rubber');
  pin(145.49,-58.22,12.64,2.1,iron);
  panel([[163,-39.41],[193,-39.96],[198,-38.39],[198,-42.69],[164.62,-43.4]],10.63,carbon);
  panel([[193,-40],[197.56,-36.19],[201.82,-21.56],[206.44,-21.91],[201.84,-39.52],[197,-42.68]],10.63,carbon);
  trigger(183.31,-23.19);
  // Low rail and folded aperture sight leave the optic mounting space clear.
  if(!attach('optic')){
    box(143,10.19,102,3.39,16.14,black);
    for(let j=0;j<12;j++)box(144.66+j*8.39,12.67,5.83,2.39,17.69,gunmetal);
    panel([[144,14.85],[146.21,19.36],[162,19.36],[166.46,14.85]],18.6,black);
    stud(151,16.74,10.62,3.26,iron);
  }
  tube(246,0,144.27,5.7,blue);
  tube(251,0,9.65,10.58,black);
  tube(259.82,0,5.47,11.35,steel);
  // Split heat shield. Open slots show the dark liner between the braces.
  tube(263.4,-2.5,73.7,9.36,carbon);
  loft([[263.42,8.38,1.68,11.5],[269,12.58,1.64,13.34],[327.6,12.45,2.56,13.13],
    [339.56,7.12,1.05,9.71]],dune,'polymer');
  loft([[261,-8.12,-16.88,10.81],[270,-6.57,-21.86,13.49],
    [326,-6.55,-20.91,13.42],[336,-4.94,-16.84,11.72],[341,-4.27,-11.62,8.72]],dune,'polymer');
  panel([[262,4.11],[269,4.11],[273,-10.1],[265,-10.41]],25.41,dune);
  for(let j=0;j<5;j++){
    const x=276.1+j*12.13;
    panel([[x,4.24],[x+3.82,4.27],[x+7.14,-9.68],[x+3.71,-9.84]],25.06,dune);
  }
  box(276.49,-15.32,46.39,3.68,27.08,earth);
  box(271,11.98,58.22,1.78,13.57,black);
  for(let j=0;j<7;j++)box(272+j*8.33,13.67,5.71,1.73,15.61,iron);
  pin(269.4,-11.85,13.47,2.08,nickel);pin(330.3,-10.38,13.23,2.18,gunmetal);
  tube(337.55,0,9.74,8.91,carbon);
  panel([[338,4.71],[342,17.91],[349.33,17.91],[351.37,4.5]],10.95,blue);
  for(const side of [-1,1])box(340.34,16.43,8.8,3.57,2.2,black,side*5.48);
  box(344,17.43,2.7,2.23,2.5,amber);
  tube(369,0,6.2,6.74,gunmetal);
  tube(375,0,15.23,7.8,black);
  if(!attach('muzzle')){
    for(let j=0;j<4;j++)tube(376.47+j*3.66,0,1.13,8,iron);
    tube(390,0,1.63,7.34,steel);
    tube(391.62,0,studio?2.65:1.38,4.52,ink);
  }
  if(studio){
    for(let j=0;j<5;j++){
      box(268.96+11.84*j,5,5.84,2.26,26.88,sand);
      box(135.26+2.23*j,-4.4,.86,10.04,27.95,carbon);
    }
    for(let j=0;j<4;j++)box(134.92+j*4.55,-73.9,1.8,2.68,25.42,iron);
    for(let j=0;j<3;j++)box(160.1+5.05*j,-8.6,2.41,4.51,.54,carbon,-16.72);
  }
}

// Ridge Stock. Three existing socket lengths use the same cheekpiece,
// rubber recoil pad and sling eye. Only the braces and sleeve telescope.
export function ridgeStock(t,x){
  const {box,panel,tube,stud,studio}=t;
  const {loft,pin}=workshop(t);
  const fern=0x6d755f, reed=0x92987a, moss=0x464c3f, rubber=0x222827;
  const end=.61*x+7;
  tube(31,-4,x+3,7.83,blue);
  tube(end-6,-4,11.52,8.67,black);
  tube(end+2,-4,2.06,8.86,0x747b71);
  tube(x-8,-4,9.51,9.05,gunmetal);
  tube(x-3.87,-4,4.61,9.46,black);
  for(let j=0;j<4;j++)tube(x+4.84+3.84*j,-4,1.34,7.95,gunmetal);
  loft([[-1.58,1.74,-42.91,11.34],[1.68,6.01,-47,13.86],[8.2,7.11,-46.64,14.16]],rubber,'rubber');
  for(let j=0;j<8;j++)box(-2,-41.38+5.81*j,2.46,2.54,22.04,0x363b36);
  loft([[8,6.78,-46.56,13.77],[12.34,8.85,-45.83,14.28],
    [19.11,8.66,-42.85,13.61],[24,7.81,-36.11,12.73]],fern,'polymer');
  loft([[16,8.23,-22.41,13.67],[23.75,9.17,-21.84,14.89],
    [end-7.35,8.34,-17.42,14.55],[end,4.77,-13.61,11.37]],fern,'polymer');
  loft([[10,7.81,3.69,12.47],[17,11,3.17,14.78],
    [end-9,11,2.74,14.93],[end-1,6.21,2.38,12.3]],moss,'rubber');
  panel([[18,-43.71],[19,-35.37],[end-12,-14.17],[end-3,-12.75],[end-6,-18.54],[26.51,-41.17]],21.45,fern,0,false,'polymer');
  panel([[20.4,-37.44],[19.2,-18.28],[26.82,-15.39],[30.82,-31.78]],22.21,moss);
  panel([[25,-15.56],[26.12,.52],[end-10,.63],[end-7,-3.41],[end-13,-11.81]],30.16,moss);
  panel([[29,-12.78],[29,-1.64],[end-12,-1.38],[end-13,-9.71]],30.48,0x59614f,0,false,'check');
  box(28.9,.61,end-40,1.22,30.52,reed);
  // A rocker protrudes below the sleeve in the open section of the butt.
  panel([[end-24,-18.33],[end-12,-16.65],[end-7,-21.3],[end-12,-24.74],[end-23,-22.13]],22.32,rubber);
  pin(end-12,-17.29,12.28,2.71,nickel);
  stud(16.36,-31.63,14.17,6.62,moss);stud(16.36,-31.63,15.18,5.21,gunmetal);
  stud(16.36,-31.63,15.73,3.87,black);stud(16.36,-31.63,16.5,2.49,ink);
  pin(18.14,-6.73,15.19,3.3,nickel);
  if(studio){
    for(let j=0;j<5;j++)box(20.8+(end-34)*j*.2,7.43,1.74,3.04,29.93,0x565c50);
    for(let j=0;j<4;j++)box(end-21.36+j*2.14,-22.28,1.27,3.14,22.68,gunmetal);
    for(let j=0;j<5;j++)box(x+2+j*4.44,-10.84,2.45,1.85,10.24,black);
  }
}

// Trail. A short rail shoe and a tapered, open stop. The tapered inner
// faces remain visible even in the eight-sided loot mesh.
export function trailHandstop(t){
  const {panel,box,stud,studio}=t;
  const {loft}=workshop(t);
  const basalt=0x414b4f, dark=0x2b3234, alloy=0x737f80;
  loft([[0,-.38,-5.67,9.05],[2.42,1,-7.56,11.27],[37.24,1,-7.47,11.26],
    [41,-.67,-5.14,9.01]],basalt,'satin',.29);
  // Rail groove, through-clamp and hex screws seated at both ends.
  box(.91,-3.88,39.17,1.56,23.1,black);
  box(2.53,-6.72,35.77,1.38,23.01,gunmetal);
  for(const x of [6.73,33.87]){
    stud(x,-3.57,11.84,3.53,0x22292a);stud(x,-3.57,12.27,2.87,alloy);
    stud(x,-3.57,13.4,1.74,ink);
    if(studio)box(x-.37,-5.73,.74,4.22,26.31,black);
  }
  panel([[1.44,-6.11],[9.25,-6.33],[10.87,-23.32],[6.18,-27.52],[2.58,-26.72]],17.27,dark,0,false,'polymer');
  panel([[1.22,-7.48],[4.36,-7.62],[6.76,-27.28],[2.33,-27.06]],18.21,black,0,false,'rubber');
  panel([[2.52,-25.14],[10.86,-25.17],[10.41,-28],[3.13,-28]],18.92,basalt);
  panel([[5.83,-24.39],[30.96,-6.58],[40,-6.12],[10.71,-27.88]],17.44,basalt,0,false,'polymer');
  panel([[9.67,-25.42],[36.18,-6.71],[39.7,-6.43],[11.06,-27.46]],18.25,gunmetal);
  panel([[5,-6.39],[33.45,-6.59],[29.73,-9.31],[9.32,-9.39]],17.41,dark);
  for(let j=0;j<5;j++){
    const x=1.17+.27*j,y=-10.23-3.21*j;
    box(x,y,2.47,1.42,18.84,0x484e4e);
  }
  if(studio){
    box(12.59,-2.07,15.87,1.16,23.03,alloy);
    for(let j=0;j<6;j++){
      const x=12.38+j*3.25,y=-25.77+j*2.28;
      panel([[x,y],[x+1.14,y+.83],[x+.33,y+2.09],[x-.72,y+1.3]],18.46,black);
    }
  }
}

// Wire stock. Rolled lower brace turns upward into a short hinge rather
// than projecting below the trigger. Shoulder is wrapped in grooved rubber.
export function wireStock(t,x){
  const {panel,box,tube,stud,studio}=t;
  const {loft}=workshop(t);
  const oxide=0x343c3c, steel=0x636d71, matte=0x292e2b;
  loft([[-.55,-1.25,-41.84,9.33],[2.32,3.88,-45,11.57],[8.31,4,-43.76,11.79],[12,1.73,-40.67,10.86]],matte,'rubber');
  for(let i=0;i<6;i++)box(-1,-39.18+i*6.8,2.74,2.79,24.5,oxide);
  panel([[8.1,-40.66],[8.5,1.13],[13.41,.82],[15.37,-4.72],[15.8,-35.54],[12,-40.16]],15.91,oxide);
  tube(11,-5.91,x-13.7,3.94,steel);
  tube(14,-5.91,6.77,4.9,oxide);
  tube(21,-5.91,Math.max(26,.57*x-11),5.26,matte,0,'rubber');
  for(const u of [20,x*.57+8.21])tube(u,-5.91,2.1,5.41,gunmetal);
  // Elliptical stations form a bent rod with a rounded return at the heel.
  loft([[10,-33.14,-39.42,3.21],[16,-34.54,-40.83,3.17],[21,-34.22,-40.51,3.14],
    [x-18,-9.32,-15.74,3.14],[x-11,-7.83,-14.24,3.29]],steel,'satin',1);
  stud(12.44,-6,8.61,5.55,0x202525);
  stud(12.44,-6,9.23,3.81,gunmetal);
  stud(12.44,-6,9.49,2.39,black);
  stud(13.34,-34.81,8.32,3.84,black);
  stud(13.34,-34.81,8.71,2.23,steel);
  tube(x-21.7,-5.91,9.08,5.88,blue);
  tube(x-13,-5.91,21,7.64,oxide);
  tube(x-1.18,-5.91,2.83,8.36,gunmetal);
  panel([[x-17.47,-11.84],[x-17.81,-2.45],[x-13.41,2.62],[x-2.78,1.68],[x-3.08,-11.95],[x-11.99,-16.14]],16.27,oxide);
  stud(x-10.74,-5.89,9.47,6.41,steel);
  stud(x-10.74,-5.89,9.92,4.54,black);
  stud(x-10.74,-5.89,10.23,2.77,gunmetal);
  if(studio){
    for(let i=0;i<6;i++)tube(24+i*x*.052,-5.91,.67,5.38,oxide);
    box(x-11.16,-8.21,.87,4.65,20.55,ink);
    box(12.21,-7.91,.54,3.73,19.24,ink);
  }
}

// Bell Twelve. Hotel walnut furniture with a flush brass bell inlay.
// The forearm stays clear of the shell loading port and the pump rail.
function bell(t){
  const {panel,box,tube,stud,studio,attach,floor}=t;
  const {loft,pin,stamp,trigger}=workshop(t);
  const bronze=0xa27c48, patina=0x765535, brass=0xd2aa64, walnut=0x733628;
  const russet=0x8a4b31, bark=0x502820, steel=0x353d42;
  if(!attach('stock')){
    loft([[0,-5,-42,8.8],[2.21,-.21,-46.84,11.85],[8,1.42,-47,12.62]],black,'rubber');
    loft([[7.72,1.42,-47,12.64],[10.11,1.86,-46.77,12.86]],bronze);
    loft([[10,1.75,-46.77,12.88],[21,3.21,-44.72,13.68],[76,3.62,-29.31,14.06],
      [102,2.1,-23.61,11.14],[115,-1.39,-24.11,10.48],[132,-9.14,-30.83,9.87],
      [149,-6.83,-39.12,10.79],[159,-3.14,-37.36,11.63],[170,1.75,-21.72,11.96]],walnut,'wood',.67);
    loft([[22,-1.91,-17.35,11.08],[35,5.56,-17.29,13.36],[74,6.79,-13.39,13.94],
      [91,4.43,-10.71,12.74],[105,1.8,-7.71,8.42]],russet,'wood',.67);
    panel([[130,-15.52],[144.53,-11.63],[157.7,-9.71],[157.22,-27.19],[147.98,-31.46],[135,-23.56]],22.22,bark,0,false,'check');
    panel([[144.2,-35.59],[159.43,-34.1],[158,-39.47],[150.4,-41.09]],21.48,black);
    // A cast bell, its lip and its clapper on the two stock flats.
    stud(42,-16.17,14.21,12.68,bark);stud(42,-16.17,14.52,11.38,patina);
    stud(42,-16.17,14.7,10.68,0x412d21);
    stud(42,-8.23,14.93,1.74,bronze);
    panel([[35.48,-19.7],[37.41,-12.29],[39.38,-10.28],[42,-9.57],[44.61,-10.18],
      [46.57,-12.29],[48.52,-19.69]],30.03,brass);
    panel([[33.84,-21.66],[35.56,-19.35],[48.44,-19.35],[50.12,-21.66]],30.32,bronze);
    stud(42,-22.12,15.21,1.89,brass);
    box(36.42,-18.74,11.16,1.42,30.2,patina);
    if(studio){
      box(39.39,-16.32,1.36,4.84,30.64,0xedd196);
      for(let j=0;j<7;j++)box(.13,-41.27+j*6.09,2.47,2.08,18.27,blue);
    }
  }
  // The wrist is integral to the gun when a replacement butt is fitted.
  if(attach('stock')){
    panel([[134,-11.9],[167.11,-12.61],[167,-28.63],[155.26,-43.54],[134.74,-42.11],[128,-32.31]],23.1,walnut,0,true);
    panel([[137.23,-18.11],[156.33,-21.61],[151,-38.11],[135.61,-36.81]],23.87,bark,0,false,'check');
    pin(146.42,-29.66,12.1,2.3,bronze);
  }
  // Rounded brass receiver with a blued underside and milled borders.
  loft([[156,1.45,-21.78,10.63],[164,6.46,-24.41,12.04],[183,10.79,-23.37,13.27],
    [264,10.79,-22.86,13.24],[280,7.56,-19.83,12.32],[287,6.61,-17.29,11.51]],bronze,'satin',.54);
  panel([[164,-16.28],[268.17,-15.34],[261,-22.97],[212,-24.98],[167.81,-24.89]],25.63,steel);
  box(179.91,6.19,82.26,1.35,26.65,brass);
  box(172.5,-15.28,91.42,1.18,26.78,patina);
  panel([[205.4,-9.83],[208.62,4.18],[259.08,4.27],[265.87,.12],[260.16,-9.93]],1.63,ink,12.96);
  let actionStart=t.faces.length;
  panel([[222.71,-8.72],[224.69,3.1],[258,3.1],[262.31,-.11],[258.42,-8.77]],1.53,gunmetal,13.42);
  box(229.17,.26,28.21,1.55,1.08,nickel,14.21);
  box(210.38,-7.35,10.64,4.82,1.17,steel,13.52);
  const reach=studio?17:floor?16:16.55;
  box(237.74,-6.35,12.25,4.35,reach-13.26,steel,(reach+13.26)/2);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
  box(217.11,-13.61,37.78,8.91,1.61,patina,-12.91);
  box(219,-12.07,34.57,6.23,1.61,bronze,-13.32);
  box(193.22,-19.19,14.52,3.56,reach-11.77,blue,-(reach+11.77)/2);
  stamp('bell',177.56,-6.81,13.28,4.87,patina);
  pin(173,-11.07,13.36,2.45,brass);pin(200.67,-10.81,13.62,1.78,steel);
  pin(269.49,-10.68,13.7,2.38,brass);
  // Open guard and the checkered wrist behind it.
  panel([[161,-22.71],[173.1,-22.71],[172.06,-36.36],[169.7,-39.4],[165.17,-35.88]],9.23,steel);
  panel([[167,-37.5],[173.4,-35.58],[200,-36.44],[204.24,-39.38],[175,-40.22]],9.21,steel);
  panel([[198,-38.18],[203.18,-32.18],[207.14,-23.6],[211.06,-23.42],[207.77,-34.81],[203.89,-39.38]],9.23,steel);
  trigger(184,-23.94);
  box(212,-25.84,46.68,2.98,17.19,black);
  box(215.67,-26.11,40.77,1.64,12.78,gunmetal);
  if(!attach('optic')){
    box(175,9.31,19.22,2.28,14.67,steel);
    for(const s of [-1,1])box(178.38,11.47,7.68,5.53,3.63,black,s*4.92);
  }
  tube(278,0,249.41,7.73,steel);
  tube(279,-15.46,208.44,6.17,blue);
  tube(279,-15.46,17.73,7.16,gunmetal);
  tube(475,-15.46,12.4,7.28,steel);
  tube(487,-15.46,5.26,6.12,gunmetal);
  box(467.23,-16.14,6.77,15,10.59,steel);
  tube(466.62,0,8.53,8.44,black);tube(466.62,-15.46,8.53,7.28,black);
  box(283,10.1,235,2.14,5,steel);
  for(let j=0;j<13;j++)box(283+j*18.91,6.23,7.21,4.11,4.95,blue);
  tube(512.81,14.32,4.83,2.32,brass);
  tube(507,0,2.47,7.85,bronze);
  tube(519,0,8.24,8.19,black);
  if(!attach('muzzle')){
    tube(526.52,0,2.37,8.29,gunmetal);
    tube(528.66,0,studio?2.61:1.34,6.46,ink);
  }
  // Scalloped walnut slide surrounding the lower tube.
  actionStart=t.faces.length;
  loft([[285,-7.72,-22.73,10.7],[293,-5.23,-28.41,13.27],
    [309,-4.49,-32.28,14.74],[365,-4.38,-32.73,14.63],
    [387,-6.24,-27.11,12.9],[395,-9.44,-22.32,9.66]],russet,'wood',.74);
  for(let i=0;i<11;i++){
    const x=310.38+i*5.33;
    loft([[x,-5.11,-32.16,14.67],[x+1.25,-4.96,-33.33,15.1],[x+2.71,-5.44,-32.36,14.71]],walnut,'wood',.74);
  }
  tube(287,-16,4.51,9.72,gunmetal);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
  if(studio){
    for(let j=0;j<5;j++)tube(476+j*2.12,-15.46,1.17,7.43,gunmetal);
    for(let j=0;j<5;j++)box(224.23+j*5.87,-11.13,1.41,4.17,.73,brass,-14.12);
  }
}

// Signal Seven. A high comb and a heavy blued receiver with the red
// mountain-watch stripe. The rounded magazine remains on the reload joint.
function signal(t){
  const {box,panel,tube,stud,studio,attach}=t;
  const {loft,pin,stamp,trigger}=workshop(t);
  const merlot=0x6c3024, oil=0x83442f, cut=0x51281e, red=0xb22d22;
  const iron=0x343f48, dark=0x292e30, satin=0x626d72;
  if(!attach('stock')){
    loft([[0,1.12,-42.48,9.8],[2.61,4.7,-47,11.28],[8.46,5.6,-46.89,12.64]],dark,'rubber');
    loft([[8,5.36,-46.76,12.58],[10.43,5.67,-46.69,12.86]],nickel);
    loft([[10.19,5.67,-46.69,12.78],[16.71,6.88,-45.74,13.56],
      [59,5.47,-34.81,14.68],[94,4.12,-22.91,12.86],
      [112,-.62,-21.57,11.11],[124,-8.38,-27.62,10.33],
      [139,-9.14,-38.74,10.42],[151,-5.79,-41.33,11.45],
      [161,1.9,-29.88,12.52],[170,2.26,-22.29,12.49]],oil,'wood',.72);
    loft([[16,1.47,-17.3,11.31],[30.14,10.71,-21.83,14.16],
      [69,12.45,-18.49,15.46],[93,11.43,-12.72,14.84],
      [105,4.04,-9.22,12.26],[111,.33,-8.17,10.89]],merlot,'wood',.64);
    panel([[123.66,-15],[146.33,-12.7],[157.82,-9.26],[153.6,-30.8],[142.46,-35.77],[130.51,-24.67]],22.87,cut,0,false,'check');
    panel([[137.54,-36.12],[151.6,-39.22],[156.2,-36.58],[154.07,-42.78],[143.46,-42.83]],22.97,dark);
    pin(23,-30.82,13.48,2.38,satin);
    pin(91.27,-15.59,13.26,1.75,nickel);
    box(49,-39.2,7.52,5.21,6.29,iron);
    for(const x of [49.41,54.84])box(x,-43.61,1.57,5.92,2.43,iron);
    box(49,-44.87,7.55,1.74,2.54,satin);
    if(studio)for(let j=0;j<8;j++)box(.41,-41.16+6.02*j,2.41,2.52,20.23,iron);
  }
  if(attach('stock')){
    panel([[141,-15.96],[169.76,-12.31],[170.47,-29.75],[158.32,-43.13],[139.1,-42.87],[131.26,-33.32]],23.31,oil,0,true);
    panel([[142.07,-20.63],[163.1,-23.71],[155.54,-38.73],[139.7,-37.73]],24.16,cut,0,false,'check');
    pin(148.88,-30.37,12.36,2.11,gunmetal);
  }
  loft([[156.4,3.65,-24.48,11.39],[164,9.61,-25.37,13.26],[177,13.77,-22.43,14.2],
    [275.42,13.77,-20.53,14.33],[286.32,11.83,-19.77,13.44],[292.31,7.15,-16.8,11.37]],iron,'satin',.43);
  panel([[161.33,-13.6],[282.09,-11.62],[283,-22.84],[260,-25.33],[178,-26.81],[164,-23.37]],27.41,dark);
  // Red receiver stripe wraps over the machined ring.
  loft([[264.46,14.06,-21.21,14.48],[266.03,14.21,-21.21,14.6],
    [272.67,14.21,-21.21,14.61],[274.09,14.05,-21.16,14.47]],red,'satin',.41);
  panel([[208,-6.14],[211.42,7.22],[255.63,7.15],[261.32,1.41],[257.72,-7.12]],1.76,ink,13.95);
  let actionStart=t.faces.length;
  panel([[215.93,-4.78],[217.5,5.41],[253.91,5.44],[257.26,.7],[254.44,-5.22]],2.21,satin,14.24);
  box(220,2.61,33.1,1.51,1.29,nickel,14.92);
  box(203.11,-3.63,9.83,9.87,1.81,black,-13.76);
  box(216.62,-3.2,36.82,3.57,1.43,gunmetal,-14.11);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
  stamp('signal',177.24,-4.85,14.32,4.43,dark);
  // Turned bolt at one side and a short round receiver boss opposite.
  actionStart=t.faces.length;
  box(210.45,-5.67,7.26,9.63,8.21,gunmetal,16.52);
  for(const side of [-1,1]){
    const z=side*19.52;
    tube(205.83,side>0?-3.17:1.68,3.86,3.73,blue,z);
    tube(209.66,side>0?-3.17:1.68,7.86,4.48,dark,z);
    tube(217.46,side>0?-3.17:1.68,1.72,3.26,satin,z);
  }
  box(209.33,-1.47,8.26,6.33,8.06,iron,-16.49);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
  // Short magazine surround, integrated wrist and rounded guard.
  panel([[221,-18.41],[278.92,-15.58],[283.01,-26.87],[277.15,-30.09],[234.88,-30.51]],27.9,merlot,0,true);
  box(230.72,-30.92,50.55,3.16,27.78,iron);
  pin(170.35,-12.29,14.48,2.21,nickel);
  pin(225,-13.71,14.3,2.57,satin);pin(279.63,-14.11,13.89,2.64,satin);
  panel([[174,-23.22],[179.82,-24.42],[184.31,-37.66],[180,-39.02]],9.18,iron);
  panel([[179.12,-37.75],[183.53,-35.66],[212.14,-37.12],[215.41,-40.61],[186.88,-40.67]],9.19,iron);
  panel([[209,-38.21],[215.61,-33.34],[219,-22.14],[224.23,-22.67],[221.3,-35.1],[215.36,-40.54]],9.21,iron);
  trigger(198.23,-24.46);
  if(!attach('optic')){
    for(const x of [179,247]){
      box(x,11.61,15.49,4.22,15.73,black);
      box(x+1.15,15.6,12.92,2.42,17.46,gunmetal);
    }
    for(const side of [-1,1])box(181,16.95,6.9,3.05,3.73,black,5.44*side);
  }
  tube(283,0,262.31,6.17,iron);
  tube(284,0,76.42,8.34,blue);
  tube(353,0,44.79,7.19,iron);
  tube(399,0,8.05,6.73,satin);
  // Varnished beavertail stock with an oil-darkened thumb groove.
  loft([[279,-3.41,-24.41,11.58],[289,-2.91,-26.67,14.43],[312,-3.62,-25.31,15.63],
    [375,-4.06,-23.6,15.16],[409,-4.71,-21.79,13.45],[426,-6.1,-17.83,11.32],
    [432,-7.29,-13.62,8.91]],oil,'wood',.75);
  panel([[299.21,-15.63],[311.21,-8.24],[375,-9.24],[389,-14.36],[374,-19.27],[315,-20.18]],31.47,cut,0,false,'check');
  panel([[310,-11.34],[319.42,-9.99],[374.16,-11.19],[382.21,-13.73],[321.52,-14.25]],31.78,merlot,0,true);
  pin(296.51,-14.64,15.11,2.77,gunmetal);pin(402.32,-13.31,13.88,2.31,nickel);
  box(391,-25.83,9.17,6.93,8.43,dark);
  tube(423,0,7.94,7.11,gunmetal);
  tube(495,0,8,7.53,blue);
  panel([[494,5.41],[497.81,15.87],[503,15.87],[505.83,5.22]],8.9,iron);
  box(497.31,15.61,5.5,3.19,3.71,amber);
  tube(519,0,5.51,7.26,satin);tube(523,0,22.53,7.71,black);
  if(!attach('muzzle')){
    for(let j=0;j<3;j++)tube(529+j*4.48,0,1.27,7.98,iron);
    tube(545,0,1.8,7.63,gunmetal);
    tube(546.72,0,studio?2.55:1.28,4.45,ink);
  }
  if(studio&&!attach('optic'))for(const x of [182,188,250,256])box(x,17.87,1.66,.58,12.53,blue);
}
