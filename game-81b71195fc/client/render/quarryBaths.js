// Redwater wash facilities. Raised rubber boot racks and showers occupy
// the solid bays. The hot water cylinders sit on steel saddles along the
// ridge. The north side is separately ventilated over the locker rooms.
import {THREE,matrixAt} from './surface.js';
import {box,envelope,sides,slope} from './blackpineJoinery.js';
import {faces,can,disk,cream,tin,iron,frost,gutters} from './depotFabric.js';
import {board,light} from './basinDetails.js';
import {valleySheet} from './valleySheet.js';
import {lintel} from './millJoinery.js';
import {depositGrid} from './roofDeposits.js';

const cobalt='#31516a',teal='#427776',creamTile='#d2cbb0',blueTile='#86a5aa',orange='#b44b25',lead='#555f60';
const drum=new THREE.CylinderGeometry(.5,.5,1,32).rotateZ(Math.PI/2);
const mould=new THREE.SphereGeometry(.5,12,7);
function boots(a,u){
  const {x,z,d,model}=a,X=x+u,F=z+d/2,{bits}=model;
  box(bits,X,.192,F+.132,4.417,1.602,.163,cobalt);
  for(const k of sides)box(bits,X+k*2.17,.147,F+.284,.123,1.702,.363,tin);
  for(let j=0;j<2;j++){
    const y=.221+j*.751;
    box(bits,X,y,F+.322,4.377,.08,.544,tin);
    for(let i=-2;i<=2;i++){
      if(j===0&&i===1)continue;
      for(const s of sides){
        const U=X+i*.808+s*.153,c=(i+j)%2?lead:'#88602e';
        box(bits,U,y+.089,F+.433,.257,.071,.41,iron);
        bits.add(mould,matrixAt(U,y+.216,F+.434,.252,.196,.411),c);
        can(bits,U,y+.406,F+.361,.238,.456,c);
        can(bits,U,y+.612,F+.361,.252,.073,orange);
        can(bits,U,y+.648,F+.361,.184,.022,iron);
      }
    }
  }
  box(bits,X,1.731,F+.301,4.556,.128,.554,cobalt);
}
function shower(a,u){
  const {x,z,d,model}=a,X=x+u,F=z+d/2,{bits}=model;
  box(bits,X,.176,F+.157,4.391,1.721,.126,blueTile);
  for(let j=0;j<4;j++)box(bits,X+(j-1.5)*1.071,.188,F+.287,.083,1.691,.194,creamTile);
  for(let i=-1;i<=1;i++){
    const U=X+i*1.069;
    can(bits,U,1.193,F+.345,.081,1.132,tin);
    box(bits,U,1.683,F+.426,.084,.108,.347,tin);
    can(bits,U,1.641,F+.557,.31,.087,iron);
    disk(bits,U,.771,F+.322,.267,.196,tin);
    disk(bits,U,.771,F+.446,.173,.088,i%2?orange:cobalt);
    box(bits,U,.292,F+.427,.777,.103,.521,creamTile);
    box(bits,U,.416,F+.554,.084,.106,.178,tin);
  }
}
function cylinder(model,X,h,Z){
  const {bits}=model,Y=h+1.211;
  for(const s of sides){
    box(bits,X+2.773*s,h-.328,Z,.316,.943,2.388,lead);
    box(bits,X+2.773*s,h-.121,Z,.493,.193,2.717,tin);
  }
  bits.add(drum,matrixAt(X,Y,Z,7.538,2.047,2.047),blueTile);
  for(const k of sides){
    bits.add(drum,matrixAt(X+3.752*k,Y,Z,.233,2.13,2.13),orange);
    bits.add(drum,matrixAt(X+3.917*k,Y,Z,.237,1.805,1.805),teal);
    bits.add(drum,matrixAt(X+4.105*k,Y,Z,.343,.575,.575),tin);
    can(bits,X+4.264*k,h+.528,Z,.319,1.572,lead);
    can(bits,X+4.264*k,h+.637,Z,.439,.118,orange);
    for(let i=0;i<2;i++)bits.add(drum,matrixAt(X+k*(.794+i*1.979),Y,Z,.123,2.154,2.154),lead);
  }
  depositGrid(model,27,16,false,(u,v)=>{
    const a=(v-.5)*2.507;
    return {base:[X+7.629*(u-.5),Y+1.003*Math.cos(a),Z+1.004*Math.sin(a)],
      depth:.062+.142*Math.cos(a)**2};
  });
}
function roof(a,h){
  const {x,z,w,d,model}=a,{bits}=model,run=d/2+.35,span=w/2+.347;
  const R=z-.487,H=h+2.195;
  valleySheet(model,x,span,z-run,R,h,H,h,'#6f8185',teal,cobalt);
  valleySheet(model,x,span,R,z+run,H,h,h,'#8e9997',blueTile,cobalt);
  gutters(a,span,run,h,cobalt);
  box(bits,x,H-.052,R,w+.879,.195,.311,lead);
  const k=2.195/(z+run-R),V=z+3.553,Y=H-k*(V-R);
  for(const s of sides){
    const X=x+s*5.467;
    cylinder(model,X,H,R);
    // Paired heat collectors follow the standing seams.
    for(let i=-2;i<=2;i++){
      const U=X+i*1.913;
      slope(bits,U,Y+.133,V,1.874,.238,4.623,-k,lead);
      slope(model.panes,U,Y+.29,V,1.694,.124,4.426,-k,'#294351');
      for(let j=-3;j<=3;j++)slope(bits,U+.244*j,Y+.381,V,.039,.041,4.392,-k,teal);
      frost(model,U,Y+.359,V,1.831,4.519,.156,-k);
    }
    const Z=z-4.833,y=H-(R-Z)*2.195/(R-z+run);
    box(bits,X,y-.417,Z,5.214,1.054,2.33,lead);
    box(bits,X,y+.529,Z,5.465,.207,2.547,cobalt);
    frost(model,X,y+.736,Z,5.461,2.543,.151);
    for(const j of sides){
      const U=X+1.278*j;
      can(bits,U,y+1.016,Z,1.459,.634,tin);
      can(bits,U,y+1.361,Z,1.712,.144,teal);
      can(bits,U,y+1.431,Z,1.398,.094,iron);
      model.vents.push([U,y+1.541,Z]);
    }
  }
}
export function quarryBaths(map,p){
  const a=envelope(p.q),{model,x,z,d}=a,h=4.574,F=z+d/2,{bits}=model;
  faces(map,p,a,h,'#8e9691',cobalt,cream,f=>{
    const {trim,bays,front,L}=f;
    lintel(f);
    for(const {u,width,door,glass} of bays){
      if(door||glass)continue;
      if(front&&width===5){if(u<0)boots(a,u);else shower(a,u);continue;}
      for(let j=0;j<width;j++)for(let k=0;k<4;k++)trim(u-width/2+j+.5,.212+.417*k,.092,.977,.397,.094,k?creamTile:teal);
    }
    trim(0,2.225,.134,L,.158,.211,cobalt);
    trim(0,4.166,.185,L+.16,.177,.327,teal);
    trim(0,4.048,.146,L+.174,.114,.264,orange);
    const n=L>19?8:5;
    for(let j=0;j<n;j++){
      const U=L*((j+.5)/n-.5);
      if(front&&Math.abs(U)<4.689)continue;
      light(model,f,U,2.741,L/n-.392,1.091,4,2,cream,'#729099');
    }
  });
  board(a,'MINER BATHS',2.987,.428,8.151,.883,cobalt);
  box(bits,x+.5,2.394,F+.816,4.742,.169,1.812,teal);
  box(bits,x+.5,2.545,F+.878,4.904,.154,1.866,cream);
  frost(model,x+.5,2.697,F+.878,4.896,1.851,.183);
  roof(a,h);
  return model;
}
