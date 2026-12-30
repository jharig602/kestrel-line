// Extended boxes, each drawn around its own existing feed seat. Folded
// lips, wall ribs and witness marks use the common stamped-metal tools.
export function longspurMagazines(pressing){
  return {
    'long-smg-kite':t=>kite(t,pressing),
    'long-rifle-cirque':t=>cirque(t,pressing),
    'long-rifle-rampart':t=>rampart(t,pressing),
    'long-carbine-talus':t=>talus(t,pressing),
    'long-rifle-ash':t=>ash(t,pressing),
    'long-rifle-hail':t=>hail(t,pressing),
    'long-carbine-rook':t=>rook(t,pressing),
    'long-carbine-basin':t=>basin(t,pressing),
    'long-pistol-brno':t=>morava(t,pressing),
    'long-pistol-union':t=>union(t,pressing)
  };
}
const ink=0x12191e,black=0x23292b,iron=0x39434b,slate=0x4b5961;
const steel=0x657278,nickel=0x909c9d,zinc=0xaeb6b2,brass=0xb28b55;

// Kite 10. Slim curved shell with jade bands, a narrow chrome spine and
// an offset seven-hole witness strip above the stepped rubber toe.
function kite(t,pressing){
  const bend=a=>13*a*a-6*a;
  const {shell,rib,lips,witness}=pressing(t,(a,u)=>[154+u+bend(a),-14-105*a]);
  const n=t.studio?8:4,jade=0x507a6d,pine=0x2e4a45;
  lips(154,-14,21,8.61,nickel,.31);
  shell(.043,.945,0,21,8.95,pine,1.88,n);
  shell(.102,.163,-1-bend(.163),21.67,9.57,steel,1.49);
  shell(.166,.228,-.26,21.47,9.84,jade,1.75,1,'polymer');
  rib(.254,.841,2.09,7.37,8.82,.84,slate,n);
  rib(.269,.818,3.33,5.94,9.58,.39,nickel,n);
  rib(.269,.837,9.11,18.84,8.88,.53,ink,n);
  for(let j=0;j<7;j++){
    const a=.312+j*.078;
    witness(a,13.24,9.49,1.81,steel);
    if(t.studio)rib(a-.012,a+.014,16.28,18.04,9.27,.48,jade);
  }
  shell(.863,.922,-.38,21.83,9.83,iron,1.69);
  shell(.914,.963,-1.28,22.51,10.64,jade,2.44);
  shell(.951,1,-1.41,23,11.25,black,2.47,1,'rubber');
  rib(.919,.946,4.38,16.41,10.57,.26,zinc);
}

// Cirque .338. Heavy cold-grey steel body. A vertical rib divides the
// two rectangular pressed wells. The dark shoe wraps around a steel catch.
function cirque(t,pressing){
  const {shell,rib,lips,witness}=pressing(t,(a,u)=>[237+u+4*a,-14-64*a]);
  const cold=0x748e98,blue=0x3c4d59;
  lips(237,-14,32,8.57,nickel,.31);
  shell(.066,.92,0,32,8.92,cold,2.13);
  shell(.128,.192,-1.512,32.58,9.62,slate,1.46);
  for(const x of [2.13,17.58]){
    rib(.223,.769,x,x+11.96,8.78,.58,blue);
    rib(.253,.746,x+1.89,x+10.21,9.29,.44,iron);
    rib(.279,.592,x+3.42,x+8.86,9.65,.55,steel);
    witness(.665,x+6.12,9.79,2.19,nickel);
  }
  rib(.241,.824,14.42,17.03,8.83,1.22,zinc);
  shell(.793,.87,-.64,32.68,9.66,blue,1.72);
  shell(.853,.943,-1.31,33.63,10.43,slate,1.98);
  shell(.935,1,-1.92,34,10.8,black,2.24,1,'rubber');
  rib(.871,.956,8.34,23.7,10.38,.37,ink);
  rib(.891,.927,10.28,21.85,10.69,.11,nickel);
}

