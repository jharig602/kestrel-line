/**
 * How smoothly the game is running on whatever it is running on, and what was going on when it was not.
 *
 * There are two ways for a game to feel rough and they need different cures: the picture stops, or the
 * picture is fine and the news from the raid comes late. This tells them apart, and for every stop it says which
 * part of the work took the time. What is left over, when our own work does not add up to the gap, is `wait`: the
 * graphics chip still busy with the last picture, or the browser with something of its own.
 *
 * It ends up in the raid log (server/record.js), so it is numbers and never anything about the person.
 */

/** A frame is a skip when it took this many ms, and this many times longer than frames have been taking. */
const SKIP = 50, TIMES = 2.5;
/** News comes every 67 ms. Later than this, with pictures still being drawn, and people on screen stutter. */
const LATE = 200;
/** A second with fewer pictures than this in it was a slow one. */
const SLOW = 40;
/** Your own body put back by this many metres is something you can see. */
const JUMP = 0.25;
const WORST = 6, LINE = 30;
/** Longer than this and the page was not in front of anybody. */
const AWAY = 5000;
const KINDS = ['draw', 'news', 'hands', 'screen', 'sound', 'things', 'wait'];

/** `about()` says how things stand: { people, shaders, pictures, shapes, sharp, storey, jumps, off }. */
export function makePace(clock = () => performance.now(), about = () => ({})) {
  const spent = {}, total = {}, by = {}, noted = new Map(), hist = new Uint32Array(1001);
  let on = false, cur = null, at = 0, prev = 0, was = null, began = 0, typical = 17, frames = 0, ms = 0, bad = [], skips = 0, stopped = 0;
  let line = [], half = 0, halfN = 0, secs = 0, sec = 0, secN = 0, slow = 0, heardAt = 0, since = 0, late = 0, latest = 0, jumps = 0, jump = 0, sharp = [1, 1], most = 0;

  const zero = (o) => { for (const k of KINDS) o[k] = 0; };
  /** Time belongs to whatever is running innermost, so nothing is counted twice. */
  const lap = () => { const n = clock(); if (cur) spent[cur] += n - at; at = n; };

  const pace = {
    start() {
      on = true; prev = 0; was = null; typical = 17; frames = ms = skips = stopped = half = halfN = secs = sec = secN = slow = heardAt = since = late = latest = jumps = jump = most = 0;
      line = []; bad = []; hist.fill(0); noted.clear(); zero(spent); zero(total); zero(by); sharp = [9, 9]; began = clock();
    },
    /** Do some work and put the time down to `kind`. */
    run(kind, f) { const before = cur; lap(); cur = kind; try { return f(); } finally { lap(); cur = before; } },
    /** The same, for a table of handlers. `kinds` names the ones that are not simply news. */
    timed(table, kinds = {}) {
      const out = {};
      for (const [k, f] of Object.entries(table)) out[k] = (m) => pace.run(kinds[k] || 'news', () => f(m));
      return out;
    },
    /** Something is going on that could explain a skip in the next second. */
    note(what) { if (on) noted.set(what, clock()); },
    /** The page was hidden, or something else happened that is nobody's fault. */
    pause() { prev = 0; heardAt = 0; },

    /** News from the raid just came in. */
    heard() {
      const n = clock();
      if (on && heardAt && n - heardAt > LATE && n - heardAt < AWAY && since > 3) { late++; latest = Math.max(latest, n - heardAt); }
      heardAt = n; since = 0;
    },

    /** The start of every picture. */
    frame(now) {
      if (!on) return;
      const s = about(), gap = now - prev;
      since++;
      if (prev && gap > 0 && gap < AWAY) {
        frames++; ms += gap; hist[Math.min(1000, Math.round(gap))]++;
        let ours = 0, why = 'wait';
        for (const k of KINDS) { total[k] += spent[k]; ours += spent[k]; if (spent[k] > spent[why]) why = k; }
        total.wait += Math.max(0, gap - ours);
        if (gap - ours > ours) why = 'wait';
        if (gap > SKIP && gap > typical * TIMES) {
          skips++; stopped += gap; by[why]++;
          const also = [];
          if (s.shaders > was.shaders) also.push('new shader'); if (s.pictures > was.pictures) also.push('new picture'); if (s.shapes > was.shapes + 4) also.push('new shapes');
          if (s.people > was.people) also.push('somebody appeared'); if (s.sharp !== was.sharp) also.push('sharpness changed'); if (s.storey !== was.storey) also.push('stairs');
          for (const [w, t] of noted) if (now - t < 1000 + gap) also.push(w);
          bad.push({ t: Math.round((now - began) / 1000), ms: Math.round(gap), why, ours: Math.round(ours), people: s.people || 0, also: also.join(', ') });
          bad.sort((a, b) => b.ms - a.ms); bad.length = Math.min(bad.length, WORST);
        }
        typical += (Math.min(gap, 100) - typical) * 0.04;
        half += gap; halfN++; sec += gap; secN++;
        if (sec >= 1000) { secs++; if (secN * 1000 / sec < SLOW) slow++; sec = secN = 0; }
        if (half >= LINE * 1000) { line.push(Math.round(halfN * 1000 / half)); half = halfN = 0; }
      }
      if (was && s.jumps > was.jumps && s.off > JUMP) { jumps++; jump = Math.max(jump, s.off); }
      if (sharp[0] === 9) sharp = [s.sharp, s.sharp]; else sharp = [Math.min(sharp[0], s.sharp), s.sharp];
      most = Math.max(most, s.people || 0);
      zero(spent); prev = now; was = s;
    },

    /** How it went. Nothing, if there was hardly any of it. `more` is what the machine is. */
    stop(more = {}) {
      if (!on) return null;
      on = false;
      if (frames < 60) return null;
      // The slowest one in a hundred, which is what is felt; an average hides it.
      let n = 0, low = 1000; for (let i = 1000; i > 0; i--) { n += hist[i]; if (n >= frames / 100) { low = i; break; } }
      const one = (x) => Math.round(x * 10) / 10;
      return {
        ...more, fps: Math.round(frames * 1000 / ms), low: Math.round(Math.min(1000 / low, frames * 1000 / ms)), slow: secs ? Math.round(100 * slow / secs) : 0, skips, stopped: Math.round(stopped), worst: bad[0]?.ms || 0,
        by: Object.fromEntries(KINDS.filter((k) => by[k]).map((k) => [k, by[k]])), cost: Object.fromEntries(KINDS.map((k) => [k, one(total[k] / frames)])),
        sharp: sharp[0], sharpEnd: sharp[1], people: most, late, latest: Math.round(latest), jumps, jump: one(jump), line, bad,
      };
    },
  };
  zero(spent); zero(total); zero(by);
  return pace;
}
