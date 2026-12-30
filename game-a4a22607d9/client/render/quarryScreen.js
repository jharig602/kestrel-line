// Screen House. Three storeys of braced screen decks with dust collectors
// over the machinery and wired daylight panels down the lower roof pitch.
import {box,envelope,sides,slope} from './blackpineJoinery.js';
import {can,faces,frost,gutters,iron,tin} from './depotFabric.js';
import {board,light} from './basinDetails.js';
import {valleySheet} from './valleySheet.js';
import {lintel} from './millJoinery.js';

const lead='#3e5259',aluminium='#829096',saffron='#bc7930',wash='#657478';
function separationRoof(a,h){
  const {x,z,w,d,model}=a,{bits:b}=model,span=w/2+.36,run=d/2+.37;
  const peak=z-2.83,H=h+1.87,k=(h-H)/(z+run-peak);
  valleySheet(model,x,span,z-run,peak,h,H,h,lead,wash,tin);
  valleySheet(model,x,span,peak,z+run,H,h,h,'#657980',wash,lead);
  gutters(a,span,run,h,lead);
  box(b,x,H-.079,peak,span*2+.16,.175,.354,aluminium);
  for(const j of [-1,0,1]){
    const X=x+j*6.24,Z=z+1.82,y=H+(Z-peak)*k;
    // Oversailing rain hoods and rings around the extraction drums.
    box(b,X,y-.74,Z,3.73,1.33,3.189,lead);
    box(b,X,y+.531,Z,3.86,.159,3.351,aluminium);
    for(const s of sides){
      box(b,X+s*1.35,y+.677,Z,.291,.154,2.844,saffron);
      box(b,X+s*1.62,y-.24,Z+1.601,.104,.781,.135,iron);
    }
    can(b,X,y+1.324,Z,2.253,1.37,wash);
    for(const q of [.81,1.72,2.014])can(b,X,y+q,Z,2.436,.128,q===1.72?saffron:tin);
    can(b,X,y+2.247,Z,1.639,.421,iron);
    can(b,X,y+2.488,Z,2.134,.123,lead);
    model.vents.push([X,y+2.57,Z]);
    const v=z+6.21,Y=H+(v-peak)*k;
    slope(b,X,Y+.061,v,4.136,.224,2.78,k,iron);
    slope(model.panes,X,Y+.192,v,3.885,.087,2.559,k,'#617d83');
    for(let u=-2;u<=2;u++)slope(b,X+.651*u,Y+.237,v,.076,.079,2.613,k,tin);
    frost(model,X,Y+.24,v,3.94,2.63,.154,k);
  }
}
export function quarryScreen(map,p){
  const a=envelope(p.q),{model}=a,h=8.252;
  faces(map,p,a,h,wash,lead,tin,f=>{
    const {trim,beam,level,bays,y,front,L}=f;
    if(front)lintel(f);
    for(const {u,width,door,glass} of bays){
      if(door||glass||width<2)continue;
      for(const k of sides)trim(u+k*(width/2-.171),y+.024,.117,.179,2.159,.216,lead);
      if(width>=4){
        const v=width/2-.262;
        for(const k of sides)beam([u-v*k,y+.129,.193],[u+v*k,y+1.923,.193],.12,aluminium);
        trim(u,y+.883,.237,.355,.302,.088,saffron);
      }
    }
    trim(0,y+1.977,.105,L+.179,.154,.219,lead);
    trim(0,y+2.145,.118,L+.209,.065,.253,saffron);
    if(level!==2)return;
    for(let j=-2;j<=2;j++)if(!front||Math.abs(j)===2)
      light(model,f,j*L/5,6.943,L/5-.503,.857,4,1,lead,'#526970');
    trim(0,7.951,.093,L+.204,.123,.244,lead);
  });
  board(a,'SCREEN  HOUSE',6.844,.527,8.6,.96,'#293844');
  separationRoof(a,h);
  return model;
}