// Rampart DMR. The olive polymer sleeve has an interrupted pair of
// rails, four transverse pads and a dark recessed window with a brass edge.
function rampart(t,pressing){
  const {shell,rib,lips,witness}=pressing(t,(a,u)=>[208+u+4*a,-14-90*a]);
  const field=0x666949,moss=0x373f31,edge=0x939372;
  lips(208,-14,32,8.36,steel,.31);
  shell(.053,.931,0,32,8.93,iron,2.1);
  shell(.115,.176,-1.46,32.51,9.49,steel,1.47);
  shell(.198,.879,-.17,32.17,9.46,field,2.57,1,'polymer');
  rib(.251,.821,14.12,26.77,9.34,.43,brass);
  rib(.274,.796,15.81,25.04,9.69,.44,ink);
  for(let j=0;j<5;j++)witness(.341+.092*j,20.37,10.19,1.89,edge);
  for(let i=0;i<4;i++){
    const a=.238+i*.151;
    rib(a,a+.117,2.21,12.38,9.37,.83,moss,1,'polymer');
    if(t.studio)rib(a+.024,a+.047,3.84,10.63,10.13,.17,edge);
  }
  for(const a of [.226,.551])rib(a,a+.275,27.28,30.06,9.29,.79,moss);
  shell(.849,.925,-.78,32.82,9.96,moss,1.91);
  shell(.904,.951,-1.48,33.75,10.48,field,1.76);
  shell(.942,1,-1.96,34,10.8,black,1.84,1,'rubber');
}

// Talus 36. A curved sandy jacket with three bowed grip flutes, a
// staggered count strip and a dark heel captured between two clamp bands.
function talus(t,pressing){
  const bend=a=>8*a+8*a*a;
  const {shell,rib,lips,witness}=pressing(t,(a,u)=>[208+u+bend(a),-14-94*a]);
  const n=t.studio?7:3,sand=0x9f8460,earth=0x564638,clay=0x82664a;
  lips(208,-14,32,8.61,steel,.31);
  shell(.046,.939,0,32,8.92,clay,2.32,n,'polymer');
  shell(.101,.151,-1-bend(.101),32.46,9.53,iron,1.67);
  shell(.163,.218,-.48,32.63,9.74,earth,1.83);
  rib(.247,.808,1.94,29.87,8.82,.46,earth,n);
  for(const u of [3.51,8.54,13.57]){
    rib(.266,.791,u,u+3.81,9.18,.78,sand,n,'polymer');
    if(t.studio)rib(.284,.736,u+1.26,u+2.55,9.87,.23,clay,n);
  }
  rib(.299,.787,18.73,28.5,9.22,.48,ink,n);
  for(let j=0;j<7;j++)witness(.335+j*.064,j%2?25.56:21.77,9.81,1.83,sand);
  shell(.828,.912,-.57,32.62,9.82,earth,2.05);
  shell(.853,.879,-1.13,33.12,10.27,sand,1.87);
  shell(.902,.946,-1.4,33.55,10.51,iron,2.36);
  shell(.933,1,-1.69,34,10.79,black,2.28,1,'rubber');
  rib(.948,.988,7.84,25.69,10.72,.28,sand);
}

// Ash .338. Short charcoal case, wide throat and a stepped tan base.
// The recessed serial block sits between longitudinal pressed shoulders.
function ash(t,pressing){
  const {shell,rib,lips,witness}=pressing(t,(a,u)=>[237+u,-14-55*a]);
  const sand=0xb99c6f,field=0x51564e,umber=0x725938;
  lips(237.45,-14,35.21,8.43,steel,.31);
  shell(.081,.849,0,36,8.84,field,2.34);
  shell(.156,.226,-1,36.81,9.61,iron,1.72);
  rib(.314,.632,6.62,29.83,8.69,.71,black);
  for(const q of [3.13,30.68])rib(.263,.72,q,q+2.74,8.63,1.31,steel);
  for(const x of [10.79,18.24,25.69])witness(.478,x,9.47,2.31,nickel);
  shell(.681,.804,-.37,36.71,9.43,slate,1.71);
  shell(.747,.938,-.8,37.41,10.35,sand,2.31,1,'polymer');
  rib(.786,.882,6.41,29.4,10.24,.38,umber);
  if(t.studio)for(let i=0;i<7;i++)rib(.809,.851,8.41+2.89*i,9.73+2.89*i,10.56,.19,sand);
  shell(.919,1,-.94,38,10.8,black,2.63,1,'rubber');
}

