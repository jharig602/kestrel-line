// Pilgrim House has a timber drying porch and a pair of deep,
// cross-gabled attic windows with open timber trusses.
import {box,sides,envelope,slope} from './blackpineJoinery.js';
import {board,light} from './basinDetails.js';
import {faces,can,cream,iron,frost,gutters} from './depotFabric.js';
import {valleySheet} from './valleySheet.js';
import {depositGrid} from './roofDeposits.js';
import {lintel,wedge} from './millJoinery.js';

const oak='#64402d',pine='#335244',cedar='#8e5e3d',moss='#64716a',clay='#863d29',stone='#b49b7e';
function attic(model,X,h,Z){
  const {bits}=model;
  box(bits,X,h+.713,Z-1.816,4.659,2.279,3.846,oak);
  box(model.panes,X,h+1.52,Z+.141,4.132,1.271,.1,'#566970');
  for(let i=-4;i<=4;i++)box(bits,X+i*.511,h+1.479,Z+.229,.093,1.376,.126,cream);
  box(bits,X,h+2.167,Z+.266,4.228,.062,.088,cream);
  box(bits,X,h+1.356,Z+.244,4.727,.147,.474,stone);
  for(const k of sides){
    wedge(bits,X+k*1.156,h+2.842,Z-1.815,2.312,3.846,h+3.621,-.571*k,0,cedar);
    bits.limb([X,h+4.181,Z+.189],[X+k*2.504,h+2.814,Z+.189],.169,cream);
    bits.limb([X,h+2.861,Z+.218],[X+k*1.194,h+3.512,Z+.218],.116,oak);
    // Slates follow the cross-gable, with snow sampling the same planes.
    wedge(bits,X+1.278*k,h+2.769,Z-1.748,2.556,4.243,h+3.665,-.571*k,0,moss);
  }
  box(bits,X,h+2.787,Z+.241,4.934,.153,.158,oak);
  box(bits,X,h+2.874,Z+.233,.151,1.242,.154,cream);
  box(bits,X,h+4.313,Z-1.723,.213,.151,4.347,pine);
  depositGrid(model,20,16,false,(u,v)=>{
    const x=(u-.5)*5.105;
    return {base:[X+x,h+4.376-Math.abs(x)*.571,Z-1.747+4.234*(v-.5)],depth:.178+.028*Math.sin(x*4)};
  });
}
export function millPilgrim(map,p){
  const a=envelope(p.q),{x,z,w,d,model}=a,{bits}=model,h=4.136,F=z+d/2;
  faces(map,p,a,h,cedar,pine,stone,f=>{
    lintel(f);
    const {bays,trim,L,front}=f;
    trim(0,2.241,.118,L,.209,.207,oak);
    trim(0,3.843,.127,L,.176,.237,pine);
    for(const {u,width,glass,door} of bays){
      if(glass||door)continue;
      for(let j=0;j<7;j++)trim(u,.21+.239*j,.094,width-.014,.232,.102,j%2?cedar:'#845231');
      for(const k of sides)trim(u+k*(width/2-.104),.12,.157,.176,1.872,.152,oak);
      if(front&&width>=4){
        trim(u,1.571,.224,width-.559,.184,.166,cream);
        for(let i=0;i<width-1;i++){
          const X=u+i-(width-2)/2;
          trim(X,1.556,.329,.072,.136,.274,iron);
          trim(X,.558,.412,.723,1.028,.103,i%2?pine:clay);
          trim(X,.664,.469,.717,.097,.039,cream);
        }
      }
    }
    for(let j=-2;j<=2;j++){
      if(front&&Math.abs(j)<2)continue;
      light(model,f,L*j/5,2.732,L/5-.484,.822,4,1,cream,'#5c736e');
    }
  });
  board(a,'PILGRIM HOUSE',2.845,.446,7.144,.811,pine);
  slope(bits,x,2.584,F+.859,10.814,.151,1.819,-.122,pine);
  frost(model,x,2.661,F+.859,10.802,1.817,.152,-.122);
  box(bits,x,2.297,F+1.734,10.913,.241,.148,oak);
  for(let i=-3;i<=3;i++)
    bits.limb([x+i*1.684,2.193,F+.113],[x+i*1.684,2.412,F+1.691],.127,oak);
  const span=w/2+.333,run=d/2+.361,H=h+4.132;
  valleySheet(model,x,span,z-run,z,h,H,h,moss,cedar,oak);
  valleySheet(model,x,span,z,z+run,H,h,h,moss,cedar,oak);
  gutters(a,span,run,h,pine);
  box(bits,x,H-.045,z,span*2+.121,.195,.343,pine);
  for(const k of sides){
    attic(model,x+4.733*k,h,z+5.264);
    const X=x+7.527*k,Z=z-1.326;
    box(bits,X,H-1.55,Z,1.351,2.127,1.041,clay);
    box(bits,X,H+.522,Z,1.532,.19,1.262,stone);
    frost(model,X,H+.712,Z,1.529,1.258,.188);
    can(bits,X,H+.949,Z,.637,.548,clay);
    can(bits,X,H+1.228,Z,.719,.177,iron);
    model.vents.push([X,H+1.375,Z]);
  }
  return model;
}
