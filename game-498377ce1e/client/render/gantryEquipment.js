// Gantry and waypost equipment. Construct in bind-pose millimetres,
// forward along +X. The same loops feed the pickup and worn meshes.
const cloth=.92,rubber=.86,polymer=.68,metal=.35;
const ink='#212629',web='#30373a',steel='#98998b',brass='#bc9259',black='#181c1e';
const sides=[-1,1],span=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
const ridge=(y,x,width,bend,lift=0,z0=0)=>span(16,t=>{
  const u=2*t-1;
  return [x-bend*u*u,y+lift*u*u,z0+u*width];
});

// The vest folds inwards about the chest plate when it is laid down.
// Transform the normals as well as the positions along the compressed axis.
function collapse(b){
  for(let i=0;i<b.p.length;i+=3)if(b.p[i]<115){
    b.p[i]=115+(b.p[i]-115)*.21;
    const x=b.n[i]/.21,y=b.n[i+1],z=b.n[i+2],d=Math.hypot(x,y,z);
    b.n[i]=x/d;b.n[i+1]=y/d;b.n[i+2]=z/d;
  }
}

function gantry({b,box,clip,cord,loft,oval,stud},armoured,floor){
  const blue='#465e69',slate='#526f79',binding='#263a47',tape='#c89037',edge='#819292';
  // The wing panels wrap the flanks. A second layer swells at the
  // shoulder blades before returning to the protective collar.
  const body=[[949,103,117],[958,144,173],[975,154,187],[1034,162,192],
    [1083,159,194],[1136,154,193],[1161,155,192],[1212,158,182],
    [1293,154,169],[1330,144,152],[1357,132,124],[1372,91,94]]
    .map(([y,x,w],j)=>oval(y,0,x,w,.65,0,24).map(([x,y,z])=>
      [x+3*Math.sin(.065*z+j),y+2.7*Math.cos(z*.053+j*.48),z]));
  loft(body,blue);
  cord(body[1],5,binding,cloth);
  cord(body[6],4,ink,cloth);
  const back=[[1013,-131,18,111],[1035,-145,30,147],[1280,-144,34,145],
    [1338,-139,30,119],[1362,-113,19,105]];
  loft(back.map(r=>oval(...r,.5)),binding);
  // A clipped-corner steel plate in a cloth sleeve. The worn turns at
  // the top and bottom carry the edge tape and stitch lines.
  const plate=[[957,144,122,22,14],[962,164,151,31,18],[982,180,166,33,16],
    [1098,179,165,32],[1146,182,155,31],[1192,179,149,28],[1256,186,142,24],
    [1297,179,118,18],[1321,169,96,13],[1336,153,84,10],[1340,130,79,8]]
    .map(r=>ridge(...r));
  loft(plate,slate,cloth,false);
  for(const i of [2,9])cord(plate[i],4,binding,cloth);
  for(const s of sides){
    const hem=plate.slice(1,-1).map(r=>r[s>0?16:0]);
    cord(hem,6,binding,cloth);
    cord(hem.map(([x,y,z])=>[x+5,y,z-5*s]),1.8,edge,cloth);
    // The rolled steel yoke occupies the existing shoulder protection
    // region. Three contact pads sit below the two curved cap sections.
    const shell=(h,dx,w,z,fall)=>oval(h,-3,dx,w,.74,z*s,20).map(([x,y,a])=>
      [x,y-fall*((x+3)/dx)**2,a]);
    const stack=[shell(1353,111,86,183,46),shell(1379,119,84,183,42),
      shell(1396,116,83,184,37),shell(1418,112,82,182,33),shell(1434,103,78,180,29),
      shell(1443,78,72,176,14),shell(1447,41,54,174,3),shell(1448,3,4,174,0)];
    loft(stack.slice(0,3),binding);
    loft(stack.slice(2),slate,polymer);
    cord(stack[1],5,ink,rubber);
    cord(stack[2],2.6,edge,metal);
    // Faded safety tape bends over the yoke. Narrow textile carriers
    // continue down to the upper corners of the chest plate.
    const shoulder=[[-147,1278,113],[-126,1359,119],[-91,1403,128],[-31,1436,132],
      [35,1430,133],[93,1388,131],[141,1327,109],[158,1293,104],[157,1256,119]]
      .map(([x,y,z])=>[x,y,z*s]);
    cord(shoulder,13,binding,cloth,49);
    clip(153,1323,111*s);
    for(const offset of [-15,7]){
      const tapePath=[[-109,1393],[-83,1422],[-49,1443],[0,1449],[46,1440],[84,1421],[104,1396]];
      cord(tapePath.map(([x,y])=>[x,y,(202+offset)*s]),3,tape,cloth,offset<0?15:7);
    }
    stud(110,1376,204*s,12,13,13,steel);
    // Woven cummerbund and quick-release loops.
    for(const y of [1036,1092,1143]){
      const side=[[-128,146],[-79,183],[-19,198],[57,192],[112,174],[137,142]];
      cord(side.map(([x,z])=>[x,y,z*s]),12,binding,cloth,23);
    }
    cord([[157,1265,s*109],[175,1283,s*112],[187,1307,s*121],[170,1315,s*124],
      [149,1302,s*126]],4,black);
  }
  // Three rows of ladder webbing. The loop bows out between each pair
  // of bar tacks instead of sitting flat against the chest.
  for(const h of [1164,1204,1244]){
    const loop=dy=>span(30,t=>{
      const u=2*t-1;
      return [191-21*u*u+4*Math.sin(t*5*Math.PI)**2,h+dy+2*Math.cos(t*6),129*u];
    });
    loft([loop(-14),loop(12)],binding,cloth,false);
    cord(loop(-13),1.3,blue,cloth);
    for(let i=0;i<=5;i++){
      const [x,y,z]=loop(0)[i*6];
      box(x+1,y,z,3,27,5,blue);
    }
  }
  // Open-topped pouches hold exposed metal magazine lips on elastic.
  for(const j of [-1,0,1]){
    const x=199-Math.abs(j)*14,z=91*j,h=1054-Math.abs(j)*6;
    const pocket=(dy,d,w)=>oval(h+dy,x,d,w,.41,z,14);
    const sleeve=[pocket(-82,15,28),pocket(-75,35,41),pocket(-49,38,42),pocket(-6,35,43),
      pocket(25,37,41),pocket(43,32,41),pocket(46,27,37)];
    loft(sleeve,blue);
    cord(sleeve[1],3,binding,cloth);
    cord(sleeve[5],5,ink,cloth);
    const lip=[pocket(35,24,34),pocket(60,25,34),pocket(78,26,35),
      pocket(85,24,33),pocket(87,4,7)];
    loft(lip,'#363d41',metal);
    for(const y of [61,76])cord(pocket(y,27,36),2.8,ink,polymer);
    for(const s of sides){
      cord([[x+34,h+28,z+24*s],[x+28,h+64,z+17*s],[x+18,h+88,z+12*s],
        [x-14,h+88,z+10*s],[x-25,h+60,z+10*s]],3,black);
    }
    box(x+39,h-14,z,5,93,28,binding);
    box(x+42,h+20,z,5,25,29,web,polymer);
    box(x+44,h+17,z,3,9,24,tape,cloth);
  }
  // Asymmetric field radio, guarded controls and a strain-relieved whip.
  const housing=[[1075,117,13,21],[1082,128,33,36],[1102,129,36,38],
    [1197,133,36,35],[1233,133,33,34],[1238,133,26,31]];
  loft(housing.map(r=>oval(...r,.42,-164,16)),binding);
  box(135,1222,-164,58,113,58,ink,rubber);
  box(165,1248,-164,7,29,46,black,polymer);
  box(169,1248,-164,3,14,34,'#92a39a',polymer);
  for(const h of [1190,1199,1208,1217])box(167,h,-164,5,4,39,web,rubber);
  cord([[125,1266,-181],[123,1296,-180],[121,1310,-179]],9,black);
  cord([[121,1308,-179],[106,1367,-174],[85,1441,-161]],3.8,black);
  stud(85,1441,-161,8,9,8,web,rubber);
  stud(137,1281,-152,18,20,17,steel);
  if(floor)collapse(b);
}

