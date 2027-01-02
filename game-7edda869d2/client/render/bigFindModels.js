// Shared face sets for inventory portraits and physical big finds.
import {equipmentTools} from './equipment.js';

const iron=0x3a454d,black=0x161e24,silver=0xb9c4ca,steel=0x74828b,brass=0xc99a45,gold=0xe8b84e,ivory=0xefe2c4,copper=0xb8683a,green=0x5a6847,red=0xa8362f,wood=0x6b4229,dark=0x412718,glass=0x63b6c6;
const cache=new Map();

export function bigFindModel(id){
  if(cache.has(id))return cache.get(id);
  let make=Object.hasOwn(models,id)?models[id]:Object.hasOwn(gifts,id)?gifts[id]:null;
  if(!make){
    const match=/^safe-(arms|armour)-([1-5])$/.exec(id);
    if(!match)return null;
    make=k=>safe(k,match[1]==='arms',Number(match[2]));
  }
  const k=tools();make(k);cache.set(id,k.faces);
  return k.faces;
}
function tools(){
  const kit=equipmentTools(),{box:raw,panel,tape,faces}=kit,sides=[-1,1];
  const box=(x,y,w,h,col,z=0,d=12,r=3,material)=>raw(x,y,z,w,h,d,col,r,material);
  const line=(x,y,u,v,w,col,z=10,d=5)=>tape(x,y,u,v,z,w,d,col);
  const poly=(pts,col,z=0,d=10,b=1)=>{const a=pts.reduce((v,[x,y],k)=>{const [u,t]=pts[(k+1)%pts.length];return v+x*t-u*y;},0);panel(a>0?pts:[...pts].reverse(),z,d,col,b);};
  const disc=(x,y,r,col,z=10,d=6,n=18)=>panel(Array.from({length:n},(_,k)=>[x+r*Math.cos(2*Math.PI*k/n),y+r*Math.sin(2*Math.PI*k/n)]),z,d,col,Math.min(1.4,r*.2,d*.4),'satin');
  const ring=(n,x,y,r,f)=>{for(let k=0;k<n;k++){const t=k*Math.PI*2/n;f(x+r*Math.cos(t),y+r*Math.sin(t),k);}};
  const times=(n,f)=>{for(let k=0;k<n;k++)f(k);};
  // Continuous turned forms. A descending wall after a rim cuts a real
  // recess into the part. Spin around Y for the long bell and prop hubs.
  const lathe=(x,y,rows,n=16,vertical=false)=>{
    let last;
    for(const [h,r,c,m='satin'] of rows){
      const next=Array.from({length:n},(_,j)=>{
        const a=j*2*Math.PI/n,u=r*Math.cos(a),v=r*Math.sin(a);
        return vertical?[x-u,y+h,v]:[x+u,y+v,h];
      });
      if(last)kit.join(last,next,c,m);
      else kit.face(next.slice().reverse(),c,m);
      last=next;
    }
    kit.face(last,rows.at(-1)[2],rows.at(-1)[3]||'satin');
  };
  const hoop=(x,y,r,w,z,h,c,n=16)=>{
    const rim=(a,d)=>Array.from({length:n},(_,j)=>{
      const t=2*Math.PI*j/n;
      return [x+a*Math.cos(t),y+a*Math.sin(t),z+d*h*.5];
    });
    const edges=[rim(r,-1),rim(r,1),rim(r-w,1),rim(r-w,-1)];
    edges.forEach((a,j)=>kit.join(a,edges[(j+1)%4],c,'satin'));
  };
  return {faces,sides,box,line,poly,disc,ring,times,lathe,hoop,face:kit.face,join:kit.join};
}
const nickel=0xe4ebe7,honey=0xffda83,warm=0xe9b278,marine=0x294872,teal=0x256865;
const coal=0x242729,wine=0x732434,scarlet=0xe34e31,amber=0xe18b29,oak=0x995c35;

