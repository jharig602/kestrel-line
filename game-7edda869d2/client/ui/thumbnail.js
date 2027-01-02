import {recoveredModel} from './recoveredArt.js';
import {districtProfiles} from '../render/districtArms.js';
import {frontierGun,magazineHost} from '../render/frontierKit.js';
import {cartridgeCase} from '../render/cartridgeCases.js';
import {supplyModel,supplyView} from '../render/supplyModels.js';
import { equipmentModel, equipmentView } from '../render/equipment.js';
import { drawModel } from './armory.js';
import { fieldModel, partModel, magazineModel } from './fieldModels.js';

export function drawThumbnail(canvas,id,item,d){
  const recovered=recoveredModel(id);
  if(recovered){drawModel(canvas,recovered,.22,.27,true);return true;}
  const host=d.type==='magazine'&&(d.gunId||magazineHost(id));
  if(host&&(frontierGun(host)||districtProfiles[host])){
    drawModel(canvas,magazineModel({...d,id,gunId:host}),.46,.23,true);
    return true;
  }
  const ammo=d.type==='ammo'&&cartridgeCase(id);
  if(ammo)drawModel(canvas,ammo,.29,.32,true);
  else if(d.lineSupply||d.big||d.built||d.modelled)drawModel(canvas,supplyModel(id),...supplyView(d),true);
  else {
    const gear=equipmentModel(id);
    if(gear)drawModel(canvas,gear,...equipmentView(id),true);
    else if(d.modeled||d.type==='mod')drawModel(canvas,partModel(id,true),.60,.36,true);
    else if(d.type==='weapon')drawModel(canvas,fieldModel(item||{id},false,false,true),.21,d.h===1 ? .18 : .32,true);
    else return false;
  }
  return true;
}
