/**
 * Which button does what on a controller, and what that button is called on the thing in your hands.
 *
 * Every controller is turned into the same order first (`standard`), so a job is a list of numbers in that order: 0 to 3 the
 * four on the right (bottom, right, left, top), 4 and 5 the bumpers, 6 and 7 the triggers, 8 and 9 the small ones in the
 * middle, 10 and 11 the sticks pressed in, 12 to 15 the D-pad, 16 the logo, 17 the touch pad, 18 to 21 the four on the back.
 * Changes are kept for each model, so two different controllers can differ.
 */
import { onDeck } from './deck.js';
const KEY = 'kestrel.controller';

export const JOBS = [
  { id: 'fire', label: 'Fire', to: [7] },
  { id: 'focus', label: 'Steady aim', to: [6] },
  { id: 'use', label: 'Search, take, stairs', to: [0] },
  { id: 'crouch', label: 'Crouch', to: [1] },
  { id: 'reload', label: 'Reload', to: [2, 19] },
  { id: 'swap', label: 'Other weapon', to: [3] },
  { id: 'nade', label: 'Grenade. Hold, aim, let go', to: [5] },
  { id: 'nadeKind', label: 'Which grenade', to: [4] },
  { id: 'run', label: 'Run', to: [10, 18] },
  { id: 'heal', label: 'Treat wounds, eat, drink. Hold: painkillers', to: [12] },
  { id: 'prone', label: 'Lie down', to: [13] },
  { id: 'map', label: 'Map', to: [14] },
  { id: 'mark', label: 'Point something out to your squad. Hold: laser and lamp', to: [15] },
  { id: 'mode', label: 'Fire mode. Hold: night vision', to: [11] },
  { id: 'bag', label: 'Your bag', to: [8, 17] },
  { id: 'pause', label: 'Pause, or stop what you are doing', to: [9] },
];
/** On a menu. These stay where they are, or somebody could lock themselves out of the page that changes them. */
export const MENU = { press: [0], back: [1], quick: [2], turn: [3], prev: [4], next: [5], partPrev: [6], partNext: [7], close: [8, 9, 17], up: [12], down: [13], left: [14], right: [15] };

const XBOX = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'View', 'Menu', 'L3', 'R3', 'D-up', 'D-down', 'D-left', 'D-right', 'Guide'];
const SONY = ['✕', '○', '□', '△', 'L1', 'R1', 'L2', 'R2', 'Create', 'Options', 'L3', 'R3', 'D-up', 'D-down', 'D-left', 'D-right', 'PS', 'Touchpad'];
const STEAM = ['A', 'B', 'X', 'Y', 'L1', 'R1', 'L2', 'R2', 'View', 'Menu', 'L3', 'R3', 'D-up', 'D-down', 'D-left', 'D-right', 'Steam', '•••', 'L4', 'R4', 'L5', 'R5'];
/** The same places, not the same letters: here the one at the bottom is B. */
const NINTENDO = ['B', 'A', 'Y', 'X', 'L', 'R', 'ZL', 'ZR', '−', '+', 'L3', 'R3', 'D-up', 'D-down', 'D-left', 'D-right', 'Home', 'Capture'];
const BY = { xbox: XBOX, playstation: SONY, steam: STEAM, nintendo: NINTENDO };
export const NAMES = ['auto', ...Object.keys(BY)];

/** Read directly, and so with everything it has. What Steam makes up for a browser it started has the same maker's number and only the usual buttons. */
export const isSteamPad = (gp) => /28de/i.test(gp?.id || '') && /130[2-5]/.test(gp.id);
const viaSteam = (gp) => /28de/i.test(gp?.id || '') && !isSteamPad(gp);
const isSony = (gp) => /054c|dualsense|dualshock|playstation|sony/i.test(gp?.id || '');
const isNintendo = (gp) => /057e|nintendo|switch pro|joy-?con/i.test(gp?.id || '');
const fresh = () => ({ pads: {}, names: 'auto', face: true, rumble: true });
let store = fresh();
export function loadPads(from = globalThis.localStorage) {
  store = fresh();
  try {
    const s = JSON.parse(from?.getItem(KEY) || '{}') || {}, known = new Set(JOBS.map((j) => j.id));
    for (const [id, m] of Object.entries(s.pads || {})) store.pads[id] = Object.fromEntries(Object.entries(m || {}).filter(([k, v]) => known.has(k) && Array.isArray(v) && v.length && v.every(Number.isInteger)));
    if (NAMES.includes(s.names)) store.names = s.names;
    for (const k of ['face', 'rumble']) if (typeof s[k] === 'boolean') store[k] = s[k];
  } catch { /* as it comes */ }
}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch { /* this time only */ } };
export const setting = (k) => store[k];
export function setSetting(k, v) { store[k] = v; save(); }

