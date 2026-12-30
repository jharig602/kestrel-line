import {supplyModel,supplyView} from '../render/supplyModels.js';
import { equipmentModel, equipmentView } from '../render/equipment.js';
import { drawModel } from './armory.js';
import { fieldModel, partModel } from './fieldModels.js';

export function drawThumbnail(canvas,id,item,d){
  if(d.lineSupply)drawModel(canvas,supplyModel(id),...supplyView(d),true);
  else {
    const gear=equipmentModel(id);
    if(gear)drawModel(canvas,gear,...equipmentView(id),true);
    else if(d.modeled||d.type==='mod')drawModel(canvas,partModel(id,true),.60,.36,true);
    else if(d.type==='weapon')drawModel(canvas,fieldModel(item||{id},false,false,true),.21,d.h===1 ? .18 : .32,true);
    else return false;
  }
  return true;
}
