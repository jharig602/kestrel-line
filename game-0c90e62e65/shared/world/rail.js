// Kestrel's goods sidings, in metres. All lines run west to east. Setting a
// stop does not cut the underlying map or require any changes to normal exits.
import { TRAIN } from '../tuning.js';
import { makeRng } from '../core/rng.js';
import { MAT } from '../sim/materials.js';

// West/east limits, centre of the open coach, signed platform offset, name.
// Crossing and the tunnel use the clear passing loops beside occupied tracks.
const lines = {
  checkpoint: [116,240,202.5,8.5,3,'North siding'],
  freight: [0,256,70.5,74.5,3,'Central rail yard'],
  mill: [0,182,50.5,42.5,3,'West mill siding'],
  blackpine: [0,226,172.5,17.5,3,'North timber line'],
  resort: [0,196,105.5,14.5,3,'North halt'],
  quarry: [0,204,116.5,146.5,3,'South skip line'],
  garrison: [0,200,100.5,34.5,3,'North barracks'],
  relay: [0,220,147.5,132.5,3,'South approach'],
  tunnels: [5,125,80.5,39.5,3,'West gallery'],
  mall: [0,220,110.5,8.5,5,'Arcade Halt']
};
const trams = {
  tram: [63,85,74.5,33.5,3,'Tram Hall · car 17'],
  checkpoint: [116,158,137.5,9.5,3,'Northern exchange'],
  mall: [84,136,110,137.5,-4,'Tram Loop']
};

export function railway(id,kind='train') {
  const line=(kind==='tram'?trams:lines)[id];
  if(!line)return null;
  const [a,b,x,y,offset,name]=line;
  return {from:{x:a,y},to:{x:b,y},stop:{x,y,z:0},name,
    platform:{x:x-9,y:y+offset-1.5,w:18,h:3},side:Math.sign(offset)};
}
export function platform(id,kind='train'){
  const q=railway(id,kind)?.platform;
  return q?{x:q.x+q.w/2,y:q.y+q.h/2,z:0}:null;
}
export function aboard(raid,actor,kind){
  const p=railway(raid.mapId,kind)?.stop;
  return !!p&&actor.z===0&&Math.abs(actor.x-p.x)<=TRAIN.OPEN_HALF_LENGTH&&Math.abs(actor.y-p.y)<=TRAIN.OPEN_HALF_WIDTH;
}

export function services(id,seed,duration){
  const out=[],rng=makeRng(seed^0x217);
  const latest=Math.min(TRAIN.WINDOW[1],Math.floor(duration)-TRAIN.STAND-TRAIN.LEAVE);
  if(lines[id]&&latest>=TRAIN.WINDOW[0]&&rng.chance(TRAIN.CHANCE)){
    const at=rng.int(TRAIN.WINDOW[0],latest);
    out.push({kind:'train',start:at-TRAIN.ENTRY,at,until:at+TRAIN.STAND,end:at+TRAIN.STAND+TRAIN.LEAVE});
  }
  const at=TRAIN.TRAM_ARRIVAL;
  if(trams[id]&&at+TRAIN.TRAM_STAND<duration)
    out.push({kind:'tram',start:at-TRAIN.NOTICE,at,until:at+TRAIN.TRAM_STAND,end:at+TRAIN.TRAM_STAND});
  return out;
}

// From the first whistle, as a fraction of the approach and departure.
export function trainAt(s){
  if(s<0||s>=TRAIN.ENTRY+TRAIN.STAND+TRAIN.LEAVE)return null;
  if(s<TRAIN.ENTRY)return -((1-s/TRAIN.ENTRY)**2);
  if(s<TRAIN.ENTRY+TRAIN.STAND)return 0;
  return ((s-TRAIN.ENTRY-TRAIN.STAND)/TRAIN.LEAVE)**2;
}
export const casesAt = id => [-5,5].map((dx,i)=>{
  const p=railway(id).stop;
  return {id:'train217-'+i,x:p.x+dx,y:p.y,z:0,kind:i?'ammobox':'crate',name:i?'Express ammunition':'Registered baggage',gw:6,gh:5,time:TRAIN.SEARCH};
});

// Standing stock is cover in the same grid read by movement, AI, sight and
// ammunition. Never overwrite a static shape, an exit, a switch, or a body.
// The server sends the exact occupied cells to clients joining or reconnecting.
export function coachCells(map,actors){
  const c=railway(map.id).stop,occupied=[...actors].filter(a=>a.alive&&a.z===0),out=[];
  const skip=[...map.extracts,...map.spawns];
  for(const start of [-47,-28,10]){
    for(let j=0;j<(start===10?16:18);j++)for(let k=-1;k<=1;k++){
      const x=c.x+start+j,y=c.y+k,i=Math.floor(x)+map.w*Math.floor(y);
      if(x<1||x>=map.w-1||map.grid.cells[i]!==MAT.OPEN||map.grid.parts?.[i])continue;
      if(skip.some(p=>Math.hypot(p.x-x,p.y-y)<(p.radius||1)+1))continue;
      if(occupied.some(a=>Math.abs(a.x-x)<1.1&&Math.abs(a.y-y)<1.1))continue;
      out.push(i);
    }
  }
  return out;
}
export function setTrainCover(map,cells){
  if(!map.baseMap||cells===map.trainCover)return;
  const g=map.grid;
  if(g.cells===map.baseMap.grid.cells)g.cells=g.cells.slice();
  for(const i of map.trainCover||[])if(g.cells[i]===MAT.SHEET)g.cells[i]=MAT.OPEN;
  map.trainCover=cells;
  for(const i of cells||[])g.cells[i]=MAT.SHEET;
  map.revision++;
}
