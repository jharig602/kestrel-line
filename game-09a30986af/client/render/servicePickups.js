// Lost workshop and first-response supplies. Geometry is in local art
// coordinates. +Z becomes the visible upper face on the floor.
import {equipmentTools} from './equipment.js';
import {centrePickup,turn} from './reservePickups.js';

const ink=0x172129,iron=0x475259,steel=0x97a8ae,silver=0xd4ded8,paper=0xf2ebca;
const red=0xb52d23,orange=0xed802b,teal=0x228484,aqua=0x84c8bd,black=0x24272c;
const brass=0xd79a3c,honey=0xffcc64,bronze=0x8a4e23,olive=0x657646,navy=0x285377;
const pair=[-1,1],tau=Math.PI*2;

const ring=(x,y,r,z,n,aspect=1)=>Array.from({length:n},(_,i)=>{
  const a=tau*i/n;
  return [x+r*Math.cos(a),y+r*aspect*Math.sin(a),z];
});
function disc(k,x,y,z,r,d,c,n=12){
  k.panel(ring(x,y,r,0,n),z,d,c,Math.min(.8,d*.24),'satin');
}
// Wound outside wall, front chamfer and return through a real open bore.
function eye(k,x,y,r,bore,z,d,c,aspect=1,inside=ink){
  const edge=Math.min(1,(r-bore)*.24);
  let last;
  for(const [radius,height,colour] of [[r,z-d/2],[r,z+d/2-edge,c],[r-edge,z+d/2,c],
    [bore,z+d/2,c],[bore,z-d/2,inside],[r,z-d/2,c]]){
    const row=ring(x,y,radius,height,14,aspect);
    if(last)k.join(last,row,colour,'satin');
    last=row;
  }
}

function ratchet(k){
  const {box,panel}=k;
  panel([[-7,-22],[7,-22],[11,27],[10,32],[-10,32],[-11,27]],0,10,steel,1,'satin');
  box(0,-27,0,21,53,14,ink,7,'rubber');
  box(0,-26,7,16,41,2,red,5);
  for(let i=0;i<5;i++)box(0,-41+7*i,8.2,12,2,1,black);
  box(0,-5,0,22,5,15,steel,2);
  disc(k,0,32,0,17,14,silver,16);
  disc(k,0,32,7,13,4,iron);
  disc(k,0,35,10,7,4,black);
  box(0,35,13,9,9,5,steel,1);
  k.tape(0,24,9,29,10,5,3,red);
  disc(k,0,24,12,3,2,honey);
}

function shackle(k){
  // One swept steel bow. Cylindrical bosses meet a removable red pin.
  const path=[[-25,-22],...Array.from({length:13},(_,j)=>[-25*Math.cos(j*Math.PI/12),9+25*Math.sin(j*Math.PI/12)]),[25,-22]];
  let prev;
  for(let j=0;j<path.length;j++){
    const [x,y]=path[j],[a,b]=path[Math.max(0,j-1)],[u,v]=path[Math.min(j+1,path.length-1)];
    const l=Math.hypot(u-a,v-b);
    const row=Array.from({length:10},(_,i)=>{
      const h=tau*i/10,r=7.6*Math.cos(h);
      return [x-r*(v-b)/l,y+r*(u-a)/l,7.6*Math.sin(h)];
    });
    if(prev)k.join(prev,row,j%4?steel:silver,'satin');
    prev=row;
  }
  for(const s of pair){
    k.box(s*25,-23,0,19,19,19,iron,5);
    disc(k,s*25,-23,10,6,1.7,steel);
  }
  k.box(0,-23,0,84,11,11,red,3);
  k.box(-41,-23,0,9,24,14,orange,3);
  k.box(-41,-23,7,4,12,1,ink,1);
  for(const x of [35,39])k.box(x,-23,0,2,13,13,bronze);
}

function padlock(k){
  eye(k,0,16,26,16,0,11,steel,1.26,iron);
  k.box(0,-18,0,69,56,27,bronze,8);
  k.box(0,-16,3,66,50,25,brass,6,'satin');
  k.box(0,4,16,53,4,1,honey);
  k.box(0,-35,16,55,3,1,bronze);
  disc(k,0,-13,16,9,2,ink);
  k.panel([[-8,-28],[8,-28],[3,-14],[-3,-14]],17,2,ink);
  for(const s of pair)disc(k,24*s,-16,16,3,2,honey);
}

