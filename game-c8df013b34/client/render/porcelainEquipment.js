// All equipment is in bind-pose millimetres. +X is forward and +Y up.
// A loose carrier folds in at the flexible sides with the plate face up.
import {switchyard,foundry,brakeman,rivet,trail} from './industrialHeadwear.js';
import {needleSoles} from './needleSoles.js';

export const porcelainBounds={
  'rig-porcelain':[.5615744,.5995344,.36],
  'helm-switchyard':[.45499441,.48558143,.36],
  'rig-pathfinder':[.67180377,.59004444,.36],
  'rig-stoker':[.65063441,.72947443,.36],
  'rig-sorter':[.5615744,.5812844,.36],
  'rig-underpass':[.5615744,.5995344,.36],
  'helm-foundry':[.40278479,.47101748,.36],
  'helm-brakeman':[.34227604,.43744963,.16518441],
  'helm-rivet':[.42669228,.45579243,.36],
  // The former alpha-tested contours used a 60-cell square. Omit
  // transparent padding while preserving the visible silhouette.
  'helm-patrol':[.806*49/60,.806*54/60,.32915963],
  'rig-revetment':[1.242*54/60,1.242*50/60,.24096455],
  'wear-needle-soles':[.806,.69605392,.22]
};
const sides=[-1,1],tau=Math.PI*2;
const fabric=.92,grip=.86,poly=.68,metal=.35;
const dark='#232725',steel='#95988d',brass='#b5945f';
const span=(n,f)=>Array.from({length:n+1},(_,j)=>f(j/n));
const front=(y,x,w,bow=20,z=0,lift=0)=>span(20,t=>{
  const s=2*t-1;return [x-bow*s*s,y+lift*s*s,z+w*s];
});
export function fold(b,factor){
  for(let i=0;i<b.p.length;i+=3)if(b.p[i]<119){
    b.p[i]=119+factor*(b.p[i]-119);
    const x=b.n[i]/factor,y=b.n[i+1],z=b.n[i+2],m=Math.hypot(x,y,z);
    b.n[i]=x/m;b.n[i+1]=y/m;b.n[i+2]=z/m;
  }
}
function cut({oval},sections,rough=2.6){
  return sections.map(([y,d,w,x=0],i)=>oval(y,x,d,w,.63,0,24).map(([x,y,z])=>
    [x+rough*Math.sin(.043*z+.8*i),y+.85*rough*Math.cos(.058*x+.045*z+.71*i),z]));
}
// Suspension straps double up over the shoulder and narrow around the
// collar. The back is visible where a loose vest folds onto its straps.
export function shoulders({cord,clip},web,edge,width,pad=11,z=116){
  for(const s of sides){
    const path=[[-140,1220,112],[-138,1314,113],[-111,1365,z],[-62,1400,z+6],
      [-13,1421,z+6],[30,1416,z+6],[82,1393,z],[119,1350,z-5],
      [139,1303,z-5],[151,1247,z-5],[149,1186,122]]
      .map(([x,y,a])=>[x,y,s*a]);
    cord(path,pad,edge,fabric,width);
    cord(path.slice(1,-1).map(([x,y,z],i)=>[x+Math.sign(x)*pad*.7,y+(i<6?pad*.78:0),z]),
      pad*.53,web,fabric,width*.74);
    clip(143+pad,1308,(z-5)*s);
  }
}
export function pocket({oval,loft,cord,box,stud},x,y,z,w,h,c,flap,binding,pop=brass,depth=27){
  const loop=(v,d,q)=>oval(y+v*h,x,d*depth,w*q,.49,z,12);
  const bag=[loop(-1,.55,.75),loop(-.91,.91,.93),loop(-.56,1,1),
    loop(.11,.96,.99),loop(.57,1,1),loop(.96,.89,.9),loop(1,.27,.72)];
  loft(bag,c);
  cord(bag[1],2.2,binding);
  const lid=[loop(.18,1.12,.98),loop(.36,1.14,1.04),loop(.86,1.09,1.01),loop(1.06,.91,.89),loop(1.09,.46,.77)];
  loft(lid,flap);
  cord(lid[0],2.9,binding,fabric);
  const p=x+depth;
  cord([[p-7,y+.97*h,z],[p+5,y+.68*h,z],[p+6,y+.19*h,z],[p+3,y-.49*h,z]],3,binding,fabric,17);
  box(p+5,y-.09*h,z,6,20,21,dark,grip);
  stud(p+9,y-.09*h,z,6,12,12,pop,metal);
}

