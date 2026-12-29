import {harness} from './quiverEquipment.js';
import {shoulders,pocket,fold} from './porcelainEquipment.js';
const sides=[-1,1],span=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
const ink='#222428',steel='#92988c',grip=.86,metal=.35,cloth=.92,poly=.68;

// Reusable sewn sections. Small pleats alternate either side of each
// compression band and die away towards the centre of the panel.
export function bellows({oval},rows,x,shape=.62,rough=3,z0=0){
  return rows.map(([h,d,w,a=x],i)=>oval(h,a,d,w,shape,z0,24).map(([x,y,z])=>{
    const f=rough*(.24+.76*Math.abs(z-z0)/w);
    return [x+f*Math.sin(z*.096+i*.83),y+f*Math.cos(z*.062+.034*x+i*.6),z+f*Math.sin(x*.053-i)];
  }));
}
export function crossSection(h,d,w,r,origin=0){
  return span(18,t=>{
    const u=2*t-1;
    return [d-r*u*u,h,w*u+origin];
  });
}

export function rapid(t,loaded,floor){
  const {loft,cord,stud,clip,box}=t;
  const slate='#475969',binding='#253540',cyan='#6aaeb5',web='#343b42';
  const bag=bellows(t,[[940,9,34],[946,65,109],[954,78,124],[982,85,128],[1017,83,134],
    [1068,95,139],[1140,93,142],[1224,97,139],[1265,86,137],[1304,82,130],[1325,70,117],
    [1345,53,98],[1354,26,70],[1357,3,29]],-225,.67,3.8);
  loft(bag.slice(0,4),web,grip);loft(bag.slice(3),slate);
  for(const k of [2,9])cord(bag[k],3,binding,cloth);
  const lid=bellows(t,[[966,4,42],[976,26,54],[1001,29,67],[1084,33,87],
    [1167,37,116],[1226,33,121],[1261,19,95],[1277,4,68]],-300,.55,2);
  loft(lid,binding);cord(lid[1],4,web,grip);
  const zip=[[-324,981,0],[-338,1076,0],[-341,1167,0],[-335,1240,0],[-313,1277,0]];
  cord(zip,7,ink);cord(zip.map(([x,y,z])=>[x-4,y,z]),3,steel,metal);
  cord([[-341,1172,0],[-347,1144,-8],[-342,1136,0],[-341,1167,2]],3,cyan);
  for(const s of sides){
    const slash=[[-313,989,40],[-336,1060,55],[-331,1138,73],[-327,1216,97],[-303,1276,96],[-238,1303,131]];
    cord(slash.map(([x,y,z])=>[x,y,z*s]),6,cyan,cloth,25);
    cord(slash.slice(2).map(([x,y,z])=>[x-3,y,(z-21)*s]),3,slate,cloth,13);
    const gusset=bellows(t,[[976,5,5],[991,55,25],[1041,65,27],[1111,59,23],[1137,52,26],[1145,31,15]],-217,.67,2,128*s);
    loft(gusset,web);cord(gusset[4],5,cyan,cloth);
    for(const h of [1041,1200]){
      cord([[-143,h,86*s],[-164,h+6,140*s],[-219,h+5,(h===1200?145:157)*s],[-284,h,125*s],[-305,h,91*s]],4,ink,cloth,23);
      box(-220,h-5,149*s,31,18,9,web,grip);stud(-219,h+2,156*s,12,8,5,cyan);
    }
  }
  cord([[-203,1344,-56],[-199,1373,-44],[-198,1377,39],[-204,1345,54]],6,web,cloth,20);
  clip(-331,989,0);
  if(!floor)harness(t,loaded,{y:1330,z:91,anchor:1001,width:52,pad:11,edge:binding,band:slate,accent:cyan});
}

