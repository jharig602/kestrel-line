// Ten extended magazines. The renderer owns their sockets and reload bone.
// Each sleeve has its own stampings, bends, feed lips and removable shoe.
export function carriageMagazines(pressing){
  return {
    'long-smg-shrew':t=>shrew(t,pressing),
    'long-smg-tug':t=>tug(t,pressing),
    'long-rifle-pike':t=>pike(t,pressing),
    'long-pistol-crane':t=>crane(t,pressing),
    'long-pistol-volna':t=>volna(t,pressing),
    'long-rifle-spire':t=>spire(t,pressing),
    'long-rifle-anvil':t=>anvil(t,pressing),
    'long-carbine-summit':t=>summit(t,pressing),
    'long-pistol-adler':t=>adler(t,pressing),
    'long-pistol-gilt':t=>gilt(t,pressing)
  };
}
const ink=0x12181c,oxide=0x252b30,iron=0x37434a,steel=0x59676f;
const nickel=0x879394,silver=0xa7b0ae,brass=0xb48a4d;

// Shrew 38. Narrow dogleg with a hard steel spine, three witness
// pairs in the forward channel and a rust-red rack tag.
function shrew(t,pressing){
  const bend=a=>-4*a-2*a*a;
  const point=(a,u)=>[154+u+bend(a),-14-89*a];
  const {shell,rib,lips,witness}=pressing(t,point);
  const n=t.studio?6:3,rust=0x984d34,copper=0xc48352;
  lips(154,-14,21,8.56,steel,.31);
  shell(.047,.936,0,21,8.89,iron,1.65,n);
  shell(.103,.164,-.41,22-bend(.103),9.41,steel,1.31);
  shell(.204,.291,-.74,21.67,9.73,rust,1.89,1,'polymer');
  shell(.222,.242,-.89,21.79,9.87,copper,1.73);
  rib(.327,.879,1.63,7.69,8.79,.98,steel,n);
  rib(.348,.865,3.19,5.38,9.72,.37,nickel,n);
  rib(.343,.828,8.84,19.41,8.79,.57,oxide,n);
  for(let i=0;i<3;i++){
    const a=.375+i*.147;
    witness(a,14.11,9.49,1.86,nickel);
    witness(a+.062,14.11,9.48,1.86,nickel);
    rib(a+.101,a+.117,11.94,16.31,9.31,.35,steel);
  }
  shell(.868,.937,-.63,21.88,9.94,steel,1.84);
  shell(.922,.956,-1.19,22.16,10.56,rust,1.58);
  shell(.948,1,-2,22.62,10.76,oxide,2.27,1,'rubber');
  rib(.959,.989,3.49,9.43,10.69,.31,copper);
}

// Harbour Tug 54. A long salt-blue body bows forward to a widened
// bumper. The teal ladder is pressed across the rear of the side wall.
function tug(t,pressing){
  const bend=a=>-6*a+13*a*a;
  const {shell,rib,lips,witness}=pressing(t,(a,u)=>[154+u+bend(a),-14-115*a]);
  const n=t.studio?9:4,teal=0x346961,salt=0x789592,navy=0x2e454e;
  lips(154,-14,21,8.91,nickel,.31);
  shell(.038,.947,0,21,9.17,navy,1.66,n);
  shell(.105,.163,-1-bend(.163),21.81,9.53,steel,1.46);
  shell(.144,.226,-.22,21.32,9.96,teal,1.57);
  rib(.239,.857,2.01,11.87,9.05,.48,ink,n);
  rib(.236,.863,13.41,19.36,9.05,.89,salt,n);
  rib(.259,.848,15.08,17.83,9.91,.49,teal,n);
  for(let j=0;j<6;j++){
    const a=.258+j*.099;
    rib(a,a+.046,2.31,11.46,9.46,.79,teal);
    if(t.studio)rib(a+.009,a+.022,3.56,10.43,10.19,.16,salt);
    witness(a+.069,7.13,9.63,1.65,steel);
  }
  shell(.866,.914,-.41,21.87,9.86,iron,1.83);
  shell(.905,.939,-.84,22.28,10.37,salt,1.93);
  shell(.93,.974,-1.45,22.67,10.79,teal,2.45,1,'polymer');
  shell(.967,1,-1.42,23,11.25,oxide,1.68,1,'rubber');
  if(t.studio)for(let i=0;i<5;i++)rib(.94,.962,3+3.4*i,4.6+3.4*i,10.74,.31,iron);
}

