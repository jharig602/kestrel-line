// Floor miniatures in the same local frame as equipment. Positive Z is the
// display face. The rolled rims are explicit, so render without autoBevel.
import {equipmentTools} from './equipment.js';

const brass=0xd7a448,light=0xffdc83,ink=0x252b31,bone=0xf9edcc;
const hide=0x673c29,thread=0xdeb174,paper=0xdce4c2,green=0x396850;
const sides=[-1,1];
const oval=(x,y,w,h,n=20)=>Array.from({length:n},(_,i)=>{
  const a=i*2*Math.PI/n;
  return [x+w*Math.cos(a),y+h*Math.sin(a)];
});

// Ink prints and embroidery are flat, with depth reserved for hardware.
function tools(){
  const kit=equipmentTools();
  const print=(points,z,c,m)=>kit.face(points.map(([x,y])=>[x,y,z]),c,m);
  const line=(x,y,u,v,z,w,c,m)=>{
    const k=w*.5/Math.hypot(u-x,v-y),a=(y-v)*k,b=(u-x)*k;
    print([[x-a,y-b],[u-a,v-b],[u+a,v+b],[x+a,y+b]],z,c,m);
  };
  const disc=(x,y,z,r,c,n=12)=>print(oval(x,y,r,r,n),z,c);
  // Loft scaled rings of the same convex outline for softly rolled edges.
  function shell(outline,x,y,layers,c,m){
    let prev;
    for(const [z,s,tint=c] of layers){
      const ring=outline.map(([u,v])=>[x+u*s,y+v*s,z]);
      if(prev)kit.join(prev,ring,tint,m);
      else kit.face([...ring].reverse(),c,m);
      prev=ring;
    }
    kit.face(prev,c,m);
  }
  return {...kit,line,print,disc,shell};
}

function canteen({shell,box,tape,panel,print,line}){
  const moss=0x798956,shadow=0x455339;
  const body=oval(0,0,40,41,24);
  shell(body,0,-9,[[-16,.64],[-14,.83],[-9,.98],[-2,1,shadow],
    [2,1,0x596844],[10,.96],[15,.83,0x88965f],[17,.68]],moss,'rubber');
  // A captive cap on a bent leather keeper.
  tape(-30,15,-34,37,0,4,4,hide);
  tape(-35,36,-25,43,0,4,4,hide);
  tape(-26,43,-6,43,0,4,4,hide);
  box(0,31,0,19,15,17,shadow,3);
  box(0,36,0,24,4,21,0xaaa683,2);
  box(0,44,0,23,12,21,ink,3,'rubber');
  for(let x=-8;x<=8;x+=4)box(x,44,10.5,1.7,9,1.4,0x555955);
  panel(oval(0,-9,25,25),17,2,shadow,.7);
  panel(oval(0,-9,23,23),18,2,0x899860,.8);
  print([[-9,-13],[-7,-8],[0,5],[7,-8],[9,-13],[7,-18],[0,-21],[-7,-18]].reverse(),19.18,bone);
  line(-5,-13,-3,-17,19.32,1.8,moss);
}

function officerWatch({box,panel,disc,line}){
  const gold=0xba873d;
  box(0,0,-4,21,100,5,hide,4,'wood');
  for(const s of sides){
    for(let y=-43;y<44;y+=5)line(8*s,y,8*s,y+3,-1.28,1,thread);
    for(const t of sides)box(10*s,20*t,-.4,4,10,8,gold,1.6);
  }
  for(let y=-43;y<-26;y+=6)disc(0,y,-1.26,1.55,ink,8);
  box(0,34,-3.5,23,7,7,0x462e23,1.5);
  box(0,45,-2,24,3,6,brass,1);
  box(0,43,1.4,2,7,2,light);
  box(23,0,0,6,8,7,gold,1.4);
  for(const y of [-2,0,2])box(24,y,3.5,4,.85,.85,light);
  panel(oval(0,0,23,23,32),-.4,12,gold,1.6,'satin');
  panel(oval(0,0,21,21,32),5.6,2,light,.7);
  disc(0,0,6.73,19.7,ink,32);
  disc(0,0,6.87,18.7,bone,32);
  for(let i=0;i<60;i++){
    const a=i*Math.PI/30,x=Math.cos(a),y=Math.sin(a),major=i%5===0;
    const r=i%15===0?12.3:major?13.5:16;
    line(r*x,r*y,17.3*x,17.3*y,7,major?1.9:.5,major?ink:gold);
  }
  line(1,-1,-8,6,7.15,2.4,ink);
  line(-2,-1,11,7,7.3,1.55,ink);
  line(-2,4,6,-13,7.46,.85,0xc13727);
  disc(0,0,7.6,1.7,brass);
}