export function jobsOf(gp) {
  const mine = store.pads[gp?.id], all = { ...Object.fromEntries(JOBS.map((j) => [j.id, j.to])), ...mine };
  // Marking came later. Where somebody had already given its button away, theirs stands.
  if (mine && !mine.mark) all.mark = all.mark.filter((b) => !JOBS.some(({ id }) => id !== 'mark' && all[id].includes(b)));
  return all;
}
/** Give a button a job. Whatever had it before takes the button this one gives up, so that nothing is left without one. */
export function bind(gp, job, button) {
  const now = jobsOf(gp), mine = store.pads[gp.id] = { ...store.pads[gp.id] };
  for (const { id } of JOBS) {
    if (id === job || !now[id].includes(button)) continue;
    const left = now[id].filter((b) => b !== button);
    mine[id] = left.length ? left : now[job].filter((b) => b !== button);
  }
  mine[job] = [button]; save();
}
export function resetPad(gp) { delete store.pads[gp?.id]; save(); }

/**
 * Whose buttons to show: theirs to choose, or the maker's of what is plugged in. Steam hands every controller over as an
 * Xbox one, so with a PlayStation controller through Steam there is no telling, and choosing is the only way.
 */
export const styleOf = (gp) => (store.names !== 'auto' ? store.names
  : isSteamPad(gp) || onDeck && viaSteam(gp) ? 'steam' : isSony(gp) ? 'playstation' : isNintendo(gp) ? 'nintendo' : 'xbox');
export const buttonName = (gp, i) => (isSteamPad(gp) && i > 17 ? STEAM : BY[styleOf(gp)])[i] || (isSteamPad(gp) && STEAM[i]) || `Button ${i + 1}`;
export function padName(gp) {
  const id = gp?.id || '';
  if (/dualsense|0ce6|0df2/i.test(id)) return 'PS5 controller';
  if (/dualshock|05c4|09cc/i.test(id)) return 'PS4 controller';
  if (isNintendo(gp)) return 'Switch controller';
  if (viaSteam(gp)) return onDeck ? 'Steam Deck' : 'Controller, through Steam';
  if (isSteamPad(gp)) return 'Steam Controller';
  if (/xinput|xbox/i.test(id)) return 'Xbox-style controller';
  return id.replace(/\(.*$/, '').trim().slice(0, 28) || 'Controller';
}

const isDown = (b) => !!b && (b.pressed || b.value > 0.35);
/** Some browsers hand a PlayStation pad over as it comes: square first, the triggers and the D-pad as sticks. */
const RAW = [1, 2, 0, 3, 4, 5, 6, 7, 8, 9, 10, 11, null, null, null, null, 12, 13];
/** And on Linux an Xbox pad, or the one Steam makes up, can come as the system lists it: triggers among the sticks, and the D-pad as two more. */
const PLAIN = [0, 1, 2, 3, 4, 5, null, null, 6, 7, 9, 10, null, null, null, null, 8];
const isPlain = (gp) => gp.mapping !== 'standard' && gp.axes.length >= 8 && gp.buttons.length >= 11 && /28de|045e|x-?box|xinput/i.test(gp.id);
/** Any controller as { gp, down: which buttons, l: [x, y], r: [x, y] }, down and right being positive. */
export function standard(gp) {
  const raw = gp.mapping !== 'standard' && isSony(gp), a = gp.axes, at = (i) => a[i] || 0, down = new Set();
  const plain = isPlain(gp);
  (raw ? RAW : plain ? PLAIN : gp.buttons.map((_, i) => i)).forEach((from, i) => { if (from !== null && isDown(gp.buttons[from])) down.add(i); });
  // Without the usual layout the D-pad is one number: eight directions from -1, past 1 at rest, and exactly 0 before it is touched.
  if (plain) {
    // A trigger rests at -1, and says 0 until it is first touched.
    for (const [i, at2] of [[6, 2], [7, 5]]) if (a[at2] && a[at2] > -0.3) down.add(i);
    for (const [i, on] of [[14, a[6] < -0.5], [15, a[6] > 0.5], [12, a[7] < -0.5], [13, a[7] > 0.5]]) if (on) down.add(i);
  }
  const hat = plain ? 0 : a[9];
  if (gp.mapping !== 'standard' && hat && Math.abs(hat) <= 1.01) { const t = Math.round((hat + 1) * 3.5) * Math.PI / 4, x = Math.round(Math.sin(t)), y = Math.round(Math.cos(t)); if (x) down.add(x > 0 ? 15 : 14); if (y) down.add(y > 0 ? 12 : 13); }
  return { gp, down, l: [at(0), at(1)], r: raw ? [at(2), at(5)] : plain ? [at(3), at(4)] : [at(2), at(3)] };
}

/** What the last controller touched calls the button for this, or null while they are on something else. */
let holding = null;
export function hold(gp) { holding = gp; }
export const style = () => styleOf(holding);
export const label = (job) => (holding ? buttonName(holding, (jobsOf(holding)[job] || MENU[job] || [0])[0]) : null);
loadPads();
