// Depot miniatures are viewed from +Z. The printed faces are deliberately
// flat. The case rims, collars, cables and tabs have their own bevels.
import {equipmentTools} from './equipment.js';

const ink=0x19272e, graphite=0x364048, ivory=0xfae9be, kraft=0xb89361;
const gold=0xe8ac48, red=0xba3b32, copper=0xc66a36, alloy=0xb7c1bf;
const turn=Math.PI*2;
const circle=(x,y,r,n)=>Array.from({length:n},(_,i)=>{
  const t=turn*i/n;
  return [x+r*Math.cos(t),y+r*Math.sin(t)];
});

// Cross sections follow the bend, keeping the inside of the loop open.
// Reference Y for upright contact springs, Z for the low coils and seals.
function cable(kit,path,r,color,sides=6,closed=false,upright=false){
  const last=path.length-1;
  const rings=path.map(([x,y,z],i)=>{
    const a=path[i-1] || path[closed?last:0], b=path[i+1] || path[closed?0:last];
    const dx=b[0]-a[0], dy=b[1]-a[1], dz=b[2]-a[2];
    const len=Math.hypot(dx,dy,dz);
    const axis=upright?Math.hypot(dx,dz):Math.hypot(dx,dy);
    const [u,v,w]=upright?[dz/axis,0,-dx/axis]:[-dy/axis,dx/axis,0];
    return Array.from({length:sides},(_,k)=>{
      const angle=turn*k/sides, c=r*Math.cos(angle), s=r*Math.sin(angle)/len;
      return [x+c*u+s*(dy*w-dz*v),y+c*v+s*(dz*u-dx*w),z+c*w+s*(dx*v-dy*u)];
    });
  });
  for(let i=0;i<last;i++)kit.join(rings[i],rings[i+1],color,'satin');
  if(closed)kit.join(rings[last],rings[0],color,'satin');
  else{
    kit.face([...rings[0]].reverse(),color,'satin');
    kit.face(rings[last],color,'satin');
  }
}

function printing({face}){
  const mark=(points,z,c)=>face(points.map(([x,y])=>[x,y,z]),c);
  const rect=(x,y,w,h,z,c)=>mark([[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]],z,c);
  const stroke=(x,y,u,v,width,z,c)=>{
    const f=width*.5/Math.hypot(u-x,v-y), a=(y-v)*f,b=(u-x)*f;
    mark([[x-a,y-b],[u-a,v-b],[u+a,v+b],[x+a,y+b]],z,c);
  };
  // Die-cut numerals. Leave tiny breaks between bars for ink traps.
  function stamp(label,x,y,size,z,c){
    const segments=[[0,5,5.8,1.65],[3,2.5,1.65,3.1],[3,-2.5,1.65,3.1],
      [0,-5,5.8,1.65],[-3,-2.5,1.65,3.1],[-3,2.5,1.65,3.1],[0,0,5.8,1.65]];
    const glyphs=['012345','12','01643','01623','5612','05623','056432','012','0123456','012356'];
    const width=k=>k==='.'?3:9;
    let pen=x-[...label].reduce((sum,k)=>sum+width(k),0)*size/2;
    for(const k of label){
      const center=pen+width(k)*size/2;
      if(k==='.')rect(center,y-5*size,1.8*size,1.8*size,z,c);
      else for(const i of glyphs[k]){
        const [a,b,w,h]=segments[i];
        rect(center+a*size,y+b*size,w*size,h*size,z,c);
      }
      pen+=width(k)*size;
    }
  }
  return {rect,stroke,stamp,mark};
}

