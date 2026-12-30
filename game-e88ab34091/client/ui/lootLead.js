/**
 * Where a controller's pointer goes by itself while you empty something: onto the first thing in it, and from there to the next.
 *
 * Only ever onto what you could take. As soon as you move the pointer yourself it is yours, until you take something or open the
 * next box. `items()` is what is on the screen now, as elements with their uid.
 */
const place = (e) => { const b = e.getBoundingClientRect(); return { e, x: b.left, y: b.top }; };
/** The one after this in reading order, or the first. Rows are as tall as a square, so things side by side stay in one. */
export function nextOf(list, from, cell = 44) {
  const row = (p) => Math.round(p.y / (cell / 2)), order = [...list].sort((a, b) => row(a) - row(b) || a.x - b.x);
  return (from && order.find((p) => row(p) > row(from) || row(p) === row(from) && p.x > from.x)) || order[0] || null;
}

export function makeLead({ pointer, items, queued, cell }) {
  let want = false, moves = 0; const had = new Set();
  const go = (from = null) => {
    const to = nextOf(items().filter((e) => !had.has(e._inventoryUid) && !queued(e._inventoryUid)).map(place).filter((p) => p.e.getBoundingClientRect().width), from, cell());
    if (to) pointer.onto(to.e); return !!to;
  };
  return {
    /** A box is open. A body has nothing to show until some of it has been searched, so it waits for that. */
    opened() { had.clear(); want = true; moves = pointer.moves(); },
    /** After every time the bag has been drawn. */
    drawn() { if (!want) return; if (pointer.moves() !== moves) want = false; else if (go()) want = false; },
    /** This one has just been asked for. With nothing left it waits for more to be found. */
    took(el) { had.add(el._inventoryUid); want = !go(place(el)); moves = pointer.moves(); },
    closed() { want = false; },
  };
}
