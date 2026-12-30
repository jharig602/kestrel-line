// Broad face +Z. Printed emblems stay part of the same vertex-coloured
// mesh as the folded wrappers, rolled seams and exposed hardware.
import {equipmentTools} from './equipment.js';
import {turn,centrePickup} from './reservePickups.js';

const coal=0x17242a,iron=0x48575d,tin=0x939f9f,ice=0xd6ddda,cream=0xffedbe;
const amber=0xcb741e;
const kraft=0xc29158,toast=0x895028,coffee=0x4a271b,brass=0xcf9140,gold=0xffcb4f;
const pine=0x255646,leaf=0x83ad50,red=0xb3382b,fruit=0xff8727,teal=0x258284;
const sides=[-1,1];
function kit(){
  const k=equipmentTools();
  const dot=(x,y,z,w,h,c,n=12)=>k.face(Array.from({length:n},(_,i)=>{
    const a=i*Math.PI*2/n;
    return [x+w*Math.cos(a),y+h*Math.sin(a),z];
  }),c);
  const line=(x,y,u,v,z,w,c)=>k.tape(x,y,u,v,z,w,.23,c);
  const print=(x,y,z,w,h,c)=>k.box(x,y,z,w,h,.23,c);
  return {...k,dot,line,print};
}

function cipher({box,dot,print,line}){
  box(0,0,0,63,88,23,iron,6,'satin');
  box(0,0,11,57,82,5,coal,5);
  for(const s of sides){
    box(s*30,-3,.5,6,68,24,tin,2);
    for(const y of [-36,36])dot(s*23,y,13.72,2.3,2.3,brass,8);
  }
  box(-17,47,0,14,12,15,coal,2);
  box(-17,53,0,12,4,12,tin,1);
  box(0,14,14,48,33,4,iron,3);
  box(0,14,16,42,25,2.2,0x073b41,2);
  const glow=0x80faff;
  dot(0,17,17.3,7,7,glow);dot(0,17,17.51,4,4,0x073b41);
  print(0,11,17.76,18,11,glow);print(0,11,18.1,3,6,teal);
  for(let i=-1;i<=1;i++)for(let j=0;j<3;j++){
    const x=i*15,y=-9-10*j;
    box(x,y,14.6,11,7.8,3.4,i===1&&j===2?brass:iron,1.4);
    print(x,y,16.58,4,1.5,cream);
  }
  for(let i=0;i<3;i++)line(1+6*i,34,5+6*i,40,14,3.6,gold);
}

function reel(k){
  // Wide timber cheeks and individual cable turns with a loose tail.
  const {box,tape,dot}=k;
  for(const s of sides){
    const rim=s>0
      ?[[-5,41,coffee],[3,42,toast],[5,40,kraft],[5,14,toast],[5.6,12,iron],[6,7,coal]]
      :[[-6,7,coal],[-5.6,12,iron],[-5,14,brass],[-5,40,kraft],[-3,42,brass],[5,41,toast]];
    turn(k,rim,16,0,37*s);
    box(0,37*s,41,10,6,1,brass);
  }
  turn(k,[[-33,32,coal],[33,32,coal]],12);
  for(let i=0;i<8;i++){
    const y=-28+i*8;
    turn(k,[[-4,32,coal],[-2,34,iron],[2,34,0x273339],[4,32,coal]],10,0,y);
  }
  tape(-18,-30,32,15,34,5,4,coal,'rubber');
  tape(31,14,43,7,32,5,4,iron);
  tape(42,8,47,-9,32,5,4,coal);
  box(47,-12,32,8,10,6,brass,1);dot(47,-13,35.3,2,2,coal);
}

function crystal(k){
  // Faceted transparent-looking prism seated on a two-contact brass base.
  const {box,face,join}=k;
  for(const s of sides)box(11*s,-43,0,5,17,5,brass,1,'satin');
  turn(k,[[-36,21,toast],[-35,24,gold],[-31,24,brass],[-30,22,toast],
    [-24,22,brass],[-22,23,gold],[-20,20,brass],[-19,16,coal]]);
  const arc=(y,r)=>Array.from({length:7},(_,i)=>[r*Math.cos(i*2*Math.PI/7),y,-r*Math.sin(i*2*Math.PI/7)]);
  const foot=arc(-21,15),band=arc(-12,17),neck=arc(26,16),tip=[2,48,1];
  join(foot,band,0x008699,'glass');
  for(let i=0;i<7;i++){
    const j=(i+1)%7;
    face([band[i],band[j],neck[j]],i%2?0x108495:0x16b3ae,'glass');
    face([neck[j],neck[i],band[i]],i%2?0x74eee3:0x035671,'glass');
    face([neck[i],neck[j],tip],i%2?0xcaeee6:0x39c7d3,'glass');
  }
}

