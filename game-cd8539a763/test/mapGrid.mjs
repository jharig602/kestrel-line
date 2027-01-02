import assert from 'node:assert/strict';
import { columnName, gridName, gridCell, GRID_METRES } from '../shared/world/mapGrid.js';
import { drawGrid, gridEnabled } from '../client/ui/mapGrid.js';
import { loadMap, mapIds } from '../shared/world/maps/index.js';
assert.equal(GRID_METRES,25);
assert.equal(gridName(0,0),'A1');assert.equal(gridName(24.999,24.999),'A1');
assert.equal(gridName(25,25),'B2');assert.equal(gridName(51,76),'C4');
assert.equal(columnName(25),'Z');assert.equal(columnName(26),'AA');
assert.equal(gridName(650,0),'AA1');assert.equal(gridName(-1,1),'');
for(const id of mapIds()){
  const m=loadMap(id);
  for(const p of [...m.spawns,...m.extracts]){
    const cell=gridCell(p.x,p.y);
    assert(cell&&p.x>=cell.x&&p.x<cell.x+25&&p.y>=cell.y&&p.y<cell.y+25,id);
  }
}
let saved=null;globalThis.localStorage={getItem:()=>saved};
const text=[],lines=[];
const ctx={save(){},restore(){},beginPath(){},rect(){},clip(){},moveTo(x,y){lines.push([x,y]);},lineTo(){},stroke(){},measureText(s){return {width:s.length*6};},fillRect(){},fillText(s){text.push(s);}};
drawGrid(ctx,{w:100,h:100},{k:2,dx:10,dy:10},220,220);
assert.deepEqual(text,['A','B','C','D','1','2','3','4']);
assert(lines.some(([x,y])=>x===60&&y===10));
saved='{"grid":false}';assert(!gridEnabled());text.length=0;lines.length=0;
drawGrid(ctx,{w:100,h:100},{k:2,dx:10,dy:10},220,220);assert.equal(text.length,0);assert.equal(lines.length,0);
console.log('25 metre map grid: coordinates, extended columns, all map spawns and exits, drawing and toggle passed.');
