import { tarn, lockkeeper, flint } from './patrolShells.js';
// Bind-space millimetres. +X faces forward, Y is height and Z is lateral.
// All of the fittings share the original skinned mesh and light response.
import { harness } from './quiverEquipment.js';

const cloth=.92, grip=.86, resin=.68, metal=.35;
const black='#242827',brass='#a88b58',steel='#939485';
const sides=[-1,1],tau=2*Math.PI;
const span=(n,f)=>Array.from({length:n+1},(_,j)=>f(j/n));

// Recess the hem on both sides of the seam. The same folds then drive
// the normals of the binding and the panel edge, including on the ground.
function sewn(oval,sections,x,z,wrinkle=3,n=20){
  return sections.map(([y,d,w,shift=0],i)=>oval(y,x+shift,d,w,.63,z,n)
    .map(([u,v,a])=>{
      const wave=Math.sin(a*.062+i*.83)+.5*Math.sin(a*.084+u*.13-i*.73);
      return [u+wrinkle*wave,v+wrinkle*Math.sin(.047*a+.038*u+i*.39),
        a+wrinkle*.65*Math.cos(.053*u+.052*v-.034*a)];
    }));
}
function freight(tools,loaded,floor){
  const {loft,oval,cord,clip,box,stud}=tools;
  const saddle='#71513b',edge='#44372f',canvas='#806749',duck='#987952',
    pocket='#59616a',khaki='#b19769',frame='#79796d';
  // A bowed tubular frame goes around the lumbar pad, rises above the
  // suspension points and doubles back underneath to form a load shelf.
  const framePath=[[-400,800],[-390,786],[-187,787],[-150,805],[-134,858],
    [-124,954],[-145,1102],[-140,1256],[-150,1364],[-160,1393]];
  for(const s of sides){
    cord(framePath.map(([x,y])=>[x,y,172*s]),11,frame,metal);
    for(const [x,y] of [[-135,864],[-143,1158],[-146,1337]]){
      cord([[x,y-23,172*s],[x,y+23,172*s]],14,edge,grip);
      stud(x,y,186*s,11,11,6,steel);
    }
    cord([[-136,852,171*s],[-321,787,172*s]],7,steel,metal);
  }
  for(const [x,y] of [[-400,800],[-150,823],[-143,1150],[-160,1393]])
    cord([[x,y,-172],[x,y,172]],10,frame,metal);
  const sack=sewn(oval,[[798,56,95],[805,103,158],[831,128,175],[894,133,177],
    [965,125,171],[1024,132,174],[1073,129,166],[1101,120,163],[1154,128,178],
    [1199,126,173],[1246,119,166],[1271,107,157],[1299,96,151],[1325,74,145],
    [1331,16,91]],-279,0,4.4,24);
  loft(sack.slice(0,4),edge,grip);
  loft(sack.slice(3),canvas);
  cord(sack[2],4,saddle);
  cord(sack[7],6,saddle,cloth);
  // Two full bellows side pockets, with a stowed orange-capped tube
  // above one and the rolled end of a webbing tail on the other.
  for(const s of sides){
    const pouch=sewn(oval,[[841,41,10],[853,80,26],[875,92,39],[938,94,41],
      [990,92,37],[1033,94,41],[1065,86,35],[1090,59,14]],-283,s*178);
    loft(pouch,duck);
    cord(pouch[1],4,edge);
    const flap=sewn(oval,[[1024,95,45],[1042,100,47],[1085,88,40],[1105,65,21]],-282,s*179);
    loft(flap,saddle);
    cord(flap[0],3,khaki,cloth);
    cord([[-283,1067,s*222],[-282,990,s*220],[-281,895,s*219]],9,edge,cloth);
    box(-283,1008,224*s,25,23,8,brass,metal);
    box(-283,1009,229*s,17,11,3,edge);
    if(s===1){
      const tube=[[1064,28],[1091,38],[1230,38],[1246,28],[1250,20],[1262,20],[1264,2]]
        .map(([y,r])=>oval(y,-263,r,r,1,183,14));
      loft(tube,'#555c46',resin);
      loft(tube.slice(-3).map(row=>row.map(([x,y,z])=>[-263+(x+263)*1.29,y+3,183+(z-183)*1.29])),'#be793d',resin);
      cord(tube[2],3,steel,metal);
    }else{
      cord([[-190,1214,-161],[-256,1214,-179],[-327,1214,-180],[-359,1214,-161]],7,edge,cloth,26);
      stud(-257,1213,-187,28,37,21,saddle,cloth);
    }
  }
  // A slate over-pocket projects beyond the webbing. Its storm flap
  // droops between the two straps where the load has settled.
  const outer=sewn(oval,[[858,5,55],[866,29,98],[895,46,107],[975,50,108],
    [1022,44,105],[1050,46,104],[1076,26,95],[1088,8,64]],-405,0);
  loft(outer,pocket);
  const lid=sewn(oval,[[1016,49,110],[1036,52,112],[1080,42,113],
    [1102,26,102],[1106,10,76]],-412,0);
  loft(lid,'#626d74');
  cord(lid[0],4,edge,grip);
  cord([[-460,1061,0],[-464,1025,0],[-458,985,0],[-455,957,0]],5,saddle,cloth,24);
  clip(-461,994,0,-1);
  const cover=sewn(oval,[[1181,131,184],[1196,135,185],[1241,138,183],
    [1306,124,175],[1333,91,159],[1336,28,77]],-275,0,4,24);
  loft(cover,duck);
  cord(cover[0],5,saddle);
  cord(cover[1],1.8,khaki,cloth);
  // A canvas bedroll sags off centre, with crushed sections under both
  // leather straps. The roll ends are stitched, not flat circular caps.
  const rollAt=(z,v)=>span(20,t=>{
    const a=-t*tau;
    return [-291+89*v*Math.cos(a),1389+78*v*Math.sin(a)+.033*z+.00019*z*z,z];
  });
  const roll=[[-239,.006],[-238,.7],[-234,.9],[-216,1.01],[-168,.99],[-146,.86],
    [-122,.86],[-100,1],[-56,1.045],[7,1.02],[62,.99],[106,1],[125,.86],
    [147,.86],[164,.98],[207,1.03],[229,.96],[236,.79],[237,.008]].map(a=>rollAt(...a));
  loft(roll,khaki);
  cord(roll.slice(2,-2).map(r=>r[9]),3,'#816644',cloth);
  for(const s of sides){
    cord(span(38,t=>{
      const a=t*5*Math.PI,r=.89-t*.86;
      return [-291+77*r*Math.cos(a),1399+8*s+67*r*Math.sin(a),s*238];
    }),4.4,'#72573b',cloth);
    const z=135*s;
    cord(rollAt(z,.905),5,edge,cloth,28);
    const strip=[[-368,1391],[-369,1356],[-385,1321],[-401,1297],[-406,1247],
      [-399,1194],[-389,1161],[-380,1084],[-384,1023],[-389,922],[-390,858],[-371,822],[-297,798]];
    cord(strip.map(([x,y])=>[x,y,z]),6,saddle,cloth,31);
    for(const [x,y] of [[-370,1388],[-403,1229],[-387,1053],[-391,884]]){
      box(x-5,y,z,11,33,38,brass,metal);
      box(x-12,y,z,5,21,26,edge,grip);
      box(x-14,y+3,z,4,6,30,steel,metal);
    }
    for(const h of [1262,1276,1290])stud(-411,h,z,5,6,6,edge,grip);
    cord([[-399,829,z],[-399,803,z],[-379,789,z],[-350,791,z]],5,saddle,cloth,25);
  }
  if(!floor){
    // The lumbar pad wraps the crossbar. Load lifters seat the upper
    // harness against the external frame, not the yielding canvas.
    loft([[923,13,98],[935,32,136],[979,38,146],[1060,25,139],[1076,6,110]]
      .map(([h,d,w])=>oval(h,-143,d,w,.48)),edge,grip);
    for(const s of sides){
      cord([[-153,1295,s*117],[-166,1344,s*122],[-161,1394,s*125],
        [-192,1381,s*126],[-222,1371,s*123]],6,saddle,cloth,41);
    }
    harness(tools,loaded,{y:1363,z:117,anchor:1030,width:64,pad:14,edge,band:saddle,accent:brass});
  }
}

