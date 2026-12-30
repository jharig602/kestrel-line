// Five independent head profiles. A flexible liner and a retention cup
// sit under the protective surfaces. The wearer faces positive X.
const sides=[-1,1],tau=2*Math.PI;
const span=(n,f)=>Array.from({length:n+1},(_,j)=>f(j/n));
const black='#21272a',iron='#525652',steel='#a1a39a',brass='#b18d55';
const fabric=.92,rubber=.86,plastic=.68,enamel=.73,metal=.35,glass=.11;
const ring=(x,h,d,w,slope=0,ear=0)=>span(36,t=>{
  const a=t*tau,s=Math.sin(a),c=Math.cos(a);
  return [x+d*c,h+slope*c+ear*s**4,w*s];
});
function liner({loft,cord},rim,floor){
  if(!floor)return;
  loft([ring(-7,1642,4,3),ring(-6,1626,67,57),rim.map(([x,y,z])=>[x*.82,y+8,z*.82]),rim],black,rubber);
  cord([[-108,1572,7],[-78,1554,56],[-12,1576,39],[65,1602,62]],4,iron,fabric,15);
}
function fastening({cord,stud},strap,accent){
  for(const s of sides){
    const v=[[-100,1590,65],[-92,1556,69],[-64,1518,67],[8,1464,79],
      [61,1450,58],[84,1447,30],[88,1447,0]];
    cord(v.map(([x,y,z])=>[x,y,z*s]),5,strap,fabric,16);
    cord([[84,1628,s*84],[80,1594,s*89],[57,1539,s*83],[43,1458,s*70]],4,strap,fabric,13);
    stud(47,1476,s*74,16,18,9,accent);
  }
}

export function switchyard(t,loaded,floor){
  const {loft,cord,stud,box}=t;
  const steelBlue='#455d72',rib='#566f83',trim='#232c36',orange='#d98238';
  const rim=[ring(-9,1500,123,111,18),ring(-9,1493,141,127,13),ring(-9,1505,146,132,14)];
  loft(rim,trim,rubber);
  const dome=[rim[2],ring(-9,1568,147,135),ring(-9,1628,151,134),
    ring(-9,1660,141,129),ring(-9,1688,122,116),ring(-9,1710,100,95),
    ring(-9,1724,67,65),ring(-9,1730,36,34),ring(-9,1732,2,2)];
  loft(dome,steelBlue,enamel);
  liner(t,rim[0],floor);
  const brow=(h,r,w,sweep=0)=>span(32,t=>{
    const u=2*t-1,a=u*1.45;
    return [11+r*Math.cos(a),h+u*u*sweep,w*Math.sin(a)];
  });
  // An armoured lower face protects the jaw beneath a narrow eye slot.
  const guard=[brow(1447,114,98,29),brow(1452,140,115,23),brow(1474,162,132,20),
    brow(1516,171,139,4),brow(1540,159,139),brow(1553,148,135),brow(1559,132,129)];
  loft(guard,steelBlue,plastic,false);
  cord(guard[1],7,trim);cord(guard[4],8,black);
  const shield=span(8,u=>brow(1540+u*67,161+7*Math.sin(u*Math.PI),141,5-7*u));
  loft(shield,'#2a505f',glass,false);
  for(const i of [0,8]){cord(shield[i],6,black);cord(shield[i].map(([x,h,z])=>[x+5,h,z]),2,iron,metal);}
  const lip=[brow(1606,163,143,-1),brow(1621,167,146,-4),
    brow(1648,148,139,-6),brow(1659,118,113)];
  loft(lip,steelBlue,enamel,false);
  cord(lip[1],5,trim);
  for(let j=-2;j<=2;j++)box(177-j*j*1.5,1624,j*19,8,15,9,orange,plastic);
  for(const s of sides){
    const plate=(z,d,w)=>span(18,u=>[-5+d*Math.cos(u*tau),1560-s*w*Math.sin(u*tau),z*s]);
    loft([plate(115,61,78),plate(139,58,76),plate(146,50,67),plate(150,42,57),
      plate(151,5,5)],trim,rubber);
    const latch=(z,r)=>span(16,u=>[28+r*Math.cos(u*tau),1581-s*r*Math.sin(u*tau),z*s]);
    loft([latch(130,36),latch(153,36),latch(159,26),latch(160,1)],rib,plastic);
    stud(28,1581,160*s,21,21,8,steel);
    box(28,1581,164*s,13,4,3,black,metal);
    for(let k=0;k<3;k++){
      const h=1480+17*k;
      cord([[164+k*4,h,50*s],[146+k*4,h+2,78*s],[115+k*5,h+7,103*s]],5,black);
    }
    cord([[-147,1514,47*s],[-149,1581,45*s],[-140,1653,45*s],[-111,1694,43*s],
      [-71,1719,36*s],[-32,1732,33*s],[15,1732,33*s],[70,1713,36*s],
      [110,1686,35*s],[131,1650,41*s]],9,rib,plastic,23);
    box(-48,1540,145*s,12,41,10,orange,plastic);
  }
  // Segment the neck curtain so it wraps back under the edge.
  const rear=(y,d,w)=>span(24,t=>{
    const a=(1-2*t)*1.42;
    return [-15-d*Math.cos(a),y+19*Math.sin(a)**2,w*Math.sin(a)];
  });
  const neck=[rear(1433,139,112),rear(1441,147,123),rear(1485,138,128),rear(1542,126,123)];
  loft(neck,trim,rubber,false);
  for(const row of neck.slice(0,3))cord(row,4,iron);
}

