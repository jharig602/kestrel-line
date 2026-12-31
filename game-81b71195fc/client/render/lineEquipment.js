// Cloth field equipment, authored in the operator's bind space (mm).
// X points forward. Curves run around the actual body, not the camera.
const cloth=.92, brass=.35, rubber=.86, leather=.68;
const strap='#34352f', buckle='#91826a', iron='#353e3f';
const tau=Math.PI*2, sides=[-1,1];
const span=(n,f)=>Array.from({length:n+1},(_,j)=>f(j/n));

// A broken ridge of fabric between each pair of points where a strap
// pulls tight. Dips and rises alter the normal when lighting changes.
function crumple(rings,depth) {
  return rings.map((row,i)=>row.map(([x,y,z],j)=>{
    const a=tau*j/(row.length-1);
    const pinch=Math.sin(8*a+i*.61+.27*Math.sin(5*a))*depth;
    const crease=Math.sin(3*a+i*.93)*depth;
    return [x+pinch*Math.cos(a),y+crease,z+pinch*Math.sin(a)];
  }));
}

function linePack({loft,oval,box,cord,stud,clip,b},armoured,floor){
  const navy='#314454',slate='#49626a',binding='#242f36',faded='#7d8c89',rust='#c86e35';
  // Long rucksack. The bottom reinforcement wraps the corners, then
  // yields to a gathered body, pulled inward at the two webbing belts.
  const sack=[[904,-248,24,65],[918,-244,93,137],[938,-244,114,156],
    [969,-245,116,163],[1002,-247,118,162],[1042,-245,112,161],
    [1116,-247,114,163],[1178,-251,116,157],[1221,-251,107,150],
    [1269,-255,118,164],[1312,-253,113,165],[1346,-247,98,159],
    [1370,-240,87,143],[1381,-232,33,115],[1382,-232,.5,2]];
  const rows=crumple(sack.map(v=>oval(...v,.53,0,28)),3.25);
  loft(rows.slice(0,4),binding);
  loft(rows.slice(3),navy);
  cord(rows[3],3,slate,cloth);
  const panel=[[991,-347,12,107],[1005,-355,32,122],[1039,-359,38,127],
    [1120,-358,33,129],[1171,-350,29,124],[1187,-343,16,114]];
  const layers=crumple(panel.map(row=>oval(...row,.46,0,24)),2);
  loft(layers,slate);
  loft([layers[4],layers[5],oval(1192,-344,5,107,.61,0,24)],binding);
  // Storm flap keeps the upper compartment dry. A short handle sits
  // between the compression straps. The ends tuck under its binding.
  const storm=(y,x,w,sag)=>span(20,t=>{
    const q=1-t*2;
    return [x+28*q*q+2*Math.sin(8*q),y+sag*q*q,w*q];
  });
  const hood=[[1217,-351,134,21],[1219,-375,142,22],[1237,-381,144,19],
    [1273,-380,147,12],[1314,-370,142,5],[1349,-339,129,0],[1358,-311,117,0]];
  loft(hood.map(v=>storm(...v)),navy);
  cord(storm(1226,-379,145,19),3,slate,cloth);
  cord([[-365,1300,-66],[-382,1293,-54],[-395,1301,-47],[-399,1306,0],
    [-396,1302,41],[-383,1296,55],[-364,1301,66]],6,binding,cloth);
  for(const s of sides){
    box(-381,1284,s*53,9,34,21,binding);
    stud(-388,1281,s*53,6,9,9,buckle);
  }
  // Bound U opening with a visible twin zipper and pulls.
  const edge=[[-384,1004,-92],[-395,1051,-98],[-386,1137,-104],[-377,1164,-88],
    [-382,1174,-39],[-382,1176,38],[-377,1167,89],[-387,1133,106],
    [-393,1043,101],[-380,1007,87]];
  cord(edge,5,binding);
  cord(edge.map(([x,y,z])=>[x-4,y,z]),2,faded,cloth);
  for(const s of sides){
    cord([[-385,1174,s*16],[-397,1163,s*18],[-399,1139,s*23]],3,strap);
    box(-399,1138,s*23,7,24,10,rust,rubber);
    // A side sleeve bulges where it carries the flask on one side.
    const sleeve=[[961,-235,39,20],[974,-249,76,31],[1001,-248,87,36],
      [1106,-247,80,32],[1147,-247,82,33],[1157,-245,74,26]];
    const pocket=crumple(sleeve.map(row=>oval(...row,.62,s*161,18)),3);
    loft(pocket.slice(0,5),navy);
    loft(pocket.slice(4),binding);
    for(const h of [1023,1111])cord([[-324,h,166*s],[-285,h+6,193*s],
      [-228,h+4,198*s],[-179,h-6,186*s],[-143,h-12,132*s]],7,binding,cloth);
    if(s>0){
      loft([[1110,43],[1161,43],[1193,43],[1202,26],[1210,18]].map(([y,r])=>
        oval(y,-250,r,r*.77,.95,166,18)),faded,brass);
      loft([[1207,25],[1226,25],[1228,.5]].map(([y,r])=>oval(y,-250,r,r,.95,166,18)),iron,rubber);
    }
    const z=s*111;
    cord([[-346,938,z],[-372,980,z],[-389,1049,z],[-376,1148,z],[-365,1207,z],
      [-372,1287,z],[-346,1341,z]],6,binding,cloth,31);
    clip(-380,1204,z,-1);
    cord([[-376,1241,z],[-382,1271,z],[-378,1291,z]],4,slate,cloth,17);
    stud(-382,1263,z,7,11,11,buckle);
  }
  // Diagonal reflective pair and narrow bar-tacks across the front.
  for(const y of [1065,1089]){
    cord([[-392,y-16,-41],[-399,y,0],[-392,y+16,41]],5,rust,cloth);
  }
  // A canvas roll across the lid, pinched by the two load straps. Its
  // spiralled end seam follows the actual fabric edge on each side.
  const khaki='#a1875e',selvedge='#69563e';
  const roll=(z,r)=>span(24,t=>{
    const a=-tau*t,w=r*(1+.035*Math.sin(6*a+z*.01));
    return [-261+w*Math.cos(a),1397+.89*w*Math.sin(a)+.00022*z*z,z];
  });
  const sections=[[-202,.7],[-202,42],[-199,62],[-183,69],[-127,64],[-105,58],[-82,64],
    [-14,66],[73,65],[105,58],[137,65],[181,68],[200,59],[201,39],[201,.7]];
  loft(sections.map(row=>roll(...row)),khaki);
  for(const s of sides){
    cord(span(28,t=>[-261+(9+t*44)*Math.cos(11*t),1405+(8+t*40)*Math.sin(11*t),s*202]),3,selvedge,cloth);
    const ring=roll(105*s,66);
    loft([roll(91*s,65),ring,roll(119*s,65)].sort((a,c)=>a[0][2]-c[0][2]),binding);
    cord([[-372,1294,s*105],[-364,1330,s*105],[-324,1403,s*105]],5,binding,cloth,27);
    cord([[-195,1403,s*105],[-157,1350,s*105],[-141,1301,s*105]],6,binding,cloth,27);
  }
  if(floor)return;
  // Both harness halves run from the reinforced top to the waist anchors.
  // Shift the body of the pack, keeping contact at the shoulder and sides.
  const d=armoured?46:0;
  for(let k=0;k<b.p.length;k+=3)b.p[k]-=d;
  for(const s of sides) {
    const route=[[-185-d,1274,119],[-151-d,1323,121],[-99-d*.6,1369,119],
      [-62,1404,125],[-19,1416,126],[35,1413,121],[83,1381,113],[116,1341,113],
      [130,1285,124],[139,1217,141],[110,1163,160],[68,1122,177],[21,1081,187],
      [-88,1026,152],[-152-d,1001,147],[-187-d,984,120]];
    const path=route.map(([x,y,z],i)=>{
      if(armoured&&i>=3&&i<=7)y+=24;
      if(armoured&&i>=7&&i<=11)x+=[14,42,46,34,17][i-7];
      if(armoured&&i>=9&&i<=13)z+=16;
      return [x,y,z*s];
    });
    cord(path,9,binding,cloth,49);
    cord(path.slice(1,11).map(([x,y,z],i)=>[x+Math.sign(x)*8,y+(i<7?7:0),z]),6,slate,cloth,36);
    const [x,y,z]=path[8];
    clip(x+12,y,z);
    box(x+18,y+26,z,9,13,31,rust);
  }
}