// Numerals use broad solid strokes. Keep the grade visible at two inventory
// columns even when a color-blind player cannot use the trim as a cue.
function grade({box,line},level,y,z){
  const c=level===5?honey:nickel;
  box(0,y,39,20,level===5?gold:steel,z,3,2);
  box(0,y,36,17,black,z+1.7,1,1);
  const i=x=>box(x,y,4.5,13,c,z+3,2,0);
  if(level<4){
    for(let n=0;n<level;n++)i((n-(level-1)/2)*9);
  }else{
    if(level===4)i(-11);
    const x=level===4?4:0;
    for(const s of [-1,1])line(x,y-6,x+s*7,y+6,4.4,c,z+3,2);
  }
}
function safe(k,arms,level){
  const {box,disc,line,poly,hoop,ring,times,sides}=k;
  const w=54+5*level,h=94+3*level,d=30+4*level,z=d/2;
  const paint=arms?0x35574c:0x424f6c,shade=arms?0x21392f:0x263047;
  const trim=[0,steel,silver,0x94b9c8,nickel,gold][level];
  const accent=level===5?honey:arms?0xc4d3bf:0x9ac7ed;
  const x=w/2,y=h/2;
  box(0,0,w,h,black,0,d,4);
  box(0,0,w-4,h-4,paint,z,5,3);
  box(0,0,w-10,h-9,shade,z+3,4,3);
  for(const s of sides){
    box(s*(x-9),-y-1,13,5,iron,0,d-5,1);
    if(level>=2){
      // The second tier adds wraparound corner armor.
      for(const t of sides){
        box(s*(x-4),t*(y-5),10,13,trim,0,d+9,2);
        box(s*(x-4),t*(y-5),4,4,coal,z+5,2,1);
      }
    }
    if(level>=3)box(s*(x+1),0,5,h-22,trim,1,d-8,1);
    if(level>=4){
      box(s*(x-6),0,4,h-21,trim,z+6,3,1);
      for(let j=-2;j<=2;j++)box(s*(x-6),j*14,3,2.5,black,z+8,2,0);
    }
  }
  // Tier IV adds a separate lockable bottom drawer, V a gold crown and
  // kick plate. The badges, wheel and vent banks keep their own relief.
  const base=level>=4?13:0;
  if(level>=4){
    box(0,-y+11,w-20,13,black,z+5,4,1);
    box(0,-y+11,w-24,10,iron,z+7,3,1);
    box(0,-y+12,22,3,trim,z+10,5,1);
  }
  if(level===5){
    box(0,y+1,w+3,7,gold,0,d+6,2);
    box(0,y+4,w-4,3,honey,0,d-1,1);
    box(0,-y,w+2,7,gold,0,d+5,1);
    for(const s of sides)line(s*21,y-10,s*28,y-17,3,honey,z+7,3);
  }
  grade(k,level,y-16,z+5);
  if(arms){
    // Gun safe – single slab, exposed pintles and a four-spoke vault lock.
    for(const s of sides){
      box(-x+3,s*22,7,15,trim,z+6,8,2);
      box(-x+3,s*22,8,3,black,z+6,9,0);
      if(level>=3){
        box(x-10,s*15,6,13,iron,z+7,5,1);
        box(x-10,s*15,7,4,trim,z+10,4,1);
      }
    }
    const Y=base*.34-4;
    disc(0,Y,19,black,z+6,4,20);
    hoop(0,Y,17.5,3.7,z+12,5,level===5?honey:silver,18);
    ring(4,0,Y,16,(u,v)=>line(0,Y,u,v,3.7,trim,z+12,4));
    disc(0,Y,6.5,trim,z+14,7,10);
    disc(0,Y,3.3,coal,z+18,2,8);
    const b=-y+base+14;
    box(0,b,31,11,black,z+6,4,2);
    times(4,j=>box(-10+j*6.5,b,4,5,j===3?scarlet:accent,z+9,3,1));
  }else{
    // Clothing locker – vented paired doors, buckles and a plate carrier.
    for(const s of sides){
      const a=s*(x-10)*.5;
      box(a,-10+base/2,x-11,h-36-base,paint,z+5,3,2);
      for(const t of sides)box(s*(x-6),-10+t*17,5,10,trim,z+6,6,1);
      times(level+1,j=>{
        const b=-y+base+10+j*4;
        box(a,b,x-16,3,black,z+7,2,0);
        box(a,b+1,x-16,1,steel,z+8,2,0);
      });
      box(s*4,-18+base*.57,4,10,trim,z+9,6,1);
    }
    const Y=level>=4?7:4;
    for(const s of sides)box(s*8,Y+9,6,9,trim,z+10,4,1);
    const shield=(r,c,Z)=>poly([[0,Y-r],[-r,Y-r*.55],[-r,Y+r*.5],[-r*.63,Y+r*.74],
      [r*.63,Y+r*.74],[r,Y+r*.5],[r,Y-r*.55]],c,Z,3,1);
    shield(14,level===5?honey:nickel,z+10);
    shield(10,shade,z+12);
    for(const s of sides)line(0,Y-4,6*s,Y+1,3,accent,z+14,2);
  }
}

