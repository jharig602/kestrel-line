// All parts move with their host's existing reload bone. Number and
// position of pressed details are fixed and never read the ammunition state.
const black=0x1e262b,ink=0x12171a,iron=0x434d52,steel=0x748086,
  nickel=0xa3a9a6,brass=0xbf9054,orange=0xd3912d;
export const waspReserves=pressing=>({
  'reserve-pistol-zarya':t=>zarya(t,pressing),
  'reserve-rifle-anvil':t=>anvil(t,pressing),
  'reserve-pistol-crane':t=>crane(t,pressing),
  'reserve-smg-shrew':t=>shrew(t,pressing),
  'reserve-carbine-talus':t=>talus(t,pressing),
  'reserve-rifle-spire':t=>spire(t,pressing),
  'reserve-carbine-summit':t=>summit(t,pressing)
});

// Zarya. A cold blued sleeve, narrow window strip and dark red heel.
function zarya(t,pressing){
  const point=(a,u)=>[21+u-18*Math.min(a/.7,1),-22-106*a];
  const blue=0x35445a,lacquer=0x823f33;
  const {shell,lips,rib,witness}=pressing(t,point);
  lips(21,-22,27,8.69,steel,.23);
  shell(.045,.7,.86,25.7,8.41,blue,1.31);
  rib(.108,.636,5.38,16.1,8.2,.81,black);
  rib(.119,.617,6.71,14.76,8.86,.4,iron);
  rib(.078,.667,19.43,22.36,8.24,.66,steel);
  for(let j=0;j<6;j++)witness(.173+.078*j,10.72,9.41,1.49,nickel);
  shell(.646,.698,.26,30.81,11.63,iron,2.16);
  shell(.688,.984,1.59,31.81,11.49,blue,1.74);
  for(const u of [4.23,9.28,22.67,27.71])rib(.715,.934,u,u+1.91,11.24,.79,steel);
  rib(.701,.736,12.41,21.61,11.31,.84,brass);
  for(const a of [.782,.842,.902])witness(a,17.12,11.53,1.44,steel);
  shell(.946,.982,0,33.58,12.5,lacquer,1.67);
  shell(.974,1,.42,33.3,12.32,black,1.12,1,'rubber');
}

// Wasp Nine. Slim grey body, paired rolled lips and a yellow anti-slip base.
export function waspIssue(t,pressing){
  const point=(a,u)=>[154+u-6*a,-14-70*a];
  const {lips,shell,rib,witness}=pressing(t,point);
  lips(153,-14,23,9.91,steel,.23);
  shell(.073,.935,0,21,8.69,0x394855,1.61);
  shell(.077,.144,-.41,21.82,9.31,black,1.02);
  rib(.169,.818,2.31,5.19,8.54,.81,steel);
  rib(.171,.839,9.94,18.46,8.62,.59,black);
  for(let j=0;j<5;j++)witness(.243+j*.116,14.24,9.44,1.73,nickel);
  shell(.876,.947,-1.24,22.23,10.56,orange,1.22);
  shell(.937,1,-2,23,10.8,black,1.64,1,'rubber');
  if(t.studio)for(const u of [2.87,8.71,14.55])rib(.951,.987,u,u+3.26,10.56,.23,iron);
}