function rusks({shell,print,line}){
  // Three staggered, individually toasted heels of rye bread.
  const crust=[[-40,-9],[-36,-15],[-28,-17],[29,-17],[38,-14],[41,-7],
    [41,6],[37,12],[26,17],[4,19],[-24,18],[-36,14],[-41,7]];
  for(let i=0;i<3;i++){
    const x=[-7,8,-5][i],y=[30,-1,-32][i],z=-10+i*3;
    const shape=crust.map(([u,v])=>[u,v+u*[.055,-.042,.034][i]]);
    shell(shape,x,y,[[-10,.88],[-8,1],[z+12,.98],[z+15,.9,0xba7236]],0x8d4c21);
    print(shape.map(([u,v])=>[x+.84*u,y+.81*v]),z+15.18,[0xe3a24e,0xd98d40,0xe9ac60][i]);
    for(let j=0;j<21;j++){
      const u=x+(j*19+i*7)%57-28,v=y+(j*11+i*4)%19-9;
      print(oval(u,v,1.1+j%3*.45,1+j%2*.36,6),z+15.32,j%3?0xb87133:0x995126);
    }
    for(let j=0;j<6;j++){
      const u=x-24+9*j,v=y+((j+i)%3-1)*7;
      line(u,v,u+3,v+2,z+15.46,1.55,0xffdb8f);
    }
  }
}

function soap({shell,panel,print,line}){
  const lilac=0xdacbe4;
  const bar=oval(0,0,1,1,28).map(([x,y])=>[x*20+30*Math.sign(x)*Math.sqrt(Math.abs(x)),y*14+16*Math.sign(y)*Math.sqrt(Math.abs(y))]);
  shell(bar,0,0,[[-16,.73],[-14,.87],[-10,.96],[-5,1],[6,1],[11,.95],[14,.87],[16,.76]],lilac);
  panel(oval(0,0,29,16,28),16,1.6,0xb299c1,.7);
  print(oval(0,0,27,14.2,28),16.96,0xefe1f0);
  // Pressed lavender sprig.
  line(-16,-8,15,7,17.1,1.8,0x766485);
  for(let i=0;i<4;i++){
    const x=i*6-11,y=x*.48;
    for(const s of sides){
      const u=x+5-3*s,v=y+2+5*s;
      const a=(x+u)/2,b=(y+v)/2;
      print([[x,y],[a+(v-y)*.2,b-(u-x)*.2],[u,v],[a-(v-y)*.2,b+(u-x)*.2]],17.25+i*.03,0xa381b4);
    }
  }
}

function matches({box,line,print,panel}){
  // The drawer stays open far enough to show the dipped storm heads.
  const red=0xb63a27,brown=0x643423;
  box(9,0,-8,79,53,5,0xc38b4b,2);
  for(const s of sides)box(9,25*s,-1,80,3,16,thread,1);
  box(48,0,-1,4,52,17,0xe5b773,1);
  for(let i=0;i<6;i++){
    const x=40-(i*7)%5,y=-19+i*7.6;
    box(x-15,y,-2,30,4.6,7,bone);
    box(x-4,y,-1,9,5.7,7,0xed8b38,1);
    panel(oval(x,y,4,3.5,8),0,8,i%3?red:0x802f25,1.4);
  }
  box(-10,0,0,80,60,24,red,2);
  box(-10,-24,12,77,8,1.5,brown);
  for(let i=0;i<23;i++)line(-46+3.2*i,-26,-43+3.2*i,-22,12.9,1.25,0xb88150);
  box(-10,5,12,70,42,1.5,bone,2);
  box(-10,5,12.8,65,37,1,red,1);
  print([[-23,0],[-14,12],[-7,21],[0,9],[3,1],[-1,-7],[-10,-11],[-20,-7]].reverse(),13.5,0xffad35);
  print([[-16,-4],[-9,9],[-4,-3],[-10,-9]].reverse(),13.65,bone);
  for(const s of sides)for(let i=-1;i<=1;i++)
    line(-10+18*s,4+i*4,-10+(i?24:28)*s,4+i*5,13.54,1.5,bone);
}

