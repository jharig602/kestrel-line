// Scout equipment in armory coordinates. X points towards the inspection
// camera on the nose, Y is up and the two belts run along opposite Z sides.
import {mill} from './surveyFittings.js';

const ink=0x131a20,tyre=0x232b30,blue=0x355463,alloy=0x6a8188,trim=0xb6c1b8;
const aqua=0x48bcbd,orange=0xdc8332,cream=0xd6c4a0,sides=[-1,1];
const scoutModels={'d-moth':moth,'d-badger':badger};
export const scoutPickup=id=>Object.hasOwn(scoutModels,id);

const strikeModels={'d-moth-strike':moth,'d-badger-strike':badger};
export const remotePickup=id=>scoutPickup(id)||Object.hasOwn(strikeModels,id);

export function scoutBody(t,id){
  const {turn}=mill(t);
  const strike=Object.hasOwn(strikeModels,id);
  const model=strike?strikeModels[id]:scoutModels[id];
  model(t,turn,strike);
  return t.faces;
}
function camera(turn,x,y,r){
  turn([[x,r],[x+3,r,tyre],[x+4,r*.92,alloy],[x+7,r*.92,blue],
    [x+8,r,trim],[x+10,r,ink],[x+10,r*.75,aqua],[x+9,r*.69,ink]],
    {y,n:12,lenses:{1:[0x429bbc,r*.69]}});
}

// Rotate the local spar about its root. The rotor and its guard remain
// horizontal, even when the spar is offset from the fuselage.
function sweep(t,x,z,angle,build){
  const start=t.faces.length,c=Math.cos(angle),s=Math.sin(angle);
  build();
  const moved=new Set();
  for(let i=start;i<t.faces.length;i++)for(const p of t.faces[i].pts){
    if(moved.has(p))continue;
    moved.add(p);
    const [u,,v]=p;
    p[0]=x+u*c-v*s;p[2]=z+u*s+v*c;
  }
}

function moth(t,turn,strike){
  const {panel,box,tube}=t;
  panel([[-28,-5],[-21,-10],[21,-10],[28,-4],[22,6],[-23,7]],23,blue,0,false,'satin');
  panel([[-25,5],[22,5],[14,10],[-16,11]],19,trim);
  box(-13,10,23,1.5,14,ink);
  for(let j=0;j<4;j++)box(-10+j*5,11,2.2,1.1,11,blue);
  const signal=strike?0xff7627:aqua;
  box(-23,6.7,6,2,17,signal);
  box(12,8.1,6,2.5,17,signal);
  if(strike){
    // Raised safety-orange dorsal fairing with two graphite retainers.
    panel([[-23,10],[-17,16],[9,16],[17,11],[17,10]],19,signal);
    for(const x of [-14,4])box(x,9,3.1,7.8,20,ink);
    box(-8,16,9,1,11,tyre);
    box(-5,17,2,1,6,cream);
    for(const s of sides){
      panel([[-19,-6],[-13,-12],[12,-12],[22,-5],[18,2],[-14,2]],5,tyre,12*s);
      box(-12,-7,21,6.5,1,signal,14.6*s);
      for(const x of [-7,-2,3])box(x,-6,2,4.5,1,ink,s*15.3);
    }
  }
  box(-28,1,4,3,23,ink);
  camera(turn,23,-3,7);
  for(const s of sides){
    tube(-19,-13.5,39,1.5,tyre,s*10);
    for(const k of sides)box(k*13-1.7,-14,3.4,7,3.5,alloy,s*10);
    box(-16,-5,24,5,2,ink,s*11.6);
    box(-15,-4.2,7,3,2,aqua,s*12.3);
    for(let i=0;i<3;i++)box(-5+i*4,-4.3,1.6,3.5,1,alloy,s*12.7);
    for(const k of sides){
      const x=k*41,z=s*32;
      sweep(t,14*k,8*s,Math.atan2(24*s,27*k),()=>{
        panel([[-3,-3],[5,-5],[36,1],[37,5],[7,4.7],[-3,3]],7,blue);
        panel([[9,2],[29,4.1],[30,5.5],[10,4]],5,alloy);
        box(29,1,5,4,7.3,strike?signal:k<0?orange:aqua);
      });
      turn([[-2,4],[-1,5,alloy],[6,5,ink],[7,4.8,signal],[9,2,tyre],[12,1.6,alloy]],
        {x,z,axis:1,n:8});
      turn([[6,18],[10,18,blue],[10.5,17.2,strike?signal:trim],[6,17.2,tyre]],{x,z,axis:1,n:16,ends:false});
      // Bridge the motor to the protective ring below the moving blades.
      box(x-18,6,36,1,1.6,alloy,z);
      sweep(t,x,z,.6*k*s,()=>{
        for(const h of sides){
          panel([[0,8],[14*h,8.6],[16*h,9.3],[12*h,10.6],[0,9.8]],4.1,tyre);
          box(h*13-1,9.9,2,.8,4.2,h>0?signal:trim);
        }
      });
    }
  }
}

