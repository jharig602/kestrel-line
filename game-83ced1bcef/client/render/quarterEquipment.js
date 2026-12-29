// Equipment in millimetres about the chest joint. Positive X is forward.
// Each component uses the existing skinned or pickup surface pass.
const cloth=.92,rubber=.86,composite=.68,metal=.35;
const black='#1b2226',web='#30383a',gunmetal='#535c60',steel='#ada99a',gold='#b38b54';
const sides=[-1,1],tau=Math.PI*2;
const span=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));

// Follow the ribcage with shallow crosswise curvature. The lower corners
// can lift along a cut edge. Thickness is part of the rolled perimeter.
const arc=(h,x,w,bend,lift=0)=>span(16,t=>{
  const v=t*2-1;
  return [x-bend*v*v,h+lift*v*v,v*w];
});

// An empty vest has no torso inside it. Fold its side walls inwards,
// retaining the front relief and transforming its normals with the fold.
function flatten(b,cut,ratio){
  for(let j=0;j<b.p.length;j+=3)if(b.p[j]<cut){
    b.p[j]=cut+(b.p[j]-cut)*ratio;
    const x=b.n[j]/ratio,y=b.n[j+1],z=b.n[j+2],r=Math.hypot(x,y,z);
    b.n[j]=x/r;b.n[j+1]=y/r;b.n[j+2]=z/r;
  }
}

