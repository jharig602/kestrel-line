// Weigh station. Driver's ticket windows and an analog scale in the two
// bays beside the central door. The roof carries a glazed signal bridge.
import {THREE,matrixAt} from './surface.js';
import {box,sides,envelope,slope} from './blackpineJoinery.js';
import {tin,iron,glass,cream,faces,can,disk,gutters,frost} from './depotFabric.js';
import {valleySheet} from './valleySheet.js';
const enamel='#125260',mint='#49747c',amber='#eda33f',concrete='#a5a49b',red='#952d23',black='#202c30';
const reel=new THREE.CylinderGeometry(.5,.5,1,20);
function weigh(model,x,z){
  const {bits}=model;
  const y=1.23;
  for(const [d,v,c] of [[1.427,.274,enamel],[1.317,.381,tin],[1.188,.446,cream]])
    disk(bits,x,y,z+v,d,.169,c);
  const at=(t,r,h)=>[x+r*Math.sin(t),y+r*Math.cos(t),z+h];
  for(let j=-11;j<=11;j++){
    const a=j*.209;
    bits.limb(at(a,j%5?.429:.369,.548),at(a,.541,.548),j%5?.022:.042,j<8?iron:red,.026);
  }
  bits.limb(at(.714,-.123,.568),at(.714,.467,.568),.053,red,.051);
  disk(bits,x,y,z+.612,.146,.079,iron);
  box(bits,x,.866,z+.551,.392,.113,.053,black);
  for(let j=-2;j<=2;j++)box(bits,x+j*.071,.894,z+.586,.037,.066,.015,cream);
}
function kiosk(model,x,z,L){
  const {bits,panes}=model;
  box(bits,x,.155,z+.114,L,1.956,.177,enamel);
  box(panes,x,.904,z+.227,L-.168,1.057,.148,glass);
  for(const k of sides){
    box(bits,x+k*(L/2-.111),.258,z+.298,.125,1.718,.168,tin);
    box(bits,x+k*(L/2-.218),.558,z+.382,.127,.421,.119,amber);
    bits.limb([x+k*.639,.396,z+.288],[x+k*.639,.802,z+.638],.093,iron);
  }
  box(bits,x,.811,z+.427,L+.074,.117,.789,tin);
  box(bits,x,1.756,z+.301,L-.168,.052,.091,cream);
  for(let j=-1;j<=1;j++)box(bits,x+j*(L-.138)/4,.918,z+.315,.063,.987,.114,iron);
  box(bits,x,.935,z+.473,.751,.163,.339,iron);
  box(bits,x,.982,z+.638,.637,.036,.064,amber);
}
function lamps(model,x,z,y){
  const {bits}=model;
  box(bits,x,y,z,.44,1.208,.274,black);
  for(const [i,c] of [enamel,amber,red].entries()){
    const h=y+.207+i*.391;
    disk(bits,x,h,z+.189,.32,.119,tin);
    disk(bits,x,h,z+.239,.255,.101,c);
    box(bits,x,h+.14,z+.222,.389,.051,.349,black);
  }
}
function bridge({model,x,z},y){
  const {bits,panes}=model;
  box(bits,x,y-.406,z,12.548,.636,2.677,enamel);
  box(panes,x,y+.16,z,12.257,1.475,2.442,glass);
  box(bits,x,y+1.603,z,12.918,.196,2.939,iron);
  for(const s of sides){
    const v=z+s*1.239;
    box(bits,x,y+.934,v,12.516,.084,.162,tin);
    for(let j=-5;j<=5;j++)box(bits,x+j*1.23,y+.194,v,.091,1.454,.139,iron);
    const u=x+s*6.17;
    box(bits,u,y+.276,z,.161,1.39,.104,enamel);
    box(bits,u,y+.967,z,.169,.089,2.406,tin);
    for(const k of sides)box(bits,x+s*6.359,y+1.697,z+.614*k,.133,.728,.129,iron);
    for(let i=0;i<4;i++)box(bits,x+s*6.41,y+1.82+i*.147,z,.231,.082,1.577,tin);
    // Pivoting lane mast and striped counterweight.
    const a=x+7.575*s;
    can(bits,a,y-.101,z,.467,1.183,iron);
    can(bits,a,y+1.814,z,.173,3.072,tin);
    const arm=t=>[a-2.045*s*t, y+2.681+.475*t,z+.152];
    bits.limb(arm(-.442),arm(1),.228,cream);
    for(let i=-1;i<=3;i++)bits.limb(arm(i*.25),arm(i*.25+.11),.237,red);
    bits.add(reel,matrixAt(a,y+3.32,z,.327,.164,.327),amber);
    lamps(model,a,z+.183,y+.857);
  }
  for(let j=-7;j<=7;j++)box(bits,x+j*.852,y+1.793,z,.047,.059,2.77,tin);
  frost(model,x,y+1.823,z,12.858,2.938,.191);
}
export function hatterInspection(map,p){
  const scene=envelope(p.q),{model,x,z,d,w}=scene,{bits}=model,edge=z+d/2,h=3.829;
  faces(map,p,scene,h,concrete,enamel,iron,({trim,bays,L,front})=>{
    for(const {u,width,door,glass} of bays){
      if(door||glass)continue;
      for(let i=0;i<width;i++){
        trim(u-width/2+i+.5,.187,.092,.963,1.721,.092,i%2?mint:enamel);
        trim(u-width/2+i+.5,.259,.166,.741,.191,.076,cream);
      }
      if(front&&width>=4){
        kiosk(model,x+u+Math.sign(u)*.761,edge,2.079);
        if(u<0)weigh(model,x-1.674,edge);
        else lamps(model,x+2.135,edge+.267,.667);
      }
    }
    trim(0,1.978,.146,L,.182,.321,iron);
    for(let j=0;j<L;j++){
      const u=j+.5-L/2;
      trim(u,2.292,.129,.091,1.207,.153,tin);
      trim(u,2.507,.209,.991,.21,.091,amber);
    }
    trim(0,3.488,.131,L+.231,.215,.254,enamel);
  });
  box(bits,x,2.638,edge+.429,7.116,.858,.314,tin);
  model.sign=['INSPECTION',x,2.718,edge+.674,6.94,.69,'#155768'];
  slope(bits,x,2.394,edge+.731,11.744,.167,1.498,-.138,enamel);
  box(bits,x,2.184,edge+1.441,11.693,.199,.174,black);
  for(let j=-14;j<=14;j++)bits.limb([x+j*.399-.09,2.193,edge+1.544],[x+j*.399+.089,2.361,edge+1.544],.146,amber,.051);
  frost(model,x,2.471,edge+.731,11.736,1.487,.142,-.138);
  const span=w/2+.331,run=d/2+.411;
  for(const s of sides){
    const a=z+Math.min(0,s*run),b=z+Math.max(0,s*run);
    valleySheet(model,x,span,a,b,h+(s>0?.778:0),h+(s<0?.778:0),h,'#738488',enamel,iron);
  }
  bridge(scene,h+.729);
  gutters(scene,span,run,h,iron);
  return model;
}
