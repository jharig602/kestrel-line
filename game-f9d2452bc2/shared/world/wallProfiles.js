import { MAT } from '../sim/materials.js';

// The authoring cell remains the broad phase. Distances and bounds are world metres.
// Only authored building shells and dividers get cuts. Leave rocks, vehicles, props,
// free-standing barriers, cliff edges and the irregular turbine ring alone.
export const WALL_WIDTH = Object.freeze({
  partition: .20, residential: .35, commercial: .40, industrial: .55, reinforced: .85,
});
const houses = new Set(('flats pension rectory weaver orchard dyer hatter linden cottages lodge hides bunk staff chalet-n chalet-e chalet-w dorm astronomy').split(' '));
const works = new Set(('warehouse print garage garage-row motorpool trades wool stable sorting bond hold depot mill screen engine diesel boatyard parts foundry distillery workshop refit compressor winch shed boilers boiler pumps lift batteries fuel aerial rectifier stores pump-hall').split(' '));
const secure = new Set(['vault','refuge','refuge-b','inspection','custody','reserves']);
const structural = new Set([MAT.BRICK,MAT.GLASS,MAT.PLYWOOD,MAT.CONCRETE,MAT.SHEET]);

function shell(map,q) {
  if (map.id==='tunnels' || secure.has(q.id)) return WALL_WIDTH.reinforced;
  if (houses.has(q.id)) return WALL_WIDTH.residential;
  if (works.has(q.id) || q.furnish==='machine') return WALL_WIDTH.industrial;
  return WALL_WIDTH.commercial;
}

export function panel(x,y,horizontal,width) {
  const margin=(1-width)/2;
  return horizontal ? {x0:x,y0:y+margin,x1:x+1,y1:y+1-margin}
    : {x0:x+margin,y0:y,x1:x+1-margin,y1:y+1};
}

// One or two non-overlapping rectangles per cell. Elbows and tees meet at
// the inside face. A shorter branch must never punch through a thinner limb.
function join(x,y,west,east,north,south,hWidth,vWidth) {
  if (!north && !south) return [panel(x,y,true,hWidth)];
  if (!west && !east) return [panel(x,y,false,vWidth)];
  const h=panel(x,y,true,hWidth), v=panel(x,y,false,vWidth);
  if (!west) h.x0=v.x0;
  if (!east) h.x1=v.x1;
  const parts=[h];
  if (north) parts.push({...v,y1:h.y0});
  if (south) parts.push({...v,y0:h.y1});
  return parts;
}

export function installWalls(map) {
  const {w,zones}=map;
  const ground=zones.filter(q=>q.furnish && !q.z);
  for (const q of zones) {
    if (!q.furnish || q.openAir) continue;
    const parent=q.z ? ground.find(b=>b.x0===q.x0 && b.y0===q.y0) : q;
    const width=shell(map,parent||q);
    const g=map.floors[q.z||0].walls, parts=g.parts??=new Array(g.cells.length);
    const {x0,x1,y0,y1}=q;
    const wall=(x,y)=>x>=x0&&x<=x1&&y>=y0&&y<=y1&&structural.has(g.cells[y*w+x]);
    for (let y=y0;y<=y1;y++) for (let x=x0;x<=x1;x++) {
      if (!wall(x,y)) continue;
      const top=y===y0||y===y1, side=x===x0||x===x1;
      // Keep the full jamb span at a doorway, including a one-cell pier.
      const left=top?x>x0:wall(x-1,y), right=top?x<x1:wall(x+1,y);
      const up=side?y>y0:wall(x,y-1), down=side?y<y1:wall(x,y+1);
      // Single-cell divider sections in the district plans run north/south.
      const isolated=!left&&!right&&!up&&!down;
      parts[y*w+x]=join(x,y,left,right,up||isolated,down||isolated,
        top?width:WALL_WIDTH.partition,side?width:WALL_WIDTH.partition);
    }
  }
  // Basements consist of one continuous envelope and shared internal walls.
  if (map.basement!=null) {
    const g=map.floors[map.basement].walls, parts=g.parts??=new Array(g.cells.length);
    const rooms=zones.filter(q=>q.z===map.basement);
    const l=Math.min(...rooms.map(q=>q.x0)),r=Math.max(...rooms.map(q=>q.x1));
    for (const q of rooms) for (let y=q.y0;y<=q.y1;y++) for (let x=q.x0;x<=q.x1;x++) {
      if (g.cells[y*w+x]!==MAT.CONCRETE) continue;
      const top=y===q.y0||y===q.y1, side=x===l||x===r;
      parts[y*w+x]=join(x,y,top&&x>l,top&&x<r,(side||x===q.x0)&&y>q.y0,
        (side||x===q.x0)&&y<q.y1,WALL_WIDTH.reinforced,side?WALL_WIDTH.reinforced:WALL_WIDTH.industrial);
    }
  }
}

// Offset from a tile boundary to the first face, for trim and wall-mounted props.
// dx,dy point from an open tile toward the wall.
export function faceInset(grid,x,y,dx,dy) {
  const parts=grid.parts?.[y*grid.w+x];
  if (!parts) return 0;
  return Math.min(...parts.map(p=>dx>0?p.x0-x:dx<0?x+1-p.x1:dy>0?p.y0-y:y+1-p.y1));
}
