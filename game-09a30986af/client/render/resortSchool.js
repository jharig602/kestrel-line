// Ski School. The line of small practice gates repeats on the raised
// entrance canopy. A school clock sits below the off-centre ridge.
import {box,envelope,sides} from './blackpineJoinery.js';
import {faces,gutters,iron,cream,disk,sunshade} from './depotFabric.js';
import {board,light} from './basinDetails.js';
import {lintel} from './millJoinery.js';
import {valleySheet} from './valleySheet.js';

const ochre='#d29439',blue='#2c6272',scarlet='#b23a31',slate='#415861';
export function resortSchool(map,p){
  const a=envelope(p.q),{x,z,w,d,model}=a,b=model.bits,F=z+d/2,h=4.364;
  faces(map,p,a,h,ochre,blue,cream,f=>{
    const {front,L,trim,bays}=f;
    if(front)lintel(f);
    for(const {u,width,door,glass} of bays)if(!door&&!glass){
      for(let i=0;i<width;i++)trim(u-width/2+i+.5,.126,.11,.895,.538,.131,i%2?blue:'#417482');
      for(const s of sides)trim(u+s*(width/2-.122),.061,.103,.113,2.169,.178,cream);
    }
    trim(0,2.244,.098,L+.28,.159,.171,blue);
    trim(0,4.031,.108,L+.179,.119,.187,cream);
    if(front)for(const k of sides)light(model,f,k*6.31,2.76,4.5,.94,4,1,blue,'#688a97');
    else light(model,f,0,2.72,L-1.651,.971,Math.ceil(L/1.39),1,blue,'#688a97');
  });
  sunshade(model,x,F,2.516,6.833,1.268,blue,cream);
  board(a,'SKI  SCHOOL',2.83,.451,5.672,.58,blue);
  for(const k of sides){
    for(let j=0;j<3;j++){
      const u=x+k*(2.09+j*1.139),c=(j+(k>0?1:0))%2?scarlet:blue;
      box(b,u,.167,F+.278,.086,1.864,.101,iron);
      box(b,u+k*.338,1.335,F+.262,.628,.582,.09,c);
      box(b,u+k*.34,1.566,F+.322,.508,.109,.044,cream);
      box(b,u,.199,F+.25,.272,.272,.261,c);
    }
  }
  // Two hands share a single enamel face above the sign.
  disk(b,x,3.788,F+.174,.726,.166,blue);
  disk(b,x,3.788,F+.272,.592,.064,cream);
  b.limb([x,3.788,F+.337],[x+.163,3.862,F+.337],.047,scarlet);
  b.limb([x,3.788,F+.337],[x-.092,4.008,F+.337],.04,iron);
  const S=w/2+.35,R=d/2+.372,H=h+2.574,T=z-2.031;
  valleySheet(model,x,S,z-R,T,h,H,h,slate,ochre,blue,[22,8]);
  valleySheet(model,x,S,T,z+R,H,h,h,slate,ochre,blue,[22,12]);
  box(b,x,H-.035,T,S*2+.132,.151,.27,blue);
  for(const k of sides){
    const v=z+R-1.332,y=h+1.332*(H-h)/(z+R-T);
    box(b,x+k*5,y+.201,v,8.459,.126,.092,ochre);
    for(let j=-2;j<=2;j++)box(b,x+k*5+j*1.829,y-.088,v,.107,.32,.155,iron);
  }
  gutters(a,S,R,h,iron);
  return model;
}
