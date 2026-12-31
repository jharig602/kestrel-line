// Weather Lab. Keep the obstruction beacon and aerial over the same
// north-east corner. The screen and cup rotor sit on an isolated deck.
import {THREE} from './surface.js';
import {box,envelope,sides} from './blackpineJoinery.js';
import {can,faces,frost,iron,tin} from './depotFabric.js';
import {board,light} from './basinDetails.js';
import {lintel} from './millJoinery.js';
import {deck,yagi} from './relayHardware.js';

const ivory='#d7d8c9',slate='#475967',blue='#366486',red='#ac4636';
const cup=new THREE.SphereGeometry(.293,10,5,0,Math.PI);
const lining=cup.clone().scale(-.916,.916,.916);
lining.computeVertexNormals();
function instruments(a,h){
  const {model,x,z,w,d}=a,b=model.bits,H=deck(a,h,-.992,.917,ivory,slate,'#6b7d87',[22,7]);
  yagi(b,x+w*.39,H-.276,z-d*.28);
  const X=x-3.788,V=z+.416;
  box(b,X,H-.622,V,6.113,.902,4.107,slate);
  box(b,X,H+.223,V,6.272,.162,4.284,tin);
  frost(model,X,H+.399,V,6.269,4.256,.141);
  for(const k of sides)for(const j of sides)box(b,X+k*1.546,H+.349,V+j*.949,.139,2.736,.162,ivory);
  box(b,X,H+1.592,V,2.969,1.336,1.786,slate);
  for(let i=0;i<6;i++)box(b,X,H+1.639+i*.224,V,3.127,.113,1.983,ivory);
  box(b,X,H+3.003,V,3.528,.147,2.272,blue);
  frost(model,X,H+3.161,V,3.497,2.244,.131);
  // Three hollow cups on tangential arms. Their shadows stay live.
  const U=x+3.053,Y=H+3.622;
  can(b,U,H+.057,V,.721,.882,slate);
  can(b,U,H+1.982,V,.161,3.581,tin);
  for(let i=0;i<3;i++){
    const angle=2*Math.PI*i/3,u=U+1.379*Math.cos(angle),v=V+1.379*Math.sin(angle);
    b.limb([U,Y,V],[u,Y,v],.087,iron);
    b.add(cup,new THREE.Matrix4().makeRotationY(-angle).setPosition(u,Y,v),ivory);
    b.add(lining,new THREE.Matrix4().makeRotationY(-angle).setPosition(u,Y,v),slate);
  }
  can(b,U,Y+.168,V,.34,.323,red);
}
export function relayWeather(map,p){
  const a=envelope(p.q),{model}=a,h=5.944;
  faces(map,p,a,h,ivory,slate,tin,f=>{
    const {level,front,bays,trim,y,L}=f;
    if(front)lintel(f);
    for(const {u,width,glass,door} of bays)if(!door&&!glass){
      trim(u,y+.039,.107,width-.036,.49,.168,level?blue:slate);
      if(width>2)for(const k of sides){
        const U=u+k*(width/2-.214);
        trim(U,y+.011,.123,.282,2.041,.229,blue);
        trim(U,y+1.656,.219,.294,.162,.072,red);
      }
    }
    trim(0,y+2.072,.129,L+.182,.113,.237,blue);
    if(!level)return;
    for(let i=-2;i<=2;i++)if(!front||Math.abs(i)>1)
      light(model,f,L*i/5,4.713,L/5-.477,.896,4,1,slate,'#678594');
    trim(0,5.736,.117,L+.264,.097,.229,red);
  });
  board(a,'WEATHER   LAB',4.741,.48,8,.76,'#235275');
  instruments(a,h);
  return model;
}
