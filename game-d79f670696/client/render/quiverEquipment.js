// Bind-pose dimensions in millimetres. The wearer's back faces -X.
// Sewn profiles use the same vertex streams in the raid and inspection.
const cloth=.92,rubber=.86,coated=.68,metal=.35;
const ink='#1e2728',steel='#a6a396',antique='#aa8957';
const sides=[-1,1],span=(n,f)=>Array.from({length:n+1},(_,j)=>f(j/n));
const face=(h,x,w,bend=0,lift=0,z=0)=>span(16,t=>{
  const u=1-2*t;
  return [x+bend*u*u,h+lift*u*u,z+w*u];
});

// Put small ripples in the cut cloth before its seam or tape is fitted.
// Physical folds change the local normal and pick up the current light.
function bend(rows,depth){
  return rows.map((ring,j)=>ring.map(([x,y,z])=>{
    const w=depth*(Math.sin(.041*z+.69*j)+.48*Math.sin(.082*z+.046*x-.61*j));
    return [x+w,y+.78*w,z+depth*.8*Math.sin(.054*x+.66*j)];
  }));
}

// The shoulder paths pass around the outside of a fitted plate. The lower
// return runs between the chest and the elbow on the way to the hip tabs.
export function harness({b,cord,clip,box},loaded,{y,z,anchor,width,pad,edge,band,accent}){
  const d=loaded?53:0;
  for(let i=0;i<b.p.length;i+=3)b.p[i]-=d;
  for(const s of sides){
    const path=[[-148-d,y-65,z],[-145-d,y-11,z],[-115-d,1362,z+7],
      [-82-.54*d,1391+.55*d,123],[-42,1411+.63*d,129],[1,1417+.66*d,131],
      [62,1396+.7*d,131],[108,1359+.86*d,130],[132+.64*d,1310,125],
      [138+.71*d,1253,130],[140+.59*d,1190,138],[131+.32*d,1146+.42*d,150],
      [74+.3*d,1096+.5*d,177+.09*d],[-24,1049+.44*d,192+.22*d],
      [-103-.44*d,1036,153+.38*d],[-158-d,anchor,z]]
      .map(([x,h,a])=>[x,h,s*a]);
    cord(path,6,edge,cloth,width*.65);
    const cushion=path.slice(1,11);
    cord(cushion,pad,edge,cloth,width);
    cord(cushion.map(([x,h,z],i)=>[x+(pad-3)*Math.sign(x),h+(i<7?pad*.78:0),z]),
      pad*.46,band,cloth,width*.82);
    const [x,h,a]=path[9];
    clip(x+pad+6,h,a);
    box(x+pad+9,h+28,a,6,13,width*.61,accent);
  }
}

