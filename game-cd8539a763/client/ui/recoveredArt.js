// Reuse the sculpted ground pickup where the old inventory sheet borrowed
// a different object's tile. Keep this path independent of the WebGL scene.
import {retailPickup} from '../render/retailPickups.js';
import {benchModels} from '../render/bench12.js';
import {cabinetModels} from '../render/cabinet12.js';
import {forgeModels} from '../render/forgePickups.js';
import {lodgeModels} from '../render/lodgePickups.js';
import {broadcastModels} from '../render/broadcastPickups.js';
import {marketPickup} from '../render/marketPickups.js';
import {signalPickup} from '../render/signalPickups.js';
import {provisionPickup} from '../render/provisionPickups.js';

import {surveyTools} from '../render/surveyPickups.js';
import {centrePickup} from '../render/reservePickups.js';

function weaselTag(){
  const k=surveyTools(),{box,tape,loop,disk}=k;
  const brass=0xc98a41,bright=0xffdd94,ink=0x472b1b;
  box(0,-7,-1.5,45,60,4,0x563924,9,'satin');
  box(0,-7,0,43,58,3,brass,8,'satin');
  box(0,-7,0,38,53,3.4,0x9e602c,7,'satin');
  box(0,-7,0,35,50,3.6,0xbb7934,6,'satin');
  loop(0,14,5,2,2.6,1.5,bright);disk(0,14,2.2,3.1,.6,ink);
  for(const side of [-1,1]){
    tape(0,-4,side*6,-16,2.4,4,.85,ink);
    tape(side*6,-16,side*12,4,2.4,4,.85,ink);
    for(let i=0;i<6;i++)box(side*(1.4+2*i),-24,2.2,1.4,i%2?4:3,.55,ink);
  }
  // Ball chain doubles back through a raised grommet.
  for(let i=0;i<25;i++){
    const t=i*Math.PI*2/25,x=14*Math.sin(t),y=27-13*Math.cos(t);
    disk(x,y,3.5,1.97,2.6,brass,8);
    disk(x-.42,y+.4,4.91,.78,.43,bright,6);
  }
  return centrePickup(k,-.3);
}
const reuse={
 'l-scav-tags':weaselTag,
 'l-pliers2':forgeModels,'l-distress':broadcastModels,'l-axle':forgeModels,
 'l-stew':lodgeModels,'l-plum':lodgeModels,'l-mint':lodgeModels,'l-china':lodgeModels,
 'l-salts':cabinetModels,'l-rye':cabinetModels,'l-honey':cabinetModels,
 'l-orders':cabinetModels,'l-culture':cabinetModels,'l-signal':benchModels,
 'l-broth':provisionPickup,'l-chowder':provisionPickup,'l-pinetea':provisionPickup,
 'l-feast':provisionPickup,'l-lemon':marketPickup,'l-dial':signalPickup
};
export const recoveredIds=Object.keys(reuse);
export function recoveredModel(id){
  if(!Object.hasOwn(reuse,id))return null;
  const group=reuse[id];
  return typeof group==='function'?group(id):retailPickup(group,id);
}
