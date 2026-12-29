// Head-space profiles in millimetres. +X is the brow. Equipment markings
// follow the actual shell sections and use the same light as the wearer.
const cloth=.92,grip=.86,poly=.68,paint=.73,metal=.35,glass=.11;
const black='#222723',steel='#9c9b8d',sides=[-1,1],tau=2*Math.PI;
const span=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));

// Liner folds in for a loose helmet. Straps below the cheek disappear
// under the padded chin cup when the head is in place.
function yoke({loft,cord,stud},floor,col,band){
  if(floor){
    cord([[-95,1561,-42],[-72,1552,38],[21,1579,68],[74,1603,49]],6,col,cloth,22);
    return;
  }
  for(const s of sides){
    cord([[-96,1586,76*s],[-87,1556,72*s],[-58,1504,62*s],[6,1471,76*s],
      [60,1451,58*s],[84,1447,33*s]],4,col,cloth,18);
    cord([[83,1618,81*s],[71,1574,89*s],[50,1538,84*s],[44,1488,75*s],
      [43,1453,66*s]],5,band,cloth,14);
    stud(43,1472,74*s,19,19,9,black,grip);
    stud(43,1473,78*s,11,11,4,steel);
  }
  loft([[1437,74,37],[1445,91,47],[1452,99,43],[1456,103,35]].map(([y,x,w])=>
    span(10,t=>[x-19*(t*2-1)**2,y+6*(t*2-1)**2,w*(t*2-1)])),col,grip,false);
}

export function tarn(tools,loaded,floor){
  const {loft,cord,box,stud,oval}=tools;
  const moss='#627453',net='#394636',web='#2b3d32',sage='#97a172';
  // A deep forest-green cover. Sewn panels gather underneath a wide
  // elastic skirt. Scalloped sides leave room for hearing protection.
  function brim(d,y){
    return span(36,t=>{
      const a=t*tau,c=Math.cos(a),s=Math.sin(a);
      return [-9+(137+d)*c,1567+45*c+44*s**4+y,(115+d)*s];
    });
  }
  const wrap=[brim(-13,6),brim(-5,0),brim(4,4),brim(4,21),brim(2,26)];
  loft(wrap,web,cloth);
  cord(wrap[3],3,net,grip);
  const dome=(a,t,h=0)=>{
    const wrinkle=1.9*Math.cos(14*a+3*t)+.95*Math.sin(21*a-t);
    return [-9+(136+h+wrinkle)*Math.cos(t)*Math.cos(a),
      1642+(79+h)*Math.sin(t)+wrinkle*Math.cos(t),
      (115+h+wrinkle)*Math.cos(t)*Math.sin(a)];
  };
  loft([wrap[4],...span(10,k=>span(36,t=>dome(t*tau,k*1.5702)))],moss);
  if(floor)loft([oval(1617,0,3,3,1,0,36),brim(-35,15),wrap[0]],web,grip);
  // Knotted net follows the shell on two opposite biases.
  for(let i=0;i<12;i++){
    const turn=i*tau/12;
    for(const d of sides)cord(span(11,t=>dome(turn+t*.93*d,.045+t*1.34,2.1)),1.8,net,cloth);
  }
  // Each broad tape leaf is tucked under one thread and folds up at
  // the free end. A small V notch breaks the otherwise regular edge.
  const scrim=['#596e47','#919962','#384e3d','#918050','#768452','#3c583e'];
  for(let i=0;i<29;i++){
    const turn=2.399963*i,h=.1+1.24*(i/29)**1.26;
    const dir=i%2?-1:1,drift=.25+.09*Math.cos(i*3.63);
    const leaf=span(5,t=>span(5,v=>{
      const w=v*2-1;
      const notch=t===1&&Math.abs(w)<.4?.065:0;
      return dome(turn+drift*t*dir+w*.16/Math.max(.54,Math.cos(h)),
        h+.26*t+.058*Math.sin(w+i*.7)-notch,
        .35+4*t+10*Math.sin(t*2.14)+3*Math.cos(w*3.28+i)*t);
    }));
    loft(leaf,scrim[i%scrim.length],cloth,false);
    if(i%3===0)cord(leaf.map(row=>row[2]),1.8,i%2?sage:net,cloth);
  }
  // Rear drawstring, front retaining tapes and unilateral radio stub.
  for(const s of sides){
    const band=[[-121,1563],[-126,1598],[-129,1627],[-126,1650],[-116,1674]];
    cord(band.map(([x,y])=>[x,y,s*57]),5,web,cloth,24);
    stud(-130,1581,s*57,13,14,14,steel);
    cord([[102,1608,s*75],[115,1628,s*64],[110,1653,s*61],
      [99,1677,s*54],[83,1697,s*44]],5,s===1?sage:'#91704f',cloth,18);
  }
  const set=[[1538,14,9],[1543,27,16],[1556,29,19],[1613,28,19],
    [1628,22,12],[1632,12,4]].map(([y,d,w])=>oval(y,-79,d,w,.55,-100,14));
  loft(set,web,grip);
  cord(set[2],3,net,grip);
  for(let i=0;i<3;i++)box(-78,1572+10*i,-120,32,4,5,black,grip);
  const whip=[[-85,1617,-108],[-88,1640,-111],[-96,1665,-114],[-114,1715,-116],[-132,1754,-108]];
  cord(whip.slice(0,3),8,web,grip);
  cord(whip.slice(1),3,black,grip);
  stud(...whip.at(-1),8,12,9,black,grip);
  yoke(tools,floor,web,net);
}

