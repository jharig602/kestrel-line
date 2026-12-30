// The pack art supplies the colours. Keep the usable face uppermost (+Z).
import {equipmentTools} from './equipment.js';

const ivory=0xf7efd6, linen=0xdacdb2, ink=0x172126, rubber=0x343d42, zinc=0xb6c3bf;
const orange=0xed6725, brass=0xd49846, blue=0x295583, sides=[-1,1];
const models={
  'med-bandage':dressing, 'med-tourniquet':tourniquet, 'med-tin':tin,
  'med-splint':splint, 'l-saline':saline, 'med-kick':injector, 'l-clean':cleaningKit
};

export function aidPickup(id){
  if(!Object.hasOwn(models,id))return null;
  const kit=equipmentTools();
  models[id](kit);
  return kit.faces;
}

// Turn a profile about X or Y. Only straight barrels along X can share the
// armory's radial normals. Keep the shoulders and end caps flat.
function turn(k,vertical,offset,z,profile,n=12,material='satin'){
  let previous;
  for(const [j,[along,r,color,m=material]] of profile.entries()){
    const ring=Array.from({length:n},(_,i)=>{
      const angle=i*Math.PI*2/n, u=r*Math.cos(angle), h=z+r*Math.sin(angle);
      return vertical?[offset-u,along,h]:[along,offset+u,h];
    });
    if(previous){
      k.join(previous,ring,color,m);
      if(!vertical&&r===profile[j-1][1]){
        for(let i=1;i<=n;i++)k.faces.at(-i).round=[offset,z,r];
      }
    }else k.face([...ring].reverse(),color,m);
    previous=ring;
  }
  k.face(previous,profile.at(-1)[2],material);
}

function dressing(k){
  const {panel,face}=k;
  // Wax paper under the gauze, with the open wings curling back up.
  panel([[-49,-28],[-45,-34],[43,-34],[49,-30],[49,27],[42,32],[-46,32],[-49,25]],
    -19,2,0xb29d7d,.45,'cloth');
  for(const s of sides){
    let last;
    for(const [x,fold] of [[-47,6],[-33,13],[-18,7],[14,11],[34,7],[47,14]]){
      const a=[x,s*21,-18.2],b=[x,s*(37+fold*.24),fold-16];
      if(last){
        const [c,d]=last;
        for(const pts of [[c,a,b],[c,b,d]]){
          const top=s>0?pts:pts.reverse();
          face(top,fold>10?linen:0xc6b898,'cloth');
          face([...top].reverse(),0x9d9078,'cloth');
        }
      }
      last=[a,b];
    }
  }
  turn(k,false,0,1,[[-41,17,0xc9bca4],[-39,19,linen],[-36,19.6,ivory],
    [-32,19.6,linen],[-31,20,ivory],[30,20,0xf3ead2],[32,19.6,linen],
    [35,19.6,ivory],[39,19,0xe7dcc1],[41,17,linen]],20,'cloth');
  // Spiral end grain and the loose bias-cut selvedge of the final wrap.
  let last;
  for(let i=0;i<=90;i++){
    const a=i*Math.PI/9, r=1.7+i*.158;
    const edge=t=>[-41.14,t*Math.cos(a),1+t*Math.sin(a)];
    const u=edge(r),v=edge(r+.81);
    if(last)face([last[0],u,v,last[1]],0x847766,'cloth');
    last=[u,v];
  }
  for(let i=0;i<6;i++){
    const p=(a,t)=>[t+a*4,20.12*Math.cos(a),1+20.12*Math.sin(a)];
    const a=(i+2)*Math.PI/10,b=a+Math.PI/10;
    face([p(a,-4),p(b,-4),p(b,-2.3),p(a,-2.3)],linen,'cloth');
  }
}

