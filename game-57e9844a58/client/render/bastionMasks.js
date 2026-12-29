// The two full-coverage shells carry their own eye protection. Curved
// seats and inner cuffs close the portions visible on an empty helmet.
const tau=2*Math.PI,sides=[-1,1],span=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
const black='#1d2125',steel='#929a9a',rubber=.86,cloth=.92,metal=.35,glass=.11,poly=.68;
const ring=(y,d,w,lift=0)=>span(32,t=>{
  const a=t*tau;
  return [-11+d*Math.cos(a),y+lift*Math.cos(a),w*Math.sin(a)];
});
function shield(y,d,w,slope=0){
  return span(32,t=>{
    const u=t*2-1,a=u*1.38;
    return [18+d*Math.cos(a),y+slope*u*u,w*Math.sin(a)];
  });
}
function throat(t,rim,floor){
  const {cord,loft}=t;
  cord(rim,7,black);
  if(floor)loft([ring(1634,4,3),ring(1614,64,70),
    rim.map(([x,y,z])=>[x*.77,y+28,z*.78]),rim],black,rubber);
}
export function bastion(t,armoured,floor){
  const {loft,cord,box,stud}=t,graphite='#555b65',dark='#323540',gold='#b99c68';
  const shell=[[1479,132,116,48],[1494,141,128,47],[1559,146,136,31],[1611,150,138,19],
    [1642,141,131,13],[1675,123,118],[1699,106,96],[1717,83,69],[1722,54,45],[1725,5,4]].map(r=>ring(...r));
  loft(shell,graphite,poly);throat(t,shell[0],floor);cord(shell[1],4,dark);
  // Oversize smoked visor. The lower return curls back under the nose
  // with a bowed aluminium rim and two opposed pivot stops.
  const face=[[1482,142,115,43],[1499,163,132,34],[1539,172,141,19],
    [1585,174,145,4],[1627,163,141,-6],[1641,143,127,-9]].map(r=>shield(...r));
  loft(face,'#354856',glass,false);
  for(const i of [0,5])cord(face[i],10,black);
  cord(face[1],4,steel,metal);
  const peak=[shield(1621,167,149,-9),shield(1632,175,153,-8),shield(1665,158,142,-5),
    shield(1675,124,123,-1)];
  loft(peak,dark,poly,false);cord(peak[1],5,graphite);
  cord(peak[2].slice(7,26),4,gold,metal,14);
  for(const s of sides){
    const mount=(z,k)=>span(20,u=>{
      const a=s*u*tau;
      return [15+68*k*Math.cos(a),1562-74*k*Math.sin(a),s*z];
    });
    const flange=[[113,.89],[132,1],[145,.91],[151,.76],[152,.05]].map(r=>mount(...r));
    loft(flange,dark,poly);cord(flange[2],3,graphite);
    stud(21,1576,s*154,62,62,14,black,poly);
    stud(21,1576,s*161,43,43,14,gold,metal);
    box(21,1572,s*169,26,6,4,dark,metal);
    cord(face.map(v=>v[s===1?32:0]),7,dark,poly);
    const rail=[[-151,1506,39],[-151,1606,39],[-127,1666,37],[-89,1706,35],[-40,1724,30],
      [12,1722,32],[70,1701,33],[111,1672,31],[144,1654,29]];
    cord(rail.map(([x,y,z])=>[x,y,z*s]),8,dark,rubber,29);
    for(let i=0;i<4;i++)box(-151,1530+i*18,14*s,8,8,17,black,rubber);
    cord([[11,1503,113*s],[28,1467,96*s],[64,1448,63*s],[95,1441,0]],8,black,cloth,26);
  }
}