function porcelain(t,loaded,floor){
  const {b,loft,oval,cord,box,stud}=t;
  const ash='#c0b9a3',ink='#304851',teal='#459b9b',strap='#41616a';
  const shell=cut(t,[[961,124,139],[971,152,173],[994,157,183],[1035,161,193],
    [1070,153,192],[1136,154,184],[1221,157,178],[1295,149,152],[1340,122,131],[1350,98,110]]);
  loft(shell,ink);
  cord(shell[1],6,strap,grip);
  shoulders(t,ash,ink,72,13,117);
  const cradle=[[996,129,142,21],[1015,171,158,25],[1052,181,155,30],[1194,181,148,28],
    [1246,183,137,23],[1282,179,126,22],[1312,166,101,16],[1324,145,98,14]].map(r=>front(...r));
  loft(cradle,ash,fabric,false);
  for(const k of [0,20])cord(cradle.map(a=>a[k]),6,strap,fabric);
  cord(cradle[6],4,ink,fabric);
  // Each ceramic insert follows the radius of the plate carrier. Its
  // smaller top bevel meets the neighbouring tile at a recessed joint.
  for(const j of [-1,0,1])for(let i=0;i<3;i++){
    const yc=1080+i*78,zc=j*81;
    const cap=(v,half,depth)=>span(12,u=>{
      const z=zc+(2*u-1)*half;
      return [181+depth-.00136*z*z-2.8*(2*u-1)**2,yc+v,z];
    });
    const plate=[cap(-37,28,-7),cap(-35,35,3),cap(-31,38,9),cap(-26,38,14),
      cap(-2,38,16),cap(28,38,14),cap(34,36,8),cap(37,30,-6)];
    loft(plate,i===2&&!j?ink:['#dedbca','#d2cebd','#e0ddcf'][i],poly,false);
    for(const k of [0,12])cord(plate.map(row=>row[k]),2.5,ash,grip);
    if(i===2&&j===0){
      for(const s of sides)cord([[198,1220,0],[196,1241,24*s]],4,teal,poly);
    }
  }
  for(const s of sides){
    for(const h of [1038,1072,1106]){
      cord([[120,h,146*s],[73,h,177*s],[-13,h,190*s],[-108,h,156*s]],6,strap,fabric,19);
    }
    box(166,1282,106*s,13,21,13,teal);
    stud(150,1339,111*s,11,10,11,steel);
  }
  const belt=[front(984,166,155,19),front(991,183,158,24),
    front(1025,184,154,26),front(1034,158,147,25)];
  loft(belt,strap,fabric,false);cord(belt[2],3,ink,fabric);
  box(188,1009,0,18,42,71,ink,grip);
  box(198,1009,0,9,29,43,teal,poly);
  box(203,1009,0,4,17,29,dark,grip);
  const back=[[1026,-134,19,104],[1048,-139,31,118],[1289,-136,31,112],[1336,-115,20,94]];
  loft(back.map(r=>oval(...r,.43)),strap);
  for(const z of [-64,0,64])box(-167,1174,z,16,219,55,ash,poly);
  if(floor)fold(b,.18);
}

