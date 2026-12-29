// Report floor cells and the actual two-channel material input. Terrain
// blends are continuous. These are grid counts, not pixels or walkable area.
import {groundCells} from '../client/render/level.js';
import {SURFACES} from '../shared/world/floors.js';
import {thawed} from '../shared/world/day.js';
import {DECK} from '../shared/sim/deck.js';
import {loadMap,mapIds} from '../shared/world/maps/index.js';
const names={1:'Asphalt',2:'Planks',3:'Ceramic tile',4:'Tread plate',5:'Rock',12:'Carpet',13:'Upper carpet',16:'Concrete',17:'Felt',18:'Relay slab'};
export function terrainInventory(){
  const groups=new Map();
  let total=0;
  for(const name of mapIds()){
    const m=loadMap(name);
    const cover=!thawed(m)?'Snow':name==='quarry'||name==='freight'?'Scree':'Forest floor';
    for(const [z,f] of m.floors.entries()){
      const {base,snow}=groundCells(m,z);
      for(let i=0;i<base.length;i++){
        const layer=f.surface[i],stock=names[base[i]],mask=snow[i];
        if(!stock||!SURFACES[layer])throw Error(name+' invalid material '+base[i]);
        const finish=mask===255?cover:stock;
        const key=[name,z,layer,base[i],mask].join('/');
        if(!groups.has(key))groups.set(key,['surface-grid/'+layer+'/level',name,z,SURFACES[layer],stock,mask?cover:'',mask,finish,0,0,'','Pending']);
        const row=groups.get(key);
        row[8]++;total++;
        if(f.deck[i]!==DECK.NONE){
          if(!row[9])row[10]=(i%f.w)+' '+Math.floor(i/f.w);
          row[9]++;
        }
      }
    }
  }
  const rows=[...groups.values()].sort((a,b)=>b[9]-a[9]||b[8]-a[8]);
  if(rows.reduce((n,r)=>n+r[8],0)!==total)throw Error('Missing floor inputs');
  return [['Work ID','Map','Floor','Grid code','Substrate','Cover material','Cover byte (0 to 255)','Primary finish','All grid cells','Cells with deck','Example X Y','Individual visual review'],...rows];
}
