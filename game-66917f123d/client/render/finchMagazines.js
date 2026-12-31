// Original reserve shells, drawn in receiver-local art coordinates. These
// replace geometry only. Reload bones and item data stay with fieldModel.
const ink=0x15191c, black=0x242a2e, iron=0x454d53, steel=0x707e84;
const nickel=0xa5aaa6, brass=0xbc9055, copper=0x995c39;
export const finchReserves=pressing=>({
  'reserve-pistol-fjord':t=>fjord(t,pressing),
  'reserve-rifle-hail':t=>hail(t,pressing),
  'reserve-pistol-volna':t=>volna(t,pressing),
  'reserve-rifle-ash':t=>ash(t,pressing),
  'reserve-carbine-basin':t=>basin(t,pressing),
  'reserve-pistol-brno':t=>morava(t,pressing),
  'reserve-pistol-jade':t=>jade(t,pressing),
  'reserve-pistol-mk3':t=>vessel(t,pressing),
  'reserve-smg-spur':t=>spur(t,pressing)
});

// The Fjord's contrasting toe and inset diamond panel remain visible below
// the grip. The steel body settles to a straight section before the sleeve.
function fjord(t,pressing){
  const oxide=0xa74c25, orange=0xd5783a, slate=0x37424d;
  const {lips,shell,rib,witness}=pressing(t,(a,u)=>[18+u-13*Math.min(1,a/.677),-22-106*a]);
  lips(18,-22,30,9.52,steel,.28);
  shell(.043,.677,.56,28.24,8.83,slate,1.57);
  shell(.092,.131,.19,28.97,9.11,iron,1.56);
  rib(.137,.647,4.29,11.31,8.63,.82,steel);
  rib(.154,.617,5.62,8.66,9.27,.44,iron);
  rib(.139,.624,14.11,25.91,8.61,.69,ink);
  for(let i=0;i<5;i++)witness(.196+i*.097,19.92,9.42,1.96,nickel);
  shell(.643,.707,-.29,30.13,11.88,black,1.7);
  shell(.685,.923,-.17,30.84,11.42,slate,2.84,1,'polymer');
  for(const u of [2.22,25.76])rib(.716,.906,u,u+2.57,11.21,.55,steel);
  t.panel([[12.64,-98.11],[27.45,-98.11],[25.63,-115.16],[14.42,-115.16]],23.61,black);
  t.panel([[14.37,-112.39],[20.27,-100.4],[25.98,-112.39]],24.27,orange);
  t.panel([[18.31,-112.62],[21.08,-106.68],[23.64,-112.62]],24.74,oxide);
  shell(.908,.972,-2,32.06,12.5,oxide,2.1);
  shell(.931,.962,-1.53,31.72,12.47,orange,1.11);
  shell(.968,1,-1.72,32,12.31,ink,1.11,1,'rubber');
}

