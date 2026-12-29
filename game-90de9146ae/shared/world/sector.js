// One shared world. Only player scavengers are limited, on all storeys.
// Integer cuts run between tiles, clear of the entrances and quest rooms.
const limits={checkpoint:335,freight:434,mill:193,blackpine:382,resort:378,quarry:316,relay:352,tunnels:195};
export function sectorFor(map,role){
  if(map.land?.entries||role!=='scav'||!map.land||!limits[map.id])return null;
  const axis=map.id==='relay'?'y':'x', edge=limits[map.id];
  return {axis,edge,w:axis==='x'?edge:map.w,h:axis==='y'?edge:map.h};
}
export function inSector(s,p,margin=0){
  return !s||p[s.axis]<s.edge-margin;
}
export function entriesFor(map,role){
  const s=sectorFor(map,role);
  if(!s)return role==='scav'&&map.land?.entries&&map.id==='checkpoint'?map.spawns.slice(1):map.spawns;
  return map.spawns.filter(p=>inSector(s,p,4)&&
    // A quest requires Smuggler Cut every time. Avoid starting beside it.
    (map.id!=='checkpoint'||p!==map.spawns[0]));
}