function plate(k){
  const shape=[[-36,-49],[36,-49],[43,-40],[43,23],[25,49],[-25,49],[-43,23],[-43,-40]];
  k.panel(shape,0,14,ink,3,'rubber');
  k.panel(shape.map(([x,y])=>[x*.93,y*.93]),7,7,iron,2,'cloth');
  for(const s of pair){
    k.tape(20*s,39,35*s,17,11.2,3,1,steel);
    k.box(35*s,-12,11,3,50,1,black);
  }
  k.box(0,2,11,48,38,2,paper,2);
  k.box(0,13,12.4,40,7,1,red);
  for(let j=0;j<4;j++)k.box(-3,5-j*5,12.4,j===2?22:32,2,1,ink);
  k.box(0,-32,11,31,7,1,orange);
}

function grease(k){
  disc(k,0,0,0,43,28,navy,20);
  disc(k,0,0,13,45,5,silver,20);
  disc(k,0,0,16,41,4,orange,20);
  disc(k,0,0,18,35,2,navy,20);
  for(const y of [-18,18])k.box(0,y,19.5,48,4,1,honey);
  k.tape(-28,-8,28,4,19.6,12,1,paper);
  for(let j=-2;j<=2;j++)k.tape(j*9-2,-6+j*2,j*9+2,3+j*2,20.5,4,1,red);
  k.box(0,-11,20,20,2,1,steel);
  disc(k,-8,26,21,4,4,brass);
}

function clamp(k){
  const {box,tape}=k;
  box(-24,0,0,19,72,16,red,8);
  for(const s of pair){
    tape(-28,s*29,-10,s*41,0,18,16,red);
    box(4,s*41,0,39,17,16,red,4);
    tape(-26,s*30,-4,s*41,8,6,2,orange);
  }
  box(-24,0,8,6,52,2,0x832723);
  box(16,33,0,21,5,19,steel,2);
  turn(k,[[-59,6,iron],[-55,6,silver],[-52,4,steel],[2,4,silver],[6,10,iron],[11,10,steel]],10,16);
  for(let j=0;j<7;j++)box(16,-27+j*4,0,10,2,10,iron,1);
  box(13,-56,0,48,5,6,iron,2);
  for(const x of [-10,36])box(x,-56,0,6,9,9,silver,2);
}

function shears(k){
  const {tape,panel}=k;
  for(const s of pair){
    tape(13*s,-27,0,4,s*1.5,9,4,steel);
    const blade=[[0,1],[6,6],[17,39],[9,34]].map(([x,y])=>[s*x,y]);
    panel(s>0?blade:blade.reverse(),s*2,3,s<0?steel:silver,1,'satin');
    tape(13*s,-28,4*s,-15,3,10,5,orange);
    eye(k,s*15,-30,s>0?14:16,s>0?8:10,2,9,s>0?orange:red,s>0?1:1.15);
  }
  tape(11,34,24,43,2,7,4,silver);
  disc(k,23,42,2,4,5,iron);
  disc(k,0,5,6,6,3,ink);
  disc(k,0,5,8,3,2,steel);
}

function guidance(k){
  // Sealed avionics canister, protective bands and recessed data window.
  turn(k,[[-47,19,iron],[-45,24,steel],[-39,24,ink],[-38,22,brass],
    [-34,22,orange],[-32,21,ink],[13,21,olive],[16,22,steel],
    [21,22,iron],[22,18,silver],[32,17,navy],[45,10,ink],[49,9,aqua]],14);
  k.box(0,-10,20,21,29,5,iron,3);
  k.box(0,-8,23,15,18,2,ink,2);
  for(const x of [-5,0,5])k.box(x,-8,24,2.5,9,1,aqua);
  for(const s of pair){
    k.box(21*s,-8,0,5,39,7,steel,2);
    k.box(19*s,-25,8,8,9,7,orange,2);
  }
}