function workRig({loft,oval,box,cord,stud,b},armoured,floor){
  const canvas='#a28054',fold='#88704b',hem='#523f2e',trim='#bba070',hide='#68412c';
  // Short canvas bib with a scooped neck, closer to the chest than a
  // rigid plate. The lower stays meet a broad adjustable belt.
  const bib=[[993,125,154],[1004,153,184],[1063,151,192],[1103,148,190],
    [1175,151,189],[1241,153,182],[1286,153,153],[1327,143,134],[1342,128,119]];
  const rows=crumple(bib.map(([h,x,w])=>oval(h,0,x,w,.61,0,28).map(([u,y,z])=>
    [u,y-(h>1285?(h-1285)*.54*(1-Math.min(1,z*z/13924)):0),z])),2.3);
  loft(rows,canvas);
  cord(rows.at(-1),5,hem,cloth);
  for(const s of sides){
    const belt=[[-126,1252,100],[-116,1327,107],[-82,1377,117],[-45,1409,125],
      [-12,1415,126],[31,1409,121],[77,1384,114],[117,1342,103],[138,1283,103],[146,1243,106]];
    const path=belt.map(([x,h,z])=>[x,h,z*s]);
    cord(path,10,hem,cloth,64);
    cord(path.slice(1,-1).map(([x,y,z])=>[x+Math.sign(x)*6,y+9,z]),7,fold,cloth,53);
    cord(path.slice(6).map(([x,y,z])=>[x+10,y+5,z]),5,hide,leather,39);
    box(151,1305,s*103,12,36,49,buckle,brass);
    box(158,1305,s*103,5,23,37,hem);
    for(const y of [1281,1264])stud(158,y,s*103,8,10,10,buckle);
    // Two broad stitched pouches. Curved bellows expand toward the
    // opening, with a buttoned flap on the left and tool loops on right.
    const pouch=[[1053,144,16,54],[1062,155,31,65],[1082,157,40,69],
      [1163,158,38,69],[1188,154,37,67],[1195,154,24,61]];
    const shell=crumple(pouch.map(row=>oval(...row,.48,s*74,18)),2);
    loft(shell,fold);
    cord(shell[4],4,trim,cloth);
    if(s>0){
      const flap=span(4,u=>span(16,v=>{
        const t=v*2-1;
        return [204-18*t*t-48*u**5,1122+85*u+25*t*t*(1-u),74+t*69];
      }));
      loft(flap,canvas,cloth,false);
      cord(flap[0],3,hem,cloth);
      cord([[202,1082,74],[209,1137,74],[203,1184,74],[164,1208,74]],4,hide,leather,24);
      stud(213,1117,74,6,15,15,buckle);
    }else{
      for(let j=0;j<3;j++){
        const z=-42-31*j,x=198-(j===2?6:0),h=1219+j*13;
        const item=['#d49543',iron,'#96502f'][j];
        loft([[1144,10],[h-14,10],[h,8],[h+.4,1]].map(([y,r])=>oval(y,x,r,r,.82,z,10)),item,j===1?brass:leather);
        const ferrule=j===0 ? [[h-13,11],[h+1,11],[h+1.5,1]] :
          j===1 ? [[h-5,12],[h+4,12],[h+8,7],[h+8.1,1]] : [[h-11,11],[h-6,11]];
        loft(ferrule.map(([y,r])=>oval(y,x,r,r,.88,z,10)),j===2?hem:buckle,brass);
        if(j===1)box(x+11,h-19,z,5,42,5,'#ada991',brass);
        for(const y of [1124,1167])cord([[x-6,y,z+16],[x+9,y,z+11],[x+13,y,z],
          [x+9,y,z-11],[x-6,y,z-16]],7,hide,leather);
      }
    }
    cord([[119,1034,131*s],[137,1117,145*s],[134,1198,145*s],[132,1245,128*s]],3,hem,cloth);
  }
  // Corded shoulder patch and a sewn-on label. Both follow the
  // chest curve. Set the ID tab just above the left breast pocket.
  const patch=(h,x,w)=>span(12,t=>{
    const z=22+w*t;
    return [x-.00135*z*z,h+3*t,z];
  });
  loft([patch(1213,150,71),patch(1216,157,75),patch(1260,157,73),
    patch(1266,151,70)],hem,cloth,false);
  for(const y of [1228,1247])cord(patch(y,158,64),3.8,trim,cloth);
  const waist=[[996,144,172],[1002,159,193],[1048,159,196],[1052,149,186]];
  loft(waist.map(([h,x,w])=>oval(h,0,x,w,.61,0,28)),hem);
  for(const h of [1008,1042])cord(oval(h,0,160,196,.61,0,28),2,trim,cloth);
  box(163,1025,0,10,44,71,buckle,brass);
  box(171,1025,0,9,30,52,hide,leather);
  for(const s of sides)stud(177,1026,18*s,6,9,9,buckle);
  cord([[153,1052,0],[154,1159,0],[158,1267,0],[142,1311,0]],4,hem,cloth);
  for(const h of [1217,1254,1286])stud(162,h,0,8,12,12,buckle);
  if(floor)for(let i=0;i<b.p.length;i+=3)if(b.p[i]<100)b.p[i]=100+(b.p[i]-100)*.21;
}

