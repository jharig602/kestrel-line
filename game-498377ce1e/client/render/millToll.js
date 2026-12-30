// The south face looks out over the river. Visitors enter from the
// wagon lane to the north or through the walk-in door on the west.
import {box,sides,envelope,slope} from './blackpineJoinery.js';
import {board,light,hip} from './basinDetails.js';
import {can,disk,faces,cream,iron,frost} from './depotFabric.js';
import {lintel} from './millJoinery.js';
const russet='#87442c',brown='#654532',teal='#225550',stone='#b39a79',brass='#b98842';
function clock(model,x,y,z){
  const {bits}=model;
  disk(bits,x,y,z+.129,1.994,.252,teal);
  disk(bits,x,y,z+.282,1.802,.103,brass);
  disk(bits,x,y,z+.354,1.586,.079,cream);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    const tick=r=>[x+r*Math.sin(a),y+r*Math.cos(a),z+.412];
    bits.limb(tick(i%3?.597:.514),tick(.713),.066,iron);
  }
  bits.limb([x,y,z+.454],[x-.383,y+.199,z+.454],.087,iron);
  bits.limb([x,y,z+.469],[x+.186,y+.491,z+.469],.063,iron);
  disk(bits,x,y,z+.499,.132,.065,russet);
}
function lantern(model,x,y,z){
  const {bits,panes}=model;
  box(bits,x,y-1.211,z,4.352,1.387,4.638,brown);
  box(bits,x,y+.088,z,4.681,.286,4.915,stone);
  box(panes,x,y+.327,z,4.291,1.414,4.401,'#546e72');
  for(const k of sides){
    for(let j=-2;j<=2;j++){
      box(bits,x+j*1.068,y+.247,z+2.229*k,.126,1.595,.156,cream);
      box(bits,x+2.161*k,y+.247,z+j*1.107,.151,1.595,.133,cream);
    }
    box(bits,x+2.183*k,y+.917,z,.129,.067,4.569,teal);
    box(bits,x,y+.917,z+2.24*k,4.441,.067,.119,teal);
  }
  // A separate peaked copper hood drains to the two long sides.
  for(const k of sides){
    slope(bits,x,y+2.422,z+1.33*k,5.103,.165,2.677,-k*.523,teal);
    frost(model,x,y+2.504,z+1.33*k,5.093,2.669,.163,-k*.523);
    for(let i=-4;i<=4;i++){
      const t=1-Math.abs(i)/4.5;
      box(bits,x+k*2.144,y+1.709,z+i*.498,.148,t*1.413,.516,brown);
    }
  }
  box(bits,x,y+3.057,z,5.219,.151,.233,brass);
  can(bits,x,y+3.812,z,.122,1.274,iron);
  bits.limb([x-.68,y+4.236,z],[x+.72,y+4.236,z],.092,brass);
  bits.limb([x-.73,y+4.236,z],[x-.422,y+4.058,z],.079,brass);
  bits.limb([x-.73,y+4.236,z],[x-.422,y+4.421,z],.079,brass);
  box(bits,x+.576,y+4.031,z,.302,.412,.074,brass);
}
export function millToll(map,p){
  const a=envelope(p.q),{x,z,d,model}=a,{bits}=model,F=z+d/2,h=4.139;
  faces(map,p,a,h,russet,teal,stone,f=>{
    const {trim,bays,L,front}=f;
    lintel(f);
    trim(0,2.223,.086,L,.167,.196,stone);
    trim(0,3.811,.134,L+.156,.214,.238,brown);
    for(const {u,door,glass,width} of bays){
      if(door||glass)continue;
      for(let i=0;i<width;i++){
        const U=u-width/2+i+.5;
        trim(U,.217,.079,.94,1.584,.103,brown);
        trim(U,.318,.147,.776,1.377,.072,russet);
      }
    }
    for(let i=-2;i<=2;i++){
      if(front&&Math.abs(i)!==2)continue;
      light(model,f,i*L/5,2.633,L/5-.413,.929,4,2,teal,'#48646b');
    }
    if(!front)return;
    // Closed toll register with a speaking grille and payment tray.
    trim(-1.5,.177,.204,3.847,1.742,.167,teal);
    trim(-1.5,.831,.289,3.49,.948,.121,brown);
    for(let i=-7;i<=7;i++)trim(-1.5+i*.218,.937,.376,.06,.792,.084,brass);
    trim(-1.5,.786,.363,3.693,.129,.649,stone);
    trim(-1.5,.461,.296,1.129,.168,.111,iron);
    clock(model,x+5,1.162,F+.121);
  });
  board(a,'TOLL HOUSE',2.706,.44,6.628,.837,teal);
  slope(bits,x+1,2.527,z-d/2-.372,3.618,.143,.826,.219,teal);
  frost(model,x+1,2.598,z-d/2-.372,3.612,.817,.127,.219);
  const H=hip(a,h,.418,'#574d48',brown);
  lantern(model,x,H,z);
  return model;
}
