// Individual extended bodies. The lip follows its host's issue magazine
// and the heel stays inside the original pickup silhouette at every LOD.
export function stampMagazines(pressing){
  return {
    'long-pistol-zarya':t=>zarya(t,pressing),
    'long-pistol-mk3':t=>vessel(t,pressing),
    'long-pistol-fjord':t=>fjord(t,pressing),
    'long-smg-swift':t=>swift(t,pressing),
    'long-smg-spur':t=>spur(t,pressing),
    'long-pistol-jade':t=>jade(t,pressing)
  };
}
const ink=0x12191d,black=0x21282b,iron=0x414b51,steel=0x627179;
const satin=0x9ca8a6,nickel=0xb9bfb8,brass=0xb79555;

// Cobalt single-file tube with a burnished seam, count channel and
// projecting thumb lip. The channel continues below the wood grip.
function zarya(t,pressing){
  const {lips,shell,rib,witness}=pressing(t,(a,u)=>[21+u-18*a,-22-88*a]);
  const blue=0x344561,rim=0x576b82,russet=0x844937;
  lips(21,-22,27,8.37,steel,.23);
  shell(.057,.941,1.54,25.68,8.34,blue,1.68);
  shell(.081,.122,.41,26.76,8.95,iron,1.22);
  rib(.145,.823,4.19,6.21,8.29,.46,rim);
  rib(.183,.841,9.35,19.27,8.24,.64,rim);
  rib(.203,.829,10.17,18.19,8.71,.51,ink);
  for(let i=0;i<6;i++){
    const a=.259+i*.103;
    witness(a,14.05,9.33,1.78,satin);
    if(i%2===1)rib(a-.009,a+.009,20.43,23.61,8.27,.49,satin);
  }
  shell(.789,.878,.82,26.64,9.34,iron,1.71);
  shell(.867,.94,.24,28.38,10.34,russet,2.26,1,'polymer');
  shell(.921,.956,.65,29.18,11.01,steel,2.08);
  shell(.943,1,0,32.62,12.26,black,2.61,1,'rubber');
  rib(.953,.989,17.72,27.81,12.21,.29,blue);
}

// Vessel. Satin double column, staggered ports and an angular, ribbed
// graphite extension. Small stepped locking plate on either side.
function vessel(t,pressing){
  const {lips,shell,rib,witness}=pressing(t,(a,u)=>[21+u-15*a,-22-88*a]);
  const pewter=0x8b9597,graphite=0x363c41;
  lips(21,-22,27,8.73,iron,.27);
  shell(.056,.884,.72,25.88,8.61,pewter,2.13);
  rib(.107,.775,2.91,5.13,8.52,.63,nickel);
  rib(.172,.793,20.51,23.33,8.52,.48,steel);
  rib(.105,.15,9,21.67,8.49,.52,iron);
  for(let j=0;j<10;j++)witness(.214+j*.055,10.15+5.87*(j%2),8.72,1.31,steel);
  shell(.731,.811,-.23,26.78,9.53,steel,1.68);
  shell(.785,.964,-1.56,29.53,11.28,graphite,2.44,1,'polymer');
  for(const a of [.805,.851,.897]){
    rib(a,a+.032,2.09,16.17,11.16,.76,black,1,'rubber');
    rib(a+.006,a+.019,3.13,15.05,11.86,.17,steel);
  }
  rib(.824,.911,19.04,25.74,11.19,.49,ink);
  rib(.839,.895,20.31,24.71,11.61,.27,satin);
  shell(.942,1,-3,30.14,12.5,black,2.83,1,'rubber');
}

// Fjord. Stainless shoulders, blackened case and a high-visibility shoe.
function fjord(t,pressing){
  const {lips,shell,rib,witness}=pressing(t,(a,u)=>[21+u-16*a,-22-88*a]);
  const storm=0x36454b,ice=0x83989f,orange=0xc96429;
  lips(21,-22,27,9.51,ice,.28);
  shell(.056,.932,0,27,9.37,storm,1.91);
  shell(.127,.184,-.41,27.56,9.93,iron,1.18);
  for(const x of [2.22,21.13]){
    rib(.199,.771,x,x+3.82,9.27,.69,steel);
    rib(.227,.643,x+1.25,x+2.26,9.91,.36,ice);
  }
  rib(.221,.746,9.13,17.58,9.28,.55,black);
  for(let i=0;i<5;i++)witness(.277+i*.102,13.24,9.96,1.66,ice);
  shell(.744,.811,-1,27.78,10.43,ink,1.84);
  shell(.797,.857,-1.16,28.37,10.72,ice,1.43);
  shell(.848,.965,-1.83,29.82,11.61,orange,2.73,1,'polymer');
  for(const x of [4.61,9.78,14.95,20.12])rib(.867,.944,x,x+2.63,11.56,.44,0x8f4522);
  shell(.954,1,-2,30.13,12.5,black,1.88,1,'rubber');
}

