/** Connect paired buildings with through halls. The outer lanes remain open
 * across each hall. Width and height include the two old walls at its ends.
 * Wall tiles are shared by vision, sound, navigation, ballistics and roofs. */
export const links = {
  checkpoint: ['press-link','Newspaper Arcade',121,49,6,11,'b','tile'],
  freight: ['parcel-link','Porters’ Hall',35,50,11,6,'s','metal'],
  mill: ['paper-link','Paper Transfer',39,56,7,6,'s','metal'],
  blackpine: ['saw-link','Mill Office Passage',140,34,6,6,'w','wood'],
  resort: ['rink-link','Rink Gallery',150,10,9,7,'w','wood'],
  quarry: ['tool-link','Tool Exchange',28,62,6,12,'s','metal'],
  relay: ['plate-link','Plate Transfer',166,73,8,6,'#','tile'],
};

// Perforated service walls leave a narrow back lane on one side and a
// loading court on the other. Gaps align with the old side entrances.
export const alleys = {
  checkpoint: [[133,34,6,'b'],[133,43,7,'b'],[133,59,4,'b'],[133,67,4,'b']],
  freight: [[184,48,5,'s'],[184,56,7,'s']],
  mill: [[169,96,5,'b'],[169,106,7,'b']],
  quarry: [[43,47,5,'s'],[43,57,6,'s'],[43,73,5,'s'],[43,82,7,'s']],
  relay: [[169,160,5,'s'],[169,171,5,'s']],
};
export function passages(def,g) {
  for(const [x,y,n,tile] of alleys[def.id]||[]) {
    for(let v=y;v<y+n;v++){
      if(g[v][x]!=='.') throw Error('Occupied lane '+def.id+' '+x+','+v);
      g[v][x]=v===y+1?'f':tile;
    }
  }
  const link=links[def.id];
  if(link) {
    const [id,name,x,y,w,h,wall,surface]=link;
    const across=w>=h;
    const length=across?w:h, depth=across?h:w;
    for(let i=0;i<length;i++) for(let j=0;j<depth;j++) {
      const a=x+(across?i:j), b=y+(across?j:i);
      // Preserve the corners and existing search points, stairs and landmarks.
      const end=i===0||i===length-1;
      if(end && (j===0||j===depth-1)) continue;
      if(!'.bsw#g'.includes(g[b][a])) throw Error('Occupied passage '+id+' '+a+','+b);
      const side=j===0||j===depth-1;
      const opening = i===Math.floor(length/2)-1||i===Math.floor(length/2);
      g[b][a]=side && !opening ? (i===1||i===length-2?'g':wall) : '.';
    }
    def.zones.push({id,name,x0:x,y0:y,x1:x+w-1,y1:y+h-1,z:0,surface});
  }
  if(def.id==='tunnels') {
    // A second cut through the rock joins the refit and filtration rooms.
    // Keep the pits, the cable bridge and the old lower path.
    for(let y=68;y<=69;y++)for(let x=21;x<=30;x++)if(g[y][x]==='R')g[y][x]='.';
    def.zones.push({id:'filter-link',name:'Filter Cut',x0:22,y0:68,x1:29,y1:71,z:0,surface:'metal'});
  }
}

// Negative space is intentional. Preserve authored obstacles and remove only
// automatic furniture from circulation paths and outdoor courtyards.
export function keepClear(map,zone,x,y) {
  switch(map) {
    case 'checkpoint': return zone==='cinema'||(zone==='flats' && x<157 && y>=65 && y<=77)
      || (zone==='bazaar' && y>=91 && y<=99);
    case 'resort': return zone==='festival' && y===131;
    case 'mill': return zone==='clinic' && x>150 && x<164 && y>=27 && y<=31;
    case 'relay': return zone==='broadcast' && y>=31 && y<=39 && x>=45 && x<58
      || zone==='rescue' && y===168;
    default: return false;
  }
}
