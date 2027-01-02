/** What the person playing is called: Viper or Hawk. One word, set whenever their profile comes in, for every page to use. */
import { isHawk } from '../../shared/data/clothing.js';
let hawk = false;
export const setSide = (p) => { hawk = isHawk(p); };
export const ownSide = () => (hawk ? 'Hawk' : 'Viper');
export const ownSides = () => ownSide() + 's';
