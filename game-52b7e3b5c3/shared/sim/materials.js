/**
 * Map materials.
 *
 * A tile is one metre and carries exactly one material. The three properties that matter
 * are deliberately independent, because the interesting tactical geometry lives in the
 * gaps between them:
 *
 *   solid   - blocks movement
 *   opaque  - blocks sight
 *   stop    - how much of a bullet's penetration budget it costs to pass through (M3)
 *
 * Glass is solid but not opaque. Smoke (M3) will be opaque but not solid. Chain fence is
 * solid, transparent, and stops almost nothing. Plywood is solid and opaque but a rifle
 * round goes straight through it, which is the whole reason ballistics is grid-based:
 * you can kill someone you cannot see.
 *
 * `stop` is in penetration points. A round's remaining penetration is reduced by it on
 * entry; a round that runs out inside a wall does not come out. Infinity means never.
 *
 * `dense` is the same for things whose real shape is known (shared/world/solids.js). A trunk is a third of a metre, not a
 * metre, and has to stop as much in that as the whole square used to.
 */

export const MAT = {
  OPEN:     0,
  CONCRETE: 1,
  BRICK:    2,
  ROCK:     3,
  SHEET:    4,
  PLYWOOD:  5,
  GLASS:    6,
  FENCE:    7,
  SNOWBANK: 8,
  /**
   * A hole in the floor, on an upper storey. Not authored directly - the map compiler
   * writes it wherever the deck is absent.
   *
   * It is a MATERIAL rather than a special case, and that is the whole trick: solid to
   * movement (you do not walk off a gallery; assume a railing), transparent to sight (you
   * can see across a stairwell, and down through it), and free to bullets (a round fired
   * horizontally passes over a hole rather than dropping into it). Expressed that way,
   * movement, vision and ballistics all handle upper floors with no changes at all.
   */
  VOID: 9,
  /** Waist-high: crates, cabinets, desks. Blocks you, slows a round, hides nothing. */
  LOW: 10,
  /** Head-high furniture: lockers and racking you cannot see over. */
  TALL: 11,
  /** A trunk. You can see past it, and it will stop most things. */
  TREE: 12,
};

/** Indexed by material id - a plain array so lookup is an array index, not a hash. */
export const MATERIALS = [
  { id: MAT.OPEN,     name: 'open',     solid: false, opaque: false, stop: 0,        colour: '#1b1f24' },
  { id: MAT.CONCRETE, name: 'concrete', solid: true,  opaque: true,  stop: Infinity, colour: '#6a6f77' },
  { id: MAT.BRICK,    name: 'brick',    solid: true,  opaque: true,  stop: 46,       colour: '#7a5148' },
  { id: MAT.ROCK,     name: 'rock',     solid: true,  opaque: true,  stop: Infinity, colour: '#4d5259' },
  { id: MAT.SHEET,    name: 'sheet',    solid: true,  opaque: true,  stop: 22,       colour: '#5b6672' },
  { id: MAT.PLYWOOD,  name: 'plywood',  solid: true,  opaque: true,  stop: 9,        colour: '#8a6b46' },
  { id: MAT.GLASS,    name: 'glass',    solid: true,  opaque: false, stop: 3,        colour: '#4e6f7a' },
  { id: MAT.FENCE,    name: 'fence',    solid: true,  opaque: false, stop: 2,        colour: '#59616b' },
  { id: MAT.SNOWBANK, name: 'snowbank', solid: true,  opaque: true,  stop: 6,        colour: '#9aa7b4' },
  { id: MAT.VOID,     name: 'void',     solid: true,  opaque: false, stop: 0,        colour: '#0a0d12' },
  { id: MAT.LOW,      name: 'crate',    solid: true,  opaque: false, stop: 13, dense: 19, colour: '#6b5636' },
  { id: MAT.TALL,     name: 'locker',   solid: true,  opaque: true,  stop: 17, dense: 25, colour: '#4a5a63' },
  { id: MAT.TREE,     name: 'tree',     solid: true,  opaque: false, stop: 30, dense: 100, colour: '#3a4a3c' },
];

export function material(id) { return MATERIALS[id] || MATERIALS[0]; }
export function isSolid(id) { return MATERIALS[id] ? MATERIALS[id].solid : true; }
export function isOpaque(id) { return MATERIALS[id] ? MATERIALS[id].opaque : true; }

/**
 * Legend for the ASCII map format. Maps are authored as arrays of strings in
 * shared/world/maps/ because a map you can read in a text editor is a map you can fix.
 */
export const LEGEND = {
  '.': MAT.OPEN,
  ' ': MAT.OPEN,
  '#': MAT.CONCRETE,
  'b': MAT.BRICK,
  'R': MAT.ROCK,
  's': MAT.SHEET,
  'w': MAT.PLYWOOD,
  'g': MAT.GLASS,
  'f': MAT.FENCE,
  'n': MAT.SNOWBANK,
  'o': MAT.LOW,
  'v': MAT.TALL, // railcar or tall scenery
  't': MAT.TREE,
};