function mittens({shell,box,line,print}){
  const wool=0xb74730,burgundy=0x813222,blue=0x295c61;
  const palm=[[-13,-29],[13,-29],[17,-8],[17,17],[14,26],[7,32],[-2,33],[-10,30],[-16,22],[-18,11],[-17,-8]];
  for(const s of sides){
    const x=s*20,y=3+s*3;
    shell(palm,x,y,[[-8,.76],[-6,.94],[0,1],[6,.92],[9,.74]],wool,'cloth');
    const thumb=oval(0,0,8,18,12).map(([u,v])=>[u+s*v*.39,v]);
    shell(thumb,x+18*s,y-9,[[-7,.74],[-3,1],[4,.93],[7,.71]],burgundy,'cloth');
    box(x,y-31,0,31,17,16,bone,3,'cloth');
    for(let j=-3;j<=3;j++)box(x+4*j,y-32,8,1.8,11,1,thread,0,'cloth');
    box(x,y-24,0,32,4.5,17,burgundy,1,'cloth');
    for(const t of sides){
      line(x-11,y+8*t,x+11,y+8*t,9.15,1.5,bone,'cloth');
      for(const k of sides)line(x+k*7,y,x,y+t*6,9.28,2,bone,'cloth');
    }
    print([[x-3,y],[x,y-3],[x+3,y],[x,y+3]],9.4,blue,'cloth');
    if(s>0){
      box(x+3,y-13,9,12,8,1,blue,1,'cloth');
      for(let i=0;i<4;i++)line(x-3+i*3,y-16,x+i*3,y-10,9.67,1,thread,'cloth');
    }
  }
}

// Common border and rosette on the bills poking out of the hide and in
// the paper-banded bundle.
function bill({box,line,disc},x,y,z,w){
  box(x,y,z,w,w*.5,1.2,paper);
  for(const s of sides){
    line(x-w*.47,y+s*w*.22,x+w*.47,y+s*w*.22,z+.76,1.6,green);
    line(x+s*w*.47,y-w*.23,x+s*w*.47,y+w*.23,z+.8,1.6,green);
    disc(x+s*w*.37,y,z+.9,w*.072,green);
    disc(x+s*w*.37,y,z+1.02,w*.04,thread,8);
    for(let i=0;i<3;i++)line(x+s*w*.43,y+9+i*2.6,x+s*w*.28,y+9+i*2.6,z+.91,1.25,green);
  }
  disc(x,y,z+.85,w*.185,green,24);
  disc(x,y,z+1,w*.154,0x90b284,24);
  disc(x,y,z+1.16,w*.126,green,8);
}

function wallet(kit){
  const {box,panel,line,disc}=kit;
  box(0,-6,-6,98,68,8,0x48291d,6,'wood');
  bill(kit,-3,21,-1.8,70);
  box(0,-6,3,98,66,9,hide,6,'wood');
  box(0,-6,7,91,60,3,0x985e38,4,'wood');
  box(-44,-6,0,10,62,19,0x79462c,4,'wood');
  for(const s of sides){
    for(let i=-6;i<=6;i++)line(6*i-2,-6+27*s,6*i+2,-6+27*s,8.7,1.25,thread);
    for(let i=-4;i<=4;i++)line(s*39.5,i*5-8,s*39.5,i*5-5,8.8,1.25,thread);
  }
  line(-39,-6,39,-6,9,2.6,hide);
  box(47,-6,2,6,19,23,hide,2,'wood');
  box(34,-6,11,32,19,5,0x764328,4,'wood');
  panel(oval(28,-6,6.5,6.5,16),13.6,2,brass,.9,'satin');
  disc(28,-6,14.8,4,0xbc8538,12);
  line(25,-4,28,-3,15,1.1,light);
}

function cash(kit){
  const {box,line}=kit;
  for(let i=0;i<7;i++){
    box((i*3)%5-2,(i*5)%7-3,-5.2+i*1.54,94,47,1.55,i%2?0x749477:paper);
  }
  bill(kit,0,0,5.25,96);
  box(-8,0,0,15,54,14,0xd8a453,1.4);
  for(const s of sides)line(-8+5*s,-25,-8+5*s,25,7.2,1.25,bone);
  for(let i=0;i<5;i++)line(-11,-5+i*2.5,-5,-5+i*2.5,7.3,i%2?1.8:1,hide);
}

const models={
  'l-water':canteen,'l-watch':officerWatch,'l-rusks':rusks,'l-soap':soap,
  'l-matches':matches,'l-mittens':mittens,wallet,cash
};
export function trailPickup(id){
  if(!Object.hasOwn(models,id))return null;
  const kit=tools();
  models[id](kit);
  return kit.faces;
}