export function lockkeeper(tools,loaded,floor){
  const {loft,oval,cord,stud,box}=tools;
  const blue='#314b68',edge='#202d39',binding='#435567',plate='#acb8bb';
  // A low rolled-steel dome on a separate rubber seal. The short front
  // lip overhangs the shield. A reinforced rear flange carries the nape.
  const rim=(r,y)=>span(36,t=>{
    const a=t*tau,c=Math.cos(a),s=Math.sin(a);
    return [-10+(145+r)*c,1566+46*c+7*c*c+y,(125+r)*s];
  });
  const edgeRings=[rim(-19,8),rim(-7,0),rim(1,3),rim(3,12),rim(0,19)];
  loft(edgeRings,edge,grip);
  const profile=[[1642,143,125],[1667,139,122],[1693,123,111],[1711,96,93],
    [1722,66,65],[1727,32,34],[1728,1,1]].map(([y,d,w])=>oval(y,-10,d,w,.94,0,36));
  loft([edgeRings[4],...profile],blue,paint);
  if(floor)loft([oval(1651,0,3,3,1,0,36),rim(-40,57),edgeRings[0]],black,grip);
  cord(edgeRings[3],3,binding,poly);
  // A ribbed neck curtain covers the collar. Hinges remain free to turn.
  const curtain=(y,w,r)=>span(22,t=>{
    const a=(1-t*2)*1.34;
    return [-14-r*Math.cos(a),y+27*(2*t-1)**2,w*Math.sin(a)];
  });
  const skirt=[[1444,123,142],[1451,125,145],[1464,123,143],[1491,122,137],
    [1508,122,134],[1534,119,132],[1558,116,122],[1583,106,115]].map(row=>curtain(...row));
  loft(skirt,edge,grip,false);
  for(const j of [1,3,4])cord(skirt[j],4,binding,grip);
  for(const s of sides){
    cord(skirt.map(row=>row[s<0?0:22]),6,black,grip);
    for(const i of [1,3,5])stud(...skirt[i][s<0?3:19],10,10,10,steel);
  }
  // Gasket and double-curved blue visor. The lower edge flares away
  // from the nose and cheek. Gloss comes from the lens material.
  const lens=(t,r)=>span(32,k=>{
    const u=2*k-1,a=1.43*u;
    return [13+(161+r-10*t)*Math.cos(a),1508+114*t+(18-11*t)*u*u,(134+r)*Math.sin(a)];
  });
  loft([lens(-.035,-6),lens(.55,-7),lens(1.1,-7)],edge,grip,false);
  loft(span(10,t=>lens(t,4+5*Math.sin(Math.PI*t))),'#4a7484',glass,false);
  for(const t of [0,1]){
    cord(lens(t,3),7,edge,grip);
    cord(lens(t,8),2.5,plate,metal);
  }
  const hood=[lens(.96,6),lens(1.04,8),lens(1.11,5),lens(1.19,-5),lens(1.24,-26),lens(1.25,-41)];
  loft(hood,blue,paint,false);
  for(const s of sides){
    cord(hood.map(row=>row[s<0?0:32]),5,binding,poly);
    // Recessed pivot and captive screw on an independent padded ear cup.
    const cut=(z,x,h,w,r)=>span(20,t=>[x+w*Math.cos(t*tau),h-s*r*Math.sin(t*tau),s*z]);
    loft([cut(78,-7,1556,47,66),cut(109,-7,1556,58,73),
      cut(128,-6,1558,54,66),cut(135,-7,1555,39,51),cut(136,-7,1555,3,4)],edge,grip);
    const disc=(z,r)=>cut(z,36,1581,r,r);
    loft([disc(105,37),disc(134,43),disc(145,38),disc(148,25)],blue,paint);
    loft([disc(147,28),disc(153,23),disc(154,3)],plate,metal);
    stud(36,1581,155*s,19,19,6,edge,metal);
    box(36,1581,159*s,12,3,2,steel,metal);
    cord([[37,1615,139*s],[60,1645,116*s],[82,1662,93*s],
      [96,1675,70*s],[105,1677,46*s]],6,plate,metal,19);
    stud(103,1676,s*51,18,18,14,edge);
    stud(108,1680,s*51,10,10,10,plate);
    stud(94,1674,s*69,11,12,11,edge);
    cord([[-44,1527,108*s],[-12,1491,84*s],[58,1455,56*s],[84,1446,0]],
      5,edge,cloth,15);
  }
}