function ledger({box,dot,print,line}){
  box(0,0,-1,74,94,5,pine,3,'cloth');
  box(-2,1,2,69,88,3,kraft,1);
  box(0,1,4,66,85,1.6,cream,1);
  box(-33,0,3,9,95,11,0x762d22,2,'cloth');
  for(const y of [-40,-33,33,40])box(-33,y,3,10,2,12,brass);
  print(2,35,5.1,38,4,coffee);print(2,29,5.1,50,1.3,toast);
  print(2,-1,5.1,1.3,54,kraft);
  for(const s of sides){
    const x=2+s*13;
    for(let j=0;j<5;j++){
      const y=22-j*10;
      print(x,y,5.1,19,1.6,toast);print(x,y-3,5.1,14,1,kraft);
    }
    const c=s<0?teal:red;
    dot(x,9*s,5.4,8,8,c);dot(x,9*s,5.6,6,6,cream);
    line(x-5,9*s-2,x+5,9*s+2,5.9,3,c);
    for(let i=0;i<3;i++)line(x-9+i*5,-34,x-4+i*5,-27,5.4,1.6,iron);
    line(x-7,-32,x+10,-31,5.7,1.3,iron);
  }
  box(19,-45,0,10,16,1,red);
}

function bottle(k,juice){
  const {box,print,dot}=k;
  const glass=juice?0xdca323:0x79331c,foil=juice?tin:brass;
  if(juice)turn(k,[[-49,16,gold],[-46,20,glass],[-40,20,gold],[6,20,glass],
    [16,18,gold],[29,10,glass],[35,9,gold]]);
  else{
    box(0,-14,0,62,66,30,glass,7,'satin');
    box(0,-43,0,60,8,31,toast,3,'satin');
    box(0,14,0,58,12,28,toast,5);
    turn(k,[[9,15,glass],[19,15,toast],[27,10,glass],[35,10,toast]]);
  }
  turn(k,[[30,9,foil],[33,11,foil],[35,11,coffee],[36,12,foil],[46,12,foil],[48,10,cream]]);
  for(let i=-2;i<=2;i++)print(i*3.9,41,12.1,1.25,8,juice?iron:toast);
  const z=juice?20.2:15.6;
  box(0,-14,z-(juice?5:1),juice?34:47,39,juice?11:3,juice?pine:cream,3,'cloth');
  if(juice){
    for(const [x,y] of [[0,-21],[-6,-14],[6,-14]])dot(x,y,z+1,6,6,fruit);
    dot(-4,-5,z+1,6,3,leaf);dot(6,-4,z+1,5,3,cream);
  }else{
    dot(0,-12,z+1,15,15,brass);dot(0,-12,z+1.2,12,12,cream);
    dot(0,-10,z+1.4,8,5,glass);print(0,-17,z+1.7,2,8,toast);
    print(0,-21,z+1.7,12,2,toast);print(0,-30,z+1,26,2,red);
  }
}

function can(k,id){
  const {box,line,dot,print}=k;
  const peaches=id==='l-peaches',broth=id==='l-broth';
  const c=peaches?fruit:broth?pine:red;
  const h=broth?42:peaches?37:31,r=broth?24:32;
  turn(k,[[-h,r-2,iron],[-h+1,r+1,ice],[-h+4,r+1,tin],[-h+5,r,iron],
    [-h+8,r,c],[h-8,r,cream],[h-5,r,c],[h-4,r+1,tin],[h-1,r+1,ice],
    [h,r,iron],[h,r-3,tin],[h-1,r-5,ice],[h-1,r-9,tin],[h-.6,r-10,iron]]);
  box(0,h,4,13,2,20,iron,2);
  box(0,h+1.1,8,8,1.1,8,tin,1);
  // Recess the base and give the coloured paper badge enough depth to
  // meet the rolled can at its outer corners.
  turn(k,[[-h-1.3,r-5,tin],[-h-1,r-3,ice],[-h+.1,r-2,iron]],16);
  box(0,0,r-5.5,38,42,12,c,3,'cloth');
  const z=r+1;
  dot(0,0,z,16,16,cream);
  if(peaches){
    dot(-4,-2,z+.22,9,10,red);dot(4,-2,z+.45,9,10,fruit);
    dot(4,9,z+.65,6,3,pine);
    dot(-5,1,z+.8,3,6,gold);
  }else if(broth){
    print(0,-4,z+.3,7,15,toast);dot(0,5,z+.45,12,7,coffee);
    dot(-3,7,z+.65,4,2,kraft);print(0,-12,z+.45,14,2,leaf);
  }else{
    dot(-2,0,z+.3,10,6,teal);dot(-6,1,z+.51,1.7,1.7,coal);
    line(6,0,12,5,z+.31,3,teal);line(6,0,12,-5,z+.31,3,teal);
    print(-2,-9,z+.4,16,2,teal);
  }
}