function cottonLiner({loft,cord,stud},armoured,floor) {
  const dye='#947755',binding='#544330',piping='#bfa783',lap='#7b5e42';
  // The bound edge clears the goggle seal, descends behind the temple
  // then flares over the nape. Leave the ear mounts accessible.
  function rim(a,dy=0,dr=0){
    const q=Math.cos(a),r=Math.sin(a);
    const y=1549+65*Math.tanh(3.5*(q+.19))+4*q+3*Math.cos(4*a);
    return [1+(113+dr)*q,y+dy,(98+dr)*r];
  }
  const ring=(dy,r)=>span(40,t=>rim(t*tau,dy,r));
  const edge=[ring(6,-9),ring(0,-2),ring(1,3),ring(10,5),ring(17,3)];
  loft(edge,binding);
  cord(ring(7,5),1.85,piping,cloth);
  // The cotton is sewn into six slightly raised gores. Their darts
  // gather at the top slightly behind centre. Close the crown by hand.
  const point=(a,x,y,z,fold)=>{
    const rise=Math.sin(3*a)**2*fold+1.3*Math.sin(9*a+.021*y);
    return [1+(x+rise)*Math.cos(a),y+(Math.cos(6*a)-1)*fold*.29,
      (z+rise)*Math.sin(a)];
  };
  const sizes=[[113,1654,99,3],[102,1671,93,3],[84,1687,81,4],[61,1699,65,4],
    [39,1707,43,3],[17,1710,19,1.2],[1.9,1710.2,2,.15]];
  const dome=sizes.map(size=>span(40,t=>point(t*tau,...size)));
  const side=span(3,t=>span(40,u=>{
    const a=u*tau,q=.16+t*.72,p=rim(a,17,3);
    const flare=5*Math.sin(Math.PI*q)*(1-Math.cos(a))*.5;
    return p.map((v,j)=>(1-q)*v+q*dome[0][Math.round(u*40)][j]+(j===0?Math.cos(a):j===2?Math.sin(a):0)*flare);
  }));
  loft([edge[4],...side,...dome],dye);
  // Double-stitched crown darts with a gathered centre button.
  for(let j=0;j<6;j++){
    const a=(j+.5)*tau/6;
    const path=[rim(a,12,5),...sizes.slice(0,-1).map(size=>point(a,...size)),[1,1710,0]];
    cord(path,2.7,lap,cloth);
    cord(path.slice(0,-1).map(([x,y,z])=>[x-3*Math.sin(a),y+1,z+3*Math.cos(a)]),1.2,piping,cloth);
  }
  stud(1,1710,0,24,8,23,lap,cloth);
  // Doubled brow and two lines of stitching across the forehead.
  const fold=(dy,r)=>span(20,t=>rim((2*t-1)*1.42,dy,r));
  loft([fold(7,1),fold(9,7),fold(14,10),fold(25,5),fold(25,-3)],lap,cloth,false);
  cord(fold(13,10),1.9,piping,cloth);
  cord(fold(20,8),1.4,piping,cloth);
  for(const s of sides){
    const seam=span(18,u=>rim(s*(1.37+u*1.77),31,4));
    cord(seam,2.4,binding,cloth);
    for(const v of [.62,.74]){
      const [x,y,z]=rim(s*(1.37+v*1.77),54,8);
      stud(x,y,z,13,13,12,buckle);
      stud(x-3,y,z+2*s,9,9,9,strap,rubber);
    }
  }
  // Anchor each reinforcing seam to the actual gathered rings so
  // that its upper end meets the crown, including at the silhouette.
  const occiput=[edge[3],edge[4],...side,dome[0]];
  for(const s of sides){
    const panel=occiput.map((ringRow,i)=>{
      const j=12+Math.floor(i*.5);
      return ringRow[s>0?j:40-j];
    });
    cord(panel,2.2,lap,cloth);
  }
  if(floor){
    // Fit soft ear panels with rolled cuffs only off the head. The worn
    // cap's lower rim sits over the hearing protection.
    for(const s of sides){
      const leaf=span(6,t=>span(14,u=>{
        const v=u*2-1;
        return [-21+v*(40+t*9),1498+116*t+27*v*v*(1-t),s*(91+8*t-11*v*v)];
      }));
      loft(s===1?leaf.slice().reverse():leaf,lap,cloth,false);
      cord(leaf[0],4,binding,cloth);
      stud(-21,1526,94*s,14,14,9,buckle);
    }
  }
}

export const lineBuilders={'bag-line':linePack,'rig-canvas':workRig,'helm-liner':cottonLiner};
export const lineItem=id=>Object.hasOwn(lineBuilders,id);
