// Equipment details, local +Z uppermost. Open loops use inner and outer
// contours so the terrain shows through the handles and compass ring.
import {equipmentTools} from './equipment.js';
import {turn,centrePickup} from './reservePickups.js';

export const surveySpans={
 'med-surgery':.47,'med-stim':.3,'med-case':.5,'l-mapcase':.4,
 'l-compass':.29,'l-optics':.39,'l-goggles':.37,'l-tapemeasure':.32
};
const ink=0x17242c,rubber=0x30383c,iron=0x485961,tin=0x8899a1,steel=0xc2d4d9;
const cream=0xefe4c8,navy=0x294363,blue=0x285f9e,sky=0x8ae3fa;
const brown=0x713b25,tan=0xb67a49,gold=0xf0b451,red=0xce382a;
const sides=[-1,1];
export function surveyTools(){
  const k=equipmentTools();
  const circle=(x,y,r,n)=>Array.from({length:n},(_,i)=>{
    const t=i*Math.PI*2/n;
    return [x+r*Math.cos(t),y+r*Math.sin(t)];
  });
  function loop(x,y,r,w,z,d,c,n=12){
    const arc=(radius,h)=>circle(x,y,radius,n).map(([a,b])=>[a,b,h]);
    const a=arc(r,z-d/2),b=arc(r,z+d/2),u=arc(r-w,z+d/2),v=arc(r-w,z-d/2);
    for(const [p,q] of [[a,b],[b,u],[u,v],[v,a]])k.join(p,q,c,'satin');
  }
  const disk=(x,y,z,r,h,c,n=12)=>k.panel(circle(x,y,r,n),z,h,c,Math.min(.86,h*.28),'satin');
  const mark=(x,y,z,w,h,c)=>k.box(x,y,z,w,h,.24,c);
  const dash=(x,y,u,v,z,w,c)=>k.tape(x,y,u,v,z,w,.39,c);
  return {...k,loop,disk,mark,dash};
}

function surgery({box,tape,loop,disk,panel}){
  box(0,0,0,106,67,8,navy,6,'cloth');
  for(const s of sides){
    box(s*47,0,4,10,62,3,iron,2,'cloth');
    for(const y of [-24,24])disk(s*47,y,6,2.5,1.7,steel,8);
  }
  for(const x of [-34,-23]){
    box(x,-9,6,5,37,4,tin,1);
    panel([[x-2,9],[x+3,8],[x+4,20],[x-1,27]],7,2,steel,.5);
    for(let j=0;j<5;j++)box(x,-12-3*j,8,4,1,1,iron);
  }
  for(const [x,d] of [[-4,-1],[24,1]]){
    for(const s of sides){
      loop(x+6*s,d*22,5.5,2,7,3,steel,9);
      tape(x+6*s,d*17,x-3*s,-24*d,7+s,2.6,2,steel);
    }
    disk(x,0,9,2.1,1.5,tin,8);
  }
  box(0,3,9,102,9,2,rubber,1,'rubber');
}

function stim(k){
  turn(k,[[-50,4,ink],[-49,6,blue],[-41,6,0x1184a5],[-37,10,sky],
    [-34,10,blue],[-32,11,0x17afc9],[21,11,0x138dab],[24,12,sky],
    [26,12,iron],[28,11,tin],[43,11,cream],[46,9,steel]]);
  k.box(0,-5,10.5,12,36,2,navy,2);
  k.box(0,-5,11.7,7,31,1.5,sky,2);
  k.mark(0,5,12.7,6,9,steel);
  for(let i=0;i<6;i++)k.mark(-2,-18+i*4,12.75,3,1,blue);
  for(let j=-2;j<=2;j++)k.mark(j*4,35,Math.sqrt(121-16*j*j)+.2,1.54,10,tin);
}

function aid({box,tape,disk}){
  box(0,0,0,98,71,30,iron,8);
  for(const y of [-9,9])box(0,0,y,100,73,17,cream,8);
  for(const s of sides){
    box(s*31,0,1,10,74,38,rubber,2,'rubber');
    box(s*31,-32,17,16,12,8,tin,2);
    box(s*31,-33,21,8,4,2,iron);
    for(const y of [-24,24])disk(s*31,y,19,2,2,steel,8);
    tape(s*20,-36,s*16,-47,1,5,11,iron);
    box(s*47,0,2,8,29,37,steel,3);
  }
  box(0,-47,1,36,7,12,ink,3,'rubber');
  box(0,0,18,39,13,3,blue);box(0,0,18.1,13,39,3,blue);
  for(const y of [-28,28])box(0,y,18,43,3,2,steel,1);
}

