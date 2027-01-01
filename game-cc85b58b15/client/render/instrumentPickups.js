// Floor-only miniatures. X/Y are the broad face, +Z points at the viewer.
// Printed marks use a single face. Keep bevels on the housings and optics.
import {equipmentTools} from './equipment.js';

const ink=0x16242a, rubber=0x364249, steel=0x778a8e, silver=0xccd4ce;
const cream=0xf0e4c5, gold=0xe5af52, brass=0xa77337, red=0xc73927;
const tau=Math.PI*2, sides=[-1,1];
const ring=(n,point)=>Array.from({length:n},(_,i)=>point(tau*i/n));
const disc=(x,y,r,n=12)=>ring(n,t=>[x+r*Math.cos(t),y+r*Math.sin(t)]);

function studio(){
  const kit=equipmentTools(),{face,panel,join}=kit;
  const paint=(points,z,c)=>face(points.map(([x,y])=>[x,y,z]),c);
  const mark=(x,y,w,h,z,c)=>paint([[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+a*w/2,y+b*h/2]),z,c);
  const dash=(x,y,a,b,w,z,c)=>{
    const f=w*.5/Math.hypot(a-x,b-y),u=(y-b)*f,v=(a-x)*f;
    paint([[x-u,y-v],[a-u,b-v],[a+u,b+v],[x+u,y+v]],z,c);
  };
  const button=(x,y,r,z,d,c,n=10)=>panel(disc(x,y,r,n),z,d,c,Math.min(r*.17,d*.38),'satin');
  // Axis tilted clockwise from +Y. Joined stations share the previous
  // ring so collars and lens barrels have no hidden cap between steps.
  const barrel=(x,y,angle,n,stations)=>{
    const u=Math.sin(angle),v=Math.cos(angle);
    let previous;
    for(const [h,r,color,material='satin'] of stations){
      const section=ring(n,t=>[x+h*u-r*v*Math.cos(t),y+h*v+r*u*Math.cos(t),r*Math.sin(t)]);
      if(previous)join(previous,section,color,material);
      else face([...section].reverse(),color,material);
      previous=section;
    }
    face(previous,stations.at(-1)[2],'satin');
  };
  return {...kit,paint,mark,dash,button,barrel};
}

function radio({box,tape,mark,dash,button,paint}){
  const green=0x52634b, trim=0x879461;
  // Antenna and bent carrying handle behind the outer case.
  tape(27,12,45,46,-5,2.4,2.4,silver,'satin');
  tape(24,9,36,29,-5,4.1,4.1,steel,'satin');
  box(45,46,-5,4,5,4,ink,1);
  for(const s of sides)box(-9+s*19,22,-3,5,18,7,steel,1);
  box(-9,31,-3,43,6,9,rubber,2,'rubber');
  box(0,-13,0,98,60,31,green,6);
  box(0,-13,14.5,94,56,4,trim,4);
  box(0,-13,16.5,89,51,3,green,3);
  for(const s of sides){
    box(s*46,-13,.1,8,61,33,ink,2,'rubber');
    for(const y of [-33,7])paint(disc(s*39,y,1.7,6),18.3,silver);
  }
  // Louvres inside a circular speaker rim.
  button(-21,-13,20,18.5,4,ink,16);
  button(-21,-13,17.5,20.7,1.8,rubber,16);
  for(let k=-3;k<=3;k++){
    const y=-13+k*4,w=2*Math.sqrt(15*15-(k*4)**2);
    mark(-21,y,w,2.45,21.79,ink);
    mark(-21,y+.95,w,.65,21.95,steel);
  }
  box(19,-2,18.4,34,16,3.2,ink,2);
  mark(19,-2,29,10,20.25,gold);
  for(let i=0;i<10;i++)mark(7+i*2.6,1,1,i%3?2.5:4,20.45,ink);
  mark(23,-2,2,10,20.7,red);
  for(const [x,r] of [[9,6.1],[28,9.3]]){
    button(x,-23,r,20,5,ink);
    button(x,-23,r*.77,23,4,steel);
    dash(x,-23,x+2,-23+r*.54,1.6,25.2,cream);
  }
  mark(9,-33,12,2,18.35,cream);
}

