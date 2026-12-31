import { makeRng } from '../../shared/core/rng.js';
import { DECK } from '../../shared/sim/deck.js';
import { MAT } from '../../shared/sim/materials.js';

// Measure the gaps between real obstacles on each axis, once when painting
// the floor. The centre of the shorter span is where boots cross an aisle.
// Retain a dark dusty band against the two edges. No collision data changes.
export function deckTraffic(g, map, z, P, at) {
  const f = map.floors[z], {w,h} = f, walls = f.walls.cells;
  const cells = new Uint8Array(w*h);
  for (let i=0; i<cells.length; i++) {
    if (walls[i] !== MAT.OPEN || f.deck[i] !== DECK.SOLID) continue;
    if (f.openAir?.[i] && map.light !== 'dark' && !f.basement) continue;
    if (at(i%w, (i/w)|0) === 'metal') cells[i] = 1;
  }
  const r = makeRng(w*1307+h*19+z).next;
  g.save();
  g.scale(P,P);
  // Identical operation transposed to handle both aisle orientations.
  for (const vertical of [false,true]) {
    const step = vertical ? w : 1, length = vertical ? h : w;
    const rect = (x,y,a,b) => vertical ? g.fillRect(y,x,b,a) : g.fillRect(x,y,a,b);
    for (let y=0; y<(vertical?w:h); y++) {
      const row = vertical ? y : y*w;
      for (let x=0; x<length;) {
        if (!cells[row+x*step]) { x++; continue; }
        const start=x;
        while (x<length && cells[row+x*step]) x++;
        for (const edge of [start-1,x]) {
          if (edge<0 || edge>=length || walls[row+edge*step] === MAT.OPEN) continue;
          const width=.28+.24*r();
          g.fillStyle='#33241b39';
          rect(edge===x ? x-width : start,y,width,1);
          g.fillStyle='#1a161464';
          rect(edge===x ? x-.13 : start,y,.13,1);
          g.fillStyle='#53352642';
          rect(edge===x ? x-width-.1 : start+.1,y+r()*.6,width,.34);
        }
        const span=x-start;
        if (span>12 || span<2) continue;
        const mid=(start+x)/2, center=row+Math.floor(mid)*step;
        const cross=vertical?1:w;
        if (y<1 || y>=(vertical?w:h)-1 || !cells[center-cross] || !cells[center+cross]) continue;
        // Interrupted scuffs in a broad rubbed lane, with a slow drift.
        const line=mid+.26*Math.sin(y*.46+start)+.11*(r()-.5);
        g.fillStyle='#ab9d841c';
        rect(line-.63,y,1.26,1);
        g.fillStyle='#c4beaa25';
        rect(line-.38+r()*.22,y,.38+r()*.21,1);
        if (r()<.62) {
          g.fillStyle=r()<.5?'#cfb99842':'#231e184d';
          rect(line+r()*.8-.4,y+.42*r(),.05+.1*r(),.14+.39*r());
        }
      }
    }
  }
  g.restore();
}
