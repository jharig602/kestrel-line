// A flexible field hood and two distinct neck layers. The cutouts follow
// the eyes on the head joint, with a separate relaxed form when dropped.
const sides=[-1,1],span=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n)),tau=Math.PI*2;
const fabric=.92,grip=.86,metal=.35,black='#262c27';
function gathered([h,x,d,w],turn,ripple){
  return span(32,t=>{
    const a=tau*t,c=Math.cos(a),s=Math.sin(a),fold=Math.sin(9*a+h*.022)*ripple;
    return [x+(d+fold)*c,h+turn*s+fold,w*s+.65*fold];
  });
}
function collapse(b,scale){
  for(let i=0;i<b.p.length;i+=3){
    b.p[i]*=scale;
    const x=b.n[i]/scale,m=Math.hypot(x,b.n[i+1],b.n[i+2]);
    b.n[i]=x/m;b.n[i+1]/=m;b.n[i+2]/=m;
  }
}
export function driftHood({b,loft,cord,stud},helmet,floor){
  const sage='#65744c',hem='#374731',cordage='#dfd4ae',lining='#819163';
  const mantle=[[1369,-12,123,138],[1378,-12,130,143],[1394,-4,121,132],
    [1410,1,114,128],[1426,3,104,116],[1448,5,109,119],
    [1472,13,112,110],[1494,13,112,103],[1514,14,111,99],
    [1527,12,111,94]].map((r,i)=>gathered(r,i<4?7:2,i<6?5:2));
  loft(mantle,sage);
  cord(mantle[1],5,hem);cord(mantle[4],5,lining,fabric);
  // Arc from the edge of one cheek around the back to the other.
  const panel=(h,d,w,cut)=>span(28,t=>{
    const a=cut+t*(tau-2*cut);
    return [-6+d*Math.cos(a),h+3*Math.sin(4*a),w*Math.sin(a)];
  });
  const panels=[panel(1491,112,101,.78),panel(1534,113,99,.91),
    panel(1578,115,99,.94),panel(1604,117,97,.82),panel(1622,114,98,.63)];
  loft(panels,sage,fabric,false);
  for(const i of [0,28])cord(panels.map(r=>r[i]),5,hem,fabric);
  if(!helmet||floor){
    const cap=[[1614,5,117,100],[1632,1,119,103],[1657,-2,103,91],
      [1681,-5,78,69],[1694,-3,52,47],[1701,-3,27,26],[1703,-3,2,2]]
      .map(r=>gathered(r,0,1.4));
    loft(cap,sage);
    cord(cap[0],4,hem);
    // A second fold of cloth follows the crown above the goggle strap.
    const binding=[cap[0],cap[1].map(([x,y,z])=>[1.04*x,y-8,1.04*z]),cap[1]];
    loft(binding,lining);
    cord(binding[2],2.8,hem,fabric);
    cord(cap.map(row=>row[16]).concat(cap.slice(0,-1).reverse().map(row=>row[0])),2,lining,fabric);
    if(floor)loft([
      span(20,t=>[34,1511,88*(t*2-1)]),span(20,t=>[11,1621,93*(t*2-1)])],black,fabric,false);
  }
  const lip=span(20,t=>{
    const q=2*t-1;
    return [143-64*q*q,1534-12*Math.abs(q)+9*Math.cos(q*5),82*q];
  });
  const fold=[-47,-24,-6,0].map(d=>lip.map(([x,y,z])=>[x+d*.33,y+d,z]));
  loft(fold,lining,fabric,false);cord(lip,4,hem);
  for(const s of sides){
    const lanyard=[[110,1502,59],[113,1460,60],[123,1431,63],[136,1389,54]];
    cord(lanyard.map(([x,y,z])=>[x,y,z*s]),2.8,cordage,fabric);
    stud(125,1436,61*s,15,20,11,black,grip);
    stud(136,1392,54*s,7,13,7,hem,grip);
  }
  if(floor)collapse(b,.45);
}

