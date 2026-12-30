import {jobArt} from './jobArt.js';
// Use the same finish on a loose pickup and in the pack. The hue belongs
// to the item, never to the length of its identifier.
import { drawTile } from '../ui/lootArt.js';
import { evidenceArt } from './evidenceArt.js';
import { markings } from './markings.js';
import { supply } from './supplies.js';

const finishes={
  'rig-quay':'hue-rotate(-50deg) saturate(1.3)',
  'helm-patrol':'sepia(.56) hue-rotate(-18deg) saturate(1.2)',
  'bag-courier':'sepia(.65) hue-rotate(-32deg) saturate(1.6)',
  'med-cadet':'hue-rotate(116deg) saturate(1.6)',
  'l-plum':'hue-rotate(257deg)','l-mint':'hue-rotate(85deg)',
  'l-stew':'hue-rotate(28deg)','l-rye':'saturate(.53)',
  'l-pliers2':'hue-rotate(195deg)','l-axle':'sepia(.68)',
  'l-distress':'hue-rotate(-42deg) saturate(2)','l-dial':'hue-rotate(156deg)',
  'l-signal':'hue-rotate(206deg)','l-orders':'hue-rotate(178deg)',
  'l-culture':'hue-rotate(248deg)','l-salts':'hue-rotate(143deg)',
  'l-china':'sepia(.68) brightness(1.4)','l-juice':'hue-rotate(-40deg)',
  'l-pinetea':'hue-rotate(83deg)','l-chowder':'hue-rotate(175deg)',
  'l-feast':'hue-rotate(314deg)','l-broth':'hue-rotate(77deg)',
  'l-oats':'saturate(.6)'
};

export function stockArt(g,d,tile,w,h){
  if(d.evidence && jobArt(g,d,w,h))return true;
  if(d.serial && evidenceArt(g,d,w,h))return true;
  if(supply(g,d,w,h))return true;
  if(tradeArt(g,d.id,w,h)){markings(g,d,w,h);return true;}
  if(!tile)return false;
  g.save();
  if(finishes[d.id])g.filter=finishes[d.id];
  drawTile(g,tile,w,h);
  g.filter='none';g.shadowColor='transparent';
  markings(g,d,w,h);
  if(d.type==='key'){
    const code={'key-registry':'R','key-pump':'P','key-suite':'9','key-bond':'B','key-relay':'L'};
    g.font='bold '+Math.round(w*.27)+'px monospace';g.textAlign='center';g.textBaseline='middle';
    g.fillStyle='#fff';g.shadowColor='#000';g.shadowBlur=2;g.fillText(code[d.id],w*.315,h*.325);
  }
  if(['bag-courier','rig-quay','helm-patrol','med-cadet'].includes(d.id)){
    g.scale(w/100,h/100);
    const band=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x,y,a,b);};
    const dark='#1b2529',cream='#fff1ba',amber='#f39837';
    // Keep the weave visible through dyed strips. Seams stop at the silhouette.
    g.globalCompositeOperation='source-atop';
    if(d.id==='rig-quay'){
      band(12,39,78,11,dark);band(14,40,74,8,'#f3a13ce8');
      for(let x=18;x<86;x+=12)band(x,42,8,3,cream);
    }else if(d.id==='helm-patrol'){
      g.translate(38,30);g.rotate(.14);
      band(-11,-23,20,42,'#4e3324aa');
      for(const x of [-9,2])band(x,-24,6,42,'#ffcb62dc');
    }else if(d.id==='bag-courier'){
      g.translate(44,62);g.rotate(-.1);
      band(-15,-11,30,23,dark);band(-13,-9,26,19,amber);
      for(let i=0;i<=10;i++){
        band(i,-7+i*.7,2,3,dark);band(-i,-7+i*.7,2,3,dark);
      }
      band(-6,5,12,2,cream);
    }else{
      for(const x of [21,29])band(x,23,5,52,'#eeba54e6');
    }
  }
  g.restore();
  return true;
}