function scrapper(tools,loaded,floor){
  const {loft,oval,box,cord,stud}=tools;
  const canvas='#916f48',binding='#4b392e',leather='#65432d',fawn='#b39362',rope='#c5ac7d';
  // Narrow tool sack. The hide heel cups the lower seam. The gathered
  // mouth is pulled tight against two projecting lengths of metal tube.
  const sections=[[931,19,55],[936,53,90],[945,76,107],[979,84,112],[1031,81,115],
    [1087,77,109],[1110,83,114],[1153,79,116],[1187,76,108],[1216,84,112],
    [1263,79,115],[1281,76,111],[1302,68,104],[1318,71,111],[1332,66,103],
    [1341,53,95],[1331,43,82]].map(([h,d,w],i)=>
      oval(h,-210,d,w,.65,0,24).map(([x,y,z],j)=>{
        const pinch=i>=11?(j%2?1:-1)*Math.min(7,i-10):0;
        return [x+pinch,y+pinch*.72,z+pinch*.57];
      }));
  const hull=bend(sections,3.3);
  loft(hull.slice(0,4),leather,coated);
  loft(hull.slice(3),canvas);
  cord(hull[2],4,binding,coated);
  cord(hull[12],5,leather,coated);
  cord(hull[15],3,fawn,cloth);
  const liner=oval(1320,-210,9,31,.72,0,24);
  loft([hull.at(-1),liner],binding);
  for(const s of sides){
    // A rolled rim, dark inner wall and a second steel collar make
    // the salvage tube open at the top rather than a solid stud.
    const y=s>0?1419:1388;
    const pipe=(h,r)=>oval(h,-216+s*.052*(h-1300),r,r,1,s*(48+.11*(h-1300)),16);
    const stem=[pipe(1299,26),pipe(y-31,27),pipe(y-29,29),pipe(y-21,29),pipe(y-19,27),pipe(y-6,27)];
    loft(stem,s>0?'#75634f':'#59646b',metal);
    loft([stem.at(-1),pipe(y-5,30),pipe(y+2,30),pipe(y+3,23)],steel,metal);
    loft([pipe(y+3,23),pipe(y-35,23),pipe(y-37,1)],ink,metal);
    cord(stem[2],3,ink);
    // Turned side seam, with four tied points on the front webbing.
    const welt=hull.slice(2,14).map(row=>row[s>0?7:17]);
    cord(welt,4.6,binding,cloth);
    for(const h of [1083,1244]){
      const z=s*88;
      box(-269,h,z,17,42,25,binding,coated);
      stud(-278,h,z,12,16,16,antique);
      stud(-284,h,z,6,8,8,ink);
    }
  }
  // Two separate scraps of sheet metal below the tied cotton lashing.
  const plate=(x,y,z,w,h,tilt,dye)=>{
    const edge=(dy,r)=>span(6,t=>[x+r*(2*t-1)**2,y+dy+tilt*(1-2*t),z+w*(1-2*t)]);
    loft([edge(-h,11),edge(-h+5,7),edge(h-5,7),edge(h,11)],dye,metal,false);
    stud(x-1,y,z,7,11,11,steel);
  };
  plate(-294,1191,47,33,24,7,'#8e9d9e');
  plate(-293,1154,-39,25,39,-7,'#995039');
  for(const s of sides){
    const path=[[-282,1245,88*s],[-294,1216,58*s],[-301,1173,12*s],
      [-301,1149,-18*s],[-292,1110,-63*s],[-280,1083,-88*s]];
    cord(path,4.7,rope,cloth);
    cord(path.map(([x,y,z])=>[x-3,y-4,z]),1.7,fawn,cloth);
  }
  // Skewed envelope pocket and a dark retaining tongue with brass snap.
  const panel=[[950,-252,79],[960,-293,91],[986,-316,101],[1043,-318,103],
    [1081,-304,97],[1097,-281,91]].map(([y,x,w])=>
      face(y,x,w,18,5).map(([x,y,z])=>[x,y+.058*z,z]));
  loft(panel,canvas,cloth,false);
  cord(panel[1],4,binding,coated);
  for(const i of [0,16]){
    const rim=panel.map(row=>row[i]);
    const bellows=rim.map(([x,y,z])=>[[x,y,z],[x+31,y,z*.97],[-231,y,z*.9]]);
    loft(i?bellows:bellows.reverse(),canvas,cloth,false);
    cord(rim,4,leather,coated);
  }
  const flap=[face(1033,-319,99,21,12),face(1041,-327,101,22,9),
    face(1073,-321,98,19,2),face(1096,-301,94,18),face(1099,-277,88,14)];
  loft(flap,leather,coated,false);
  cord(flap[1],2.5,fawn,cloth);
  cord([[-314,980,4],[-325,1012,4],[-332,1043,4],[-323,1073,4]],4,binding,coated,32);
  stud(-330,1016,4,11,18,18,antique);
  // Wrench sheath on the right. Curved jaws flare from the steel shank.
  const holster=[[977,11,12],[992,30,22],[1124,33,23],[1220,32,23],
    [1251,30,22],[1253,22,16]].map(([y,d,w])=>oval(y,-203,d,w,.57,116,12));
  loft(holster,binding,coated);
  cord(holster.at(-2),5,leather,coated);
  cord([[-208,1239,113],[-210,1292,120],[-213,1342,119]],6,'#8d9796',metal,21);
  for(const s of sides)cord([[-213,1331,119],[-213,1343,119+s*14],
    [-213,1357,119+s*16],[-213,1366,119+s*12]],6,steel,metal);
  // Cinch buckle and loose tail against the gathered throat.
  cord([[-271,1283,-89],[-284,1272,-41],[-288,1264,4],[-284,1259,47],[-269,1249,91]],6,leather,coated,26);
  box(-289,1275,-55,9,29,33,antique,metal);
  box(-295,1275,-55,6,18,20,binding,coated);
  if(!floor)harness(tools,loaded,{y:1318,z:77,anchor:983,width:37,pad:9,edge:binding,band:leather,accent:fawn});
}