function skylark({loft,cord,box,stud},loaded,floor){
  const olive='#888d65',edge='#3c4c3b',lip='#b6ac80',rail='#535e44';
  // A high-cut laminate shell. Flare out at the nape, then climb
  // around the ear cups to meet the higher protective brow.
  const skirt=(dr,h)=>span(40,t=>{
    const a=t*tau,c=Math.cos(a),s=Math.sin(a);
    return [-8+(132+dr)*c,1579+35*c+38*s**4+h,(112+dr)*s];
  });
  const rim=[skirt(-16,11),skirt(-11,3),skirt(0,0),skirt(4,3),skirt(3,10),skirt(1,13)];
  loft(rim,edge,grip);
  cord(rim[4],1.7,lip,resin);
  const dome=h=>span(40,t=>[-8+132*Math.cos(h)*Math.cos(t*tau),
    1644+74*Math.sin(h),112*Math.cos(h)*Math.sin(t*tau)]);
  loft([rim[5],...span(12,t=>dome(t*1.5703))],olive,.73);
  if(floor){
    // Fold the chin yoke into the liner when the shell is set down.
    loft([rim[0].map(([x,y,z])=>[x*.07,1607,z*.07]),skirt(-34,23),
      skirt(-29,12),rim[0]],black,grip);
    cord([[-92,1563,21],[-60,1554,48],[-12,1568,44],[38,1582,42],[78,1613,49]],5,edge,cloth,16);
  }
  // Rolled vent edges and recessed black grilles follow the curvature
  // of the crown. Six lateral vents and two long crown slots.
  const top=(x,z,h)=>[x,1644+74*Math.sqrt(1-((x+8)/132)**2-(z/112)**2)+h,z];
  function vent(x,z,l,w){
    const cut=(r,h)=>span(14,t=>{
      const pow=v=>Math.sign(v)*Math.abs(v)**.64;
      return top(x+l*r*pow(Math.cos(tau*t)),z-w*r*pow(Math.sin(tau*t)),h);
    });
    const opening=cut(.69,2.7);
    loft([cut(.005,1.4),opening],black,grip);
    loft([opening,cut(.76,5.4),cut(.9,6.3),cut(1.03,3),cut(1.08,-2)],rail,resin);
  }
  for(const s of sides){
    vent(-8,19*s,30,7);
    for(const x of [-49,-11,27])vent(x,(64-.003*x*x)*s,14,8);
    const support=[[-112,1591,68],[-100,1612,83],[-76,1634,98],
      [-44,1641,108],[-2,1643,112],[32,1643,107],[63,1636,95],[86,1628,80]]
      .map(([x,y,a])=>[x,y,s*a]);
    cord(support,11,edge,resin);
    cord(support.slice(1).map(([x,y,z])=>[x,y,z+8*s]),5,rail,resin);
    for(const i of [1,4,7]){
      const [x,y,z]=support[i];
      stud(x,y,z+11*s,13,13,8,steel);
      stud(x,y,z+15*s,6,6,3,black,metal);
    }
    for(const [x,z,y] of [[-70,113,1635],[-49,120,1640],[-27,124,1642],[21,123,1643],[42,118,1641],[61,109,1637]])
      box(x,y,z*s,11,7,5,black,grip,Math.atan2(x+8,145)*s);
    // Retention webbing follows the jaw without covering the ear cups.
    if(!floor){
      cord([[-101,1596,s*76],[-92,1574,s*76],[-74,1515,s*61],
        [-18,1477,s*74],[51,1455,s*64],[85,1447,s*30],[87,1448,0]],4,edge,cloth,12);
      cord([[79,1630,s*86],[68,1595,s*88],[55,1547,s*87],[46,1497,s*80],
        [48,1460,s*65]],4,rail,cloth,11);
      stud(47,1480,s*75,18,18,8,edge,grip);
    }
    // Tuck the rear goggle keepers under two snap fasteners.
    const keeper=[[-123,1572],[-131,1608],[-128,1641],[-119,1668],[-105,1684]]
      .map(([x,y])=>[x,y,s*48]);
    cord(keeper,5,edge,cloth,22);
    stud(-130,1594,48*s,10,14,14,steel);
  }
  // Continuous contrasting brow bevel and low rear retaining band.
  cord(skirt(2,7).slice(16,25),3,edge,resin);
  cord(span(18,t=>{
    const a=(t-.5)*1.33;
    return [-8+137*Math.cos(a),1626,117*Math.sin(a)];
  }),2.7,edge,resin);
}