function tourniquet(k){
  const {box,tape}=k;
  box(0,0,-8,49,92,9,ink,7,'cloth');
  box(1,-1,-2,46,88,8,rubber,6,'cloth');
  box(0,-2,2,39,83,5,0x20272a,4,'cloth');
  for(const s of sides){
    for(let i=0;i<10;i++)box(s*16,-36+i*7,4.65,1,4,.55,0x777975);
    box(s*21,31,4,4,24,6,0x697075,1);
  }
  box(0,42,5,44,5,7,0x858c8d,2,'satin');
  box(0,21,5,43,4,6,0x444a4c,1);
  box(0,29,6,33,23,5,0x303638,3,'cloth');
  // Red pull loop, sewn box stitch and the keeper for the windlass.
  box(0,-28,5,19,44,4,0xae2227,3,'cloth');
  box(0,-47,6,20,6,5,0xe03b32,2,'cloth');
  for(const s of sides)tape(s*7,-36,-s*7,-25,7.2,.9,.6,0xed7358,'cloth');
  turn(k,false,2,11,[[-34,4,ink],[-33,6,rubber],[-29,6,ink],[-28,4.5,0x73797a],
    [-7,4.5,0x40474a],[-6,6,ink],[6,6,0x2a2f32],[7,4.5,ink],
    [28,4.5,0x414549],[29,6,0x767f7d],[33,6,ink],[34,4,0x48565a]],12,'rubber');
  box(0,2,10,13,16,16,0x151b1e,2,'cloth');
  box(-18,2,11,8,19,15,0x525b5b,2,'rubber');
  box(-18,2,18.6,7,14,1,ivory,1,'cloth');
  for(const x of [-19,-17])box(x,1,19.2,.65,8,.4,ink);
}

function tin({box,tape}){
  const enamel=0x435438, rim=0xb39f74;
  box(0,0,-6,96,63,19,0x39442d,9,'satin');
  box(0,0,-14,97,64,3,rim,9,'satin');
  box(0,0,3,98,65,3,ink,9);
  box(0,0,8,100,67,9,rim,10,'satin');
  box(0,0,11,96,63,6,enamel,9,'satin');
  box(0,0,13,86,53,4,0x566448,7,'satin');
  // Inset cream enamel cross, worn brass rim and folded catch.
  box(0,1,15,37,12,1,ivory);
  for(const s of sides){
    box(0,1+s*12.25,15,12,12.5,1,ivory);
    box(s*27,32,3,21,6,8,0x787961,2,'satin');
    box(s*27,33,4,11,5,8,rim,1,'satin');
    tape(s*25,-25,s*32,-24,15,.86,.65,rim);
    box(s*36,0,15,1,34,1,0x39472e);
  }
  box(0,-33,2,19,6,22,0x4e4e42,2);
  box(0,-35,2,14,5,19,zinc,2,'satin');
  box(0,-36,3,8,4,9,0x595f59,1);
  box(0,-34,12,15,6,3,0xe1d1ae,1);
}

// Three leaves of orange foam with an aluminium core and a blue lining.
// The two continuous bends wrap around opposite ends of the stack.
function splint({face,box}){
  const foam=0xea6727, pad=0x314c6d, width=28;
  for(const [z,s] of [[-11,1],[0,-1],[11,1]]){
    box(0,0,z,81,56,2,zinc);
    box(0,0,z+s*2,81,56,2,foam);
    box(0,0,z-s*2,81,56,2,pad);
  }
  for(const s of sides){
    const arc=(i,r,y)=>{
      const a=(i/10-.5)*Math.PI;
      return [s*(40.5+r*Math.cos(a)),y,-s*5.5+r*Math.sin(a)];
    };
    const quad=(pts,c)=>face(s>0?pts:pts.reverse(),c,'rubber');
    for(let i=0;i<10;i++){
      const a=(r,y)=>arc(i,r,y),b=(r,y)=>arc(i+1,r,y);
      quad([a(8.5,-width),a(8.5,width),b(8.5,width),b(8.5,-width)],s>0?pad:foam);
      quad([a(2.5,width),a(2.5,-width),b(2.5,-width),b(2.5,width)],s>0?foam:pad);
      for(const y of [-width,width])for(const [r,u,col] of [[2.5,4.5,s>0?foam:pad],[4.5,6.5,zinc],[6.5,8.5,s>0?pad:foam]]){
        const pts=[a(r,y),b(r,y),b(u,y),a(u,y)];
        quad(y>0?pts:pts.reverse(),col);
      }
    }
    box(0,s*26,14,80,2,1,0xfea15a,0,'rubber');
    for(let i=0;i<9;i++)box(-34+i*8,s*22,14,1,i%2?3:5,.55,0x8c391c);
  }
  box(18,0,0,16,58,30,blue,3,'cloth');
  box(18,0,15,12,31,1,0xd8e5e6,1);
  for(const x of [16,19])box(x,0,15.6,1,22,.5,blue);
}