export function frostline(t,loaded,floor){
  const {loft,cord,box,stud}=t;
  const oxide='#9c473b',brick='#80372a',tape='#3e454c',ash='#c0baa4';
  // The pack rests on two curved tubular uprights. The small side cases
  // attach directly to them, leaving an air gap behind the upper sack.
  const sack=bellows(t,[[855,13,49],[862,69,134],[878,94,146],[905,106,151],
    [947,101,151],[986,107,150],[1055,110,155],[1098,117,159],[1142,109,155],
    [1195,113,161],[1250,114,157],[1272,102,148],[1300,91,144],[1310,62,129],[1313,32,67]],-246,.58,4.8);
  loft(sack.slice(0,4),tape,grip);loft(sack.slice(3),oxide);
  for(const j of [2,5,8,11])cord(sack[j],4,tape,cloth);
  const cap=bellows(t,[[1246,107,155],[1250,122,161],[1272,127,161],
    [1331,126,162],[1356,105,157],[1368,81,126],[1374,26,79],[1376,6,36]],-249,.51,3);
  loft(cap,brick);cord(cap[1],5,ash,cloth);cord(cap[3],3,tape,cloth);
  const front=bellows(t,[[921,3,62],[942,32,94],[978,43,110],[1084,36,120],[1133,44,114],
    [1183,32,106],[1204,7,72]],-335,.56,3);
  loft(front,oxide);cord(front[4],3,tape,cloth);
  for(const s of sides){
    const tube=[[-267,841,137],[-170,840,151],[-148,854,158],[-139,921,161],[-137,1290,163],
      [-145,1383,162],[-153,1414,139],[-153,1422,100],[-153,1424,0]];
    cord(tube.map(([x,h,z])=>[x,h,z*s]),10,steel,metal);
    cord(tube.slice(2,4).map(([x,h,z])=>[x,h,z*s]),13,tape,grip);
    const rail=[[-190,1368,82],[-292,1371,87],[-366,1332,88],[-374,1268,86],
      [-358,1198,87],[-377,1133,78],[-372,1060,82],[-377,975,91],[-345,917,90],[-305,878,85]];
    cord(rail.map(([x,h,z])=>[x,h,z*s]),5,tape,cloth,31);
    box(-364,1207,85*s,12,31,41,ink,grip);
    box(-372,1218,85*s,6,8,28,ash,metal);
    const bag=bellows(t,[[959,11,13],[968,62,30],[1070,69,38],[1165,59,37],
       [1218,64,35],[1233,35,14]],-238,.66,2,153*s);
    loft(bag,brick);cord(bag[4],4,tape,cloth);
    for(const h of [999,1138]){
      cord([[-133,h,144*s],[-184,h,186*s],[-232,h,193*s],[-286,h,189*s],[-331,h,124*s]],6,tape,cloth,24);
      stud(-237,h,198*s,21,11,8,ash,metal);
    }
  }
  for(const h of [994,1074])cord(crossSection(h,-380,68,-6),4,tape,cloth,16);
  if(!floor)harness(t,loaded,{y:1330,z:96,anchor:948,width:67,pad:15,edge:tape,band:brick,accent:ash});
}

export function redoubt(t,loaded,floor){
  const {b,loft,cord,box,stud}=t;
  const wine='#833d42',bord='#5d3239',web='#38363c',trim='#afa993';
  const cut=bellows(t,[[934,122,153],[948,133,166],[1001,133,171],[1081,132,174],[1141,138,174],
    [1214,148,167],[1290,140,156],[1316,123,151],[1321,107,146]],-3,.65,2.4);
  loft(cut,web);cord(cut[1],7,bord,cloth,25);
  shoulders(t,wine,web,60,14);
  for(let i=0;i<4;i++){
    const y=1099+i*56,width=154-7*i,x=161+4*Math.sin(i);
    const ledge=[[-7,0],[0,13],[6,19],[39,17],[57,12],[65,-5]].map(([dy,d])=>crossSection(y+dy,x+d,width,33));
    loft(ledge,wine,poly,false);cord(ledge[1],4,web);
    for(const s of sides)stud(x-3,y+18,s*(width-29),11,11,10,trim,metal);
  }
  for(const s of sides){
    for(let i=0;i<3;i++){
      const y=1339+28*i,z=(206-22*i)*s;
      const pad=bellows(t,[[y-5,82,50],[y+2,114,62],[y+19,109,61],[y+35,94,52],[y+40,62,36],[y+44,34,21],[y+46,1,1]],-5,.78,1,z);
      loft(pad,i===1?bord:wine,poly);cord(pad[1],4,web);
    }
    pocket(t,93,1021,s*166,27,57,bord,wine,web,trim,21);
    for(const h of [985,1114])cord([[0,h,176*s],[-91,h,162*s],[-125,h,113*s]],5,bord,cloth,23);
    box(-7,1078,178*s,29,47,9,web,grip);
  }
  for(const z of [-94,0,94])pocket(t,z===0?149:140,1011,z,43,77,bord,web,ink,trim,24);
  box(171,1299,0,8,11,76,trim,metal);
  if(floor)fold(b,.35);
}
export function keystone(t,loaded,floor){
  const {b,loft,cord,box,stud}=t,navy='#2d4262',blue='#1f2d40',copper='#bd835c',tan='#c6b498';
  const cut=bellows(t,[[959,112,146],[973,126,165],[1029,126,161],[1112,130,166],
    [1175,141,166],[1244,147,157],[1295,132,151],[1305,114,141]],-2,.67,2);
  loft(cut,blue);cord(cut[1],6,ink,cloth,36);
  shoulders(t,navy,ink,57,9,120);
  const shield=[[1056,78,157],[1064,86,167],[1159,121,181],[1255,146,179],
    [1308,106,167],[1319,96,153]].map(([y,w,d])=>crossSection(y,d,w,32));
  loft(shield,navy,poly,false);
  for(const side of [0,18])cord(shield.map(r=>r[side]),5,ink);
  const spline=[[1104,9,176],[1111,19,182],[1221,46,188],[1284,58,181],[1292,43,174]]
    .map(([y,w,x])=>crossSection(y,x,w,4));
  loft(spline,blue,poly,false);
  for(const s of sides){
    const path=[[177,1087,42],[184,1189,83],[169,1275,114]].map(([x,y,z])=>[x-14,y,s*z]);
    cord(path,6,copper,cloth,24);
    cord([[187,1188,0],[180,1220,42*s],[169,1244,83*s]],5,tan,cloth,13);
    stud(157,1263,112*s,13,12,11,copper,metal);
  }
  for(const z of [-89,0,89])pocket(t,z?132:144,1006,z,41,55,blue,navy,ink,copper,23);
  box(186,1190,0,8,16,24,ink,grip);
  if(floor)fold(b,.31);
}