function oats(k){
  const {box,line,dot}=k;
  turn(k,[[-34,22,amber],[-31,27,gold],[-27,27,brass],[12,27,amber],
    [18,22,gold],[22,22,toast],[26,26,kraft],[36,25,cream],[37,21,kraft]]);
  for(let i=-3;i<=3;i++){
    const x=i*7;
    box(x,20,22-i*i,8,17+(i%2)*5,5,cream,2,'cloth');
  }
  box(0,22,23,50,3,5,toast,1);
  line(0,23,-13,15,26,3,toast);line(0,23,12,12,26,3,toast);
  dot(0,-9,27.2,17,16,cream);
  line(-6,-21,5,3,27.5,2,toast);
  for(let i=0;i<3;i++)for(const s of sides)dot(s*5-3+i*2,-14+i*6,27.8,3.8,2.6,brass);
}

function sack(k,tea){
  const {join,face,dot,line,box}=k;
  const c=tea?0x61754c:kraft;
  let prev;
  for(const [y,w,d] of [[-45,34,12],[-40,40,20],[-18,38,24],[6,34,23],[24,17,13],
    [28,13,11],[40,24,15],[46,19,14]]){
    const row=Array.from({length:16},(_,i)=>{
      const a=i*Math.PI/8,j=(i%2&&y>20)?.946:1;
      return [w*j*Math.cos(a),y,d*j*-Math.sin(a)];
    });
    if(prev)join(prev,row,c,'cloth');else face([...row].reverse(),toast,'cloth');
    prev=row;
  }
  face(prev,tea?pine:toast,'cloth');
  box(0,25,0,35,6,26,toast,2);
  line(0,25,23,14,16,3,gold);line(0,25,-22,20,16,3,gold);
  if(tea){
    box(0,-10,20,36,39,9,cream,2);
    for(let j=0;j<3;j++){
      const y=6-j*9;
      for(const s of sides)line(0,y,s*(7+j*3),y-9,25,4,pine);
    }
    line(0,5,0,-25,25,3,toast);
  }else{
    box(0,-11,19,40,43,10,kraft,5,'cloth');
    for(const [x,y] of [[-10,-20],[10,-20],[0,0]]){
      dot(x,y,24.32,8,10,coffee);
      line(x-4,y-7,x+4,y+7,24.56,2,kraft);
    }
  }
}

function meal(k,id){
  const {box,line,dot,print}=k;
  if(id==='l-feast'){
    // A divided mess tin with a red retaining belt.
    box(0,0,0,98,71,23,iron,8);
    box(0,0,11,100,73,5,ice,8);
    box(0,0,13,93,67,4,pine,7);
    for(const s of sides)box(s*26,0,15,33,54,4,0x64816b,5);
    box(-6,0,1,21,75,34,red,2,'cloth');
    dot(-6,0,18.4,17,17,cream);
    for(let i=0;i<3;i++){
      const a=i*Math.PI/3;
      line(-6-13*Math.cos(a),-13*Math.sin(a),-6+13*Math.cos(a),13*Math.sin(a),18.7,3,red);
    }
    for(let j=-1;j<=1;j++)print(27,9*j,17.3,19,3,pine);
    return;
  }
  const jerky=id==='l-jerky',c=jerky?red:teal;
  box(0,0,0,jerky?86:68,jerky?55:83,22,kraft,6,'cloth');
  const h=jerky?29:43;
  for(const s of sides){
    box(0,s*h,0,jerky?85:67,8,12,c,2);
    for(let j=-4;j<=4;j++)print(6*j,s*h,6.3,2,5,cream);
  }
  if(jerky){
    box(0,0,11,77,39,3,coffee,3);
    for(let j=-1;j<=1;j++){
      line(-29,10*j-4,26,10*j+3,13,7,0xb65433);
      line(-22,10*j-4,6,10*j,13.4,1.4,kraft);
    }
    box(15,0,1,14,54,26,red,1);
    for(let j=-1;j<=1;j++)print(15,9*j,14.3,8,3,cream);
  }else{
    dot(0,-5,11.4,25,25,coffee);
    for(const [x,y,c] of [[-14,-9,leaf],[1,-19,gold],[14,-5,cream],[3,4,red],[-13,6,kraft]]){
      dot(x,y,11.72,7,7,c);dot(x-1,y+2,11.94,3,1.5,cream);
    }
    print(0,26,11.4,39,6,teal);
  }
}

export function provisionPickup(id){
  const k=kit();
  let angle=0;
  switch(id){
    case 'l-crypto':cipher(k);break;
    case 'l-spool':reel(k);angle=1.23;break;
    case 'l-crystal':crystal(k);break;
    case 'doc-ledger':ledger(k);angle=-.16;break;
    case 'l-brandy':case 'l-juice':bottle(k,id==='l-juice');break;
    case 'l-peaches':case 'l-broth':case 'l-chowder':can(k,id);break;
    case 'l-oats':oats(k);break;
    case 'l-coffee':case 'l-pinetea':sack(k,id==='l-pinetea');break;
    case 'l-feast':case 'l-jerky':case 'l-trailmix':meal(k,id);break;
    default:return null;
  }
  return centrePickup(k,angle);
}
