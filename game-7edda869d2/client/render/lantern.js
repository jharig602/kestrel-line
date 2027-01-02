// Static mall fixtures. Dimensions are ground metres, y is height.
import { THREE as T,matrixAt } from './surface.js';
const brass='#b99251',jade='#294c49',red='#863e44',porcelain='#eee6d4',walnut='#704931',silver='#82918f',ink='#1e292b';
const drum=new T.CylinderGeometry(.5,.5,1,40),ball=new T.SphereGeometry(.5,9,6),dome=new T.ConeGeometry(.5,1,24);
const put=(b,g,x,y,z,w,h,d,c)=>b.add(g,matrixAt(x,y,z,w,h,d),c,.12);
const palette=[red,jade,'#705970','#af673c','#426478','#aa9952'];
function dummy(b,x,z){
  put(b,drum,x,.045,z,.44,.08,.44,brass);
  for(const side of [-1,1]){
    b.box(x+side*.094,.08,z,.112,.77,.13,porcelain);
    b.box(x+side*.094,.09,z+.064,.137,.085,.26,porcelain);
    b.box(x+side*.246,.88,z,.082,.54,.118,porcelain);
  }
  b.box(x,.78,z,.356,.63,.198,'#e4c29b');
  b.box(x,1.35,z,.179,.2,.15,porcelain);
  put(b,ball,x,1.66,z,.227,.311,.253,porcelain);
  b.box(x,1.384,z+.108,.34,.062,.07,'#b04f46');
}
export function lanternFit(b,f,k) {
  const v=f.venue,x=f.x+f.w/2,z=f.y+f.h/2,c=palette[k%6];
  if(v==='shelter'){
    b.box(x,.05,z,1.92,.24,.89,walnut);b.box(x,.29,z,1.86,.16,.86,porcelain);
    b.box(x-.24,.45,z,1.37,.09,.84,c);b.box(x+.68,.45,z,.36,.14,.64,'#f4edd6');
    b.box(x+.31,.538,z,.045,.012,.82,porcelain);return true;
  }
  if(v==='fashion'&&k%3===0){
    dummy(b,x-.65,z);dummy(b,x+.65,z);return true;
  }
  if(v==='games'){
    for(const s of [-1,1]){
      const a=x+s*.45;
      b.box(a,0,z,.76,1.78,.72,ink);b.box(a,1.06,z+.375,.63,.48,.05,'#3b7178');
      b.box(a,.92,z+.39,.74,.12,.19,red);b.box(a,1.6,z+.39,.67,.12,.05,c);
      for(let i=0;i<4;i++)b.box(a-.21+i*.13,1.04,z+.44,.07,.03,.07,i%2?red:brass);
    }return true;
  }
  if(v==='vault'){
    b.box(x,0,z,f.w-.12,1.73,.73,ink);
    for(let i=0;i<6;i++)for(let j=0;j<5;j++){
      const a=x+(i-2.5)*.46;
      b.box(a,.09+j*.312,z+.375,.45,.303,.045,silver);b.box(a,.23+j*.312,z+.42,.108,.044,.032,brass);
    }return true;
  }
  if(v==='toyworks'||v==='toys'||v==='store'||v==='market'){
    const W=f.w-.14;
    for(const s of [-1,1])b.box(x+s*(W/2-.04),0,z,.08,1.56,.77,jade);
    for(let i=0;i<4;i++){
      b.box(x,.14+i*.443,z,W,.074,.77,walnut);
      if(i===3)continue;
      for(let j=0;j<5;j++){
        const X=x+(j-2)*.502,y=.214+i*.443,paint=palette[(i*3+j+k)%6];
        b.box(X,y,z,.427,.17+(i+j)%3*.06,.52,paint);
        if(v==='toys'||v==='toyworks'){
          b.box(X,y+.17+(i+j)%3*.06,z,.24,.076,.34,porcelain);
          for(const s of [-1,1])b.box(X+s*.13,y,z+.27,.087,.084,.06,ink);
        }else if(v==='market')b.box(X,y+.065,z+.264,.28,.069,.018,porcelain);
      }
    }
    if(v==='toyworks')b.box(x+.87,1.55,z,.33,.012,.45,porcelain,.26);
    if(v==='toys')b.box(x,1.55,z,.39,.16,.24,brass);
    if(v==='market')b.box(x,1.55,z,.56,.13,.065,red);
    return true;
  }
  return false;
}
export function lanternDetail(b,z) {
  if(z===1){
    b.box(124,0,33.27,29,.45,.42,ink);b.box(124,.45,33.27,27,2.01,.081,'#ebdfbe');
    for(const x of [109,139])b.box(x,0,33.35,2,2.59,.83,red);
    return;
  }
  if(z)return;
  // Inlaid ice, with a brass rim and two concentric rows of lanterns.
  for(const [d,c,y] of [[36,brass,.014],[35.7,porcelain,.024],[35.35,'#9dced5',.034],[34.9,'#b9dce1',.044]])
    put(b,drum,110,y,76,d,.011,d*.6,c);
  for(let i=0;i<42;i++){
    const a=i*2.4;
    b.box(110+12*Math.sin(a),.052,76+6*Math.cos(a*1.35),1+(i%4)*.8,.005,.024,'#e2f2f1',a);
  }
  for(const [d,c,y,h] of [[6,jade,.17,.34],[5.8,brass,.362,.063],[2,red,1.27,1.8],[.76,brass,2.2,.38],[6.1,red,2.46,.24]])
    put(b,drum,110,y,76,d,h,d,c);
  put(b,dome,110,2.97,76,6.13,.8,6.13,red);
  for(let j=0;j<12;j++){
    const a=j*Math.PI/6,x=110+2.38*Math.cos(a),y=76+2.38*Math.sin(a);
    b.box(x,.39,y,.059,2,.059,brass);
    put(b,ball,x,2.48,y,.23,.28,.23,porcelain);
    put(b,ball,x,1+(j%2)*.25,y,.52,.48,.59,j%2?porcelain:walnut);
    put(b,ball,x-.19,1.26+(j%2)*.25,y+.18,.29,.4,.29,j%2?porcelain:walnut);
    b.box(x-.24,.43,y,.087,.49,.11,walnut);b.box(x+.24,.43,y,.087,.49,.11,walnut);
  }
  b.box(54,.06,33.4,28.3,.13,.72,jade);b.box(54,1.39,33.35,28,.05,.05,brass);
  for(let i=0;i<30;i++){
    const x=40.5+i*.92,c=palette[i%6];
    b.box(x,1.22,33.35,.041,.17,.04,brass);
    b.box(x,.43,33.35,.39,.81,.199,c);
    for(const s of [-1,1])b.box(x+s*.24,.69,33.35,.108,.5,.147,c);
    b.box(x,.57,33.46,.013,.65,.013,porcelain);
  }
  for(const x of [37.5,71.5])dummy(b,x,33.4);
}
export function lanternRoof(b,h) {
  for(let i=0;i<11;i++)for(let j=0;j<8;j++)
    b.box(90+i*4,h,62+j*4,3.93,.16,3.93,(i+j*3)%5?'#709798':'#93b8b6');
  for(let i=0;i<=11;i++)b.box(88+i*4,h,76,.158,.25,32.3,jade);
  for(let i=0;i<=8;i++)b.box(110,h,60+i*4,44.2,.238,.143,jade);
}
export function lanternMark(b,m) {
  const x=m.x+m.w/2,z=m.y+.5;
  switch(m.kind){
    case 'arcadeClock':
      b.box(x,0,z,.82,.29,.81,jade);b.box(x,.29,z,.19,1.92,.18,brass);
      b.box(x,1.88,z,.94,.96,.41,jade);b.box(x,1.96,z+.21,.78,.78,.03,porcelain);
      b.box(x,2.32,z+.25,.56,.05,.043,ink);b.box(x,2.32,z+.25,.047,.31,.042,ink);
      break;
    case 'coachBoard':
      for(const s of [-1,1])b.box(x+1.26*s,0,z,.115,2.11,.113,silver);
      b.box(x,1,z,2.9,1.24,.25,jade);
      for(let i=0;i<6;i++)b.box(x-.11,1.11+.156*i,z+.14,2.36-.29*(i%3),.062,.026,porcelain);
      break;
    case 'dockScales':
      b.box(x,0,z,1.93,.22,.96,silver);b.box(x,.22,z-.34,1.84,.62,.21,jade);
      b.box(x+.48,.84,z-.34,.12,.71,.15,ink);b.box(x+.48,1.42,z-.26,.78,.35,.28,brass);
      b.box(x+.48,1.48,z-.11,.57,.19,.022,ink);break;
    case 'fareBox':
      b.box(x,0,z,.89,1.83,.72,red);b.box(x,1.12,z+.37,.63,.42,.06,ink);
      b.box(x,.71,z+.36,.67,.085,.17,brass);b.box(x,1.69,z+.381,.73,.087,.071,porcelain);break;
    default:return false;
  }
  return true;
}