function meter({box,button,mark,paint,dash}){
  // A rubber boot around the calibrated dial and recessed terminal panel.
  box(0,0,0,100,63,26,0xb98135,6);
  box(0,0,12,93,57,5,0xdbab5d,4);
  box(-13,4,15,61,43,4,ink,4);
  box(-13,4,17,55,37,1.5,cream,2);
  const radial=(a,r)=>[-13+r*Math.sin(a),-9+r*Math.cos(a)];
  for(let i=-7;i<=7;i++){
    const a=i*.133;
    dash(...radial(a,i%2?25:23),...radial(a,28),1.25,18,ink);
    if(!(i%3))paint(disc(...radial(a,19),1.3,6),18.1,brass);
  }
  // A red grease-pencil stroke from the registry description.
  dash(...radial(.55,21),...radial(.55,31),2.5,18.3,red);
  dash(-13,-9,...radial(-.34,26),1.8,18.55,ink);
  button(-13,-9,3.2,18.6,1.4,steel);
  button(31,9,12,16,5,rubber,14);
  button(31,9,8,20,4,ink);
  dash(27,14,35,4,3.2,22.2,silver);
  for(const s of sides){
    button(31+s*8,-15,5.6,16,4,s>0?red:ink);
    paint(disc(31+s*8,-15,2.4,8),18.2,brass);
    for(const x of [-44,44])paint(disc(x,s*23,1.5,6),14.7,steel);
  }
  mark(-16,-22,35,5,14.8,0x73512e);
  for(let i=0;i<8;i++)mark(-30+i*4,-22,i%2?1.5:2.4,2.8,15,cream);
}

function valve({barrel,face,box,mark}){
  // Amber envelope with a dark Bakelite collar and five projecting pins.
  for(let i=-2;i<=2;i++){
    box(i*8,-39,0,4.4,19,4.4,gold,1,'satin');
    box(i*8,-32,0,6,6,6,cream,1);
  }
  barrel(0,0,0,16,[
    [-31,20,ink],[-29,23,steel],[-26,23,silver],[-25,22,ink],
    [-16,22,rubber],[-15,23,steel],[-12,23,brass],[-10,21,gold],
    [-7,20,0x7f3c25],[23,20,0x70301f],[31,18,0x904126],
    [38,13,0xad6638],[41,7,0xe69e5b],[42,3,gold],[49,1.7,silver]
  ]);
  // Conform the silhouette of the glowing grid to the curved front of
  // the opaque pickup. A narrow highlight on each side describes glass.
  function stripe(a,b,y,h,r,c,m,top=r){
    const at=(angle,v,radius)=>[radius*Math.sin(angle),v,radius*Math.cos(angle)];
    face([at(a,y,r),at(b,y,r),at(b,h,top),at(a,h,top)],c,m);
  }
  for(const s of sides){
    const a=s*.99;
    stripe(a-.075,a+.075,-5,23,20.35,0xfab667,'glass');
    stripe(a-.04,a+.04,23,30,20.35,cream,'glass',18.6);
    stripe(s*.39-.045,s*.39+.045,-7,22,20.55,brass);
  }
  for(let i=-2;i<=2;i++)stripe(i*.13-.033,i*.13+.033,-5,21,20.5,gold,'glass');
  for(let i=0;i<6;i++)stripe(-.27,.27,-3+i*4,-2+i*4,21.5,0xffce62,'glass');
  for(const y of [-5,21])box(0,y,20,19,3,3,steel,1);
  mark(0,-20,14,2,22.2,gold);
}

function flash({barrel,box,tape,face,join,button}){
  // Exterior prop only. Blue belt and recessed dark dots echo the inventory
  // silhouette, keeping it distinct from the broad white smoke canister.
  barrel(0,0,0,16,[
    [-49,15,steel],[-47,20,rubber],[-42,20,steel],[-40,17,ink],
    [-23,17,steel],[-22,18,ink],[-13,18,0xd9ad37],[-12,17,ink],
    [24,17,steel],[26,20,ink],[30,20,rubber],[32,11,steel],[35,9,ink]
  ]);
  for(const y of [-33,-4,9,20])for(let i=0;i<6;i++){
    const a=i*tau/6;
    const spot=(r,z)=>ring(8,t=>{
      const side=r*Math.cos(t);
      return [z*Math.sin(a)+side*Math.cos(a),y+r*Math.sin(t),z*Math.cos(a)-side*Math.sin(a)];
    });
    const lip=spot(4.45,17.3),dark=spot(3.45,17.5);
    join(lip,dark,rubber,'satin');face(dark,ink);
  }
  box(0,37,0,25,10,16,rubber,2);
  box(4,43,0,30,5,17,steel,2);
  tape(17,43,25,33,0,4,10,rubber);
  tape(25,34,25,-2,0,4,10,rubber);
  button(5,37,4,8.7,2.5,brass);
  button(5,37,1.7,10.1,1,ink);
  for(const x of [-8,0,8])box(x,-17,Math.sqrt(18*18-x*x),3,5,1,rubber);
  const rings=[[13,-2],[13,1],[12,2],[9.5,2],[9.5,-2]].map(([r,z])=>
    disc(19,34,r,14).map(([x,y])=>[x,y,10+z]));
  for(let i=0;i<rings.length;i++)join(rings[i],rings[(i+1)%rings.length],silver,'satin',i===1);
}

