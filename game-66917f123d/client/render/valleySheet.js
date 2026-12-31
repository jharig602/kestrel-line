// Shared zinc sheet, rake flashing and the snow on top. The front drip
// strip and the gable treatment belong to the individual building.
import {THREE} from './surface.js';
import {sides,box,slope} from './blackpineJoinery.js';
import {roofing} from './blackpineRoofSteel.js';
import {depositGrid} from './roofDeposits.js';

export function valleySheet(model,x,span,a,b,low,high,base,colour,wall,cap,[rows,columns]=[44,13]){
  const pitch=(high-low)/(b-a),height=v=>low+pitch*(v-a);
  const {facade,bits}=model;
  roofing(model,x,span,a,b,low,high,new THREE.Color(colour).toArray());
  for(const k of sides){
    const edge=x+k*(span-.331);
    const start=facade.p.length;
    box(facade,edge,base-.123,(a+b)/2,.172,Math.max(low,high)-base+.148,b-a,wall);
    for(let j=start;j<facade.p.length;j+=3)if(facade.p[j+1]>base-.051)facade.p[j+1]=height(facade.p[j+2])-.054;
    slope(bits,edge+.137*k,(low+high)/2-.128,(a+b)/2,.437,.219,b-a+.032,pitch,cap);
  }
  depositGrid(model,rows,columns,false,(u,v)=>{
    const X=x+(2*u-1)*span,Z=a+(b-a)*v;
    const depth=.173+.023*Math.cos(3*X+Z)+.024*Math.sin(5*Z+X)+.053*(pitch>0?v:1-v)**3;
    return {base:[X,height(Z)-.027,Z],depth};
  });
}
