// Plate Archive. Light-tight transfer lockers, paired darkroom exhausts
// and a long, screened ridge monitor with an overhanging rain cap.
import {box,envelope,sides,slope} from './blackpineJoinery.js';
import {can,faces,iron,tin} from './depotFabric.js';
import {board,light} from './basinDetails.js';
import {lintel} from './millJoinery.js';
import {deck} from './relayHardware.js';
import {depositGrid} from './roofDeposits.js';

const claret='#733f3c',clay='#aa6649',brass='#bb975c',stone='#c5b99c',ink='#353941';
function darkroom(a,h){
  const {model,x,z}=a,b=model.bits,H=deck(a,h,-1.173,1.643,clay,ink,'#585456',[20,6]),V=z-1.173;
  box(b,x,H-.883,V,11.442,1.927,3.113,claret);
  for(const k of sides){
    const X=x+k*7.664;
    box(b,X,H-.768,V,1.797,1.114,2.088,ink);
    can(b,X,H+.762,V,1.154,.964,tin);
    can(b,X,H+1.348,V,1.673,.297,ink);
    can(b,X,H+1.503,V,1.779,.128,brass);
    model.vents.push([X,H+1.594,V]);
    for(let j=0;j<5;j++)box(b,x,H+.021+j*.204,V+k*1.568,11.33,.109,.274,ink);
    for(let j=-2;j<=2;j++)box(b,x+j*2.677,H-.116,V+k*1.683,.109,1.227,.162,stone);
  }
  slope(b,x,H+1.184,V,12.023,.185,3.905,.081,iron);
  box(b,x,H+.958,V-1.941,12.064,.173,.116,tin);
  depositGrid(model,17,6,false,(u,v)=>({base:[x+11.997*(u-.5),H+1.263+.313*(v-.5),V+3.863*(v-.5)],depth:.192+.026*Math.sin(17*u+4*v)}));
}
export function relayPlates(map,p){
  const a=envelope(p.q),{model,x,z,d}=a,b=model.bits,h=4.361;
  faces(map,p,a,h,clay,claret,stone,f=>{
    const {front,bays,L,trim}=f;
    if(front)lintel(f);
    for(const {u,width,door,glass} of bays)if(!door&&!glass){
      trim(u,.023,.094,width-.031,.411,.157,claret);
      if(width>2)for(const k of sides){
        const U=u+k*(width/2-.29);
        trim(U,.127,.107,.385,1.893,.231,claret);
        trim(U,1.934,.121,.489,.184,.266,stone);
      }
    }
    trim(0,2.252,.115,L+.177,.159,.233,stone);
    for(let i=-2;i<=2;i++)if(!front||Math.abs(i)>1){
      const U=L*i/5;
      light(model,f,U,2.844,L/5-.667,.902,3,1,ink,'#675a58');
      for(const k of sides)trim(U,3.236+k*.188,.251,L/5-.529,.091,.204,claret);
    }
    trim(0,4.012,.136,L+.23,.133,.266,claret);
  });
  const F=z+d/2;
  for(const U of [x-3.467,x+3.469]){
    box(b,U,.452,F+.217,2.263,1.379,.328,ink);
    for(let i=0;i<4;i++){
      const Y=.512+.318*i;
      box(b,U,Y,F+.411,2.064,.264,.089,claret);
      box(b,U,Y+.049,F+.493,.771,.146,.133,brass);
      box(b,U,Y+.067,F+.569,.601,.076,.056,stone);
    }
  }
  board(a,'PLATE  ARCHIVE',2.926,.482,7.214,.841,ink);
  darkroom(a,h);
  return model;
}
