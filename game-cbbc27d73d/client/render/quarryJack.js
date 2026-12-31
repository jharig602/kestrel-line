// Jack Shed. Raised travelling hoist over the south threshold. Offset pitch
// puts a bank of wired glass over the service pit and exhausts at the rear.
import {box,envelope,sides,slope} from './blackpineJoinery.js';
import {faces,can,disk,tin,iron,gutters,frost} from './depotFabric.js';
import {board,light} from './basinDetails.js';
import {valleySheet} from './valleySheet.js';
import {lintel} from './millJoinery.js';
const marigold='#ce831e',black='#2b3031',sage='#526356',chalk='#c8c6b2';
function shopRoof(a,h){
  const {model,x,z,w,d}=a,{bits:b}=model,s=w/2+.329,r=d/2+.324,C=z-2.377,H=h+1.963;
  valleySheet(model,x,s,z-r,C,h,H,h,black,sage,marigold);
  valleySheet(model,x,s,C,z+r,H,h,h,'#677475',sage,iron);
  gutters(a,s,r,h,black);
  box(b,x,H-.043,C,w+.744,.175,.271,marigold);
  for(let j=-2;j<=2;j++){
    const X=x+j*3.091,Z=z+1.538,k=(h-H)/(z+r-C),y=H+k*(Z-C);
    slope(b,X,y+.072,Z,2.409,.266,4.733,k,black);
    slope(model.panes,X,y+.229,Z,2.201,.117,4.526,k,'#628188');
    for(let i=-2;i<=2;i++)box(b,X,y+.277+i*k*1.113,Z+i*1.113,2.39,.094,.076,tin);
    slope(b,X,y+.273,Z,.069,.082,4.572,k,tin);
    frost(model,X,y+.31,Z,2.248,4.562,.162,k);
  }
  for(const j of sides){
    const X=x+5.741*j,V=C-1.24;
    can(b,X,H-.517,V,1.584,1.118,black);
    can(b,X,H+.603,V,1.011,1.545,tin);
    can(b,X,H+1.141,V,1.066,.234,marigold);
    can(b,X,H+1.459,V,1.222,.219,iron);
    can(b,X,H+1.571,V,.975,.042,black);
    model.vents.push([X,H+1.62,V]);
  }
}
export function quarryJack(map,p){
  const a=envelope(p.q),{model,x,z,d}=a,{bits:b}=model,F=z+d/2,h=5.571;
  faces(map,p,a,h,sage,black,marigold,f=>{
    lintel(f);
    const {trim,bays,front,L}=f;
    for(const {u,width,glass,door} of bays)if(!glass&&!door){
      for(let j=0;j<width*2;j++)trim(u-width/2+.25+.5*j,.218,.091,.058,1.651,.113,tin);
      trim(u,.053,.149,width-.04,.326,.176,black);
      if(front&&width>=4)for(let j=0;j<7;j++)trim(u,.419+j*.204,.157,width-.344,.173,.122,'#81847a');
    }
    trim(0,2.298,.114,L+.119,.227,.28,black);
    for(let i=-2;i<=2;i++)light(model,f,L*i/5,3.041,L/5-.326,1.854,3,2,black,'#54777a');
    trim(0,5.193,.145,L+.179,.19,.321,marigold);
    if(front)for(const k of sides){
      const U=.5+k*1.391;
      trim(U,.05,.183,.357,3.568,.365,black);
      for(let i=0;i<5;i++)trim(U,.175+i*.334,.39,.309,.154,.099,marigold);
      f.beam([U,2.409,.279],[U,3.562,1.671],.143,tin);
      trim(U,3.554,.989,.317,.227,2.036,marigold);
    }
  });
  box(b,x+.5,3.632,F+1.77,4.426,.456,.341,marigold);
  for(const Y of [3.58,4.05])box(b,x+.5,Y,F+1.77,4.514,.077,.522,black);
  for(const k of sides)disk(b,x+1.074+.2*k,3.896,F+2.042,.318,.099,iron);
  box(b,x+1.074,3.357,F+1.787,.674,.372,.614,black);
  box(b,x+1.074,3.204,F+1.798,.466,.249,.413,marigold);
  board(a,'JACK SHED',2.612,.418,4.71,.786,black,-5.312);
  shopRoof(a,h);
  return model;
}
