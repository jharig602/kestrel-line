// The main cloth follows the player's dye. Handles, shearling, webbing and soles keep their colour.
const details = {
  'coat-ferry':['#293e47','#cbad68'],'legs-ferry':['#2b393c','#8ea799'],'feet-ferry':['#414e51','#d2c39d'],
  'coat-mill':['#503932','#c58455'],'legs-mill':['#48392e','#be8051'],'feet-mill':['#46342f','#989e9a'],
  'legs-logger':['#655243','#bc863a'],'coat-ranger':['#2b493b','#ca964e'],'feet-marsh':['#344135','#9ca978'],
  'coat-issue': ['#303d39', '#a59770'], 'coat-parka': ['#435260', '#c6b291'],
  'coat-smock': ['#364846', '#ddd9c4'], 'coat-rigger': ['#393536', '#b59460'],
  'legs-issue': ['#303d39', '#95957f'], 'legs-carpenter': ['#59493a', '#c1a069'],
  'legs-cargo': ['#394139', '#a59f83'], 'legs-freight': ['#303842', '#b49a6a'],
  'feet-issue': ['#36302c', '#978d7c'], 'feet-felt': ['#726b5e', '#afa38c'],
  'feet-mountain': ['#714b33', '#bc965c'],
};
import { specialById } from '../../shared/data/honors.js';
export function materials(id) {
  const special = specialById.get(id);
  if (special) return special;
  const [panel,tab] = details[id] || ['#323a3d','#ada88d'];
  return {panel,tab};
}
