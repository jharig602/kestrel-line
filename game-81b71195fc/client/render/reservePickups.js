// Floor art in local illustration coordinates. +Z is the broad face seen
// from the raid camera. The inventory retains its painted atlas tiles.
import {equipmentTools} from './equipment.js';

const ink=0x192126,rubber=0x32393e,iron=0x515d64,nickel=0x9eafb7,ice=0xdce7e8;
const shade=0x734019,bronze=0x9a5e20,amber=0xbf7b24,gold=0xedb33d,honey=0xffd469,light=0xffefad;
const tau=Math.PI*2;
const ring=(n,point)=>Array.from({length:n},(_,i)=>point(tau*i/n));
const circle=(x,y,r,n=10)=>ring(n,t=>[x+r*Math.cos(t),y+r*Math.sin(t)]);

// Make a turned profile with one continuous skin, including rolled rims,
// recessed fronts and tapering shoulders. No caps under adjacent bands.
export function turn({face,join},stations,n=16,x=0,y=0){
  let last;
  for(const [h,r,color,finish='satin'] of stations){
    const row=ring(n,t=>[x-r*Math.cos(t),h+y,r*Math.sin(t)]);
    if(last)join(last,row,color,finish);
    else face([...row].reverse(),color,finish);
    last=row;
  }
  face(last,stations.at(-1)[2],stations.at(-1)[3]||'satin');
}

// Narrow curved patches sit on the cylinder itself, not on a floating
// plane across it. Angles are measured from the near side of the casing.
function patch({face},r,a,b,low,high,color,material='polymer'){
  const at=(t,h)=>[r*Math.sin(t),h,r*Math.cos(t)];
  const n=Math.ceil((b-a)*4);
  for(let i=0;i<n;i++){
    const u=a+(b-a)*i/n,v=a+(b-a)*(i+1)/n;
    face([at(u,low),at(v,low),at(v,high),at(u,high)],color,material);
  }
}

function torch(kit){
  const {box,panel}=kit;
  // Blackened steel, a worn gold collar, a deep silver reflector and a
  // blue-white glint in the dead lamp. No emissive material or light.
  turn(kit,[[-54,11,ink],[-53,13.4,nickel],[-51,14,iron],[-45,14,rubber],
    [-44,13.7,nickel],[-42,12,ink],[-38,12,iron],[-37,11.6,ink],
    [4,11.6,rubber,'rubber'],[5,12.7,iron],[10,12.7,ink],[13,13.4,nickel],
    [21,18,iron],[22,18.5,ink],[24,18.5,bronze],[25,19.4,honey],
    [32,19.4,gold],[33,19.1,amber],[34,19.4,ink],[36,20.1,nickel],
    [42,20.1,iron],[43,20.7,rubber],[45,21.2,ink],[48,21.2,nickel],
    [49,20.1,ice],[49,17.7,iron],[47,17,ink],[46.5,16.6,ice],
    [40,11,nickel],[39,6.8,ice],[40.1,5,iron],[41,3.6,light,'glass']],16);
  for(let i=0;i<12;i++){
    const a=i*tau/12;
    patch(kit,11.76,a,a+.18,-35,2,iron,'rubber');
    patch(kit,14.13,a,a+.24,-51,-46,iron);
    patch(kit,20.27,a,a+.22,37,41,rubber);
  }
  box(0,-5,11,11.6,24,3.6,ink,3,'rubber');
  box(0,-3,13.2,7.8,13.5,2.9,iron,1.5);
  for(let i=0;i<3;i++)box(0,-6+i*3,14.8,6.5,1,1,nickel);
  panel(circle(0,-12,1.52,8),13.1,.72,0xb85627,.18);
  patch(kit,19.6,-.48,-.26,25.4,31.3,bronze);
}

function flare(kit){
  const red=0xc5241b,vermilion=0xe24523,oxide=0x79231e,brass=0xc87036;
  // Crushed base bead, faded paper sleeve and a knurled, closed cap.
  turn(kit,[[-50,10,oxide],[-49.2,12,brass],[-47.6,12.4,vermilion],
    [-45,12.4,oxide],[-44.5,12.2,red],[-33,12.2,oxide],[-32,12.8,vermilion],
    [-30.5,12.8,red],[-29.6,10.9,oxide],[-28,10.9,red],
    [28,10.9,red,'cloth'],[29,11.4,vermilion],[32,11.4,oxide],
    [33.2,12.3,red],[36,12.3,oxide],[36.8,12.9,nickel],[38,13.2,ice],
    [48,13.2,nickel],[50,11.6,ice],[50,8.8,iron],[49.3,8,nickel]],16);
  for(let j=0;j<20;j++)patch(kit,13.34,j*tau/20,j*tau/20+.111,38.6,48,iron,'satin');
  for(let j=0;j<6;j++)patch(kit,11.04,j*tau/6,j*tau/6+.36,-27,26,vermilion,'cloth');
  for(const h of [-26,22])patch(kit,11.21,-1.5,1.5,h,h+2.3,brass);
  patch(kit,11.33,-.68,.68,-11,15,oxide);
  patch(kit,11.52,-.55,.55,-9,13,0xf7c184);
  patch(kit,11.64,-.12,.12,1,10,oxide);
  patch(kit,11.64,-.12,.12,-5,-2,oxide);
  for(const [u,v,h] of [[-.88,15,5],[.27,-23,2],[.54,-19,4],[-.69,-14,3],[.88,10,5],[-.2,18,2]]){
    patch(kit,11.16,u,u+.17,v,v+h,brass);
    patch(kit,11.2,u+.05,u+.16,v+.45,v+h*.85,oxide);
  }
}