function pathfinder(t,loaded,floor){
  const {b,loft,oval,cord,box,stud}=t;
  const leaf='#566949',edge='#283e35',trim='#9e935f',sage='#73805b';
  const shell=cut(t,[[969,120,126],[978,144,174],[1004,152,187],[1093,156,191],
    [1122,151,189],[1141,135,153],[1273,143,132],[1317,137,121],[1335,118,110]]);
  loft(shell,edge);cord(shell[2],6,leaf);cord(shell[4],4,trim);
  shoulders(t,sage,edge,54,10);
  const plate=[[1053,149,130],[1065,169,139],[1130,174,141],[1228,177,129],[1295,165,118],[1319,117,105]].map(r=>front(...r));
  loft(plate,leaf,fabric,false);
  for(const i of [0,20])cord(plate.map(row=>row[i]),5,sage,fabric);
  for(const s of sides){
    // Woven diagonal straps crossing at different heights over the map case.
    const path=span(14,u=>[185-25*(2*u-1)**2+s*4,1078+218*u,s*(2*u-1)*122]);
    cord(path,6,edge,fabric,35);
    cord(path.map(([x,y,z])=>[x+6,y,z]),2.1,sage,fabric,18);
    pocket(t,142,1072,s*110,35,84,leaf,sage,edge,brass,27);
    pocket(t,65,1039,s*178,29,60,edge,leaf,edge,trim,27);
    for(const a of [-1,1])cord([[116,1045+a*32,145*s],[-11,1045+a*32,192*s],
      [-112,1045+a*32,151*s]],6,edge,fabric,22);
  }
  pocket(t,179,1026,0,76,47,leaf,leaf,edge,trim,28);
  box(194,1191,0,16,43,68,edge,grip);
  box(204,1191,0,7,30,46,'#8a825b',poly);
  box(209,1191,0,4,16,31,dark,grip);
  // Working compass case, ring, inset dial and a two-tone needle.
  const ring=(x,r)=>span(24,u=>[x,1267+Math.cos(tau*u)*r,Math.sin(tau*u)*r]);
  loft([ring(169,32),ring(180,36),ring(192,34),ring(195,30)],edge,grip);
  loft([ring(195,30),ring(199,27),ring(198,23)],brass,metal);
  loft([ring(198,23),ring(197,.2)],'#233c3c',.11);
  for(let j=0;j<8;j++)stud(199,1267+18*Math.cos(j*tau/8),18*Math.sin(j*tau/8),3,3,3,'#d5cd9b');
  for(const s of sides)cord([[200,1267,0],[201,1267+s*14,9*s]],2.4,s<0?'#be6a42':'#d8cd9f',poly);
  cord([[-141,1262,-87],[-158,1208,-36],[-164,1112,91]],7,leaf,fabric,33);
  cord([[-141,1262,87],[-161,1208,36],[-167,1112,-91]],8,leaf,fabric,33);
  if(floor)fold(b,.19);
}

function stoker(t,loaded,floor){
  const {b,loft,cord,box,stud,oval}=t;
  const hide='#864126',rim='#482f29',copper='#aa6040',leather='#663b2e',gold='#c89346';
  const core=cut(t,[[926,119,138],[947,139,173],[1004,155,181],[1073,157,194],
    [1152,153,185],[1239,154,181],[1320,144,164],[1358,125,123]]);
  loft(core,leather);cord(core[3],7,rim);
  shoulders(t,hide,rim,86,14,122);
  // Heat shield lamellae over the deltoids and a heavy riveted apron.
  for(const s of sides){
    const cap=[[1296,101,43],[1326,116,55],[1368,109,59],[1402,87,48],[1421,54,31],[1423,6,8]]
      .map(([h,d,w])=>oval(h,-7,d,w,.69,187*s));
    loft(cap,leather,poly);cord(cap[0],6,rim);cord(cap[2],5,copper);
    stud(102,1351,200*s,14,14,14,brass);
  }
  const bib=[[818,135,82,19],[834,159,99,21],[920,167,124,26],[1018,176,142,31],
    [1154,178,143,27],[1250,183,136,27],[1300,167,123,23],[1317,125,104,18]].map(a=>front(...a));
  loft(bib,hide,poly,false);
  for(const i of [0,20]){
    cord(bib.map(r=>r[i]),8,rim,grip);
    for(const j of [1,3,4,6])stud(...bib[j][i],20,19,19,brass);
  }
  for(let i=0;i<4;i++){
    const h=852+44*i,w=94+8*i;
    const plate=[front(h-24,155,w-4),front(h-22,179,w),front(h-11,188,w),
      front(h+16,190,w+5),front(h+27,179,w+6)];
    loft(plate,i%2?'#6c4031':'#764738',poly,false);
    cord(plate[1],3,leather,grip);
    if(i<2)cord(front(h,190,w-13),4.7,gold,poly);
  }
  pocket(t,184,1149,0,82,70,leather,copper,rim,brass,29);
  for(const s of sides){
    const border=bib.slice(2,-1).map(row=>row[s<0?2:18]);
    cord(border,7,rim,fabric,21);
    box(171,1267,101*s,14,34,32,gold,metal);
    box(179,1268,101*s,3,21,20,rim);
  }
  for(const y of [1104,1171,1238])cord(front(y,-164,123,-23),9,rim,grip,22);
  if(floor)fold(b,.23);
}

