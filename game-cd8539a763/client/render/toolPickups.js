// X and Y span the face shown to the player. All rims are modelled here,
// so the floor converter can keep the same geometry without another bevel.
import {equipmentTools} from './equipment.js';

const tau=2*Math.PI, black=0x172028, rubber=0x30373c, blue=0x357db5;
const graphite=0x3b464d, iron=0x5e6d72, chrome=0xc4cecb, gold=0xe6a649, brass=0x98602e;
const card=0xb97336, paper=0xe3a65b, red=0xb42522, sides=[-1,1];
const ring=(n,point)=>Array.from({length:n},(_,i)=>point(i*tau/n));
const disc=(x,y,r,n=10)=>ring(n,t=>[x+r*Math.cos(t),y+r*Math.sin(t)]);

// Turned profiles share vertex rings. The colour at each station is the
// finish of the section leading up to it. The local spindle lies in XY.
function turn({face,join},x,y,z,angle,n,profile){
  const u=Math.cos(angle),v=Math.sin(angle);
  let last;
  for(const [d,r,c] of profile){
    const section=ring(n,t=>[x+u*d-v*r*Math.cos(t),y+v*d+u*r*Math.cos(t),z+r*Math.sin(t)]);
    if(last)join(last,section,c,'satin');
    else face([...section].reverse(),c,'satin');
    last=section;
  }
  face(last,profile.at(-1)[2],'satin');
}

function tapeRoll({face,join}){
  // Through bore, blue plastic liner and the edges of the last windings.
  const profile=[[42,-14,black],[43,-13,rubber],[43,13,black],[42,14,iron],
    [38,14,rubber],[37.6,13.7,black],[37.1,14,rubber],[32,14,0x292e32],
    [31.5,13.7,black],[31,14,rubber],[24,14,0x282b30],[23.6,13.4,black],
    [23.6,14.2,blue],[21.5,14.2,0x76b6d2],[21,13.5,blue],[21,-13.5,blue],
    [22,-14,0x68a6d1],[24,-14,blue]];
  const sections=profile.map(([r,z])=>ring(30,t=>[r*Math.cos(t),r*Math.sin(t),z]));
  for(let i=0;i<sections.length;i++){
    const last=(i+sections.length-1)%sections.length;
    join(sections[last],sections[i],profile[i][2],i>=12?'polymer':'rubber');
  }
  // A loose strip twists from the outside of the roll onto the floor.
  // The worn end carries a short, bright strip of backing paper.
  const bends=[
    [[-42,4,-13],[-42,4,13]],[[-43,-13,-13],[-45,-13,13]],
    [[-39,-29,-13],[-52,-26,9]],[[-30,-41,-13],[-54,-39,-3]],
    [[-27,-50,-13],[-54,-48,-11]],[[-27,-56,-13],[-54,-55,-12]]
  ];
  const cross=bends.map(([a,b])=>[a,b,[b[0]-.6,b[1],b[2]-.7],[a[0]-.6,a[1],a[2]-.7]]);
  for(let i=1;i<cross.length;i++)join(cross[i-1],cross[i],i===5?gold:rubber,'rubber');
  face(cross[0].slice().reverse(),black);
  face(cross.at(-1),paper);
}

function screwBox(kit){
  const {box,panel,face}=kit;
  // The four scored flaps hinge off the carton walls. The dark packing
  // below the screw heads keeps the hardware legible at raid distance.
  box(0,0,-4,67,57,22,0x60391f,2,'cloth');
  for(const s of sides){
    box(34*s,0,0,3,60,31,card,0,'cloth');
    box(0,29*s,0,66,3,31,0xce8844,0,'cloth');
    const fold=(p,q,dx,dy,dz)=>{
      const edge=[p,q,[q[0]+dx,q[1]+dy,q[2]+dz],[p[0]+dx,p[1]+dy,p[2]+dz]];
      const back=edge.map(([x,y,z])=>[x,y,z-1.4]);
      kit.join(back,edge,brass,'cloth');
      face(back.reverse(),card,'cloth');
      face(edge,paper,'cloth');
    };
    fold([34*s,27*s,15.6],[34*s,-27*s,15.6],s*16,0,s>0?7:-8);
    fold([-31*s,29*s,15.6],[31*s,29*s,15.6],0,s*13,s>0?10:-5);
  }
  box(0,-30.65,2,37,.55,13,0xf0d8a5);
  for(let k=0;k<8;k++){
    const x=-13+k*3.6,w=k%3?.5:1;
    face([[x-w,-31,-2],[x+w,-31,-2],[x+w,-31,6],[x-w,-31,6]],iron);
  }
  // Thread crests and flared heads are actual profile changes. Keep the
  // axes irregular, like fasteners tossed into a half-used box.
  for(const [x,y,z,a] of [[-16,16,10.2,.18],[14,14,10.3,2.93],
    [-18,-11,10.6,4.3],[10,-14,10.8,-.37],[0,1,15.1,.73]]){
    const profile=[[-14,.35,iron],[-10,2.55,chrome]];
    for(let i=-9;i<6;i+=4)profile.push([i,2,iron],[i+1,2.65,chrome]);
    profile.push([7,2.2,iron],[8,2.2,chrome],[11,5,chrome],[13,5,iron]);
    turn(kit,x,y,z,a,6,profile);
  }
  for(const [x,y] of [[-23,3],[20,0],[-3,-17]]){
    panel(disc(x,y,5.5,8),10,7,chrome,.95,'satin');
    box(x,y,13.6,7,1.5,.4,black);
    box(x,y,13.7,1.5,7,.4,black);
  }
}

