import { gearStandIn } from '../../shared/items/outfit.js';
// Canvas gear studies at 100 units across. Painted only on an icon cache miss.
const fabric = {
  'rig-canvas':'#b19565','rig-scout':'#798755','rig-linesman':'#617789',
  'rig-quartermaster':'#5e626d','rig-revetment':'#485456',
  'bag-sling':'#997a56','bag-day':'#72815b','bag-line':'#5b7282','bag-freight':'#947249',
  'helm-liner':'#ac9368','helm-signals':'#708559','helm-breaker':'#49576a'
};
export function gearArt(g,w,h,{id,type}) {
  id=gearStandIn[id] || id;
  const cloth=fabric[id], ink='#131c23', trim='#bdb9a1', band='#343734';
  const bag=type==='backpack', helmet=type==='helmet', tall=h>w;
  const scale=Math.min(w/100,h/(tall?119:100));
  g.translate(w/2,h/2);g.scale(scale,scale);g.translate(-50,-50);
  g.shadowColor='transparent';
  function patch(x,y,a,b,c,r=2) {
    g.fillStyle=c;g.beginPath();g.roundRect(x,y,a,b,r);g.fill();
  }
  function path(c,pts) {
    g.beginPath();for(const [x,y] of pts) g.lineTo(x,y);
    g.closePath();g.fillStyle=c;g.fill();
  }
  function seam(x,y,a) {
    for(let i=0;i<a-1;i+=3)patch(x+i,y,1.7,.8,'#fff4c178',0);
  }
  function pouch(x,y,a,b) {
    patch(x-1,y+2,a+2,b,ink,4);patch(x,y,a,b,cloth,4);
    const s=g.createLinearGradient(x,y,x+a,y);
    for(const [v,c] of [[0,'#14191cbf'],[.26,'#fff6d71c'],[.74,'#2b201c14'],[1,'#090f178f']])s.addColorStop(v,c);
    patch(x,y,a,b,s,4);patch(x,y+5,a,6,'#10171d99');
    patch(x,y,a,8,cloth);seam(x+1,y+6,a-2);
    patch(x+a*.5-2,y+5,4,b-6,band);patch(x+a*.5-3,y+11,6,4,trim,1);
    patch(x+a*.5-2,y+12,4,2,ink,0);
  }
  if(helmet) {
    const heavy=id==='helm-breaker', radio=id==='helm-signals';
    path(ink,[[13,54],[87,54],[71,89],[29,89]]);
    path('#414641',[[22,59],[78,59],[67,78],[35,78]]);
    const dome=g.createRadialGradient(35,25,3,48,44,40);
    dome.addColorStop(0,'#ded8b8');dome.addColorStop(.42,cloth);dome.addColorStop(1,ink);
    patch(10,11,80,60,dome,[36,36,12,12]);
    patch(9,49,82,9,band);patch(11,49,78,2,trim);
    for(const x of [13,78]) {patch(x,50,9,21,ink);patch(x+2,53,5,14,cloth);}
    patch(36,31,28,17,band,4);patch(40,33,20,11,ink);
    if(heavy) {
      patch(17,47,66,28,ink,6);patch(21,51,58,17,'#496579');
      path('#80a2ab',[[24,52],[47,52],[35,66],[24,66]]);
      patch(29,76,42,13,cloth,4);for(let x=36;x<67;x+=5)patch(x,79,2,6,ink,1);
    } else if(radio) {
      for(const x of [5,80]) {patch(x,46,15,31,ink,7);patch(x+3,52,9,18,cloth,3);}
      patch(16,74,6,12,ink);patch(16,83,25,4,ink);patch(35,81,12,7,trim);
      patch(8,15,3,36,band);patch(7,13,5,6,'#eeae57');
    } else {patch(34,37,32,5,cloth);patch(37,39,13,3,'#efa740');}
    return;
  }
  if(bag) {
    const sling=id==='bag-sling', bottom=tall?103:sling?78:90, top=sling?27:13;
    patch(36,top-8,28,15,ink,6);patch(41,top-5,18,9,trim);
    patch(15,top,70,bottom-top,ink,11);
    patch(18,top+2,64,bottom-top-6,cloth,9);
    if(!sling) for(const x of [5,80]) pouch(x,48,15,bottom-51);
    if(tall) {
      patch(8,0,84,19,band,9);patch(11,1,78,15,'#777b63',7);
      for(const x of [22,68])patch(x,0,9,19,ink);
    }
    patch(17,top+7,66,19,'#0005',6);patch(16,top+3,68,17,cloth,6);
    seam(22,top+16,55);
    for(const x of [25,68]) {patch(x,top+2,7,bottom-top-6,band);patch(x-1,top+14,9,6,trim);}
    pouch(31,top+24,38,bottom-top-32);
    if(sling)path('#332e23cf',[[14,33],[20,27],[86,69],[80,76]]);
    else {patch(43,top+5,14,9,band);patch(46,top+7,8,5,'#dea253');}
  } else {
    const heavy=id==='rig-revetment', low=tall?101:88;
    if(heavy) for(const x of [1,72]) pouch(x,18,27,30);
    path(cloth,[[20,8],[36,8],[39,23],[61,23],[64,8],[80,8],[78,30],[87,48],[85,low],[15,low],[13,48],[22,30]]);
    for(const x of [23,65]) {
      patch(x,9,12,27,band);patch(x-1,19,14,7,trim);patch(x+2,20,8,4,ink);
    }
    patch(28,30,44,25,'#14191b66',6);
    for(let y=35;y<54;y+=6) for(let x=30;x<70;x+=8)patch(x,y,7,3,cloth,0);
    if(id!=='rig-canvas') {
      patch(39,32,22,10,band);patch(42,34,16,2,'#f2c585');patch(42,38,10,1,trim);
    }
    patch(12,58,76,15,band);
    const n=id==='rig-canvas'?2:heavy?4:3;
    for(let i=0;i<n;i++)pouch(17+68*i/n,55,68/n-2,26);
    if(tall) pouch(29,81,42,21);
    if(heavy) {patch(27,2,46,10,band,4);seam(31,9,39);}
  }
}
