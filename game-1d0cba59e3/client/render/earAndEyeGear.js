const sides=[-1,1],tau=Math.PI*2,span=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
const black='#21262b',rubber=.86,cloth=.92,glass=.11,poly=.68,metal=.35;
const steel='#9e9e93';
function temples({cord,stud},floor,frame,hardware,wire){
  for(const s of sides){
    const arm=floor?[[106,1575,86],[81,1576,76],[67,1571,37],[62,1568,-31],[75,1566,-75]]:
      [[107,1574,86],[85,1576,93],[44,1579,98],[8,1583,98],[-24,1578,93],[-41,1556,88]];
    cord(arm.map(([x,y,z])=>[x,y,z*s]),wire,frame,poly);
    cord(arm.slice(-3).map(([x,y,z])=>[x,y,z*s]),wire+1.2,black,rubber);
    stud(104,1578,s*86,10,10,11,hardware,metal);
  }
}

// A convex lens with a fully bound edge, matching the curvature of
// the temple arm. The two lenses are independently shaped and bridged.
function lens({loft,cord},side,frame,tint,shape,lift,depth,rim){
  const ring=(radius,k=0)=>span(24,t=>{
    const p=v=>Math.sign(v)*Math.abs(v)**shape;
    const u=p(Math.cos(t*tau))*radius,v=-p(Math.sin(t*tau))*radius;
    const z=side*47+u*(39+5*v);
    return [155-z*z*.0065+k-5*radius*radius,1568+depth*v+lift*side*u,z];
  });
  const surface=[ring(.003),ring(.28),ring(.54),ring(.8),ring(1)];
  loft(surface,tint,glass);
  loft([ring(.98,-7),ring(1.06,-4),ring(1.07,1),ring(.96,1)],frame,poly);
  cord(surface[4],rim,frame,poly);
  // The upper reinforcement and rim share the same curve so the
  // ends meet the lens even at a glancing angle.
  return ring(1.02,2).slice(12);
}
export function cutGlasses(t,helmet,floor){
  const {cord,box}=t;
  const oxblood='#813c43',frame='#7a4046';
  for(const s of sides){
    const brow=lens(t,s,oxblood,'#719397',.86,5,23,2.6);
    cord(brow,4,frame,poly);
    box(108,1570,s*87,16,10,6,'#b8c2c1',metal);
  }
  cord([[149,1572,-10],[153,1579,-5],[154,1581,0],[153,1579,5],[149,1572,10]],3,steel,metal);
  temples(t,floor,frame,steel,3.7);
}
export function slateShades(t,helmet,floor){
  const {cord,box}=t;
  const copper='#a9573f',rim='#343d42';
  for(const s of sides){
    const brow=lens(t,s,rim,'#263b47',.55,2,26,4.6);
    cord(brow,4,copper,poly);
    box(107,1573,s*87,20,13,9,copper,poly);
  }
  cord([[144,1580,-15],[153,1584,0],[144,1580,15]],4.5,rim,poly);
  cord([[145,1594,-17],[154,1593,0],[145,1594,17]],3,copper,metal);
  temples(t,floor,rim,copper,5.5);
}
export function blastVisor({loft,cord,box,stud},helmet,floor){
  const orange='#d37932',lens='#477682';
  const row=(v,k=0)=>span(32,t=>{
    const q=2*t-1,angle=q*1.28;
    const h=1519+v*86+19*q*q*(1-v)-7*q*q*v+29*Math.exp(-48*q*q)*(1-v);
    return [49+(111+k)*Math.cos(angle)+5*Math.sin(v*Math.PI),h,(107+k)*Math.sin(angle)];
  });
  loft(span(8,u=>row(u)) ,lens,glass,false);
  for(const h of [0,1]){
    const deep=span(5,u=>row(h,-u*18));
    loft(h?deep:deep.reverse(),black,rubber,false);
    cord(row(h,1),5,black,rubber);
    cord(row(h,4),3,orange,poly);
  }
  for(const s of sides){
    const side=span(6,u=>row(u)[s===1?32:0]);
    cord(side,9,black);
    box(75,1540,s*101,18,53,14,orange,poly);
    stud(77,1572,s*110,11,12,6,steel,metal);
    const path=floor?[[75,1560,94],[42,1556,69],[46,1552,24],[52,1554,0]]:
      [[75,1562,99],[46,1575,100],[3,1580,99],[-69,1580,76],[-109,1576,0]];
    cord(path.map(([x,y,z])=>[x,y,z*s]),9,black,cloth,22);
  }
}
function receiver({loft,cord},s,offset,w,h,depth,c){
  const disk=(z,r)=>span(20,u=>{
    const a=-tau*s*u;
    return [-12+w*r*Math.cos(a),1557+h*r*Math.sin(a),s*z];
  });
  const section=[[0,.78],[.22,1],[.62,.98],[.8,.84],[1,.64],[1.02,.01]]
    .map(([d,r])=>disk(offset+depth*d,r));
  loft(section.slice(0,3),black,rubber);loft(section.slice(2),c,poly);
  cord(section[2],2,black,rubber);
}
export function earhooks(t,helmet,floor){
  const {cord,box,stud}=t;
  const blue='#50667a',yellow='#d5a656';
  for(const s of sides){
    // Slim transducers sit inside separate soft over-ear hooks.
    receiver(t,s,78,27,35,36,blue);
    const hook=[[-23,1526],[-46,1533],[-53,1572],[-35,1597],[-6,1606],
      [16,1596],[26,1582],[20,1560],[4,1551]];
    cord(hook.map(([x,y])=>[x,y,s*103]),6,black,rubber);
    cord(hook.slice(2,7).map(([x,y])=>[x,y,s*108]),3.5,blue,poly);
    box(-13,1556,s*115,17,31,7,yellow,poly);
    stud(-13,1561,s*119,8,8,4,black);
    // The rear cable follows the skull. The floor model folds it in.
    const lead=floor?[[-30,1525,99],[-28,1503,68],[-25,1502,33],[-16,1498,0]]:
      [[-30,1525,99],[-65,1507,80],[-87,1506,49],[-94,1505,0]];
    cord(lead.map(([x,y,z])=>[x,y,z*s]),3,blue,rubber);
  }
  const lead=floor?[[5,1544,104],[21,1522,88],[26,1511,54],[20,1515,28]]:
    [[5,1544,104],[56,1510,115],[107,1491,86],[152,1493,54]];
  cord(lead,3,black,rubber);
  stud(...lead.at(-1),24,13,17,black,rubber);
}
export function horizon(t,helmet,floor){
  const {cord,stud,box}=t;
  const cyan='#82b4c4',navy='#29465a';
  for(const s of sides){
    receiver(t,s,77,51,67,65,navy);
    const arc=span(15,u=>{
      const a=(u-.5)*Math.PI*1.53;
      return [-12+32*Math.cos(a),1557+43*Math.sin(a),s*136];
    });
    cord(arc,6,cyan,poly);
    box(-13,1557,s*143,25,52,9,cyan,poly);
    stud(-13,1569,s*148,14,16,7,navy);
    for(const x of [-19,-12,-5])box(x,1546,s*149,3,13,3,navy,rubber);
    for(const k of sides){
      const x=-12+36*k;
      cord([[x,1554,s*122],[x,1593,s*126],[-10+20*k,1629,s*108]],4,navy,metal);
      stud(x,1554,s*125,13,13,11,steel);
    }
    box(-12,1628,106*s,48,21,21,navy,poly);
  }
  if(!helmet||floor){
    const top=span(25,u=>{
      const a=(u-.5)*2.49;
      return [-10,1591+102*Math.cos(a),109*Math.sin(a)];
    });
    cord(top,9,black,rubber,29);
    cord(top.map(([x,y,z])=>[x,y+5,z*1.045]),7,cyan,poly,20);
    for(const k of [6,12,19])stud(...top[k],34,22,19,navy,rubber);
  }
  const boom=floor?[[15,1529,117],[39,1496,91],[40,1482,46],[39,1480,4]]:
    [[15,1529,117],[62,1492,114],[113,1483,96],[164,1481,51]];
  cord(boom,5,navy,rubber);
  stud(...boom.at(-1),30,28,42,black,rubber);
}