function packageModel(id,kit,print){
  const {box,panel}=kit,{rect,stroke,stamp,mark}=print;
  switch(id){
    case '545-standard': {
      // Kraft packet with folded ends, field-green belly band and lot slip.
      box(0,0,0,100,53,28,kraft,4,'cloth');
      for(const side of [-1,1]){
        const x=side*46;
        mark([[x,-23*side],[x,23*side],[side*30,0]],14.2,0xd0ae76);
        stroke(x,side*22,side*31,0,1.4,14.5,0x876341);
      }
      box(-2,0,.1,61,54,29.5,0x425845,1.5,'cloth');
      box(-3,2,15,52,33,1,ivory,.9);
      stamp('5.45',-3,4,1.45,15.75,ink);
      rect(-8,-9,36,2,15.8,0x55604a);
      rect(18,-9,4,2,15.8,red);
      for(let i=0;i<3;i++)rect(33+4*i,-12,2,9,14.8,ink);
      break;
    }
    case '12g-buck': {
      // Tall tuck carton, sealed with a brass-coloured rosette.
      box(0,-2,0,76,94,42,red,3,'cloth');
      box(0,43,.2,78,14,43,0x842e2a,2);
      box(0,35,21.5,26,10,2,0xe1a954,2);
      rect(0,-30,72,17,21.2,ink);
      rect(0,-18,72,3,21.3,gold);
      stamp('12',-13,8,2.95,21.4,ivory);
      panel(circle(20,6,12,12),21.45,1.4,gold,.45,'satin');
      for(const [x,y] of [[20,6],...circle(20,6,6.8,6)])mark(circle(x,y,2.25,7),22.4,ink);
      for(let i=-2;i<=2;i++)stroke(i*11-2,-34,i*11+2,-26,4,21.5,ivory);
      break;
    }
    case '9mm-ball': {
      // Sliding drawer, folded navy sleeve and contrasting paper pull.
      box(0,0,-.5,100,51,24,ivory,2);
      box(-5,0,0,90,55,27,0x214361,2.5);
      box(42,0,12.7,12,20,3,gold,2);
      rect(-33,0,25,51,13.7,0x39879e);
      stamp('9',-33,0,2.5,14,ivory);
      for(const x of [-5,15]){
        const points=[[x-7,-5],[x-7,10],[x,2],[x+7,10],[x+7,-5]];
        for(let i=1;i<points.length;i++)stroke(...points[i-1],...points[i],3.7,13.75+.04*i,ivory);
      }
      rect(6,-13,40,3,13.8,gold);
      for(let i=0;i<5;i++)rect(-11+i*6,-20,i%2?2:4,4,13.8,alloy);
      break;
    }
    case '762-standard': {
      // Rolled-edge transit tin with a recessed lid and folding catch.
      const enamel=0x345652;
      box(0,0,-2,97,63,34,0x233f3e,6);
      box(0,0,14,100,66,8,alloy,7,'satin');
      box(0,0,17,96,62,5,enamel,6);
      for(const side of [-1,1]){
        box(0,side*23,20,76,5,3,0x658174,2);
        box(side*43,0,19,5,33,4,0x698c80,2);
      }
      rect(-4,0,65,30,19.8,0xd18a42);
      stamp('7.62',-4,1,1.85,20.05,ink);
      box(0,-30,19,20,11,5,graphite,2);
      box(0,-30,21,14,6,3,alloy,1,'satin');
      break;
    }
  }
}

function seal(kit,{stamp,rect}){
  // Crimped lead, a stamped serial and a continuous bent wire bail.
  const {panel,box}=kit;
  cable(kit,[[-17,-4,0],[-24,14,0],[-25,34,0],[-20,43,0],[-10,48,0],
    [11,49,0],[20,45,0],[24,36,0],[23,18,0],[16,-4,0]],2.7,0xb48b52,7);
  panel(circle(0,-17,33,20),0,14,0x879392,3.4,'satin');
  panel(circle(0,-17,26,20),6.9,2,graphite,.8);
  panel(circle(0,-17,23,16),7.9,1.8,0x9ba5a2,.65,'satin');
  box(0,-17,9,42,15,1.4,ink,1);
  stamp('4173',0,-17,1,10,gold);
  for(const side of [-1,1]){
    rect(0,-17+side*12,25,2,9.1,graphite);
    for(let i=-1;i<=1;i++)rect(i*5,-17+side*17,2,4,9.1,0x586765);
  }
}