// Hail's storm-blue pouch has a separate throat under the receiver.
// The folded rim steps back before the grip shoe and lamp mount.
function hail(t,pressing){
  const navy=0x263f51, marine=0x36586a, fabric=0x537480, web=0x29363c;
  const {lips,shell,rib}=pressing(t,(a,u)=>[187+u,-12-115*a]);
  if(t.loose)lips(199,-9,49.88,16.16,steel,.32);
  shell(0,.133,8.19,67.77,19.49,iron,2.51);
  shell(.073,.137,1.11,74.96,25.69,navy,2.93);
  shell(.112,.963,2.71,73.12,23.56,marine,5.21,1,'cloth');
  shell(.128,.169,0,75.73,26.07,web,3.57);
  shell(.137,.153,.65,75.46,26.37,steel,2.82);
  shell(.868,.978,0,78,26.82,web,4.72);
  shell(.957,1,.76,77.4,27.38,black,3.21,1,'rubber');
  for(const u of [8.67,58.98]){
    rib(.171,.885,u,u+8.38,23.48,1.87,navy,1,'cloth');
    rib(.178,.85,u+2.32,u+5.89,25.06,.79,fabric,1,'cloth');
  }
  t.panel([[203.27,-33.7],[245.64,-33.7],[245.64,-93.61],[238.42,-101.38],[210.26,-101.38],[203.27,-93.61]],49.8,fabric,0,false,'cloth');
  t.panel([[201.94,-30.74],[246.96,-30.74],[245.96,-51.42],[237.31,-58.53],[212.42,-58.53],[203.47,-51.42]],52.42,navy,0,false,'cloth');
  t.box(219.47,-65.41,10.13,31.84,54.28,web);
  t.box(215.94,-63.34,17.12,11.21,56.18,steel);
  t.box(218.16,-61.42,12.41,7.54,56.6,ink);
  t.box(222.3,-61.32,4.81,7.32,57,brass);
  t.box(211.25,-92.18,25.66,11.34,50.97,navy);
  t.box(213.57,-89.83,21.08,6.75,51.91,0xb6b59f);
  if(t.studio){
    for(let j=0;j<5;j++)t.box(215.2+j*3.17,-88.87,j%2?1.74:.93,4.81,52.28,web);
    for(const x of [207.11,241.69])t.stud(x,-39.14,26.74,1.76,steel);
  }
}

// Volna's curved iron spine and offset circular ports give way to a warm
// lacquered extension with a separate recessed brass latch.
function volna(t,pressing){
  const russet=0x834728, walnut=0x583322;
  const {lips,shell,rib,witness}=pressing(t,(a,u)=>[5+u+17*Math.max(0,1-a/.691)**1.42,-22-106*a]);
  lips(22,-22,26,8.67,iron,.31);
  shell(.044,.712,1,24.78,8.37,iron,1.24,t.studio?6:3);
  rib(.129,.623,3.71,6.18,8.28,.84,steel,3);
  rib(.125,.641,8.66,18.87,8.23,.55,black,3);
  for(let i=0;i<6;i++)witness(.171+.082*i,12.64+(i%2)*2.21,9.01,1.69,nickel);
  shell(.626,.694,-.13,28.36,10.82,ink,1.93);
  shell(.687,.98,.42,29.62,11.38,walnut,2.24,1,'wood');
  t.panel([[7.44,-100.13],[11.25,-96.21],[29.53,-96.21],[32.11,-99.78],[32.11,-118.68],[29.58,-121.34],[7.44,-121.34]],23.71,russet,0,true);
  t.stud(19.42,-108.46,12.13,6.76,walnut);
  t.stud(19.42,-108.46,12.41,4.56,brass);
  t.box(16.48,-109.13,5.92,1.34,25,ink);
  shell(.936,.968,-1.67,31.74,12.37,copper,1.91);
  shell(.962,1,-2,31.41,12.5,black,1.39,1,'rubber');
}

// Ash. A broad silver-grey side plate encases a short six-round box. A
// stepped walnut bumper sits inside the lip of the folded base.
function ash(t,pressing){
  const ashGrey=0x62686b,metal=0x899194,grain=0x875633;
  const {lips,shell,rib,witness}=pressing(t,(a,u)=>[237+u+4*a,-14-73*a]);
  lips(236,-14,34,9.61,steel,.13);
  shell(.069,.946,.47,31.77,8.78,ashGrey,1.78);
  shell(.079,.152,-.32,32.34,9.38,iron,1.32);
  rib(.157,.792,3.32,27.93,8.56,.97,metal);
  rib(.197,.754,5.25,25.86,9.28,.83,iron);
  rib(.234,.717,8.84,21.88,9.91,.47,ashGrey);
  for(let i=0;i<3;i++)witness(.312+i*.16,15.83,10.47,2.32,nickel);
  shell(.791,.858,-.52,32.5,9.74,black,1.78);
  shell(.853,.949,-1.13,33.28,10.31,grain,1.96,1,'wood');
  rib(.874,.929,9.83,22.26,10.15,.57,brass);
  shell(.936,1,-1.81,34,10.8,iron,1.23);
}

