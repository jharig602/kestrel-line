// Heavy protective kit and the postal satchel. Units are bind-space mm,
// +X forward, sampled by the same mesh builder as standard patrol gear.
const fabric=.92, rubber=.86, shell=.73, metal=.35, glass=.11;
const black='#1c2428', web='#343c3c', buckle='#5f655b', pewter='#999990', brass='#af8851';
const sides=[-1,1], tau=Math.PI*2;
const span=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));

// A wrapped plate, with an eased shoulder on each end. The same stitched
// outline can be used for a long zip or for separate padded segments.
function pad(loft,rows,dye,kind=fabric){
  loft(rows.map(([h,x,w,lift=0])=>span(16,t=>{
    const q=t*2-1;
    return [x-.00151*w*w*q*q,h+lift*q*q,w*q];
  })),dye,kind,false);
}

function linesman({loft,oval,cord,box,stud,clip,b},armoured,floor) {
  const blue='#415361',front='#475e68',binding='#242f36',tape='#62767a',marker='#d4a455';
  // The front extends below the ribs, with three overlapping padded
  // sections over the stomach. Its soft perimeter wraps around the sides.
  const rows=[[889,81,91],[898,144,145],[911,157,177],[927,164,186],[953,163,188],[967,162,184],[1036,155,181],
    [1130,157,184],[1222,160,185],[1268,161,183],[1304,153,167],[1328,145,152],
    [1344,135,127],[1349,117,106]];
  loft(rows.map(([h,x,z])=>oval(h,-1,x,z,.7,0,24)),blue);
  for(const h of [926,987,1048]){
    pad(loft,[[h-32,146,116,7],[h-27,166,130,6],[h-14,173,135,2],[h+17,174,136,-4],
      [h+29,166,133,-6],[h+33,151,129,-6]],front);
    cord(span(14,t=>{
      const q=2*t-1;return [171-27*q*q,h-21+5*q*q,131*q];
    }),3,binding);
  }
  pad(loft,[[1070,149,118],[1077,170,132],[1091,179,142],[1228,180,146],
    [1269,178,133],[1309,165,101],[1320,149,91]],binding);
  pad(loft,[[1084,161,123],[1094,181,134],[1192,185,138],[1234,184,137],
    [1266,181,126],[1306,168,94],[1312,148,86]],front);
  // Back yoke seats both shoulder belts on the carrier above the pack.
  const back=(y,x,w)=>span(16,t=>[x+27*(1-2*t)**2,y,(1-2*t)*w]);
  loft([back(1187,-146,131),back(1213,-169,141),back(1282,-169,138),
    back(1338,-157,115),back(1357,-121,97)],blue);
  cord(back(1314,-165,104),4,binding);
  // Padded upper straps and woven binding pass over the shoulder caps.
  for(const s of sides) {
    const suspender=[[-132,1247,102*s],[-151,1284,105*s],[-131,1333,111*s],[-78,1392,122*s],
      [-40,1423,124*s],[18,1426,125*s],[72,1402,123*s],[111,1366,114*s],
      [137,1306,108*s],[152,1256,95*s]];
    cord(suspender,16,blue,fabric,77);
    cord(suspender.slice(1,-1).map(([x,y,z])=>[x+Math.sign(x)*8,y+11,z]),8,binding,fabric,53);
    cord(suspender.slice(3,8).map(([x,y,z])=>[x+Math.sign(x)*12,y+17,z]),5,tape,fabric,29);
    clip(153,1316,109*s);
    box(151,1344,110*s,10,12,44,marker);
    const seam=[[129,909,108],[141,963,142],[150,1076,139],[151,1226,147],
      [146,1262,132],[142,1307,98],[132,1342,95]];
    cord(seam.map(([x,y,z])=>[x,y,z*s]),5,black);
    for(const h of [1025,1114,1203]){
      const rib=[[-117,h,149*s],[-46,h,187*s],[33,h,189*s],[112,h,157*s]];
      for(const dy of [-8,0,8])cord(rib.map(([x,y,z])=>[x,y+dy,z]),5,binding,fabric);
    }
    // Bellows pockets with individual folded flaps and snap straps.
    for(const j of [0,1]){
      const z=s*(42+j*72),x=j?174:192,y=j?1115:1127;
      loft([[y-74,x,12,25],[y-69,x,29,33],[y-54,x,34,34],[y+39,x,32,34],
        [y+52,x,26,32],[y+58,x,9,28]].map(r=>oval(...r,.39,z,12)),blue);
      loft([[y+3,x+5,27,33],[y+9,x+4,35,36],[y+44,x+2,34,36],
        [y+59,x,26,32],[y+60,x,3,29]].map(r=>oval(...r,.46,z,12)),tape);
      box(x+36,y-4,z,7,59,20,binding);
      stud(x+41,y-22,z,6,13,13,pewter);
    }
  }
  // Centre closure, ID panel and reflective marker. A lead runs
  // from the back shoulder to the press-to-talk unit on the outer plate.
  cord([[149,896,0],[178,933,0],[179,1041,0],[174,1082,0],[190,1248,0],[158,1316,0]],6,black);
  box(188,1224,34,14,49,112,web,rubber);
  for(const dz of [-37,-10,17])box(197,1224,35+dz,6,21,20,marker);
  box(198,1224,77,6,21,11,'#c2b694');
  box(174,1240,-90,43,85,68,black,rubber);
  for(let i=-2;i<=2;i++)box(197,1249+i*9,-90,6,4,51,buckle,metal);
  box(198,1213,-90,7,11,22,'#bd6d3d',rubber);
  cord([[172,1281,-90],[152,1340,-89],[126,1372,-95],[60,1420,-119],
    [15,1444,-121],[-61,1424,-117],[-146,1309,-87]],6,black);
  // Collapse the empty sides without changing the front plate relief.
  if(floor)for(let i=0;i<b.p.length;i+=3)if(b.p[i]<125)b.p[i]=125+(b.p[i]-125)*.225;
}