function quartermaster({loft,oval,cord,stud,box,clip,b},armoured,floor) {
  const graphite='#3b4548',ceramic='#4e5b60',binding='#252e32',pouch='#4a504b';
  // Armoured under-vest and the rear yoke. The back panel broadens at
  // the shoulder blades. The front curves in under the collar.
  const shape=[[886,107,109],[899,151,159],[924,164,188],[969,166,189],
    [1068,160,192],[1121,161,198],[1211,164,201],[1268,164,189],
    [1321,148,169],[1348,138,134],[1362,113,109]];
  const shell=shape.map(([h,x,z])=>oval(h,0,x,z,.66,0,28));
  loft(shell,graphite);
  cord(shell[1],6,black,cloth);
  const yoke=[[1161,-157,126],[1189,-174,151],[1279,-177,144],
    [1335,-163,109],[1361,-133,96]];
  loft(yoke.map(([h,x,w])=>arc(h,x,w,-28).reverse()),binding,cloth,false);
  // Multi-curve strike face with bevelled shoulders, rolled binding and
  // a shallow centre ridge. The lower lames overlap above the waist.
  const strike=[[1074,151,134,25],[1082,175,151,29],[1122,190,155,33],
    [1247,193,151,29],[1303,182,122,19],[1335,166,85,9],[1347,131,71,6]];
  loft(strike.map(r=>arc(...r)),black,rubber,false);
  const inset=[[1093,166,123,20],[1102,195,135,24],[1137,201,143,30],
    [1241,203,141,29],[1294,191,115,16],[1325,170,85,10],[1332,159,71,6]];
  loft(inset.map(row=>arc(...row).map(([x,y,z])=>[x+6*Math.exp(-z*z/950),y,z])),
    ceramic,composite,false);
  for(const h of [927,990,1053]){
    const plate=[[h-34,152,137,26,4],[h-27,179,148,31,8],[h-7,182,150,31,7],
      [h+24,179,145,28,2],[h+33,160,140,27,1]];
    loft(plate.map(row=>arc(...row)),graphite,composite,false);
    cord(arc(h-22,181,145,30,7),4,black,rubber);
  }
  for(const s of sides){
    // Deltoid shells flare out past the upper arm, with separate lower
    // lames and recessed elastic joining each shell to the carrier.
    const pad=(h,x,w,c,rise)=>oval(h,7,x,w,.84,c*s,20).map(([a,y,z])=>
      [a,y+rise*Math.pow(Math.abs(a-7)/x,2),z]);
    const shoulder=[pad(1281,82,59,233,19),pad(1288,104,76,230,23),
      pad(1333,111,79,225,14),pad(1365,110,82,216,9),pad(1394,96,86,206,2),
      pad(1423,66,73,189,0),pad(1440,32,52,172,0),pad(1442,4,16,166,0)];
    loft(shoulder.slice(0,4),binding);
    loft(shoulder.slice(3),graphite,composite);
    cord(shoulder[1],4,black);
    cord(shoulder[3],5,black);
    cord(pad(1347,112,83,221,11),3,gunmetal,composite);
    // A stitched patch follows the forward curve of the pauldron.
    const badge=h=>span(10,t=>{
      const q=t*2-1;
      return [119-10*q*q,h-6*q*q,(226+s*q*41)*s];
    });
    loft([badge(1327),badge(1367)],web,cloth,false);
    for(const y of [1313,1326]) {
      const z=s*(y===1313?234:231);
      box(121,y+22,z,6,6,38,gold,composite);
    }
    const band=[[-142,1252,112],[-134,1325,121],[-91,1385,135],[-41,1423,143],
      [19,1434,142],[71,1408,136],[108,1376,121],[141,1320,109],[162,1255,119]];
    const belt=band.map(([x,y,z])=>[x,y,s*z]);
    cord(belt,17,binding,cloth,71);
    cord(belt.slice(1,-1).map(([x,y,z])=>[x+Math.sign(x)*10,y+12,z]),8,graphite,cloth,46);
    clip(161,1323,115*s);
    stud(184,1274,s*104,10,12,12,steel);
    cord([[146,1101,148*s],[172,1157,145*s],[169,1246,143*s],[146,1305,112*s]],4,binding,cloth);
    for(const h of [1207,1221]){
      const seam=arc(h,204,113,18);
      cord(seam.slice(s>0?9:0,s>0?17:8),3,gunmetal,composite);
    }
    // Compression straps run around each flank.
    for(const h of [974,1033,1092]){
      const belt=[[-139,h,121],[-93,h,181],[-43,h,194],[61,h,193],[124,h,155],[159,h,124]];
      cord(belt.map(([x,y,z])=>[x,y,s*z]),10,black,cloth,23);
    }
    // Pair of angled grab loops and upper identification tabs.
    cord([[192,1232,107*s],[212,1236,85*s],[218,1274,72*s],[196,1295,65*s]],5,black);
    box(211,1263,s*27,10,33,43,web,rubber);
    box(217,1265,s*27,5,12,33,gold,composite);
  }
  // The equipment row is above the lower waist protection. Each
  // bellows pocket has a separate fitted cover, latch and rivets.
  for(const j of [-1,0,1]){
    const z=j*93,x=j?185:204,h=j?1116:1121;
    const pocket=[[h-73,x,14,30],[h-65,x,29,41],[h-39,x,37,45],
      [h+35,x,34,44],[h+59,x,30,42],[h+65,x,9,37]].map(r=>oval(...r,.49,z,14));
    loft(pocket,pouch);
    const flap=[[h-4,x+10,27,39],[h+5,x+9,34,45],[h+44,x+4,34,45],
      [h+67,x,28,42],[h+73,x,9,38]].map(r=>oval(...r,.5,z,14));
    loft(flap,graphite);
    cord(flap[1],3,binding,cloth);
    box(x+40,h-10,z,8,61,27,black);
    for(const s of sides)cord([[x+23,h-61,z+s*31],[x+37,h-42,z+s*32],
      [x+38,h-12,z+s*32],[x+38,h+17,z+s*32]],2,binding,cloth);
    box(x+46,h-14,z,6,22,31,gunmetal,metal);
    box(x+50,h-14,z,4,10,18,black,rubber);
    stud(x+44,h+19,z,7,9,9,steel);
  }
  if(floor)flatten(b,113,.22);
}

