/** The numbers people read out to each other. Long enough that nobody finds one by trying, and figures only, for a controller. */
export const LONG = 8;
export function newNumber() { const [n] = crypto.getRandomValues(new Uint32Array(1)); return String(10 ** (LONG - 1) + Math.floor(n / 2 ** 32 * 9 * 10 ** (LONG - 1))); }
/** In two halves, with dots for what is still to come. */
export const spaced = (n = '') => { const t = n.padEnd(LONG, '·'); return `${t.slice(0, LONG / 2)} ${t.slice(LONG / 2)}`; };