// The exposed sets follow the inventory silhouettes. Stagger the middle
// sample on the brass triplets, offset the second on the long silver pair.
function rounds(kit,id){
  const rifle=id==='545-hp'||id==='545-ap'||id==='556-ball',hp=id==='545-hp',wide=id==='762-ap';
  if(rifle){
    const ball=id==='556-ball',tip=ball?0xb06539:hp?0xd12c18:0x222b32;
    const shoulder=ball?0xf5a868:hp?0xe57536:0x6d777b;
    for(const x of [-24,0,24]){
      turn(kit,[[-46.2,4.2,honey],[-46,9,bronze],[-44.5,10.7,honey],[-42.2,10.7,amber],
        [-41.6,8.6,shade],[-39,8.6,bronze],[-38,10.55,honey],
        [3,10.1,gold],[9,7.2,honey],[15.3,7.2,amber],[16.8,6,shoulder],
        [24,5.9,tip],[34,3.6,tip],[ball?44:40,hp?1.68:.84,tip],[ball?43.5:39.5,hp?1.21:.48,ink]],14,x,x===0?(ball?13:7):0);
    }
  }else{
    const metal=wide?0xbaaea0:0xb7c9d4;
    for(const x of [-19,19]){
      // The blue heel stripe and the amber collar distinguish the two
      // silver sets even when a pickup occupies only a handful of pixels.
      const profile=[[-40.1,4.4,wide?gold:nickel],[-40.1,6.4,ink],[-40,15,iron],
        [-38,17.2,ice],[-35,17.2,metal],[-34,14.6,ink],[-32,14.6,iron],[-30,17.2,nickel]];
      if(wide)profile.push([6,16.5,metal],[12,16,amber],[13,14.8,honey],[14,14,ink],
        [24,13.6,0x383237],[36,10.2,0x312d32],[42,6.7,ink],[43,4.6,iron]);
      else profile.push([-27,17.1,metal],[-20,17,0x386d89],[10,16.4,metal],[12,16,ice],
        [13,14.8,iron],[14,14,ink],[19,14.1,rubber],[29,12.8,rubber],[34,10,0x474449],
        [36.6,6.8,iron],[37,4.7,nickel]);
      turn(kit,profile,16,x,wide&&x<0?7:0);
    }
  }
}

// A struck coin with a recessed field, cut outer edge and layered profile.
// Keep the eye, dark nose and two ear tips clear even on a very small tile.
function doge({panel,face,join,tape}){
  const rim=(r,z)=>ring(40,t=>[r*Math.cos(t),r*Math.sin(t),z]);
  let prev=rim(47,-5);
  face([...prev].reverse(),bronze,'satin');
  for(const [r,z,c] of [[50,-3,gold],[50,3,amber],[48,5.4,light],[45,5.4,gold],
    [44,4,bronze],[42,4,honey],[41,3,shade]]){
    const next=rim(r,z);
    join(prev,next,c,'satin');prev=next;
  }
  face(prev,amber,'satin');
  for(let i=0;i<32;i++){
    const a=tau*i/32;
    const pt=(r,b)=>[r*Math.cos(b),r*Math.sin(b),5.57];
    face([pt(45.2,a),pt(47.9,a),pt(47.9,a+.083),pt(45.2,a+.083)],light,'satin');
    const x=38.2*Math.cos(a),y=38.2*Math.sin(a);
    face(circle(x,y,.91,5).map(([u,v])=>[u,v,3.22]),honey,'satin');
  }
  const relief=(p,z,c)=>panel(p,(z+3)/2,z-3,c,0,'satin');
  relief([[-19,13],[-10,10],[-3,20],[-13,32],[-18,26]],6.2,bronze);
  relief([[-16,17],[-7,20],[-13,29]],6.7,light);
  relief([[-25,-9],[-9,-27],[9,-32],[23,-22],[31,-8],[29,9],[18,19],[-5,20],[-20,9]],6,bronze);
  relief([[-24,-4],[-4,-22],[16,-24],[27,-13],[26,8],[11,21],[-7,18],[-17,10]],7.5,gold);
  relief([[3,11],[20,6],[24,18],[22,30],[15,28]],8.8,honey);
  relief([[9,13],[18,9],[21,25]],9.4,bronze);
  relief([[-20,-13],[-7,-23],[5,-28],[17,-21],[19,-9],[7,1],[-11,-2]],8.2,honey);
  relief([[-31,-6],[-24,-13],[-9,-15],[6,-5],[-4,6],[-19,4],[-31,0]],9.3,light);
  relief([[-29,-6],[-24,-8],[-20,-2],[-23,2],[-31,1]],10.2,shade);
  relief([[-9,5],[-2,3],[5,8],[-3,9]],10.1,shade);
  relief([[-17,7],[-13,6],[-10,10],[-16,10]],9.8,shade);
  for(const [x,y] of [[-3,7],[-14,9],[-27,-1]])relief(circle(x,y,1.23,6),10.55,light);
  tape(-24,-10,-14,-11,9.63,1.55,.52,bronze,'satin');
  tape(-14,-11,-5,-7,9.63,1.55,.52,bronze,'satin');
  for(let j=0;j<3;j++)tape(4+3*j,-18+2*j,8+3*j,-15+2*j,8.24,1.35,.32,light,'satin');
}

