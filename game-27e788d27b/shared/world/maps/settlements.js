// Each outlying building inherits the craft of a room in the original town.
// The first room is the main trade. Annexes share the local materials but
// house the equipment, office or lodging that supports it.
const trades={
 checkpoint:{
  depot:'warehouse mail',weigh:'scale garage',camp:'isolation hideout post',records:'registry mail',
  stop:'coach',tanks:'garage scale',barracks:'flats hideout isolation',mast:'stationer',
  gate:'booths post customs',check:'post booths',garage:'garage-row warehouse'
 },
 freight:{
  cargo:'bond',dry:'boatyard',market:'tackle union cold',port:'dispatch luggage dockers',
  scrap:'foundry parts',pier:'pilot',records:'bridge parcels',bridge:'switchman switchgear waiting',
  coal:'diesel depot',tanks:'switchgear diesel',depot:'cold sorting'
 },
 mill:{
  kiln:'boiler shed',mill:'mill pulper',cottages:'lodge bakehouse laundry clinic',
  records:'payroll mail',tower:'pumps filter dispatch',hut:'lodge',logs:'sorting shed',
  lock:'sluice dispatch pumps',silo:'pulper boiler',pier:'shed',camp:'clinic lodge bakehouse'
 },
 blackpine:{
  camp:'bunk ranger rescue',hut:'hides',lodge:'bunk hides outfit',farm:'seed shed bunk ranger',
  hide:'hides',pier:'boathouse',tower:'watch ranger rescue',logs:'mill shed'
 },
 resort:{
  club:'club tavern',villas:'chalet-n chalet-e chalet-w wine',cabins:'pine hare stag barn',
  bus:'rental tavern staff',school:'nursery rental barn',lodge:'chalet-e tavern pine',
  plant:'boiler garage',chapel:'festival',hotel:'lobby restaurant suite',lift:'lift rental radio',
  rink:'skate stands rinkaid',camp:'lodge staff garage'
 },
 quarry:{
  garage:'garage parts',wash:'intake pump-hall',camp:'refuge canteen ward',rig:'winch assay',
  stone:'screen garage',belt:'screen winch',hut:'office',silo:'seals screen',depot:'depot print'
 },
 relay:{
  lift:'winch exchange parachute',mast:'aerial',radar:'array summit broadcast',camp:'dorm aid refuge',
  plant:'batteries rectifier',air:'motor fuel',met:'weather astronomy records',garage:'motor stores-south',
  school:'broadcast records dorm',hut:'bunker'
 }
};
const kindFor=room=>{
 if(/^(lodge|dorm|camp|bunk|refuge|staff|suite|chalet-.|flats|pine|hare|stag|hides|hideout|dockers)$/.test(room))return 'bunk';
 if(/^(clinic|ward|rescue|isolation|aid|rinkaid)$/.test(room))return 'ward';
 if(/^(union|canteen|tavern|restaurant|bakehouse|waiting)$/.test(room))return 'meal';
 if(/^(garage|garage-row|mill|pulper|boiler|winch|pumps|pump-hall|motor|seals|intake|diesel|foundry|sluice|boatyard|parts|rectifier|batteries)$/.test(room))return 'machine';
 if(/^(array|aerial|broadcast|weather|summit|astronomy|watch|screen|radio|exchange|switchgear)$/.test(room))return 'screen';
 if(/^(rental|skate|barn|nursery|outfit|lift|parachute)$/.test(room))return 'ski';
 if(/^(depot|warehouse|stores-south|cold|shed|bond|sorting|tackle|luggage|parcels|mail|records)$/.test(room))return 'rack';
 return 'desk';
};

export function settlements(def){
 const {land,spawns,extracts}=def,{blocks}=land;
 const cells=def.floors[0].map(row=>[...row]);
 for(const block of blocks){
   const {x,y,rx,ry,tag,type,unit}=block;
   const rooms=trades[def.id][type].split(' ');
   const room=rooms[unit%rooms.length];
   def.zones.find(q=>q.id===tag).trade=room;
   const kind=kindFor(room);
   const wide=['machine','rack','screen','ski'].includes(kind);
   const width=wide&&rx>=6?3:2,depth=ry>=6&&['machine','meal'].includes(kind)?2:1;
   // Keep a clear cross between all four doors. Leave space around loot,
   // partitions and each furnishing, including the corners of small cabins.
   const corners=[[-1,1],[1,-1],[-1,-1],[1,1]];
   let placed=0;
   for(let k=0;k<4&&placed<(rx*ry>70?4:rx*ry>30?3:1);k++){
     const [a,b]=corners[(unit+k)%4];
     const inset=rx>=8?3:2;
     const u=a<0?x-rx+inset:x+rx-width-inset+1,v=b<0?y-ry+2:y+ry-depth-1;
     if(u<x+2&&u+width>x-1||v<y+2&&v+depth>y-1)continue;
     if([...spawns,...extracts].some(p=>Math.abs(p.x-u-width/2)<width/2+3&&Math.abs(p.y-v-depth/2)<depth/2+3))continue;
     let free=true;
     for(let j=v-1;j<=v+depth;j++)for(let i=u-1;i<=u+width;i++)if(cells[j][i]!=='.')free=false;
     if(!free)continue;
     for(let j=v;j<v+depth;j++)cells[j].fill('o',u,u+width);
     placed++;
     def.fittings.push({x:u,y:v,w:width,h:depth,z:0,kind,venue:room,building:tag});
   }
 }
 def.floors[0]=cells.map(row=>row.join(''));
}
