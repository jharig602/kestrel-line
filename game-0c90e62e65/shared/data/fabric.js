// Base dye colours in the look sent to clients. Local wear and stitching
// can vary, but the underlying cloth stays the same throughout a raid.
import { makeRng } from '../core/rng.js';
import { TEAM } from '../sim/actor.js';

export const COATS = ['#e0702a', '#cf3b33', '#e8b52c', '#2fa39a', '#bb4f92', '#7d55b8', '#e98a9a', '#9cc23a', '#d9552a', '#c7473f', '#f0cf6a', '#4fb6b0', '#b0398a', '#ef9a3d'];
export const TROUSERS = ['#3f4658', '#4a4238', '#54463a', '#3d3a40', '#5a4632', '#39506b', '#6a5a48', '#2f3138'];
const UNIFORM = [['#5f6b46', '#4c5639', '#3b4430', '#7a7d55'], ['#8a7d5c', '#6f6449', '#5b5038', '#a09570'], ['#a9b0ad', '#8b9391', '#6a7270', '#c6cccb'], ['#46543f', '#38442f', '#2a3326', '#66704e'], ['#6a6f70', '#4e5355', '#3a3f41', '#868c8c'], ['#74694c', '#514a36', '#3b3626', '#4f5a3a']];
const GUARD = ['#84292c', '#2a2022', '#541a1d', '#2a2022'];
const BOSS = {
  switcher:['#b75b27','#3c3525'], reed:['#32726d','#233247'], flint:['#9e3e2e','#233247'],
  forester:['#536837','#31251b'], assay:['#c38a32','#543226'], echo:['#476579','#1d2d34'], registrar: ['#2b2f45', '#1f2233'], concierge: ['#6d1f2b', '#22191c'], warden: ['#6a4a22', '#3a2c1c'], provost: ['#35465c', '#20293a'], floorwalker: ['#332031', '#22212a'], motorman: ['#7a2f26', '#26262b'] };

// Use the same initial rolls for a render and for a bot looking at the outfit.
// Scav coats retain the faded finish even on the local player. Work in
// linear colour for fading, then encode back to the dye catalogue's sRGB.
function faded(hex,rng){
  const strength=rng.range(.6,.82), dust=rng.range(.2,.38);
  const linear=x=>x<=10 ? x/3294.6 : ((x/255+.055)/1.055)**2.4;
  const channels=[95,90,85].map((soil,i)=>{
    const dye=parseInt(hex.slice(1+i*2,3+i*2),16);
    const c=linear(dye)*strength*(1-dust)+linear(soil)*dust;
    return Math.round(255*(c<.0031308 ? c*12.92 : 1.055*c**(1/2.4)-.055)).toString(16).padStart(2,'0');
  });
  return '#'+channels.join('');
}
export function baseCloth(kind,boss,rng){
  if (boss) { rng.next(); return BOSS[boss]; }
  if (kind==='guard') return GUARD;
  const base=rng.pick(UNIFORM);
  if(kind!=='scav') return base;
  const coat=faded(rng.pick(COATS),rng);
  return [coat,rng.pick(TROUSERS),base[2],base[3]];
}

const outfits=new WeakMap();
export function outfitOf(actor){
  if(actor.wear) return actor.wear;
  const kind=actor.kind==='player' ? (actor.team===TEAM.SCAVENGER?'scav':'contractor') : actor.kind;
  const old=outfits.get(actor);
  if(old && old.face===actor.face && old.kind===kind && old.boss===actor.bossId) return old.cloth;
  const cloth=baseCloth(kind,actor.bossId,makeRng(actor.face));
  outfits.set(actor,{kind,boss:actor.bossId,face:actor.face,cloth});
  return cloth;
}
