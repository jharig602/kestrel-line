import {glovePair,palm} from './yardWorkwear.js';
import {bellows,crossSection} from './yardCarriers.js';
import {harness} from './quiverEquipment.js';
import {pocket,fold,shoulders} from './porcelainEquipment.js';
const tau=Math.PI*2,sides=[-1,1],span=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
const ink='#242627',steel='#818c89',grip=.86,cloth=.92,metal=.35,poly=.68;

export function courierGloves(t,short,floor){
  const blue='#77a8b7',navy='#263d56',stripe='#b0cace';
  const palette={shell:blue,pad:navy,thread:stripe,cuff:'#374c62',accent:'#37577c'};
  if(floor){
    glovePair(t,palette,'courier');
    for(const s of sides){
      t.cord([[16,-57,30*s],[24,-42,68*s],[13,-37,89*s]],3,navy,cloth,12);
      t.stud(24,-51,68*s,9,10,11,stripe,metal);
    }
  }else{
    palm(t,short,palette,'courier');
    t.cord([[-46,19,69],[-39,11,71],[-31,0,67]],3,stripe,cloth,11);
  }
}

export function bulwark(t,loaded,floor){
  const {b,cord,box,loft,stud,oval}=t;
  const blue='#454f56',olive='#575f49',brass='#b9955b',web='#333d33';
  // Broad ballistic yoke enclosing the throat. The gussets connecting
  // the two shoulder cups sit behind the rotating arms.
  const body=bellows(t,[[911,109,151],[924,133,166],[945,135,170],
    [1012,137,171],[1090,130,174],[1143,138,176],[1200,144,176],[1264,148,164],
    [1316,135,161],[1355,114,149],[1370,103,132]],-3,.59,2.5);
  loft(body,olive);cord(body[1],6,web,grip);
  shoulders(t,web,ink,69,16);
  const collar=[[1311,119,132],[1346,142,156],[1390,126,135],[1412,112,124],[1414,98,106],[1366,89,92]]
    .map(([h,d,w])=>oval(h,-9,d,w,.92,0,24).map(([x,h,z])=>[x,h-27*Math.max(x,0)/d,z]));
  loft(collar,blue,poly);cord(collar[3],5,web);
  for(const s of sides){
    const pauldron=bellows(t,[[1251,77,39],[1266,113,60],[1287,127,70],[1346,123,68],
      [1387,101,60],[1408,74,43],[1416,47,20],[1418,9,3]],-12,.64,1,197*s);
    loft(pauldron,blue,poly);
    for(const k of [1,3])cord(pauldron[k],5,ink);
    box(114,1318,202*s,8,22,82,olive,poly);
    for(const z of [184,221])stud(119,1329,z*s,13,12,12,brass,metal);
    for(const [h,x,w] of [[1038,88,31],[1181,74,34]])pocket(t,x,h,172*s,w,62,web,olive,ink,brass,19);
    pocket(t,143,1037,45*s,42,74,web,olive,ink,brass,25);
  }
  const chest=[[1118,149,137],[1130,169,149],[1171,171,155],[1277,170,157],
    [1325,146,123],[1333,134,104]].map(([h,x,w])=>crossSection(h,x,w,43));
  loft(chest,blue,poly,false);
  for(const j of [1,4])cord(chest[j],4,ink);
  for(const j of [0,1,2]){
    const y=831+49*j,w=119+j*13;
    const apron=[[0,127],[5,143],[49,154],[64,147],[69,129]].map(([dy,x])=>crossSection(y+dy,x,w,29));
    loft(apron,j===1?olive:blue,poly,false);cord(apron[1],4,ink);
    for(const s of sides)stud(128,y+21,(w-21)*s,11,12,10,brass,metal);
  }
  for(const h of [1162,1202,1242])cord(crossSection(h,175,132,29),5,web,cloth,21);
  for(let i=-2;i<=2;i++)box(180-i*i*4,1190,i*43,6,24,6,olive);
  if(floor)fold(b,.35);
}