function bar({face,join,tape,box}){
  const section=(x,y,d,z)=>[[-x+d,-y],[x-d,-y],[x,-y+d],[x,y-d],[x-d,y],[-x+d,y],[-x,y-d],[-x,-y+d]]
    .map(([u,v])=>[u,v,z]);
  const bottom=section(48,22,2,-14),edge=section(50,24,2,-11);
  const neck=section(45,19,2,10),top=section(43,17,1.5,12);
  face([...bottom].reverse(),bronze,'satin');
  join(bottom,edge,amber,'satin');join(edge,neck,gold,'satin');join(neck,top,light,'satin',true);
  face(top,honey,'satin');
  // Double-edge treasury die, three punches and the broken serial below.
  for(const s of [-1,1]){
    tape(-38,s*13,38,s*13,12.2,.91,.34,amber);
    tape(s*38,-13,s*38,13,12.2,.91,.34,amber);
  }
  const coin=(r,z,c)=>face(circle(-23,0,r,18).map(([x,y])=>[x,y,z]),c,'satin');
  coin(11,12.31,bronze);coin(9.55,12.48,gold);
  for(const x of [-27,-23,-19]){
    const y=x===-23?7:4;
    face([[x-2.1,-2,12.61],[x+2.1,-2,12.61],[x,y,12.61]],shade,'satin');
  }
  box(-23,-4,12.6,11,1.6,.4,bronze);
  for(const x of [-3,11,25]){
    for(const y of [-5,1,8])box(x,y,12.37,10,2,.59,bronze);
    box(x-4,4.5,12.37,2,5,.59,bronze);box(x+4,-2,12.37,2,4,.59,bronze);
    box(x+4,4.5,12.37,2,5,.59,bronze);
  }
  for(let i=0;i<13;i++)box(-6+3*i,-9,12.3,i%3?1.1:2,2,.41,amber);
}

export function reservePickup(id){
  const kit=equipmentTools();
  let rotation=0,tilt=0;
  switch(id){
    case 'l-torch':torch(kit);rotation=-2.17;tilt=.092;break;
    case 'l-flare':flare(kit);rotation=.12;break;
    case 'l-goldbar':bar(kit);rotation=-.51;break;
    case 'l-doge':doge(kit);break;
    case '556-ball':case '545-hp':case '545-ap':case '762-ap':case '9mm-steel':rounds(kit,id);break;
    default:return null;
  }
  return centrePickup(kit,rotation,tilt);
}

export function centrePickup(kit,rotation=0,tilt=0){
  // Tilt the torch onto its wider front bezel. Transform shared corners
  // only once, then centre the mesh for the common floor placement path.
  const points=[...new Set(kit.faces.flatMap(f=>f.pts))];
  const s=Math.sin(rotation),c=Math.cos(rotation),u=Math.sin(tilt),v=Math.cos(tilt);
  for(const p of points){
    const [x,y,z]=p,dy=y*v-z*u;
    p[0]=x*c+dy*s;p[1]=dy*c-x*s;p[2]=y*u+z*v;
  }
  for(let axis=0;axis<3;axis++){
    const values=points.map(p=>p[axis]);
    const mid=(Math.min(...values)+Math.max(...values))/2;
    for(const p of points)p[axis]-=mid;
  }
  return kit.faces;
}