function fuelHose(kit){
  const {face}=kit;
  // One continuous descending coil. Elliptical turns overlap in plan but
  // have real separation in depth, with an open centre all the way through.
  const count=46, rx=44, ry=29, radius=5.8;
  const points=i=>{
    const t=-Math.PI/2+tau*2*i/count;
    return [rx*Math.cos(t),ry*Math.sin(t),4*radius*(.5-i/count)];
  };
  let prior;
  for(let i=0;i<=count;i++){
    const [x,y,z]=points(i);
    const normal=Math.atan2(y/(ry*ry),x/(rx*rx));
    const section=ring(8,t=>[x-radius*Math.cos(normal)*Math.cos(t),
      y-radius*Math.sin(normal)*Math.cos(t),z+radius*Math.sin(t)]);
    if(prior){
      for(let k=0;k<8;k++){
        const j=(k+1)%8;
        const mark=k===1 && (i%8===2||i%8===3);
        face([prior[k],prior[j],section[j],section[k]],mark?0xb49059:k===2?0x424951:rubber,'rubber');
      }
    }
    prior=section;
  }
  // Faceted compression nuts and darker valve bores on opposite turns.
  for(const side of sides){
    turn(kit,0,-ry,-2*radius*side,side>0?0:Math.PI,8,[
      [-.6,5.8,black],[1,7,iron],[3,7,chrome],[4,6,brass],[8,6,gold],
      [9,7.1,brass],[11,7.1,gold],[12,6,brass],[13,7.5,gold],
      [20,7.5,0xc68536],[21,6,gold],[21,4.5,gold],[20.4,4.1,black]
    ]);
  }
}

function pliers(kit){
  const {box,panel,tape}=kit;
  // Mirror the forged halves but let each keep its own wear and colour.
  for(const s of sides){
    const poly=(points,z,depth,c,bevel,m='satin')=>{
      const p=points.map(([x,y])=>[s*x,y]);
      panel(s>0?p:p.reverse(),z,depth,c,bevel,m);
    };
    const paint=s>0?0xc93226:red;
    poly([[0,13],[8,13],[12,22],[9,34],[6,46],[1.6,46]],0,10,iron,1.25);
    poly([[2.6,29],[8,31],[5.4,45],[2.8,45]],5,1.2,chrome,.32);
    for(let i=0;i<4;i++)tape(s*2.6,32+i*3,s*5.2,33+i*3,5.8,.9,.55,graphite);
    poly([[-2,11],[10,-7],[15,-5],[10,11],[7,17]],s*.5,8,iron,1);
    // Drop-forged shoulders, flared safety stops, moulded grips.
    poly([[6,-6],[15,-8],[21,-36],[19,-49],[11,-50],[8,-32]].reverse(),0,11,paint,2,'rubber');
    tape(5*s,-6,16*s,-8,.4,4.2,12.7,paint,'rubber');
    poly([[15,-36],[18,-43],[19,-34],[15,-15],[12,-15]],5.5,1.8,black,.55,'rubber');
    for(let i=0;i<5;i++){
      const x=s*(13.8+.68*i),y=-19-i*3.6;
      tape(x-1.1*s,y+.3,x+1.1*s,y-.3,6.5,1.2,.7,iron,'rubber');
    }
  }
  panel(disc(0,14,10.8,12),.8,11.9,0x869394,1.5,'satin');
  panel(disc(0,14,6.9,12),6.5,1.5,graphite,.4);
  panel(disc(0,14,5.6,12),7.1,1.7,chrome,.6,'satin');
  tape(-2.8,12.7,2.8,15.3,8,1.2,.5,iron);
  // Let the head point to the right, as on the inventory tile.
  const c=Math.cos(.29),s=Math.sin(.29);
  for(const p of new Set(kit.faces.flatMap(f=>f.pts))){
    const [x,y]=p;p[0]=x*c+y*s;p[1]=y*c-x*s;
  }
}

export function toolPickup(id){
  const kit=equipmentTools();
  switch(id){
    case 'l-tape':tapeRoll(kit);break;
    case 'l-screws':screwBox(kit);break;
    case 'l-hose':fuelHose(kit);break;
    case 'l-pliers':pliers(kit);break;
    default:return null;
  }
  const points=[...new Set(kit.faces.flatMap(f=>f.pts))];
  for(let axis=0;axis<3;axis++){
    const values=points.map(p=>p[axis]);
    const mid=(Math.max(...values)+Math.min(...values))*.5;
    for(const p of points)p[axis]-=mid;
  }
  return kit.faces;
}
