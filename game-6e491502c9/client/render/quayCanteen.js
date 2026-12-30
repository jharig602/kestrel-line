// Union Canteen. Three folded decks step up from the entrance to the
// raised kitchen exhaust line. The front shutters carry the daily menu.
import {box,envelope,sides,slope} from './blackpineJoinery.js';
import {faces,can,disk,cream,iron,tin,frost,gutters} from './depotFabric.js';
import {board,light} from './basinDetails.js';
import {valleySheet} from './valleySheet.js';
const green='#296056',wine='#983729',milk='#e5dac3',tile='#bf9971',zinc='#767977';
function blackboard(a,trim,u){
  trim(u,.172,.148,2.36,1.631,.128,green);
  trim(u,.256,.216,2.197,1.437,.089,'#37413e');
  trim(u,.202,.302,2.319,.121,.193,wine);
  trim(u,1.468,.271,1.293,.087,.026,milk);
  for(let i=0;i<6;i++){
    const w=.726+.519*Math.sin(i*1.71+u)**2;
    trim(u-.922+w/2,1.262-i*.159,.271,w,.046,.032,cream);
    trim(u+.712,1.262-i*.159,.274,.251,.055,.032,tile);
  }
  for(const k of sides){
    const X=a.x+u+1.751*k,F=a.z+a.d/2;
    box(a.model.bits,X,.562,F+.186,1.214,1.123,.216,green);
    disk(a.model.bits,X,1.133,F+.274,.919,.167,wine);
    disk(a.model.bits,X,1.133,F+.377,.749,.093,milk);
    disk(a.model.bits,X,1.133,F+.442,.509,.067,cream);
    for(const side of sides){
      trim(u+1.751*k+.467*side,.782,.316,.049,.624,.073,tin);
      if(side<0)for(let j=-1;j<=1;j++)trim(u+1.751*k-.467+j*.068,1.311,.319,.031,.218,.079,tin);
      else trim(u+1.751*k+.484,1.173,.324,.094,.357,.082,tin);
    }
  }
}
function kitchen({x,z,w,d,model},h){
  const span=w/2+.327,run=d/2+.369,{bits}=model;
  // Continuous valleys between standing-seam pitches. The lower
  // front section faces the dining room, the taller back one the kitchen.
  const folds=[[-run,0],[-4.412,1.945],[-2.431,.473],[.18,1.674],[2.453,.394],[4.395,1.31],[run,0]];
  for(let j=1;j<folds.length;j++){
    const [a,A]=folds[j-1],[b,B]=folds[j];
    valleySheet(model,x,span,z+a,z+b,h+A,h+B,h,j%2?zinc:'#7d8c88',green,wine);
    if(j>1)box(bits,x,h+A-.087,z+a,span*2+.132,.167,.311,j%2?iron:tin);
  }
  gutters({model,x,z},span,run,h,green);
  box(bits,x,h+1.853,z-4.342,17.013,.427,1.121,tin);
  frost(model,x,h+2.28,z-4.342,17.005,1.112,.173);
  for(const j of [-1,0,1]){
    const X=x+j*7.193,Z=z-4.342;
    box(bits,X,h+1.346,Z,2.391,1.164,2.272,iron);
    box(bits,X,h+2.436,Z,2.583,.178,2.419,tin);
    frost(model,X,h+2.614,Z,2.579,2.412,.133);
    can(bits,X,h+3.236,Z,1.286,1.411,zinc);
    for(const y of [2.736,3.476])can(bits,X,h+y,Z,1.412,.091,iron);
    can(bits,X,h+3.962,Z,1.748,.145,wine);
    can(bits,X,h+4.049,Z,1.192,.047,iron);
    model.vents.push([X,h+4.136,Z]);
  }
  // Flush glazing on the broad north-facing strip of the dining roof.
  const rise=(1.674-.473)/2.611;
  for(let j=-4;j<=4;j++){
    const X=x+j*2.224,Y=h+1.071,Z=z-1.129;
    slope(bits,X,Y+.036,Z,2.19,.161,2.127,rise,green);
    slope(model.panes,X,Y+.149,Z,2.038,.088,2.014,rise,'#487079');
    slope(bits,X,Y+.209,Z,.074,.093,2.042,rise,tin);
    frost(model,X,Y+.194,Z,2.151,2.028,.167,rise);
  }
}
export function quayCanteen(map,p){
  const a=envelope(p.q),{x,z,d,model}=a,{bits}=model,F=z+d/2,h=4.396;
  faces(map,p,a,h,tile,green,milk,f=>{
    const {trim,front,L,bays}=f;
    for(const {u,width,door,glass} of bays){
      if(door||glass)continue;
      for(let j=0;j<width;j++){
        const X=u-width/2+j+.5;
        trim(X,.184,.077,.983,.503,.102,green);
        trim(X,.703,.067,.98,1.179,.083,milk);
      }
      if(front&&width>=5)blackboard(a,trim,u);
    }
    trim(0,1.978,.132,L,.246,.217,wine);
    trim(0,3.913,.132,L+.182,.272,.332,green);
    trim(0,4.174,.158,L+.217,.112,.352,milk);
    const n=L===22?8:5;
    for(let i=0;i<n;i++){
      const u=(i-(n-1)/2)*L/n;
      if(front&&Math.abs(u)<5.5)continue;
      light(model,f,u,2.713,L/n-.258,.967,4,2,green,'#52777a');
    }
  });
  board(a,'UNION CANTEEN',2.884,.422,9.182,.879,wine);
  for(const k of sides){
    const X=x+7.733*k;
    slope(bits,X,2.396,F+.612,6.422,.112,1.409,-.214,green);
    frost(model,X,2.452,F+.612,6.413,1.395,.145,-.214);
    box(bits,X,2.074,F+1.284,6.437,.193,.102,milk);
    box(bits,X,2.075,F+1.352,6.439,.07,.069,wine);
  }
  box(bits,x,2.228,F+.731,9.169,.157,1.753,wine);
  box(bits,x,2.363,F+.931,9.218,.157,2.103,milk);
  box(bits,x,2.434,F+1.992,9.226,.169,.109,green);
  frost(model,x,2.52,F+.931,9.216,2.094,.196);
  kitchen(a,h);
  return model;
}