function parcel(tools,loaded,floor){
  const {loft,oval,cord,box,stud}=tools;
  const blue='#546f87',slate='#314254',binding='#27343e',mustard='#db9d46',
    sail='#cdb890',canvas='#d5c69d',zip='#a59776';
  // The short, wide messenger body sits higher than an expedition pack.
  const body=sewn(oval,[[1008,18,84],[1011,46,137],[1028,72,164],
    [1048,80,175],[1081,82,177],[1097,77,175],[1150,86,181],
    [1198,81,179],[1220,75,175],[1246,82,177],[1280,70,165],
    [1291,52,149],[1296,19,123]],-215,0,3.2,24);
  loft(body.slice(0,4),slate,grip);
  loft(body.slice(3),blue);
  cord(body[2],4,binding,grip);
  const lid=sewn(oval,[[1024,6,68],[1033,21,112],[1051,33,148],[1069,38,158],
    [1091,38,158],[1112,36,159],[1150,43,163],[1193,38,158],[1214,35,158],
    [1241,38,157],[1261,33,144],[1272,19,121],[1282,4,83]],-295,0,2.4,24);
  loft(lid,blue);
  // Full-width U zipper. Woven binding returns under each side band.
  const zipper=[[-140,1053],[-162,1069],[-167,1095],[-169,1196],[-159,1249],
    [-134,1275],[-103,1283],[-61,1286],[-22,1287],[17,1284],[62,1288],
    [112,1282],[143,1268],[160,1244],[168,1198],[166,1089],[161,1068],[141,1053]]
    .map(([z,y])=>[-291,y,z]);
  cord(zipper,7,binding,grip);
  cord(zipper.map(([x,y,z])=>[x-5,y,z]),2.4,zip,metal);
  for(const s of sides){
    const z=37*s;
    box(-297,1286,z,19,13,18,black,metal);
    cord([[-305,1288,z],[-330,1276,z+13*s],[-339,1251,z+16*s],
      [-339,1247,z+6*s],[-330,1273,z],[-305,1286,z]],2.5,mustard,cloth);
    box(-340,1245,z+10*s,6,15,14,mustard);
  }
  // Padded, folded grab handle and a contrasting vertical reflector.
  cord([[-207,1282,-66],[-209,1307,-61],[-211,1325,-47],[-214,1330,4],
    [-212,1324,43],[-208,1308,62],[-207,1282,67]],10,binding,grip,22);
  cord([[-208,1328,-39],[-212,1332,5],[-210,1327,42]],7,slate,cloth,20);
  const stripe=[[-318,1049],[-328,1060],[-331,1091],[-332,1120],[-336,1151],
    [-328,1190],[-328,1212],[-327,1247],[-321,1259],[-308,1270]];
  cord(stripe.map(([x,y])=>[x-3,y,-99]),4,sail,cloth,44);
  cord(stripe.map(([x,y])=>[x-7,y,-99]),2,canvas,cloth,26);
  // Twin horizontal compression bands run into riveted side tabs.
  for(const s of sides){
    const y=1151+s*61;
    const path=[[-165,-166],[-207,-179],[-269,-175],[-302,-165],[-329,-138],
      [-344,-98],[-339,-63],[-334,-11],[-336,43],[-334,91],[-326,132],
      [-305,166],[-266,177],[-207,179],[-164,163]];
    // Orient a flat webbing strip vertically as it turns each corner.
    const row=(dy,k)=>path.map(([x,z])=>[x+(x+211)*k,y+dy,z*(1+k)]).reverse();
    loft([row(-14,-.009),row(-12,.034),row(11,.034),row(14,-.009)],
      binding,cloth,false);
    for(const dy of [-10,10])cord(row(dy,.037),1.7,slate,cloth);
    box(-345,y,71,18,33,46,black,grip);
    box(-355,y,71,5,23,27,'#707164',resin);
    box(-358,y,72,3,15,20,black,grip);
    box(-357,y,95,6,19,9,mustard);
    for(const t of sides)stud(-198,y,183*t,14,14,8,brass);
  }
  // Recessed document wallet under a crimped label frame. Narrow and
  // wide bars retain the identifying shipping mark of the original.
  box(-338,1151,59,10,75,136,binding,grip);
  box(-344,1151,59,4,61,124,sail);
  box(-347,1152,60,3,49,111,'#ddd3b8');
  for(const [z,w] of [[16,3],[23,5],[31,2],[36,2],[42,6],[51,3],[57,2],
    [63,5],[70,2],[75,2],[83,7],[91,3],[97,2]])box(-349,1157,z,1.6,24,w,black);
  box(-349,1136,36,2,3,40,slate);
  box(-349,1136,80,2,3,27,slate);
  if(!floor)harness(tools,loaded,{y:1286,z:112,anchor:1051,width:48,pad:11,
    edge:binding,band:blue,accent:mustard});
}

export const skyBuilders={'helm-tarn':tarn,'helm-lock':lockkeeper,'helm-flint':flint,
  'bag-freight':freight,'helm-skylark':skylark,'bag-parcel':parcel};
export const skyItem=id=>Object.hasOwn(skyBuilders,id);
