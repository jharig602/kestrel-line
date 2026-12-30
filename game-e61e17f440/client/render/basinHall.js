// The longshoremen’s bunk hall. The lower gambrel slopes wrap the three
// dormers. The deep entry porch is carried by wall ties, clear of players.
import {box,envelope,sides,slope} from './blackpineJoinery.js';
import {faces,can,gutters,frost,iron,tin,cream} from './depotFabric.js';
import {arc} from './arcadeJoinery.js';
import {board} from './basinDetails.js';
import {valleySheet} from './valleySheet.js';

const blue='#344c59',tar='#3f4046',red='#803726',wood='#674333',glass='#647573';
export function basinHall(map,p){
  const a=envelope(p.q),{x,z,w,d,model}=a,{bits}=model,F=z+d/2,h=3.606;
  faces(map,p,a,h,'#ac9273',blue,cream,f=>{
    const {trim,bays,front,L,beam}=f;
    for(const {u,width,door,glass} of bays){
      if(door||glass)continue;
      for(let j=0;j<8;j++)
        trim(u,.236+j*.211,.076,width-.023,.198,.086,j%2?'#9b7355':'#a27958');
      for(const s of sides)trim(u+s*(width/2-.094),.179,.123,.153,1.839,.168,blue);
      if(front&&width>2){
        trim(u,.628,.162,1.761,1.109,.137,wood);
        for(const k of [-1,0,1]){
          trim(u+k*.501,.761,.242,.443,.793,.064,k===1?'#bc9964':cream);
          for(let j=0;j<4;j++)trim(u+k*.501,1.033+j*.085,.279,.302,.028,.026,blue);
        }
      }
    }
    trim(0,1.94,.122,L,.179,.2,blue);
    trim(0,3.314,.143,L+.108,.181,.21,cream);
    for(let j=0;j<L;j++){
      const u=j+.5-L/2;
      if(front&&Math.abs(u)<4)continue;
      trim(u,2.102,.101,.087,1.201,.149,blue);
      beam([u-.458,2.248,.097],[u,3.078,.097],.091,wood);
    }
  });
  board(a,'DOCKERS’ HALL',2.469,.463,6.61,.742,blue);
  slope(bits,x+1,2.232,F+.71,6.991,.117,1.594,-.129,blue);
  frost(model,x+1,2.291,F+.71,6.991,1.594,.131,-.129);
  box(bits,x+1,2.018,F+1.489,7.053,.215,.154,cream);
  for(let j=-11;j<=11;j++)box(bits,x+1+j*.298,1.939,F+1.469,.179,.146,.141,blue);
  for(const s of sides){
    const X=x+1+3.28*s;
    bits.limb([X,2.165,F+1.449],[X,2.42,F+.113],.074,iron);
    const X0=x+s*5.842,Y=2.82;
    const P=(u,v)=>[X0+u,Y+v,F+.256];
    bits.limb(P(0,-.456),P(0,.392),.076,cream);
    bits.limb(P(-.283,.206),P(.283,.206),.077,cream);
    arc(bits,t=>P(.391*Math.cos(t),.412*Math.sin(t)),Math.PI,Math.PI*2,10,.082,cream);
    arc(bits,t=>P(.101*Math.cos(t),.4+.101*Math.sin(t)),0,2*Math.PI,10,.067,cream);
  }
  const span=w/2+.341,run=d/2+.423;
  for(const s of sides){
    const lower=z+s*run,breakAt=z+s*3.016;
    const sheet=(a,b,A,B,c)=>valleySheet(model,x,span,Math.min(a,b),Math.max(a,b),a<b?A:B,a<b?B:A,h,c,red,blue);
    sheet(lower,breakAt,h,h+2.349,tar);
    sheet(breakAt,z,h+2.349,h+3.108,'#596673');
    box(bits,x,h+2.302,breakAt,w+.794,.147,.232,tin);
    const X=x+s*6.13;
    box(bits,X,h+1.949,z-.697,1.125,2.007,.935,red);
    box(bits,X,h+3.883,z-.697,1.351,.171,1.166,cream);
    frost(model,X,h+4.053,z-.697,1.351,1.166,.159);
    for(const j of sides){
      can(bits,X+j*.297,h+4.324,z-.697,.388,.621,red);
      can(bits,X+j*.297,h+4.633,z-.697,.443,.102,wood);
      can(bits,X+j*.297,h+4.681,z-.697,.328,.037,iron);
      model.vents.push([X+j*.297,h+4.717,z-.697]);
    }
  }
  box(bits,x,h+3.079,z,w+.828,.141,.277,blue);
  for(let j=-1;j<=1;j++){
    const X=x+j*4.853;
    box(bits,X,h+.144,F-.69,2.184,1.962,1.736,blue);
    box(model.panes,X,h+.472,F+.209,1.827,1.374,.139,glass);
    for(let i=-2;i<=2;i++)box(bits,X+i*.455,h+.422,F+.324,.091,1.459,.114,cream);
    for(let i=0;i<=2;i++)box(bits,X,h+.422+i*.691,F+.343,1.932,.085,.128,cream);
    slope(bits,X,h+2.101,F-.771,2.549,.167,2.542,-.136,tar);
    frost(model,X,h+2.185,F-.771,2.549,2.542,.19,-.136);
  }
  gutters(a,span,run,h,blue);
  return model;
}
