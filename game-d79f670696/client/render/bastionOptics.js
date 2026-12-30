import {driver,crownBand} from './yardHeadwear.js';
const tau=Math.PI*2,sides=[-1,1],span=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
const ink='#212527',iron='#9b9e93',rubber=.86,plastic=.68,metal=.35,cloth=.92,glass=.11;
export function nightClerk(t,helmet,floor){
  const {cord,box,stud}=t;
  const oxide='#aa523a',charcoal='#323a40';
  // Compact radio headset. A short signal coil links the elastic
  // suspension to a replaceable battery on the far cup.
  for(const s of sides){
    driver(t,s,-13,1558,38,42,.97,125,oxide,charcoal);
    const clip=[[-43,1553],[-48,1575],[-37,1599],[-4,1612],[20,1598],[26,1569],[20,1552]];
    cord(clip.map(([x,h])=>[x,h,114*s]),4,iron,metal);
    cord([[-14,1605,114*s],[-16,1619,109*s],[-20,1639,101*s]],6,ink,plastic,25);
    box(-14,1619,109*s,26,16,12,oxide,plastic);
    if(s===1){
      const coil=span(28,u=>[-31+4*Math.sin(10*tau*u),1616-u*39,112+5*Math.cos(10*tau*u)]);
      cord(coil,2,ink);
      stud(-12,1558,s*128,44,44,13,charcoal,plastic);
      for(let i=-1;i<=1;i++)box(-10,1557+i*8,136,24,4,4,oxide,plastic);
    }else{
      box(-13,1539,-125,37,40,14,charcoal,plastic);
      box(-13,1577,-125,36,6,14,iron,metal);
    }
  }
  if(!helmet||floor)crownBand(t,oxide,1692,27);
  const mic=floor?[[16,1544,112],[51,1511,87],[50,1492,39],[26,1497,1]]:
    [[16,1544,112],[61,1519,114],[122,1497,82],[155,1498,35]];
  cord(mic,4,charcoal);stud(...mic.at(-1),22,18,39,ink,rubber);
}

export function survey(t,helmet,floor){
  const {cord,box,stud}=t;
  const red='#863c47',ash='#b6bfb7';
  // Studio-style oblong monitoring cups, alloy folding forks and a
  // broad suspended leather band. The mic is mounted on the left.
  for(const s of sides){
    driver(t,s,-10,1555,47,62,.77,140,red,ink);
    const outline=span(20,t=>{
      const a=t*tau;
      return [-12+30*Math.cos(a),1556+43*Math.sin(a),140*s];
    });
    cord(outline,4,ash,metal);
    for(let i=-2;i<=2;i++){
      const h=59-6*Math.abs(i);
      box(-12+i*9,1556-h/2,141*s,5,h,5,ink,plastic);
    }
    for(const v of sides){
      const x=-11+44*v;
      stud(x,1560,s*122,13,13,17,ash,metal);
      cord([[x,1560,s*129],[x+6*v,1590,s*119],[-14+23*v,1622,s*111],
        [-14,1629,s*107]],4,ash,metal);
    }
    box(-14,1611,s*107,39,24,18,ink,plastic);
    box(-14,1621,s*116,23,6,6,red,plastic);
  }
  if(!helmet||floor){
    crownBand(t,ash,1699,47);
    const pad=span(18,u=>[-14,1590+96*Math.cos(2*u-1),109*Math.sin(2*u-1)]);
    cord(pad,6,red,cloth,48);
  }
  const mic=floor?[[19,1524,-128],[33,1496,-83],[26,1489,-35],[22,1493,0]]:
    [[19,1524,-128],[58,1485,-115],[115,1484,-81],[153,1481,-35]];
  cord(mic,5,ink);stud(...mic.at(-1),27,23,42,ink,rubber);
}