function postSling({loft,oval,box,stud,cord,b},armoured,floor) {
  const canvas='#995f3e',leather='#59392a',trim='#3c3027',piping='#b4966c',tobacco='#774c31';
  // A soft-sided horizontal mail satchel. The sling bears on one
  // shoulder. It crosses the chest and returns beneath the opposite arm.
  const layers=[[986,-200,6,73],[993,-199,53,138],[1005,-199,69,158],
    [1031,-196,75,167],[1117,-194,70,171],[1167,-192,66,166],
    [1198,-190,61,162],[1223,-189,50,144],[1231,-186,24,105],[1232,-186,3,18]];
  const hull=layers.map(([h,x,r,z])=>oval(h,x,r,z,.48,0,24));
  loft(hull.slice(0,4),leather,.62);
  loft(hull.slice(3),canvas);
  // The flap rolls over the mouth, leaving the lower envelope point
  // forward of the pocket. Row order faces the outside of the pack.
  const flap=(y,x,w,sag)=>span(24,u=>{
    const t=1-2*u;
    return [x+18*t*t,y+sag*Math.abs(t)**1.45+.7*Math.sin(11*t),t*w];
  });
  const cover=[[1071,-268,147,32],[1076,-278,153,32],[1098,-280,157,26],
    [1151,-273,160,8],[1196,-260,159,0],[1223,-242,149,0],[1238,-215,142,0],
    [1240,-185,129,0],[1227,-160,118,0]];
  loft(cover.map(row=>flap(...row)),tobacco);
  cord(flap(1074,-277,152,32),5,trim);
  cord(flap(1086,-280,147,30),2,piping,fabric);
  // Sewn leather corner patches and two independent brass roller clasps.
  for(const s of sides){
    const z=99*s;
    const strap=[[-248,1014,z],[-267,1039,z],[-272,1102,z],[-269,1150,z],
      [-257,1195,z],[-249,1214,z],[-218,1236,z]];
    cord(strap,5,leather,.63,31);
    for(const dy of [-15,15])box(-279,1093+dy,z,7,6,44,brass,metal);
    for(const dz of [-19,19])box(-279,1093,z+dz,7,35,6,brass,metal);
    box(-282,1097,z,6,24,4,brass,metal);
    for(const h of [1119,1134])stud(-274,h,z,5,6,6,trim,rubber);
    stud(-266,1053,z,8,12,12,brass);
    cord([[-139,1032,154*s],[-159,1098,173*s],[-160,1199,161*s],[-188,1215,157*s]],6,leather,.68,25);
    cord([[-249,1018,145*s],[-257,1068,151*s],[-248,1140,159*s],[-236,1206,152*s],
      [-212,1230,139*s]],3,trim);
    stud(-194,1198,166*s,25,25,10,brass);
  }
  // Ivory postal chevron in weathered cloth and a folded pull handle.
  box(-277,1154,0,7,54,120,leather);
  for(const s of sides){
    cord([[-262,1015,97*s],[-268,1029,116*s],[-262,1050,135*s],[-255,1066,148*s]],6,leather,.62,21);
    stud(-264,1049,134*s,8,9,9,brass);
    cord([[-281,1132,55*s],[-281,1176,55*s],[-281,1176,0]],1.7,piping,fabric);
  }
  for(const s of sides){
    cord([[-283,1168,49*s],[-284,1144,0]],5,piping,fabric);
    cord([[-186,1224,59*s],[-190,1255,53*s],[-191,1262,39*s],[-193,1262,0]],8,trim,.64);
  }
  // A single continuous belt feeds both side rings. Flatten it behind
  // the bag on the ground. Compensate for the carrier over the torso.
  const loaded=armoured?49:0;
  const path=floor
    ? [[-184,1198,161],[-149,1246,176],[-120,1283,112],[-114,1267,24],
      [-112,1191,-82],[-124,1113,-162],[-187,1183,-165]]
    : [[-195,1197,161],[-172,1284,157],[-133,1353,139],[-76,1402,121],
      [-28,1421,120],[12,1423,118],[77,1391,97],[123,1351,83],[142,1287,48],
      [148,1244,-3],[145,1196,-65],[119,1143,-128],[61,1111,-178],
      [-14,1100,-191],[-95,1117,-178],[-187,1185,-163]];
  if(!floor&&armoured)for(const [i,p] of path.entries()){
    if(i<4||i>13)p[0]-=loaded*Math.min(1,Math.abs(p[0])/123);
    if(i>=3&&i<=7)p[1]+=26;
    if(i>=7&&i<=12)p[0]+=[31,56,61,93,99,44][i-7];
    if(i>=11&&i<=14)p[2]-=20;
  }
  // Offset only the bag body, leaving the belt fitted to the shoulders.
  if(!floor)for(let i=0;i<b.p.length;i+=3)b.p[i]-=loaded;
  cord(path,6,trim,fabric,47);
  cord(path.map(([x,y,z])=>[x+Math.sign(x)*5,y+3,z]),3,tobacco,fabric,33);
  if(!floor){
    const [x,y,z]=path[8];
    box(x+9,y,z,11,34,49,brass,metal);
    box(x+15,y,z,5,24,37,trim,rubber);
  }
}

