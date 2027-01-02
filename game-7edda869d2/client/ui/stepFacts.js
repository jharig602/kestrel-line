import {EVIDENCE} from '../../shared/data/evidence.js';
import {DROPS,KEYS} from '../../shared/data/fieldwork.js';
import {WHERE_FOUND} from '../../shared/data/whereFound.js';
import {GUIDE_SOURCES} from '../../shared/data/guideSources.js';
import {SIGHTINGS} from '../../shared/data/sightings.js';
import {TRADERS} from '../../shared/data/traders.js';
import {SQUAD,FIELD} from '../../shared/tuning.js';
import {directions} from '../../shared/data/directions.js';
import {itemDef} from '../../shared/items/registry.js';
import {countIn,foundInGrids,carriedGrids,deliveryGrids} from '../../shared/items/inventory.js';
import {mapDef} from '../../shared/world/maps/index.js';
import {gridName} from '../../shared/world/mapGrid.js';
import {needsExit,stopFor} from './missionIndex.js';

const boxes={medbox:'medical boxes',ammobox:'ammo boxes',crate:'crates',locker:'lockers',safe:'safes',cabinet:'filing cabinets',toolbox:'toolboxes',furniture:'room furniture',ground:'loose floor loot'};
function tip(q,g){
  if(g.do==='hold'&&q.id==='reel')return 'Stay on the cinema side of the door. Step into the street and I start the stopwatch over.';
  if(g.do==='hold')return 'Keep moving if you have to. Cross the threshold and the clock goes back to zero.';
  if(g.do==='plant')return g.trap?'Pick your way out before you leave the parcel. Someone will come looking.':'Leave the parcel in the marked locker and get out alive. I can’t sign for it until you’re back.';
  if(g.do==='signal')return 'Stand inside the marked area when you throw. That way even a bad bounce counts.';
  if(g.do==='spy')return 'Keep your finger off the trigger. Firing resets your watch. Find a different person after each count.';
  if(g.do==='ambush')return 'Give the call '+FIELD.CALL+' seconds. No answer? Stay put and the radio will try again.';
  if(g.do==='cut')return 'If the lights are already out, switch them on first. I need you to throw the breaker yourself.';
  if(g.do==='restore')return 'If the panel is green already, cut the power and bring it back. Watch the doorway while the lights are out.';
  if(g.trap)return 'Plan your retreat before you take it. Someone nearby will hear about it.';
}
export function stepFacts(q,g,p,inv){
  const evidence=g.do==='give'&&EVIDENCE.find(e=>e.id===g.item);
  const key=evidence?.lock&&KEYS.find(k=>k.id===evidence.lock);
  const drop=g.site&&DROPS.find(k=>k.id===g.site);
  // Only static objective data. Even a required exit is not marked as open.
  const site=stopFor(q,evidence||{...g,via:undefined});
  const room=site?.spot,z=room?.z||0;
  const grid=room?gridName((room.x0+room.x1+1)/2,(room.y0+room.y1+1)/2):'';
  const floor=room&&!room.openAir?(z===mapDef(site.map).basement?'Basement':z?'Floor '+(z+1):'Ground floor'):'';
  const place=site?[site.name,room?.name,floor,grid].filter(Boolean).join(' · '):'Any map';
  const item=key?.id||g.item, hand=g.do==='give',sources=[];
  const bag=inv?carriedGrids(inv):p?deliveryGrids(p):[];
  let need='',kind=evidence?.kind||drop?.kind;
  if(['cut','restore'].includes(g.do))kind='breaker';
  if(item){
    const have=hand&&!key?foundInGrids(bag,item):countIn(bag,item);
    need=itemDef(item).name+' · '+have+' of '+(key?1:g.n||1)+(inv?' carried':' available');
    if(key){
      const where=stopFor(q,{...key,map:key.map||site.map});
      need+=' · Find the key in '+where.label+' at '+where.name;
      need+=' · '+itemDef(g.item).name+' · '+foundInGrids(bag,g.item)+' of '+(g.n||1)+' found';
    }else if(!hand){
      for(const t of TRADERS){
        const sale=t.stock.find(row=>row.includes(item));
        if(sale){need+=' · '+t.name+' at loyalty '+sale[0];break;}
      }
    }else need+=' · Raid finds only';
    if(!evidence){
      const alternatives=GUIDE_SOURCES[item]||[];
      const entries=[WHERE_FOUND[item+'@'+g.map],WHERE_FOUND[item],SIGHTINGS[item],...alternatives].filter(Boolean);
      const seen=new Set();
      for(const [id,r,kinds] of entries){
        if(seen.size===3)break;
        if(seen.has(id))continue;
        seen.add(id);
        const types=kinds||WHERE_FOUND[item+'@'+id]?.[2]||alternatives.find(row=>row[0]===id)?.[2];
        sources.push({id,text:mapDef(id).name+' · '+(r>=60?'often':r>=20?'sometimes':'rarely')+(types?.length?' · '+types.map(k=>boxes[k]||k).join(', '):'')});
        kind??=types?.find(k=>!['ground','furniture'].includes(k));
      }
    }
  }else if(g.tag){
    const type=g.tag==='gun'?'spare gun':g.tag;
    const have=bag.filter(Boolean).flatMap(gr=>gr.items).reduce((sum,{item:it})=>{
      const d=itemDef(it.id);
      return sum+((g.tag==='gun'?d.type==='weapon':d.eat?.[g.tag==='food'?'food':'water']>0)?it.n:0);
    },0);
    need=type+' · '+have+' of '+(g.n||1)+(inv?' carried':' available');
    const nutrient=g.tag==='drink'?'water':'food';
    for(const t of TRADERS){
      const offer=t.stock.find(([,id])=>itemDef(id)?.eat?.[nutrient]>0);
      if(offer){need+=' · '+itemDef(offer[1]).name+' from '+t.name+' at loyalty '+offer[0];break;}
    }
  }
  const share=g.do==='kill'&&!g.part&&!g.weapon&&!g.far;
  const when=(hand?'Extract with the find and hand it in at base.':needsExit(g)?'Extract alive to keep credit.':'Counts immediately.')+
    (share?' Squad kills count within '+SQUAD.SHARE+' m.':' Personal credit.');
  const how=hand&&sources.length&&kind
    ? 'Check '+(boxes[kind]||kind)+' for '+itemDef(item).name+'. Purchases do not count.'
    : directions(g);
  return {place,site,kind,item,need,sources,when,tip:tip(q,g),how};
}