const models={
  'l-genhead':({box,disc,ring,times,sides,lathe,line,hoop})=>{
    box(0,-36,78,8,iron,0,46);
    for(const s of sides){
      box(s*24,-27,11,18,green,0,40);
      box(s*35,-36,7,9,silver,0,47,1);
      times(5,j=>box(s*33,-14+j*7,10,4,steel,0,43,1));
    }
    lathe(0,2,[[-22,31,iron],[-19,35,steel],[16,35,green],[18,36,silver],
      [23,36,iron],[25,32,steel],[24,29,black],[19,27,black]],24);
    ring(12,0,2,21,(x,y,j)=>{
      const u=x/21,v=(y-2)/21;
      line(15*u,2+15*v,26*u,2+26*v,8.2,copper,23,7);
      line(18*u,2+18*v,25*u,2+25*v,3,j%3?warm:gold,27,2);
    });
    hoop(0,2,16,3,26,4,brass,18);
    lathe(0,2,[[19,13,steel],[26,13,silver],[28,9,iron],[34,8,silver],[34,4,black]],12);
    ring(6,0,2,32,(x,y)=>disc(x,y,2.3,nickel,25,3,6));
    box(0,39,32,15,iron,0,26);
    box(0,40,33,12,green,13,5,1);
    times(3,j=>disc(-9+j*9,40,3,brass,16,5,8));
  },
  'l-outboard':({box,disc,line,poly,ring,times})=>{
    // Cowl, tiller with throttle grip, mounting jaws and a brass propeller.
    box(1,35,40,36,red,0,36,10);box(1,21,40,9,black,0,37,3);
    box(1,33,41,7,ivory,0,38,2);
    times(4,j=>box(11,41+j*2.5,12,1.5,black,17,3,0));
    line(-11,21,-37,31,6,iron,0,8);line(-28,28,-43,33,8,black,0,11);
    box(-3,8,26,17,iron,0,24,3);
    box(-15,1,7,26,steel,0,19,2);
    box(-21,-9,16,5,iron,0,12,1);
    disc(-12,9,6,silver,14,4,10);disc(-12,9,3,black,17,4,8);
    poly([[-7,8],[9,8],[6,-29],[-4,-31]],steel,0,16,2);
    box(5,-11,4,31,silver,8,2,1);
    box(1,-23,33,4,iron,0,19,1);
    poly([[-7,-26],[13,-26],[9,-34],[-4,-49],[-9,-38]],iron,0,13,2);
    box(0,-34,26,10,steel,0,16,4);
    ring(3,-18,-35,11,(x,y)=>{
      const u=x+18,v=y+35;
      line(-18,-35,x,y,5,brass,7,5);
      line(x-u*.22,y-v*.22,x-v*.4,y+u*.4,7,gold,7,4);
    });
    disc(-18,-35,5,black,10,7,10);disc(-18,-35,2.8,silver,14,2,8);
  },
  'l-regulator':({box,disc,line,poly,ring,sides,hoop})=>{
    box(0,-3,41,82,wood,0,24,4);
    poly([[-24,35],[24,35],[12,47],[0,52],[-12,47]],dark,0,27,2);
    box(0,37,49,5,oak,1,29,1);box(0,-45,49,7,dark,1,29,2);
    box(0,-49,43,4,oak,0,27,1);
    box(0,-19,28,42,black,12,3);
    for(const s of sides){
      box(s*17,-5,6,75,oak,13,6,2,'wood');
      for(const h of [-39,32])box(s*17,h,8,5,brass,14,6,1);
      line(s*8,3,s*8,-14,1.5,brass,15,1);
      box(s*8,-17,5,12,brass,16,4,1);
    }
    line(0,3,0,-29,2.8,gold,16,3);
    disc(0,-29,8,brass,16,5,16);disc(0,-29,5.5,honey,19,2,14);
    disc(0,20,18.5,brass,14,8,24);disc(0,20,15.7,ivory,18,3,24);
    hoop(0,20,17.5,1.5,19,2,gold,24);
    ring(12,0,20,14,(x,y,j)=>{
      const a=j%3?.84:.7;
      line(x, y,x*a,20+(y-20)*a,j%3?1.1:2.1,black,20,1);
    });
    line(0,20,7,28,2.3,black,21,2);line(0,20,-8,23,2.3,black,22,2);
    disc(0,20,2,red,23,2,8);disc(0,44,3,gold,14,2,8);
  },
  'l-blade':({box,line,times,face,join})=>{
    // Twisted foil. The two ridges run to the edge of the turbine tip.
    let previous;
    for(const [y,x,w,q] of [[-37,0,8,-.2],[-21,-1,10,-.07],[4,1,11,0],[29,3,10,.18],[49,6,7,.39],[53,6,6,.42]]){
      const foil=[[-1,0],[-.48,3],[.22,3.4],[1,0],[.22,-2.4],[-.48,-3]];
      const ring=foil.map(([u,t])=>[x+u*w,y,t+u*w*q]);
      if(previous)join(previous,ring,silver,'satin');
      else face(ring.slice().reverse(),iron,'satin');
      previous=ring;
    }
    face(previous,steel,'satin');
    box(0,-37,26,6,iron,0,17,1);
    times(3,j=>{
      box(0,-42-j*4,16-j*2,5,iron,0,13,1);
      box(0,-43-j*4,22-j*2,2,silver,0,16,0);
    });
    line(-7,-30,5,-30,2,red,3.9,2);
  },
  'l-xray':({box,disc,line,sides,times,poly})=>{
    box(0,-19,80,41,ivory,0,43,5);
    box(0,-22,81,5,iron,0,44,1);
    for(const s of sides){
      box(s*31,-16,9,17,steel,22,5,1);box(s*31,-15,6,11,brass,25,3,1);
      box(s*14,-40,5,12,iron,0,9,1);
    }
    box(0,-46,30,5,black,0,10,2);
    box(-5,-14,36,17,black,22,4);box(-7,-14,25,11,glass,24,2,1,'glass');
    line(-16,-14,-3,-14,2,ivory,25.4,1);
    disc(23,-30,6,red,22,6,14);
    times(4,j=>box(-24+j*6,-31,3,8,iron,22,3,0));
    line(-26,0,-15,37,9,silver,0,12);line(-15,37,12,30,9,steel,0,12);
    for(const [x,y] of [[-26,1],[-15,37],[12,30]]){
      disc(x,y,7,iron,7,6,12);disc(x,y,4,silver,10,2,8);
    }
    box(18,25,29,25,iron,0,25,6);box(18,16,22,9,silver,0,22,3);
    poly([[10,14],[26,14],[30,5],[6,5]],black,0,17,1);
    times(3,j=>box(18,23+j*4,19,2,silver,13,2,0));
    box(18,10,16,3,gold,9,2,0);
  },
  'l-sigrack':({box,disc,sides,times,line})=>{
    box(0,0,85,98,black,0,43,3);
    for(const s of sides){
      box(s*39,0,6,99,steel,20,8,1);
      box(s*35,49,13,6,silver,0,18,2);
      times(7,j=>box(s*39,-42+j*14,3,3,black,25,2,0));
    }
    // Six distinct modules, each with its own tuning dial and preset bank.
    times(6,k=>{
      const y=39-k*15.6;
      box(0,y,71,14.4,k%2?green:iron,22,6,1);
      disc(-25,y,5.4,silver,25,5,10);disc(-25,y,3.5,black,28,2,8);
      line(-25,y,-28+k,y+3,1.2,ivory,29,1);
      box(-6,y,21,9,black,26,3,1);box(-6,y,16,6,k%3?glass:amber,28,1,0,'glass');
      times(4,j=>box(10+j*6,y+2,4,4,j===k%4?scarlet:silver,26,4,1));
      box(19,y-3,22,2,black,26,2,0);
    });
  },
  'l-mortar':({disc,ring,box,line,hoop,lathe,times,sides})=>{
    disc(0,0,43,green,0,10,8);disc(0,0,38,0x414f37,5,2,8);
    hoop(0,0,42,3,7,4,iron,8);
    ring(8,0,0,34,(x,y)=>{
      line(0,0,x,y,6,green,10,9);
      line(x*.4,y*.4,x,y,2,steel,15,2);
      disc(x,y,3.7,black,12,5,8);disc(x,y,2,silver,15,2,6);
    });
    lathe(0,0,[[6,19,iron],[12,19,green],[19,14,steel],[20,10,silver],[14,8,black],[10,6,coal]],16);
    for(const s of sides){
      box(0,46*s,24,5,iron,0,8,1);
      for(const x of [-10,10])box(x,40*s,5,14,steel,0,10,1);
    }
  },
  'l-staghead':({poly,disc,line,sides,box})=>{
    const plaque=(w,c,z)=>poly([[-w,0],[-w*.87,-36],[0,-52],[w*.87,-36],[w,0],[0,8]],c,z,8,2);
    plaque(26,dark,-10);plaque(23,wood,-6);
    poly([[-15,-35],[0,-43],[15,-35],[18,-12],[11,4],[-11,4],[-18,-12]],0x795232,5,18,5);
    poly([[-8,11],[8,11],[12,-1],[6,-23],[-6,-23],[-12,-1]],0x98653b,16,19,3);
    poly([[-5,-9],[5,-9],[7,-23],[0,-29],[-7,-23]],0xc29868,25,11,2);
    box(0,-22,12,7,black,31,7,3);
    for(const s of sides){
      disc(s*7,-1,2.9,dark,26,4,9);disc(s*7,-1,1.7,black,29,3,8);
      poly([[s*7,4],[s*25,11],[s*21,1],[s*12,-3]],oak,13,9,2);
      line(s*12,3,s*21,7,2,warm,18,2);
      // Main beam plus six tines per side make fourteen points.
      const beam=[[5,8],[12,16],[23,25],[30,39],[35,52]];
      for(let i=1;i<beam.length;i++)line(s*beam[i-1][0],beam[i-1][1],s*beam[i][0],beam[i][1],7-i,i<3?warm:ivory,16,6-i*.6);
      for(const [x,y,u,v] of [[10,14,6,30],[16,20,14,39],[22,25,21,45],[28,36,27,50],[29,37,43,44],[23,26,39,30]]){
        line(s*x,y,s*u,v,3.2,ivory,16,3.7);
      }
    }
    box(0,-42,17,5,brass,-1,3,1);
  },
  'l-bullion':({box,poly,sides,times,line})=>{
    box(0,0,99,59,dark,-6,14,4,'wood');box(0,0,92,52,0x1b2d23,1,5);
    for(const s of sides){
      box(0,s*27,99,5,oak,6,8,1,'wood');
      box(s*47,0,5,54,oak,6,8,1,'wood');
      box(s*57,0,5,25,iron,0,8,1);
      for(const t of sides){
        box(s*51,t*10,13,5,brass,0,9,1);
        box(s*44,t*25,9,8,brass,8,6,1);
      }
    }
    times(6,k=>{
      const x=-29+(k%3)*29,y=k<3?-11:11;
      poly([[x-13,y-9],[x+13,y-9],[x+12,y+9],[x-12,y+9]],k%2?gold:0xf5c255,10,14,3.4);
      box(x,y+2,12,3,brass,17.4,1,0);
      line(x-7,y-2,x+6,y-2,1.3,honey,17.6,1);
    });
  },
  'l-altarpiece':({box,poly,disc,line,ring,times,hoop,sides})=>{
    // Frayed canvas and raised gilt halos above the three surviving figures.
    box(0,0,104,76,0x633a27,-2,9,2,'cloth');
    box(0,0,100,72,brass,2,3,1);
    box(0,0,94,66,0x30273a,4,2,0,'cloth');
    box(0,-21,94,20,0x44553b,5,1.4,0);
    for(const s of sides){
      box(s*49,0,2,69,honey,4,1,0);
      times(7,i=>box(s*(52+i%2),i*10-27,4,4,ivory,-1,2,0));
      line(s*13,29,s*41,13,2.6,brass,6,2);
      line(s*42,12,s*42,-26,2.6,brass,6,2);
    }
    for(const [x,y,c,r] of [[0,11,marine,13],[-29,3,red,10],[29,3,teal,10]]){
      disc(x,y,r,gold,7,3,18);hoop(x,y,r,1.5,9,2,honey,18);
      disc(x,y,r*.6,dark,10,3,12);disc(x,y-1,r*.47,0xe8c497,12,2,14);
      poly([[x-r,-27],[x+r,-27],[x+5,y-5],[x-5,y-5]],c,9,3,1);
      line(x-2,y-6,x+6,-23,2,brass,11,2);
      line(x-5,-15,x+5,-11,3,ivory,12,1.8);
    }
    line(-42,-31,-36,-16,1.4,dark,13,1);line(-36,-16,-37,-9,1.4,dark,13,1);
    times(7,i=>box(-39+i*13,34,6,2,honey,5,2,0));
  },
  'l-cipherengine':({box,disc,times,sides})=>{
    box(0,-3,97,65,wood,-5,23,4,'wood');
    box(0,-3,87,55,black,7,6,2);
    for(const s of sides){
      box(s*46,-3,6,64,oak,7,10,2,'wood');
      box(s*45,-4,7,13,brass,14,5,1);
    }
    times(5,k=>{
      const x=-29+k*14;
      disc(x,14,6.6,silver,14,11,14);
      disc(x,14,4.4,brass,20,4,10);
      box(x,14,2,5,black,22,1,0);
      box(x,24,6,3,ivory,12,3,0);
    });
    times(3,r=>times(9-r,k=>{
      const x=-29+r*3.5+k*7,y=-3-r*8;
      disc(x,y,2.8,ivory,12,5,8);
      box(x,y,1.4,1.7,black,15,1,0);
    }));
    box(34,9,9,21,red,12,6,2);
    box(34,11,5,7,ivory,16,3,1);
    box(0,-27,43,5,brass,11,5,1);
    box(0,29,75,5,brass,6,6,1);
  },
  'l-racingsled':({box,line,times,sides,disc})=>{
    for(const s of sides){
      line(s*16,-49,s*16,33,4,silver,-10,5);
      line(s*16,33,s*12,44,4,silver,-9,7);
      line(s*12,44,s*7,50,4,iron,-6,5);
      times(4,k=>box(s*16,-36+k*21,4,5,iron,-4,13,1));
      box(s*14,-6,4,78,oak,3,6,1,'wood');
      line(s*17,-30,s*20,-4,3,dark,4,4);
      line(s*20,-4,s*17,29,3,dark,4,4);
    }
    times(5,k=>box(-10+k*5,-4,4,74,k%2?wood:oak,3,5,1,'wood'));
    times(3,j=>box(0,-36+j*30,35,4,dark,1,4,1));
    box(0,-9,23,39,red,9,7,4,'cloth');
    box(0,-9,5,37,ivory,13,2,0);
    for(const y of [-26,8])box(0,y,24,4,black,14,4,1);
    box(0,33,39,6,brass,4,7,2);
    disc(0,21,7,brass,8,4,12);box(0,21,3,9,honey,11,2,0);
  },
  'l-crossingbell':({disc,line,box,lathe,sides})=>{
    lathe(0,0,[[-32,13,dark],[-34,36,brass],[-31,38,gold],[-27,37,brass],
      [-25,32,gold],[-18,27,brass],[-16,27,honey],[-14,26,brass],
      [4,22,0xae732c],[13,21,brass],[14,22,gold],[16,22,gold],
      [18,20,brass],[24,17,brass],[28,10,gold],[30,5,brass]],20,true);
    disc(0,-40,7,iron,0,12,14);line(0,-39,0,-29,5,black,0,6);
    box(0,32,14,11,iron,0,16,2);box(0,41,54,11,dark,0,21,2,'wood');
    for(const s of sides){
      box(19*s,41,7,12,iron,0,23,1);disc(19*s,41,2.4,silver,12,2,8);
    }
    box(0,-1,23,12,0x885523,23,5,3);box(0,-1,15,3,honey,26,2,0);
  },
  'l-meteorite':({face,join,ring,lathe,line})=>{
    // Inset fusion crust, uneven vitreous pits and two nickel seams.
    const outline=[[-38,-16],[-24,-34],[-3,-39],[23,-33],[39,-9],[36,15],[17,33],[-9,38],[-31,24],[-42,5]];
    const base=outline.map(([x,y])=>[x*.74,y*.74,-21]);
    const waist=outline.map(([x,y],j)=>[x,y,j%2?6:0]);
    const crown=outline.map(([x,y])=>[x*.73,y*.73,19]);
    face(base.slice().reverse(),0x34272b);join(base,waist,0x463939,'satin');
    for(let j=0;j<outline.length;j++){
      const next=(j+1)%outline.length;
      face([waist[j],waist[next],crown[j]],j%2?0x665353:0x734f43,'satin');
      face([crown[j],waist[next],crown[next]],j%2?0x44373a:0x524247);
    }
    face(crown,0x524144);
    for(const [x,y,r] of [[-12,4,8],[8,-12,6],[11,11,5],[-11,-14,4],[0,17,3],[19,0,3]]){
      lathe(x,y,[[18,r,iron],[21,r*.9,0x30272d],[22,r*.65,0x784535],
        [20,r*.48,black],[20,r*.25,0xd07242]],9);
    }
    line(-20,14,-9,22,2,silver,19,1.7);line(15,-17,22,-5,2,warm,19,2);
  },
};
// The second shelf. All 18 use the same faces for the inventory turntable
// and the loose mesh. Y is up on the display and Z faces the viewer.
const guestBlue=0x28568a,porcelain=0xfff3d1,claret=0x731d32,giftScarlet=0xe34a32,
  mint=0x45a678,navy=0x203450,plum=0x73436f,light=0xb9edff,giftHoney=0xffdb71;
