import {lanternFit} from './lantern.js';
import {crossingRoom} from './crossingRooms.js';
import {tradeStation} from './tradeStations.js';
import {roomModel} from './roomModels.js';
import {dressTrade} from './tradeDetails.js';
import {waterFixture} from './utilityFixtures.js';
import {workshop} from './workshopProps.js';
import { site } from './sites.js';
import {feature} from './furnishings.js';
import { workplace } from './trades.js';
// Every object below fits the occupied rectangle supplied by the map.
import { THREE, matrixAt } from './surface.js';
const axle=new THREE.CylinderGeometry(.5,.5,1,12).rotateX(Math.PI/2);
const log=new THREE.CylinderGeometry(.5,.5,1,10).rotateZ(Math.PI/2);
const pair=[-1,1], iron='#283138', ash='#8a9496', pine='#a67b53', ivory='#dfdac0', amber='#e9ad41';
const paint=['#a0442d','#337070','#9a6738','#42576d','#755046'];

export function fitting(b,f,map,index=0) {
  if(map==='mall'&&lanternFit(b,f,index))return;
  if(f.model)return map==='checkpoint'&&!f.z?crossingRoom(b,f):roomModel(b,f);
  if(tradeStation(b,f,map,index))return;
  populate(b,f,map,index);
  dressTrade(b,f,map);
}