function sorter(t,loaded,floor){
  const {b,loft,cord,box,stud}=t;
  const hide='#956c42',rim='#503e31',tape='#bf8e55',ochre='#d4a354';
  const belt=cut(t,[[949,120,149],[957,146,178],[976,157,187],
    [1052,158,193],[1080,152,189],[1098,131,161]],3);
  loft(belt,rim);
  cord(belt[1],4,hide);cord(belt[4],4,hide);
  // A bare centre and crossed back distinguish the lightweight sorting
  // harness from the fully enclosed rigs. Each pouch has its own gusset.
  for(const s of sides){
    const path=[[-154,1038,-81],[-162,1106,-66],[-161,1194,13],[-128,1317,86],
      [-72,1390,114],[7,1423,119],[70,1407,117],[119,1362,118],[138,1306,115],
      [144,1220,112],[143,1158,125],[144,1082,114],[139,1004,107]]
      .map(([x,y,z])=>[x,y,z*s]);
    cord(path,7,rim,fabric,54);
    cord(path.map(([x,y,z],j)=>[x+Math.sign(x)*5,y+(j>3&&j<8?7:0),z]),4,hide,fabric,41);
    box(150,1313,s*115,13,31,49,rim,grip);
    box(158,1313,s*115,6,22,34,brass,metal);
    box(161,1313,s*115,3,9,24,rim);
    pocket(t,145,1132,109*s,34,42,hide,tape,rim,brass,25);
    pocket(t,148,1230,113*s,38,41,hide,hide,rim,ochre,26);
    for(let j=0;j<3;j++){
      const h=1157+j*45;
      cord([[145,h,95*s],[155,h,82*s],[166,h,53*s]],5,rim,fabric,17);
      stud(164,h,60*s,8,8,8,brass);
    }
  }
  for(let i=-2;i<=2;i++){
    const z=i*66;
    pocket(t,172-.00152*z*z,1016+3*Math.sin(i),z,31,52,hide,i%2?tape:hide,rim,ochre,29);
  }
  box(-168,1184,0,10,55,52,rim,grip);
  for(const s of sides)stud(-174,1198,15*s,8,9,9,steel);
  if(floor)fold(b,.18);
}

function underpass(t,loaded,floor){
  const {b,loft,cord,box}=t;
  const slate='#394e62',smoke='#909d9d',trim='#617378',linen='#c4ba9f';
  const rows=cut(t,[[966,113,123],[976,137,163],[992,143,178],
    [1046,146,185],[1112,147,181],[1150,145,184],[1202,151,181],[1277,146,168],
    [1308,143,144],[1340,125,126],[1381,109,107],[1398,96,97]],2);
  loft(rows,smoke);cord(rows[1],4,slate);cord(rows[9],4,trim);
  shoulders(t,smoke,slate,65,9,113);
  // Puffed chevron quilting rises between sewn channels. The individual
  // halves meet at a continuous zip and taper into the shoulder seams.
  for(const s of sides){
    for(let i=0;i<6;i++){
      const h=1000+i*47,w=141-Math.max(0,i-3)*12;
      const row=u=>span(15,t=>{
        const f=s>0?t:1-t,z=s*(10+f*w);
        return [149+9*Math.sin(u*Math.PI)-30*f**3+3*Math.sin(5*f+i),
          h+46*u+f*42+2*Math.sin(f*5+i),z];
      });
      const quilt=span(6,row);
      loft(quilt,smoke,fabric,false);
      cord(quilt[0],2.2,slate,fabric);
    }
    const edge=[[1009,107,147],[1054,118,155],[1104,116,164],[1174,105,161],
      [1269,95,151],[1321,92,130],[1378,63,104]];
    cord(edge.map(([h,x,z])=>[x,h,s*z]),5,slate,grip);
    // Low, slant-cut stretch pockets with contrast piping.
    const lip=span(12,u=>[157-25*u*u,1072+43*u,(59+u*77)*s]);
    cord(lip,8,slate,grip);
    cord(lip.map(([x,y,z])=>[x+4,y+4,z]),2,linen,fabric);
    for(let j=0;j<5;j++){
      const h=1028+j*58;
      cord([[-145,h,0],[-142,h+13,s*63],[-117,h+37,s*121]],2.5,trim,fabric);
    }
  }
  const zip=[[145,974],[160,990],[160,1087],[159,1164],[165,1248],[158,1308],[129,1354],[110,1381]];
  cord(zip.map(([x,y])=>[x,y,0]),6,slate,fabric,22);
  cord(zip.map(([x,y])=>[x+5,y,0]),2.2,steel,metal);
  for(let y=1002;y<1310;y+=13)box(y<1202?166:169,y,0,4,5,9,slate,poly);
  box(149,1331,0,18,25,14,steel,metal);
  cord([[156,1333,1],[169,1320,7],[174,1299,5],[170,1298,-3],[156,1333,1]],2.6,slate);
  box(151,1290,-66,8,17,62,linen);
  if(floor)fold(b,.16);
}