function saline(k){
  const {box,face,join}=k;
  // A crimped perimeter around the domed fluid chamber. The hanging slot
  // stays open above the shoulder. A dark second port sits by the blue cap.
  const frost=0xc9e4e5, water=0x75bacd;
  box(0,4,0,60,74,3,0x89aeb6,8,'glass');
  for(const s of sides)box(s*9,44,0,6,11,3,frost,2);
  box(0,49,0,23,4,3,frost,1);
  const corners=[[-19,-31],[19,-31],[27,-24],[27,27],[22,35],[-22,35],[-27,27],[-27,-24]];
  const rim=(scale,z)=>corners.map(([x,y])=>[scale*x,scale*y,z]);
  for(const s of sides){
    const ring=(scale,z)=>s>0?rim(scale,z):rim(scale,-z).reverse();
    join(ring(1,1),ring(.89,7),0x5394a7,'glass');
    join(ring(.89,7),ring(.71,10),water,'glass');
    face(ring(.71,10),0x92c9d4,'glass');
  }
  box(0,18,10,31,3,1,frost,1,'glass');
  for(let i=0;i<7;i++)box(-13,12-4*i,10,i%2?4:7,1,1,blue);
  box(6,1,10,17,24,1,0xe0efed,1);
  box(6,9,10.6,16,4,.5,0x17678a);
  for(let j=0;j<4;j++)box(5,4-j*3,10.6,j===1?6:11,1,.5,blue);
  turn(k,true,-5,0,[[-50,4,blue],[-49,6,blue],[-43,6,0x2267a9],[-42,4,zinc],
    [-38,4,frost],[-36,7,zinc],[-31,7,water]],12);
  turn(k,true,10,0,[[-43,3,ink],[-42,4,rubber],[-39,4,ink],[-38,3,zinc],[-31,4,frost]],10);
}

function injector(k){
  const {box}=k;
  // Flared safety cap and raised grip rings, with an inset amber window.
  turn(k,false,0,0,[[-50,6,ink],[-49,8,rubber],[-42,8,ink],[-41,10,0x9e3b19],
    [-39,11,orange],[-36,11,0xfe9142],[-35,10,0xbd4923],[26,10,orange],
    [27,11,0xfda653],[30,11,orange],[31,12,ink],[34,12,0x667074],
    [35,11,ink],[47,11,rubber],[50,8,ink]],16);
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5;
    box(41,10.5*Math.cos(a),10.5*Math.sin(a),10,2,2,0x555c5d,0,'rubber');
  }
  box(-5,0,9.9,43,10,2.4,0xb3431e,3);
  box(-5,0,11,39,7,1.6,0x4f261e,2);
  box(-5,0,12,34,5,1,0xd58139,1,'glass');
  box(-15,0,12.6,3,5,.6,ink);
  box(-2,1.5,12.6,24,.7,.4,0xffdfa5);
  for(let i=0;i<8;i++)box(-12+i*3.2,-1.3,12.6,.75,i%2?1.3:2,.45,ivory);
}

function cleaningKit(k){
  const {box}=k;
  box(0,-5,-8,100,83,11,0x393d2e,8,'cloth');
  box(0,-4,-4,96,77,8,0x898754,6,'cloth');
  box(0,-3,-1,84,55,5,0x232b23,5,'cloth');
  for(const x of [-33,-20,-7]){
    turn(k,true,x,5,[[-24,3,brass],[30,3,0xe0ad53],[32,4,0x8f622f],
      [45,4,0xae783d],[46,3,brass]],10);
    for(let j=0;j<5;j++){
      const y=33+2.7*j;
      box(x,y,5,11,1.25,8,j%2?0xd3a560:0xfce0a2);
    }
  }
  box(21,-4,6,29,45,15,0xb3501e,5);
  box(21,22,6,18,10,11,zinc,2);
  for(let i=0;i<5;i++)box(15+3*i,22,11.4,1.2,7,1,0x6f7a78);
  box(21,-1,13.8,27,18,1,ivory,1);
  // Block letters on the oil bottle.
  box(14,-1,14.5,7,10,.6,ink);
  box(14,-1,14.9,3,6,.5,ivory);
  for(const x of [21,26])box(x,-1,14.5,2,10,.6,ink);
  box(29,-5,14.5,4,2,.6,ink);
  box(0,-30,4,94,27,22,0x727544,5,'cloth');
  for(let i=0;i<14;i++)box(-39+i*6,-20,15,3.5,1,.6,linen);
  box(-15,-30,15,16,34,4,0x30352b,2,'cloth');
  box(-15,-26,17,13,15,3,brass,2,'satin');
  box(-15,-26,18.5,8,10,1,ink);
  box(-15,-26,19,2,8,1,brass);
}
