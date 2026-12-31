// Display side +Z, with the long axis of the bottles along Y. The small
// labels, seams and lettering have their own faces in the pickup batch.
import {equipmentTools} from './equipment.js';

const zinc=0xc3caca, steel=0x6a7c82, shadow=0x293339, black=0x181f22, brass=0xc89552;
const linen=0xe6dcc4, cream=0xf9efd3, tan=0xb8885b, red=0xb7302b, wine=0x722326, gold=0xffbb3b;
const sides=[-1,1];
const models={
  'med-pills':pills, 'l-tin':stew, 'l-antibiotic':antibiotics, 'l-powder':powder,
  'med-field':fieldKit, 'l-flask':flask, 'l-cocoa':cocoa, 'med-dressings':dressings,
  'med-mend':bothy, 'med-pouch':walker
};
export function campPickup(id){
  if(!Object.hasOwn(models,id))return null;
  const k=equipmentTools();
  models[id](k);
  return k.faces;
}

// A closed spun vessel. Each section gives the height, radius, and finish
// up to that ring. Labels wrap the body at the same angular stations.
function vessel(k,profile,n=20){
  const arc=(i,y,r)=>[r*Math.sin(i*2*Math.PI/n),y,r*Math.cos(i*2*Math.PI/n)];
  let last;
  for(const [y,r,c,m='satin'] of profile){
    const ring=Array.from({length:n},(_,i)=>arc(i,y,r));
    if(last)k.join(last,ring,c,m);
    else k.face([...ring].reverse(),c,m);
    last=ring;
  }
  k.face(last,profile.at(-1)[2],'satin');
  return (start,end,y,h,r,c,m='satin')=>{
    for(let i=start;i<end;i++)
      k.face([arc(i,y,r),arc(i+1,y,r),arc(i+1,y+h,r),arc(i,y+h,r)],c,m);
  };
}

function cross(k,x,y,z,size,c){
  const a=size/3;
  k.box(x,y,z,size,a,1.5,c);
  for(const s of sides)k.box(x,y+s*a,z,a,a,1.5,c);
}
function ring(k,x,y,z,r,w,d,c,n=12){
  const circle=(radius,h)=>Array.from({length:n},(_,i)=>{
    const a=i*2*Math.PI/n;
    return [x+radius*Math.cos(a),y+radius*Math.sin(a),h];
  });
  const a=circle(r,z),b=circle(r,z+d),u=circle(r-w,z+d),v=circle(r-w,z);
  k.join(a,b,c,'satin');k.join(b,u,c,'satin',true);
  k.join(u,v,c,'satin');k.join(v,a,c,'satin');
}

function pills(k){
  const {box,join,face}=k;
  box(0,0,-5,100,55,3,steel,5,'satin');
  box(0,0,-3.5,99,54,2,zinc,5,'satin');
  // Eight domed scored tablets under individual pressed blisters.
  for(const x of [-36,-12,12,36])for(const y of [-12,12]){
    const rim=(r,z)=>Array.from({length:12},(_,i)=>[x+r*Math.cos(i*Math.PI/6),y+r*Math.sin(i*Math.PI/6),z]);
    const a=rim(11.1,-2.6),b=rim(10,-1),c=rim(9,2.7),d=rim(7,5.8);
    join(a,b,steel,'satin');join(b,c,0xdcd5c0,'satin');join(c,d,cream,'satin');
    face(d,0xfffae8);
    k.tape(x-4.5,y+4,x+4.5,y-4,5.9,1.05,.55,0xccbd9f);
  }
  for(let i=0;i<9;i++)box(0,-21+5.2*i,-2.4,.9,3,.5,steel);
}

function stew(k){
  const stripe=vessel(k,[[-49,32,steel],[-48,36,zinc],[-45,36,steel],[-44,34,zinc],
    [-39,34,steel],[-38,35,0xdeae51],[37,35,0x972c29],[39,34,brass],[44,34,steel],
    [45,36,brass],[48,36,0xe2b762],[49,32,brass],[48,31,0x946436],[47,30,0xd1a257]],20);
  for(const y of [-34,29])stripe(-10,10,y,3,35.25,cream);
  // Enamel bowl, vegetables and a pair of curling steam marks.
  stripe(-2,2,-21,16,35.45,cream);stripe(-3,3,-10,6,35.8,0xf4c979);
  stripe(-1,1,-24,4,35.6,brass);
  stripe(-2,2,-5,4,35.9,0x944420);
  for(const [i,c] of [[-2,0x659447],[-1,0xf59931],[0,0x739245],[1,0xedb752]])stripe(i,i+1,-3,6,36,c);
  for(const s of sides){
    k.tape(6*s,7,10*s,14,35.1,3,2.6,cream);
    k.tape(10*s,14,6*s,21,35.2,3,2.6,cream);
  }
  // Reorient the ring pull to lie flat against the rolled upper lid.
  const first=k.faces.length;
  ring(k,0,9,46.9,10,3,2.6,0xf1ca79);
  k.box(0,-3,48.4,10,11,2.5,0xd39e50);
  k.stud(0,-6,48,3.8,brass);
  const vertices=new Set(k.faces.slice(first).flatMap(f=>f.pts));
  for(const p of vertices)[p[1],p[2]]=[p[2],-p[1]];
}