// Pike Eight 12. Broad zinc sides step down to a patinated recessed
// panel. Two vertical flutes protect the pierced centre treatment.
function pike(t,pressing){
  const {shell,rib,lips,witness}=pressing(t,(a,u)=>[237+4*a+u,-14-59*a]);
  const patina=0x405752,zinc=0x768887,bronze=0xbb9057;
  lips(237,-14,32,8.28,steel,.31);
  shell(.078,.94,0,32,8.93,zinc,1.98);
  shell(.13,.204,-1.52,32.42,9.54,iron,1.58);
  shell(.191,.221,-.52,32.63,9.75,steel,1.41);
  rib(.269,.787,2.22,29.66,8.79,.68,patina);
  rib(.309,.754,8.76,23.82,9.39,.52,oxide);
  for(const x of [4.13,24.56]){
    rib(.296,.762,x,x+3.66,9.41,.66,nickel);
    if(t.studio)rib(.323,.723,x+.87,x+2.97,9.99,.17,silver);
  }
  for(let i=0;i<3;i++)witness(.387+i*.141,16.2,9.97,2.35,nickel);
  shell(.814,.878,-.38,32.48,9.61,iron,1.97);
  shell(.863,.932,-1.46,33.44,10.3,patina,1.86);
  shell(.921,1,-1.89,34,10.8,oxide,1.39,1,'rubber');
  rib(.881,.951,6.71,25.48,10.26,.41,bronze);
  if(t.studio)for(let i=0;i<5;i++)rib(.894,.917,8.46+i*3.24,9.77+i*3.24,10.62,.12,ink);
}

// Crane 92. Twin staggered rows on brushed tin, with a high sandy
// extension collar and a dark checkered heel below the closed grip.
function crane(t,pressing){
  const {shell,rib,lips,witness}=pressing(t,(a,u)=>[19+u-14*a,-22-88*a]);
  const tin=0x788385,sand=0xb4996e,ochre=0x806240;
  lips(19,-22,29,9.42,steel,.31);
  shell(.051,.85,0,29,9.65,tin,1.61);
  shell(.125,.158,-.31,29.39,10.13,steel,1.49);
  rib(.191,.768,2.18,6.84,9.58,.73,silver);
  rib(.246,.761,8.91,26.47,9.52,.64,steel);
  rib(.283,.736,10.62,24.83,10.11,.27,iron);
  for(let j=0;j<10;j++)witness(.313+j*.043,j%2?21.34:14.58,10.46,1.73,nickel);
  rib(.193,.219,17.05,26.55,9.61,.46,oxide);
  shell(.777,.847,-.43,29.84,10.64,oxide,1.68);
  shell(.816,.95,-1.27,30.92,11.74,sand,2.27,1,'polymer');
  for(let i=0;i<4;i++)rib(.842,.932,3.18+6.13*i,7.42+6.13*i,11.68,.37,ochre);
  shell(.946,.975,-1.77,31.32,12.16,iron,2.04);
  shell(.973,1,-2,32,12.5,oxide,2.01,1,'rubber');
}

// Volna K. A narrow blue-black wall and long crescent of exposed
// brushed steel lead into an amber resin shoe with a captive latch.
function volna(t,pressing){
  const {shell,rib,lips,witness}=pressing(t,(a,u)=>[21+u-18*a,-22-88*a]);
  const blued=0x31404d,resin=0x915933,amber=0xc58b4c;
  lips(21,-22,27,8.23,steel,.31);
  shell(.048,.845,1.51,25.41,8.53,blued,2.13);
  shell(.104,.154,.89,25.99,8.84,steel,1.49);
  rib(.196,.767,4.56,16.61,8.41,.67,iron);
  rib(.214,.747,5.73,14.48,8.96,.64,nickel);
  rib(.247,.721,7.37,12.39,9.51,.32,steel);
  rib(.227,.689,18.06,23.54,8.49,.42,oxide);
  for(let i=0;i<6;i++)witness(.257+.078*i,20.67,8.99,1.46,nickel);
  shell(.759,.811,.74,26.83,9.43,oxide,1.54);
  shell(.801,.873,.48,28.57,10.68,resin,1.73,1,'polymer');
  shell(.862,.954,.43,30.23,11.61,resin,2.34,1,'polymer');
  shell(.911,.933,.29,30.31,11.78,amber,2.06);
  shell(.947,1,0,33.47,12.5,oxide,2.55,1,'rubber');
  rib(.852,.946,8.3,22.71,10.5,1.61,ink);
  rib(.876,.937,10.01,21.13,12.04,.29,steel);
  if(t.studio)rib(.899,.912,12.34,18.77,12.28,.17,amber);
}

