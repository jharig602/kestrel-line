import {THREE,matrixAt} from './surface.js';
import {roomModel} from './roomModels.js';

// Leave the long axis and displayed side of each occupied slot intact.
// All props, including the chair backs and hanging cloth, live in that slot.
const disk=new THREE.CylinderGeometry(.5,.5,1,10);
const cone=new THREE.CylinderGeometry(.29,.5,1,10);
const puff=new THREE.SphereGeometry(.5,8,5);
const oak='#825131',cedar='#be8850',ink='#1c2529',iron='#41494d',metal='#909d9b',
  gold='#d29a47',brass='#a77640',paper='#f2dfb5',chalk='#e6dfcc',mint='#90b8ab',
  teal='#246060',blue='#314e71',red='#a93e2c',brick='#913f30',wine='#7c2a35';
const sides=[-1,1];
const lit=new THREE.Color().setRGB(1.75,.91,.34);

export function crossingRoom(b,f){
  const {venue,model,x,y,w,h}=f;
  const turned=h>w,angle=turned?-Math.PI/2:0;
  const pt=(u,a,v)=>turned?[x+w/2-v,a,y+h/2+u]:[x+w/2+u,a,y+h/2+v];
  const box=(u,a,v,l,t,d,c,kind=22,turn=0)=>{
    const start=b.uv.length;
    b.box(...pt(u,a,v),l,t,d,c,angle+turn,.19);
    b.finish(start,kind);
  };
  const shape=(geo,u,a,v,l,t,d,c,kind=22)=>{
    const start=b.uv.length;
    b.add(geo,matrixAt(...pt(u,a+t/2,v),l,t,d,angle),c,.21);
    b.finish(start,kind);
  };
  const can=(u,a,v,d,t,c)=>shape(disk,u,a,v,d,t,d,c);
  const rod=(u,a,v,X,Y,Z,r,c)=>b.limb(pt(u,a,v),pt(X,Y,Z),r,c);
  const face=(u,a,v,l,t,c)=>box(u,a,v,l,t,.018,c);
  function legs(u,v,L,D,H){
    for(const s of sides)for(const q of sides)box(u+s*(L/2-.09),0,v+q*(D/2-.08),.061,H,.061,oak,37);
    box(u,H-.07,v,L,.07,D,cedar,37);
  }
  function lamp(u,a,v){
    can(u,a,v,.2,.034,iron);
    rod(u,a+.03,v,u-.08,a+.34,v,.032,brass);
    rod(u-.08,a+.34,v,u+.08,a+.45,v,.035,gold);
    shape(cone,u+.08,a+.32,v,.29,.145,.29,teal);
    can(u+.08,a+.307,v,.22,.018,lit);
  }
  function ledger(u,a,v){
    box(u,a,v,.44,.044,.325,wine,30);
    for(const s of sides){
      box(u+s*.104,a+.044,v,.197,.016,.296,paper,30);
      for(let j=0;j<4;j++)box(u+s*.104,a+.06,v-.089+j*.05,.14-j*.011,.004,.009,ink);
    }
  }
  function curtain(u,v,n,a,c,d){
    for(let i=0;i<n;i++)box(u+i*.1,a,v+i%2*.034,.105,1.33-i%3*.026,.037,i%2?c:d,15);
    rod(u-.092,a+1.335,v,u+n*.1,a+1.335,v,.044,metal);
    if(model==='exam')rod(u+n*.1,a+1.335,v,.92,a+1.335,v,.044,metal);
  }
  function chair(u,v,sign,c){
    legs(u,v,.49,.4,.428);
    box(u,.427,v,.49,.066,.39,c,15);
    for(const s of sides)box(u+s*.201,.388,v+sign*.174,.046,.522,.045,oak,37);
    box(u,.689,v+sign*.17,.46,.172,.05,c,15);
    box(u-.074,.793,v+sign*.17,.19,.018,.056,cedar,37);
  }
  function tray(u,a,v,L,c){
    box(u,a,v,L,.042,.39,c);
    for(const s of sides){
      box(u,a+.04,v+s*.18,L,.076,.03,c);
      box(u+s*(L/2-.015),a+.04,v,.03,.076,.35,c);
    }
  }

  // Single-purpose replacements keep the clearances of the older generic
  // models. Other improvements below reuse the existing furniture body.
  if(venue==='stationer'&&model==='line'){
    legs(0,0,1.91,.88,.86);
    box(-.47,.86,-.18,.91,.83,.32,oak,37);
    face(-.47,.92,-.013,.82,.69,ink);
    for(let j=0;j<3;j++)for(let i=0;i<5;i++)face(-.79+i*.16,1+j*.2,.006,.067,.083,i===j?gold:metal);
    for(let j=0;j<3;j++){
      const x=-.79+j*.16;
      rod(x,1.04,.011,x+.09,.93,.19,.023,red);
      rod(x+.09,.93,.19,x+.28,1.28,.01,.023,red);
    }
    // Matching brass floor gland at the reel and patch panel. The trunk
    // between the two cabinets is below the floor, clear of the aisle.
    can(-.77,0,-.144,.177,.056,brass);
    rod(-.77,.056,-.144,-.77,.923,-.144,.058,red);
    // Paper reel, emerging message and rocking telegraph key.
    can(.28,.86,-.23,.35,.13,iron);can(.28,.99,-.23,.29,.05,paper);
    can(.28,1.04,-.23,.087,.03,brass);
    rod(.39,1.023,-.27,.8,.88,-.27,.052,paper);
    box(.46,.86,.146,.71,.08,.34,ink);
    box(.39,.94,.15,.13,.15,.19,brass);
    rod(.155,1.12,.15,.71,1.03,.15,.056,gold);
    can(.71,1.04,.15,.14,.075,iron);
    return;
  }
  if((venue==='bakeryRow'&&model==='family')||(venue==='warden'&&model==='interview')){
    legs(0,0,1.73,.96,.8);
    chair(-.19,-.74,-1,teal);chair(.18,.74,1,venue==='warden'?teal:wine);
    if(venue==='warden'){
      ledger(.19,.8,.074);lamp(-.59,.8,-.2);
      box(.57,.801,-.15,.03,.03,.29,ink,22,-.32);
    }else{
      for(const s of sides){
        can(.2*s,.8,.211*s,.295,.029,chalk);
        can(.2*s,.83,.211*s,.142,.13,teal);
        can(.2*s,.96,.211*s,.122,.008,'#402015');
      }
      can(.62,.8,-.2,.16,.31,blue);
    }
    return;
  }
  if(venue==='bookshop'&&model==='books'&&h===1){
    legs(0,0,1.91,.889,.82);
    lamp(-.684,.82,-.184);ledger(-.489,.82,.194);
    box(.454,.82,-.08,.78,.119,.372,oak,37);
    box(.454,.937,-.093,.506,.68,.104,wine,30);
    face(.454,1.45,-.033,.36,.048,gold);
    face(.454,1.08,-.033,.258,.235,paper);
    for(let j=0;j<4;j++)box(.41,.824+j*.083,.219,.574,.083,.335,j%2?teal:blue,30);
    return;
  }
  if(venue==='kilnRow'&&model==='kiln'){
    box(-.15,0,0,1.56,1.48,.85,'#634840',37);
    for(let j=0;j<9;j++)for(let i=0;i<5;i++){
      if(i>0&&i<4&&j>1&&j<6)continue;
      box(-.75+i*.3,j*.16,.418,.292,.149,.119,j%2?brick:'#ad6444');
    }
    face(-.15,.31,.434,.9,.65,ink);
    for(const s of sides)rod(-.15+s*.29,.38,.452,-.15-s*.23,.56,.452,.064,red);
    box(-.15,1.48,0,1.61,.114,.92,iron);
    shape(cone,-.15,1.59,0,1.2,.281,.82,iron);
    can(-.15,1.87,0,.4,.45,ink);
    for(const a of [1.92,2.23])can(-.15,a,0,.427,.046,metal);
    // Insulated return and narrow rack on the side away from the bed.
    box(.89,0,0,.159,1.85,.91,'#bcb1a1');
    for(const a of [.48,.81,1.14])box(.724,a,0,.221,.051,.78,iron);
    for(const v of [-.22,.03,.28])can(.722,.86,v,.172,.18,cedar);
    return;
  }
  if(venue==='stable'&&model==='stall'){
    for(const s of sides)box(s*.411,0,.14,.116,1.48,.609,oak,37);
    for(let j=0;j<5;j++)box(0,.09+j*.159,.37,.75,.15,.075,cedar,37);
    rod(-.35,.17,.428,.35,.819,.428,.071,oak);
    for(const a of [.17,.726])face(-.245,a,.462,.305,.061,iron);
    tray(0,.33,-.186,.774,iron);box(0,.405,-.186,.67,.022,.31,'#577875');
    for(const s of sides)box(.31*s,0,-.18,.066,.34,.18,oak);
    for(let j=0;j<19;j++)box(Math.sin(j)*.32,.012,-.15+Math.cos(j*13)*.19,.23,.017,.026,gold,31,j*.8);
    return;
  }
  if(venue==='freightHouse'&&model==='timetable'){
    legs(0,.17,1.89,.526,.51);
    for(const s of sides)box(.847*s,0,-.28,.082,2.08,.12,oak,37);
    box(0,.54,-.122,1.83,.32,.087,cedar,37);
    box(0,1.03,-.19,1.88,1.04,.133,ink);
    face(-.32,1.88,-.11,1.115,.12,gold);
    for(let j=0;j<4;j++){
      const y=1.15+j*.178;
      face(-.719,y,-.11,.21,.07,j===2?red:paper);
      face(-.34,y,-.11,.41+j*.02,.063,paper);
      for(const i of [0,1,3,4])face(.034+i*.048,y,-.11,.033,.085,gold);
    }
    face(.6,1.11,-.11,.531,.883,paper);
    for(let j=0;j<4;j++){
      const x=j%2?.7:.5,y=1.22+j*.207;
      if(j)rod(1.2-x,y-.207,-.09,x,y,-.09,.025,red);
      face(x,y-.034,-.08,.059,.066,blue);
    }
    return;
  }

  roomModel(b,f);
  switch(venue+'/'+model){
    case 'chemist/exam':
      for(const s of sides)box(s*.92,0,-.455,.028,2.043,.029,metal);
      curtain(-.855,-.45,14,.677,mint,'#659e98');
      break;
    case 'chemist/stock':
      for(const x of [-.5,.5])for(let j=0;j<4;j++){
        face(x,.4675*j+.017,.46,.6,.107,paper);
        face(x-.05,.4675*j+.058,.474,.37,.02,j%2?red:teal);
      }
      break;
    case 'chemist/dispense':
      face(0,.253,.479,.56,.55,teal);
      face(0,.343,.49,.086,.366,mint);face(0,.481,.49,.366,.086,mint);
      break;
    case 'stationer/cables':
      can(-.025,0,.286,.149,.103,brass);
      rod(-.025,.081,.286,-.275,.724,.351,.052,red);
      rod(-.275,.724,.351,-.455,.977,.442,.052,red);
      for(const s of sides)box(.5*s,.946,.45,.169,.069,.026,gold);
      break;
    case 'stationer/counter':
      tray(.974,.96,.015,.624,oak);
      box(.974,1.003,.015,.485,.043,.283,paper,30);
      for(const s of sides)box(.961,1.048,s*.049,.385,.008,.019,ink);
      break;
    case 'bakehouse/oven':
      // Shallow capture hood on the oven back with a low top outlet.
      for(const s of sides)box(s*.793,1.84,-.306,.059,.33,.065,iron);
      box(0,2.12,0,1.883,.106,.867,metal,12);
      box(0,2.225,-.15,.714,.141,.435,iron,17);
      for(let j=-4;j<=4;j++)box(j*.066,2.366,-.15,.023,.012,.323,ink);
      break;
    case 'bakehouse/dough':
      for(let j=0;j<49;j++){
        const u=Math.sin(j*7)*1.32;
        box(u,1.139,.19+.083*Math.cos(j*9),.083,.004,.043,chalk,31,j*.6);
      }
      for(const s of sides)rod(.65*s,1.143,-.27,1.2*s,1.143,-.12,.02,chalk);
      break;
    case 'rectory/writing':
      chair(-.21,.275,1,'#613934');
      ledger(.091,.96,.146);
      box(-.11,.96,-.398,.53,.71,.065,oak,37);
      face(-.11,1.01,-.358,.435,.6,blue);
      face(-.11,1.09,-.336,.063,.42,gold);
      face(-.11,1.337,-.335,.262,.057,gold);
      break;
    case 'weaver/bed':
      box(.935,0,0,.076,2.02,.938,teal,15);
      for(let j=0;j<6;j++)box(.901,.18+j*.304,0,.017,.048,.915,j%2?gold:paper,31);
      break;
    case 'weaver/loom':
      for(let j=0;j<12;j++)rod(-1.185,.812+j*.034,.456-j*.031,.36,.812+j*.034,.456-j*.031,.04,j%4?blue:gold);
      for(let i=0;i<7;i++)box(-1+i*.2,.527,.71,.027,.188,.026,paper,31);
      break;
    case 'bakeryRow/coffee':
      box(-.965,.96,-.38,.856,.87,.08,oak,37);
      face(-.965,1.017,-.329,.775,.763,ink);
      for(let j=0;j<5;j++){
        face(-1.06,1.132+j*.125,-.314,.41+j%2*.084,.026,paper);
        face(-.692,1.132+j*.125,-.314,.108,.036,gold);
      }
      break;
    case 'bakeryRow/bread':
      for(const s of sides)for(const t of sides)box(s*.906,.96,t*.411,.041,.561,.041,brass);
      box(0,1.511,0,1.884,.052,.856,brass);
      for(const s of sides)box(0,1.225,s*.41,1.84,.027,.025,metal);
      for(const x of [-.74,-.44,-.14,.16,.46,.76])shape(puff,x,1.144,.13,.246,.114,.235,cedar);
      break;
    case 'orchard/sofa':
      box(1.009,.782,.17,.8,.072,.591,cedar,37);
      for(const s of sides){
        rod(1.009+s*.26,.47,-.065,1.009+s*.26,.78,.394,.047,oak);
        can(1.009+s*.172,.856,.222,.276,.032,chalk);
      }
      can(.861,.885,.208,.118,.122,teal);
      break;
    case 'orchard/stove':
      tray(-.55,1.006,0,.65,oak);
      for(const s of sides)for(const t of [-1,0,1])shape(puff,-.55+t*.164,1.047,.086*s,.145,.154,.142,t===1?'#779042':red);
      break;
    case 'motorpool/engine':
      for(const s of sides)box(s*1.867,.2,-.366,.084,2.03,.084,iron);
      box(0,2.21,-.366,3.89,.118,.158,iron);
      box(.43,1.993,-.365,.42,.225,.28,gold);
      for(const s of sides)for(let i=0;i<7;i++){
        box(.43+s*.124,1.7+i*.046,-.365,i%2?.03:.062,.057,i%2?.063:.03,iron);
      }
      break;
    case 'motorpool/parts':
      for(const x of [-1,0,1])for(let j=0;j<4;j++){
        const a=.4675*j+.143;
        face(x,a,.39,.43,.12,paper);face(x-.047,a+.05,.403,.219,.021,ink);
        face(x+.131,a+.02,.403,.088,.078,j%2?blue:red);
      }
      break;
    case 'dyer/dye':
      box(0,.958,-.414,2.93,.62,.066,teal);
      for(let j=0;j<3;j++)face(0,1.056+j*.173,-.372,2.903,.017,mint);
      for(let j=0;j<10;j++)face(-1.286+j*.285,.98,-.371,.013,.57,mint);
      for(let i=0;i<13;i++)box(-1+i*.063,.011,.468,.053,.013,.024,blue,31,i*.13);
      break;
    case 'dyer/fabric':
      curtain(-.867,.415,17,.569,wine,'#c1644c');
      break;
    case 'stable/tack':
      for(const x of [-.75,.47])for(let j=0;j<7;j++){
        const a=.44+j*.38;
        box(x+.13*Math.cos(a),.056,.27-.117*Math.sin(a),.082,.009,.037,'#3c2b20',37,a-Math.PI/2);
      }
      break;
    case 'stable/hay':
      for(let i=0;i<31;i++)box(.765*Math.cos(i*3),1.154,.337*Math.sin(i*8),.227,.021,.021,i%3?paper:cedar,31,i);
      break;
    case 'wool/bales':
      for(const s of sides){
        face(.5*s,1.325,.939,.32,.209,paper);
        for(let j=0;j<(x===81?2:3);j++)face(.5*s-.078+j*.081,1.369,.953,.041,.128,ink);
      }
      break;
    case 'wool/scale':
      for(let j=0;j<10;j++)shape(puff,-.5+Math.cos(2.4*j)*.218,.324,.047+Math.sin(j)*.153,.328,.231+j%3*.051,.294,j%3?chalk:paper,31);
      for(let j=0;j<17;j++)box(.491+.28*Math.cos(j),.33,.21*Math.sin(7*j),.113,.013,.025,paper,31,j);
      break;
    case 'lodgeGate/bed':
      box(.929,0,0,.061,1.863,.952,oak,37);
      box(.865,.721,0,.077,.808,.517,gold,15);
      for(const s of sides)rod(.862,1.5,s*.198,.846,1.042,s*.36,.134,gold);
      box(.813,.756,0,.033,.756,.031,oak);
      break;
    case 'lodgeGate/writing':
      tray(.431,.012,.2,.731,iron);
      for(const s of sides)box(.431+s*.156,.057,.197,.185,.148,.29,'#493727');
      for(let j=0;j<4;j++){
        can(.41+j*.122,.964,.16,.077,.019,gold);
        box(.41+j*.122,.963,.262,.041,.018,.185,brass);
      }
      break;
    case 'linden/child':
      box(-.942,1,0,.073,.55,.845,oak,37);
      for(let j=-1;j<=1;j++){
        box(-.898,1.096,.259*j,.021,.345,.212,paper);
        box(-.881,1.143,.259*j,.023,.136,.165,blue);
        box(-.881,1.281,.259*j,.022,.091,.093,cedar);
      }
      break;
    case 'linden/toys':
      for(const s of sides){
        box(-.5,.121,.305*s,.91,.259,.046,cedar,37);
        box(-.5+.431*s,.121,0,.049,.255,.603,oak,37);
      }
      box(.5,.12,-.319,.732,1.048,.07,oak,37);
      face(.5,.29,-.277,.694,.836,paper);
      face(.5,.451,-.26,.319,.261,teal);
      for(const s of sides)rod(.5,.945,-.256,.5+.24*s,.702,-.256,.045,red);
      face(.29,.961,-.26,.096,.097,gold);
      break;
    case 'warden/writing':
      ledger(.249,.96,.204);
      break;
  }
}