function revetment(t,loaded,floor){
  const {b,oval,loft,cord,stud,box}=t;
  const armour='#343b41',binding='#20292e',stone='#52585b',marker='#b78b50';
  // Deep overlapping impact plates protect the throat, shoulders and
  // groin. Segmented armour steps down around the carrier's lower edge.
  const shell=cut(t,[[877,121,126],[918,143,172],[974,166,186],[1046,166,202],
    [1138,164,200],[1224,168,191],[1286,161,178],[1345,145,166],[1377,119,129]],2);
  loft(shell,binding);
  shoulders(t,stone,binding,82,13,125);
  const collar=[[1343,128,139],[1364,140,141],[1404,116,130],[1429,110,115],[1433,96,106]]
    .map(([h,d,w])=>oval(h,-20,d,w,.8).map(([x,y,z])=>[x,y-Math.max(0,x*.26),z]));
  loft(collar,armour,poly);cord(collar[3],5,stone);
  for(const s of sides){
    for(let i=0;i<3;i++){
      const y=1383-i*46,z=s*(183+i*22);
      const guard=[[y-39,99,48],[y-30,121,59],[y-7,118,59],[y+21,96,49],[y+30,61,37],[y+36,8,17]]
        .map(([h,d,w])=>oval(h,-15,d,w,.74,z,16));
      loft(guard,i===1?stone:armour,poly);
      cord(guard[1],4,binding,grip);
      stud(95,y-12,z,12,13,13,steel);
    }
    box(96,1340,209*s,13,16,52,marker);
  }
  const plate=[[1113,151,143],[1126,178,144],[1207,190,153],[1262,191,147],[1297,178,135],[1334,145,115]].map(r=>front(...r));
  loft(plate,armour,poly,false);
  for(const s of sides){
    cord(plate.map(r=>r[s>0?20:0]),7,stone);
    for(const y of [1163,1214,1261])stud(165,y,s*128,14,14,14,steel);
    for(let i=0;i<3;i++){
      const y=1146+i*40;
      cord([[172,y,s*121],[191,y,s*71],[196,y,s*22]],7,binding,fabric,21);
    }
    cord([[-134,1135,s*111],[-172,1198,s*86],[-162,1324,s*93]],13,stone,fabric,54);
  }
  for(const j of [-1,0,1])pocket(t,177-19*Math.abs(j),1075,84*j,38,60,armour,stone,binding,steel,29);
  for(let i=0;i<4;i++){
    const y=804+i*52,w=86+i*19;
    const ledge=[front(y-29,141,w),front(y-24,168,w+4),front(y+16,176,w+7),front(y+38,163,w+14)];
    loft(ledge,armour,poly,false);
    cord(ledge[1],6,binding,grip);
    for(const j of [1,19])stud(...ledge[2][j],12,13,13,steel);
  }
  if(floor)fold(b,.27);
}

export const porcelainBuilders={
  'rig-porcelain':porcelain,'helm-switchyard':switchyard,'rig-pathfinder':pathfinder,
  'rig-stoker':stoker,'rig-sorter':sorter,'rig-underpass':underpass,
  'helm-foundry':foundry,'helm-brakeman':brakeman,'helm-rivet':rivet,
  'helm-patrol':trail,'rig-revetment':revetment,'wear-needle-soles':needleSoles
};
export const porcelainItem=id=>Object.hasOwn(porcelainBuilders,id);