export function foundry(t,loaded,floor){
  const {loft,cord,stud}=t;
  const oxide='#92452e',hem='#572e24',warm='#b55d36',tan='#ca995c';
  // The hem of the fire-resistant hood fans out above the collar.
  const yoke=(h,r,w,cut)=>span(36,u=>{
    const a=u*tau,c=Math.cos(a),s=Math.sin(a),crimp=3*Math.sin(14*a+.024*h);
    return [-12+(r+crimp)*c,h+cut*Math.max(c,0)**.51,(w+crimp)*s];
  });
  const roll=[yoke(1422,138,137,194),yoke(1432,142,141,187),yoke(1467,128,138,155),
    yoke(1512,137,144,112),yoke(1553,135,145,73),yoke(1595,130,139,37),
    yoke(1635,132,126,6),ring(-10,1665,126,115),ring(-11,1696,105,98),
    ring(-14,1714,75,74),ring(-16,1722,42,46),ring(-14,1725,2,3)];
  loft(roll,oxide);
  liner(t,roll[0],floor);
  for(const k of [0,1,6])cord(roll[k],k===1?2:6,k===1?tan:hem,fabric);
  // Bound opening rises around the cheeks. Folded side flaps carry
  // reinforcing ribs and tape over the ear defenders.
  for(const s of sides){
    const curved=[[-39,1446,137],[18,1458,138],[58,1484,126],
      [71,1510,121],[88,1540,106],[103,1596,83],[111,1628,48],[124,1635,0]];
    cord(curved.map(([x,y,z])=>[x,y,z*s]),6,hem,fabric);
    cord(curved.slice(0,5).map(([x,y,z])=>[x-8,y+5,(z+3)*s]),4,tan,fabric);
    const pad=(y,d)=>span(12,u=>{
      const a=-s*(u-.5)*1.17;
      return [-10+d*Math.sin(a),y+4*Math.cos(a*8),s*d*Math.cos(a)];
    });
    const ribs=[[1456,137],[1476,145],[1502,144],[1535,151],[1568,154],[1601,144],[1627,129]]
      .map(r=>pad(...r));
    loft(ribs,warm,fabric,false);
    // Close the far cheek as well as the visible outer fabric. The lining
    // follows the rolled perimeter back into the side of the hood.
    const lining=ribs.map(row=>row.map(([x,y,z])=>[x*.96,y,z*.95]));
    loft(lining.slice().reverse(),hem,fabric,false);
    for(const edge of [0,12]){
      const skin=ribs.map(row=>row[edge]),inside=lining.map(row=>row[edge]);
      loft(edge?[skin,inside]:[inside,skin],hem,fabric,false);
      cord(skin,3,hem,fabric);
    }
    for(const row of ribs.slice(1,-1))cord(row,5,hem,fabric);
    const seam=roll.slice(5,-1).map(row=>row[s<0?33:3]);
    cord(seam,3,tan,fabric);stud(68,1570,133*s,11,12,11,brass);
  }
  cord(roll.map(row=>row[18]),4,hem,fabric);
}

