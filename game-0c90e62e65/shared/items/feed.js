import { AMMO } from './ammo.js';

// Only mixed loads need extra data. Runs go from base to feed lip. Replace
// arrays rather than mutating them so prediction never changes the inventory.
export const loadOrder = it => it.layers || (it.mag ? [[it.ammoId,it.mag]] : []);

export function pushRounds(it,id,n) {
  if (!n) return;
  if (it.mag && it.ammoId!==id) it.layers=[...loadOrder(it),[id,n]];
  else if (it.layers) it.layers=[...it.layers.slice(0,-1),[id,it.layers.at(-1)[1]+n]];
  it.mag+=n;
  if(it.needsRack)delete it.needsRack;
  it.ammoId=id;
}

export function popRound(it) {
  if (!it.mag) return null;
  const id=it.ammoId;
  it.mag--;
  if (it.layers) {
    const n=it.layers.at(-1)[1], rest=it.layers.slice(0,-1);
    if (n>1) rest.push([id,n-1]);
    it.ammoId=rest.at(-1)[0];
    if (rest.length===1) delete it.layers;
    else it.layers=rest;
  }
  return id;
}

export function validateFeed(it,calibre,limit) {
  if (!it.layers) return;
  if (!Array.isArray(it.layers) || it.layers.length<2 || it.layers.length>limit ||
      it.layers.some(pair=>!Array.isArray(pair) || pair.length!==2 || typeof pair[0]!=='string' ||
        AMMO[pair[0]]?.calibre!==calibre || !Number.isInteger(pair[1]) || pair[1]<=0) ||
      it.mag>limit || it.layers.reduce((n,p)=>n+p[1],0)!==it.mag) {
    delete it.layers;
  } else it.ammoId=it.layers.at(-1)[0];
}

export function feedText(it) {
  return loadOrder(it).slice().reverse().map(([id,n])=>n+' × '+AMMO[id].name).join(' → ');
}