function strap({cord,box,stud},floor,shell,buckle){
  for(const s of sides){
    const route=floor?[[122,1580,15],[91,1588,73],[82,1577,72],[77,1573,0]]:
      [[122,1581,9],[107,1587,53],[67,1583,92],[4,1583,102],[-65,1577,92],[-104,1572,51],[-117,1570,0]];
    cord(route.map(([x,h,z])=>[x,h,z*s]),7,ink,cloth,37);
    cord(route.map(([x,h,z])=>[x+3,h+7,z*1.05*s]),3,shell,cloth,11);
    box(83,1567,s*82,35,31,14,shell,plastic);
    stud(89,1585,s*89,13,12,9,buckle,metal);
  }
}
function barrel({loft,cord,stud},z,h,k,len,splay,c,accent,lens,knurl){
  const ring=(d,r)=>span(20,t=>{
    const a=t*tau;
    return [112+d,h+k*r*Math.cos(a),z+splay*d-k*r*Math.sin(a)];
  });
  // Flexible eyecup, hard housing, focus ring and recessed front glass.
  const eyecup=[[0,19],[3,34],[7,36],[21,31],[27,29]].map(r=>ring(...r));
  loft(eyecup,ink,rubber);
  const housing=[[20,28],[27,32],[len*.53,32],[len*.58,29],[len-24,29],[len-22,33]].map(r=>ring(...r));
  loft(housing,c,plastic);cord(housing[2],2.3,accent,metal);
  const focus=[[len-25,32],[len-22,35],[len-5,35],[len,32],[len,27],[len-6,25]].map(r=>ring(...r));
  loft(focus,ink,rubber);cord(focus[3],2,accent,metal);
  for(let i=0;i<knurl;i++){
    const a=tau*i/knurl,y=h+35*k*Math.cos(a),w=z+splay*(len-13)-35*k*Math.sin(a);
    stud(112+len-13,y,w,15,5,5,'#41484a',rubber);
  }
  loft([ring(len-6,25),ring(len-3,19),ring(len-2,8),ring(len-1,.1)],lens,glass);
}

export function lampwick(t,helmet,floor){
  const {cord,stud,box}=t,leather='#ad7855',teal='#43847f';
  strap(t,floor,leather,teal);
  // Offset monocular on a hinged dogleg, with a side battery barrel.
  barrel(t,42,1567,1.06,126,.017,leather,teal,'#4c928c',14);
  cord([[117,1585,0],[142,1621,0],[166,1621,2],[178,1617,34],[176,1593,44]],8,ink,plastic,28);
  stud(152,1620,2,24,23,39,teal,metal);
  box(186,1583,69,75,27,24,'#5e4940',plastic);
  stud(225,1597,69,15,28,23,ink);
  box(186,1608,69,33,7,9,teal);
}
export function snowblind(t,helmet,floor){
  const {box,stud,cord}=t,powder='#5d7183',brass='#dfad50';
  strap(t,floor,powder,brass);
  for(const s of sides){
    barrel(t,s*42,1570,1,115,0,powder,brass,'#468988',12);
    cord([[128,1611,0],[163,1617,13*s],[181,1612,s*42],[184,1596,s*42]],10,powder,plastic,24);
    stud(171,1618,s*37,16,13,20,brass,metal);
  }
  box(160,1557,0,44,34,41,ink,plastic);
  box(150,1597,0,48,34,37,powder,plastic);
  stud(182,1610,0,23,21,23,ink,rubber);
  for(const z of [-6,6])box(144,1631,z,30,5,7,brass,metal);
}
export function starling(t,helmet,floor){
  const {cord,box,stud}=t,blue='#304f70',cream='#e3d9c0';
  strap(t,floor,blue,cream);
  // Splayed side channels flank a longer central lens. Each channel
  // has its own retaining collar and focusing teeth.
  for(const s of sides){
    barrel(t,s*59,1569,.82,115,.134*s,blue,cream,'#4b7d7f',10);
    cord([[146,1602,0],[170,1612,s*24],[179,1608,s*63],[174,1587,s*70]],9,blue,plastic,24);
    box(177,1601,55*s,42,13,39,ink,plastic);
    stud(181,1616,s*55,21,12,18,cream,metal);
  }
  barrel(t,0,1561,.89,133,0,'#3c4856',blue,'#5f9b96',14);
  box(157,1596,0,59,38,48,blue,plastic);
  box(164,1633,0,29,5,35,ink,plastic);
  for(const z of [-9,0,9])box(187,1614,z,7,9,5,cream);
}