// Spire S8. A rearward sweep like the standard magazine. The flared
// lower cap protects the indigo flanks and the bronze inspection strip.
function spire(t,pressing){
  const {shell,rib,lips,witness}=pressing(t,(a,u)=>[214-5*a+u,-14-75*a]);
  const indigo=0x374762,blue=0x576f8b,bronze=0xb58d55;
  lips(214,-14,32,8.43,steel,.31);
  shell(.068,.936,0,32,8.86,indigo,1.69);
  shell(.122,.196,-.39,32.11,9.57,steel,1.48);
  shell(.189,.218,-.27,32.17,9.71,oxide,1.48);
  rib(.242,.792,2.17,11.51,8.79,.62,blue);
  rib(.288,.771,4.31,9.62,9.34,.48,bronze);
  rib(.236,.837,18.94,29.57,8.74,.83,iron);
  for(let i=0;i<5;i++){
    const a=.329+i*.095;
    witness(a,6.97,9.86,1.43,steel);
    rib(a-.018,a+.031,20.37,28.42,9.47,.68,blue);
  }
  rib(.263,.784,13.46,16.72,8.76,1.18,steel);
  shell(.826,.898,-.51,32.49,9.66,oxide,1.74);
  shell(.891,.94,-1.21,32.94,10.37,blue,1.54);
  shell(.932,1,-2,33.27,10.53,oxide,1.92,1,'rubber');
  rib(.943,.989,5.18,15.29,10.45,.35,bronze);
}

// Anvil 90. Deep welded box with folded reinforcing corners. Crossed
// pressings stiffen the centre wall. The carry bail is folded down between
// the two upper draw catches. The feed insert only shows on a loose box.
function anvil(t,pressing){
  const {box,panel,stud,loose,studio}=t;
  const {shell,rib,lips}=pressing(t,(a,u)=>[187+u,-12-105*a]);
  const khaki=0x848268,olive=0x62684e,moss=0x404938,brown=0x8b6948;
  shell(0,.106,6.7,71.2,21.34,iron,3.46);
  if(loose)lips(198,-9,51,14.47,steel,.31);
  shell(.053,.143,2.2,75.91,25.09,moss,3.05);
  shell(.107,.96,2.43,75.81,24.73,olive,4.1);
  shell(.102,.147,1.78,76.29,26.28,steel,3.81);
  shell(.14,.177,1.36,76.54,26.13,moss,3.44);
  for(const x of [4.54,64.21]){
    rib(.174,.892,x,x+8.93,24.48,1.83,moss);
    rib(.206,.882,x+1.3,x+7.52,26.19,.56,khaki);
  }
  for(const s of [-1,1]){
    const block=(x,y,w,h,d,c,z)=>box(x,y,w,h,d,c,s*z);
    for(const x of [195.09,244.83]){
      block(x,-46.21,11.37,17.38,1.37,iron,26.94);
      block(x+.91,-44.44,9.54,13.74,1.18,brown,27.72);
      block(x+.21,-34.81,10.81,2.64,1.34,nickel,27.73);
    }
    block(206.42,-48.92,38.63,5.01,2.47,moss,25.52);
    block(212.74,-49.21,25.16,4.83,2.87,oxide,26.21);
    for(const x of [206.41,241.31])block(x,-48.31,3.21,14.07,2.5,steel,25.87);
    block(202.09,-98.48,46.97,44.46,1.69,moss,25.27);
    block(203.86,-96.4,43.52,40.56,1.32,olive,26.37);
    for(const flip of [true,false]){
      const k=x=>flip?451-x:x;
      const p=[[204.7,-60.8],[207.2,-57.8],[245.79,-91.81],[243.65,-94.31]].map(([x,y])=>[k(x),y]);
      panel(flip?p.reverse():p,1.27,khaki,s*(flip?27.29:27.47));
    }
    block(214.08,-82.89,23.51,13.74,1.14,iron,27.92);
    block(215.49,-81.53,20.76,10.78,.61,khaki,28.19);
    if(studio)for(let i=0;i<7;i++)block(217.2+i*2.57,-79.93,i%3===1?1.89:.88,7.16,.25,oxide,28.36);
  }
  for(const x of [200.81,250.55])stud(x,-40.61,28.5,2.07,silver);
  for(const x of [208.11,242.94])stud(x,-36.17,27.55,2.16,nickel);
  shell(.891,.962,1.11,76.84,26.01,steel,3.84);
  shell(.936,1,0,78,26.95,oxide,4.71,1,'rubber');
}