// Anvil. Deep fabric field box with a strapped lid and a rolled lower
// rubber guard. Keep the upper front corner behind the grip shoe.
function anvil(t,pressing){
  const {shell,lips,rib}=pressing(t,(a,u)=>[187+u,-12-118*a]);
  const moss=0x4c5940,canvas=0x676c4a,web=0x343f34,khaki=0x96916a;
  if(t.loose)lips(199,-9,51,15,steel,.31);
  shell(0,.11,8,69,20.12,iron,3.12);
  shell(.075,.969,2.18,73.3,24.13,canvas,4.12,1,'cloth');
  shell(.067,.131,0,74.21,26.03,moss,3.67);
  shell(.097,.123,.74,74.46,26.63,iron,2.71);
  shell(.892,.96,.06,78,26.21,web,3.87);
  shell(.948,1,.92,77.87,27.61,black,2.98,1,'rubber');
  for(const u of [7.21,56.31]){
    rib(.138,.892,u,u+10.29,23.82,2.05,web,1,'cloth');
    rib(.157,.867,u+1.61,u+8.67,25.63,.54,moss,1,'cloth');
    for(const a of [.163,.819])rib(a,a+.049,u-.84,u+11.31,25.39,1.73,steel);
    if(t.studio)for(let i=0;i<4;i++)rib(.279+i*.127,.303+i*.127,u+1.28,u+8.96,25.94,.43,khaki);
  }
  t.panel([[206.41,-31.88],[240.39,-31.88],[236.29,-60.36],[211.11,-60.36]],49.01,moss,0,false,'cloth');
  t.box(215.27,-57.32,17.32,23.41,50.87,black);
  t.box(217.19,-54.72,13.41,18.67,52.12,steel);
  t.box(219.38,-51.04,8.86,11.17,53.14,web);
  t.stud(223.87,-46.51,28.5,3.17,brass);
  t.box(209.26,-96.84,29.51,15.37,49.11,web);
  t.box(211.76,-94.47,24.56,10.86,50.24,khaki);
  if(t.studio)for(let j=0;j<6;j++)t.box(213.18+3.86*j,-92.57,1.72,6.57,50.76,web);
}

// Crane. Raked nickel stamping, paired ports, warm polymer extension
// and a separate dark bumper.
function crane(t,pressing){
  const point=(a,u)=>[18.5+u-13.5*Math.min(a/.67,1),-22-106*a];
  const sand=0xc19964,bronze=0x97663a;
  const {shell,lips,rib,witness}=pressing(t,point);
  lips(18.5,-22,29.5,9.22,iron,.33);
  shell(.047,.674,.14,29.1,9.38,steel,1.87);
  rib(.132,.627,3.51,6.37,9.06,.85,nickel);
  rib(.115,.607,10.37,25.11,9.26,.54,iron);
  for(let j=0;j<9;j++)witness(.168+j*.047,14.76+5.14*(j%2),9.86,1.48,nickel);
  shell(.636,.714,-.94,30.41,11.66,black,1.88);
  shell(.707,.959,.28,29.71,11.34,sand,2.32,1,'polymer');
  rib(.747,.913,5.37,24.22,11.11,.71,bronze);
  for(let j=0;j<3;j++)rib(.768+j*.047,.788+j*.047,6.61,22.97,11.64,.54,black);
  shell(.936,.976,-2,32,12.5,iron,1.62);
  shell(.964,1,-1.48,31.81,12.19,black,1.92,1,'rubber');
}

// The three existing drum envelopes share a six-step rolled pressing.
// Cover detail stays inside the circular profile at both tessellations.
function roll(t,pressing,x,y,lip,layers){
  const mouths=pressing(t,()=>{});
  const [feed,w]=lip;
  mouths.lips(feed-1,-14,w+2,10.25,steel,.21);
  t.panel([[feed,-19.34],[feed+w,-19.34],[x+w/2,y],[x-w/2,y]],17.91,iron);
  t.box(feed+.34,-24.16,w-.68,2.31,18.84,black);
  const n=t.studio?32:16;
  for(const [r,d,c] of layers){
    const pts=Array.from({length:n},(_,i)=>[x+r*Math.cos(2*i*Math.PI/n),y+r*Math.sin(2*i*Math.PI/n)]);
    t.panel(pts,d,c,0,false,'rolled');
  }
  const radial=(a,u,v,w,h,z,paint)=>{
    const p=(i,j)=>[x+i*Math.cos(a)-j*Math.sin(a),y+j*Math.cos(a)+i*Math.sin(a)];
    const edge=[p(u,-w),p(v,-h),p(v,h),p(u,w)];
    for(const sign of [-1,1])t.panel(edge,1.24,paint,z*sign,false,'satin');
  };
  return radial;
}