function run(line,points,w,c,z,d){
  for(let j=1;j<points.length;j++)line(...points[j-1],...points[j],w,c,z,d);
}
const gifts={
  'st-tape':({box,poly,sides,disc,line})=>{
    box(0,0,98,64,brass,0,13,5);
    box(0,1,95,59,gold,6,4,4);
    box(0,5,89,42,navy,8,3,4);
    box(0,16,83,10,ivory,10,2,1);
    box(0,16,56,2,red,11,2,0);
    box(-33,16,7,6,claret,11,2,0);
    box(0,0,71,21,black,10,3,9);
    for(const s of sides){
      disc(24*s,0,9,porcelain,12,3,12);
      disc(24*s,0,5,iron,14,2,8);
      for(const t of sides)disc(44*s,26*t,1.7,dark,8,3,7);
    }
    box(0,0,21,12,copper,12,2,3);box(0,1,14,3,giftHoney,13,2,1);
    poly([[-37,-31],[37,-31],[30,-17],[-30,-17]],brass,9,5,1);
    for(const s of sides)for(const a of [17,28])disc(a*s,-25,2.7,black,12,3,8);
  },
  'st-teapot':({line,box,poly,disc})=>{
    run(line,[[-24,9],[-24,29],[-13,42],[13,42],[24,29],[24,8]],5,brass,-4,7);
    box(0,42,31,8,dark,-3,10,4);
    poly([[-22,-35],[22,-35],[31,-22],[28,0],[17,13],[-17,13],[-28,1],[-31,-22]],red,-1,35,8);
    poly([[17,-21],[31,-13],[46,15],[33,20],[18,1]],giftScarlet,0,13,2);
    line(31,20,47,14,7,silver,1,13);disc(40,21,5,black,2,9,12);
    box(0,-34,47,6,steel,0,34,2);box(0,11,41,5,silver,0,28,2);
    disc(0,17,6,black,0,12,10);box(0,-9,54,5,ivory,15,5,2);
    line(-19,0,-22,-15,4,porcelain,16,3);
    disc(0,-18,6,gold,17,4,10);disc(0,-18,3,claret,20,2,10);
  },
  'st-squeezebox':({box,line,times,disc,sides})=>{
    box(0,0,91,58,black,0,23,4);
    times(8,j=>{
      const x=-18+j*5;
      box(x,0,4,j%2?56:59,j%2?plum:claret,5,21,0);
      box(x,0,1.75,55,brass,16,2,0);
    });
    for(const s of sides){
      box(34*s,0,26,69,claret,0,34,6);
      for(const t of sides)box(34*s,t*28,24,4,gold,14,7,1);
    }
    box(-35,0,19,52,black,16,6,3);
    times(9,j=>box(-35+(j===4?3:0),j*5.55-22,16,4.9,ivory,19,4,0));
    for(const j of [0,1,3,4,5,7])box(-31,-19+j*5.55,10,2.8,black,22,4,0);
    for(const s of sides)times(7,j=>disc(34+s*4,-19+j*6+s,2.2,giftHoney,18,4,6));
  },
  'st-puck':({poly,box,disc,line,ring})=>{
    // Shallow flattened dent along the high right shoulder.
    const outline=Array.from({length:28},(_,i)=>{
      const t=i*Math.PI/14,r=i===3?38:41;return [r*Math.cos(t),r*Math.sin(t)];
    });
    poly(outline,black,0,23,3);disc(0,0,34,iron,11,3,26);disc(0,0,30,navy,13,3,24);
    ring(16,0,0,26,(x,y)=>disc(x,y,1.4,silver,15,2,6));
    for(const x of [-7,7]){
      box(x,0,7,29,ivory,16,3,1);line(x-7,8,x,13,5,ivory,16,3);
      box(x,-14,12,3,gold,16,3,0);
    }
    line(24,29,32,20,3,silver,12,2);
  },
  'st-snowshoe':({box,poly,line,disc,times,sides})=>{
    const frame=[[0,51],[-16,46],[-23,30],[-20,-5],[-13,-29],[0,-53],[13,-29],[20,-5],[23,30],[16,46],[0,51]];
    run(line,frame,5,silver,0,7);
    for(const s of sides){
      line(-17,11*s,17,11*s,4,steel,0,5);
      line(-12,4*s,12,4*s,3,brass,0,4);
      for(let i=0;i<4;i++)line(s*(-13+7*i),12,s*(-5+5*i),44,2.4,steel,0,4);
      line(s*11,-10,s*3,-40,2.4,brass,0,4);
    }
    for(const y of [19,28,36,-20,-29])line(y>0?-17:-11,y,y>0?17:11,y,2.3,brass,1,4);
    box(0,-2,24,32,guestBlue,4,8,7);box(0,-1,14,18,navy,8,5,4);
    box(0,3,28,7,copper,11,5,2);box(5,3,9,6,giftHoney,14,3,1);
  },
  'st-marionette':({box,line,disc,poly,sides})=>{
    box(0,53,55,5,wood,-6,7,2);box(0,53,7,9,gold,-2,5,2);
    for(const s of sides){
      line(22*s,52,26*s,4,1.5,ivory,-6,2);
      line(8*s,51,10*s,22,1.5,ivory,-6,2);
      line(10*s,8,17*s,-2,7,plum,-2,10);
      line(17*s,-2,26*s,6,5,copper,-1,8);
      disc(26*s,6,4,ivory,0,7,9);disc(17*s,-2,3,gold,3,6,9);
      line(7*s,-12,11*s,-29,9,navy,-1,10);line(11*s,-29,8*s,-45,6,wood,0,9);
      disc(11*s,-29,4,brass,4,5,9);box(11*s,-47,14,8,giftScarlet,1,12,3);
    }
    box(0,-1,25,33,plum,0,17,7);box(0,-9,25,5,gold,8,4,2);
    disc(0,25,13,0xe6aa6f,0,19,14);box(0,36,32,4,claret,1,18,2);
    box(0,40,20,9,red,1,17,4);box(0,12,22,6,ivory,8,5,2);
    for(const s of sides)disc(5*s,26,2.4,black,10,3,9);
    line(-4,20,4,19,2,claret,10,3);disc(0,1,3,gold,10,4,9);
  },
  'st-chess':({box,poly,line,disc,sides,times})=>{
    box(0,0,103,59,dark,0,12,4);box(0,0,99,55,brass,6,3,3);
    box(0,0,94,51,ivory,8,3,1);
    for(let j=0;j<8;j++)for(let i=j%2;i<8;i+=2)box(-40.95+i*11.7,-22.05+j*6.3,11.72,6.32,0x384641,10,2,0);
    box(0,0,1.8,53,brass,11,2,0);
    for(const s of sides)box(0,26*s,9,5,gold,11,3,1);
    for(const [i,j,t,c] of [[1,1,1,porcelain],[2,3,0,porcelain],[5,2,0,porcelain],[6,5,1,black],[3,6,0,black],[4,4,0,black]]){
      const x=-40.95+i*11.7,y=-22.05+j*6.3;
      disc(x,y,5,brass,13,4,9);box(x,y+2,5,8,c,16,6,1);disc(x,y+5,4,c,18,6,9);
      if(t){line(x,y+8,x,y+14,2.7,c,18,4);box(x,y+11,8,2.4,c,18,4,1);}
    }
  },
  'st-goggles':({box,poly,line,disc,sides})=>{
    box(0,8,107,18,black,-4,13,6);box(0,9,101,8,0xd96e2a,-1,14,2);
    for(const s of sides){
      const side=(x,y,w,h,c,z,d)=>box(x*s,y,w,h,c,z,d,Math.min(w,h)*.31);
      side(22,-1,48,41,black,2,19);side(22,0,46,38,0xd96e2a,9,11);
      side(22,0,38,30,navy,14,7);side(22,1,35,24,0x418fac,17,4);
      line(9*s,5,32*s,10,4,light,19,3);
      side(48,3,7,21,steel,4,16);
    }
    box(0,-3,13,10,black,12,5,2);
    run(line,[[-33,11],[-26,2],[-28,-1],[-18,-10]],2.4,porcelain,20,3);
    line(-26,2,-18,3,2,light,20,3);
  },
  'st-rooster':({box,line,disc,poly,sides})=>{
    box(0,-41,57,9,dark,0,19,3);box(0,-36,47,4,gold,0,16,2);
    for(const s of sides)line(7*s,-13,9*s,-36,5,brass,0,8);
    for(let j=0;j<3;j++){
      const x=-23-j*8,y=36-j*13;
      run(line,[[-13,-4],[x+6,y-9],[x,y],[x-6,y-8]],7,j%2?gold:copper,0,11);
    }
    disc(0,-4,23,brass,0,24,17);line(9,-5,19,22,19,gold,0,21);
    disc(20,22,13,brass,1,22,14);
    poly([[30,26],[45,21],[31,17]],gold,2,13,1);
    for(let j=0;j<3;j++)disc(11+j*7,34+(j===1?4:0),5,giftScarlet,1,11,9);
    disc(26,10,6,red,6,9,9);disc(23,24,3,black,12,3,9);
    poly([[8,5],[-23,1],[-17,-8],[-2,-15],[10,-8]],gold,13,6,2);
    for(let j=0;j<3;j++)line(3,-j*3,-13+j*4,-3-j*3,2,copper,17,3);
  },
  'st-chilli':({box,disc,line,poly,times})=>{
    box(0,-3,57,68,0x80271d,0,38,10);box(0,-1,54,59,0xc82d1e,5,36,10);
    for(let j=0;j<6;j++){
      const x=j%3*14-15,y=j<3?16:-23;
      line(x,y+3,x+4,y-4,5,j%2?red:0xf05a29,23,4);
      line(x,y+2,x-3,y+5,3,green,23,4);
    }
    box(0,31,39,10,glass,0,27,4);box(0,38,51,12,green,0,36,4);
    for(let j=-3;j<=3;j++)box(j*6,38,2.4,8,0x88ad53,18,3,1);
    box(0,-3,54,24,porcelain,23,4,3);
    run(line,[[-14,-11],[-14,5],[-4,-11],[-4,5]],3.7,claret,26,3);
    disc(8,-3,9,claret,26,3,14);disc(8,-3,4.8,ivory,28,3,12);
    box(-23,14,3,17,light,21,4,1);box(0,-35,42,4,silver,11,7,1);
  },
  'st-trout':({box,poly,disc,line,times})=>{
    box(0,0,106,51,dark,-7,11,9);box(0,0,101,45,wood,-2,8,8);
    poly([[-29,-1],[-47,-17],[-44,13]],0x215965,2,9,2);
    poly([[-19,7],[-8,20],[8,18],[16,6]],0x215965,2,7,2);
    poly([[-34,0],[-17,11],[11,15],[32,12],[47,3],[40,-5],[12,-11],[-11,-9]],0x3d8084,6,18,3);
    poly([[-29,-1],[1,-3],[42,0],[32,-7],[8,-11],[-10,-9]],silver,15,5,1);
    line(-21,0,33,3,4,0xe19a7c,16,4);line(29,10,25,-5,2,0x215965,17,3);
    disc(36,6,3.8,giftHoney,18,3,9);disc(36,6,2,black,20,3,8);
    times(8,j=>disc(-15+5*j,6+(j%2)*3,1.4,black,16,3,7));
    poly([[-2,0],[11,-1],[3,-9]],0x215965,19,4,1);
    box(0,-17,36,6,brass,5,6,2);line(-12,-17,12,-17,1.5,dark,9,2);
  },
  'st-gnome':({box,poly,line,disc,sides})=>{
    for(const s of sides){
      box(s*10,-43,19,11,dark,0,24,5);
      line(s*11,-9,s*21,-19,9,0x438055,-1,12);disc(21*s,-20,5,ivory,1,12,9);
    }
    box(0,-22,36,38,0x387649,1,25,9);box(0,-29,36,7,dark,12,6,2);box(0,-29,11,8,gold,16,5,1);
    disc(0,6,18,0xe7a06f,2,22,16);
    poly([[-16,2],[16,2],[12,-13],[1,-25],[-12,-14]],porcelain,12,9,3);
    poly([[-19,15],[-7,37],[15,52],[12,38],[19,15]],red,1,24,4);
    box(0,15,42,7,giftScarlet,6,22,3);
    for(const s of sides)disc(s*8,7,2.5,black,14,3,8);
    disc(0,2,7,0xf39866,18,8,12);line(-5,-6,4,-6,2,copper,17,3);
  },
  'st-comet':({box,disc,line,poly,sides})=>{
    box(0,-38,60,12,dark,-4,31,5);box(0,-33,55,5,brass,0,30,2);
    disc(0,2,38,0x244178,0,38,26);disc(0,2,35,0x357298,16,10,26);disc(0,2,30,navy,21,5,24);
    for(let j=-1;j<=1;j++)run(line,[[8,2],[-4+j*3,-9],[-22,-12+4*j]],3.2,j?silver:light,24,4);
    disc(11,9,11,0xf39544,24,6,14);disc(12,10,7,porcelain,27,5,12);
    run(line,[[-25,10],[-20,19],[-11,26],[0,28]],3,light,24,3);
    for(const [x,y] of [[16,-12],[-7,12],[-5,-20]])disc(x,y,1.9,giftHoney,25,3,6);
  },
  'st-gloves':({box,poly,disc,line,sides})=>{
    for(const s of sides){
      const x=23*s,dy=s*4;
      box(x,-27+dy,32,25,claret,0,23,6);box(x,-28+dy,32,13,ivory,10,6,3);
      box(x,-28+dy,16,8,red,14,3,2);
      box(x,10+dy,42,59,red,0,32,15);box(x,18+dy,41,34,giftScarlet,9,20,13);
      line(x-12*s,12+dy,x-13*s,-7+dy,15,claret,13,12);
      disc(x-11*s,11+dy,8,red,16,12,12);
      line(x-10,-13+dy,x+11,-13+dy,2,gold,16,3);
      line(x+9*s,31+dy,x+13*s,22+dy,3,0xff9672,19,3);
    }
    run(line,[[-36,16],[-32,22],[-35,11],[-29,17],[-25,13],[-16,18]],2.3,black,21,3);
    run(line,[[-35,8],[-29,11],[-26,6],[-21,11],[-18,7]],2,brass,21,3);
  },
  'st-owl':({box,poly,disc,line,sides})=>{
    box(0,-42,48,9,wood,0,25,4);box(0,-36,39,5,gold,1,19,2);
    box(0,-7,37,57,plum,0,29,14);disc(0,-12,15,brass,13,6,15);
    for(const s of sides){
      poly([[2*s,28],[21*s,46],[23*s,13],[13*s,5]],plum,-1,18,2);
      line(s*18,1,s*14,-26,9,navy,8,12);
      disc(s*11,17,13,brass,6,20,16);disc(s*11,17,10,giftHoney,16,7,16);
      disc(s*11,17,5,black,19,6,12);disc(s*11-2,20,2,porcelain,23,2,8);
      for(let j=0;j<3;j++)line(0,-8-j*6,s*7,-4-j*6,3,wood,17,3);
    }
    poly([[-6,9],[6,9],[0,0]],0xed8f27,20,6,1);
  },
  'st-mirrorball':({disc,box,line,times})=>{
    box(0,36,12,12,steel,0,12,3);disc(0,44,7,silver,1,5,12);disc(0,44,4,black,4,3,10);
    disc(0,-1,38,navy,0,28,28);
    const tiles=[light,plum,0x83b7d1,porcelain,0x526aac,silver,0x599daf];
    for(let j=-4;j<=4;j++){
      const steps=[4,4,3,3,1][Math.abs(j)];
      for(let i=-steps;i<=steps;i++){
        const y=7.6*j,x=i*7.6,r=Math.hypot(x,y);
        box(x,y-1,7,7,tiles[(73+i*3+j*5)%tiles.length],14+4*(1-r*r/1480),9,0);
      }
    }
    for(const [x,y] of [[-15,14],[22,-8]]){
      line(x-8,y,x+8,y,2.4,porcelain,23,3);line(x,y-10,x,y+10,2.4,porcelain,23,3);
    }
  },
  'st-parrot':({poly,box,disc,line,sides,ring})=>{
    for(const s of sides)poly([[s*9,-8],[s*5,-50],[s*18,-34],[s*18,-9]],s>0?guestBlue:mint,-4,10,2);
    box(0,-22,47,6,wood,3,11,3);
    for(const s of sides)box(s*8,-21,7,9,gold,10,6,2);
    box(-4,0,35,52,0x2a7559,0,24,13);
    disc(-2,25,18,mint,0,22,16);disc(4,26,12,giftHoney,10,9,13);
    disc(7,29,5,black,15,4,10);disc(8,31,2,ivory,18,2,7);
    poly([[11,28],[21,26],[27,18],[25,10],[17,15],[12,16]],brass,8,14,2);
    poly([[-21,9],[-9,9],[-8,-6],[-21,-18]],guestBlue,10,6,2);
    disc(2,-3,11,brass,14,6,14);disc(2,-3,8,iron,18,4,12);
    ring(7,2,-3,8,(x,y)=>disc(x,y,1.8,gold,20,3,6));disc(2,-3,4,giftHoney,21,4,10);
    box(-22,11,10,4,brass,0,6,1);for(const s of sides)disc(-27,11+4*s,5,brass,1,5,9);
  },
  'st-theremin':({box,poly,line,disc,sides,times})=>{
    box(0,-6,86,38,dark,0,25,5);box(0,-6,81,33,wood,10,10,4);
    box(0,-6,72,25,iron,15,5,2);box(8,-3,19,12,glass,18,5,2);
    for(const s of sides){
      disc(26*s,-7,7,black,18,7,13);disc(26*s,-7,5,silver,21,5,12);
      line(26*s,-6,28*s,-3,2,black,24,3);
    }
    times(4,j=>box(-16+j*3,-7,1.7,13,black,18,3,0));
    line(6,-6,11,0,2.5,ivory,21,3);
    box(33,16,10,8,brass,0,11,2);line(33,19,33,40,4,silver,0,5);disc(33,40,3,light,1,5,10);
    run(line,[[-41,6],[-51,10],[-57,4],[-57,-10],[-50,-16],[-42,-13]],4,silver,0,5);
  },
};

export const bigFindIds=Object.keys(models);
