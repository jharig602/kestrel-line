// Floor miniatures in the armory frame. Painted details sit just above +Z,
// with bevels on the actual castings rather than around every printed mark.
import {equipmentTools} from './equipment.js';

const ink=0x172329, rubber=0x31373a, steel=0x78898c, chrome=0xc3ceca;
const ironBlue=0x3e535c;
const yellow=0xeeb63a, orange=0xe77329, olive=0x666936, moss=0x404d31;
const cream=0xf5e7bf, brass=0xcb923e, navy=0x285a92;
const sides=[-1,1], tau=Math.PI*2;
const ring=(n,p)=>Array.from({length:n},(_,i)=>p(i*tau/n));
const disc=(x,y,r,n=10)=>ring(n,t=>[x+r*Math.cos(t),y+r*Math.sin(t)]);

function studio(){
  const kit=equipmentTools(),{face,join,panel}=kit;
  function plate(x,y,w,h,z,c){
    face([[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[x+u*w/2,y+v*h/2,z]),c);
  }
  function boss(x,y,r,z,c,n=8){
    panel(disc(x,y,r,n),z,r*.55,c,r*.15,'satin');
  }
  // A continuous annulus, including its inside wall.
  function loop(x,y,z,r,bore,d,c,n=12){
    const path=[[r,-d],[r,d*.36],[r-.6,d],[bore+.6,d],[bore,d*.36],[bore,-d]];
    const sections=path.map(([radius,h])=>disc(x,y,radius,n).map(([a,b])=>[a,b,z+h]));
    for(let i=0;i<sections.length;i++)join(sections[i],sections[(i+1)%sections.length],c,'satin',i===1||i===3);
  }
  // Turn a casting along X, or along Y when upright. The last station of
  // each section carries its finish, so adjacent collars share their rim.
  function casting(offset,n,profile,upright=false){
    let last;
    for(const [axis,r,c] of profile){
      const rim=ring(n,t=>upright?[-r*Math.cos(t),axis,r*Math.sin(t)]:
        [axis,offset+r*Math.cos(t),r*Math.sin(t)]);
      if(last)join(last,rim,c,'satin');
      else face([...rim].reverse(),c,'satin');
      last=rim;
    }
    face(last,profile.at(-1)[2],'satin');
  }
  return {...kit,plate,boss,loop,casting};
}

function wrench({panel,loop,box,tape,plate}){
  // Orange shank, hanging eye and a sliding jaw with a knurled adjuster.
  loop(0,-39,0,10,5.1,5.5,steel,14);
  panel([[-7,-33],[7,-33],[7,4],[6,16],[-6,16],[-7,4]],0,11,orange,1.6,'rubber');
  box(0,-11,5.4,8,34,1.6,0x9e411c,2);
  plate(0,-11,3,26,6.4,yellow);
  panel([[-10,7],[8,7],[17,19],[16,29],[-13,31],[-16,20]],0,13,steel,1.6,'satin');
  panel([[8,24],[17,22],[18,39],[14,48],[9,50],[7,44]],0,12,chrome,1.2,'satin');
  panel([[-17,24],[-5,25],[-6,42],[-12,43],[-18,33]],0,12,chrome,1.1,'satin');
  box(0,26,6.4,31,5,2,rubber,1);
  box(0,17,6.4,18,9,1.8,ink,2);
  box(0,17,7.6,13,6,2.7,steel,1);
  for(let i=-2;i<=2;i++)tape(i*2.7-1,14,i*2.7+1,20,9,1.3,.7,chrome);
  for(let i=-3;i<=3;i++)plate(i*3.7,26,1,i%2?2:3,7.6,cream);
}

function drill({box,panel,casting,plate,tape}){
  // Stepped metal chuck, clutch cuff, split moulding and battery shoe.
  casting(26,12,[[-50,3,steel],[-46,5,chrome],[-42,5,steel],[-39,9,ink],
    [-29,11,rubber],[-26,11,steel],[-25,13,ink],[-17,13,rubber],
    [-16,14,steel],[-14,14,chrome],[-12,15,yellow],[30,15,yellow],
    [34,14,orange],[38,14,rubber],[43,10,ink]]);
  panel([[-1,-32],[19,-34],[18,-10],[12,18],[-10,16],[-9,8]],0,21,yellow,3);
  panel([[1,-27],[15,-28],[14,-9],[9,5],[-5,5]],10,3,ink,1,'rubber');
  for(let i=0;i<5;i++)tape(-1+i*1.45,1-i*5,8+i,-1-i*5,11.7,1.7,.7,steel);
  box(-11,5,0,9,13,17,rubber,2);
  box(9,-37,0,49,19,28,ink,4,'rubber');
  box(9,-30,0,50,7,29,yellow,2);
  box(-10,-38,13,9,6,4,orange,1);
  for(let i=0;i<3;i++)plate(13+i*4,-39,2.5,4,14.2,i===2?steel:0x68c495);
  box(4,26,14.8,26,13,2.1,ink,2);
  for(let i=0;i<3;i++)tape(-5+i*5,22,-1+i*5,30,16,2.8,.8,yellow);
  for(let i=0;i<4;i++)tape(21,21+i*3,30,21+i*3,14.9,1.5,.8,rubber);
}

function repairRoll({box,tape,panel,boss,plate}){
  // Unrolled waxed canvas. Tools disappear into separately stitched pockets.
  box(0,0,-3,100,62,9,moss,5,'cloth');
  box(0,1,1,95,57,3,olive,3,'cloth');
  for(const s of sides){
    boss(43*s,24,3.3,2.7,brass);boss(43*s,24,1.6,3.5,ink);
    box(s*45,-7,3,5,41,5,0x75532e,1,'cloth');
  }
  for(const [i,x] of [-31,-15,1,17,33].entries()){
    const y=[16,21,13,20,15][i];
    box(x,y/2-1,5,5,y+8,4,chrome,1,'satin');
    if(i===1||i===4){
      box(x,y,5,9,10,6,i===1?orange:rubber,2,'rubber');
      plate(x,y,2,7,8.2,cream);
    }else{
      for(const s of sides)tape(x+s,y-3,x+s*4,y+6,5,3.6,4.5,chrome,'satin');
    }
    panel([[x-7,-24],[x+7,-24],[x+7,-1],[x-7,2]],6,6,i%2?0x848449:0x929454,1,'cloth');
    for(let j=0;j<4;j++)plate(x-5,-5-j*4.8,1.1,2.7,9.15,cream);
  }
  box(0,-25,7,86,6,5,0x68482f,1,'cloth');
  box(-8,-25,10,13,9,2,brass,1);
  plate(-8,-25,9,5,11.1,ink);
}

function circuit({box,boss,plate,face}){
  const green=0x176656,trace=0x92b172;
  box(0,3,-2,100,71,6,green,3);
  box(-7,-35,-2,70,8,5.6,0x205044,1);
  for(let i=0;i<15;i++)plate(-39+i*4.6,-34,3.4,8,1,yellow);
  for(const x of [-44,44])for(const y of [-26,32]){
    boss(x,y,3.3,1.2,brass);face(disc(x,y,1.9,8).map(([a,b])=>[a,b,2.25]),ink);
  }
  // Paired copper traces around an exposed controller and two RAM banks.
  for(let i=0;i<6;i++){
    plate(-25+i*5,-19,1.6,21,1.12,trace);
    plate(-36,19-i*5,22,1.5,1.13,trace);
    plate(14,18-i*5,22,1.4,1.12,trace);
    plate(20+i*3.2,-17,1.4,15,1.15,trace);
  }
  box(-10,6,3,35,34,4,ink,2);
  box(-10,6,5.5,26,26,3,steel,2,'satin');
  box(-10,6,7,18,18,2,0x27404b,1);
  for(let i=-3;i<=3;i++)for(const s of sides){
    plate(-10+i*4,6+s*17,2.4,5,5.1,chrome);
    plate(-10+s*17,6+i*4,5,2.4,5.1,chrome);
  }
  for(const y of [14,-5]){
    box(30,y,3,21,13,5,ink,1);
    for(let i=0;i<4;i++)plate(22+i*5,y,2.6,16,2.8,chrome);
    plate(30,y,11,2,5.7,steel);
  }
  for(const x of [-34,-25,-16,-7,2])box(x,31,3,6,6,6,0xac7643,1);
  for(const y of [-15,-4,7,18])boss(-38,y,4.5,2,chrome);
}

function motor({casting,box,boss,plate}){
  // Serrated cooling jacket, output spindle and bolted service cover.
  const fins=[];
  for(let x=-13;x<27;x+=7)
    fins.push([x-2,21,ironBlue],[x-1,24,steel],[x+1,24,chrome],[x+2,21,steel]);
  casting(0,12,[[-50,5,steel],[-47,6,chrome],[-34,6,steel],[-34,10,ink],
    [-30,11,chrome],[-28,19,ironBlue],[-22,24,steel],[-18,24,rubber],
    [-17,21,ink],...fins,[27,21,ironBlue],[28,24,steel],[34,24,ironBlue],
    [36,23,ink],[44,22,steel],[48,19,ironBlue],[49,14,ink]]);
  for(const side of sides){
    box(side*20+5,-25,0,17,7,33,ironBlue);
    box(side*20+5,-28,0,22,4,35,steel);
  }
  box(5,21,7,31,17,23,ironBlue,3);
  box(5,24,18,31,14,5,steel,2);
  box(3,8,22,26,19,5,ink,2);
  plate(3,8,20,14,24.6,brass);
  for(let i=0;i<3;i++)plate(3,12-i*4,14-i,1.4,24.8,ink);
  for(const x of [-6,16])boss(x,24,2,20.8,chrome,6);
}

function fieldProp({casting,box,loop,boss,tape,join,face},smoke){
  // Two exterior silhouettes, matching the white band and the olive
  // checker pattern on the inventory tiles. No interaction or simulation.
  if(smoke){
    casting(0,16,[[-49,19,steel],[-48,22,chrome],[-44,22,steel],
      [-43,21,olive],[-23,21,cream],[-4,21,0x467e77],[26,21,cream],
      [27,22,chrome],[30,22,steel],[32,16,olive],[34,9,ink]],true);
  }else{
    const body=[[-48,11],[-44,17],[-32,22],[-16,25],[1,25],[15,21],[25,15],[28,10]];
    casting(0,12,body.map(([y,r])=>[y,r,moss]),true);
    // Narrow shadow lines remain visible between the raised cast panels.
    for(let k=1;k<body.length-2;k++){
      const [y,r]=body[k],[v,s]=body[k+1];
      for(let i=0;i<10;i++){
        const patch=(a,b,off,inset)=>{
          const t=i*tau/10+inset;
          const u=(i+1)*tau/10-inset;
          return [[t,y+a,r+off],[u,y+a,r+off],[u,v-b,s+off],[t,v-b,s+off]]
            .map(([theta,height,radius])=>[-radius*Math.cos(theta),height,radius*Math.sin(theta)]);
        };
        const rim=patch(.6,.6,.9,.027), top=patch(1.55,1.55,2.3,.069);
        join(rim,top,moss,'satin');
        face(top,(i+k)%3?olive:0x77783e);
      }
    }
    casting(0,12,[[26,11,brass],[29,11,steel],[31,8,ironBlue],[35,8,steel]],true);
  }
  if(smoke){
    box(0,11,21,18,15,1,ink);
    for(let i=0;i<3;i++)box(0,15-i*4,21.8,14-i*3,1.7,1,cream);
  }else box(0,28,11,14,4,1,0xea9b3a);
  box(0,38,0,23,10,16,steel,2,'satin');
  box(5,44,3,26,5,14,rubber,2);
  tape(14,44,26,29,2,5,9,steel);
  tape(26,30,29,-7,2,5,9,steel);
  boss(6,39,4,8,brass);
  loop(19,33,12,12,9,1.7,chrome,16);
}

function carton({box,plate,face,tape},slug){
  const color=slug?navy:yellow, accent=slug?cream:ink;
  // Closed factory cartons. A narrow navy drawer and a broad yellow
  // tuck box can be distinguished even when the printing is too small.
  if(slug){
    box(0,0,-.5,100,55,31,cream,2,'cloth');
    box(-4,0,0,92,58,34,color,3,'cloth');
    box(41,0,16.8,11,21,2,0x4294bd,2);
    plate(0,19,80,4,17.3,cream);
    plate(-3,-18,85,5,17.3,0x58a7ca);
    face(disc(18,1,12,12).map(([x,y])=>[x,y,17.25]),cream);
    face(disc(18,1,8,12).map(([x,y])=>[x,y,17.45]),navy);
    face(disc(18,1,4,10).map(([x,y])=>[x,y,17.6]),yellow);
  }else{
    box(0,-3,0,83,94,38,color,4,'cloth');
    box(0,40,0,84,18,39,orange,2,'cloth');
    box(0,32,19.5,26,11,2,ink,1);
    plate(0,-27,77,17,19.25,accent);
    for(let i=-2;i<=2;i++)tape(i*13-3,-32,i*13+3,-22,19.6,4,.5,yellow);
    for(const [x,y] of [[21,6],...disc(21,6,10,6)])
      face(disc(x,y,3.4,8).map(([u,v])=>[u,v,19.45]),ink);
  }
  const z=slug?17.4:19.4,y=slug?0:5;
  const bars=[[0,11,11,3.8],[6,5.5,3.8,7],[6,-5.5,3.8,7],
    [0,-11,11,3.8],[-6,-5.5,3.8,7],[-6,5.5,3.8,7],[0,0,11,3.8]];
  for(const [i,digit] of (slug?['12','01643']:['01643','012345']).entries())
    for(const k of digit){
      const [u,v,w,h]=bars[k];
      plate(-28+i*19+u,y+v,w,h,z,accent);
    }
}

export function yardPickup(id){
  const kit=studio();
  switch(id){
    case 'l-wrench':wrench(kit);break;
    case 'l-drill':drill(kit);break;
    case 'l-repairkit':repairRoll(kit);break;
    case 'l-circuit':circuit(kit);break;
    case 'l-motor':motor(kit);break;
    case 'g-smoke':case 'g-frag':fieldProp(kit,id==='g-smoke');break;
    case '20g-buck':case '12g-slug':carton(kit,id==='12g-slug');break;
    default:return null;
  }
  const points=[...new Set(kit.faces.flatMap(f=>f.pts))];
  let span=0;
  for(let axis=0;axis<3;axis++){
    const coords=points.map(p=>p[axis]);
    const low=Math.min(...coords),high=Math.max(...coords),center=(high+low)/2;
    if(axis<2)span=Math.max(span,high-low);
    for(const p of points)p[axis]-=center;
  }
  for(const p of points)for(let i=0;i<3;i++)p[i]*=100/span;
  return kit.faces;
}
