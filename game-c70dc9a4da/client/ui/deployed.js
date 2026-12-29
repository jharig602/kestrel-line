import {drawModel} from './armory.js';
import {supplyModel,supplyView} from '../render/supplyModels.js';
import {lineById} from '../../shared/items/lineSupply.js';
const cache=new Map();
// Use the same geometry under the existing visibility and fuse checks.
export function drawSupply(ctx,id,size){
 const d=lineById[id];
 if(!d||typeof document==='undefined'||!ctx.drawImage)return false;
 if(!cache.has(id)){
   const c=document.createElement('canvas');c.width=c.height=80;
   drawModel(c,supplyModel(id),...supplyView(d),true);cache.set(id,c);
 }
 ctx.drawImage(cache.get(id),-size/2,-size/2,size,size);return true;
}