function fuse(kit,{rect}){
  // Porcelain and nickel end sleeves turned around X. One corner of the
  // folded sports page still protrudes from beneath the fuse.
  const {face,join,panel}=kit;
  panel([[-35,-18],[26,-24],[40,7],[34,17],[-28,24]],-13,2,0xe0cea7,.6,'cloth');
  for(let i=0;i<3;i++)rect(-16,16+i*2,19-i*3,.9,-11.8,graphite);
  rect(14,-17,21,2.7,-11.8,red);
  rect(14,-20,18,1,-11.8,graphite);
  let prior;
  for(const [x,r,c] of [
    [-50,12,alloy],[-48,14,alloy],[-44,14,graphite],[-43,13,alloy],
    [-41,14,alloy],[-32,14,alloy],[-31,12,ink],[-28,12,ivory],
    [-26,13,ivory],[-22,13,ivory],[-21,12,0xcbbf9d],[-3,12,ivory],
    [3,12,0xda5c26],[21,12,ivory],[22,13,0xcbbf9d],[26,13,ivory],
    [28,12,ivory],[31,12,ivory],[32,14,ink],[41,14,alloy],[43,13,graphite],
    [44,14,alloy],[48,14,alloy],[50,12,alloy]
  ]){
    const ring=circle(0,0,r,16).map(([y,z])=>[x,y,z]);
    if(prior)join(prior,ring,c,'satin',r!==Math.hypot(prior[0][1],prior[0][2]));
    else face([...ring].reverse(),c,'satin');
    prior=ring;
  }
  face(prior,alloy,'satin');
}

function battery(kit,{rect,mark}){
  const {box}=kit;
  box(0,-11,0,70,77,47,0xe1ab37,6);
  box(0,-46.8,.15,71,7,48,graphite,2);
  box(0,23,0,72,19,49,ink,4,'rubber');
  box(0,15,0,73,4,50,graphite,1);
  for(const side of [-1,1]){
    const x=18*side;
    box(x,33,0,19,4,18,alloy,1,'satin');
    const coil=Array.from({length:25},(_,i)=>{
      const theta=turn*i/9, r=7-i*.124;
      return [x+r*Math.cos(theta),34+i*.63,r*Math.sin(theta)];
    });
    cable(kit,coil,1.55,alloy,6,false,true);
    rect(x,24,10,2.6,24.8,ivory);
    if(side>0)rect(x,24,2.6,10,24.9,ivory);
    rect(side*27,-15,3,49,23.8,0xbf7a29);
  }
  box(0,-14,23.6,42,45,1,0x223b4c,2);
  mark([[-13,-17],[1,-17],[12,5],[3,5]],24.35,gold);
  mark([[-11,-33],[13,-11],[-2,-11]],24.5,gold);
  rect(-12,-40,18,2,23.8,graphite);
  rect(14,-40,11,2,23.8,red);
}

function wires(kit,{rect}){
  // Three turns, slightly displaced in depth. The two ties enclose the
  // bundle rather than filling the centre with a solid cylinder.
  const {box}=kit;
  for(const [radius,depth,color] of [[44,-2,0xa64f2e],[36,-2,0xdf8446],[40,4,copper]]){
    const path=circle(0,0,radius,23).map(([x,y])=>[x-2,y*.79-.15*x,depth]);
    cable(kit,path,4.15,color,6,true);
  }
  for(const side of [-1,1]){
    box(-2,side*31,1,14,25,17,side<0?ivory:ink,3,'rubber');
    rect(-2,side*31,5,16,9.8,side<0?kraft:graphite);
  }
  cable(kit,[[24,23,4],[33,21,5],[40,23,6],[45,30,6]],3.2,0xa7422b);
  cable(kit,[[44,29,6],[48,36,6],[49,41,6]],1.7,0xffb560);
}

export function depotPickup(id){
  const kit=equipmentTools(),print=printing(kit);
  switch(id){
    case '545-standard':case '12g-buck':case '9mm-ball':case '762-standard':
      packageModel(id,kit,print);break;
    case 'l-seal':seal(kit,print);break;
    case 'l-fuse':fuse(kit,print);break;
    case 'l-battery':battery(kit,print);break;
    case 'l-wires':wires(kit,print);break;
    default:return null;
  }
  // Faces share ring vertices. Recenter each point exactly once.
  const points=[...new Set(kit.faces.flatMap(f=>f.pts))];
  for(let axis=0;axis<3;axis++){
    const values=points.map(p=>p[axis]);
    const mid=(Math.max(...values)+Math.min(...values))*.5;
    for(const p of points)p[axis]-=mid;
  }
  return kit.faces;
}
