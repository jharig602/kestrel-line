/**
 * Who may come in. Whoever has the number still has to be let in by the person it belongs to, and nothing about us goes to them
 * before that. Once in, somebody whose line drops comes back without asking, until they leave or are put out.
 *
 * With `open` there is no question: whoever has the code comes in, for as long as there is room, unless they have been put out.
 *
 * `show(check)` puts the question up and returns { answer, close }: a promise of true or false, and a way to take it down again.
 */
export const WAIT = 65000, NOES = 3, MOST = 5;

/** Three figures that both screens show, worked out from the key the caller will use. A stranger's would be different from your friend's. */
export function checkOf(sdp) {
  const key = /a=fingerprint:\S+ (\S+)/.exec(String(sdp))?.[1] || ''; let n = 0x811c9dc5;
  for (const c of key.toUpperCase()) n = Math.imul(n ^ c.charCodeAt(0), 0x01000193) >>> 0;
  return String(100 + n % 900);
}

export function makeDoor({ show, open = false, full = () => false, onShut, wait = WAIT }) {
  const known = new Set(), out = new Set(); let queue = Promise.resolve(), waiting = 0, noes = 0, closed = false, shut; const over = new Promise((r) => { shut = r; });
  const no = () => closed || noes >= NOES || full();
  return {
    open,
    knows(from) { if (open && !closed && !out.has(from) && !full()) known.add(from); return !closed && known.has(from); },
    forget(from) { out.add(from); known.delete(from); },
    close() { closed = true; known.clear(); shut(null); },
    /** One at a time. `gone` resolves if they stop waiting. */
    async ask(from, check, gone) {
      if (open || no() || waiting >= MOST) return false;
      let left = false, next; gone.then(() => { left = true; }); waiting++;
      const turn = queue; queue = new Promise((r) => { next = r; });
      try {
        await turn; if (left || no()) return false;
        let slow; const box = show(check), yes = await Promise.race([box.answer, gone.then(() => null), over, new Promise((r) => { slow = setTimeout(r, wait, null); })]); clearTimeout(slow); box.close();
        if (yes === false && ++noes === NOES) onShut?.();
        if (yes !== true || no()) return false;
        known.add(from); return true;
      } finally { waiting--; next(); }
    },
  };
}
