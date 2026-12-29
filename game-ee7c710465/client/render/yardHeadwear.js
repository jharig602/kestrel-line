// Millimetres in the head joint's frame. Drivers are along Z and lenses
// along X. Keep the same edge samples on both sides of each soft gasket.
const sides=[-1,1],tau=2*Math.PI,span=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
const ink='#22282a',iron='#889295',rubber=.86,metal=.35,cloth=.92,plastic=.68,glass=.11;
const pow=(a,n)=>Math.sign(a)*Math.abs(a)**n;

export function driver({loft,cord},s,x,h,w,d,shape,finish,shell,accent){
  const row=(z,k)=>span(20,t=>{
    const a=-tau*s*t,fy=pow(Math.sin(a),shape);
    return [x+w*k*pow(Math.cos(a),shape)+fy*6,h+d*k*fy,z*s];
  });
  const cushions=[[78,.58],[82,.92],[89,1.04],[100,1],[105,.88]].map(r=>row(...r));
  loft(cushions,ink,rubber);cord(cushions[2],2.4,'#414547');
  const cups=[[102,.91],[106,.99],[finish-6,.94],[finish,.74],[finish+1,.08]].map(r=>row(...r));
  loft(cups,shell,plastic);cord(cups[2],2.7,accent,plastic);
}
export function crownBand({cord,stud},shell,y,width,spacing=0){
  const path=span(22,t=>{
    const a=(t-.5)*2.53;
    return [-14,1590+(y-1590)*Math.cos(a),107*Math.sin(a)];
  });
  cord(path,8,ink,rubber,width);
  for(const side of (spacing?sides:[0])){
    const route=path.map(([x,h,z])=>[x+side*spacing,h+7,z*1.046]);
    cord(route,3.5,shell,spacing?metal:plastic,spacing?0:width-4);
    for(const p of [route[1],route[21]])stud(...p,10,10,10,iron,metal);
  }
}
export function yardMonitor(t,helmet,floor){
  const {cord,stud,box}=t,blue='#385674',bone='#ddcbaa';
  // Oversized blue hearing defenders. The volume dial sits on one cup,
  // opposite a pair of tall rocker switches and a spring-wire yoke.
  for(const s of sides){
    driver(t,s,-12,1557,43,60,.66,137,blue,'#283341');
    for(const side of sides){
      const x=-11+40*side;
      cord([[x,1559,120*s],[x+side*2,1598,126*s],[-9+19*side,1622,117*s],[-10,1630,105*s]],4,iron,metal);
      stud(x,1559,s*121,15,17,13,ink,plastic);
    }
    box(-11,1614,108*s,45,24,18,blue,plastic);
    box(-9,1582,138*s,45,9,6,bone,plastic);
    if(s===1){
      for(const [z,diam,c] of [[139,43,ink],[146,32,bone],[151,23,blue]])stud(-13,1550,z,diam,diam,13,c,plastic);
      for(let i=0;i<8;i++){
        const a=tau*i/8;
        stud(-13+17*Math.cos(a),1550+17*Math.sin(a),146,6,6,6,iron,metal);
      }
      box(-9,1550,158,4,11,4,bone);
    }else{
      for(const x of [-24,-3])box(x,1532,s*138,15,41,9,ink,rubber);
      box(-24,1550,s*144,12,18,7,bone,plastic);
    }
    for(const x of [-28,-17,-6,5])box(x,1519,s*133,4,7,4,ink);
  }
  if(!helmet||floor)crownBand(t,blue,1695,39,13);
  const boom=floor?[[18,1531,121],[60,1502,112],[60,1480,67],[44,1477,18]]:
    [[18,1531,121],[75,1502,112],[123,1497,94],[156,1491,44]];
  cord(boom,4,ink);stud(...boom.at(-1),24,20,34,ink,rubber);
}
export function hollowReed(t,helmet,floor){
  const {cord,stud,box}=t,sage='#76835a',sand='#d2c9a3';
  // The slender rear hoop leaves the crown free. Both curved radio
  // receivers sit on sprung hooks with a hollow slotted faceplate.
  for(const s of sides){
    driver(t,s,-19,1554,29,41,.87,117,sage,ink);
    const hook=[[-23,1523,107],[-43,1533,107],[-51,1573,103],[-42,1594,102],
      [-22,1602,101],[6,1600,100],[20,1580,97],[13,1565,102]];
    cord(hook.map(([x,y,z])=>[x,y,z*s]),5,sage,rubber);
    const canal=span(11,u=>[-25+11*u,1537+38*u,118*s]);
    cord(canal,11,sand,plastic,27);
    for(let j=0;j<4;j++)box(-24+3*j,1540+10*j,129*s,16,4,4,ink);
    const lead=floor?[[-40,1565,107],[-33,1546,78],[-34,1532,31],[-29,1532,0]]:
      [[-40,1565,107],[-71,1546,97],[-97,1539,74],[-109,1534,43],[-112,1532,0]];
    cord(lead.map(([x,y,z])=>[x,y,z*s]),5,ink);
    cord(lead.slice(1).map(([x,y,z])=>[x-4,y+2,z*s]),2,sage);
    stud(-42,1560,s*109,15,13,13,iron,metal);
  }
  const throat=floor?[[-10,1521,106],[-25,1504,81],[-23,1501,32]]:
    [[-10,1521,106],[-21,1497,104],[-33,1471,99],[4,1460,97]];
  cord(throat,3,ink);stud(...throat.at(-1),27,19,13,sage,rubber);
}

