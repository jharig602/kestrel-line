import { visiblePrize } from '../../shared/data/diversions.js';
import { painter } from './winterScene.js';

// Roof cut away, looking north. Floor units project to the same diamond as
// the furniture, so the expansion stages can occupy the same footprint.
export function cabin(canvas, stations, preview, profile={}) {
  const g=canvas.getContext('2d');
  canvas.width=1650; canvas.height=1140; g.scale(1.5,1.5);
  const {poly,line,oval,rect,glow,fade,rnd,alpine,pine}=painter(g,29);
  alpine(1100,257);
  // Long winter twilight. Vary the curtain in world space so it stays put when
  // switching stations. Clip the light to the sky above the ridgeline.
  rect(fade(0,257,'#061329bf','#102f50a8','#122e47a1'),0,0,1100,257);
  for (let x=0;x<1100;x+=2) {
    const y=40+12*Math.cos(x*.014)+11*Math.sin(x*.024);
    const top=y-40-9*Math.sin(x*.35);
    rect(fade(top,y+14,'#4b669e00','#3985ad19','#52e5ca48','#6effd100'),x,top,2,y+14-top);
  }
  glow('#a5e8ff36',758,116,106);oval('#e5f5fb',758,116,21);
  for(let i=0;i<180;i++) oval('#e7f5ffad',rnd()*1100,rnd()*78,rnd()*1.3);
  // Cabins across the lake.
  for(let i=0;i<34;i++){
    const x=rnd()*1100,y=242+rnd()*13;
    rect('#ffc880',x,y,3,2);glow('#ff973b5a',x,y,12);
  }
  rect(fade(257,760,'#466883','#294965','#0e2037'),0,257,1100,503);
  for(let i=0;i<950;i++) oval('#c9e6ff19',rnd()*1100,260+rnd()*500,1+rnd()*12,.25+rnd()*1.3);
  for(let i=0;i<35;i++){
    const x=rnd()*1100;
    pine(x,275+Math.abs(550-x)*.35,65+100*rnd(),'#122839','#668094');
  }
  for(const x of [14,90,1003,1070]) pine(x,487+70*rnd(),215+rnd()*100,'#102438','#7491a4');
  const pt=(u,v,z=0)=>[550+(u-v)*39,215+(u+v)*19-z*37];
  const shade=(c,f)=>'#'+[1,3,5].map(i=>Math.min(255,Math.round(parseInt(c.slice(i,i+2),16)*f)).toString(16).padStart(2,'0')).join('');
  function slab(u,v,z,w,d,h,c) {
    const a=pt(u,v,z+h), b=pt(u+w,v,z+h), j=pt(u+w,v+d,z+h), k=pt(u,v+d,z+h);
    poly(shade(c,.56),b,j,pt(u+w,v+d,z),pt(u+w,v,z));
    poly(shade(c,.78),k,j,pt(u+w,v+d,z),pt(u,v+d,z));
    poly(c,a,b,j,k);
    if(h>.09 && w>.22 && d>.22) {
      line('#ffeac14a',1.1,k,j,b);
      line('#0b142352',1.2,pt(u,v+d,z),pt(u+w,v+d,z),pt(u+w,v,z));
    }
  }
  const timber='#996442', iron='#455364', linen='#c8c9b7', gold='#db974f', dark='#382e2c', red='#ac4c35';
  function pole(a,b,c,w=3){line(c,w,pt(...a),pt(...b));}
  function light(u,v,z,r=85) {
    const [x,y]=pt(u,v,z);
    glow('#fc8a312e',x,y,r);glow('#ff9c3c63',x,y,r*.42);oval('#fff1bc',x,y,4);
  }
  function chest(u,v,z,w,d,h,c) {
    slab(u,v,z,w,d,h,c);
    for(const k of [.15,.79]) slab(u+w*k,v-.01,z+.03,.06,d+.02,h,shade(c,.58));
    slab(u-.02,v-.02,z+h,w+.04,d+.04,.07,shade(c,1.07));
    slab(u+w*.45,v+d,z+h*.65,w*.12,.035,h*.35,gold);
  }
  function legs(u,v,w,d,z) {
    for(const a of [u+.05,u+w-.18]) for(const b of [v+.05,v+d-.18]) slab(a,b,0,.13,.13,z,dark);
  }
  function drawer(u,v,z,w,d,h,c){
    slab(u,v,z,w,d,h,c);
    slab(u+w*.33,v+d,z+h*.38,w*.34,.05,.065,'#a1adb3');
  }
  function mat(u,v,w,d,c) {
    slab(u,v,.01,w,d,.035,c);
    for(const t of [.12,.22,w-.22,w-.12]) slab(u+t,v,.05,.045,d,.01,'#c19a71');
  }
  function board(u,v,z,w,d,h,c) {
    slab(u,v,z,w,d,h,c);
    for(let n=.25;n<w;n+=.28) slab(u+n,v,z+h,.018,d,.008,shade(c,.65));
  }
  function footprint(u,v,w,d) {
    // A soft contact shadow and a slightly longer shadow away from the windows.
    for (const pad of [.22,.12,.03]) {
      const x=u-pad+.12, y=v-pad+.08, a=u+w+pad+.12, b=v+d+pad+.08;
      poly('#120e1a33',pt(x,y),pt(a,y),pt(a,b),pt(x,b));
    }
  }
  // Exterior apron and skirting.
  oval('#0510204d',569,489,483,172);
  slab(-.32,-.32,-.51,12.64,12.64,.42,'#607183');
  slab(-.25,-.25,-.15,12.5,12.5,.13,'#d3dfeb');
  for(let u=0;u<12;u+=.5) {
    for(let v=0;v<12;){
      const d=Math.min(12-v,2+rnd()*3);
      slab(u,v,-.07,.494,d-.014,.07,shade('#89644b',.84+rnd()*.21));
      for(let j=0;j<4;j++){
        const a=u+.45*rnd(), b=v+rnd()*d;
        pole([a,b,.01],[a,Math.min(v+d,b+.55),.01],'#3e281d47',.8);
      }
      v+=d;
    }
  }
  poly(fade(215,670,'#0c0b19a6','#33191314','#140f206e'),pt(0,0),pt(12,0),pt(12,12),pt(0,12));
  for (const [u,v,w,d] of [[.35,.45,1.7,1.6],[3.4,.55,3.35,1.4],[7.52,.6,3.94,1.57],
    [.5,7.3,1.4,3.75],[4.1,9.35,2.4,1.6],[8.35,8.2,2.7,1.35]]) footprint(u,v,w,d);
  // Bars of moonlight from the twin windows.
  for (const side of [0,1]) for(let i=0;i<3;i++) {
    const a=4.4+i*.84;
    const point=(x,y)=>side?pt(x,y):pt(y,x);
    poly('#9ae3ff1c',point(a,.4),point(a+.73,.4),point(a+1.4,4),point(a+.67,4));
  }
  for (let i=0;i<11;i++) {
    const wood=shade('#80563f',.89+.11*rnd());
    slab(-.2,0,i*.31,.2,12,.296,wood);
    slab(0,-.2,i*.31,12,.2,.296,wood);
  }
  for(const n of [0,3,6,9,12]){
    slab(-.17,n-.11,0,.29,.24,3.52,dark);slab(n-.11,-.17,0,.24,.29,3.52,dark);
  }
  for (const c of [0,1]) {
    const wall=(a,z,w,h,col,p=.03)=> c ? slab(a,p,z,w,.06,h,col) : slab(p,a,z,.06,w,h,col);
    wall(4.28,1.27,2.69,1.62,dark);
    for(let i=0;i<3;i++)for(let j=0;j<2;j++)wall(4.4+i*.84,1.38+j*.7,.75,.62,j?'#95b0b6':'#63869b',.11);
    for (let i=0;i<3;i++) {
      const point=(a,z)=>c ? pt(a,.19,z) : pt(.19,a,z);
      const a=4.41+i*.84;
      line('#e5faff9e',2,point(a+.08,2.17),point(a+.48,2.62));
      line('#e5faff61',1,point(a+.28,2.17),point(a+.68,2.62));
      line('#def0ffba',2,point(a,1.42),point(a+.73,1.42));
    }
    wall(4.23,1.21,2.77,.12,linen,.18);
    wall(-.1,3.36,12.25,.17,'#482f22',-.05);
    wall(-.1,3.54,12.25,.14,'#cedbe1',-.1);
    for(const n of [1.7,6.9,10.4]){
      wall(n,2.88,.46,.3,iron,.21); wall(n,2.78,.46,.1,'#ffc477',.21);
      light(...(c?[n+.2,.29,2.81]:[.29,n+.2,2.81]),122);
    }
  }
  // Sagging power cable and enamel festoon bulbs along the rafters.
  for(const side of [0,1]) {
    const anchor=(t)=>side?pt(t,.26,3.36-.38*Math.abs(Math.sin(t*Math.PI/3))):pt(.26,t,3.36-.38*Math.abs(Math.sin(t*Math.PI/3)));
    for(let n=1;n<=48;n++) {
      const [x,y]=anchor(n/4);
      line('#251e20',2,anchor((n-1)/4),[x,y]);
      if(n%4===2) {
        rect('#312620',x-2,y,4,5);
        glow('#ff96368a',x,y+7,26);oval('#ffe6ac',x,y+7,3.3,4.4);
      }
    }
  }
  // Potbelly stove and a stack of split logs.
  slab(.45,.43,0,1.4,1.42,.12,iron);
  slab(.63,.62,.12,1,1,1.23,'#332e2c');slab(.53,.53,1.35,1.2,1.2,.13,iron);
  slab(.82,.76,1.47,.42,.42,3.3,'#343944');slab(.74,.68,4.76,.58,.58,.12,iron);
  for(let n=0;n<10;n++) oval('#d4e6e91a',552+n*3+Math.sin(n)*3,63-n*7,7+n,8+n*.55);
  slab(.78,1.64,.39,.68,.08,.57,'#ff8e2b');
  for(let i=0;i<4;i++)slab(.82+i*.17,1.73,.38,.046,.05,.63,dark);
  light(1.13,1.77,.67,156);
  for(let i=0;i<7;i++) slab(2+(i%3)*.29,.55,Math.floor(i/3)*.22,.28,1,.21,timber);
  // The same four bays start as folded fabric, tools and shipment crates.
  const med=stations.infirmary||0, radio=stations.radio||0, storage=stations.shelves||0, bench=stations.bench||0;
  const range=stations.range||0, stove=stations.stove||0;
  function spot(k,u,v) {
    if (k===preview) glow('#ffa43e56',...pt(u,v,.7),116);
  }
  if(stove) {
    slab(1.31,1.02,1.48,.36,.42,.31,'#a5483a');slab(1.27,.98,1.79,.44,.5,.05,iron);
    slab(.05,.35,2.35,.34,2.2,.07,timber);
    for(let i=0;i<5;i++)slab(.1,.5+i*.4,2.42,.2,.2,.2+.1*(i%2),[red,linen,gold][i%3]);
  }
  if(stove>=2) {
    slab(2.05,1.75,0,.74,.74,.98,'#7c5535');for(const z of [.16,.72])slab(2.02,1.72,z,.8,.8,.07,iron);
    chest(.42,2.27,0,1.1,.68,.92,'#d9d0b7');
  }
  spot('stove',1.1,1.2);
  mat(.45,3.1,2.32,3.67,'#5b7169');
  if (!med) {
    slab(.82,3.38,.08,1.39,2.97,.23,'#5c6958');
    slab(.86,3.52,.31,1.29,.66,.21,'#b7b1a4');
    for(let i=0;i<3;i++) slab(.79,5.3+i*.19,.32,1.47,.15,.08,'#7e8d72');
  } else {
    legs(.79,3.45,1.54,2.85,.54);
    slab(.74,3.42,.54,1.63,2.95,.18,iron); slab(.75,3.44,.72,1.6,2.92,.25,linen);
    slab(.82,3.52,.97,1.45,.61,.18,'#eff0e3');slab(.7,4.53,.96,1.7,1.52,.16,'#639089');
    slab(.05,3.06,1.48,.17,1,1,'#ece3d4');
    slab(.22,3.4,1.61,.04,.29,.75,red);slab(.22,3.18,1.86,.04,.75,.26,red);
    if(med>=2){
      slab(2.54,3.37,0,.11,.11,2.6,iron);slab(2.23,3.37,2.6,.73,.12,.1,iron);
      slab(2.28,3.38,1.99,.29,.2,.58,'#a4deda');
      chest(2.99,3.17,0,.94,.88,.87,'#d1d8cb');
      slab(3.06,3.28,.95,.78,.34,.68,iron);slab(3.1,3.63,1,.69,.04,.5,'#123a3d');
      pole([3.14,3.68,1.23],[3.68,3.68,1.37],'#4ef3c6');
      light(3.45,3.3,1.7);
    }
  }
  spot('infirmary',1.8,4.7);
  if(!radio) chest(3.8,.72,0,2.1,1.05,.66,'#566358');
  else {
    legs(3.52,.58,3.15,1.28,.95);board(3.45,.55,.95,3.31,1.34,.17,timber);
    for(let n=0;n<radio;n++) {
      const x=3.6+n*1.48;
      slab(x,.75,1.13,1.32,.49,.83,iron);slab(x+.09,1.24,1.23,1.14,.03,.64,'#143539');
      for(let i=0;i<6;i++)slab(x+.15+i*.15,1.28,1.28,.072,.03,.11+rnd()*.37,'#92e3b8');
      slab(x+.07,1.4,1.13,1.13,.36,.07,dark);
    }
    slab(4.64,2.35,0,.63,.66,.71,'#5a4537');
    if(radio>=2) {
      slab(6.53,.59,1.1,.08,.08,3.68,'#3b4248');
      for(const z of [3.53,4.16,4.7])slab(5.97,.6,z,1.25,.09,.09,'#c7c6b9');
      light(6.56,.6,4.79,43);
    }
  }
  spot('radio',5,1);
  mat(4.05,4.45,3.67,3.54,'#713d34');
  slab(5.58,4.36,0,.93,.74,.63,'#643f2e');
  footprint(4.65,5.31,2.55,1.68);
  for (let j=0;j<9;j++) {
    const x=4.43+j*.34;
    pole([x,4.54,.07],[x+.16,4.79,.07],'#d2a46a',2);
    pole([x+.16,4.79,.07],[x+.32,4.54,.07],'#d2a46a',2);
  }
  legs(4.68,5.34,2.51,1.61,.88);board(4.55,5.25,.88,2.75,1.8,.16,'#b98252');
  slab(4.91,5.69,1.04,1.6,1.1,.04,'#c2b08b');
  for(let i=0;i<4;i++)pole([5.1+i*.34,5.77,1.1],[5.33+i*.34,6.55,1.1],'#787f6f',1.5);
  line('#9a3831',2,pt(5.18,6.43,1.11),pt(5.42,6.04,1.11),pt(5.85,6.21,1.11),pt(6.27,5.94,1.11));
  for(const [u,v] of [[5.18,6.43],[6.27,5.94]])oval('#a33826',...pt(u,v,1.12),3);
  slab(6.74,5.53,1.04,.22,.22,.49,'#ffd985');light(6.85,5.65,1.47,165);
  slab(5.58,7.39,0,.93,.74,.63,'#643f2e');
  for (let n=0;n<2+storage;n++) {
    if(n<2) chest(.54,7.32+n*1.87,0,1.19,1.64,.77,n?'#657161':'#926344');
    else {
      const z=.89+(n-2)*.79;
      slab(.33,7.2,z,1.51,4.12,.1,'#89887c');
      for(let j=0;j<4;j++)chest(.42,7.28+.97*j,z+.1,1.19,.87,.51,[iron,timber,'#5f7153',red][(j+n)%4]);
    }
  }
  if(storage) for(const x of [.32,1.77])for(const y of [7.18,11.21])slab(x,y,0,.12,.12,1+storage*.79,iron);
  if(storage>=2)chest(2.17,9.89,0,1.37,1.45,.86,'#546451');
  spot('shelves',1.6,9.25);
  if(!bench) {
    chest(8.01,.55,0,2.01,1.2,.61,timber);
    slab(8.27,.73,.67,1.22,.58,.24,'#685649');
  } else {
    legs(7.61,.54,3.91,1.34,.95);board(7.51,.45,.95,4.05,1.54,.2,timber);
    slab(7.51,.21,1.11,4.04,.16,1.49,'#554039');
    for(let j=0;j<8;j++){
      const x=7.83+j*.41;
      slab(x,.42,1.59,.085,.05,.54+rnd()*.26,'#a3a49b');
      slab(x-.04,.44,1.5,.16,.06,.29,j%2?gold:red);
    }
    for(let i=0;i<3;i++)drawer(7.71,.66,i*.3,.95,1.16,.27,iron);
    slab(8.05,1.09,1.16,.69,.51,.34,red);
    if(bench>=2){
      for(let i=0;i<5;i++)drawer(10.43,.59,i*.27,1.22,1.06,.25,red);
      slab(9.39,1.34,1.16,.46,.49,.73,iron);slab(9.23,1.35,1.87,.75,.56,.21,dark);
      slab(7.7,.39,2.64,3.64,.38,.13,'#ffdd9e');light(9.45,.8,2.54,138);
    }
  }
  spot('bench',9.53,1.3);
  // The coat rack: one coat on a peg, then rails of them.
  const rack=stations.rack||0, rigs=stations.miner||0, coats=['#7c5a3c','#4f6a78','#8a4438','#5f7153','#b08b4e','#6b5a78'];
  if(!rack) chest(4.4,9.75,0,1.3,.8,.5,'#6d5a48');
  for(let n=0;n<Math.min(2,rack===3?2:rack?1:0);n++) {
    const v=9.45+n*1.15;
    for(const u of [3.95,6.35])slab(u,v,0,.1,.1,2.05,iron);
    slab(3.95,v,2.05,2.5,.1,.08,iron);
    for(let i=0;i<4+rack;i++){const u=4.12+i*2.2/(4+rack);slab(u,v-.2,.72+(i%3)*.1,.2,.5,1.28-(i%3)*.1,coats[(i+n*2)%6]);slab(u-.02,v-.24,1.86,.24,.58,.12,shade(coats[(i+n*2)%6],1.2));}
  }
  if(rack>=2){for(let i=0;i<3;i++)slab(6.75,9.4+i*.36,0,.45,.2,.32,dark);chest(6.75,10.62,0,1.05,.7,.55,'#8a5a36');}
  spot('rack',5.2,10);
  // The miner: an open frame, a rig on it for each level, and a fan at the end.
  if(!rigs) chest(8.75,8.35,0,1.35,.95,.6,'#4d5a68');
  else {
    for(const u of [8.45,10.9])for(const v of [8.2,9.35])slab(u,v,0,.1,.1,.35+rigs*.68,iron);
    for(let n=0;n<rigs;n++){
      const z=.25+n*.68;
      slab(8.4,8.15,z,2.65,1.35,.07,'#89887c');
      for(let i=0;i<5;i++){slab(8.6+i*.46,8.25,z+.07,.3,1.12,.46,'#1d2630');slab(8.63+i*.46,9.37,z+.13,.24,.03,.34,i%2?'#5a7bd8':'#7f9bf0');}
      const [x,y]=pt(9.7,9.4,z+.3);glow('#6f8cff3a',x,y,60);
    }
    slab(11.1,8.45,0,.16,.85,.95,iron);const [x,y]=pt(11.27,8.87,.5);oval('#0f161d',x,y,13,17);oval('#5c6b78',x,y,4,5);
  }
  // Compact counterparts for the illustrated fallback.
  for(let n=0;n<Math.min(2,stations.crew||0);n++){slab(6.9,6.3,.35+n*.95,2.1,.95,.2,timber);slab(6.95,6.35,.55+n*.95,1.95,.85,.16,n?'#7a4a3b':'#41586a');}
  if(stations.crew===3)slab(9.2,6.3,0,.5,.3,1.4,iron);
  spot('crew',7.9,6.8);
  for(const [key,u,v,c] of [['pantry',2.75,7.82,timber],['press',6.1,1.3,red],
    ['sewing',6.5,8.85,'#438582'],['armory',9.5,2.1,iron]]) {
    if(!stations[key])continue;
    spot(key,u,v);
    board(u-.73,v-.48,0,1.46,.96,.76,timber);
    slab(u-.46,v-.25,.76,.81,.52,.45,c);
    if(key==='press'||key==='sewing')slab(u-.55,v-.3,1.21,1,.38,.14,iron);
    if(key==='armory'||key==='pantry')slab(u-.67,v-.44,.75,1.38,.12,1.02,c);
    if(stations[key]===2) {
      for(let j=0;j<4;j++)slab(u-.47+j*.22,v+.1,1.21,.15,.18,.31,j%2?gold:linen);
      light(u+.55,v+.26,1.27,45);
    }
  }
  spot('miner',9.75,8.85);
  slab(9.45,5.3,0,1.29,1,2.12,'#15617a');
  slab(9.45,6.3,1,1.29,.06,.9,'#132235');
  slab(9.61,6.36,1.08,.96,.06,.67,'#38c2d1');
  slab(9.45,6.3,.86,1.29,.55,.12,'#174859');
  slab(9.45,6.3,1.95,1.29,.1,.2,'#ffab41');
  if(visiblePrize(profile,'precision')) slab(6,5,1,.48,.46,.58,'#ffc740');
  if(visiblePrize(profile,'lights')) for(let j=0;j<7;j++)slab(7+j*.5,11.74,.64,.35,.04,.5,j%2?'#fc9a35':'#72ced0');
  if(visiblePrize(profile,'drive')) for(let j=-6;j<=6;j++)slab(7+j*.18,0,3.64-Math.abs(j)*.14,.2,.09,.17,'#83ffe4');
  // Front wall cutaway, stepped deck and practice lane in the snow.
  for(const n of [0,4.5,8.3])slab(n,11.79,0,3.5,.24,.44,dark);
  for(let i=0;i<3;i++)board(12+i*.55,4.6,-.18-i*.18,.55,6,.16,'#78604c');
  for(let i=0;i<=range;i++) {
    const u=13.68,v=5.8+i*1.84;
    slab(u,v,-.82,.15,.15,2.1,dark);
    const [x,y]=pt(u,v,1.17);
    oval('#192027',x,y,26,31);
    for(let j=0;j<5;j++) oval(j===4?red:j%2?'#363c41':linen,x,y,23-j*4.4,28-j*5.3);
  }
  if(range===2) {slab(13.4,5.17,-.5,.39,5.3,.19,iron);light(13.73,5.24,.48,75);}
  spot('range',13.45,7.6);
  if(stations.gym){
    slab(7,12.35,-.76,3.6,2.8,.15,iron);
    for(const u of [7.55,9.95]){
      slab(u,13,-.6,.15,.2,stations.gym===1?.8:1.9,linen);
      slab(u,13.25,-.49,.35,.66,.68,dark);
    }
    slab(7.25,13.48,-.1,3,.1,.12,linen);
    if(stations.gym===3)slab(7.55,13,1.26,2.56,.18,.15,iron);
  }
  if(stations.tub){
    slab(3,12.56,-.7,2,1.92,1,'#996b48');slab(3.1,12.66,.31,1.8,1.72,.03,'#59bbcd');
    if(stations.tub===2)slab(2.45,13,-.7,.6,.9,1.2,iron);
  }
  if(stations.coach){
    slab(11.52,10.58,-.65,.23,.22,1.8,iron);
    slab(10.98,10.55,.31,1.32,.16,.97,stations.coach===1?dark:'#57a8c4');
  }
  // Trail from the range steps and reflected lantern light in the snow.
  for(let i=0;i<10;i++) {
    const x=806+i*11+(i%2)*7,y=620+i*13;
    oval('#9cbbc664',x,y+2,4.3,9);oval('#0717289e',x,y,4.3,8);
  }
  for(const [x,y] of [[877,580],[930,685]]){
    rect('#1d232d',x-3,y-39,6,39);rect('#141f29',x-7,y-59,14,22);
    rect('#ffc575',x-5,y-55,10,13);rect('#d1dcea',x-9,y-61,18,4);
    glow('#ff982980',x,y-47,63);oval('#ffbf581e',x,y,46,18);
  }
  for(const x of [28,145,977,1083])pine(x,755,185+rnd()*115,'#0d1e2c','#456077');
  for(let i=0;i<820;i++)oval('#d9efff60',rnd()*1100,rnd()*760,rnd()*1.3);
}