function hearth(tools,loaded,floor){
  const {loft,oval,box,cord,stud}=tools;
  const shell='#c8bc9f',cream='#ded5be',teal='#295555',edge='#173c3d',
    orange='#da722c',signal='#e58b37',tape='#bbb7a8';
  // A semi-rigid clamshell. Rounded corners meet a dark abrasion pad
  // at the heel. The upper shell carries a folded rip-away handle.
  const hull=bend([[992,18,97],[996,56,132],[1004,79,148],[1022,93,159],
    [1049,92,163],[1091,94,161],[1184,91,159],[1297,92,160],[1325,84,153],
    [1348,72,144],[1359,49,122],[1363,12,97]]
    .map(([h,r,w])=>oval(h,-222,r,w,.45,0,24)),1.6);
  loft(hull.slice(0,5),edge,rubber);
  loft(hull.slice(4),shell);
  cord(hull[3],4,ink);
  const grip=[[-202,1333,-83],[-210,1363,-77],[-217,1382,-59],[-222,1386,-44],
    [-223,1386,43],[-221,1382,56],[-214,1367,77],[-206,1334,86]];
  cord(grip,11,edge,cloth);
  cord(grip.slice(2,-2),15,teal,rubber);
  cord(grip.slice(2,-2).map(([x,y,z])=>[x,y+12,z]),4,orange,cloth);
  for(const s of sides){
    // Two tall utility sleeves can be opened independently. Both have
    // raised zippers with a metal slider and a sewn high-visibility pull.
    const sleeve=[[1026,38,16],[1031,61,31],[1052,74,40],[1090,75,42],
      [1228,73,41],[1278,72,39],[1302,58,34],[1315,27,22],[1317,4,7]]
      .map(([h,d,w])=>oval(h,-222,d,w,.47,s*156,16));
    loft(sleeve.slice(0,3),teal,rubber);
    loft(sleeve.slice(2),cream);
    cord(sleeve[2],4,edge,cloth);
    const zip=[[-277,1065,194],[-277,1210,192],[-266,1277,193],
      [-242,1299,190],[-207,1308,188],[-170,1290,182]].map(([x,h,z])=>[x,h,s*z]);
    cord(zip,5,teal,cloth);
    cord(zip.map(([x,h,z])=>[x-2,h,z+3*s]),2,steel,metal);
    box(-272,1257,196*s,15,24,8,edge,metal);
    cord([[-273,1265,198*s],[-275,1230,211*s],[-266,1217,209*s],
      [-260,1240,202*s],[-271,1264,198*s]],4,orange,cloth);
    // Compression tapes are looped around the side pockets. Match
    // their cross-section to the side, including the outer corner.
    for(const h of [1091,1196]){
      const strip=[[-149,151],[-163,185],[-202,200],[-256,199],[-292,185],[-300,148]];
      const path=strip.map(([x,z])=>[x,h,s*z]);
      cord(path,11,teal,cloth,9);
      cord(path.slice(1,-1).map(([x,y,z])=>[x,y,z+4*s]),5,tape,cloth,6);
    }
  }
  // Contrasting piping merges with the shoulder of the pocket and
  // returns around the empty space between front lid and back half.
  const lip=[[1003,21,106],[1013,37,129],[1027,43,139],[1050,46,143],
    [1291,43,142],[1318,39,137],[1332,34,124],[1338,14,107]]
    .map(([h,r,w])=>oval(h,-311,r,w,.36,0,24));
  loft(lip,teal);
  const border=[[-344,1029,-129],[-347,1039,-137],[-347,1281,-137],
    [-344,1313,-132],[-341,1324,-120],[-340,1331,-102],[-339,1333,0],
    [-340,1331,101],[-342,1325,119],[-344,1313,132],[-347,1281,137],
    [-347,1038,137],[-344,1032,130]];
  cord(border,7,edge,cloth);
  cord(border.map(([x,y,z])=>[x-5,y,z]),2.5,steel,metal);
  for(const s of sides){
    box(-343,1334,58*s,23,14,25,ink,coated);
    cord([[-346,1337,59*s],[-368,1317,s*67],[-376,1283,63*s],
      [-372,1279,51*s],[-363,1311,48*s],[-346,1337,59*s]],4,orange,cloth);
  }
  const lid=[face(1020,-344,91,12),face(1029,-361,112,12,10),face(1041,-369,126,15,11),
    face(1090,-373,128,16,3),face(1178,-377,127,14),face(1267,-373,128,16,-3),
    face(1295,-368,122,15,-9),face(1307,-358,112,12,-6),face(1310,-344,97,9)];
  loft(lid,cream,cloth,false);
  for(const j of [2,6])cord(lid[j],3,teal,cloth);
  for(const s of sides){
    const i=s>0?0:16;
    cord(lid.slice(1,-1).map(r=>r[i]),4,teal,cloth);
    const h=s>0?1281:1058;
    const band=dy=>face(h+dy,-377,113,13,-4*s);
    loft([band(-9),band(9)],orange,cloth,false);
    cord(band(0).slice(3,-3),3,tape,cloth);
  }
  // Sew the original pulse motif directly to the lid. Follow its
  // curvature at every turn and keep the orange thread matte.
  const pulse=[[-109,1178],[-64,1178],[-51,1193],[-34,1244],[-28,1243],
    [1,1126],[8,1126],[30,1197],[38,1197],[56,1178],[106,1178]];
  const ecg=dy=>pulse.map(([z,h])=>[-381+14*(z/127)**2,h+dy,z]);
  loft([ecg(7),ecg(-7)],orange,cloth,false);
  cord(ecg(0),3.7,signal,cloth);
  // Lower two pull tabs have different rib counts for identification.
  for(const s of sides){
    const z=79*s;
    box(-374,1100,z,8,45,41,teal,cloth);
    cord([[-376,1118,z],[-389,1104,z],[-385,1085,z],[-374,1080,z]],4,edge,cloth,27);
    for(const offset of s>0?[-6,6]:[0])box(-392,1102,z+offset,3,19,4,tape);
  }
  if(!floor)harness(tools,loaded,{y:1347,z:102,anchor:1049,width:54,pad:13,edge,band:cream,accent:orange});
}

