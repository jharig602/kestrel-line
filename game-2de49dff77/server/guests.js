/**
 * Friends playing on the server inside your browser. Each brings their own save, and it stays theirs: it is held here only while
 * they are, never put with yours, and every change goes straight back to them.
 *
 * They are known here by a name made up for the visit, as a profile's real id is its login. See client/solo.js.
 */
import { loadProfile, forgetProfile } from './profiles.js';
import { theirs } from '../shared/data/saveFiles.js';
import { raidWith } from './matchmaker.js';

const ID = /^[a-f0-9]{32}$/, LONGEST = 6e6, LATER = 250;
const ownerOf = (file) => /^(?:profiles|clock|raids)\/([a-f0-9]{32})\b/.exec(file)?.[1];

/** `files` are yours, `keep(file, text)` puts one of them away, `send(id, file, text)` gives a guest one of theirs. */
export function makeGuests(files, keep, send) {
  const guests = new Map();
  const flush = (id) => { const g = guests.get(id); if (!g) return; clearTimeout(g.soon); g.soon = null; for (const f of g.dirty) send(id, f, g.files.get(f)); g.dirty.clear(); };
  return {
    store: {
      read(f) { const g = guests.get(ownerOf(f)); return (g ? g.files : files).get(f) ?? null; },
      write(f, text) {
        const id = ownerOf(f), g = guests.get(id); if (!g) { files.set(f, text); keep(f, text); return; }
        // They make their own second copies. One busy moment writes the same thing many times over, so it goes once at the end of it.
        g.files.set(f, text); if (theirs(f, id)) { g.dirty.add(f); g.soon ??= setTimeout(flush, LATER, id); }
      },
    },
    flush,
    /** Let somebody in with what they brought. Says why not, or null. */
    admit(id, brought) {
      if (!ID.test(id) || !Array.isArray(brought) || !guests.has(id) && files.has(`profiles/${id}.json`)) return 'That is not a save from this game';
      // Their line dropped, and their body is still out there: what is here is newer than what they have.
      if (guests.has(id) && raidWith(id)) return null;
      const mine = new Map(); let size = 0;
      for (const e of brought) { const [f, text] = Array.isArray(e) ? e : []; if (typeof f !== 'string' || typeof text !== 'string' || !theirs(f, id)) continue; size += text.length; mine.set(f, text); }
      if (size > LONGEST) return 'That save is too big to bring';
      forgetProfile(id); guests.set(id, { files: mine, dirty: new Set(), soon: null });
      let p = null; try { p = loadProfile(id); } catch { /* not one of ours */ }
      if (!p) { forgetProfile(id); guests.delete(id); return 'Your save could not be read there'; }
      p.name = p.name.replace(/[^\w .'-]/g, '').trim().slice(0, 18) || 'Contractor';
      return null;
    },
    has: (id) => guests.has(id),
  };
}