function rounds(k,long){
  const tint=long?olive:navy;
  k.box(0,0,0,96,long?83:64,28,ink,5);
  k.box(0,0,8,92,long?80:62,19,tint,3);
  k.box(-19,0,18,50,long?78:60,2,long?paper:orange);
  k.box(-19,19,19,49,8,1,long?red:ink);
  k.box(-19,-19,19,49,7,1,black);
  k.box(23,0,18,31,long?67:46,2,ink,2);
  const text=long?'338':'10';
  for(let j=0;j<text.length;j++){
    const x=-20+(j-(text.length-1)/2)*14;
    for(const y of [-10,0,10])if(text[j]!=='1'&&(text[j]!=='0'||y))k.box(x,y,19.4,10,3,1,ink);
    for(const s of pair)if(s>0||'08'.includes(text[j]))k.box(x+5*s,0,19.4,3,21,1,ink);
  }
  for(const x of [16,30]){
    const a=k.faces.length;
    turn(k,long?[[-28,6,brass],[-24,6,honey],[-23,5,bronze],[7,5,brass],[11,3,bronze],[15,3,brass],[25,1.6,0xb86c43],[29,.4,red]]:
      [[-17,6,brass],[-14,6,honey],[-12,5.5,bronze],[6,5.5,brass],[12,5,0xba7955],[16,3,bronze]],8,x);
    for(const p of new Set(k.faces.slice(a).flatMap(f=>f.pts)))p[2]+=22;
  }
}

function thermometer(k){
  turn(k,[[-51,2,silver],[-42,3,steel],[-22,4,paper],[-12,10,aqua],
    [-4,12,paper],[34,12,paper],[42,10,teal],[47,7,teal]],12);
  k.box(0,18,10,17,25,5,iron,3);
  k.box(0,18,13,13,19,1,aqua);
  for(const y of [14,20,24])k.box(1,y,14,7,2,1,ink);
  disc(k,0,-2,12,5,3,teal);
}

function defib(k){
  const {box,tape}=k;
  box(0,-3,0,98,73,34,ink,9,'rubber');
  box(0,-3,7,94,69,27,orange,8);
  for(const s of pair){
    box(s*22,36,0,8,19,12,iron,2);
    box(s*37,-5,21,15,54,6,black,4);
    box(s*37,-2,25,12,36,8,paper,4);
    box(s*37,-4,29,8,17,5,s>0?red:teal,2);
    tape(s*33,-24,s*22,-32,23,4,4,ink);
    tape(s*22,-32,s*12,-28,23,4,4,ink);
  }
  box(0,44,0,51,8,13,black,4);
  box(0,5,21,46,34,5,ink,4);
  box(0,6,23.6,39,25,1,0x144847);
  const wave=[[-17,5],[-8,5],[-5,13],[0,-1],[5,9],[7,5],[17,5]];
  for(let j=1;j<wave.length;j++)tape(...wave[j-1],...wave[j],24.4,2,1,0x9ae1ab);
  for(const s of pair)disc(k,s*12,-19,22,7,4,s>0?red:teal);
  box(0,-19,22,5,15,4,paper);
  box(0,-19,22,14,5,4,paper);
}

const set={
 'l-ratchet':[.42,ratchet,.67],'l-shackle':[.34,shackle,-.31],
 'l-padlock':[.29,padlock,.25],'l-plate':[.41,plate,-.32],
 'l-grease':[.32,grease,-.2],'l-clamp':[.39,clamp,.42],
 'l-scissors':[.33,shears,.54],'l-warhead':[.43,guidance,-.61],
 '10mm-ball':[.32,k=>rounds(k,false),-.22],'338-match':[.38,k=>rounds(k,true),.23],
 'l-thermometer':[.31,thermometer,-.56],'med-defib':[.48,defib,.16]
};
export const serviceSpans=Object.fromEntries(Object.entries(set).map(([id,[span]])=>[id,span]));
export function servicePickup(id){
  if(!Object.hasOwn(set,id))return null;
  const [,model,angle]=set[id],k=equipmentTools();
  model(k);
  return centrePickup(k,angle);
}
