// Local artwork only. The complete magazine is selected once and moves on
// the existing reload bone. The loose and installed mouths share a profile.
const ink=0x131b21,carbon=0x293237,iron=0x455159,steel=0x768388,
  nickel=0xa6afad,brass=0xbc8a47,copper=0xad663c;
export const ashMagazines=pressing=>({
  'reserve-smg-dart':t=>dart(t,pressing),
  'reserve-smg-tug':t=>tug(t,pressing),
  'reserve-rifle-breakwater':t=>breakwater(t,pressing),
  'reserve-rifle-pike':t=>pike(t,pressing)
});

// Six pressed steps preserve the existing circular clearance envelope.
// Decorations sit inside the rolled perimeter even under the replacement grips.
function drum(t,pressing,cy,r,layers){
  const {box,panel,studio}=t;
  const cx=158.5,n=studio?32:16;
  const {lips}=pressing(t,()=>{});
  lips(153,-14,23,10.25,steel,.27);
  panel([[154,-19],[175,-19],[169,cy],[148,cy]],17.92,iron);
  box(153.91,-21.57,21.14,2.18,18.82,ink);
  box(157.13,-26.21,13.08,4.47,18.62,steel);
  for(const [radius,d,c] of layers){
    const edge=Array.from({length:n},(_,i)=>[cx+r*radius*Math.cos(2*i*Math.PI/n),cy+r*radius*Math.sin(2*i*Math.PI/n)]);
    panel(edge,d,c,0,false,'rolled');
  }
  // A rotated radial strip on the outboard and inboard covers.
  function spoke(a,min,max,w,z,d,col,sweep=0){
    const p=(u,v)=>[cx+u*Math.cos(a)-v*Math.sin(a),cy+u*Math.sin(a)+v*Math.cos(a)];
    const pts=[p(min,-w),p(max,sweep-w*.64),p(max,sweep+w*.64),p(min,w)];
    for(const side of [-1,1])panel(pts,d,col,side*z,false,'satin');
  }
  return {cx,cy,spoke};
}

// Dart Courier. Fine ribs on a shallow blue shell and a six-sided winding nut.
function dart(t,pressing){
  const blue=0x385e75;
  const {cx:x,cy:y,spoke}=drum(t,pressing,-54.9,39.9,[
    [1,47.2,ink],[.958,49.3,steel],[.903,50.1,blue],[.81,51.4,carbon],
    [.383,54.69,blue],[.259,56.3,iron]
  ]);
  for(let j=0;j<8;j++){
    const a=j*Math.PI/4+.21;
    spoke(a,14.61,31.3,2.28,26.12,1.12,blue,3.17);
    if(t.studio)spoke(a,16.23,29.07,.39,26.87,.41,steel,2.93);
  }
  t.panel(Array.from({length:6},(_,i)=>[x+8.31*Math.cos(i*Math.PI/3),y+8.31*Math.sin(i*Math.PI/3)]),58,brass);
  t.stud(x,y,29.6,4.61,ink);
  t.box(x-3.37,y-.58,6.74,1.16,59.19,nickel);
}

// Harbour Tug. A webbed green cover, knurled rim and folding centre latch.
function tug(t,pressing){
  const kelp=0x556756,olive=0x8c905f;
  const {cx:x,cy:y,spoke}=drum(t,pressing,-76.25,43,[
    [1,47.91,carbon],[.942,49.61,kelp],[.843,52.34,iron],[.735,53.14,kelp],
    [.483,55.12,ink],[.37,56.21,olive]
  ]);
  for(let j=0;j<6;j++){
    const a=j*Math.PI/3;
    spoke(a,20.41,34.3,4.67,26.94,1.11,olive);
    if(t.studio)t.stud(x+27.4*Math.cos(a),y+27.4*Math.sin(a),27.98,2.17,ink);
    if(t.studio)spoke(a+.43,37.1,40.1,1.91,25.18,1.08,copper);
  }
  t.box(x-11.41,y-4.03,22.82,8.06,57.49,carbon);
  for(const s of [-1,1])t.box(x+s*8.27-1.34,y-3.47,2.68,6.94,58.9,steel);
  t.box(x-6.99,y-1.88,13.98,3.76,59.2,brass);
}

// Breakwater Reserve. Long bowed stampings, asymmetric pressed channels
// and a slip-resistant elastomer base with exposed retaining bars.
function breakwater(t,pressing){
  const sea=0x335354,face=0x526a65;
  const point=(a,u)=>[208+4*a+12*a*a+u,-14-122*a];
  const {lips,shell,rib,witness}=pressing(t,point);
  lips(207,-14,33.71,10.13,steel,.27);
  shell(.046,.923,0,32,8.96,sea,1.81,t.studio?6:3);
  shell(.049,.092,-.41,32.24,9.47,iron,1);
  shell(.887,.951,-.56,32.66,9.88,carbon,1.48);
  shell(.944,1,-1.34,34,10.8,ink,1.76,1,'rubber');
  for(const u of t.studio?[2.2,8.6,22.9,28.2]:[2.2,28.2])rib(.111,.872,u,u+2.12,8.78,1.26,face,t.studio?5:2);
  rib(.163,.826,13.8,20.71,8.8,.66,carbon,t.studio?5:2);
  for(let i=0;i<6;i++)witness(.226+.101*i,17.22,9.52,1.47,steel);
  rib(.909,.931,1.12,30.38,9.74,.42,brass);
  if(t.studio)for(const u of [4,11,18,25])rib(.953,.988,u,u+2.88,10.3,.48,iron);
}

// Pike Eight. Slim polished box with a broad central fluting, paired witness
// columns, brushed-steel locking plate and a chestnut fibre heel.
function pike(t,pressing){
  const blued=0x374357,light=0x586879;
  const point=(a,u)=>[237+4*a+u,-14-77*a];
  const {lips,shell,rib,witness}=pressing(t,point);
  lips(236,-14,33.8,10.24,iron,.27);
  shell(.068,.9,0,32,9.07,blued,1.17);
  shell(.079,.133,-.23,32.37,9.53,carbon,.81);
  for(const u of [1.66,25.1])rib(.165,.823,u,u+4.82,8.84,1.08,light);
  rib(.201,.776,9.36,22.58,8.91,.57,ink);
  for(let i=0;i<4;i++)for(const side of [-1,1])witness(.281+i*.123,16+3.25*side,9.56,1.33,steel);
  shell(.845,.918,-.58,32.81,9.93,iron,1.01);
  shell(.911,.984,-1.52,33.67,10.8,0x865538,1.26);
  shell(.974,1,-1.19,34,10.35,carbon,1.08);
  rib(.862,.894,1.32,30.93,9.86,.48,nickel);
  rib(.92,.966,11.61,20.54,10.51,.25,brass);
}
