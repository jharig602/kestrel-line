// Whatever is over somebody you have been shown opens round them: crowns, spans, the telescope dome.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { apertures, MOST_SHOWN, over, showing } from '../client/render/apertures.js';

const into = new Float32Array(MOST_SHOWN * 4), at = (x, z, more) => ({ x, y: 0, z, stance: 2, open: 1, ...more });
assert.equal(apertures([], { x: 0, z: 0 }, into), 0);
assert.equal(apertures([at(3, 4, { open: 0 })], { x: 0, z: 0 }, into), 0, 'not yet');
assert.equal(apertures([at(9, 0), at(2, 1, { y: 3, stance: 0, open: 0.5 })], { x: 0, z: 0 }, into), 2);
assert.deepEqual([...into.slice(0, 5)].map((v) => +v.toFixed(2)), [2, 3.35, 1, 0.5, 9], 'nearest first, at the height of their chest');
assert.equal(apertures(Array.from({ length: 30 }, (_, i) => at(i, 0)), { x: 20, z: 0 }, into), MOST_SHOWN, 'never more than there is room for');
assert(Array.from({ length: MOST_SHOWN }, (_, i) => into[i * 4]).every((x) => Math.abs(x - 20) <= MOST_SHOWN / 2), 'the ones you are looking at');

const src = readFileSync(new URL('../client/render/surface.js', import.meta.url), 'utf8'), view = readFileSync(new URL('../client/render/view.js', import.meta.url), 'utf8');
assert(src.split('showing(vW)').length === 3, 'in the crowns and in the roofs');
assert(src.split('over(vW)').length === 2 && over.includes(`i < ${MOST_SHOWN}`));
assert(/sectors\(props,skin\(\{\}, \{grime:true,opens:true\}\)\)/.test(readFileSync(new URL('../client/render/level.js', import.meta.url), 'utf8')), 'and in containers, lorries and tall shelves');
assert(showing.includes(`uShown[${MOST_SHOWN}]`));
// Only people who were sent, and none in a picture that is not a raid.
assert(/seen\.has\(o\.id\) && o\.alive !== false/.test(view) && view.split('uShownCount.value').length === 4);
console.log('Nobody you have been shown is behind a tree top, or a container.');