// Morava. Wraparound brushed steel, grouped witness slots and an inset
// black rubber heel with diagonal moulded lugs.
function morava(t,pressing){
  const gunmetal=0x3d4855,navy=0x262e3f;
  const {lips,shell,rib,witness}=pressing(t,(a,u)=>[18.34+u-13.34*Math.min(1,a/.667),-22-106*a]);
  lips(18.34,-22,29.66,9.63,nickel,.18);
  shell(.042,.684,.47,28.41,9.34,steel,2.06);
  for(const u of [3.27,20.57])rib(.11,.626,u,u+4.71,9.21,.57,gunmetal);
  rib(.134,.594,10.11,17.97,9.23,.67,iron);
  for(const a of [.19,.251,.363,.424,.536,.597])witness(a,14.11,10.04,1.67,nickel);
  shell(.632,.725,-1.11,31.33,11.91,gunmetal,1.57);
  shell(.678,.713,-.86,31.21,12.11,nickel,1.68);
  shell(.714,.982,.21,31.06,11.54,navy,2.39,1,'rubber');
  for(let i=0;i<4;i++){
    const x=7.36+i*5.47;
    t.panel([[x,-119],[x+2.41,-119],[x+8.48,-99.64],[x+5.82,-99.64]],24.37,iron);
  }
  shell(.922,.969,-2,33,12.5,gunmetal,1.67);
  shell(.961,1,-.87,32.37,12.21,black,1.49,1,'rubber');
}

// Jade. Teal steel with scalloped ribs, a three-panel collar and a matching
// knurled heel interrupted by a copper catch.
function jade(t,pressing){
  const ocean=0x254b48,jade=0x387067,blue=0x384659;
  const {lips,shell,rib,witness}=pressing(t,(a,u)=>[22.19+u-17.19*Math.min(1,a/.682),-22-106*a]);
  lips(22.19,-22,25.81,8.59,iron,.24);
  shell(.051,.683,.5,24.53,8.31,blue,1.51);
  rib(.102,.646,4.73,21.48,8.14,.61,iron);
  for(const u of [6.54,15.41])rib(.163,.619,u,u+3.11,8.55,.81,ink);
  for(let i=0;i<5;i++)witness(.166+.098*i,12.63,8.96,1.53,steel);
  shell(.632,.717,-.53,30.66,11.66,ink,1.86);
  shell(.707,.994,-.57,31.61,11.57,ocean,2.57,1,'check');
  for(const u of [2.23,6.38,21.84,25.99])rib(.719,.946,u,u+2.29,11.24,.86,jade);
  rib(.721,.922,10.68,19.91,11.48,.49,ink);
  t.stud(20.32,-106.46,12.19,3.71,brass);
  t.stud(20.32,-106.46,12.5,1.98,ink);
  shell(.948,1,-2,32.31,12.48,black,1.84,1,'rubber');
}

// Vessel. Slender charcoal box with a burnished spine, closed brass-lined
// lower port and a widened two-stage leather boot.
function vessel(t,pressing){
  const bronze=0x8d6849, boot=0x723a24;
  const {lips,shell,rib,witness}=pressing(t,(a,u)=>[20+u-15*Math.min(1,a/.64),-22-106*a]);
  lips(20,-22,28,9.32,steel,.24);
  shell(.048,.66,.47,26.27,9.12,black,1.61);
  rib(.091,.624,3.68,7.46,9.01,.81,bronze);
  rib(.128,.623,9.71,22.86,9.01,.49,steel);
  rib(.162,.597,11.67,20.92,9.32,.54,0x414b54);
  for(let j=0;j<4;j++)witness(.213+j*.102,16.52,9.97,2.13,nickel);
  shell(.624,.746,-.91,29.47,10.9,iron,1.74);
  shell(.717,.922,-.4,30.61,11.86,boot,2.12,1,'rubber');
  shell(.882,.944,-1.64,32.54,12.38,bronze,1.62);
  shell(.938,1,-2,33.14,12.5,black,2.31,1,'rubber');
  t.box(10.41,-112.71,19.35,9,24.21,brass);
  t.box(12.19,-111.08,15.82,5.67,24.73,ink);
  if(t.studio)for(let j=0;j<3;j++)t.box(15.17+4.17*j,-110.14,1.37,3.47,25,bronze);
}