export function coal({b,loft,cord,box},helmet,floor){
  const russet='#ae5b2c',orange='#d47b36',edge='#493930',rib='#793c25';
  const loops=[[1378,0,129,149],[1389,3,136,156],[1414,7,134,144],
    [1431,10,114,132],[1439,11,128,143],[1461,15,121,123],
    [1479,13,117,109],[1488,15,106,105],[1502,17,114,104],
    [1520,21,108,96],[1526,22,110,94]]
    .map((r,i)=>gathered(r,7*Math.sin(i*.72),4));
  loft(loops.slice(0,4),russet);loft(loops.slice(3,7),orange);loft(loops.slice(6),russet);
  for(const j of [1,4,8])cord(loops[j],5,j===4?edge:rib,fabric);
  cord(loops[10],4,edge);
  // The free end runs diagonally beneath the upper turn and descends
  // over one side of the chest. Short cut fringe varies strand by strand.
  const flap=[[1320,149,-71],[1338,148,-73],[1397,148,-68],[1421,140,-62],
    [1450,136,-42],[1479,140,14],[1493,128,51],[1500,89,73]].map(([h,x,z],j)=>
      span(10,t=>[x+3*Math.cos(13*t+j)-9*(2*t-1)**2,h+(j>3?-23:7)*(2*t-1),z+38*(2*t-1)]));
  loft(flap,orange,fabric,false);
  for(const i of [0,10])cord(flap.map(row=>row[i]),2.4,edge,fabric);
  for(const i of [0,1])cord(flap[i],3.6,edge,fabric);
  for(const [i,[x,y,z]] of flap[0].entries())cord([[x,y,z],[x-2,y-8,z+2],
    [x+1,y-14-(i%4)*3,z+4*Math.sin(i)]],2.3,i%2?rib:orange,fabric);
  box(145,1363,-45,7,24,17,edge);
  if(floor)collapse(b,.38);
}

export function frost({b,loft,cord,stud},helmet,floor){
  const fleece='#ad714a',neck='#84513c',trim='#285f60',pile='#d2aa7d';
  // Dense tapered neck gaiter. A bound diagonal panel is pulled up
  // over the bridge of the nose and tucked under the goggles.
  const body=[[1381,-8,119,129],[1389,-5,124,137],[1406,-2,119,129],
    [1417,0,116,126],[1434,1,116,117],[1452,8,121,111],[1477,13,107,102],
    [1501,14,106,96],[1517,13,109,93]].map((r,i)=>gathered(r,5*Math.cos(i),2.8));
  loft(body,neck);
  cord(body[1],7,trim);cord(body[2],3,pile,fabric);
  const row=(v)=>span(24,t=>{
    const q=2*t-1,r=Math.abs(q);
    return [137-74*q*q+8*v-14*(1-v)**2,1426+107*v+(1-v)*16*q+
      v*(11*Math.exp(-28*q*q)-19*r),85*q];
  });
  const bib=span(8,row);
  loft(bib,fleece,fabric,false);cord(bib[8],4,trim);cord(bib[0],5,trim);
  for(const k of [0,24])cord(bib.map(r=>r[k]),4,trim,fabric);
  for(const s of sides){
    const panel=bib.slice(1,7).map((r,j)=>r[12+s*(6-j)]);
    cord(panel,2,pile,fabric);
  }
  for(let row=0;row<2;row++)for(let i=-3;i<=3;i++){
    const [x,y,z]=bib[row+5][12+i];
    stud(x+1,y,z,4,5,5,'#80543f',grip);
  }
  // Elastic tightening cord and lock at the nape.
  cord([[-106,1452,-38],[-113,1433,-46],[-123,1414,-39]],3,trim,fabric);
  stud(-115,1431,-44,12,14,15,black,metal);
  if(floor)collapse(b,.47);
}
