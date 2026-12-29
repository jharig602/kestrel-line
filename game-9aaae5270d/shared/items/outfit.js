// Field equipment. Outside size and usable grid are independent. The art key
// borrows an existing silhouette until each new item has its own graphics.
import { PART as P } from './body.js';

const chest=[P.THORAX], core=[...chest,P.STOMACH];
const yoke=[P.LEFT_SHOULDER,P.RIGHT_SHOULDER];
const head=[P.HEAD], collar=[P.HEAD,P.NECK];
const materials={
  web:['Canvas',0,0], weave:['Aramid',.85,.85], steel:['Steel',.60,.65],
  laminate:['UHMWPE',.90,1.2], ceramic:['Ceramic',1.35,1.50], composite:['Composite',1,1.10]
};

// The factor affects permanent condition lost during repairs, never the class
// of an incoming hit. Ordinary gear keeps the original repair rate.
function armor(id,name,material,rating,life,kg,bulk,covers,size,grid,tier,price,art) {
  const [family,repairWear,repairCost]=materials[material];
  const slot=grid?'body':'helmet';
  const [face='open',hearing=0]=shields[id] || [];
  return {id,name,type:slot,kg,size,grid,tier,price,art,family,bulk,
    protection:{id,name,slot,class:rating,maxDurability:life,weight:kg,bulk,covers,repairWear,repairCost,face,hearing}};
}
function pack(id,name,kg,bulk,size,grid,tier,price,art) {
  return {id,name,type:'backpack',kg,bulk,size,grid,tier,price,art};
}
// Open helmets cover the cranial zone. Visors add the face, masks add
// both face and jaw. Hearing is the loss of perceived sound strength.
const shields={
  'helm-foundry':['open',.07], 'helm-rivet':['open',.035],
  'helm-lock':['visor',.09], 'helm-switchyard':['mask',.14],
  'helm-bastion':['visor',.11], 'helm-warden':['mask',.18],
  'helm-tarn':['open',.02]
};
export const outfit=[
  // ID, name, construction, class, durability, kg, bulk, coverage, outside, pockets, loyalty, price, art
  armor('rig-sorter','Sorter Chest Rig','web',0,0,1.05,.005,[],[2,2],[4,3],1,8800,'rig-canvas'),
  armor('rig-underpass','Underpass Liner','weave',1,24,1.30,.002,chest,[2,2],[2,1],1,7900,'rig-canvas'),
  armor('rig-ferry','Ferry Vest','weave',2,34,3.15,.025,core,[3,3],[2,2],1,14800,'rig-scout'),
  armor('rig-stoker','Stoker Bib','steel',2,60,5.80,.054,[...core,...yoke],[3,4],[3,2],2,20600,'rig-linesman'),
  armor('rig-pathfinder','Pathfinder Webbing','laminate',3,38,4.10,.022,chest,[3,3],[4,2],2,37200,'rig-scout'),
  armor('rig-gantry','Gantry Plate Rig','steel',4,76,8.85,.079,[...chest,...yoke],[4,3],[3,2],3,63500,'rig-quartermaster'),
  armor('rig-porcelain','Porcelain Carrier','ceramic',4,39,5.10,.037,chest,[3,3],[2,2],3,59200,'rig-linesman'),
  armor('rig-redoubt','Redoubt Shell','ceramic',5,55,8.10,.075,[...core,...yoke],[3,4],[3,3],4,114000,'rig-quartermaster'),
  armor('rig-keystone','Keystone Plate','ceramic',6,46,7.90,.072,chest,[3,3],[3,1],4,146000,'rig-revetment'),

  armor('rig-bulwark','Bulwark Suit','composite',6,84,14.80,.178,
    [...core,P.NECK,...yoke,P.LEFT_UPPER_ARM,P.RIGHT_UPPER_ARM,P.LEFT_THIGH,P.RIGHT_THIGH],[4,5],[3,2],4,248000,'rig-revetment'),

  armor('helm-brakeman','Brakeman Cap','weave',1,14,.42,0,head,[2,1],null,1,2900,'helm-liner'),
  armor('helm-foundry','Foundry Hood','weave',2,26,1.30,.014,collar,[2,3],null,1,14400,'helm-signals'),
  armor('helm-rivet','Rivet Pot','steel',2,49,1.85,.022,head,[2,2],null,1,10300,'helm-signals'),
  armor('helm-skylark','Skylark Shell','laminate',3,23,1.02,.004,head,[2,2],null,2,24600,'helm-signals'),
  armor('helm-lock','Lockkeeper Helm','steel',3,48,2.45,.036,collar,[3,2],null,2,31500,'helm-breaker'),
  armor('helm-flint','Flint Crown','ceramic',4,26,1.54,.014,head,[2,2],null,3,43200,'helm-signals'),
  armor('helm-switchyard','Switchyard Guard','composite',4,53,2.65,.042,collar,[3,3],null,3,63800,'helm-breaker'),
  armor('helm-bastion','Bastion Helm','composite',5,37,3.15,.060,head,[3,2],null,4,89500,'helm-breaker'),

  armor('helm-tarn','Tarn Patrol Shell','composite',3,36,1.48,.012,head,[2,2],null,2,22900,'helm-signals'),
  armor('helm-warden','Nightwatch Helm','composite',6,46,4.25,.085,collar,[3,3],null,4,159000,'helm-breaker'),

  // ID, name, kg, bulk, outside, storage, loyalty, price, art
  pack('bag-ticket','Ticket Satchel',.32,0,[2,2],[3,3],1,3100,'bag-sling'),
  pack('bag-quiver','Scrapper Sack',.82,.009,[2,3],[3,6],1,9600,'bag-sling'),
  pack('bag-parcel','Parcel Assault Bag',.96,.012,[3,2],[6,3],1,11300,'bag-day'),
  pack('bag-wader','Wader Trail Pack',1.18,.015,[3,3],[4,6],2,17500,'bag-day'),
  pack('bag-climber','Climber Pack',1.52,.022,[3,4],[5,6],2,32700,'bag-line'),
  pack('bag-toolbox','Waypost Patrol Pack',2.05,.035,[4,3],[7,5],3,43900,'bag-line'),
  pack('bag-frost','Frostline Frame',3.92,.078,[4,5],[7,7],4,102000,'bag-freight'),
  pack('bag-aid','Hearth Aid Pack',1.45,.018,[3,3],[5,4],2,23600,'bag-day'),
  pack('bag-rapid','Crosswind Assault Pack',1.06,.010,[3,4],[6,5],4,72800,'bag-line'),
  pack('bag-portage','Portage Frame',5.65,.115,[5,5],[8,8],4,179000,'bag-freight')
];
// Extra exertion from rigid or bulky gear even below the free carry
// threshold. Weight over that threshold still uses the normal burden curve.
const strain=new Map(outfit.map(d=>[d.id,Math.round((d.bulk*.65+d.kg*.002)*100)/100]));
export const exertion=id=>strain.get(id)||0;
export function equipmentDrain(equip) {
  return 1+exertion(equip?.body?.id)+exertion(equip?.helmet?.id)+exertion(equip?.backpack?.id);
}
export const treatmentFactor=(equip,source)=>equip?.backpack?.id==='bag-aid' && source==='bag' ? .88 : 1;
export const gearStandIn=Object.fromEntries(outfit.map(d=>[d.id,d.art]));