// A small conductor's bag. The sides collapse on a central fold, with
// a waxed leather flap rolling over the top and a single tongue clasp.
function ticket({b,box,cord,loft,oval,stud},armoured,floor){
  const hide='#9e5631',russet='#b86d3c',lining='#723e2a',tan='#d6aa74',welt='#573529';
  const start=armoured?54:0;
  const pouch=[[907,-179,8,88],[911,-180,28,124],[918,-181,40,139],
    [937,-180,46,145],[969,-181,46,145],[1007,-179,43,144],
    [1063,-177,39,142],[1097,-176,35,139],[1108,-174,26,132],[1112,-171,4,51]]
    .map(([h,x,r,w],i)=>oval(h,x,r,w,.42,0,28).map(([a,y,z])=>{
      const sidePinch=1-((a-x)/r)**2;
      const curl=2.2*Math.sin(.068*z+.55*i);
      return [a+curl,y+curl*.62,z*(1-.061*sidePinch**3)];
    }));
  loft(pouch.slice(0,4),lining,polymer);
  loft(pouch.slice(3),hide,polymer);
  cord(pouch[2],3.5,welt,polymer);
  // Sloping edges produce a long envelope point below the ticket frame.
  const flap=(y,x,w,lift,bend)=>span(24,t=>{
    const u=1-2*t,raise=Math.max(0,Math.abs(u)-.21)/.79;
    return [x+bend*u*u+1.5*Math.sin(8*u),y+lift*raise**1.34+u*2,w*u];
  });
  const cover=[[963,-225,128,58,12],[969,-235,139,53,16],
    [990,-239,144,44,19],[1016,-238,145,35,19],[1045,-232,145,22,15],
    [1082,-226,146,5,10],[1098,-218,145,0,7],[1112,-205,142,0,6],
    [1119,-185,139,0,3],[1118,-159,134,0,1],[1111,-146,131,0,1],[1090,-141,123,0,0]]
    .map(r=>flap(...r));
  loft(cover,russet,polymer,false);
  cord(cover[1],4.6,welt,polymer);
  cord(flap(979,-238,137,50,15),1.75,tan,cloth);
  for(const s of sides){
    const path=cover.slice(1,-1).map(row=>row[s<0?24:0]);
    cord(path,3.6,lining,polymer);
    // Edge piping and the side gusset pass underneath the strap tab.
    cord([[-146,1095,130*s],[-143,999,142*s],[-149,947,143*s],
      [-164,919,138*s],[-207,920,137*s],[-224,954,132*s],
      [-218,1009,136*s],[-208,1063,141*s]],3.1,welt,polymer);
    cord([[-189,984,139*s],[-180,1026,141*s],[-178,1066,147*s],
      [-179,1084,143*s]],5,lining,polymer,28);
    stud(-181,1049,147*s,14,14,7,brass);
    stud(-212,1058,132*s,12,14,13,brass);
    // Captive brass D rings close over the strap tabs.
    cord([[-182,1065,130*s],[-182,1062,155*s],[-182,1074,163*s],
      [-182,1086,159*s],[-182,1090,143*s],[-182,1081,130*s],
      [-182,1065,130*s]],3,brass,metal);
  }
  // Ticket-frame moulding with an inset cream paper and printed rules.
  box(-231,1062,55,9,42,92,welt,polymer);
  box(-236,1062,55,5,35,84,brass,metal);
  box(-239,1062,55,3,25,66,'#d8c6a4');
  for(const s of sides){
    stud(-240,1062,55+37*s,5,7,7,lining);
    box(-241,1062+s*5,59,1,2,42,lining);
  }
  box(-242,1062,33,1,15,5,'#a75a40');
  // Burnished metal turn lock on a stitched mounting tongue.
  const tab=[[-221,934],[-231,948],[-244,965],[-246,986],[-243,1016],[-235,1039]];
  cord(tab.map(([x,y])=>[x,y,0]),5,lining,polymer,42);
  for(const s of sides){
    cord(tab.slice(1).map(([x,y])=>[x-5,y,s*15]),1.45,tan);
    stud(-250,1003,s*11,8,8,7,brass);
  }
  box(-249,973,0,9,36,39,brass,metal);
  box(-255,973,0,6,18,28,welt,rubber);
  stud(-261,973,0,15,12,23,'#d5b376');
  // Offset the bag for armour, then bridge the two rings with a
  // continuous diagonal sling. A loose pickup has the belt folded back.
  for(let i=0;i<b.p.length;i+=3)b.p[i]-=start;
  const path=floor
    ? [[-182,1084,-152],[-193,1132,-158],[-177,1176,-106],[-175,1188,-47],
      [-152,1165,43],[-135,1129,115],[-143,1107,156],[-182,1084,152]]
    : [[-182-start,1084,-152],[-150-start,1195,-113],[-132-start,1305,-111],
      [-98-.83*start,1372,-117],[-54,1407+.44*start,-122],[-12,1422+.45*start,-122],
      [41,1408+.43*start,-113],[104,1365+.39*start,-103],[134+.63*start,1324,-87],
      [145+start,1261,-52],
      // On armour cross above the magazine lips. Both return runs tuck
      // behind the elbow rather than crossing the outside of a forearm.
      ...(armoured?[[204,1215,21],[194,1191,91],[172,1164,146],[105,1114,178],
        [19,1075,203],[-112,1052,185]]:[[149,1200,-3],[142,1139,52],[130,1096,124],
        [77,1055,167],[-12,1034,188],[-105,1048,173]]),[-182-start,1084,152]];
  cord(path,5,welt,polymer,37);
  cord(path.map(([x,y,z])=>[x+4*Math.sign(x),y+2,z]),3,hide,polymer,28);
  if(!floor){
    const [x,y,z]=path[9];
    box(x+9,y,z,8,39,41,brass,metal);
    box(x+14,y,z,4,26,32,welt,polymer);
  }
}