function antibiotics(k){
  const amber=0x9d5119;
  const stripe=vessel(k,[[-49,20,0x6c361c],[-47,26,amber],[-43,28,0xc57822],
    [-26,28,0x955118],[-25,28.5,cream],[15,28.5,0x366b51],[16,28,cream],
    [23,28,0xba681f],[30,21,amber],[33,21,0x703323],[34,25,0xd0c8ac],
    [47,25,cream],[50,22,0xfffae7]],20);
  // White cap ribs and the small tablets visible below the pharmacy label.
  for(let i=0;i<20;i+=2)stripe(i,i+1,35,11,25.6,0xd8cbb1);
  stripe(-10,10,-25,3,28.9,cream);stripe(-10,10,12,3,28.9,cream);
  stripe(-2,2,-10,9,29.1,cream);stripe(-.5,.5,-18,25,29.2,cream);
  for(const i of [-4,-3,-2,1,2,3])stripe(i,i+1,-36+(i%3),5,28.3,0xffdfae);
  for(const s of sides)for(let j=0;j<3;j++)
    stripe(s*3,s*3+1,-16+7*j,2,29,0xc9d68e);
}

function powder(k){
  const {box,panel}=k;
  box(0,-7,0,69,80,41,0x8a2423,8,'satin');
  box(0,-7,16,62,69,13,0xbd352b,6,'satin');
  for(const y of [-46,32])box(0,y,0,72,6,45,0x9a7454,1,'satin');
  for(const s of sides)box(s*29,-6,21,1.6,56,2,0xe27147);
  box(-7,36,0,32,6,28,steel,3);
  box(-7,44,0,34,13,30,shadow,4,'rubber');
  for(let x=-19;x<=5;x+=4)box(x,44,15,2,10,1.5,black);
  // Stamped warning triangle set into the red enamel.
  panel([[-25,-28],[25,-28],[0,16]],22.6,1.8,shadow,.6);
  panel([[-21,-26],[21,-26],[0,12]],23.6,1.5,gold,.4);
  panel([[-8,-17],[0,-21],[7,-16],[3,-9],[-2,-3]],24.6,1,black);
  panel([[-3,-20],[3,-20],[1,-12]],25.3,.7,0xee7731);
}

function flask(k){
  const stripe=vessel(k,[[-50,13,shadow],[-48,17,steel],[-44,17,shadow],[-43,16,zinc],
    [18,16,0x93a4aa],[21,17,steel],[23,17,zinc],[24,15,shadow],[26,16,wine],
    [44,16,red],[48,14,0xcd4b36],[50,11,0x912b23]],24);
  stripe(-12,12,27,2,16.2,0xe06d4e);
  // A flattened corner dent in the red cup and a polished longitudinal rub.
  stripe(-3,-2,-38,50,16.1,0xb9c7c7);
  stripe(1,2,38,6,16.08,0x802a25);
  stripe(1,2,37,1,16.12,0xe57550);
  stripe(-12,12,-40,2,16.22,0x657981);
}

function fieldKit(k){
  const {box,tape}=k;
  // Double zipper around a red clamshell bag. The loop has a real opening.
  box(0,-4,-7,70,89,24,0x79262a,12,'cloth');
  box(0,-4,1,71,90,7,black,11,'rubber');
  box(0,-4,8,68,87,14,red,11,'cloth');
  for(const s of sides){
    box(14*s,44,-4,6,10,8,wine,1,'cloth');
    box(31*s,-5,8,7,61,11,wine,3,'cloth');
    for(let y=-26;y<22;y+=8)box(31*s,y,14,2,4,1,0xe4785b);
  }
  box(0,48,-4,31,6,9,0x9b302d,2,'cloth');
  box(0,4,14,49,60,9,0xd13d32,6,'cloth');
  cross(k,0,10,19,29,cream);
  box(0,-19,18,51,8,4,wine,2,'cloth');
  box(0,-31,15,47,8,4,wine,2,'cloth');
  for(const s of sides){
    box(s*25,24,16,4,8,4,steel,1);
    tape(s*25,25,s*29,14,18,3,2,zinc);
  }
}

