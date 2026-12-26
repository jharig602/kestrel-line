/** Wrong squad codes typed in here. Kept with the page, so that loading it again is no way round the wait. */
import { restLeft, wrongAgain } from '../shared/number.js';

const KEY = 'kestrel.wrong';
const was = () => { try { const w = JSON.parse(localStorage.getItem(KEY)); return Number.isFinite(w?.n) && Number.isFinite(w?.at) && w.n > 0 ? w : null; } catch { return null; } };
export const rest = () => restLeft(was(), Date.now());
export function wrong() { try { localStorage.setItem(KEY, JSON.stringify(wrongAgain(was(), Date.now()))); } catch { /* no room: no matter */ } }
export function right() { try { localStorage.removeItem(KEY); } catch { /* as above */ } }