function ferry({loft,oval,cord,box,stud,clip,b},armoured,floor){
  const blue='#295770',binding='#1c3342',foam='#376b80',sea='#6bbbae',tape='#d1d6c6';
  // Flexible marine vest. The front is split for the entire zip, with
  // individual flotation cells sewn into the woven outer carrier.
  const shell=[[895,102,122],[903,146,168],[927,165,186],[972,163,185],[1022,159,187],
    [1120,151,189],[1221,153,191],[1280,151,173],[1318,134,145],[1332,125,128]]
    .map(([h,x,z])=>oval(h,-3,x,z,.62,0,26));
  loft(shell,binding);
  cord(shell[1],5,black,cloth);
  for(const s of sides){
    const over=[[-135,1244,106],[-115,1323,119],[-70,1392,129],[-32,1414,125],
      [19,1418,120],[73,1393,116],[111,1353,110],[139,1306,104],[159,1251,92]];
    const belt=over.map(([x,y,z])=>[x,y,z*s]);
    cord(belt,17,blue,cloth,81);
    cord(belt.slice(1,-1).map(([x,y,z])=>[x+Math.sign(x)*9,y+13,z]),7,binding,cloth,51);
    clip(154,1317,s*105);
    // Waist-length pleated buoyancy columns, offset around the zipper.
    const column=(h,x,outer,depth=0)=>span(12,u=>{
      const v=s>0?u:1-u;
      const z=11+(outer-11)*v;
      const side=Math.pow(v,3),edge=Math.pow(Math.abs(v*2-1),6);
      return [x-46*side-depth*edge+2*Math.sin(v*9+h*.033),h+6*side,s*z];
    });
    const foamRows=[[903,142,126,7],[911,176,157,21],[937,188,170,25],
      [975,186,169,23],[997,170,170,20],[1014,188,173,22],[1106,194,171,23],
      [1166,197,169,25],[1188,182,163,24],[1201,196,160,19],[1252,188,148,19],
      [1282,172,142,24],[1297,153,126,26],[1311,127,112,12]].map(r=>column(...r));
    loft(foamRows.slice(0,5),blue,cloth,false);
    loft(foamRows.slice(4,9),foam,cloth,false);
    loft(foamRows.slice(8),blue,cloth,false);
    cord(foamRows[4],4,binding,cloth);
    cord(foamRows[8],4,binding,cloth);
    const tapeAt=(h,x)=>column(h,x,151,19);
    loft([tapeAt(1203,199),tapeAt(1226,197),tapeAt(1253,192)],sea,cloth,false);
    loft([tapeAt(1222,201),tapeAt(1236,199)],tape,cloth,false);
    // Return the outer edge under the armpit and fill the gusset.
    const seam=s>0?12:0;
    const ends=foamRows.map(row=>row[seam]);
    const wall=ends.map(([x,y,z])=>{
      const strip=[[x,y,z],[x-19,y,z+7*s],[57,y,z+4*s],[35,y,z-19*s]];
      return s>0?strip:strip.reverse();
    });
    loft(wall,binding,cloth,false);
    cord(ends,5,binding,cloth);
    cord(foamRows.map(row=>row[12-seam]),3,binding,cloth);
    // Welded lower pockets with rolled flap and handles.
    const z=s*85;
    const panel=[[1029,174,10,35],[1035,179,25,55],[1056,183,37,61],
      [1130,184,34,60],[1147,180,30,57],[1155,174,11,51]].map(r=>oval(...r,.46,z,16));
    loft(panel,blue);
    const cover=[[1101,201,10,55],[1108,204,21,60],[1138,200,21,60],
      [1153,191,19,58],[1159,172,8,52]].map(r=>oval(...r,.51,z,16));
    loft(cover,binding);
    cord(cover[1],3,foam,cloth);
    box(224,1103,z,7,49,29,black);
    stud(229,1092,z,8,17,17,steel);
    // Bound back and side wings, adjustable with two horizontal belts.
    for(const h of [1002,1178]){
      const wing=[[-134,h,127],[-92,h,169],[-31,h,190],[54,h,189],[126,h,178],[154,h,148],[178,h,101],[191,h,67],[191,h,46]];
      cord(wing.map(([x,y,z])=>[x,y,z*s]),8,black,cloth,23);
    }
  }
  // Central zipper teeth, pull and two locking fastex buckles.
  const zip=[[147,902,0],[178,929,0],[178,1011,0],[181,1105,0],[184,1206,0],[169,1276,0],[132,1310,0]];
  cord(zip,9,black,rubber,20);
  cord(zip.map(([x,y,z])=>[x+9,y,z]),3,gunmetal,metal);
  cord([[176,1274,0],[192,1260,5],[194,1243,9],[187,1241,3],[176,1274,0]],3,steel,metal);
  for (const [h,x] of [[995,187],[1181,195]]){
    box(x,h,0,12,22,119,black);
    clip(x+11,h,0);
  }
  // A woven rank tab on the left panel.
  box(191,1231,80,11,42,49,binding);
  for(const s of sides)cord([[199,1240,80+s*17],[200,1229,80]],3,tape,cloth);
  // Tethered rescue whistle tucked alongside the right strap.
  cord([[153,1303,-119],[176,1291,-96],[201,1246,-81],[208,1201,-92],[205,1172,-108]],3,black);
  box(210,1199,-102,16,53,17,'#ce6833',composite);
  box(219,1216,-102,5,8,11,black,rubber);
  if(floor)flatten(b,119,.19);
}