// Summit 48. Pronounced forward curve with a flared olive outer jacket.
// Three bands of raised tread frame a narrow translucent witness panel.
function summit(t,pressing){
  const bend=a=>12*a+28*a*a;
  const {shell,rib,lips,witness}=pressing(t,(a,u)=>[208+u+bend(a),-14-106*a]);
  const n=t.studio?10:5,moss=0x4c5744,green=0x707851,shade=0x343d2f;
  lips(208,-14,32,8.43,steel,.31);
  shell(.041,.948,0,32,8.96,moss,1.89,n,'polymer');
  shell(.101,.158,-1-bend(.101),32.61,9.54,shade,1.63);
  shell(.153,.184,-.53,32.51,9.69,green,1.93);
  rib(.207,.84,1.91,30.01,8.69,.72,shade,n,'polymer');
  rib(.239,.808,11.33,20.76,9.27,.45,steel,n);
  rib(.26,.791,12.84,19.22,9.52,.48,ink,n,'glass');
  for(const u of [3.28,21.91])for(let i=0;i<3;i++){
    const a=.24+i*.198;
    rib(a,a+.174,u,u+6.92,9.17,.86,green,t.studio?3:2,'polymer');
    if(t.studio)rib(a+.024,a+.142,u+1.69,u+5.41,9.91,.37,moss,2,'polymer');
  }
  for(let j=0;j<5;j++)witness(.297+j*.111,15.97,10.09,1.96,brass);
  shell(.843,.928,-.69,32.69,9.82,shade,2.44,2,'polymer');
  shell(.918,.964,-1.64,33.59,10.57,green,2.56,2,'polymer');
  shell(.953,1,-1.97,34,11.01,oxide,2.87,2,'rubber');
  rib(.961,.991,4.14,27.78,10.92,.33,steel);
}

// Adler 45. Parkerized wall with a raised olive finger extension,
// two horizontal grip cuts and a short checkered toe.
function adler(t,pressing){
  const {shell,rib,lips,witness}=pressing(t,(a,u)=>[18+u-13*a,-22-88*a]);
  const sage=0x7f865c,olive=0x53593f;
  lips(18,-22,30,9.78,nickel,.31);
  shell(.047,.823,0,30,10.23,steel,2.59);
  shell(.123,.182,-.74,30.85,10.57,iron,1.84);
  rib(.212,.716,2.98,17.21,10.09,.51,iron);
  rib(.247,.684,5.17,15.11,10.52,.39,steel);
  for(let i=0;i<6;i++)witness(.276+i*.076,10.22,10.95,2.16,nickel);
  for(const u of [19.06,24.59])rib(.221,.698,u,u+2.68,10.14,.88,nickel);
  shell(.736,.811,-.41,30.42,10.98,oxide,1.91);
  shell(.783,.947,-1.17,31.77,11.95,olive,2.86,1,'polymer');
  for(const a of [.816,.879]){
    rib(a,a+.038,2.83,28.26,11.82,.49,sage);
    if(t.studio)for(let j=0;j<6;j++)rib(a+.008,a+.026,5.61+j*3.64,7.18+j*3.64,12.21,.24,olive);
  }
  shell(.928,.964,-1.49,32.65,12.37,sage,2.83,1,'polymer');
  shell(.958,1,-2,33.51,12.5,oxide,2.34,1,'rubber');
}

// Gilt .50. Wide nickel shell with a central black inspection strip.
// Two gold bands and a broad polished catch interrupt the dark bumper.
function gilt(t,pressing){
  const {shell,rib,lips,witness}=pressing(t,(a,u)=>[20+u-15*a,-22-88*a]);
  const gold=0xbb8b42,bright=0xdec287,champagne=0xb5a58a;
  lips(20,-22,28,9.68,steel,.31);
  shell(.047,.842,0,27.93,9.76,nickel,1.89);
  shell(.113,.156,-.47,28.36,10.16,steel,1.34);
  rib(.192,.76,7.66,20.56,9.64,.63,steel);
  rib(.213,.739,9.58,18.82,10.15,.61,oxide);
  for(let j=0;j<7;j++)witness(.248+j*.076,14.19,10.87,2.18,champagne);
  for(const u of [2.26,22.38]){
    rib(.199,.746,u,u+3.72,9.69,.87,silver);
    if(t.studio)rib(.221,.726,u+1.17,u+2.87,10.46,.32,nickel);
  }
  shell(.773,.837,-.52,28.71,10.37,iron,1.66);
  shell(.814,.954,-1.31,30.37,11.75,oxide,1.88,1,'rubber');
  for(const a of [.819,.918])shell(a,a+.029,-1.52,30.46,12.03,gold,2.26);
  rib(.832,.926,8.03,21.68,11.59,.78,gold);
  rib(.857,.899,10.07,19.53,12.23,.21,bright);
  shell(.945,1,-2,32.14,12.5,ink,2.57,1,'rubber');
}