function wader(tools,loaded,floor){
  const {loft,oval,box,cord,clip,stud}=tools;
  const pine='#3e7167',green='#366860',edge='#1d3d3e',trim='#849989',
    yellow='#cd9633',sun='#e1ad40',seam='#785224';
  // Tapered dry bag with welded seams. Centre folds tighten below the
  // rolled mouth, while the rubber heel flares across the base.
  const shell=bend([[917,18,61],[924,67,94],[941,93,119],[978,98,128],[993,93,130],
    [1018,95,127],[1066,98,123],[1124,93,128],[1177,88,129],[1210,91,131],
    [1244,83,133],[1262,81,129],[1278,85,134],[1294,75,129],[1312,69,137],
    [1335,53,135],[1345,21,125]].map(([y,r,w])=>oval(y,-221,r,w,.62,0,24)),3);
  loft(shell.slice(0,5),edge,rubber);
  loft(shell.slice(4),pine,coated);
  cord(shell[2],4,ink,rubber);
  cord(shell[4],6,edge,coated);
  // Across the Z axis the roll is pinched at the two retaining bands.
  // Its ends taper back onto themselves and carry a rolled spiral.
  const section=(z,f)=>span(20,t=>{
    const a=-2*Math.PI*t;
    return [-224+72*f*Math.cos(a),1344+52*f*Math.sin(a)+3*Math.cos(z*.049),z];
  });
  const roll=[[-161,.08],[-160,.73],[-153,.9],[-138,1],[-108,.99],[-95,.88],[-78,.88],
    [-66,.99],[-26,1.03],[12,1.07],[61,1],[78,.89],[96,.88],[109,.98],[139,.98],
    [154,.91],[161,.76],[162,.09]].map(a=>section(...a));
  loft(roll,sun,coated);
  cord(roll.slice(2,-2).map(r=>r[9]),4,yellow,coated);
  for(const s of sides){
    const spiral=span(25,t=>{
      const a=t*3*Math.PI,r=1-t*.91;
      return [-224+49*r*Math.cos(a),1342+35*r*Math.sin(a),s*162];
    });
    cord(spiral,3,seam,coated);
    const loop=section(s*87,.94);
    cord(loop,5,edge,cloth,28);
    clip(-298,1341,s*87,-1);
    cord([[-295,1334,87*s],[-293,1290,92*s],[-283,1255,91*s]],5,ink,cloth,24);
    // Reinforced end pockets. The right holds a bottle, the left is
    // drawn shut with an elastic keeper and cord lock.
    const side=[[962,38,14],[971,60,22],[988,68,29],[1036,72,33],[1087,71,33],
      [1114,64,32],[1122,61,30],[1126,56,25]]
      .map(([y,d,w])=>oval(y,-218,d,w,.81,s*126,16));
    loft(side,edge);
    cord(side[5],6,ink);
    for(const a of [-1,0,1]){
      const path=[[981,-204+a*17,151],[1016,-221+a*21,159],
        [1066,-202+a*21,158],[1109,-223+a*20,156]];
      cord(path.map(([y,x,z])=>[x,y,s*z]),2,trim,cloth);
    }
    if(s>0){
      const flask=[[1100,32],[1147,32],[1159,30],[1168,20],[1179,20]]
        .map(([y,r])=>oval(y,-218,r,r,.92,126,16));
      loft(flask,'#829293',metal);
      loft([1172,1176,1193,1196].map((h,j)=>oval(h,-218,j===3?2:23,j===3?2:23,1,126,16)),ink,rubber);
      cord(oval(1179,-218,23,23,1,126,16),2.2,yellow);
    }else{
      cord(side[6],3,yellow,cloth);
      cord([[-231,1119,-158],[-239,1073,-165],[-249,1059,-167],[-256,1085,-151],
        [-249,1117,-153]],2.6,yellow,cloth);
      box(-234,1119,-161,22,13,14,ink,rubber);
    }
  }
  // Waterproof pocket. Its rounded welded edge surrounds a shallow,
  // arched zip and an asymmetric pull tab under the top flap.
  const gusset=[[986,-292,12,72],[1002,-306,25,94],[1042,-308,31,106],
    [1176,-309,30,108],[1210,-300,32,102],[1232,-294,27,86],[1247,-291,14,59]]
    .map(r=>oval(...r,.49,0,20));
  loft(gusset,green,coated);
  cord(gusset[1],4,edge,coated);
  const zip=face(1097,-344,96,11,7);
  cord(zip,8,edge,rubber);
  cord(zip.map(([x,y,z])=>[x-5,y,z]),3,trim,coated);
  box(-344,1102,78,11,17,21,ink,metal);
  cord([[-349,1102,78],[-355,1082,89],[-353,1062,81],[-349,1085,73],[-349,1102,78]],3,sun,cloth);
  // Twin load straps run from the rolled top into a central release.
  for(const s of sides){
    const path=[[-282,1292,91],[-301,1259,82],[-317,1228,62],
      [-340,1191,35],[-347,1164,14]].map(([x,y,z])=>[x,y,s*z]);
    cord(path,5,edge,cloth,27);
    cord(path.map(([x,y,z])=>[x-4,y,z]),3,'#36544a',cloth,17);
    // Low-profile raised drainage ribs.
    for(const y of [1021,1038,1055]){
      const rib=span(6,t=>[-341+9*t*t,y+14*t*t,t*s*70]);
      cord(rib,3.6,yellow,coated);
    }
  }
  cord([[-336,1113,0],[-344,1131,0],[-345,1164,0]],5,edge,cloth,33);
  clip(-354,1158,0,-1);
  box(-365,1158,0,5,11,19,sun,coated);
  if(!floor)harness(tools,loaded,{y:1324,z:94,anchor:975,width:48,pad:11,edge,band:pine,accent:sun});
}

export const quiverBuilders={'bag-quiver':scrapper,'bag-aid':hearth,'bag-wader':wader};
export const quiverItem=id=>Object.hasOwn(quiverBuilders,id);