export function warden(t,armoured,floor){
  const {loft,cord,box,stud}=t;
  const navy='#394254',gun='#252d3a',orange='#db8931',amber='#8f4c1e';
  // Stepped nape defence and an angular mandible leave the tinted
  // orange strip recessed beneath the brow. A rubber boot on the lower
  // edge rests against the throat.
  const shell=[[1446,117,106,22],[1455,130,124,22],[1474,151,132,14],
    [1515,150,139,9],[1550,142,140],[1602,145,140],[1644,150,141],
    [1675,140,132],[1695,122,118],[1713,96,91],[1724,66,58],[1726,4,5]].map(r=>ring(...r));
  loft(shell.slice(0,3),black,rubber);loft(shell.slice(2),navy,poly);throat(t,shell[0],floor);
  for(const k of [2,4,6])cord(shell[k],6,gun,poly);
  const mask=[[1433,120,108,30],[1445,139,124,20],[1466,162,142,11],
    [1508,175,145,9],[1546,169,144,-4],[1557,139,133,-7]].map(r=>shield(...r));
  loft(mask,gun,poly,false);cord(mask[1],6,navy);cord(mask[4],6,black);
  const glassRows=span(6,u=>shield(1544+u*63,167+6*Math.sin(Math.PI*u),145,-5));
  loft(glassRows,amber,glass,false);cord(glassRows[0],3,orange,poly);
  const brow=[[1604,170,150,-5],[1615,181,155,-8],[1647,174,148,-7],
    [1657,148,136,-7],[1669,122,126,0]].map(r=>shield(...r));
  loft(brow,navy,poly,false);cord(brow[1],6,gun);
  box(194,1616,0,10,26,76,black,poly);
  for(const z of [-24,0,24])box(200,1626,z,6,6,16,orange,metal);
  const grille=span(5,u=>shield(1468+59*u,172+8*Math.sin(u*Math.PI),155,8).slice(12,21));
  loft(grille,navy,poly,false);
  for(const row of grille.slice(1,5))cord(row,4,black);
  for(const s of sides){
    const bell=(z,u)=>span(16,t=>{
      const a=t*tau;
      return [15+u*73*Math.cos(a),1540-u*94*s*Math.sin(a),z*s];
    });
    const cheek=[[117,.95],[146,1],[156,.94],[163,.69],[163,.04]].map(r=>bell(...r));
    loft(cheek,gun,poly);cord(cheek[2],4,navy);
    const tape=[[15,1477],[25,1526],[31,1584],[8,1606]].map(([x,y])=>[x,y,164*s]);
    cord(tape,4,navy,poly,36);
    stud(23,1568,168*s,31,31,13,steel,metal);
    stud(23,1568,175*s,17,17,9,black,rubber);
    for(let h=1500;h<=1530;h+=14)box(-7,h,s*165,24,7,5,orange,poly);
    for(const h of [1488,1514])cord([[172,h,74*s],[147,h+8,102*s],[93,h+12,127*s]],6,navy);
    cord([[-137,1480,79*s],[-141,1592,72*s],[-137,1668,59*s],[-86,1716,43*s],
      [-20,1725,37*s],[59,1712,45*s],[126,1665,57*s]],7,gun,poly,19);
  }
  box(-9,1716,0,74,17,58,gun,poly);box(-8,1733,0,32,4,11,orange,poly);
}

export function ash({loft,cord,stud,box,oval},helmet,floor){
  const blue='#355d7d',cream='#ddceb1',seal='#253441';
  const hood=[[1383,116,128],[1392,130,137],[1414,117,126],[1440,104,110],
    [1472,111,103],[1497,105,96],[1519,95,95]].map(([h,d,w])=>oval(h,0,d,w,.9,0,24));
  loft(hood,seal);cord(hood[1],5,blue,cloth);
  const front=span(9,t=>span(24,u=>{
    const q=u*2-1;
    return [133+31*Math.sin(t*2.25)-91*q*q,1425+115*t-34*t*q*q+14*(1-t)*q*q,q*(82+18*t)];
  }));
  loft(front,blue,poly,false);cord(front[0],6,black);cord(front.at(-1),5,seal);
  // Replaceable filter housings cant away from the central valve.
  for(const s of sides){
    const plate=(d,r)=>span(20,t=>{
      const a=t*tau,offset=r*Math.sin(a);
      return [126+d*.83-offset*.56,1469-r*Math.cos(a)*s,s*(85+d*.56+offset*.83)];
    });
    const can=[[-25,38],[0,44],[8,45],[31,41],[36,38],[37,2]].map(r=>plate(...r));
    loft(can.slice(0,3),seal,rubber);loft(can.slice(2),cream,poly);
    cord(can[3],4,blue);
    for(let h=-16;h<=16;h+=8)cord([[172,1469+h,87*s],[147,1469+h,127*s]],3,seal);
    stud(93,1519,79*s,16,13,12,cream,metal);
  }
  stud(164,1477,0,39,67,65,black,rubber);
  stud(184,1477,0,16,54,50,blue,poly);
  for(let i=-1;i<=1;i++)box(193,1474+i*10,0,4,5,32,cream,metal);
  if(floor)loft([hood.at(-1),oval(1494,0,77,70,.89,0,24),oval(1439,0,4,5,.9,0,24)],black);
}