// Broad patrol pack with a high zip-around map case and a lower
// reinforced compartment. The roller pulls follow the actual lid.
function waypost({b,box,clip,cord,loft,oval,stud},armoured,floor){
  const olive='#666d4f',canvas='#797d57',hem='#383e31',khaki='#b0a07a',sage='#8d8b69';
  const layers=[[989,-221,16,103],[994,-226,64,137],[1002,-231,87,149],
    [1021,-235,99,158],[1069,-231,94,160],[1088,-234,101,162],[1112,-233,93,159],
    [1141,-235,98,161],[1179,-234,102,159],[1233,-234,97,161],[1274,-229,103,158],
    [1323,-228,97,151],[1344,-226,91,146],[1356,-218,73,139],[1362,-210,17,119]]
    .map(([h,x,r,w],i)=>oval(h,x,r,w,.55,0,24).map(([a,y,z])=>{
      const crush=3*Math.sin(z*.043+i*1.77)+1.6*Math.cos(z*.151-i*.78);
      return [a+crush,y+crush*.87,z];
    }));
  loft(layers.slice(0,5),hem,rubber);
  loft(layers.slice(4),olive);
  cord(layers[3],5,black,rubber);
  cord(layers[5],3.5,hem,cloth);
  // Two-way zip. The track rides up both ends and over the top shell.
  const track=[[-213,1121,-162],[-215,1295,-159],[-221,1344,-144],[-222,1357,-128],
    [-220,1362,-111],[-223,1365,0],[-223,1362,104],[-220,1357,130],
    [-215,1336,146],[-216,1295,158],[-213,1121,160]];
  cord(track,6,hem,cloth);
  cord(track.map(([x,y,z])=>[x,y+4,z+4*Math.sign(z)]),3,steel,metal);
  for(const s of sides){
    box(-222,1368,23*s,22,10,27,web,metal);
    cord([[-224,1370,23*s],[-239,1379,24*s],[-273,1371,43*s],[-276,1365,46*s],
      [-267,1364,46*s],[-224,1370,23*s]],3,ink);
    // Expandable flank pockets with a drawcord and laced stretch web.
    const side=[[1025,42,23],[1038,71,34],[1075,77,40],[1147,82,37],[1175,78,36],
      [1193,71,35],[1196,72,34],[1204,61,21]].map(([h,r,w])=>oval(h,-235,r,w,.58,158*s,14));
    loft(side,canvas);
    cord(side[1],5,hem,rubber);
    cord(side[5],6,hem,cloth);
    for(const dir of sides){
      const lace=[[1041,46*dir,184],[1086,-44*dir,194],[1132,48*dir,193],[1175,-44*dir,188]];
      cord(lace.map(([y,dx,z])=>[-235+dx,y,s*z]),3,ink);
    }
    // The end of each compression strap is trapped under its buckle.
    const wrap=[[-143,126],[-162,151],[-218,164],[-275,161],[-311,147],[-327,122]];
    cord(wrap.map(([x,z])=>[x,1269,s*z]),16,hem,cloth,13);
    box(-259,1269,166*s,47,34,11,ink,rubber);
    box(-259,1269,173*s,25,21,6,sage,polymer);
  }
  // Padded map case. The map sheet and a small pencil are tucked under
  // opposite edges of the folded fabric lip.
  const upper=[[1164,-324,24,114],[1175,-335,36,134],[1199,-337,41,139],
    [1266,-336,34,135],[1307,-329,29,127],[1322,-313,18,115]]
    .map(r=>oval(...r,.42,0,20));
  loft(upper,canvas);
  cord(upper[1],4,hem,cloth);
  const zip=[[-374,1194,-120],[-379,1222,-125],[-367,1285,-117],
    [-359,1298,-99],[-361,1303,-67],[-359,1301,78],[-354,1297,106],[-354,1290,115]];
  cord(zip,5,hem,cloth);
  cord(zip.map(([x,y,z])=>[x-3,y,z]),2.2,steel,metal);
  box(-359,1296,88,14,16,23,black,metal);
  cord([[-364,1298,91],[-387,1277,105],[-392,1262,99],[-381,1277,91],[-364,1298,91]],3.1,ink);
  for(const y of [1202,1234,1266]){
    const x=y===1202?-377:y===1234?-375:-371;
    cord([[x+7,y,-98],[x-3,y,-77],[x-6,y,-31],[x,y,-8]],9,hem,cloth,13);
  }
  const page=(x,y)=>ridge(y,x,38,0,0,53).reverse();
  loft([page(-381,1191),page(-385,1228),page(-374,1281)],'#d0c5a1',polymer,false);
  for(const z of [30,51,74])cord([[-383,1192,z],[-386,1228,z],[-375,1280,z]],1.4,sage,cloth);
  cord([[-384,1207,21],[-387,1226,34],[-383,1247,62],[-384,1250,70],[-379,1269,87]],2.5,'#9d593d',cloth);
  cord([[-380,1190,95],[-385,1223,97],[-376,1277,107]],3.7,'#745237',polymer);
  // Lower clamshell with a hard-wearing bottom and a flat rolled lip.
  const lower=[[1006,-316,22,111],[1018,-332,47,131],[1062,-335,55,143],
    [1107,-336,52,143],[1137,-333,43,138],[1148,-321,29,124]].map(r=>oval(...r,.46,0,20));
  loft(lower,hem,rubber);
  cord(lower[1],4,black);
  cord(lower[4],5,steel,metal);
  cord([[-376,1094,-134],[-387,1097,-116],[-392,1099,-57],[-394,1097,0],
    [-391,1095,65],[-386,1095,111],[-369,1095,139]],9,khaki,cloth,13);
  for(const s of sides){
    const z=87*s;
    cord([[-363,1020,z],[-386,1061,z],[-388,1111,z],[-371,1138,z],[-342,1155,z]],6,web,cloth,32);
    clip(-397,1095,z,-1);
    box(-394,1056,z,6,16,25,olive);
    stud(-390,1057,z,14,9,9,steel);
  }
  // Grab handle and a pair of padded shoulder straps. The same bag
  // sits farther back to clear the yoke of a plate carrier.
  const handle=[[-164,1335,-73],[-169,1373,-71],[-184,1397,-57],[-187,1402,-40],
    [-188,1402,42],[-184,1399,56],[-170,1373,72],[-163,1331,71]];
  cord(handle,11,hem,cloth);
  cord(handle.slice(2,-2),14,black,rubber);
  if(floor)return;
  const d=armoured?53:0;
  for(let i=0;i<b.p.length;i+=3)b.p[i]-=d;
  for(const s of sides){
    const rows=[[-148-d,1262,107],[-145-d,1333,117],[-107-d,1367,123],
      [-87-.42*d,1391+.59*d,126],[-44,1412+.62*d,133],[2,1420+.63*d,136],
      [65,1390+.73*d,140],[109,1352+.93*d,136],[131+.63*d,1307,127],
      [137+.65*d,1253,135],[139+.59*d,1191,137],[129+.32*d,1141+.42*d,150],
      [71+.34*d,1089+.56*d,176+.1*d],[-30,1046+.45*d,192+.2*d],[-105-.42*d,1042,154+.41*d],
      [-161-d,1049,122]].map(([x,y,z])=>[x,y,s*z]);
    cord(rows,8,hem,cloth,39);
    cord(rows.slice(1,11),14,ink,cloth,55);
    cord(rows.slice(1,11).map(([x,y,z],i)=>[x+12*Math.sign(x),y+(i<7?10:0),z]),7,olive,cloth,44);
    const [x,y,z]=rows[9];
    clip(x+20,y,z);
    box(x+23,y+28,z,5,14,36,khaki);
  }
}
export const gantryBuilders={'rig-gantry':gantry,'bag-ticket':ticket,'bag-toolbox':waypost};
export const gantryItem=id=>Object.hasOwn(gantryBuilders,id);