// Swift 40. Long coated stick. Two bright runners frame a slotted
// centre panel with three inspection ports and a beveled feed collar.
function swift(t,pressing){
  const {lips,shell,rib,witness}=pressing(t,(a,u)=>[154+u-6*a,-14-115*a]);
  const graphite=0x38434d,blue=0x52697c;
  lips(154,-14,21,8.37,steel,.26);
  shell(.039,.967,0,21,8.73,graphite,1.56);
  shell(.093,.146,-.53,22.558,9.61,iron,1.27);
  shell(.168,.196,-.12,21.42,9.19,blue,1.11);
  for(const x of [1.93,16.01]){
    rib(.214,.876,x,x+3.17,8.67,.84,blue);
    rib(.232,.823,x+1.07,x+2.08,9.47,.26,satin);
  }
  rib(.241,.846,6.79,14.42,8.59,.58,iron);
  rib(.253,.836,7.54,13.71,9.09,.35,ink);
  for(const a of [.318,.512,.713]){
    witness(a,10.57,9.58,1.79,steel);
    rib(a+.043,a+.055,8.76,12.22,9.36,.21,brass);
  }
  shell(.866,.928,-.52,21.82,9.45,steel,1.58);
  shell(.919,.952,-.84,22.79,10.18,blue,1.82);
  shell(.94,1,-2,23.37,10.79,black,2.52,1,'rubber');
  rib(.957,.982,5.13,15.22,10.73,.27,iron);
}

// Spur. Staggered brass index marks ride the forward shoulder of the
// swept steel wall. The projecting heel carries a recessed lock.
function spur(t,pressing){
  const bend=a=>12*a*a-5*a;
  const {lips,shell,rib,witness}=pressing(t,(a,u)=>[154+u+bend(a),-14-98*a]);
  const n=t.studio?8:4,slate=0x4e5457,clay=0x79533c;
  lips(154,-14,21,8.51,steel,.25);
  shell(.05,.943,0,21,8.94,slate,1.93,n);
  shell(.162,.197,-1-bend(.197),21.63,9.41,iron,1.28);
  rib(.227,.856,2.67,6.27,8.88,.84,steel,n);
  rib(.242,.831,3.71,5.33,9.68,.43,satin,n);
  rib(.217,.819,9.26,18.18,8.89,.42,iron,n);
  for(let i=0;i<5;i++){
    const a=.263+.116*i;
    witness(a,12.26,9.43,1.51,nickel);
    rib(a-.021,a+.012,15.71,18.03,9.26,.48,brass);
  }
  shell(.835,.897,-.71,21.28,9.65,clay,1.34);
  shell(.887,.947,-.94,21.84,10.21,black,1.91);
  rib(.902,.94,4.19,16.39,10.14,.45,steel);
  shell(.936,1,-1.54,23,11.07,ink,2.43,1,'rubber');
  rib(.954,.979,7.34,14.23,11.03,.22,brass);
}

// Jade. Deep green enamel with a polished spine, witness holes and
// the pistol's pale jade insert on a flared heel.
function jade(t,pressing){
  const {lips,shell,rib,witness}=pressing(t,(a,u)=>[22+u-16*a,-22-88*a]);
  const pine=0x254540,green=0x397565,mint=0x8cad93;
  lips(22,-22,26,8.28,satin,.22);
  shell(.055,.91,.18,25.83,8.34,pine,1.53);
  shell(.096,.152,-.33,26.41,8.94,iron,1.33);
  rib(.182,.771,2.08,6.63,8.21,.61,steel);
  rib(.232,.715,3.62,5.27,8.75,.27,nickel);
  rib(.207,.787,8.19,16.19,8.28,.63,green);
  rib(.157,.202,12.29,23.55,8.27,.53,brass);
  for(let i=0;i<5;i++)witness(.269+.103*i,12.18,9.04,1.74,satin);
  rib(.235,.753,20.31,23.44,8.24,.49,steel);
  shell(.777,.858,-1.28,27.31,9.51,black,1.61);
  shell(.844,.925,-2.12,28.11,10.84,green,1.62,1,'polymer');
  rib(.861,.902,4.38,21.76,10.72,.52,mint);
  shell(.915,.944,-2.47,28.72,11.24,brass,2.22);
  shell(.939,1,-3,30.08,12.5,black,2.83,1,'rubber');
}