export function flint(tools,loaded,floor){
  const {loft,box,stud,cord}=tools;
  const stone='#958b76',edge='#554f43',brass='#c49f61',joint='#454137',bevel='#a2977f';
  // Eight ceramic facets with narrow bevels between the crown pieces.
  // The rear is longer and the lower band rises around the ear openings.
  function row(r,y,fall=0){
    const out=[];
    for(let i=0;i<8;i++)for(const inset of [-.09,.09]){
      const a=(i+.5+inset)*tau/8,c=Math.cos(a),s=Math.sin(a);
      out.push([-7+145*r*c,y+fall*(c+.89*s**4),126*r*s]);
    }
    return out.concat([out[0]]);
  }
  const rim=[row(.906,1590,28),row(.997,1581,30),row(1.028,1587,30),
    row(1.034,1594,30),row(1,1608,25),row(1,1625,14)];
  loft(rim,joint,grip);
  cord(rim[2],3.2,brass,metal);
  const crown=[rim[5],row(1.003,1644,8),row(.987,1659,3),row(.844,1687),
    row(.712,1703),row(.496,1718),row(.327,1722),row(.008,1723)];
  for(let k=0;k<16;k++){
    const facet=crown.map(line=>line.slice(k,k+2));
    loft(facet,k%2?stone:bevel,paint,false);
  }
  if(floor)loft([row(.08,1627),row(.72,1606,22),rim[0]],edge,grip);
  for(const s of sides){
    // Two ceramic stiffeners sweep down the crown to the front mount.
    const rail=[[-128,1658],[-114,1682],[-94,1704],[-68,1719],[-37,1726],
      [-3,1727],[40,1724],[65,1711],[95,1688],[113,1671],[126,1652]];
    cord(rail.map(([x,y])=>[x,y,29*s]),7,stone,poly,23);
    cord(rail.slice(1,-1).map(([x,y])=>[x,y+5,29*s]),2.2,bevel,poly,13);
    // A flush side rail and three raised brass keepers.
    const pad=[[-86,1633,92],[-59,1642,111],[-32,1648,117],
      [0,1649,118],[32,1650,116],[55,1649,105],[77,1641,86]];
    const foot=[[1626,42,15],[1631,55,20],[1649,57,23],[1663,49,18],[1666,41,7]];
    loft(foot.map(([h,d,w])=>span(16,t=>{
      const pow=v=>Math.sign(v)*Math.abs(v)**.58;
      return [d*pow(Math.cos(t*tau)),h,s*111+w*pow(Math.sin(t*tau))];
    })),joint,poly);
    cord(pad.map(([x,y,w])=>[x,y,w*s]),15,edge,grip);
    cord(pad.slice(1,-1).map(([x,y,w])=>[x,y,w*s+11*s]),6,joint,poly);
    for(const x of [-31,0,31]){
      box(x,1649,133*s,10,21,9,brass,metal);
      stud(x,1649,s*138,5,5,3,joint);
    }
    const tab=[[-132,1586],[-137,1607],[-136,1642],[-128,1669],[-113,1688]];
    cord(tab.map(([x,y])=>[x,y,s*56]),5,joint,cloth,19);
    stud(-139,1618,s*56,11,13,13,brass);
    stud(-61,1641,s*123,12,12,10,steel);
    stud(55,1648,s*116,12,12,10,steel);
  }
  // Trapezoid backing plate with a recessed twist-lock socket.
  const front=(x,y,w)=>span(8,t=>[x-3*(2*t-1)**2,y,w*(2*t-1)]);
  loft([front(123,1619,24),front(144,1625,31),front(150,1641,38),
    front(144,1665,34),front(134,1677,23),front(102,1686,19)],stone,poly,false);
  box(149,1645,0,12,28,49,joint,grip);
  box(156,1644,0,5,19,38,black,metal);
  stud(160,1645,0,11,14,14,brass,metal);
  for(const s of sides)stud(147,1666,23*s,7,8,8,steel);
  yoke(tools,floor,joint,edge);
}