// The two sealed drum receivers keep the six stepped circular shells
// checked by the armorer. No spoke or fastener crosses the existing rim.
function drum(t,x,y,layers){
  const count=t.studio?32:16,step=Math.PI*2/count;
  for(const [r,d,c] of layers){
    const pts=Array.from({length:count},(_,i)=>[x+r*Math.cos(i*step),y+r*Math.sin(i*step)]);
    t.panel(pts,d,c,0,false,'rolled');
  }
  return (a,r0,r1,w,h,d,c)=>{
    const p=(u,v)=>[x+u*Math.cos(a)-v*Math.sin(a),y+u*Math.sin(a)+v*Math.cos(a)];
    const pts=[p(r0,-w),p(r1,-h),p(r1,h),p(r0,w)];
    for(const sign of [-1,1])t.panel(pts,.92,c,sign*d,false,'satin');
  };
}

// Basin. Scalloped green winding cover with six inward-facing reinforcing
// webs and a low-profile rectangular folding key.
function basin(t,pressing){
  const x=240,y=-67.71,moss=0x495342,green=0x647255;
  const {lips,shell,rib}=pressing(t,(a,u)=>[208+u+6*a,-14-32*a]);
  lips(207,-14,34,9.06,steel,.57);
  shell(.147,1,.3,32.1,9.11,iron,1.61);
  shell(.193,.301,-.31,32.41,10.38,moss,1.33);
  rib(.31,.96,7.2,24.42,9.01,.86,steel);
  const spoke=drum(t,x,y,[[43,48.76,ink],[41.44,50.07,steel],[39.72,51.23,moss],
    [34.18,52.84,black],[19.97,54.67,green],[16.4,55.62,moss]]);
  for(let j=0;j<6;j++){
    const a=Math.PI*j/3+.24;
    spoke(a,16.11,33.43,2.96,6.81,26.81,green);
    if(t.studio)spoke(a,22.14,31.52,1.33,3.56,27.54,moss);
    t.stud(x+37.1*Math.cos(a),y+37.1*Math.sin(a),26.14,2.04,ink);
  }
  t.box(x-11.26,y-8.36,22.52,16.72,56.74,steel);
  t.box(x-8.88,y-5.79,17.76,11.58,57.83,ink);
  t.box(x-3.48,y-7.92,6.96,15.84,59.2,brass);
}

// Spur. Turned blue-steel body with a broad copper locking collar,
// crescent winding tabs and two rows of warm rivets around the rim.
function spur(t,pressing){
  const x=158.5,y=-65.88,blue=0x354251,oxide=0x845135;
  const {lips,shell}=pressing(t,(a,u)=>[154+u-3*a,-14-28*a]);
  lips(153,-14,23,9.24,iron,.21);
  shell(.165,1,.09,21.46,8.81,blue,1.21);
  shell(.212,.31,-.4,22.17,9.69,copper,1.46);
  const spoke=drum(t,x,y,[[43,47.81,black],[41.11,49.84,blue],[36.88,51.36,oxide],
    [33.66,52.49,ink],[29.24,54.03,blue],[10.67,55.87,iron]]);
  for(let j=0;j<2;j++){
    const a=Math.PI*j+.43;
    for(let i=0;i<4;i++)spoke(a-.43+i*.29,14.61,26.62,2.24,3.94,27.41,steel);
    spoke(a,12.87,27.11,1.91,3.76,28.13,black);
    for(let i=0;i<3;i++){
      const q=a+.63*i;
      t.stud(x+38.85*Math.cos(q),y+38.85*Math.sin(q),25.34,1.62,brass);
    }
  }
  t.stud(x,y,28.76,8.26,copper);
  t.stud(x,y,29.6,5.31,ink);
}