export function portage(t,loaded,floor){
  const {loft,cord,box,stud}=t;
  const canvas='#525150',lid='#686157',web='#252d35',honey='#c48b3c',rope='#b79865';
  // A heavy frame sack. The back panel is flatter against the external
  // frame, while two packed compartments push out through the lashings.
  const shell=bellows(t,[[844,13,72],[847,88,141],[859,117,171],[885,119,176],
    [932,124,180],[994,119,180],[1035,128,184],[1088,120,181],[1100,109,179],
    [1144,128,185],[1223,125,189],[1288,121,183],[1307,107,171],[1317,62,143],[1319,12,79]],
    -265,.5,5);
  loft(shell.slice(0,4),web,grip);loft(shell.slice(3),canvas);
  for(const k of [2,5,8,12])cord(shell[k],5,web,cloth);
  for(const [i,y] of [978,1195].entries()){
    const pouch=bellows(t,[[-97,4,75],[-91,27,132],[-70,43,163],[-23,53,171],
      [21,44,174],[52,51,177],[82,39,153],[94,7,131]].map(([h,d,w])=>[y+h,d,w]),-376,.56,4);
    loft(pouch,i?lid:canvas);
    const cover=bellows(t,[[y+21,49,167],[y+27,59,176],[y+62,55,179],
      [y+92,39,154],[y+105,4,137]],-373,.58,3);
    loft(cover,web);cord(cover[1],4,honey,cloth);cord(pouch[1],3,ink);
    cord(crossSection(y-28,-431,161,-31),6,web,cloth,33);
    box(-437,y-44,0,13,33,48,ink,grip);
    box(-446,y-33,0,6,12,29,steel,metal);
    for(const s of sides){
      cord([[-416,y+83,91*s],[-435,y+56,92*s],[-430,y-17,95*s],
        [-422,y-63,101*s],[-391,y-88,108*s]],5,web,cloth,26);
      box(-436,y+29,91*s,8,18,28,honey,poly);
    }
  }
  for(const s of sides){
    const uprights=[[-153,1351,179],[-142,1318,182],[-135,934,190],[-140,842,196],[-160,818,201],
      [-364,817,207],[-395,823,205],[-404,859,200],[-408,1002,196],[-398,1214,199],[-372,1318,193]];
    const frame=uprights.map(([x,h,z])=>[x,h,z*s]);
    cord(frame,11,steel,metal);
    cord(frame.slice(4,6),14,web,grip);
    for(const h of [900,1250]){
      stud(-404,h,s*199,25,29,29,web,grip);
      stud(-411,h,s*209,16,15,14,steel,metal);
    }
    for(const h of [967,1179]){
      const sideCase=bellows(t,[[h-87,8,9],[h-73,77,37],[h-36,85,42],[h+17,89,43],
        [h+65,79,41],[h+77,52,24],[h+82,22,4]],-251,.59,3,188*s);
      loft(sideCase,canvas);cord(sideCase[4],5,web,cloth);
      const straps=[[-156,h+11,171*s],[-176,h+8,223*s],[-269,h+8,235*s],[-329,h+8,222*s],[-396,h,190*s]];
      cord(straps,5,web,cloth,27);
      box(-240,h,236*s,29,17,7,honey,metal);
    }
    const latch=[[-399,946,196],[-428,982,140],[-436,1024,186],
      [-440,1072,134],[-427,1119,196],[-437,1175,142],[-411,1228,194]];
    cord(latch.map(([x,h,z])=>[x,h,z*s]),5,rope,cloth);
  }
  for(const [x,h] of [[-166,824],[-363,823],[-158,1348]])cord([[x,h,-193],[x-3,h-3,0],[x,h,193]],11,steel,metal);
  // Cylindrical bedroll with an exposed spiral at each end. Cinches
  // narrow the diameter where the straps pull into the cloth.
  const winding=(z,r)=>span(22,t=>[-282+r*Math.cos(t*tau),1353-r*.9*Math.sin(t*tau),z]);
  const roll=[[-222,3],[-221,68],[-207,83],[-145,88],[-125,77],[-98,79],
    [-67,89],[44,92],[92,86],[109,78],[135,79],[164,90],[209,84],[219,71],[221,4]].map(r=>winding(...r));
  loft(roll,honey);
  for(const s of sides){
    const whorl=span(34,t=>{
      const a=t*tau*2.35,r=8+59*t;
      return [-282+r*Math.cos(a),1353+r*.9*Math.sin(a),s*223];
    });
    cord(whorl,4,'#6d482f',cloth);
    cord(winding(120*s,83),7,web,cloth,33);
    cord([[-164,1255,120*s],[-186,1333,120*s],[-201,1360,120*s]],6,web,cloth,26);
    cord([[-364,1360,120*s],[-394,1301,121*s],[-425,1255,116*s]],6,web,cloth,28);
    box(-393,1301,121*s,13,27,40,steel,metal);
  }
  if(!floor)harness(t,loaded,{y:1320,z:93,anchor:925,width:68,pad:15,edge:web,band:canvas,accent:honey});
}