// These objects need a different silhouette from the base atlas tile.
function tradeArt(g,id,w,h){
  if(!['l-archive','l-pendant','l-trailmix','l-jerky','l-beeswax','med-dawn'].includes(id))return false;
  g.save();g.scale(w/100,h/100);
  const ink='#181e25', gold='#ffd073', bone='#ffefc7';
  const block=(x,y,a,b,c,r=0)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,a,b,r);g.fill();};
  const dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill();};
  const grad=(x,a,...inks)=>{
    const t=g.createLinearGradient(x,0,x+a,0);
    inks.forEach((c,i)=>t.addColorStop(i/(inks.length-1),c));return t;
  };
  const edge=grad(15,64,'#7a4a23',gold,bone,'#bc6b2b','#ffd689');
  const poly=(c,...pts)=>{g.fillStyle=c;g.beginPath();for(const p of pts)g.lineTo(...p);g.closePath();g.fill();};
  g.translate(49,46);g.rotate(-.19);g.translate(-49,-46);
  if(id==='l-archive'){
    block(9,13,81,60,ink,3);block(11,15,77,56,'#874423',2);
    for(const y of [17,64])for(let x=14;x<85;x+=9)block(x,y,5,5,bone,1);
    for(const x of [14,51]){
      block(x,25,34,36,ink,1);dot(x+10,34,5,'#eb8d45');
      poly('#67b4c0',[x,57],[x+12,39],[x+19,47],[x+25,35],[x+33,49],[x+33,58]);
    }
  }else if(id==='l-pendant'){
    for(const side of [-1,1])for(let j=0;j<10;j++){
      const x=49+side*(30-j*3),y=12+j*2.2;
      dot(x,y,3.3,'#5e3921');dot(x,y-1,2.5,bone);
    }
    dot(49,29,8,edge);dot(49,29,4,ink);
    for(const [r,c] of [[27,ink],[25,edge],[21,'#5e191f'],[18,'#b50837']])dot(49,55,r,c);
    poly('#ff5d51',[31,54],[44,38],[59,42],[43,52],[39,66]);
    poly('#74052b',[43,52],[58,43],[64,61],[54,71]);
    dot(39,46,3,bone);
    for(const x of [26,72])dot(x,55,4,gold);
  }else if(id==='l-beeswax'){
    block(23,30,54,52,edge,6);block(25,28,50,10,bone,5);
    for(let i=0;i<5;i++)block(27+i*9,30,7,8+i*19%22,'#ffe6a0',4);
    block(48,19,4,15,ink,2);
    poly('#ff902d',[50,3],[60,19],[56,26],[45,26],[42,20]);
    dot(50,20,5,'#fffaac');
  }else if(id==='med-dawn'){
    g.translate(50,50);g.rotate(.75);g.translate(-50,-50);
    block(30,24,40,70,ink,13);block(32,21,36,70,grad(32,36,'#a8d6ec',bone,'#6b888f','#ccf4f6'),11);
    block(37,34,26,52,grad(37,26,'#c65a18','#ffcc48','#e05617','#a62b16'),7);
    block(39,5,22,25,'#b1dfe0',6);block(40,13,20,5,'#d84c21');
    block(32,46,36,24,ink,2);block(46,49,8,18,bone);block(41,54,18,8,bone);
    block(36,31,4,48,'#fffdeb7a',2);
  }else{
    const mix=id==='l-trailmix';
    block(16,10,66,73,ink,6);
    block(18,9,62,70,mix?grad(18,62,'#7a5c30','#dec07e','#93602b'):grad(18,62,'#6a241d','#d45430','#65231e'),4);
    for(const y of [10,16,71])block(19,y,60,3,gold);
    block(24,24,50,40,'#382521',6);
    if(mix){
      for(let j=0;j<18;j++)dot(30+(j*19%38),31+Math.floor(j/6)*11+(j%3),5,[bone,'#b43521',gold,'#98ad51'][j%4]);
    }else{
      for(const x of [27,40,53]){
        poly('#bb4724',[x,59],[x+4,36],[x+16,26],[x+10,58]);
        poly('#ffbf77',[x+4,55],[x+6,38],[x+14,30]);
      }
    }
  }
  g.restore();return true;
}