function chart(k){
  turn(k,[[-51,8,brown],[-51,14,tan],[-50,18,cream],[-48,20,brown],
    [-43,20,tan],[-42,19,brown],[40,19,cream],[42,21,tan],[47,21,brown],[47,14,tan],[46,10,cream]]);
  k.box(-13,0,12,14,93,11,brown,3,'cloth');
  k.box(3,0,18,21,79,4,cream,2);
  for(let i=0;i<7;i++)k.mark(4,i*11-33,20.2,16,1,tan);
  for(let i=0;i<5;i++)k.dash(i%2?9:0,13*i-33,i%2?0:9,13*i-20,20.6,1.75,red);
  turn(k,[[-6,19,ink],[-5,23,tan],[5,23,brown],[6,19,tan]],16,0,13);
  k.box(0,13,23,16,14,3,gold,2);
  k.box(0,13,25,11,8,2,brown);k.mark(0,13,26.3,3,9,gold);
}

function compass({loop,disk,dash,box,panel}){
  disk(0,-6,0,36,16,brown,24);disk(0,-6,6,35,6,gold,24);
  disk(0,-6,9,32,2,ink,24);disk(0,-6,10,29,1,cream,24);
  loop(0,39,11,3,3,4,gold);box(0,30,3,13,10,9,tan,2);
  for(let i=0;i<24;i++){
    const a=i*Math.PI/12,s=Math.sin(a),c=Math.cos(a),r=i%3?24:17;
    dash(s*r,-6+c*r,s*28,-6+c*28,10.76,i%3?1.3:2.5,iron);
  }
  panel([[-7,-3],[5,-12],[17,16]],12,1.7,red);
  panel([[-7,-3],[-17,-28],[5,-12]],12,1.7,ink);
  disk(0,-6,13,4.8,3,gold);
  dash(-30,-24,-25,-31,9.2,2.2,cream);
}

function optics(k){
  k.box(0,4,-2,45,29,16,iron,3);
  for(const s of sides){
    const x=s*21;
    turn(k,[[-41,18,ink],[-40,20,tin],[-34,20,rubber],[-33,18,iron],
      [-25,18,ink],[-24,19,tin],[8,19,iron],[11,19,ink],[14,15,tin],
      [19,15,rubber],[22,17,ink],[28,17,iron],[29,15,steel],[29,12,ink],
      [27,11,0x153358],[28,8,blue,'glass'],[29,5,0x4593dc,'glass']],12,x);
    for(let j=-1;j<=1;j++)k.box(x+7*j,-7,j?17:18,3,21,3,rubber,0,'rubber');
  }
  turn(k,[[-14,7,iron],[-7,8,ink],[8,8,tin],[15,7,iron]],12);
  k.disk(0,6,8,5,3,rubber);
}

function goggles({box,panel,dash}){
  box(0,0,-6,109,23,10,navy,4,'cloth');
  box(0,6,1,78,24,11,rubber,4);
  for(const s of sides){
    const lens=(z,f,c,m)=>{const q=[[-19,-3],[-12,-17],[8,-20],[20,-13],[20,12],[9,20],[-12,18],[-19,10]]
      .map(([x,y])=>[s*(23+x*f),y*f]);panel(s<0?q.reverse():q,z,4,c,1,m);};
    lens(5,1.19,ink,'rubber');lens(8,1.07,tin);lens(11,.96,blue,'glass');
    box(49*s,0,0,9,27,17,blue,2);
    dash(13*s,5,29*s,11,13.4,3.5,sky);
    dash(18*s,-8,29*s,-1,13.4,3,navy);
  }
  dash(-33,13,-26,-1,13.6,1.2,steel);dash(-26,-1,-30,-12,13.6,1.2,steel);
}

function surveyTape({box,disk,mark}){
  box(-12,0,0,69,68,30,rubber,12,'rubber');
  box(-12,0,13,64,65,11,0xffb621,14);
  disk(-12,1,19,24,4,ink,20);disk(-12,1,21,20,4,gold,20);
  box(-12,0,23,23,36,6,iron,4);
  box(-12,2,26,16,27,2,tin,3);
  mark(-12,5,27.4,5,15,ink);
  box(14,5,10,14,24,25,ink,3);
  for(let j=0;j<5;j++)mark(14,-3+4*j,23,10,1.6,tin);
  box(39,-23,-6,37,16,2,gold);
  for(let j=0;j<8;j++)mark(24+4*j,-18-j%2,-4.6,1.6,j%2?8:5,ink);
  box(58,-23,-3,5,19,14,tin,1);
}
const makers={'med-surgery':surgery,'med-stim':stim,'med-case':aid,'l-mapcase':chart,
  'l-compass':compass,'l-optics':optics,'l-goggles':goggles,'l-tapemeasure':surveyTape};
export function surveyPickup(id){
  if(!Object.hasOwn(makers,id))return null;
  const k=surveyTools();
  makers[id](k);
  return centrePickup(k,id==='l-mapcase'?1.12:id==='med-stim'?.49:id==='l-optics'?Math.PI-.14:-.14,0);
}
