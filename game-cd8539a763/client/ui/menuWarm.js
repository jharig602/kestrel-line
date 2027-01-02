// One queue per visible menu. Decode only the selected district, and let the
// existing map, icon and shelter caches serve both clicks and speculative work.
import { mapDef, loadMap } from '../../shared/world/maps/index.js';
import { everyItem } from '../../shared/items/inventory.js';
import { itemDef } from '../../shared/items/registry.js';
import { survey, plate } from './recon.js';
import { slices } from './cutaway.js';
import { CELL, loadingIcons } from './icons.js';
import { modelKey } from './armory.js';
import { artPending } from './lootArt.js';

export function menuWarm(shelter,clock=Date.now) {
  let working, selected, profile, icons, timer, idle, districtTimer, shelterTimer, cell, owner;
  const queued = new Map(), prepared = new Set();
  const active = () => !!profile && !document.hidden;
  function stop() {
    profile = selected = null;
    clearTimeout(timer);
    clearTimeout(shelterTimer);
    shelterTimer = null;
    clearTimeout(districtTimer);
    if (idle != null) globalThis.cancelIdleCallback?.(idle);
    timer = idle = null;
    icons?.dispose();
    working = false;
    icons = null;
    queued.clear();
    shelter?.cancelWarm?.();
  }
  function schedule() {
    if (!active() || timer != null || idle != null || working) return;
    // Leave space for layout, input and foreground painting, even on Safari.
    timer = setTimeout(() => {
      timer = null;
      if (globalThis.requestIdleCallback) idle = requestIdleCallback(pump, {timeout:500});
      else pump();
    }, 24);
  }
  async function pump() {
    idle = null;
    if (!active()) return;
    const job = icons ??= loadingIcons();
    working = true;
    try {
      for (const [key,item] of queued) {
        if (job !== icons || !active()) break;
        if (artPending(item.id)) continue;
        queued.delete(key);
        try {
          const url = await job.next(item.id,item);
          if (job !== icons) return;
          if (url && !url.includes('#pending-art-')) prepared.add(key);
        } catch { /* A click can still draw the item normally. */ }
        break;
      }
    } finally {
      if (job === icons) {
        working = false;
        if (queued.size) schedule();
        else { job.dispose(); icons = null; }
      }
    }
  }
  function update(p, id) {
    if (!document.defaultView || !p || document.hidden) return;
    if (cell !== CELL || owner !== p.id) {
      stop();
      prepared.clear();
      owner = p.id;
      cell = CELL;
    }
    if (selected !== id) {
      selected = id;
      clearTimeout(districtTimer);
      const def = mapDef(id);
      if (def) {
        survey(def);
        // Don't construct a district for every tap while browsing the list.
        districtTimer = setTimeout(() => {
          if (!active() || selected !== id) return;
          try {
            const map = loadMap(id);
            if (map.floors.length > 1 && !navigator.connection?.saveData) plate(slices(map));
          } catch (error) { console.warn('Map preview unavailable',error); }
        }, 800);
      }
    }
    if (shelter?.warm && shelterTimer == null && profile !== p) {
      shelterTimer = setTimeout(() => {
        shelterTimer = null;
        if (!active()) return;
        // Fetch the controller and rigs without mounting actors or controls.
        Promise.all([import('./campWalk.js'), import('../render/campWalkers.js')]).catch(()=>{});
        shelter.warm(profile,clock()).catch(()=>{}); // On failure, opening the camp retries.
      }, 350);
    }
    if (profile === p) return;
    profile = p;
    queued.clear();
    // Equipment precedes storage. Never flood the cache with an entire trader.
    for (const item of everyItem({inv:p.inv,stash:p.stash})) {
      const key = itemDef(item.id).type === 'weapon' ? modelKey(item) : item.id;
      if (!prepared.has(key)) queued.set(key,item);
      if (queued.size >= 64) break;
    }
    if (queued.size) schedule();
  }
  return {update,stop};
}