function populate(b,f,map,index) {
  if(f.site) return site(b,f);
  if(f.kind==='pool')return waterFixture(b,f);
  if(workshop(b,f,map,index))return;
  const {w,h,kind}=f, x=f.x+w/2,z=f.y+h/2,k=(f.x*5+f.y*3+f.z)%7;
  const box=(u,y,v,a,t,d,c,angle=0)=>{
    const start=b.uv.length;
    b.box(x+u,y,z+v,a,t,d,c,angle,.16);
    if(c===pine||c==='#825035'||c==='#bd8c56')b.finish(start,6);
    else if(c===ash||c==='#c08b47'||c==='#a2aeb0')b.finish(start,5);
    else if(paint.includes(c))b.finish(start,2);
    return b;
  };
  const rod=(a,c,r,colour)=>b.limb([x+a[0],a[1],z+a[2]],[x+c[0],c[1],z+c[2]],r,colour);
  const top=(c,y=.75)=> {
    for(const u of pair)for(const v of pair)box(u*(w/2-.16),0,v*(h/2-.15),.095,y,.095,iron);
    box(0,y-.12,0,w-.05,.12,h-.08,c);
  };
  if(f.venue && feature(b,f,map,box,top,k,index)) return;
  if(f.venue && workplace(b,f,map,box,top,k)) return;
  switch(kind){
    case 'wagon': {
      const colour=paint[(f.x+f.y)%paint.length];
      box(0,.48,0,w-.54,.21,1.79,iron);
      for(const s of pair){
        box(s*(w/2-.21),.44,0,.4,.16,.26,iron);
        for(const offset of [.96,1.89]){
          const u=s*(w/2-offset);
          b.add(axle,matrixAt(x+u,.34,z,.66,.66,1.76),iron);
          b.add(axle,matrixAt(x+u,.34,z,.3,.3,1.86),ash);
        }
      }
      box(0,.69,0,w-.6,1.61,1.77,colour);
      for(const s of pair){
        for(let i=.53;i<w-.38;i+=.72)box(i-w/2,.71,s*.9,.075,1.59,.065,iron);
        box(0,.72,s*.923,2.35,1.55,.063,colour);
        for(const q of pair)box(q*1.09,.72,s*.957,.065,1.59,.04,ash);
        box(.73,1.24,s*.967,.18,.15,.04,amber);
        box(s*(w/2-.78),1.6,.93,.58,.28,.07,ivory);
      }
      box(0,2.3,0,w-.47,.085,1.91,ash);
      box(0,2.38,0,w-.55,.06,1.53,k%2?'#626e70':colour);
      for(let i=.61;i<w-.4;i+=.73)box(i-w/2,2.437,0,.066,.05,1.6,'#98a5a0');
      const latch=(k%2?1:-1)*(w/2-1.73);
      box(latch,2.49,0,1.14,.073,.93,iron);
      box(latch,2.563,0,1.03,.05,.82,colour);
      for(const s of pair){
        box(latch+s*.36,2.613,0,.044,.033,.87,ash);
        box(-latch,2.49,s*.59,1.18,.022,.106,ivory);
      }
      box(latch,2.62,.29,.31,.052,.068,amber);
      for(const s of pair)box(s*(w/2-.67),2.45,0,.31,.046,1.71,colour);
      break;
    }
    case 'log':
      for(let j=0;j<3;j++){
        const v=(j-1)*.3,u=j===1?.2:0;
        b.add(log,matrixAt(x,.28+u,z+v,w-.12,.35,.35),j===1?'#694630':'#594337');
        b.add(log,matrixAt(x,.28+u,z+v,w-.08,.28,.28),pine);
      }
      for(const s of pair)box(s*w*.31,.04,0,.085,.61,.94,iron);
      break;
    case 'bunk': case 'ward': {
      const med=kind==='ward';
      top(med?ash:'#573f30',.44);
      box(0,.43,0,w-.12,.18,.89,ivory);
      box(.23,.61,0,w-.55,.08,.9,med?'#4c8b86':['#92453b','#405e69','#727445'][k%3]);
      box(-w/2+.28,.61,0,.35,.13,.65,'#ece2d0',.04);
      box(w/2-.3,.69,0,.11,.02,.89,med?ivory:pine);
      if(med) {
        box(-w/2+.09,0,-.37,.045,1.51,.045,ash);
        box(-w/2+.23,1.44,-.37,.33,.04,.04,ash);
        box(-w/2+.34,1.12,-.37,.15,.3,.08,'#afd3d3');
        box(.1,.695,0,.19,.02,.43,ivory);box(.1,.695,0,.43,.02,.19,ivory);
      }
      break;
    }
    case 'desk':case 'screen': {
      const tech=kind==='screen';
      top(tech?'#4f6066':pine);
      box(-w*.32,0,0,.45,.69,.78,tech?ash:'#704934');
      for(const u of tech?[-.69,0,.69]:[-.39]){
        box(u,.75,-.19,.11,.3,.1,iron);
        box(u,.89,-.21,.61,.43,.09,iron);
        box(u,.93,-.153,.54,.34,.023,tech?'#195453':'#364455');
        for(let i=0;i<3;i++)box(u-.05,.99+i*.073,-.133,.36-i*.06,.018,.012,tech?'#82ede3':ash);
        box(u,.76,.18,.47,.034,.17,iron);
      }
      if(!tech){
        box(.41,.76,.08,.44,.038,.49,ivory,.21);
        box(.53,.8,.09,.036,.025,.26,iron,-.35);
        box(.78,.75,-.27,.14,.17,.14,paint[k%5]);
      }
      break;
    }
    case 'meal':
      top('#986344',.72);
      for(const u of pair){
        box(u*.86,.72,0,.12,.27,1.8,'#704737');
        box(u*.69,.72,0,.37,.07,1.84,'#804638');
        for(const v of pair) {
          box(u*.36,.72,v*.41,.28,.038,.3,ivory);
          box(u*.33,.76,v*.41,.17,.05,.17,'#988269');
        }
      }
      box(0,.72,0,.18,.26,.18,'#556c49');break;
    case 'pew':
      for(let i=0;i<w;i++){
        const u=i-w/2+.5,c=paint[k%5];
        box(u,0,0,.72,.38,.63,iron);box(u,.38,.08,.78,.15,.65,c);
        box(u,.35,-.31,.79,.57,.16,c);box(u,.86,-.31,.74,.08,.17,ash);
        for(const s of pair)box(u+s*.39,.42,.04,.07,.22,.58,iron);
      }
      break;
    case 'machine':
      box(0,0,0,w-.12,.22,h-.1,iron);box(0,.22,0,w-.28,.55,h-.24,paint[k%5]);
      for(let i=0;i<w;i++) {
        const u=i-w/2+.5;
        b.add(axle,matrixAt(x+u,.77,z,.53,.53,h-.25),ash);
        b.add(axle,matrixAt(x+u,.77,z,.34,.34,h-.15),iron);
        box(u,.25,h/2-.1,.33,.16,.08,amber);
      }
      for(const s of pair)box(s*(w/2-.19),.16,0,.18,.88,h-.15,amber);
      break;
    case 'plant':
      box(0,0,0,w-.13,.49,h-.12,'#6f5440');box(0,.49,0,w-.26,.05,h-.2,'#362924');
      for(let i=0;i<w*2;i++){
        const u=i/2-w/2+.25;
        for(const v of pair)rod([u,.5,0],[u+v*.15,.76+(i%3)*.08,v*h*.17],.16,i%2?'#738248':'#475e3b');
      }
      break;
    case 'rack':
      top(ash,.33);
      for(let j=0;j<w;j++){
        const u=j-w/2+.5;
        box(u,.33,0,.92,.5,.75,j%2?'#99754c':'#677357');
        box(u,.55,.38,.31,.14,.016,ivory);
        for(const s of pair)box(u+s*.31,.33,0,.05,.51,.78,iron);
      }
      break;
    case 'ski':
      top(pine,.42);
      for(let i=0;i<4;i++){
        box(0,.42+i*.08,i*.18-.3,w-.19-i*.16,.075,.17,paint[(k+i)%5],.06);
        for(const s of pair)box(s*w*.11,.52+i*.08,i*.18-.3,.11,.075,.16,iron);
      }
      break;
  }
}