// Shrew. Dark clover-pattern housing with a bright winding bar.
function shrew(t,pressing){
  const x=158.5,y=-60.39,slate=0x41566a;
  const radial=roll(t,pressing,x,y,[154,21],[
    [43,47.12,ink],[40.71,49.22,steel],[38.86,50.21,slate],
    [34.81,52.73,black],[16.97,55.14,slate],[12.21,56.27,iron]
  ]);
  for(let j=0;j<4;j++){
    const a=j*Math.PI/2+Math.PI/4;
    radial(a,14.72,31.63,4.37,10.93,26.89,slate);
    radial(a,19.37,28.65,2.18,6.53,27.52,iron);
    if(t.studio)t.stud(x+25.42*Math.cos(a),y+25.42*Math.sin(a),28.34,2.04,ink);
  }
  t.box(x-10.74,y-3.11,21.48,6.22,57.96,orange);
  t.box(x-8.02,y-1.17,16.04,2.34,59.2,black);
}

// Talus. A desert-tan pressure cover and five inset circular recesses
// surround a keyed centre cap.
function talus(t,pressing){
  const x=240,y=-63.44,grit=0x94714a,sand=0xc09864;
  const radial=roll(t,pressing,x,y,[208,32],[
    [43,48.13,black],[41.34,50.61,grit],[36.32,52.86,iron],
    [34.43,54.41,sand],[16.81,55.77,grit],[12.37,56.94,black]
  ]);
  for(let j=0;j<5;j++){
    const a=2*Math.PI*j/5-.31;
    t.stud(x+25.47*Math.cos(a),y+25.47*Math.sin(a),27.71,6.11,grit);
    if(t.studio)t.stud(x+25.47*Math.cos(a),y+25.47*Math.sin(a),28.06,4.74,black);
    radial(a+Math.PI/5,15.36,32.74,2.71,1.78,27.64,grit);
  }
  t.stud(x,y,29.08,8.73,steel);
  t.box(x-1.53,y-6.33,3.06,12.66,59.2,ink);
}

// Spire. Narrow .338 box, ribbed indigo cheeks and retaining collar.
function spire(t,pressing){
  const point=(a,u)=>[208+4*a+u,-14-93*a];
  const night=0x343d51,frost=0x637795;
  const {lips,shell,rib,witness}=pressing(t,point);
  lips(207,-14,34,9.83,steel,.31);
  shell(.052,.97,0,32,8.92,night,1.21);
  shell(.072,.116,-.41,32.62,9.44,iron,1.41);
  for(const u of [2.18,21.22])rib(.145,.844,u,u+8.63,8.72,.89,frost);
  for(const u of [3.61,7.73,22.91,26.82])rib(.166,.809,u,u+1.89,9.37,.74,iron);
  rib(.179,.821,12.36,19.57,8.59,.92,ink);
  for(let j=0;j<5;j++)witness(.253+j*.119,15.99,9.6,1.89,steel);
  shell(.877,.944,-.72,32.98,9.99,steel,1.53);
  shell(.938,1,-1.34,34,10.8,black,1.43);
  rib(.896,.923,10.34,21.36,9.76,.72,brass);
}

// Summit. Ribbed edge, raised three-arm web and paired locking ears.
function summit(t,pressing){
  const x=240,y=-70.76,olive=0x536144,light=0x878d68;
  const radial=roll(t,pressing,x,y,[208,32],[
    [43,47.72,iron],[40.21,50.06,olive],[37.81,50.95,light],
    [35.96,52.39,black],[19.12,55.34,olive],[13.69,56.21,steel]
  ]);
  for(let j=0;j<3;j++){
    const a=j*Math.PI*2/3+.5;
    radial(a,17.21,33.32,9.17,5.94,26.75,olive);
    radial(a,18.34,31.61,3.82,2.13,27.52,light);
    t.stud(x+27.49*Math.cos(a),y+27.49*Math.sin(a),28.31,2.12,ink);
  }
  if(t.studio)for(let j=0;j<12;j++)radial(j*Math.PI/6,38.44,41.23,1.87,2.51,25.34,iron);
  t.box(x-10.22,y-5.11,20.44,10.22,57.72,black);
  for(const j of [-1,1])t.box(x+j*6.28-2.23,y-4.14,4.46,8.28,59.2,brass);
}