function cocoa(k){
  const {box,panel,tape}=k;
  // Four thick chocolate squares exposed through a torn foil collar.
  box(0,0,-3,56,97,9,0x54291c,4);
  for(const x of [-13,13])for(const y of [16,37]){
    box(x,y,2,25,20,9,0x6c321f,4);
    box(x,y,6.2,19,14,1.6,0x85432b,2);
  }
  box(0,-23,0,60,54,17,wine,3,'cloth');
  box(0,-45,8,58,4,2,brass);
  panel([[-30,1],[30,-3],[30,6],[9,11],[-22,16],[-30,13]],7.8,2.6,zinc,.6);
  panel([[-21,1],[22,-6],[30,-2],[-21,9]],9,1.8,cream);
  // Printed snowflake and small diamonds on the sleeve.
  for(let i=0;i<3;i++){
    const u=14*Math.cos(i*Math.PI/3),v=14*Math.sin(i*Math.PI/3);
    tape(-u,-24-v,u,-24+v,9,2,1.5,cream);
    for(const s of sides)for(const t of sides)
      tape(u*s*.6,-24+v*s*.6,u*s*.79-v*t*.23,-24+v*s*.79+u*t*.23,9.2,1.5,1,cream);
  }
  for(const s of sides)for(let j=0;j<4;j++)box(s*25,-35+8*j,9,2,3,1,0xf5cfa0);
}

function dressings(k){
  const {box,face}=k;
  // Five individual heat-sealed sachets, slightly slipped in the stack.
  for(let i=0;i<5;i++){
    const z=(i-2)*6,x=i%2?2:-2,y=i%3-1;
    box(x,y,z,95,70,2,0xb2c3c4,3,'satin');
    box(x,y,z+.5,84,61,5.7,i%2?linen:cream,6,'cloth');
    for(const s of sides)box(x+s*44,y,z+.8,3,61,1.2,zinc);
  }
  box(-2,0,15.4,85,14,1,0x2762a0);
  box(-2,5,16,84,1.6,.5,0x709bc3);
  for(const s of sides){
    for(let i=0;i<12;i++)box(-2+44*s,-27.5+5*i,13.6,4,1.6,.7,cream);
    for(let i=0;i<3;i++)box(-28+8*i,s*19,15.7,5,2,.8,0x6f8288);
    const fold=[[-43,30*s,14],[-32,30*s,15.9],[-43,32*s,14]];
    face(s>0?fold:fold.reverse(),0x9cadad,'satin');
  }
}

function bothy(k){
  const {box,tape}=k;
  // Retained trauma shears in the outside channels of a tan canvas roll.
  box(0,0,-8,61,97,24,0x745032,9,'cloth');
  box(0,0,-2,58,93,21,tan,8,'cloth');
  box(-27,-5,1,12,66,20,0x91603f,4,'cloth');
  for(const s of sides){
    box(-26,26*s,8,13,12,9,0x584231,2,'cloth');
    box(11+s*10,-4,9,5,64,5,steel,1);
  }
  box(10,-18,12,40,56,9,0xc49662,5,'cloth');
  for(const x of [-6,8,24])box(x,-18,16.5,2,47,1.5,0x6e4b31);
  box(0,-3,17,64,9,3,0x846140,1,'cloth');
  box(-14,-4,16,13,52,7,0x4e3c2e,3,'cloth');
  k.buckle(-14,-10,18,14,brass);
  for(const s of sides){
    tape(8+10*s,25,8-s*8,7,13+s,4,3,zinc);
    ring(k,8+s*11,33,11+s,10,3,5,shadow);
  }
  k.stud(8,15,15,3,brass);
}

function walker(k){
  const {box}=k;
  const olive=0x4d5639,edge=0x323c2e;
  box(0,-2,-8,96,67,27,edge,11,'cloth');
  box(0,-4,-2,91,60,26,olive,9,'cloth');
  for(const s of sides){
    box(44*s,-3,-3,11,38,24,0x657049,3,'cloth');
    box(s*22,-17,10,34,26,9,0x434c33,3,'cloth');
  }
  box(0,12,10,94,46,11,0x6b724e,8,'cloth');
  box(0,-9,15,83,3,2,0x393d29);
  cross(k,0,12,16,26,cream);
  for(const s of sides){
    box(28*s,0,15,10,56,4,edge,2,'cloth');
    k.buckle(28*s,-13,16,17,brass);
    box(28*s,-26,17,10,11,4,olive,1,'cloth');
    for(let j=0;j<4;j++)box(28*s,j*6,17.1,6,1,.7,0x9d986c);
  }
}