// Hail 75. Pressed ice-blue box inside a deep navy woven jacket. A
// reinforced front pocket, two snap buckles and a hinged handle sit on it.
function hail(t,pressing){
  const {studio,loose,box,panel,stud}=t;
  const {shell,rib,lips}=pressing(t,(a,u)=>[187+u,-12-102*a]);
  const ice=0x6c9aab,navy=0x354959,canvas=0x465766,web=0x728185;
  shell(0,.098,6,71,20.41,iron,3.39);
  if(loose)lips(201,-9,49,14.61,nickel,.31);
  shell(.057,.131,2.08,75.49,25.42,navy,3.63);
  shell(.087,.941,2.26,75.64,24.52,slate,4.31);
  shell(.101,.149,1.26,76.83,26.49,ice,4.19);
  // The rolled cloth flank expands after the drop bevel. Keep it behind the hard rim.
  shell(.157,.887,2.57,74.14,24.94,canvas,4.17,1,'cloth');
  shell(.228,.263,2.36,75.09,25.56,navy,3.86,1,'cloth');
  for(const u of [9.1,57.2]){
    rib(.178,.838,u,u+11.32,24.79,1.23,web,1,'cloth');
    if(studio)for(const j of [u+1.49,u+9.37])rib(.409,.801,j,j+.59,25.98,.21,navy);
    for(const s of [-1,1]){
      const x=186.66+u;
      box(x,-51.26,12.24,14.58,1.73,black,26.29*s);
      box(x+.98,-49.54,10.27,11.06,1.68,steel,27.17*s);
      box(x+2.07,-47.76,8.23,6.59,.69,navy,28*s);
      box(x+.2,-41.31,11.72,2.12,.66,nickel,28.17*s);
    }
    stud(192.62+u,-45.19,28.5,1.87,ice);
  }
  for(const s of [-1,1]){
    box(211.2,-80.12,29.74,29.68,1.81,navy,s*25.67);
    box(213.14,-77.61,25.81,25.68,1.28,canvas,s*26.89);
    panel([[213.18,-61.84],[213.23,-52.23],[239.16,-52.23],
      [239.11,-61.93],[226.1,-66.41]],.77,web,s*27.64,false,'cloth');
    box(211.71,-37.52,28.47,4.85,2.65,black,s*25.61);
    for(const x of [211.15,237.46])box(x,-36.58,3.32,8.86,2.93,steel,s*25.84);
    if(studio){
      box(215.32,-73.49,21.51,4.13,.74,ice,s*27.61);
      for(let j=0;j<6;j++)box(216.43+j*3.22,-72.39,1.58,2.14,.51,iron,s*28.13);
    }
  }
  stud(226,-61.31,28.44,2.39,iron);
  shell(.849,.932,1.31,76.58,25.86,navy,3.41);
  shell(.901,.946,.87,77.32,26.31,ice,3.78);
  shell(.934,1,0,78,27.12,black,4.71,1,'rubber');
}

// Rook 18. A folded navy body with wide open pressings, paired
// inspection apertures and an angled copper identification strip.
function rook(t,pressing){
  const {shell,rib,lips,witness}=pressing(t,(a,u)=>[208+u+4*a,-14-81*a]);
  const navy=0x344957,blue=0x546f7e,copper=0xb56d43;
  lips(208,-14,32,8.64,nickel,.31);
  shell(.056,.94,0,32,8.86,navy,1.68);
  shell(.107,.156,-1.428,32.61,9.62,steel,1.23);
  shell(.175,.205,-.81,32.58,9.57,copper,1.47);
  rib(.232,.774,2.17,29.91,8.73,.68,blue);
  for(const a of [.276,.516]){
    rib(a,a+.221,4.26,27.94,9.32,.58,iron);
    for(const u of [10.28,21.67])witness(a+.107,u,10.04,2.28,steel);
    rib(a+.038,a+.181,14.57,17.32,9.83,.41,nickel);
  }
  shell(.804,.908,-.62,32.64,9.61,iron,1.92);
  shell(.874,.935,-1.19,33.13,10.43,blue,2.31);
  shell(.928,1,-1.89,34,11,black,2.41,1,'rubber');
  for(const s of [-1,1])t.panel([[216,-88.49],[230,-87.81],[233,-84.46],[219,-85.29]],.46,copper,s*10.44);
}

