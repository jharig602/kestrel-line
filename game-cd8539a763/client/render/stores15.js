// Pass 15. Local +Z is the exposed face of a pickup resting on the floor.
import {turn} from './reservePickups.js';
import {vessel,stroke} from './retailPickups.js';

const ink=0x111c24,rubber=0x333c3f,iron=0x526576,zinc=0x9cabb1,silver=0xcad7d9;
const cream=0xf9efd3,paper=0xdcceac,brass=0xb77327,gold=0xf1b944,honey=0xffdf88;
const green=0x266b59,olive=0x687c4e,teal=0x197a7b,glass=0x57bfd5,ice=0xc7f4fb;
const navy=0x223b59,blue=0x29619c,oxide=0x842833,red=0xd44427,orange=0xf28a2d;
const walnut=0x6b382b,copper=0xba693d,both=[-1,1];

function clamp(k){
  for(const s of both){
    stroke(k,[[s*24,-42],[s*15,-29],[-s*10,19],[-s*8,45]],s,8,9,copper);
    k.tape(s*24,-43,s*13,-24,0,14,12,teal);
    for(let j=0;j<3;j++)k.dash(s*(17-3*j),-43+5*j,s*(28-3*j),-37+5*j,6,2,glass);
    k.box(s*6,34,1,10,27,11,silver,2);
    for(let j=0;j<4;j++)k.mark(s*4,26+5*j,6.6,6,2,iron);
  }
  k.box(0,-27,-1,31,5,6,brass);
  k.disk(0,0,4,10,7,walnut);
  k.disk(0,0,8,6,3,gold,8);
}
function brace(k){
  for(const s of both){
    k.box(s*14,-16,0,13,72,14,iron,2);
    k.box(s*14,23,0,9,53,10,silver,2);
    k.mark(s*14,-16,7,5,58,navy);
    for(let j=0;j<4;j++)k.mark(s*14,1-j*9,7.2,4,4,zinc);
    k.box(s*14,12,6,16,11,8,blue,2);
    k.disk(s*14,12,10,4,3,cream,8);
  }
  for(const y of [-40,39]){
    k.box(0,y,0,58,20,17,navy,4,'cloth');
    k.box(0,y,8,54,11,5,brass,1,'cloth');
    k.box(8,y,11,16,14,3,silver,1);
    k.mark(8,y,13,9,7,walnut);
  }
}
function geode(k){
  vessel(k,[[-12,35,ink,25],[-4,45,rubber,35],[10,41,iron,32],[13,38,paper,28],[12,33,0x663386,26]],9);
  for(const [x,y,r,h] of [[-20,-6,12,27],[-12,12,11,36],[3,-12,12,25],[18,8,13,29],[0,3,10,43],[25,-8,7,21]]){
    const row=(radius,z)=>Array.from({length:6},(_,j)=>{
      const a=j*Math.PI/3;
      return [x+radius*Math.cos(a),y+radius*Math.sin(a),z];
    });
    const root=row(r,10),rim=row(r,h-6),tip=row(2,h);
    k.face([...root].reverse(),0x462067);
    k.join(root,rim,0x893dc4);
    for(let j=0;j<6;j++){
      const next=(j+1)%6;
      k.face([rim[j],rim[next],tip[next],tip[j]],j?0xd398f9:0xf6dafa);
    }
    k.face(tip,0xd398f9);
  }
}
function splint(k){
  k.box(0,0,0,40,89,11,navy,7,'cloth');
  for(const s of both){
    k.box(s*15,0,5,9,103,12,paper,3);
    k.mark(s*15,0,11,3,89,cream);
  }
  for(const y of [-31,31]){
    k.box(0,y,2,50,17,21,blue,3,'cloth');
    k.mark(0,y,13,47,8,glass);
  }
  for(const s of both)k.tape(s*21,-24,-s*21,24,12+s,10,3,cream,'cloth');
  k.box(0,0,16,20,20,4,oxide,3);
  k.mark(0,0,18,13,5,cream);k.mark(0,0,18.3,5,13,cream);
}
function band(k){
  k.loop(0,0,35,10,0,15,silver,24);
  k.loop(0,0,36,10,6,4,zinc,24);
  k.loop(0,0,35,4,8,3,ice,24);
  for(let j=-2;j<=2;j++){
    const a=j*.36;
    k.disk(29*Math.sin(a),29*Math.cos(a),10,4,3,iron,6);
    k.disk(29*Math.sin(a),29*Math.cos(a),12,3,3,ice,6);
  }
}
function printer(k){
  k.box(0,-12,0,82,66,29,oxide,6);
  k.box(0,-14,11,83,56,15,red,5);
  k.box(0,1,18,76,22,7,rubber,3);
  k.box(0,5,22,68,8,3,ink);
  k.box(0,29,24,54,49,2,cream);
  for(const y of [14,19,24,40])k.mark(-4,y,25,34,2,iron);
  for(let j=0;j<12;j++)k.mark(-21+3*j,33,25,1+j%2,8,ink);
  k.box(-14,-24,19,35,15,4,ink,2);
  k.mark(-14,-24,21,27,9,teal);
  for(const x of [14,27])k.disk(x,-24,20,5,4,x===14?gold:cream,8);
  for(const s of both)k.box(s*39,-25,1,7,31,31,rubber,2);
}
function letterKey(k){
  k.box(0,-6,0,12,80,10,zinc,2);
  k.mark(-2,-12,5,4,65,silver);
  for(const [y,w] of [[-40,17],[-30,11],[-21,15]])k.box(w*.5,y,0,w,7,10,silver);
  k.loop(0,29,22,9,0,12,iron,16);
  k.loop(0,29,20,5,6,3,silver,16);
  k.box(21,10,10,39,29,5,brass,3);
  k.mark(21,10,13,33,23,cream);
  stroke(k,[[5,20],[21,6],[37,20]],13.4,2,1,navy);
  k.disk(21,8,14,4,2,oxide,8);
}
function miniature(k){
  vessel(k,[[-7,37,walnut,48],[4,38,brass,49],[9,34,gold,44],[9,31,honey,40],[6,28,walnut,37],[6,26,oxide,35]],18);
  // Small portrait in profile, with high collar and an ivory cravat.
  vessel(k,[[6,11,walnut,15],[8,10,paper,14]],10,1,9);
  k.panel([[6,3],[16,4],[6,13]],8,2,paper);
  vessel(k,[[7,10,ink,13],[10,9,rubber,12]],10,-6,15);
  k.disk(-13,4,9,6,3,rubber,8);
  k.box(0,-6,8,13,13,3,paper);
  vessel(k,[[6,18,ink,11],[9,17,navy,10]],12,-2,-18);
  k.tape(-6,-7,6,-16,10,7,3,cream);
  k.disk(-9,-18,11,3,3,gold,8);
}
function earrings(k){
  for(const s of both){
    const x=s*21,y=s*5;
    k.loop(x,y+27,12,4,0,8,gold,12);
    k.box(x,y+11,0,7,14,8,brass);
    k.disk(x,y+12,4,6,6,cream,8);
    vessel(k,[[-5,15,brass,21],[4,17,gold,22],[6,14,honey,19],[7,13,teal,17],[13,10,glass,13],[16,6,ice,8]],12,x,y-14);
    k.disk(x-4,y-8,15,3,3,cream,6);
  }
}
function topaz(k){
  // Step cut with alternating facets along the crown.
  const ring=(x,y,d,z)=>[[-x+d,-y],[x-d,-y],[x,-y+d],[x,y-d],[x-d,y],[-x+d,y],[-x,y-d],[-x,-y+d]].map(p=>[...p,z]);
  const base=ring(18,24,6,-16),rim=ring(33,43,10,0),edge=ring(33,43,10,4),table=ring(20,29,8,19);
  k.face([...base].reverse(),copper);
  const lower=ring(30,39,9,-5),girdle=ring(34,44,10,2);
  k.join(base,lower,brass);k.join(lower,rim,copper);
  k.join(rim,girdle,honey);k.join(girdle,edge,gold);
  const middle=ring(28,38,9,11);
  for(const [a,b] of [[edge,middle],[middle,table]])for(let i=0;i<8;i++){
    const j=(i+1)%8;
    k.face([a[i],a[j],b[i]],i%2?cream:orange);
    k.face([b[i],a[j],b[j]],i%2?honey:gold);
  }
  k.face(table,0xf8b124);
}
function hairpin(k){
  for(const s of both){
    k.tape(s*9,-49,s*13,24,0,7,9,gold);
    k.dash(s*9,-47,s*13,24,4.5,2,honey);
    k.loop(s*13,22,12,5,0,9,brass,10);
  }
  k.tape(-16,19,16,19,2,7,7,gold);
  for(const x of [-15,15,0]){
    const y=x?20:33,r=x?9:15;
    vessel(k,[[-4,r,brass],[3,r,gold],[8,r*.9,paper],[13,r*.6,cream]],10,x,y);
    k.disk(x-2,y+2,13,3,2,0xffffff,6);
  }
}
function lens(k){
  vessel(k,[[-10,36,rubber],[-6,40,iron],[5,40,zinc],[8,37,silver],[8,33,ink],[12,31,navy],[14,27,teal],[17,20,glass],[19,11,0x427d9c]],20);
  for(const s of both)k.box(s*39,-1,0,13,26,16,iron,3);
  k.dash(-21,1,-10,15,16,5,ice);
  k.dash(-14,1,-8,9,18.4,2,ice);
  for(let i=0;i<8;i++){
    const a=i*.22;
    k.dash(34*Math.sin(a),-34*Math.cos(a),37*Math.sin(a),-37*Math.cos(a),8.3,2,ink);
  }
}
function passport(k){
  k.box(0,0,0,92,67,9,green,3,'cloth');
  for(const s of both){
    k.box(22*s,0,5,41,61,6,paper,2);
    k.box(22*s,0,8,40,59,2,cream,1);
    k.mark(22*s,22,9,34,3,olive);
    for(let i=0;i<4;i++)k.mark(s*22,14-i*8,9,28,1,0xb5b9ad);
  }
  k.box(26,-12,11,33,39,3,0xfffbea);
  k.mark(26,-11,13,27,30,iron);
  k.disk(26,-7,13,7,2,paper,10);
  vessel(k,[[13,11,navy,6],[14,11,rubber,6]],10,26,-20);
  k.mark(-21,-22,9,26,3,zinc);
}
function tabs(k){
  k.box(0,0,0,58,91,5,zinc,5);
  k.box(0,0,2,56,89,4,silver,4);
  k.mark(0,34,4,52,16,oxide);
  k.mark(-14,34,4.3,11,4,cream);k.mark(-14,34,4.4,4,11,cream);
  for(const y of [32,36])k.mark(8,y,4.3,21,2,paper);
  for(const x of [-13,13])for(const y of [-31,-9,13]){
    vessel(k,[[4,11,iron],[6,10,zinc],[10,9,paper],[12,7,cream]],10,x,y);
    k.mark(x,y,12,13,2,copper);
  }
}
function kiln(k){
  turn(k,[[-43,16,ink],[-41,22,rubber],[-37,22,iron],[-34,21,ink],
    [-26,21,orange],[-23,21,ink],[7,21,rubber],[13,21,orange],[18,20,iron],
    [24,12,ink],[32,12,iron],[34,10,zinc]],16);
  k.box(5,34,0,38,9,17,zinc,2);
  k.tape(20,35,28,13,0,7,15,silver);
  k.tape(28,14,28,-22,0,7,15,iron);
  k.loop(-18,35,14,4,8,4,gold,12);
  k.disk(-6,34,10,4,4,rubber,8);
  k.panel([[-12,-16],[12,-16],[0,4]],21,2,orange);
  for(const x of [-12,-4,4,12])k.tape(x-2,8,x+2,13,Math.sqrt(21*21-x*x),2.3,2,rubber);
  k.mark(0,-7,22,3,7,ink);k.mark(0,-13,22,3,2,ink);
}
function hoist(k){
  for(const s of both)for(let j=0;j<5;j++){
    const x=24*s,y=7-j*12;
    if(j%2)k.box(x,y,0,6,17,10,zinc,2);
    else k.loop(x,y,9,4,0,6,iron,8);
  }
  stroke(k,[[0,24],[0,36],[-10,42],[-8,52],[5,55],[10,46]],0,8,10,zinc);
  vessel(k,[[-13,26,rubber],[-9,30,iron],[5,30,brass],[11,25,orange],[12,19,gold],[13,14,rubber],[17,10,zinc]],14,0,8);
  k.disk(0,8,18,6,4,iron,6);
  k.box(0,-22,0,13,19,13,orange,2);
  stroke(k,[[0,-29],[-9,-37],[-5,-47],[6,-48],[10,-39]],0,7,9,silver);
}
function syringes(k){
  k.box(0,0,0,76,98,15,teal,5);
  k.box(0,0,7,70,91,6,navy,3);
  for(const x of [-21,0,21]){
    k.box(x,0,10,18,86,4,ink,2);
    k.box(x,29,15,5,18,6,zinc);
    k.box(x,38,15,14,5,7,orange);
    k.box(x,20,16,18,4,8,silver);
    k.box(x,0,16,12,37,10,glass,2);
    k.mark(x-3,0,21,3,34,ice);
    for(let i=0;i<5;i++)k.mark(x+3,-11+i*6,21,5,2,navy);
    k.box(x,-21,16,10,8,9,silver);
    k.box(x,-32,16,5,16,5,cream);
  }
  k.box(0,-26,21,70,7,4,brass);
}
function drapes(k){
  for(let j=0;j<3;j++){
    const x=j%2?3:-3;
    k.box(x,0,10*j,81,63,13,[iron,0x759bbb,0x4b86a7][j],5,'cloth');
    k.box(x+31,0,10*j+2,7,60,10,0x9ac9d7,3,'cloth');
  }
  for(const x of [-33,-27,19])k.mark(x,0,26.6,2,54,0x91bccc);
  k.box(-3,0,10,30,65,36,paper,2);
  k.mark(-3,2,28,26,39,cream);
  k.mark(-3,8,28.3,16,6,oxide);k.mark(-3,8,28.5,6,16,oxide);
  for(const y of [-6,-11])k.mark(-3,y,28.3,18,2,iron);
}
function decanter(k){
  turn(k,[[-45,21,ice],[-44,25,silver],[-38,25,ice],[-36,23,teal],[-11,24,glass],
    [3,24,ice],[12,11,glass],[15,9,ice],[22,9,brass],[25,12,gold],[28,12,honey],
    [29,8,iron],[34,8,ice],[38,14,glass],[48,14,ice],[53,8,silver]],12);
  for(const s of both){
    k.tape(s*13,-34,s*13,-11,19,3,3,ice);
    k.tape(s*7,-34,s*7,-11,22,3,3,ice);
  }
  k.box(0,18,9,12,8,3,oxide);
  k.disk(0,15,11,5,3,gold,8);
}
function comb(k){
  k.box(0,14,0,101,21,11,brass,5);
  k.box(0,15,4,95,15,6,orange,3);
  k.mark(0,11,7,90,2,honey);
  for(let i=0;i<15;i++){
    const x=(i-7)*6.6;
    k.box(x,-9,0,i%14===0?7:4,35,7,i%3?gold:orange,1.5);
  }
  for(const s of both){
    k.dash(10*s,15,37*s,19,7.2,3,walnut);
    k.disk(40*s,17,8,3,3,cream,8);
  }
  k.disk(0,16,7,10,3,walnut,10);
  k.disk(0,16,10,6,4,honey,8);
}
function vise(k){
  k.disk(0,0,0,32,14,iron,16);
  k.disk(0,0,7,28,8,rubber,16);
  k.box(0,0,14,42,66,16,orange,4);
  k.box(0,1,22,24,47,6,zinc,2);
  for(const s of both){
    k.box(0,23*s,25,61,18,24,copper,3);
    k.box(0,17*s,35,65,7,9,silver,1);
    for(const x of [-21,21])k.disk(x,25*s,37,4,3,ink,8);
  }
  k.box(0,-37,18,16,19,15,iron,2);
  k.box(0,-43,18,76,6,7,silver,2);
  for(const s of both)k.box(36*s,-43,18,8,12,11,rubber,2);
  k.box(0,35,17,35,16,11,zinc,2);
}
function scissors(k){
  for(const s of both){
    k.loop(17*s,-31,16,6,0,10,brass,14);
    k.loop(17*s,-31,15,4,5,3,gold,14);
    k.tape(12*s,-19,-5*s,13,2*s,7,6,iron);
    stroke(k,[[-4*s,10],[-8*s,34],[-4*s,48]],s*2,7,6,silver);
    k.dash(-4*s,11,-8*s,34,3+s*2,2,ice);
  }
  k.disk(0,4,5,7,5,iron,10);
  k.disk(0,4,8,4,2,silver,8);
  k.mark(0,4,9,6,1.5,ink);
}
function mirror(k){
  turn(k,[[-54,5,zinc],[-51,9,silver],[-46,9,olive],[-42,10,iron],[-36,10,olive],
    [-1,10,olive],[4,10,iron],[9,8,silver],[14,5,zinc],[23,5,silver]],10);
  for(let j=0;j<5;j++)k.dash(-6,-30+5*j,6,-27+5*j,9,2,green);
  vessel(k,[[-7,19,iron,17],[2,22,zinc,21],[6,22,silver,21],[6,19,iron,18],[5,18,glass,17]],16,0,36);
  k.dash(-12,28,3,49,5.3,5,ice);
  k.dash(-4,25,10,45,5.3,2,ice);
}
function coins(k){
  for(const [x,y,z,c,r] of [[-21,-13,0,iron,silver],[21,-12,0,brass,gold],[0,23,0,copper,honey],[0,6,8.5,brass,gold]]){
    k.loop(x,y,20,14,z,7,c,12);
    k.loop(x,y,20,3,z+4,2,r,12);
    k.loop(x,y,8,2,z+4,2,r,8);
    for(const s of both)k.mark(x+12*s,y,z+4,4,10,r);
  }
}
export const stores15Models={
  'aid-harbor-clamp':[0.459,.44,clamp],
  'aid-telescoping-brace':[.51,-.28,brace],
  'l-geode':[.36,.28,geode],
  'aid-rigging-splint':[.49,.48,splint],
  'supply-platinum-band':[.31,-.32,band],
  'supply-portable-printer':[.49,-.24,printer],
  'pass-freight-dead-letter-office':[0.412,.53,letterKey],
  'supply-painted-miniature':[0.384,-.27,miniature],
  'supply-opal-earrings':[0.392,-.36,earrings],
  'supply-cut-topaz':[0.345,.46,topaz],
  'supply-pearl-hairpin':[0.425,-.57,hairpin],
  'supply-diagnostic-lens':[.38,.19,lens],
  'l-passport':[.4,-.29,passport],
  'aid-numbroot-tabs':[.35,.34,tabs],
  'g-kiln':[.36,-.37,kiln],
  'supply-chain-hoist':[.52,.23,hoist],
  'supply-glass-syringe-set':[.43,-.28,syringes],
  'supply-sterile-drapes':[.45,.19,drapes],
  'supply-crystal-decanter':[0.497,-.49,decanter],
  'supply-amber-comb':[.37,.29,comb],
  'supply-bench-vise':[.53,-.23,vise],
  'supply-suture-scissors':[0.461,.47,scissors],
  'supply-dental-mirror':[0.445,-.65,mirror],
  'supply-old-fare-coins':[0.362,.33,coins]
};