function ballCarton({box,mark,dash,paint}){
  // Closed five-seven drawer. The high-contrast sleeve print is on the
  // broad face so the calibre reads from the floor camera.
  box(0,0,0,100,59,24,0xcdb789,2,'cloth');
  box(-3,0,.1,94,65,28,ink,3,'cloth');
  box(42,0,13,13,21,4,0x337979,1.5);
  paint([[-47,-29],[-24,-29],[1,29],[-47,29]],14.35,0x23868a);
  for(let i=0;i<3;i++)dash(-34+i*6,-25,-14+i*6,24,2.4,14.55,cream);
  mark(19,-22,39,6,14.5,brass);
  for(let i=0;i<9;i++)mark(3+i*4,-22,i%2?1:2,4,14.7,ink);
  // Die-cut 5.7, with a warm brass decimal point.
  for(const y of [-10,3,16])mark(9,y,14,4.4,14.65,cream);
  mark(4,9.5,4.4,8,14.65,cream);
  mark(14,-3.5,4.4,8,14.65,cream);
  mark(20.5,-10,4.2,4.2,14.68,gold);
  mark(30,16,15,4.4,14.65,cream);
  dash(35.5,13,26,-12,4.5,14.65,cream);
}

function microscope({barrel,box,panel,tape,button,mark}){
  const enamel=0x365161;
  // Cast C-arm, foot and stage. Keep the open throat between the slide
  // and the objective, even at the smallest visible scale.
  box(1,-43,0,68,14,38,enamel,4);
  box(0,-37,0,56,7,31,silver,2);
  for(const s of sides)box(s*24,-49,0,12,4,33,rubber,1);
  panel([[8,-37],[25,-37],[34,-12],[34,7],[21,12]],0,22,enamel,2);
  panel([[19,2],[33,-1],[26,15],[6,27],[-1,18]],0,20,enamel,2);
  tape(23,-28,29,-7,11.2,2,1,steel);
  tape(13,18,26,9,10.1,2,1,steel);
  box(-3,-16,1,48,5,26,ink,1.4);
  box(-8,-13,3,25,2.6,23,0x8abec5);
  for(const x of [-17,0])box(x,-11.5,6,3,3.6,17.6,brass,.7);
  tape(-13,-37,-8,-26,0,5,11,enamel);
  tape(-15,-29,-1,-23,1,5,16,steel);
  button(-8,-26,2.5,9.4,1.7,brass,8);
  tape(-15,-27,-1,-21,1,2,16,0x82cbd4,'glass');
  // Dark optical tube with an enamel barrel and narrow metal collars.
  barrel(-11,21,-.47,12,[
    [-28,4.5,ink],[-26,5,gold],[-20,5,steel],[-19,9,ink],
    [-15,9,silver],[-13,7,steel],[12,7,cream],[14,8,silver],
    [17,8,ink],[18,6,steel],[26,6,rubber],[27,8,ink],[30,8,rubber]
  ]);
  tape(-7,6,-16,-3,-1,6,7,steel);
  tape(-16,-3,-18,-5,-1,5,6,brass);
  box(1,18,-1,19,11,13,enamel,2);
  button(5,17,10,9,6,ink,14);
  button(5,17,7.6,13,4,silver,12);
  button(5,17,4.8,15,3,steel);
  mark(5,17,5,1.8,16.7,ink);
  mark(0,-43,21,5,19.1,brass);
  mark(0,-43,14,1.4,19.3,ink);
}

export function instrumentPickup(id){
  const kit=studio();
  switch(id){
    case 'l-radio':radio(kit);break;
    case 'l-meter':meter(kit);break;
    case 'l-valve':valve(kit);break;
    case 'g-flash':flash(kit);break;
    case '57-ball':ballCarton(kit);break;
    case 'l-micro':microscope(kit);break;
    default:return null;
  }
  const points=[...new Set(kit.faces.flatMap(f=>f.pts))];
  let span=0;
  for(let axis=0;axis<3;axis++){
    const values=points.map(p=>p[axis]);
    const low=Math.min(...values),high=Math.max(...values);
    if(axis<2)span=Math.max(span,high-low);
    for(const p of points)p[axis]-=(low+high)/2;
  }
  for(const p of points)for(let i=0;i<3;i++)p[i]*=100/span;
  return kit.faces;
}