function climber({loft,oval,cord,stud,box,clip,b},armoured,floor){
  const red='#933d45',shadowRed='#6e3039',orange='#ad5445',braid='#d4a468',silver='#c3c8bb';
  // A narrow alpine pack with a deep opening. The sack bulges between
  // the two compression bands. Crinkles gather along the base and lid.
  function sack(rows) {
    return rows.map(([h,x,w,d],i)=>oval(h,x,w,d,.62,0,26).map(([u,y,z],j)=>{
      const a=tau*j/26;
      const v=Math.sin(i*.83+a*7+Math.sin(5*a)*.7);
      return [u+3.7*v*Math.cos(a),y+3.2*Math.sin(5*a+i*.47),z+3.2*v*Math.sin(a)];
    }));
  }
  const core=sack([[891,-219,11,48],[897,-223,71,82],[913,-234,99,111],
    [949,-235,102,123],[1002,-236,105,125],[1031,-236,101,121],
    [1097,-237,104,126],[1166,-239,107,128],[1222,-237,101,119],
    [1272,-235,109,125],[1330,-230,102,119],[1369,-221,84,109],[1389,-210,22,53]]);
  loft(core.slice(0,4),web,rubber);
  loft(core.slice(3),red);
  cord(core[3],4,black);
  const flap=sack([[1277,-243,96,115],[1283,-241,118,131],[1302,-240,120,135],
    [1342,-237,117,134],[1377,-233,102,128],[1391,-228,79,104],
    [1398,-229,34,76],[1398,-229,4,6]]);
  loft(flap,red);
  cord(flap[1],5,shadowRed,cloth);
  cord(flap[2],2,orange,cloth);
  cord([[-192,1371,-59],[-181,1407,-44],[-178,1413,-31],[-180,1413,28],
    [-182,1407,42],[-196,1371,54]],8,web,cloth);
  const lid=[[-320,1335,-95],[-352,1340,-67],[-356,1346,-32],[-356,1347,0],
    [-355,1347,33],[-351,1344,66],[-322,1341,93]];
  cord(lid,4,black);
  cord([lid[1],[-365,1339,-51],[-369,1322,-45]],3,silver,cloth);
  box(-370,1318,-45,5,17,9,web);
  // Lower external pocket and binding, with a diagonal zipper return.
  const pocket=sack([[921,-319,9,63],[937,-321,35,91],[966,-323,41,104],
    [1017,-324,44,106],[1053,-325,37,93],[1065,-321,18,85]]);
  loft(pocket,shadowRed);
  cord(pocket[1],4,web,cloth);
  const zip=[[-331,1035,-106],[-361,1042,-56],[-367,1035,3],[-366,1025,51],[-349,1012,99]];
  cord(zip,5,black);
  cord([zip[3],[-373,1016,49],[-368,982,54]],3,steel,cloth);
  for(const s of sides){
    const z=69*s;
    const braidPath=[[-329,941,z],[-357,963,z],[-364,1016,z],[-355,1056,z],
      [-339,1084,z],[-344,1149,z],[-339,1220,z],[-345,1260,z],[-357,1286,z],
      [-358,1314,z],[-351,1345,z],[-332,1374,z],[-296,1390,z],[-265,1396,z],[-235,1398,z]];
    cord(braidPath,7,web,cloth,24);
    clip(-354,1253,z,-1);
    // Small reinforced lash points and threaded shock cord.
    for(const h of [1084,1162,1227])stud(-346,h,z,14,14,14,steel);
    const lace=[[-350,1084,z],[-354,1123,0],[-350,1162,-z],
      [-354,1197,0],[-349,1227,z]];
    cord(lace,3.7,silver,cloth);
    for(const h of [1034,1218]){
      const path=[[-324,h,72],[-288,h,126],[-226,h,129],[-174,h,126],[-146,h,82]];
      cord(path.map(([x,y,v])=>[x,y,v*s]),8,web,cloth);
    }
  }
  // Coil a continuous climbing rope around two anchors. Slight changes
  // in length let the turns drape against the fabric under the keeper.
  const loop=span(92,t=>{
    const a=4*tau*t;
    return [-247+(59-12*t)*Math.sin(a)+8*Math.cos(a),1137+(128-21*t)*Math.cos(a),
      135+31*t+5*Math.sin(2*a)];
  });
  cord(loop,7.7,braid,cloth);
  cord([loop[0],[-252,1270,135],[-280,1265,128],[-291,1241,116]],7,braid,cloth);
  cord([loop.at(-1),[-214,1210,167],[-217,1184,167]],7,braid,cloth);
  for(const h of [1026,1249]) {
    cord([[-259,h+25,115],[-257,h+24,171],[-256,h,178],[-254,h-25,171],
      [-250,h-25,123]],8,black,cloth);
    stud(-256,h,180,13,13,8,steel);
  }
  // Stowed ice axe. The forged head curls into a pick at one end.
  const shaft=[[-235,918,-144],[-239,965,-144],[-248,1111,-148],[-250,1240,-149],[-246,1337,-145]];
  cord(shaft,10,steel,metal);
  cord(shaft.slice(0,2).concat([[-245,1044,-146]]),14,black,rubber);
  const pick=[[-315,1286,-143],[-312,1308,-145],[-293,1325,-145],
    [-260,1337,-145],[-236,1339,-145],[-193,1332,-147],[-171,1317,-151]];
  cord(pick,10,gunmetal,metal);
  cord([[-308,1313,-146],[-324,1295,-149],[-335,1273,-152]],5,steel,metal);
  for(const h of [932,952,972])cord([[-251,h,-147],[-242,h,-160],[-226,h,-147]],3,shadowRed,rubber);
  box(-242,1334,-144,44,28,29,black,rubber);
  stud(-241,1337,-160,16,16,7,steel);
  for(const h of [1003,1207])cord([[-283,h,-104],[-269,h,-148],
    [-249,h,-162],[-225,h,-154],[-213,h,-114]],10,web,cloth);
  if(floor)return;
  const d=armoured?51:0;
  for(let k=0;k<b.p.length;k+=3)b.p[k]-=d;
  for(const s of sides){
    const strap=[[-173-d,1283,104],[-143-d,1322,116],[-101-d*.5,1369,118],
      [-58,1402,123],[-22,1417,124],[31,1411,122],[79,1384,116],[112,1349,111],
      [130,1291,123],[139,1218,137],[103,1166,153],[68,1114,173],
      [21,1074,178],[-78,1024,153],[-147-d,991,120],[-190-d,972,111]];
    const path=strap.map(([x,y,z],i)=>{
      if(armoured&&i>=3&&i<=7)y+=[23,32,34,31,21][i-3];
      if(armoured&&i>=7&&i<=11)x+=[31,48,49,39,17][i-7];
      if(armoured&&i>=9&&i<=13)z+=21;
      return [x,y,s*z];
    });
    cord(path,11,web,cloth,53);
    cord(path.slice(1,11).map(([x,y,z],i)=>[x+Math.sign(x)*9,y+(i<7?7:0),z]),5,red,cloth,32);
    const [x,y,z]=path[8];
    clip(x+13,y,z);
    box(x+13,y+26,z,8,10,25,silver,cloth);
  }
}

export const quarterBuilders={'rig-quartermaster':quartermaster,'bag-climber':climber,'rig-ferry':ferry};
export const quarterItem=id=>Object.hasOwn(quarterBuilders,id);