export function fitter({loft,cord,stud,box},helmet,floor){
  const mist='#91cad2',navy='#263e54';
  // Two cupped safety lenses with a flexible bridge. The soft gasket
  // behind each one deepens at the outer corner to meet the cheek.
  for(const s of sides){
    const ring=(k,dx=0)=>span(24,t=>{
      const a=-t*tau,v=k*pow(Math.sin(a),.68),z=48*s+k*40*pow(Math.cos(a),.68);
      return [155-.0058*z*z+dx+6*(1-k*k),1566+32*v+.045*z*s,z];
    });
    const seal=[[.76,-20],[1,-24],[1.19,-17],[1.16,-6],[1.1,0],[.99,0]].map(r=>ring(...r));
    loft(seal,navy,rubber);cord(seal[4],4,mist,plastic);
    loft([.006,.34,.64,.83,1].map(k=>ring(k)),'#649aaa',glass);
    cord(seal[2],4,ink,rubber);
    box(98,1549,95*s,21,37,14,navy,plastic);
    for(const h of [1556,1565,1574])box(99,h,102*s,13,4,4,mist,metal);
    stud(115,1592,79*s,11,11,9,iron,metal);
    const strap=floor?[[92,1565,97],[67,1563,86],[61,1556,44],[78,1560,0]]:
      [[92,1565,97],[27,1570,102],[-48,1570,94],[-98,1574,57],[-116,1571,0]];
    cord(strap.map(([x,y,z])=>[x,y,z*s]),4,navy,cloth,29);
    cord(strap.map(([x,y,z])=>[x-2,y+3,z*1.038*s]),2.6,mist,cloth);
  }
  cord([[146,1571,17],[153,1579,0],[146,1571,-17]],8,navy,rubber);
  cord([[148,1578,17],[158,1586,0],[148,1578,-17]],3,mist,plastic);
}

export function sluice({loft,cord,stud,box,oval},helmet,floor){
  const slate='#536e80',gold='#d5a04b',cobalt='#354958';
  const fleece=[[1378,128,135],[1387,129,139],[1405,119,127],[1425,117,121],
    [1441,107,111],[1466,112,104],[1499,107,97],[1517,99,91]].map(([y,d,w],i)=>
      oval(y,0,d,w,.88,0,26).map(([x,h,z])=>[x,h+5*Math.sin(.05*z+.031*x+i*.72),z]));
  loft(fleece,slate);cord(fleece[1],5,cobalt);cord(fleece[3],3,gold,cloth);
  // Raised neoprene nose shield with stitched ribs, a metal retaining
  // strip across the bridge and a vent with four horizontal louvres.
  const shell=span(10,t=>span(26,u=>{
    const q=2*u-1;
    return [128+18*Math.sin(t*2.1)-72*q*q+4*Math.sin(14*t),
      1413+20*q*q+t*(132-47*Math.abs(q)),q*(91+6*t)];
  }));
  loft(shell,cobalt,rubber,false);
  for(const j of [0,10])cord(shell[j],4,slate,cloth);
  cord(shell[10].slice(8,19),3,gold,metal);
  for(const s of sides){
    for(const k of [9,12])cord(shell.map(row=>row[13+k*s]),3,slate,cloth);
    stud(105,1484,73*s,11,13,10,gold,metal);
  }
  box(148,1451,0,11,52,63,ink,rubber);
  for(let i=0;i<4;i++)box(155,1456+i*12,0,8,6,52,slate,plastic);
  if(floor)loft([fleece.at(-1),oval(1487,0,84,81,.94,0,26),oval(1431,0,5,4,.99,0,26)],ink);
}