function badger(t,turn,strike){
  const {panel,box,stud}=t;
  panel([[-36,4],[-29,-13],[27,-13],[37,-2],[32,8],[-32,8]],31,blue,0,false,'satin');
  panel([[-33,6],[33,6],[28,11],[-25,11]],37,alloy);
  box(-29,10,36,3,26,tyre);
  box(-26,12,31,2,21,orange);
  for(let i=0;i<5;i++)box(-23+5*i,13,3,1.5,14,ink);
  // The pivot sits forward of the battery hatch on a two-step collar.
  turn([[10,12],[12,12,ink],[14,9,alloy]],{axis:1,x:21,n:10});
  panel([[12,14],[16,11],[33,11],[36,21],[30,26],[15,25]],18,blue);
  camera(turn,32,18,7.6);
  box(17,24,12,3,16,strike?0xff7627:aqua);
  if(strike){
    // Broader high-visibility rear shell, recessed black grille and rails.
    panel([[-32,10],[-26,19],[2,19],[9,14],[9,10]],29,0xe36821);
    box(-22,18,20,2,18,tyre);
    for(let i=0;i<4;i++)box(-21+i*5,20,2,1,14,alloy);
    for(const s of sides){
      box(-30,7,35,5,14,ink,20*s);
      panel([[-30,11],[-26,15],[-2,15],[4,11]],13,0xff7627,20*s);
      box(-22,12,3,4,14.3,tyre,20*s);
      box(-9,12,3,4,14.3,tyre,20*s);
      box(25,-2,14,4,12,orange,18*s);
    }
  }
  turn([[8,3],[16,3,ink],[18,1.1,alloy],[32,1.1,tyre],[33,2,trim],[35,2,orange]],
    {axis:1,x:-31,z:10,n:6});
  for(const side of sides){
    const z=side*20;
    panel([[-39,-13],[-32,-21],[30,-21],[39,-12],[39,-3],[31,5],[-31,5],[-39,-3]],12,tyre,z,false,'rubber');
    for(let j=-4;j<=4;j++){
      box(j*7-2,-23,4,3,13,ink,z);
      box(j*7-2,4,4,2,13,ink,z);
    }
    box(-33,5,65,2,14,blue,z);
    box(-26,6,16,1.8,14.2,orange,z);
    for(const x of [-35,30])box(x,-16,5,12,12.6,ink,z);
    box(34,-3,4,5,6,cream,side*9);
    for(let j=0;j<4;j++)box(-5+j*6,6,3,1.7,14.5,alloy,side*20);
    box(21,16,10,4,1.5,ink,side*9);
    box(22,17,5,2,1.8,orange,side*9);
  }
  for(const x of [-27,-9,9,27]){
    turn([[-27,7.9],[-25.5,8.3,alloy],[-24,8.3,blue]],{axis:2,x,y:-8,n:10,ends:blue,z:0});
    turn([[24,8.3],[25.5,8.3,blue],[27,7.9,alloy]],{axis:2,x,y:-8,n:10,ends:blue,z:0});
    stud(x,-8,27.6,4.8,ink);
    stud(x,-8,28,2.9,x<0?alloy:orange);
  }
}

// The common loose arm transform lays a weapon on its side. Rotate each
// scout in the opposite direction so the skids and both tracks land flat.
// The inspection mesh and the lens centres stay in their native axes.
export function scoutFloor(faces){
  return faces.map(f=>({...f,pts:f.pts.map(([x,y,z])=>[x,-z,y]),
    round:f.round&&[-f.round[1],f.round[0],f.round[2]]}));
}
