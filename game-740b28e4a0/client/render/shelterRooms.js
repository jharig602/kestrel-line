// The cutaway uses low internal walls facing the player. Sills and steel
// thresholds end at real openings so the path between rooms remains legible.
const pair=[-1,1],iron='#303a41',bark='#4c372c',pale='#c5d8ea',pine='#a87950';
export function rooms({box,bar,lit,shine,round,tube,light},levels,rng){
 const wall=(x,z,w,d,h,c=bark)=>{
   box(x,0,z,w,h,d,c);
   box(x,.064,z,w+.035,.087,d+.036,'#382820');
   box(x,h,z,w+.047,.052,d+.047,pine);
   box(x,h+.052,z,w+.068,.026,d+.067,'#d4b486');
   for(const s of pair){
     const u=w>d?x+s*(w/2-.071):x,v=d>w?z+s*(d/2-.071):z;
     box(u,0,v,.181,h+.117,.181,iron);
     box(u,h+.117,v,.19,.045,.19,'#885f37');
   }
 };
 const side=(x,a,b,h=1.49,c)=>wall(x,(a+b)/2,.131,b-a,h,c);
 const cross=(a,b,z,h=.73,c)=>wall((a+b)/2,z,b-a,.132,h,c);
 function strip(a,b,z){
  box((a+b)/2,.004,z,b-a,.022,.165,'#403e35');
  for(const s of pair)box((a+b)/2,.027,z+.057*s,b-a,.007,.017,'#ce9b56');
 }
 // West wing. Training is indoors, with a direct exit to the cedar bath.
 for(const [a,b] of [[-4.48,-1.96],[-.65,2.58],[4.31,5.26],[6.67,7.68]])side(-5.86,a,b);
 cross(-11.92,-7.59,-.19);strip(-7.59,-5.86,-.19);
 side(-8.68,-.19,2.38,1.41,'#53665e');
 cross(-11.9,-10.92,4.23);cross(-9.62,-7.62,4.23);cross(-6.33,-5.86,4.23);
 strip(-10.92,-9.62,4.23);strip(-7.62,-6.33,4.23);
 // Cutaway privacy curtain and diagnostic rail.
 for(const z of [.04,2.25])tube(-8.69,.02,z,.026,2.02,iron);
 bar([-8.69,2.04,.04],[-8.69,2.04,2.25],.047,'#b3b8b0');
 for(let j=0;j<8;j++)box(-8.69+(j%2?.034:-.034),.31,.141+j*.101,.081,1.67,.127,j%2?'#819c88':'#5e7567',j%2?.27:-.27);
 box(-10.45,.009,1.93,2.72,.016,3.77,'#4e6663');
 for(const s of pair)box(-10.45+s*1.28,.027,1.93,.046,.008,3.66,'#b3ccb4');
 box(-11.76,.62,.61,.14,.615,.616,'#ebe6cd');
 for(const s of pair)box(-11.687,s<0?.873:.726,.61,.02,s<0?.12:.415,s<0?.413:.12,'#b43224');
 box(-9.11,.004,-2.34,4.42,.025,3.97,'#282f34');
 for(const s of pair)box(-9.11+s*2.11,.031,-2.34,.035,.012,3.84,'#dca555');
 // Rubber mat, wall bars and storage rail. The actual equipment builds by tier.
 for(let j=0;j<8;j++)box(-10.73,.23+j*.221,-4.289,1.43,.051,.081,pine);
 for(const s of pair)box(-10.73+s*.685,.021,-4.31,.077,2.014,.101,iron);
 // Kitchen, map office and common area. The short walls stop either side of doors.
 side(-.2,-4.49,-.08,1.48);
 cross(-5.87,-3.68,.098);cross(-2.23,-.2,.098);strip(-3.68,-2.23,.098);
 cross(-.2,1.24,.098);cross(2.84,5.86,.098);strip(1.24,2.84,.098);
 for(const x of [-4.46,4.32]) {
  box(x,.003,-1.30,2.25,.021,1.22,'#323436');
  for(let i=0;i<13;i++)box(x-.977+i*.164,.026,-1.30,.064,.006,1.087,'#424548');
 }
 // East workshop and stores. Leave a central aisle linking the benches.
 for(const [a,b] of [[-4.5,.775],[2.26,4.76],[6.19,7.62]])side(5.86,a,b);
 cross(5.86,8.23,2.56,.85);cross(9.75,11.89,2.56,.85);strip(8.23,9.75,2.56);
 for(const z of [-3.63,-.31]){
  box(8.96,.002,z,5.71,.028,1.51,'#343636');
  for(const s of pair)box(8.96,.031,z+s*.682,5.62,.007,.038,'#c1894b');
  for(let i=0;i<28;i++)box(6.31+i*.195,.03,z,.094,.006,1.185,'#434444');
 }
 // Built-in bench under the front window. Coats are in the dressing room.
 for(const x of [-2.68,2.78]){
  box(x,.01,6.99,2.31,.33,.71,bark);
  for(const s of pair)box(x+s*.548,.34,6.99,1.068,.138,.72,'#5c6b55');
  box(x,.144,7.342,2.13,.592,.111,'#414b3b');
  for(const s of pair)box(x+s*1.12,.236,6.99,.102,.33,.732,pine);
 }
 // Warm passage light, a separate cooler task lamp for the medical cot.
 for(const [x,z,c] of [[-10.22,1.44,0xb8e7ed],[-7.36,1.66,0xffc177],[-8.48,5.82,0xffb670],[8.92,5.27,0xffde9d]]){
  light(x,2.48,z,c,6.31,4.48);
 }
 // Rear bathing deck and privacy fence. The range runs away from this side.
 for(let j=0;j<32;j++)box(-8.89,-.46,-13.99+j*.294,6.158,.35,.289,j%2?'#79553e':'#865d3d');
 for(const x of [-11.91,-5.84])for(let j=0;j<15;j++){
  if(x>-6&&j>(levels.grounds?8:9))break;
  box(x,-.12,-13.91+j*.63,.107,1.49,.609,j%2?'#6d4d35':'#674631');
 }
 for(let j=0;j<13;j++)box(-11.81+j*.324,-.12,-14.133,.317,1.49,.134,j%2?'#6d4d35':'#674631');
 // End the privacy screen before the passage to the firing line.
 box(-9.865,1.37,-14.15,4.43,.083,.211,pale);
 tube(-7.74,-.115,-14.13,.084,1.58,bark);
 box(-6.86,-.39,-14.31,1.54,.14,.45,pine);
 box(-6.86,-.25,-14.10,1.54,.14,.32,bark);
 for(const x of [-11.77,-5.99]){
  const d=x>-6?(levels.grounds?5.65:6.36):9.31;
  box(x,1.37,-14.18+d/2,.396,.071,d,pale);
  for(const z of [-13.87,-10.86,-7.95]){
   tube(x,-.115,z,.084,1.879,bark);
   lit(x,1.763,z,.174,.175,.171);box(x,1.94,z,.265,.057,.249,iron);
   shine(x,1.84,z,.74);
  }
 }
 for(let j=0;j<3;j++)box(-9.61,.03,-13.3+j*.21,3.468,.389,.201,pine);
 for(const x of [-11.14,-8.067])box(x,-.11,-13.09,.28,.157,.641,iron);
 for(const x of [-10.86,-10.15,-9.44]){
  box(x,.42,-13.13,.59,.15,.39,'#d6c3a2');
  box(x,.547,-13.13,.52,.092,.372,'#768e84');
 }
 box(-6.91,-.123,-4.955,1.552,.121,.71,pine);
 // Cedar privacy screen and robe hooks on the back path.
 for(const x of [-11.33,-10.84,-10.35,-9.86]){
  box(x,-.108,-7.29,.443,.067,1.21,'#80563e');
  for(const s of pair)box(x,-.038,-7.29+s*.505,.425,.008,.048,pine);
 }
 for(const z of [-9.78,-9.33,-8.88]){
  box(-11.78,.961,z,.21,.065,.066,'#b59d70');
  box(-11.68,.153,z,.116,.839,.349,z===-9.33?'#6e9892':'#dec798');
  box(-11.61,.266,z,.026,.062,.343,'#56423a');
 }
 // Roof outlet and elbow joining the extraction duct to the plant wall.
 if(levels.miner>=3){
  box(5.86,1.321,-1.58,.295,1.215,.538,iron);
  for(const y of [1.58,2.49])box(5.86,y,-1.58,.339,.067,.561,'#95a1a5');
 }
 // Short hall lamp and an open jamb with a latch on the deck exit.
 for(const x of [-7.553,-6.189]){
  box(x,.01,-4.58,.138,1.988,.296,pine);
  box(x,.03,-4.435,.104,.103,.046,iron);
 }
 box(-6.87,1.959,-4.58,1.506,.105,.294,bark);
 box(-6.87,0,-4.561,1.243,.021,.246,iron);
 box(-6.91,.009,-3.924,1.28,.018,.81,'#5b4735');
 for(let j=0;j<6;j++)box(-6.91,.026,-4.25+j*.128,1.15,.012,.034,'#9c714c');
 // Bridge from the rear exit to the covered scoring station. No traffic crosses a lane.
 const z=levels.grounds?-6.88:-7.47,depth=levels.grounds?2.07:1.46;
 for(let j=0;j<9;j++)box(-5.66+j*.201,-.46,z,.191,.26,depth,pine);
 for(let j=0;j<3;j++)box(-4.03+j*.184,-.46,z,.182,.206-.057*j,depth,cedarTone(j));
 function cedarTone(j){return j%2?'#754733':'#936447';}
}
