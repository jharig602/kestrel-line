/**
 * Floors, decks and portals.
 *
 * A map is a stack of FLOORS. An actor is on floor `z`, an integer, and within a floor
 * everything works exactly as it did before verticality existed - the same tile grid, the
 * same movement, the same collision. There is no continuous height and no jumping.
 *
 * That single decision is what keeps this tractable. Continuous height would make
 * ballistics a 3D raycast, vision a 3D cone, and the tile grid a voxel grid. Discrete
 * floors leave every existing primitive intact and add a small number of well-defined
 * connections between them.
 *
 * Each floor carries TWO grids of the same dimensions:
 *
 *   walls - the material grid. What blocks movement, sight and bullets HORIZONTALLY.
 *   deck  - whether there is a floor here at all, and whether it is a stair.
 *
 * A tile with no deck is not standable, and it is a PORTAL: from the floor above you can
 * see, hear and shoot through it to the floor below. Portals are the whole trick - see
 * shared/sim/portal.js.
 */

export const DECK = {
  /** No floor here. Cannot stand; is a portal to the floor below. */
  NONE: 0,
  /** Ordinary floor. */
  SOLID: 1,
  /** Floor, and you can climb from here to the floor above. */
  STAIR_UP: 2,
  /** Floor, and you can descend from here to the floor below. */
  STAIR_DOWN: 3,
};

export function isStandable(deckValue) {
  return deckValue !== DECK.NONE;
}

/** A tile you can see, hear and shoot through, down to the floor below. */
export function isPortal(deckValue) {
  return deckValue === DECK.NONE;
}

export function isStair(deckValue) {
  return deckValue === DECK.STAIR_UP || deckValue === DECK.STAIR_DOWN;
}

/**
 * Deck characters in the ASCII map format. Anything not listed here is a WALL material
 * (see shared/sim/materials.js LEGEND) and implies a solid deck underneath it - a wall has
 * to be standing on something.
 */
export const DECK_LEGEND = {
  '.': DECK.SOLID,
  ' ': DECK.SOLID,
  '~': DECK.NONE,        // void: open air over the floor below
  '>': DECK.STAIR_UP,
  '<': DECK.STAIR_DOWN,
};

/** The wall material a deck character implies - all of them are walkable open space. */
export const DECK_CHARS = new Set(Object.keys(DECK_LEGEND));

export function deckAt(floor, tx, ty) {
  if (tx < 0 || ty < 0 || tx >= floor.w || ty >= floor.h) return DECK.NONE;
  return floor.deck[ty * floor.w + tx];
}

export function deckAtWorld(floor, x, y) {
  return deckAt(floor, Math.floor(x), Math.floor(y));
}

/**
 * Index the portals on a floor once, at load.
 *
 * On an upper storey most of the map is void - the open air outside the building - so a
 * visibility query that iterated every portal tile would be walking thousands of them. It
 * does not need to: the portal a sight line passes through must lie ON the 2D segment
 * between the two actors, so the query traverses that segment instead. This index exists
 * for the cheap "does this floor have any holes at all" test and for map validation.
 */
export function indexPortals(floor) {
  let count = 0;
  for (let i = 0; i < floor.deck.length; i++) if (floor.deck[i] === DECK.NONE) count++;
  return count;
}

/** Every stair tile on a floor, as {x, y, dir}. Used by map validation and by bot pathing. */
export function stairsOf(floor) {
  const out = [];
  for (let ty = 0; ty < floor.h; ty++) {
    for (let tx = 0; tx < floor.w; tx++) {
      const d = floor.deck[ty * floor.w + tx];
      if (d === DECK.STAIR_UP) out.push({ x: tx + 0.5, y: ty + 0.5, dir: 1 });
      else if (d === DECK.STAIR_DOWN) out.push({ x: tx + 0.5, y: ty + 0.5, dir: -1 });
    }
  }
  return out;
}