export function brakeman(t,armoured,floor,clearOptics){
  const start=t.b.p.length;
  const {loft,cord,box,stud}=t;
  const cotton='#865038',rust='#985a3c',binding='#462f29',gold='#deae63';
  // Soft six-panel peaked work cap with a shallow crease at each seam.
  const crown=[ring(-4,1607,121,101,9),ring(-4,1614,124,105,9),
    ring(-4,1632,125,104,5),ring(-5,1663,118,98),ring(1,1689,98,78),
    ring(-9,1699,73,64),ring(-4,1708,38,34),ring(-3,1710,2,2)];
  loft(crown.slice(0,3),binding,fabric);
  for(let j=0;j<6;j++){
    const panel=crown.slice(2).map(r=>r.slice(j*6,j*6+7));
    loft(panel,j===0||j===5?rust:cotton,fabric,false);
    cord(panel.map(r=>r[0]),2.2,binding,fabric);
  }
  liner(t,crown[0],floor);
  stud(-3,1710,0,18,10,18,cotton,fabric);
  // Aim the rows from back to front and reverse the brim across Z for
  // an upward-facing top. Tuck the underbill against the sweatband.
  const brim=(v,k)=>span(24,t=>{
    const u=1-2*t;
    return [42+v*144-u*u*(v*110),1625-6*v-18*u*u+k,103*u];
  });
  const top=span(6,u=>brim(u,0));
  loft(top,cotton,fabric,false);
  loft([brim(1,-7),brim(0,-7)],binding,fabric,false);
  cord(top[6],4,binding,rubber);cord(top[5],1.7,gold,fabric);
  for(const s of sides){
    const line=crown.slice(2,-1).map(row=>row[s<0?32:4]);
    cord(line,3.5,gold,fabric,9);
    stud(-12,1656,s*101,11,12,8,binding,metal);
    stud(-12,1657,s*104,6,6,4,brass);
  }
  box(-127,1621,0,11,17,55,binding);box(-133,1621,13,4,18,16,brass,metal);
  // Reverse the cap when the wearer has a flip-up night assembly.
  if(clearOptics)for(let j=start;j<t.b.p.length;j+=3){
    t.b.p[j]*=-1;t.b.p[j+2]*=-1;
    t.b.n[j]*=-1;t.b.n[j+2]*=-1;
  }
}

export function rivet(t,loaded,floor){
  const {loft,cord,stud,box}=t;
  const enamelled='#737e79',rim='#4a5551',leather='#624637';
  // Broad flared edge and a single pressed crown. Rivets follow the
  // sloping skirt and sit under the rolled steel lip.
  const bowl=[ring(-5,1591,136,116,16,13),ring(-5,1595,157,140,16,14),
    ring(-5,1600,158,141,16,14),ring(-5,1614,137,123,14,9),
    ring(-5,1627,131,118,8,6),ring(-6,1656,126,113),ring(-6,1681,116,107),
    ring(-9,1702,95,89),ring(-12,1718,65,67),ring(-10,1725,34,35),ring(-9,1727,2,2)];
  loft(bowl.slice(0,4),rim,metal);loft(bowl.slice(3),enamelled,enamel);
  liner(t,bowl[0],floor);
  cord(bowl[1],5,iron,metal);cord(bowl[3],3,steel,metal);
  for(let i=0;i<36;i+=3){
    const [x,y,z]=bowl[4][i];
    stud(x,y,z,15,15,15,rim);stud(x*1.031,y,z*1.038,10,10,10,brass);
  }
  const flap=(y,d,w)=>span(18,t=>{
    const a=(1-2*t)*.87;
    return [-16-d*Math.cos(a),y+24*Math.sin(a)**2,w*Math.sin(a)];
  });
  const skirt=[flap(1487,105,118),flap(1497,113,118),flap(1567,111,125),flap(1601,114,129)];
  loft(skirt,leather,fabric,false);
  cord(skirt[0],4,black);
  for(const s of sides)box(-128,1540,34*s,10,90,16,'#775a41');
  if(!floor)fastening(t,leather,brass);
}

export function trail(t,loaded,floor){
  const {loft,cord,stud,box}=t;
  const umber='#815435',web='#4d3529',sand='#c28b50',honey='#deae62';
  const shell=[ring(-7,1578,118,103,38,41),ring(-7,1573,132,115,38,41),
    ring(-7,1585,135,114,38,41),ring(-7,1639,134,116),ring(-7,1668,124,110),
    ring(-6,1696,104,94),ring(-9,1712,68,64),ring(-9,1718,38,34),ring(-9,1720,2,2)];
  loft(shell.slice(0,3),web,rubber);loft(shell.slice(2),umber,plastic);
  liner(t,shell[0],floor);
  cord(shell[2],4,sand,fabric);
  // Faded twin trail stripes run over the curved crown and turn
  // downward into a leather keeper behind the head.
  for(const s of sides){
    const path=[[-141,1555],[-143,1606],[-140,1646],[-129,1674],[-106,1696],[-65,1716],
      [-26,1719],[19,1718],[56,1711],[98,1688],[121,1657],[125,1620]];
    cord(path.map(([x,y])=>[x,y,s*22]),4,honey,fabric,21);
    const side=[[-104,1599,83],[-83,1616,98],[-31,1636,114],[36,1637,110],[80,1627,91]];
    cord(side.map(([x,y,z])=>[x,y,z*s]),9,web,plastic);
    for(const [x,y,z] of side.slice(1))stud(x,y,(z+8)*s,10,10,10,steel);
    box(-145,1572,22*s,7,19,28,web,rubber);
  }
  box(126,1650,0,17,26,39,web,plastic);box(136,1650,0,6,15,26,brass,metal);
  if(!floor)fastening(t,web,steel);
}