function breaker({loft,cord,box,stud,oval},armoured,floor,clearOptics){
  const plate='#39434f',trim='#171f25',raised='#52616b',edge='#686f70';
  // Full cut ceramic shell, extended at the back to shield the neck.
  // The chin guard has its own lower profile and separate side pivots.
  const rim=(a,k,y)=>{
    const q=Math.cos(a),p=Math.sin(a);
    return [-5+(139+k)*q,1474+y+145*Math.max(0,q)**1.6+16*Math.max(0,-q),p*(125+k)];
  };
  const contour=(k,y)=>span(32,t=>rim(t*tau,k,y));
  const section=(y,w,h)=>oval(y,-5,w,h,.94,0,32);
  const band=[contour(-10,8),contour(-3,0),contour(2,3),contour(3,12)];
  loft(band,trim,rubber);
  const dome=[band.at(-1),section(1636,142,127),section(1659,137,123),
    section(1684,120,111),section(1706,94,91),section(1720,61,64),
    section(1726,34,39),section(1729,9,11),section(1729.5,.5,.5)];
  loft(dome,plate,shell);
  for(const side of sides) {
    const q=side;
    const strip=dome.slice(1,-2).map(row=>row[q<0?30:2]);
    const rear=dome.slice(0,-2).map(row=>row[q<0?18:14]).reverse();
    cord(strip.concat(rear).map(([x,y,z])=>[x*1.02,y+2,z]),4,raised,shell,15);
    const line=span(9,t=>rim(Math.PI+t*q*.81,4,31));
    cord(line,4,edge,.6);
  }
  // Wraparound smoked shield. The low roughness finish uses the same
  // lamps as the rest of the scene, with no painted reflection.
  if(!clearOptics){
    const lens=(u,t,k=0)=>{
      const a=u*1.39;
      return [6+(153+k)*Math.cos(a),1529+88*t+(t*6+6)*u*u,(132+k)*Math.sin(a)];
    };
    const row=(t,k=0)=>span(30,f=>lens(f*2-1,t,k));
    loft([row(-.08,-6),row(.21,-6),row(1.10,-6)],trim,rubber,false);
    loft(span(9,t=>row(.03+t*.95,1+7*Math.sin(Math.PI*t))),'#3f6072',glass,false);
    for(const t of [0,1]){
      cord(row(t),7,trim,rubber);
      cord(row(t,4),3,edge,metal);
    }
    loft([row(.97,-3),row(1.05,5),row(1.16,-1),row(1.23,-21)],plate,shell,false);
  }
  // Curved lower guard with rubber rim and recessed ventilation grille.
  const guard=(y,k,bow)=>span(24,u=>{
    const a=2*u-1;
    return [12+(154+k)*Math.cos(a*1.52),y+bow*a*a,(131+k)*Math.sin(a*1.52)];
  });
  loft([guard(1453,-18,34),guard(1455,-7,33),guard(1473,0,21),
    guard(1506,2,9),guard(1526,-3,0),guard(1532,-12,2)],plate,shell,false);
  cord(guard(1459,-6,31),6,trim,rubber);
  for(const y of [1476,1489,1502,1515]){
    cord(span(9,t=>{
      const q=2*t-1;
      return [168-9*q*q,y+2*q*q,q*43];
    }),4,trim,rubber);
  }
  for(const s of sides){
    // Hinge caps are round along the lateral axis.
    const disc=(d,r)=>span(16,t=>[32+Math.cos(t*tau)*r,1585-s*Math.sin(t*tau)*r,s*d]);
    loft([disc(109,39),disc(131,42),disc(140,37),disc(142,24)],trim,rubber);
    loft([disc(140,30),disc(147,25),disc(148,1)],raised,metal);
    stud(32,1585,148*s,23,23,9,pewter);
    box(32,1585,153*s,14,3,3,black,metal);
    cord([[22,1533,123*s],[43,1527,128*s],[86,1517,118*s],[117,1501,98*s],
      [144,1482,72*s],[146,1476,54*s]],6,raised,shell);
    stud(135,1490,s*84,11,11,9,pewter);
    for(const h of [1541,1555,1569]){
      cord([[-82,h,s*109],[-49,h+2,s*122],[-28,h+4,s*125]],3,trim,rubber);
    }
    stud(-54,1600,s*121,12,12,8,pewter);
  }
  // Small identifying relief on the crown, visible at aerial distance.
  box(-3,1728,0,58,6,40,'#262d32',rubber);
  for(const s of sides)box(-3,1732,s*9,39,4,8,'#bf8746',shell);
}

export const serviceBuilders={'rig-linesman':linesman,'bag-sling':postSling,'helm-breaker':breaker};
export const serviceItem=id=>Object.hasOwn(serviceBuilders,id);