// Basin AR. Copper-brown tapered shell with raised silver corner
// pressings and twin recessed channels that follow the forward sweep.
function basin(t,pressing){
  const bend=a=>16*a+24*a*a;
  const {shell,rib,lips,witness}=pressing(t,(a,u)=>[208+u+bend(a),-14-101*a]);
  const n=t.studio?9:5,copper=0xa36a48,oxide=0x56443d,brown=0x76574b;
  lips(208,-14,32,8.61,steel,.31);
  shell(.045,.952,0,32,8.95,brown,1.92,n);
  shell(.099,.143,-1-bend(.099),32.53,9.61,iron,1.37);
  shell(.137,.194,-.48,32.58,9.77,copper,1.68);
  for(const u of [2.23,17.86]){
    rib(.224,.842,u,u+11.92,8.76,.68,oxide,n);
    rib(.276,.817,u+2.78,u+10.41,9.31,.54,black,n);
    rib(.257,.803,u+.51,u+2.53,9.29,.77,nickel,n);
  }
  for(let j=0;j<6;j++)witness(.321+j*.087,j%2?24.56:8.79,10.02,1.95,copper);
  rib(.237,.808,14.29,17.68,8.78,1.44,copper,n);
  shell(.858,.928,-.73,32.86,9.83,iron,1.71,2);
  shell(.917,.954,-1.31,33.36,10.36,copper,1.46,2);
  shell(.948,1,-1.99,34,11.04,black,2.47,2,'rubber');
  for(let i=0;i<5;i++)rib(.961,.984,2.76+5.81*i,5.61+5.81*i,10.98,.27,steel);
}

// Morava 75. A blued extension sleeve covers a bright double column.
// The flared heel carries its own inspection stripe and captive release.
function morava(t,pressing){
  const {shell,rib,lips,witness}=pressing(t,(a,u)=>[19+u-13*a,-22-88*a]);
  const blued=0x364558,blue=0x536e81;
  lips(19,-22,29,9.11,steel,.31);
  shell(.054,.837,.21,28.81,9.28,nickel,2.57);
  shell(.132,.186,-.12,29.12,9.76,slate,1.39);
  rib(.204,.771,4.42,24.87,9.19,.39,steel);
  for(const x of [6.84,16.57])rib(.247,.739,x,x+6.04,9.49,.44,iron);
  for(let j=0;j<12;j++)witness(.269+j*.039,j%2?19.54:9.86,10.01,1.79,zinc);
  shell(.755,.828,-.24,29.77,10.36,iron,2.01);
  shell(.799,.956,-1.57,30.24,11.77,blued,2.21,1,'polymer');
  for(const a of [.821,.877])rib(a,a+.036,3.11,25.92,11.61,.62,blue);
  rib(.817,.929,10.97,18.23,11.58,.81,black);
  rib(.839,.905,12.39,16.93,12.27,.19,nickel);
  shell(.926,.968,-2.46,30.41,12.26,iron,2.11);
  shell(.957,1,-3,31.11,12.5,black,2.84,1,'rubber');
}

// Union .45. Tapered single-column nickel sleeve with a continuous
// inspection trough over the brown hard-rubber extension and a brass catch.
function union(t,pressing){
  const {shell,rib,lips,witness}=pressing(t,(a,u)=>[21+u-18*a,-22-88*a]);
  const amber=0x9c603c,rubber=0x49312a,gold=0xba9153;
  lips(21,-22,27,8.16,nickel,.31);
  shell(.046,.864,.67,26.33,8.53,nickel,2.14);
  shell(.119,.168,.38,26.72,8.94,steel,1.63);
  rib(.199,.749,6.72,20.36,8.43,.61,steel);
  rib(.217,.738,9.58,17.66,8.96,.47,slate);
  for(let i=0;i<8;i++)witness(.254+i*.063,13.64,9.51,1.94,zinc);
  shell(.752,.831,.28,27.43,9.54,black,1.67);
  shell(.819,.937,.21,29.12,10.87,rubber,2.16,1,'rubber');
  shell(.874,.943,.19,30.86,11.54,amber,1.88,1,'polymer');
  shell(.922,.959,.11,32.32,12.19,iron,1.76);
  shell(.952,1,0,33.21,12.5,black,2.66,1,'rubber');
  rib(.853,.923,5.91,18.72,10.81,1.15,gold);
  if(t.studio)for(let i=0;i<3;i++)rib(.872,.899,8.1+3.19*i,9.65+3.19*i,11.86,.2,black);
}
