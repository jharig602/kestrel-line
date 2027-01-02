import {reactToHit} from './hitResponse.js';
import {poseFall} from './fallPose.js';
import {carryMotion} from './carryMotion.js';
import {commandDress,commandCoat,commandHead} from './fieldCommand.js';
import {fieldCoat,fieldSleeve,fieldLeg} from './fieldClothing.js';
import {fieldHead} from './fieldFaces.js';
import { wearPatrol, fieldEquipment, wearParcelGlove } from './patrolKit.js';
import {parkaSkirt, issueJacket, issueSleeve, issueTrousers, issueBoot} from './operatorClothing.js';
import {opticPivot} from './bastionOptics.js';
import {operatorHead} from './operatorHead.js';
import {wearFinish,headwear} from './wearFinish.js';
import { COATS, TROUSERS, baseCloth } from '../../shared/data/fabric.js';
import { hasEquipment, wornEquipment } from './equipment.js';
import { heldWeapon, meshFaces } from './weaponMesh.js';
import { finishes } from '../ui/fieldModels.js';
/**
 * Bodies.
 *
 * What somebody looks like is what they are wearing: the rig, helmet, bag and gun drawn here
 * are the ones in their inventory, so a glance tells you what a fight will cost and what it
 * might pay. Bodies and cloth are clay (sculpt.js), guns use the armory mesh, and the lot is one
 * skin with independent arms, legs, weapon and magazine.
 *
 * Only the local operator gets a fallback silhouette behind scenery. Depth testing
 * keeps the covered part of another person hidden, even during a lean.
 */

import { STEP, GOING, COUNT } from '../../shared/world/flights.js';
import { THREE, FLOOR_H, Builder, surface, matte, matrixAt } from './surface.js';
import { materials } from './cloth.js';
import { armLayout, makeHands, bend } from './hands.js';
import { Clay } from './sculpt.js';
import { STANCE } from '../../shared/sim/actor.js';
import { shownKind } from '../kinds.js';
import { makeRng } from '../../shared/core/rng.js';
import { angleDelta, damp } from '../../shared/core/mathx.js';

const SCALE = 1.12;

const ME = ['#3e5a52', '#33463f'];
/**
 * Locals wear whatever was on the hook: loud civilian coats, no two alike. Contractors are in
 * uniform, and vary the way soldiers do. Which it is has to read from above, at night, at a
 * glance, so the two lists share no colours: no drab on a local, nothing bright on a soldier.
 */
const TRIM = ['#f2ead6', '#2b2f3a', '#e8b52c', '#cf3b33', '#4fb6b0', '#f0a7b2'];
const HATS = ['#d9482f', '#f0c33c', '#e8e4da', '#e07a2c', '#3aa39b', '#a63c8c', '#7a3b2c', '#efb0ba'];
const SKIN = ['#e3b594', '#c79a7a', '#a87552', '#8a5a3c', '#6b4530', '#d8a57e'];
const HAIR = ['#2a211c', '#4b3528', '#7a5530', '#b98a4a', '#8d8a86', '#5b2f22'];
/** coat, legs, two blotches */
const RIG = { 'rig-quay':'#587370', 'rig-canvas': '#8a7750', 'rig-scout': '#5c6a4a', 'rig-linesman': '#3c4a55', 'rig-quartermaster': '#2e343b', 'rig-revetment': '#22272d' };
// Full visors supply their own cover. Open patrol shells retain the
// operator optics and ear gear, unless the loadout overrides them.
const sealedHelmet=helm=>helm==='helm-lock'||helm==='helm-switchyard'||helm==='helm-bastion'||helm==='helm-warden';
const ownsFaceKit=helm=>sealedHelmet(helm)||(hasEquipment(helm)&&!fieldEquipment(helm));
const HELM = { 'helm-patrol':'#846449', 'helm-liner': '#6e6655', 'helm-signals': '#56624a', 'helm-breaker': '#2f353c' };
const BAG = { 'bag-courier':[.2,.49,.31,'#76504a'], 'bag-sling': [0.14, 0.26, 0.28, '#75654a'], 'bag-day': [0.18, 0.38, 0.31, '#4d5a49'], 'bag-line': [0.23, 0.48, 0.35, '#44505c'] };
/** Hips, chest, head, gun, both legs, both arms, magazine, firing mechanism, palms and trigger finger. */
const HIPS = 0, CHEST = 1, HEAD = 2, GUNS = 3, LEG = [4, 7];
const HIP_Y = 0.865, THIGH = 0.41, SHIN = 0.4, HIP_Z = 0.095;
const BIND = [[0, HIP_Y, 0], [0, 1, 0], [0.01, 1.45, 0], [0, 1.2, 0], ...[HIP_Z, -HIP_Z].flatMap((z) => [[0, HIP_Y, z], [0.012, HIP_Y - THIGH, z], [0, HIP_Y - THIGH - SHIN, z]]),
  ...Array(4).fill([0,1,0]), [0,1.2,0], [0,1.2,0], [0,1,0], [0,1,0], [.368,1.174,.083]];
export const BONE_COUNT = BIND.length;

/** Hard parts, and what every point of the body hangs from. */
class Body extends Builder {
  constructor() { super(); this.si = []; this.sw = []; this.bone = GUNS; this.kind = 1; }
  hang([a, b = a, k = 0]) { this.si.push(a, b, 0, 0); this.sw.push(1 - k, k, 0, 0); }
  add(...a) {
    const from = this.p.length / 3, u = this.uv.length; super.add(...a);
    for (let k = from; k < this.p.length / 3; k++) this.hang([this.bone]);
    for (let k = u; k < this.uv.length; k += 2) { this.uv[k] = this.kind; this.uv[k + 1] = 0; }
    return this;
  }
  /** A round bar between two points, for barrels, tubes and aerials. */
  bar(a, b, t, colour) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), len = d.length(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    return this.add(ROUND, new THREE.Matrix4().compose(A.add(B).multiplyScalar(0.5), q, new THREE.Vector3(t, len, t)), colour);
  }
  /** As plain numbers, which is all that can cross from one thread to another. */
  arrays() { return { position: new Float32Array(this.p), normal: new Float32Array(this.n), color: new Float32Array(this.c), uv: new Float32Array(this.uv), skinWeight: new Float32Array(this.sw), skinIndex: new Uint16Array(this.si), index: this.p.length / 3 < 65535 ? new Uint16Array(this.i) : new Uint32Array(this.i) }; }
}
const WIDTH = { position: 3, normal: 3, color: 3, uv: 2, skinWeight: 4, skinIndex: 4 };
function solid(arrays) {
  const g = new THREE.BufferGeometry();
  for (const [k, n] of Object.entries(WIDTH)) g.setAttribute(k, new THREE.BufferAttribute(arrays[k], n));
  return g.setIndex(new THREE.BufferAttribute(arrays.index, 1));
}
const ROUND = new THREE.CylinderGeometry(0.5, 0.5, 1, 10);
const ease = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// Bind-pose lengths in metres, shared by the arms and the held model.
export { lengths as weaponLengths };
const lengths = {
  'carbine-rook':0.711, 'carbine-basin':0.943, 'smg-spur':0.641,
  'smg-kite':0.590, 'shotgun-boar':1.049, 'rifle-rampart':0.970,
  'rifle-ash':1.147, 'rifle-hail':0.906, 'revolver-torch':0.233,
  'revolver-bison':0.355, 'rifle-sleet':0.929, 'rifle-anvil':1.051,
  'rifle-spire':1.020, 'rifle-cirque':1.112, 'shotgun-weir':1.012,
  'shotgun-alder':0.922, 'smg-swift':0.684, 'smg-shrew':0.565,
  'carbine-summit':0.959, 'carbine-talus':0.769, 'smg-dart':0.51,
  'smg-tug':0.59, 'carbine-slate':0.77, 'carbine-larch':0.93,
  'rifle-pike':1.09, 'rifle-breakwater':0.96, 'shotgun-heath':0.79,
  'shotgun-patrol':0.98, 'smg-wasp':.48, 'shotgun-cairn':.81,
  'carbine-spruce':.84, 'rifle-heron':.9, 'smg-pipit':.45,
  'carbine-rime':.86, 'shotgun-bell':1.01, 'rifle-signal':1.09,
  'carbine-switch':.82, 'revolver-wren':0.206, 'revolver-marshal':0.315,
  'pistol-union':0.264, 'pistol-fjord':0.284, 'pistol-gilt':0.342,
  'shotgun-stub':0.339, 'shotgun-twin':0.39, 'pistol-zarya':0.241,
  'pistol-volna':0.213, 'pistol-jade':0.267, 'pistol-crane':0.258,
  'pistol-brno':0.278, 'pistol-adler':0.272, 'pistol-mk3':0.24,
  'smg-rattle':0.52, 'smg-cutter':0.5, 'carbine-line':0.8,
  'carbine-marker':0.82, 'rifle-kestrel':1.0, 'rifle-drift':0.88,
  'shotgun-sluice':0.93, 'shotgun-thresher':0.98, 'shotgun-plover':0.86, 'pistol-needle':0.27, 'smg-stoker':0.54, 'carbine-bearing':0.86, 'rifle-lantern':0.98,
  'rifle-curlew':1.01, 'rifle-thistle':1.10, 'rifle-skua':1.06, 'rifle-gannet':1.22,
  'carbine-nightmail':0.74, 'smg-lowtide':0.69, 'shotgun-highwater':1.05, 'rifle-oldgrowth':0.98, 'rifle-foolsgold':0.84, 'carbine-callsign':0.84, 'smg-roomservice':0.54, 'rifle-lockdown':0.95, 'carbine-tern':0.86, 'pistol-hornet':0.28, 'carbine-moth':0.86, 'rifle-saddler':0.95, 'rifle-boulder':1.08,
  'rifle-registrar':1.06, 'shotgun-farm':0.86, 'shotgun-drover':0.92,
};

// Use the same bind targets for the worker-built sleeves and animated wrists.
// These short fore-ends end well behind the usual long-gun support position.
// Entries give the local handguard centre, trigger wrist and support height.
// Each height meets the lower face of the corresponding fitted fore-end.
const foreEndCenters={
  'smg-stoker':[228,98,1.142], 'smg-wasp':[218,98,1.136],
  'smg-tug':[224,98,1.133], 'smg-shrew':[210,98,1.136],
  'smg-cutter':[223,98,1.137], 'smg-rattle':[221,98,1.137], 'smg-pipit':[213,98,1.137],
  'smg-kite':[220,98,1.133], 'smg-dart':[206,98,1.136], 'carbine-rook':[282,152,1.140]
};
export function fittedArmLayout(id,len=lengths[id],hold){
  const layout=armLayout(id,len);
  if(hold?.style==='cup'){
    layout[1][2]=[.344,1.131,.009];
  }else if(hold && (hold.style!=='rail'||!foreEndCenters[id])){
    layout[1][2]=[hold.x,1.2+hold.y,hold.style==='post'?.026:.038];
  }else if(foreEndCenters[id]){
    const hand=layout[1][2];
    // Match heldWeapon's local grip and the palm's 20 mm wrist offset.
    const [center,trigger,height]=foreEndCenters[id];
    hand[0]=.33+(center-trigger)*len/finishes[id][0]-.02;
    hand[1]=height;
  }
  return layout;
}

// Curl the support fingers under the short handguard. Sculpt just this
// patch at a finer spacing than the sleeve so the fingertips stay distinct.
// The cuff stays on the forearm while the palm turns at the wrist.
function shortGrip(b,H,glove,held,portrait){
  const palm=new Clay(portrait ? .0045 : .008);
  const at=(x,y,z)=>[H[0]+x,H[1]+y,H[2]+z];
  const seam={...held,k:.0025};
  palm.slab(...at(.019,-.003,.001),.086,.049,.061,.021,glove,held);
  palm.tube(at(-.009,0,-.012),at(.012,.038,-.025),.019,.014,glove,seam);
  palm.tube(at(.012,.038,-.025),at(.048,.05,-.023),.014,.011,glove,seam);
  for(let j=0;j<4;j++){
    const x=-.008+j*.02,h=[.035,.044,.048,.043][j];
    const root=at(x,-.009,.015),knuckle=at(x+.002,.012,.041),tip=at(x+.005,h,.041);
    palm.tube(root,knuckle,.012,.0107,glove,seam);
    palm.tube(knuckle,tip,.0107,.009,shade(glove,1.17),seam);
  }
  palm.into(b,()=>[17]);
}

// On a sidearm the support hand cups the shooting hand, below the
// slide. On a front post the same fingers curl around a narrower stem.
function wrapGrip(b,H,glove,held,portrait,cup){
  const palm=new Clay(portrait ? .004 : .008);
  const at=(x,y,z)=>[H[0]+x,H[1]+y,H[2]+z];
  const seam={...held,k:.002},pad=shade(glove,.74);
  palm.slab(...at(.013,0,-.005),.061,.077,.046,.02,glove,seam);
  palm.tube(at(-.01,.005,-.004),at(.019,.035,-.004),.018,.015,glove,seam);
  palm.tube(at(.019,.035,-.004),at(.066,.04,.005),.015,.01,glove,seam);
  for(let j=0;j<4;j++){
    const y=.026-.018*j,x=(cup?.064:.059)-[.003,0,.003,.011][j];
    const knuckle=at(x,y-.003,.005);
    const curl=at(x+.004,y-.005,cup?.039:.028);
    palm.tube(at(.012,y,-.016),knuckle,.011,.0105,glove,seam);
    palm.tube(knuckle,curl,.0105,.0095,shade(glove,1.17),seam);
    palm.tube(curl,at(x-.016,y-.006,cup?.065:.052),.0095,.008,pad,seam);
  }
  palm.into(b,()=>[17]);
}

// Index the trigger finger at low ready. Wrap the lower fingers
// around the grip and lay the index finger along the frame.
function triggerGrip(b,H,colour,held,portrait){
  const hand=new Clay(portrait ? .004 : .008);
  const at=(x,y,z)=>[H[0]+x,H[1]+y,H[2]+z];
  const patch={...held,k:.002},cuff=shade(colour,.73);
  hand.slab(...at(.011,.003,.005),.065,.074,.058,.024,colour,patch);
  hand.tube(at(.001,.008,-.01),at(.022,.036,-.023),.018,.014,colour,patch);
  hand.tube(at(.022,.036,-.023),at(.051,.041,-.018),.014,.009,colour,patch);
  for(let j=0;j<4;j++){
    const y=.029-.019*j,x=[.057,.057,.053,.046][j];
    const start=at(.015,y,.021),knuckle=at(x-.016,y,.028);
    hand.tube(start,knuckle,.011,.0102,colour,patch);
    hand.tube(knuckle,at(x,y-.002,.019),.0102,.009,shade(colour,1.21),patch);
    if(!j)hand.tube(at(x,y,.019),at(x+.035,y+.008,.015),.009,.0075,colour,patch);
    else hand.tube(at(x,y-.002,.019),at(x+.001,y,-.013),.009,.008,cuff,patch);
    if(held!==SKINNED)hand.slab(...at(.022,y,.032),.02,.012,.006,.003,cuff,patch);
  }
  // Skin the index separately past its first joint. Keep the palm
  // and the three fingers below it seated while the index curls.
  hand.into(b,(x,y,z)=>[16,18,ease(.359,.38,x)*ease(1.161,1.171,y)*ease(.052,.067,z)]);
}

const tone = new THREE.Color();
const shade = (hex, k) => `#${tone.set(hex).multiplyScalar(k).getHexString()}`;
const mix = (a, b, k) => `#${tone.set(a).lerp(new THREE.Color(b), k).getHexString()}`;
/** Bright when it was bought. Two winters ago. */
const worn = (hex, r) => mix(shade(hex, r.range(0.6, 0.82)), '#5f5a55', r.range(0.2, 0.38));
/** What webbing comes in. */
const WEBBING = ['#5a6038', '#8a7650', '#3c4042', '#6b5a3c', '#77807e', '#2f3a2c'];

const SOFT = { k: 0.07 }, SEWN = { k: 0.012 }, SKINNED = { k: 0.02, kind: 2 }, STUFF = { k: 0.02 }, HARD = { k: 0.01, kind: 1 };

/**
 * look = [id, kind, weapon, helmet, body, bag, bossId, team, mods, face, wear] as sent by the server.
 * Everything that is not gear is rolled from `face`, so everybody sees the same stranger.
 */
export function shape(look, me, portrait=false) {
  const [ear,mask,eye,hand,foot]=(look[12]||[]).map(wearFinish);
  const kind = shownKind(look);
  const [, , gun, helm, rig, bag, boss, , mods = [], face = 0, wear = null] = look;
  const r = makeRng(face), local = kind === 'scav', soldier = kind === 'contractor' || kind === 'guard' || me;
  const [dyed, dyedLegs, coatId, legId, selectedBoot] = wear || [];
  const bootId=selectedBoot || ((wear || me) ? 'feet-issue' : null);
  const hawk=wear?.[5]==='hawk';
  const fabricTrim=id=>hawk?{...materials(id),hawk,panel:'#2c3949',tab:'#c6b998'}:materials(id);
  const shell = wear && fabricTrim(coatId), pockets = wear && fabricTrim(legId), sole = bootId && materials(bootId);
  const jacket = shell?.cut ? 'coat-'+shell.cut : coatId;
  const trousers = pockets?.cut ? 'legs-'+pockets.cut : legId;
  const fittedFoot=foot?.recovered||fieldEquipment(foot?.id);
  const boots = fittedFoot ? null : sole?.cut ? 'feet-'+sole.cut : bootId;
  const uniform = wear ? [dyed, dyedLegs, shade(dyed, 0.68), shade(dyed, 1.24)] : baseCloth(kind,boss,r);
  const coat = uniform[0], legs = uniform[1];
  // Preserve the rolls formerly spent fading the uniform jacket.
  if (!wear && !boss && !local) { r.next(); r.next(); }
  const trim = wear ? shell.tab : r.pick(TRIM.filter((c) => c !== coat)), hat = worn(r.pick(HATS), r), skin = me ? SKIN[1] : r.pick(SKIN), hair = r.pick(HAIR);
  const cut = boss ? 'long' : local ? r.pick(['parka', 'puffer', 'anorak', 'jumper', 'overalls', 'long']) : jacket === 'coat-parka' ? 'parka' : 'plain';
  const tall = me || boss ? 1 : r.range(0.94, 1.06), wide = me || boss ? 1.02 : r.range(0.95, 1.1) + (cut === 'puffer' ? 0.03 : 0);
  const b = new Body(), t = new Clay();

  // Command profiles only affect the named NPC. A playable Viper
  // with recovered equipment keeps their own face and uniform.
  const leader=!me&&!wear&&look[1]==='boss'&&commandDress(boss);
  const cast=leader||(local&&!wear)||(!me&&!boss&&!wear&&['scav','guard','contractor'].includes(look[1]))
    ? {kind,cut,coat,legs,trim,hat,hair,skin,face,uniform,rig,bag,helm,eye,mask,ear,custom:ownsFaceKit(helm),
       ...(leader&&{leader:boss,uniform:[coat,legs,...leader.trim],cut:leader.cut})} : null;
  const fittedCoat = me && coatId === 'coat-issue';
  const fittedLegs = me && legId === 'legs-issue';
  const fittedBoots = !foot && bootId === 'feet-issue';
  // Keep the named panels, cuts and pockets. Fit the underlying sleeves,
  // trouser knees and leather uppers to the portrait skeleton.
  const tailored=portrait && me && !!wear;
  const bootUpper=fittedBoots || (portrait && wear && !foot && boots!=='feet-felt' && boots!=='feet-marsh');

  // --- the trunk, and what is worn on it ---
  const deep = shade(coat, 0.72);
  if (cast) {
    fieldCoat(b,cast);
    if(leader)commandCoat(b,cast);
  }
  else if (fittedCoat || (tailored && jacket==='coat-parka')) {
    issueJacket(b, coat, shell, legs, !!rig,portrait);
    if(jacket==='coat-parka'){
      parkaSkirt(b,coat,shell);
      t.ball(-.105,1.36,0,.092,.088,.165,coat,STUFF);
      t.ring(-.056,1.426,0,.116,.156,.039,shell.tab,SEWN);
    }
  } else {
  t.ball(0, 0.9, 0, 0.13, 0.14, 0.172, legs, SOFT); t.ball(0, 1.04, 0, 0.122, 0.17, 0.158, coat, SOFT);
  t.ball(0.005, 1.2, 0, 0.138, 0.19, 0.192, coat, SOFT); t.tube([-0.01, 1.335, -0.135], [-0.01, 1.335, 0.135], 0.076, 0.076, coat, { k: 0.09 });
  if (cut === 'parka') { t.slab(0, 0.86, 0, 0.3, 0.34, 0.41, 0.11, coat, { k: 0.05 }); t.ring(-0.03, 1.41, 0, 0.095, 0.105, 0.045, trim, STUFF); t.ring(0, 0.71, 0, 0.115, 0.17, 0.028, deep, SEWN); }
  if (cut === 'long') { t.slab(0, 0.78, 0, 0.29, 0.56, 0.39, 0.1, coat, { k: 0.05 }); t.slab(0.142, 0.95, 0, 0.02, 0.74, 0.025, 0.008, deep, SEWN); b.bone = CHEST; if (!rig) for (const z of [-0.055, 0.055]) for (const y of [0.96, 1.08, 1.2]) b.bar([0.13, y, z], [0.16, y, z], 0.03, trim); t.ring(0, 1.4, 0, 0.082, 0.09, 0.03, boss ? '#1b1a1e' : deep, STUFF); }
  if (cut === 'puffer') { for (const y of (hasEquipment(rig) ? [0.87, 0.965] : [0.87, 0.965, 1.06, 1.155, 1.25])) t.ring(0, y, 0, 0.1, 0.152, 0.062, y === 1.155 ? trim : coat, { k: 0.012, tall: 0.86 }); t.ring(0, 1.4, 0, 0.07, 0.08, 0.042, coat, SEWN); }
  if (cut === 'anorak') { t.slab(0.002, 1.24, 0, 0.29, 0.17, 0.405, 0.07, trim, SEWN); t.slab(0.13, 1.02, 0, 0.06, 0.13, 0.24, 0.025, deep, SEWN); t.ring(-0.03, 1.4, 0, 0.09, 0.1, 0.035, coat, STUFF); t.ring(0, 0.85, 0, 0.122, 0.165, 0.02, deep, SEWN); }
  if (cut === 'jumper') { for (const y of [1.0, 1.1, 1.2]) t.ring(0, y, 0, 0.128 + (y - 1) * 0.1, 0.168 + (y - 1) * 0.16, 0.024, trim, SEWN); t.ring(0, 1.4, 0, 0.062, 0.068, 0.03, coat, STUFF); t.ring(0, 0.88, 0, 0.12, 0.163, 0.024, deep, SEWN); }
  if (cut === 'overalls') { t.slab(0.02, 1.02, 0, 0.27, 0.36, 0.33, 0.08, legs, SEWN); for (const z of [-0.09, 0.09]) t.tube([0.125, 1.18, z], [-0.02, 1.415, z * 1.1], 0.019, 0.019, legs, SEWN); t.slab(0.155, 1.09, 0, 0.03, 0.11, 0.15, 0.012, shade(legs, 0.8), SEWN); }
  if (cut === 'plain') { t.slab(0, 0.91, 0, 0.268, 0.16, 0.355, 0.07, coat, STUFF); t.ring(0, 1.4, 0, 0.065, 0.075, 0.028, deep, STUFF); if (!wear) for (let k = 0; k < 11; k++) { const a = r.range(0, 6.28); t.ball(Math.cos(a) * 0.12, r.range(0.9, 1.33), Math.sin(a) * 0.165, r.range(0.03, 0.06), r.range(0.025, 0.05), r.range(0.035, 0.07), uniform[2 + (k & 1)], { k: 0.004 }); } }
  // Raised seams and a rolled collar stay visible behind the weapon.

  if (wear && !rig) {
    t.slab(.137,1.158,0,.022,.35,.025,.008,shell.panel,SEWN);
    for (const z of [-.088,.088]) t.slab(.118,1.21,z,.042,.103,.115,.016,coat,SEWN);
  }
  if (jacket === 'coat-parka') {
    t.ball(-.105,1.36,0,.092,.088,.165,coat,STUFF);
    t.ring(-.056,1.426,0,.116,.156,.039,shell.tab,SEWN);
  }
  // The tailor's own. A pale panel with a cross on a medic, shoulder yokes and a tool belt on a rigger.
  if (jacket === 'coat-smock') { t.slab(0, 0.83, 0, 0.29, 0.26, 0.385, 0.09, coat, { k: 0.04 }); if (!rig) { t.slab(0.15, 1.2, -0.08, 0.02, 0.09, 0.03, 0.006, '#e6e0d0', SEWN); t.slab(0.15, 1.2, -0.08, 0.02, 0.03, 0.09, 0.006, '#e6e0d0', SEWN); } }
  if (jacket==='coat-ranger') {
    t.ring(0,1.405,0,.156,.184,.042,'#2b493b',SEWN);
    t.slab(-.125,1.31,0,.112,.18,.327,.046,deep,SEWN);
    t.slab(.14,1.24,0,.035,.045,.33,.011,'#ca964e',SEWN);
  }
  if (jacket === 'coat-rigger') { t.slab(0, 1.31, 0, 0.25, 0.09, 0.4, 0.04, deep, SEWN); for (const z of [-0.15, 0.15]) t.slab(0.05, 0.9, z, 0.13, 0.11, 0.06, 0.018, '#6b5a3c', SEWN); }
  if (cut !== 'parka' && cut !== 'long' && cut !== 'puffer') { t.ring(0, 0.945, 0, 0.124, 0.165, 0.02, '#2a2521', SEWN); t.slab(0.143, 0.945, 0, 0.02, 0.04, 0.05, 0.006, '#8d8a7c', HARD); }

  }

  const fieldVest=fieldEquipment(rig), fieldPack=fieldEquipment(bag);
  const customRig=hasEquipment(rig)||fieldVest;
  if(fieldVest)wearPatrol(b,rig,CHEST,false,0,hawk);
  else if(customRig)fitEquipment(b,rig,CHEST);
  else if (rig) {
    const c = me ? RIG[rig] : mix(shade(RIG[rig], r.range(0.85, 1.25)), r.pick(WEBBING), soldier ? 0.6 : 0.35), pouch = shade(c, 1.18), heavy = rig !== 'rig-canvas', thick = rig === 'rig-revetment' ? 0.085 : heavy ? 0.065 : 0.045;
    for (const s of [1, -1]) { t.slab(s * 0.135, 1.2, 0, thick, 0.3, 0.27, 0.025, c, SEWN); for (const z of [-0.095, 0.095]) t.tube([s * 0.12, 1.33, z], [0, 1.42, z * 0.95], 0.024, 0.024, c, SEWN); }
    t.slab(0, 1.09, 0, 0.3, 0.13, 0.37, 0.05, shade(c, 0.88), SEWN);
    const n = me ? 3 : r.int(2, 4); for (let k = 0; k < n; k++) { const z = (k - (n - 1) / 2) * 0.29 / n, h = me ? 0.14 : r.range(0.11, 0.17), x = 0.15 + thick / 2; t.slab(x, 1.05 + h / 2 - 0.05, z, 0.055, h, 0.24 / n, 0.014, pouch, { k: 0.004 }); t.slab(x + 0.004, 1.03 + h - 0.03, z, 0.06, 0.03, 0.245 / n, 0.008, shade(c, 0.7), { k: 0.004 }); }
    for (const z of [-0.185, 0.185]) if (me || r.chance(0.7)) t.slab(0.03, 1.02, z, 0.13, 0.13, 0.055, 0.018, pouch, { k: 0.005 });
    if (heavy) { t.slab(0.14 + thick / 2, 1.26, 0.03, 0.02, 0.07, 0.13, 0.008, shade(c, 0.7), { k: 0.004 }); t.slab(0.145 + thick / 2, 1.24, -0.095, 0.04, 0.1, 0.045, 0.01, '#1f2327', { k: 0.004, kind: 1 }); }
    if (rig === 'rig-revetment') { for (const z of [-0.23, 0.23]) t.ball(0, 1.33, z, 0.1, 0.075, 0.075, c, SEWN); t.ring(0, 1.42, 0, 0.09, 0.1, 0.03, c, SEWN); t.slab(0.13, 0.86, 0, 0.05, 0.18, 0.17, 0.02, c, SEWN); }
  }
  b.bone = CHEST;
  if (rig && !customRig) {
    const base=RIG[rig], web=shade(base,1.6);
    for(const side of [-1,1]){
      const z=.118*side;
      b.bar([-.094,1.365,z],[.01,1.435,z],.038,web);
      b.bar([.01,1.435,z],[.133,1.345,z],.038,web);
      b.box(.058,1.407,z,.047,.025,.052,'#252a29');
      b.box(.064,1.418,z,.018,.014,.042,'#a29982');
    }
    // Shoulder radio, cable and webbing stay on the chest bone in every stance.
    if(rig!=='rig-canvas'){
      b.box(-.022,1.425,-.144,.098,.056,.064,'#232d30');
      b.box(-.018,1.455,-.143,.062,.008,.043,'#53605b');
      b.bar([-.053,1.447,-.148],[-.12,1.541,-.171],.014,'#222629');
      b.bar([.014,1.45,-.17],[.126,1.31,-.16],.015,'#222b29');
    }
    for(const s of [-1,1]){
      b.box(.018,1.442,.118*s,.04,.013,.043,me?'#c79959':'#82765c');
      b.box(-.045,1.406,.119*s,.017,.015,.045,'#353833');
    }
    const chest=rig==='rig-revetment' ? .188:.176;
    for(const z of [-.094,0,.094]) {
      b.box(chest+.02,1.114,z,.061,.087,.072,shade(base,.68));
      b.box(chest+.02,1.163,z,.065,.022,.071,web);
      b.box(chest+.053,1.117,z,.01,.058,.026,web);
    }
    if(rig==='rig-quay'){
      b.box(chest+.022,1.307,.034,.014,.036,.187,'#ce7626');
      for(const z of [-.026,.035,.096])b.box(chest+.031,1.307,z,.006,.014,.046,'#f6dfaa');
    }
    // Woven loops and buckles on the upper carrier.
    for(const y of [1.218,1.259]){
      b.box(chest+.008,y,.034,.016,.019,.191,web);
      for(const z of [-.034,.022,.078])b.box(chest+.018,y,z,.008,.021,.012,shade(base,.72));
    }
    b.box(chest+.014,1.28,-.085,.056,.099,.059,'#1c2329');
    b.bar([chest+.018,1.32,-.096],[.126,1.49,-.129],.012,'#303536');
    b.box(chest+.045,1.292,-.085,.008,.026,.04,'#95a88e');
  } else if (!cast && !rig && local && (!fieldPack || bag==='bag-day')) {
    // These fitted packs supply their own complete harnesses.
    b.bar([-.028,1.421,-.142],[.153,1.278,-.081],.04,'#72563c');
    b.bar([.153,1.278,-.081],[.132,.944,.148],.04,'#72563c');
  }
  if (!cast && local && r.chance(0.55)) { const s = r.pick(HATS); t.ring(0.005, 1.405, 0, 0.075, 0.082, 0.036, s, { k: 0.01 }); if (r.chance(0.6)) { const z = r.range(-0.06, 0.06); t.tube([0.12, 1.37, z], [0.17, 1.12, z + 0.03], 0.03, 0.026, s, SEWN); } }
  if (!cast && soldier && !me && r.chance(0.35)) t.ring(0.005, 1.4, 0, 0.078, 0.085, 0.034, r.pick(['#8c8160', '#4a4f3c', '#77705a']), { k: 0.012 });

  if(fieldPack)wearPatrol(b,bag,CHEST,!!rig,0,hawk);
  else if(hasEquipment(bag)){
    fitEquipment(b,bag,CHEST,!!rig);
    if(!rig)for(const s of [-1,1]){
      t.tube([-.17,1.33,s*.11],[0,1.42,s*.105],.023,.022,'#363a35',SEWN);
      t.tube([0,1.42,s*.105],[.13,1.21,s*.11],.022,.019,'#363a35',SEWN);
    }
  }else if (bag) {
    const [d, h, w, c0] = BAG[bag], c = me ? c0 : mix(shade(c0, r.range(0.85, 1.3)), local ? r.pick(TROUSERS) : r.pick(WEBBING), 0.45), x = -0.15 - d / 2 - (rig ? 0.02 : 0), top = 1.4, mid = top - h / 2, dark = shade(c, 0.66);
    t.slab(x, mid, 0, d, h, w, Math.min(d, 0.2) * 0.34, c, SEWN); t.slab(x - 0.005, top - 0.03, 0, d * 1.06, 0.1, w * 1.03, 0.04, shade(c, 0.86), { k: 0.004 });
    t.slab(x - d / 2, mid - h * 0.16, 0, 0.07, h * 0.45, w * 0.66, 0.025, shade(c, 1.1), { k: 0.004 });
    for (const z of [-w * 0.27, w * 0.27]) { t.slab(x - d * 0.2, mid, z, d * 0.72, h * 1.02, 0.022, 0.008, dark, { k: 0.004 }); t.tube([-0.13, 1.33, z * 0.95], [0.02, 1.418, z * 0.95], 0.02, 0.02, dark, SEWN); t.tube([0.02, 1.418, z * 0.95], [0.13, 1.24, z * 1.1], 0.02, 0.016, dark, SEWN); }
    if (h > 0.4) for (const z of [-w / 2, w / 2]) t.slab(x, mid - h * 0.2, z, d * 0.6, h * 0.38, 0.07, 0.025, c, { k: 0.006 });
    if (!me && r.chance(0.45)) { const roll = local ? r.pick(COATS) : r.pick(['#5b5a43', '#7c7354', '#474c44']); t.tube([x, top + 0.055, -w / 2 - 0.03], [x, top + 0.055, w / 2 + 0.03], 0.062, 0.062, roll, { k: 0.004 }); for (const z of [-0.09, 0.09]) t.tube([x - 0.001, top + 0.055, z], [x + 0.001, top + 0.055, z + 0.02], 0.067, 0.067, dark, { k: 0.004 }); }
    b.bone = CHEST;
    // A grab loop and a folded field dressing silhouetted against the flap.
    b.box(x-d*.44,top-.051,0,.044,.09,w*.36,'#423e32');
    b.box(x-d*.45,top-.035,0,.049,.027,w*.39,'#b89b69');
    for(const s of [-1,1]) b.bar([x+d*.35,top+.02,s*.059],[x+d*.35,top+.061,s*.04],.016,dark);
    b.bar([x+d*.35,top+.061,-.04],[x+d*.35,top+.061,.04],.016,dark);
    if (me) for (const sign of [-1,1]) {
      const u=w*.235*sign;
      b.box(x-d*.5-.037,mid,u,.014,h*.77,.023,dark);
      b.box(x-d*.5-.048,mid+.015,u,.012,.036,.035,'#aea18a');
      b.box(x-d*.5-.055,mid+.015,u,.006,.017,.019,'#383a35');
    }
    // Compression straps cross the lid. A pull tab and a rolled cover
    // distinguish the larger bags when only the top of the pack is visible.
    for (const side of [-1,1]) {
      const u=w*.27*side;
      b.box(x,top+.018,u,d*.94,.012,.036,dark);
      b.box(x-.02,top+.03,u,.044,.011,.043,'#b9ae8a');
      b.box(x-.02,top+.041,u,.024,.006,.024,'#303236');
    }
    if (me && h>.4) {
      b.bar([x-.045,top+.078,-w*.56],[x-.045,top+.078,w*.56],.111,'#808065');
      for(const side of [-1,1]) b.bar([x-.045,top+.078,side*w*.23],[x-.045,top+.078,side*w*.31],.119,dark);
    }
    // Carry handle, storm flap, and crossed retention cord on the pack.
    const back=x-d*.53;
    b.bar([back,top-.115,-w*.34],[back,mid-.065,w*.34],.017,shade(c,1.66));
    b.bar([back,top-.115,w*.34],[back,mid-.065,-w*.34],.017,shade(c,1.66));
    b.box(x+.035,top+.049,0,.033,.022,w*.39,dark);
    for(const sign of [-1,1]) {
      b.box(x+.035,top+.024,w*.17*sign,.033,.054,.023,dark);
      b.box(back,mid-.048,w*.29*sign,.027,.045,.049,'#988970');
    }
    // A distinct woven patch on the outside pocket, plus webbing loops.
    if(bag==='bag-courier'){
      b.box(back-.055,mid+.044,0,.014,.095,.143,'#e28e32');
      for(const side of [-1,1])b.bar([back-.064,mid+.082,side*.063],[back-.064,mid+.036,0],.012,'#312925');
    }
    const badge=me?'#dc9036':local?'#916341':'#859477';
    b.box(back-.037,mid+.042,0,.026,.091,.147,'#212b28');
    for(const s of [-1,1]){
      if(bag!=='bag-courier')b.bar([back-.054,mid+.073,s*.057],[back-.054,mid+.019,0],.021,badge);
      b.box(x,mid+.116,w*.49*s,d*.75,.042,.033,dark);
      b.box(x,mid+.116,w*.53*s,.054,.052,.031,'#958462');
    }
    // Flask seated in the left side pouch, clear of the radio on the right.
    if (h > .4) {
      const z = -w / 2 - .016;
      b.box(x, mid + .05, z, .09, .15, .07, '#636c65');
      b.box(x, mid + .048, z, .096, .036, .076, dark);
      b.box(x, mid + .123, z, .08, .018, .066, '#a6a28b');
      b.box(x, mid + .146, z, .05, .034, .048, '#282c2d');
    }
    b.box(x-d*.53,top-.03,0,.035,.052,.079,me?'#dfa44e':'#a29981');
    if (soldier && r.chance(0.4)) { b.bar([x - 0.04, 1.2, w / 2 - 0.02], [x - 0.12, 1.86, w / 2 + 0.05], 0.012, '#191b1e'); b.box(x, 1.24, w / 2 + 0.01, 0.07, 0.17, 0.045, '#23272a', 0, 0); }
    if (local && r.chance(0.4)) b.bar([x - d / 2 - 0.05, 1.06 - h / 4, 0.05], [x - d / 2 - 0.05, 1.17 - h / 4, 0.05], 0.09, '#c4bfae');
  }

  headInto(t, b, { portrait,hawk,cast,ear,mask,eye,r, me, fittedCoat, local, soldier, boss, helm, hat, skin, hair, coat, trim, uniform, hooded: !wear && cut === 'parka' && !helm && r.chance(0.5) });
  if (t.lumps.length) t.into(b, (x, y) => (y > 1.43 ? [CHEST, HEAD, ease(1.43, 1.49, y)] : [HIPS, CHEST, ease(0.9, 1.1, y)]));

  // --- arms, holding whatever they hold ---
  const y = 1.2, gz = 0.05;
  b.bone = GUNS;
  const tip = gun ? heldWeapon(b,gun,mods,look[11],y,gz,lengths[gun],true) : 0;
  const sleeve = cut === 'overalls' ? trim : coat, bare = !cast && !wear && soldier && !me && r.chance(0.22), fat = cut === 'puffer' ? 0.02 : cut === 'parka' ? 0.01 : 0, glove = hand?.c || (me || soldier ? '#2a2d30' : cast ? (r.chance(.5)?'#4b4236':skin) : r.chance(0.5) ? r.pick(HATS) : skin), held = glove === skin ? SKINNED : STUFF;
  for (const [S,E,H,s] of fittedArmLayout(gun,lengths[gun],b.mounts?.hold)) {
    const a = new Clay();
    const mid = [E[0] + (H[0] - E[0]) * 0.72, E[1] + (H[1] - E[1]) * 0.72, E[2] + (H[2] - E[2]) * 0.72];
    const base=s===1 ? 10 : 12;
    if(cast){
      fieldSleeve(b,base,S,E,H,s,cast);
      a.tube(mid,H,.04,.036,glove,held);
    } else if (fittedCoat || tailored) {
      issueSleeve(b, base, S, E, H, s, coat, shell, portrait);
      a.tube(mid, H, .04, .036, glove, SEWN);
    } else {
    a.tube(S, E, 0.071 + fat, 0.054 + fat, sleeve, SOFT); a.tube(E, mid, 0.053 + fat, 0.041 + fat, bare ? skin : sleeve, bare ? SKINNED : { k: 0.03 });
    if (cut === 'puffer') for (const q of [0.25, 0.55, 0.85]) a.ball(S[0] + (E[0] - S[0]) * q, S[1] + (E[1] - S[1]) * q, S[2] + (E[2] - S[2]) * q, 0.092, 0.075, 0.092, sleeve, { k: 0.008 });
    a.ball(mid[0], mid[1], mid[2], 0.05 + fat, 0.05 + fat, 0.05 + fat, bare ? glove : shade(sleeve, 0.74), SEWN); a.tube(mid, H, 0.034, 0.036, glove, held);
    }
    const style=b.mounts?.hold?.style;
    const fittedGlove=hand?.recovered||fieldEquipment(hand?.id);
    if(gun){
      if(s>0)triggerGrip(b,H,glove,held,portrait);
      else if(style==='post'||style==='cup')wrapGrip(b,H,glove,held,portrait,style==='cup');
      else shortGrip(b,H,glove,held,portrait);
    }else if(!fittedGlove){
      a.slab(H[0] + 0.02, H[1] + 0.005, H[2], 0.09, 0.068, 0.062, 0.028, glove, held);
      a.tube([H[0], H[1] + 0.01, H[2]], [H[0] + 0.05, H[1] + 0.045, H[2] - s * 0.03], 0.015, 0.013, glove, SEWN);
    }
    // Reinforced gauntlets with a narrow cuff. The support wrist carries a
    // field watch, attached to the same bones that raise the gun.
    if (soldier && !bare) {
      a.ball(...mid,.056+fat,.055+fat,.056+fat,'#232b2e',SEWN);
      if (s<0) {
        a.slab(mid[0],mid[1]+.052+fat,mid[2],.082,.028,.08,.011,'#6c756e',HARD);
        a.slab(mid[0],mid[1]+.069+fat,mid[2],.058,.012,.055,.005,me?'#79b7aa':'#283539',HARD);
      }
    }
    // A woven stripe follows the upper arm through the full weapon pose.
    if(hawk&&!fittedCoat&&!tailored){
      const on=f=>S.map((x,j)=>x+(E[j]-x)*f);
      const r=.069+fat;
      a.tube(on(.32),on(.51),r,r-.003,'#2e4358',SEWN);
      a.tube(on(.36),on(.39),r+.002,r+.002,'#a4bbca',SEWN);
    }
    // Shoulder signals are on the arms, outside even a heavy plate carrier.
    if (wear && !fittedCoat) {
      const z = S[2] + s*.044, x = S[0];
      if(!tailored)a.ball(x,1.338,z,.093,.079,.076,shell.panel,SEWN);
      if (coatId==='coat-nine') {
        // Split the nine gold bars across both crimson epaulettes.
        const count=s>0?5:4;
        a.slab(x,1.418,z,.194,.046,.143,.014,shell.panel,SEWN);
        a.slab(x,1.444,z,.176,.012,.117,.006,'#982c3e',SEWN);
        for(let i=0;i<count;i++)a.slab(x+(i-(count-1)/2)*.033,1.455,z,.017,.012,.089,.004,shell.tab,SEWN);
      } else if (shell.pattern) {
        a.slab(x,1.413,z,.12+shell.pattern*.009,.042,.119,.012,shell.panel,SEWN);
        for(let n=0;n<1+shell.pattern%3;n++) a.slab(x-.034+n*.03,1.438,z,.015,.01,.093,.004,shell.tab,SEWN);
      }
      if (!tailored && (jacket === 'coat-issue' || jacket === 'coat-parka')) {
        const top=jacket==='coat-parka'?1.436:1.414;
        a.slab(x,top,z,.126,.022,.069,.009,shade(coat,.58),SEWN);
        a.slab(x-.028,top+.012,z,.039,.015,.066,.006,shell.tab,SEWN);
      }
      if(jacket==='coat-ferry') {
        a.slab(x,1.4,z,.188,.062,.174,.025,shell.panel,SEWN);
        a.slab(x,1.433,z,.15,.012,.044,.005,shell.tab,SEWN);
        a.ball(...mid,.074,.07,.071,shell.panel,SEWN);
      } else if(jacket==='coat-mill') {
        a.slab(x,1.402,z,.089,.052,.17,.014,shell.panel,SEWN);
        a.slab(x,1.432,z,.066,.015,.071,.006,shell.tab,SEWN);
        a.slab(x,1.442,z,.036,.007,.041,.002,shell.panel,SEWN);
      }
      if (jacket === 'coat-smock') {
        a.slab(x,1.398,z,.157,.042,.137,.018,shell.panel,SEWN);
        a.slab(x,1.421,z,.124,.022,.043,.008,shell.tab,SEWN);
        a.slab(x,1.421,z,.043,.022,.117,.008,shell.tab,SEWN);
        const band=mid.map((v,i)=>(v+E[i])/2);
        a.ball(...band,.063,.061,.062,shell.tab,SEWN);
        a.ball(...E,.077,.084,.071,coat,SEWN);
      } else if (jacket === 'coat-rigger') {
        for (const dx of [-.044,.035]) a.slab(x+dx,1.396,z,.045,.045,.147,.012,shell.tab,SEWN);
        a.ball(...E,.08,.086,.079,shell.panel,SEWN);
      } else if (jacket === 'coat-parka') {
        if(!tailored)a.ball(x,1.347,z,.11,.091,.098,coat,STUFF);
        a.ball(...mid,.068,.061,.061,shell.tab,SEWN);
      }
    } else if (!cast && soldier && !fittedCoat) { a.ball(S[0], S[1] + 0.012, S[2] + s * 0.018, 0.088, 0.075, 0.072, uniform[2], { k: 0.008 }); if (!bare) a.ball(E[0] - 0.01, E[1] - 0.01, E[2] + s * 0.012, 0.062, 0.062, 0.05, shade(uniform[2], 0.75), SEWN); }
    // Blend only around the shoulder seam and elbow, keeping hard cuffs rigid.
    if(rig==='rig-bulwark'){
      b.bone=base;
      const cuff=q=>S.map((v,i)=>v+(E[i]-v)*q);
      // Articulated upper arm shells overlap below the chest yoke.
      a.tube(cuff(.14),cuff(.68),.099,.091,'#343d44',HARD);
      for(const q of [.27,.46,.62]){
        const [x,h,z]=cuff(q);
        a.slab(x,h,z+.078*s,.158,.067,.048,.018,'#454f56',HARD);
        a.ball(x+.048,h,z+.101*s,.008,.008,.006,'#bd995c',HARD);
      }
      b.bar(cuff(.67),cuff(.74),.188,'#485440');
    }
    if (me || soldier && !bare) {
      const band=(bone,start,end,q,width,diameter,col)=>{
        const at=t=>start.map((v,i)=>v+(end[i]-v)*t);
        b.bone=bone;
        b.bar(at(q),at(q+width),diameter,col);
      };
      if (!cast && !fittedCoat && !tailored) {
      band(base,S,E,.47,.105,.146+fat*2,shade(sleeve,.54));
      band(base,S,E,.49,.042,.15+fat*2,me?'#af9663':shade(sleeve,1.45));
      }
      band(base+1,E,H,.62,.12,.112+fat*2,'#292e2d');
      if(me) {
        b.box(mid[0],mid[1]+.051+fat,mid[2],.033,.012,.061,'#867d61');
        if(!portrait&&!gun&&!fittedGlove)for(let k=0;k<3;k++)b.box(H[0]+.006+.019*k,H[1]+.036,H[2]+s*.012,.014,.011,.036,'#56554a');
      }
    }
    if(fittedGlove)wearParcelGlove(b,gun?(s>0?16:17):base+1,H,s,!!gun,hand.id);
    else if(hand){
      b.bone=base+1;
      b.bar(mid,mid.map((v,j)=>v+(H[j]-v)*.3),.095,hand.c);
      b.box(mid[0],mid[1]+.045,mid[2],.045,.019,.072,hand.a);
      if(!gun)for(let k=0;k<=hand.i;k++)b.box(H[0]+.016*k,H[1]+.034,H[2],.014,.014,.05,hand.a);
    }
    const line=new THREE.Vector3(...H).sub(new THREE.Vector3(...S)).normalize();
    a.into(b,(x,y,z)=>{
      const shoulder=Math.hypot(x-S[0],y-S[1],z-S[2]);
      if (shoulder<.128) return [CHEST,base,ease(.017,.128,shoulder)];
      const across=(x-E[0])*line.x+(y-E[1])*line.y+(z-E[2])*line.z;
      return [base,base+1,ease(-.049,.049,across)];
    });
  }

  // --- a leg, twice ---
  const roomy = { 'legs-ferry':1.7, 'legs-mill':2.5, 'legs-carpenter': 1, 'legs-logger':1.5, 'legs-cargo': 2, 'legs-freight': 3 }[trousers] || 0;
  const boot = foot?.c || (wear ? sole.panel : me ? '#2a2522' : r.pick(['#26221f', '#4a3526', '#34373b', local ? '#94602f' : '#302c25'])), high = foot?foot.i>0:local ? r.chance(0.4) : boots === 'feet-mountain' || boots === 'feet-felt', baggy = local ? r.range(0, 0.012) : 0.008 + roomy * 0.004, pads = soldier, patch = uniform[2];
  for (const [side, z0] of [[0, HIP_Z], [1, -HIP_Z]]) {
    const l = new Clay(), s = side ? -1 : 1, kn = HIP_Y - THIGH;
    const B = LEG[side];
    const trouserStart=b.p.length;
    if(cast)fieldLeg(b,B,z0,s,cast,foot,fittedFoot);
    else if (fittedLegs || tailored) issueTrousers(b, B, z0, s, legs, pockets, tailored && !fittedLegs);
    else {
    l.tube([0, HIP_Y - 0.01, z0], [0.012, kn, z0], 0.09 + baggy, 0.064 + baggy, legs, SOFT); l.ball(-0.02, HIP_Y - 0.03, z0, 0.105, 0.1, 0.09, legs, SOFT); l.tube([0.012, kn, z0], [-0.008, 0.16, z0], 0.063 + baggy, 0.05 + baggy, legs, { k: 0.04 }); l.ball(-0.022, kn - 0.13, z0, 0.058, 0.11, 0.055, legs, SOFT);
    l.ball(0, 0.2, z0, 0.066 + baggy, 0.04, 0.064 + baggy, legs, STUFF);                                                                               // cloth bunched over the boot
    }
    // Tuck the gathered trouser hem inside the tall boot collar. The
    // existing knee, foot joints and gaiter above the collar stay put.
    function tuck(start,top){
      for(let p=start;p<b.p.length;p+=3){
        const y=b.p[p+1];
        if(y>=top)continue;
        const k=.72+.28*Math.max(0,(y-top+.017)/.017);
        b.p[p]*=k;b.p[p+2]=z0+(b.p[p+2]-z0)*k;
        const nx=b.n[p]/k,ny=b.n[p+1],nz=b.n[p+2]/k,len=Math.hypot(nx,ny,nz)||1;
        b.n[p]=nx/len;b.n[p+1]=ny/len;b.n[p+2]=nz/len;
      }
    }
    if(foot?.id==='wear-felt-patrol-boots')tuck(trouserStart,.248);
    if(foot?.id==='st-boots')tuck(trouserStart,.284);
    if (fittedFoot) wearPatrol(b,foot.id,B+2,false,z0+s*.005);
    else if (!cast && bootUpper) issueBoot(b, B, z0, s, sole, boots);
    else if (!cast) {
    l.tube([-0.008, high ? 0.3 : 0.17, z0], [0, 0.07, z0], high ? 0.066 : 0.053, 0.05, boot, SEWN); l.slab(0.045, 0.06, z0 + s * 0.006, 0.25, 0.1, 0.092, 0.04, boot, STUFF); l.slab(0.045, 0.015, z0 + s * 0.006, 0.262, 0.034, 0.1, 0.014, '#15130f', { k: 0.004 });
    }
    // Fit each detail to the same limb as the underlying cloth. No extra meshes or draw calls.
    if (wear) {
      const outer = z0 + s*.103;
      if (!fittedLegs && trousers==='legs-issue') {
        // Quilted knee, side pocket with taped flap, and gaiter.
        l.slab(.075,kn,z0,.06,.155,.124,.027,pockets.panel,SEWN);
        l.slab(.101,kn+.022,z0,.018,.028,.091,.007,shade(legs,1.4),SEWN);
        l.slab(0,.645,outer,.145,.158,.058,.018,pockets.panel,SEWN);
        l.slab(0,.695,outer+s*.019,.15,.054,.044,.012,legs,SEWN);
        l.ring(0,.266,z0,.065,.068,.016,pockets.panel,SEWN);
      }
      if(pockets.pattern) {
        l.slab(.062,.48,z0,.065,.105+pockets.pattern*.009,.151,.018,pockets.panel,SEWN);
        l.slab(.095,.51,z0,.012,.019,.045+pockets.pattern*.011,.005,pockets.tab,SEWN);
      }
      if(!foot && !bootUpper && sole.pattern) {
        l.ring(.002,.175+sole.pattern*.009,z0,.074,.074,.024,sole.tab,SEWN);
        l.slab(.109,.113,z0,.104,.028,.116,.012,sole.panel,SEWN);
      }
      if (roomy === 1) {
        // A flat tool roll on one leg and a webbing loop on the other.
        if (side) {
          l.slab(0,.65,outer,.105,.195,.052,.017,pockets.panel,SEWN);
          l.slab(0,.72,outer+s*.027,.066,.055,.024,.009,pockets.tab,SEWN);
        } else {
          l.tube([-.06,.73,outer],[.055,.61,outer],.027,.026,pockets.panel,SEWN);
          l.slab(0,.676,outer+s*.022,.058,.079,.022,.009,pockets.tab,SEWN);
        }
        l.slab(.071,kn,z0,.047,.175,.135,.021,pockets.panel,SEWN);
      }
      if (roomy >= 2) {
        const freight = roomy === 3, depth = freight ? .106 : .076;
        l.slab(0,.65,outer,.169,.178,depth,.024,legs,SEWN);
        l.slab(0,.714,outer+s*.012,.184,.058,depth,.014,pockets.panel,SEWN);
        if (!freight) {
          l.slab(.082,kn,z0,.061,.151,.121,.025,'#232929',HARD);
          l.slab(0,.65,outer+s*.04,.114,.032,.016,.006,pockets.tab,SEWN);
        } else {
          l.slab(.006,.735,outer+s*.02,.052,.042,.104,.01,pockets.tab,SEWN);
          l.slab(.006,.396,z0+s*.079,.12,.135,.085,.021,pockets.panel,SEWN);
          l.slab(.079,.46,z0,.054,.145,.115,.024,pockets.panel,SEWN);
          l.ring(0,.356,z0,.077,.08,.017,pockets.tab,SEWN);
        }
      }
      if(trousers==='legs-logger')l.slab(.083,kn+.125,z0,.048,.26,.128,.016,'#705032',SEWN);
      if(trousers==='legs-ferry'){
        l.slab(0,.35,z0,.154,.32,.14,.031,pockets.panel,SEWN);
        l.ring(0,.475,z0,.082,.081,.02,pockets.tab,SEWN);
      } else if(trousers==='legs-mill'){
        l.slab(.078,kn,z0,.062,.173,.142,.027,pockets.panel,SEWN);
        for(const dy of [-.05,0,.05])l.slab(.11,kn+dy,z0,.012,.019,.111,.005,pockets.tab,SEWN);
      }
      if(!bootUpper && boots==='feet-ferry'){
        l.slab(.047,.03,z0,.269,.036,.136,.014,sole.tab,SEWN);
        l.slab(.067,.123,z0,.026,.024,.134,.008,sole.tab,SEWN);
      }else if(!bootUpper && boots==='feet-mill'){
        l.slab(.143,.081,z0,.09,.088,.139,.027,sole.tab,HARD);
        l.ring(0,.18,z0,.078,.071,.028,boot,SEWN);
      }
      if(boots==='feet-marsh') {
        l.slab(0,.19,z0,.16,.27,.15,.032,boot,SEWN);
        l.ring(0,.31,z0,.073,.078,.015,sole.tab,SEWN);
      } else if (boots === 'feet-felt') {
        l.ball(.032,.095,z0,.128,.088,.078,boot,STUFF);
        l.ring(0,.25,z0,.063,.067,.027,sole.tab,SEWN);
        l.slab(.089,.15,z0,.055,.041,.147,.014,'#36383b',SEWN);
      } else if (!bootUpper && boots === 'feet-mountain') {
        l.slab(.145,.078,z0,.074,.08,.121,.023,'#202323',SEWN);
        l.slab(.069,.137,z0,.097,.03,.069,.011,sole.tab,SEWN);
        l.slab(-.067,.154,z0,.045,.157,.074,.015,sole.tab,SEWN);
        l.slab(.042,.026,z0,.277,.043,.132,.011,'#1e2023',HARD);
      }
    } else if (!cast && pads) { l.slab(0.066, kn + 0.0, z0, 0.045, 0.13, 0.1, 0.02, '#2b2f28', HARD); l.slab(0, HIP_Y - 0.21, z0 + s * 0.078, 0.13, 0.15, 0.04, 0.014, patch, SEWN); if (!side && (me || r.chance(0.5))) { l.slab(0.0, HIP_Y - 0.14, z0 + s * 0.1, 0.09, 0.17, 0.045, 0.014, '#23262a', HARD); } if (!me) for (let k = 0; k < 4; k++) l.ball(r.range(-0.05, 0.07), r.range(0.3, 0.8), z0 + r.range(-0.06, 0.06), 0.045, 0.05, 0.045, uniform[2 + (k & 1)], { k: 0.004 }); }
    else if (!cast && local && r.chance(0.3)) l.slab(0.06, kn + 0.02, z0, 0.03, 0.11, 0.09, 0.012, shade(legs, 1.5), { k: 0.004 });                                // a patched knee
    if(rig==='rig-bulwark'){
      b.bone=B;
      // Contoured thigh plates with two live retaining straps.
      for(const h of [.602,.729])l.ring(.002,h,z0,.097,.092,.027,'#363d33',SEWN);
      l.slab(.083,.666,z0,.071,.222,.151,.032,'#293039',HARD);
      for(const j of [0,1,2]){
        const h=.595+.07*j;
        l.slab(.113,h,z0,.041,.089,.148-j*.009,.017,j===1?'#626c50':'#454f56',HARD);
        for(const side of [-1,1])l.ball(.134,h+.015,z0+.047*side,.008,.008,.008,'#bb9a5f',HARD);
      }
    }
    if (!cast && (me || pads) && !fittedLegs && !tailored) {
      b.bone=B+1;
      b.bar([.008,.335,z0],[.009,.364,z0],.156+baggy*2,shade(legs,.5));
      b.box(.078,.397,z0,.041,.117,.097,shade(legs,.57));
      for(const dy of [.424,.461])b.box(.101,dy,z0,.008,.012,.075,shade(legs,1.26));
    }
    if (!cast && (me || pads) && !bootUpper && !fittedFoot) {
      b.bone=B+2;
      b.box(.048,.014,z0,.251,.026,.119,'#222424');
      for (const dx of [.029,.055,.081])b.box(dx,.111,z0,.012,.013,.065,shade(boot,1.75));
    }
    if(foot&&!fittedFoot){
      b.bone=B+2;
      b.box(.128,.041,z0,.076,.052,.104,foot.c);
      b.box(.044,.026,z0,.258,.012,.116,shade(foot.a,.55));
      for(let k=0;k<5+foot.i;k++)b.box(-.066+k*.23/(4+foot.i),.003,z0,.024,.02,.122,'#1c2020');
      b.bone=B+1;
      b.box(0,.127+.035*foot.i,z0,.135,.018,.132,shade(foot.a,.6));
    }
    const tailoredStart=b.p.length;
    if (l.lumps.length) l.into(b, (x, Y) => (Y > 0.3 ? [B, B + 1, 1 - ease(kn - 0.06, kn + 0.06, Y)] : [B + 1, B + 2, 1 - ease(0.07, 0.14, Y)]));
    if(foot?.id==='st-boots')tuck(tailoredStart,.284);
  }
  if(hawk){
    // Carry print IDs through the existing second UV. Only match dyed
    // cloth, never equipment, optics, faces or polished leather.
    const inks=[coat,legs].map(c=>new THREE.Color(c));
    const ids=[wear[6],wear[7]].map(k=>({talon:2,reedbank:3,meridian:4})[k]||1);
    for(let i=0,j=0;i<b.p.length;i+=3,j+=2){
      if(b.uv[j]!==0||b.uv[j+1]!==0)continue;
      const k=b.p[i+1]>.87?0:1,d=inks[k],scale=b.c[i+1]/d.g;
      if(scale>.24 && scale<1.35 && Math.abs(b.c[i]-d.r*scale)+Math.abs(b.c[i+2]-d.b*scale)<.001)
        b.uv[j+1]=-ids[k];
    }
  }
  return { arrays: b.arrays(), tip, tall, wide, visor:b.visor, mounts: b.mounts || {} };
}

function fitEquipment(body,id,bone,armoured=false){
  meshFaces(body,wornEquipment(id,armoured),(x,y,z)=>[x,y,z],true,bone);
}

/** What is on somebody's neck, and what is on that. */
function headInto(t, b, { portrait,hawk,cast,ear,mask,eye,r, me, fittedCoat, local, soldier, boss, helm, hat, skin, hair, coat, trim, uniform, hooded }) {
  const masked = me || (soldier && r.chance(0.45)), cloth = me ? '#2c3a36' : '#33372f', Y = 1.56, SKN = { k: 0.03, kind: 2 };
  const dome = (c, o = {}, g = 0.012) => t.ball(0.006, Y + 0.012, 0, 0.102 + g, 0.115 + g, 0.09 + g, c, { k: 0.006, over: Y + 0.012, ...o });
  if(cast){
    b.bone=HEAD;
    fieldHead(b,portrait ? {...cast,inspection:true} : cast);
    if(cast.leader)commandHead(b,cast);
  }else if(me){
    b.bone=HEAD;
    operatorHead(b,CHEST,{inspection:portrait,skin,ear,eye,mask,helm,custom:ownsFaceKit(helm)});
  }else{
    t.tube([-0.005, 1.38, 0], [0.012, 1.48, 0], 0.052, 0.05, masked ? cloth : skin, SKN);
    t.ball(0.008, Y, 0, 0.1, 0.116, 0.086, masked ? cloth : skin, { k: 0.03, kind: masked ? 0 : 2 }); t.ball(0.042, 1.497, 0, 0.062, 0.055, 0.058, masked ? cloth : skin, { k: 0.04, kind: masked ? 0 : 2 });
    t.ball(0.112, 1.545, 0, 0.02, 0.026, 0.014, masked ? cloth : skin, SKN);
    if (masked) t.slab(0.088, 1.572, 0, 0.04, 0.036, 0.12, 0.012, skin, { k: 0.003, kind: 2 });
    for (const z of [-0.035, 0.035]) t.ball(0.103, 1.573, z, 0.012, 0.012, 0.016, '#1a1512', { k: 0.003 });
    if (!masked) { for (const z of [-0.09, 0.09]) t.ball(0.0, 1.548, z, 0.022, 0.03, 0.013, skin, SKN); if (!boss && r.chance(local ? 0.45 : 0.3)) t.ball(0.062, 1.478, 0, 0.058, r.range(0.05, 0.085), 0.062, hair, { k: 0.008 }); }
  }
  b.bone = HEAD;
  if(ear||eye||mask)headwear(b,Y,ear,eye,mask,helm);
  if(cast&&!helm)return;
  if(sealedHelmet(helm)){
    wearPatrol(b,helm,HEAD,false,0,hawk);
    return;
  }
  if(hasEquipment(helm)&&!fieldEquipment(helm)){
    fitEquipment(b,helm,HEAD);
    return;
  }
  if (!cast && !me && (soldier || boss) && helm!=='helm-liner') {
    // Curved goggles with a rubber seal, temple hinges and a bright
    // upper bevel. The breaker has its own full-width face shield.
    if (!eye && helm!=='helm-breaker') {
      const oldKind=b.kind;
      for(const side of [-1,1]){
        const z=.039*side;
        b.box(.11,Y+.007,z,.044,.061,.086,'#161b20',side*.25);
        b.box(.082,Y+.014,side*.082,.059,.044,.028,'#232828',side*.59);
        b.box(.054,Y+.014,side*.092,.019,.038,.014,'#88795e');
        b.kind=3;
        b.box(.132,Y+.014,z,.012,.041,.074,'#345165',side*.25);
        b.box(.112,Y+.02,side*.077,.013,.03,.032,'#293d4a',side*.77);
        b.kind=oldKind;
        b.box(.139,Y+.043,z,.005,.006,.045,'#90b2c0',side*.25);
      }
      b.box(.134,Y+.009,0,.012,.035,.012,'#151c20');
    }
    if(!ear && helm && helm!=='helm-liner' && helm!=='helm-breaker') {
      for(const side of [-1,1]){
        b.bar([-.014,Y+.058,side*.103],[-.028,Y+.005,side*.119],.015,'#212a2e');
        b.bar([-.019,Y-.004,side*.088],[-.019,Y-.004,side*.13],.087,'#212629');
        b.bar([-.019,Y-.004,side*.13],[-.019,Y-.004,side*.138],.056,'#565b50');
      }
      b.bar([.003,Y-.014,.132],[.092,Y-.062,.084],.009,'#292b2b');
      b.bar([.092,Y-.062,.084],[.123,Y-.062,.044],.009,'#292b2b');
      b.box(.121,Y-.073,.035,.024,.024,.044,'#15191c');
    }
    if(!ear && !helm && masked) {
      t.ring(0,Y+.029,0,.103,.095,.022,'#1c2429',SEWN);
      for(const side of [-1,1]) t.ball(-.005,Y-.005,.094*side,.045,.056,.026,'#30383a',HARD);
    }
  }
  if(me && !fittedCoat) {
    t.ring(.008,1.417,0,.092,.094,.023,shade(coat,.66),SEWN);
    t.ring(.023,1.435,0,.088,.087,.018,trim,SEWN);
  }
  if (fieldEquipment(helm)) {
    wearPatrol(b,helm,HEAD,false,0,hawk);
    return;
  }
  if (helm) {
    const c = me ? shade(HELM[helm], 1.15) : shade(HELM[helm], r.range(0.9, 1.4));
    b.box(-.015,Y+.142,0,.104,.013,.073,'#2b3336');
    b.box(-.02,Y+.155,0,.076,.005,.04,me?'#d49c50':'#65665a');
    b.box(.096,Y+.091,0,.047,.043,.076,'#272f34');
    b.box(.122,Y+.091,0,.011,.02,.053,'#778887');
    for(const s of [-1,1]) {
      b.box(-.044,Y+.123,s*.063,.081,.013,.027,shade(c,1.5));
      b.box(-.055,Y+.131,s*.064,.012,.009,.026,'#333633');
    }
    // High rails follow the crown, above the ear cups and face shield.
    for (const side of [-1, 1]) {
      const z = side * .096;
      b.box(-.01, Y + .083, z, .133, .029, .029, '#252d30');
      for (const x of [-.05, .03]) {
        b.box(x, Y + .099, z, .032, .012, .027, '#939484');
      }
    }
    if(helm==='helm-patrol'){
      for(const side of [-1,1]){
        b.box(-.016,Y+.154,side*.021,.083,.012,.014,'#e3ab50');
        b.bar([.024,Y+.152,side*.021],[.085,Y+.119,side*.021],.013,'#e3ab50');
      }
    }
    const stripe=me?'#e4923d':shade(c,1.42);
    for(const sign of [-1,1]){
      b.box(.011,Y+.131,sign*.057,.095,.011,.023,stripe);
      b.box(.021,Y+.143,sign*.057,.016,.009,.024,'#252b2d');
    }
    t.ball(0, Y + 0.02, 0, 0.136, 0.13, 0.118, c, { k: 0.004, over: Y + 0.018, kind: 1 }); t.ball(-0.02, Y + 0.01, 0, 0.122, 0.12, 0.122, c, { k: 0.01, over: Y - 0.045, under: Y + 0.05, kind: 1 }); t.ring(0, Y + 0.02, 0, 0.133, 0.116, 0.008, shade(c, 0.7), { k: 0.004, kind: 1 });
    for (const z of [-0.082, 0.082]) t.tube([0.02, Y, z], [0.05, 1.465, z * 0.5], 0.009, 0.009, '#22241f', { k: 0.004 });
    const extra = me ? 0 : r.int(0, 4);
    if (!me && !eye && extra === 0) { t.ring(0, Y + 0.055, 0, 0.133, 0.118, 0.012, '#17191c', { k: 0.004 }); t.slab(0.128, Y + 0.06, 0, 0.045, 0.058, 0.155, 0.02, '#17191c', { k: 0.004, kind: 1 }); t.slab(0.143, Y + 0.06, 0, 0.03, 0.04, 0.135, 0.014, me ? '#c2702a' : r.pick(['#c2702a', '#5a8fb0', '#4a5056']), { k: 0.002, kind: 3 }); }   // goggles, pushed up
    if (!ear && extra === 1) { for (const z of [-0.118, 0.118]) t.ball(0.005, Y - 0.02, z, 0.042, 0.052, 0.024, '#1c1f22', HARD); t.tube([0.03, Y - 0.05, 0.12], [0.11, 1.49, 0.05], 0.007, 0.007, '#1c1f22', { k: 0.004 }); }   // a headset
    if (extra === 2) for (let k = 0; k < 9; k++) { const a = r.range(0, 6.28), d = r.range(0, 0.11); t.ball(Math.cos(a) * d, Y + 0.02 + Math.sqrt(1 - (d / 0.14) ** 2) * 0.13, Math.sin(a) * d * 0.88, 0.035, 0.02, 0.035, uniform[2 + (k & 1)], { k: 0.006 }); }   // a scrim cover
    if (extra === 3) t.slab(0.132, Y + 0.075, 0, 0.05, 0.05, 0.045, 0.01, '#111315', HARD);
    return;
  }
  const brim = (c, w = 0.055) => t.ring(0.006, Y + 0.02, 0, 0.115, 0.105, w, c, { k: 0.006, tall: 0.2 });
  if (boss === 'registrar') { dome('#2b2f55', {}, 0.014); t.ball(0, Y + 0.115, 0, 0.145, 0.032, 0.138, '#2b2f55', { k: 0.02 }); t.ring(0.006, Y + 0.035, 0, 0.112, 0.1, 0.018, '#d8b24a', SEWN); t.slab(0.13, Y + 0.018, 0, 0.09, 0.014, 0.15, 0.006, '#14151c', HARD); return; }
  if (boss) { t.ball(0, Y + 0.07, 0, 0.125, 0.05, 0.12, '#7d2432', { k: 0.01 }); return; }
  if (me) return;
  if (hooded) { t.ball(-0.022, Y + 0.004, 0, 0.128, 0.142, 0.118, coat, { k: 0.02 }); t.ball(0.075, Y - 0.01, 0, 0.068, 0.092, 0.07, skin, { k: 0.004, kind: 2 }); for (let q = 0; q < 12; q++) { const w = q / 12 * 6.283; t.ball(0.082 - Math.abs(Math.cos(w)) * 0.012, Y - 0.002 + Math.cos(w) * 0.105, Math.sin(w) * 0.088, 0.03, 0.03, 0.03, trim, { k: 0.02 }); } return; }

  switch (local ? r.pick(['beanie', 'bobble', 'flaps', 'cap', 'hair', 'long', 'kerchief', 'wide']) : r.pick(['cap', 'boonie', 'beret', 'headset', 'watch', 'hair'])) {
    case 'beanie': dome(hat, {}, 0.018); t.ring(0.006, Y + 0.022, 0, 0.106, 0.095, 0.02, shade(hat, 0.75), SEWN); break;
    case 'bobble': dome(hat, {}, 0.02); t.ring(0.006, Y + 0.022, 0, 0.106, 0.095, 0.021, trim, SEWN); t.ring(0.006, Y + 0.08, 0, 0.088, 0.078, 0.014, trim, SEWN); t.ball(0, Y + 0.165, 0, 0.042, 0.04, 0.042, trim, SEWN); break;
    case 'flaps': dome(shade(hat, 0.75), {}, 0.024); t.slab(0.1, Y + 0.055, 0, 0.045, 0.08, 0.17, 0.02, trim, STUFF); for (const z of [-0.1, 0.1]) t.slab(-0.005, Y - 0.05, z, 0.1, 0.16, 0.04, 0.018, trim, STUFF); break;
    case 'cap': { const c = local ? hat : uniform[0]; dome(c, {}, 0.013); t.slab(0.14, Y + 0.026, 0, 0.13, 0.014, 0.15, 0.006, shade(c, 0.8), { k: 0.012, tip: -0.12 }); break; }
    case 'boonie': dome(uniform[0], {}, 0.013); brim(uniform[1]); t.ring(0.006, Y + 0.035, 0, 0.108, 0.097, 0.013, uniform[2], SEWN); break;
    case 'beret': t.ball(-0.012, Y + 0.068, 0.022, 0.125, 0.05, 0.12, r.pick(['#5b2a34', '#2f4239', '#333845']), { k: 0.01 }); t.ring(0.006, Y + 0.04, 0, 0.1, 0.088, 0.013, '#17191c', SEWN); break;
    case 'headset': dome(hair, {}, 0.008); for (const z of [-0.1, 0.1]) t.ball(0.0, Y - 0.01, z, 0.042, 0.05, 0.026, '#1c1f22', HARD); for (let q = 0; q <= 8; q++) { const w = (q / 8 - 0.5) * 2.7; t.ball(0, Y + 0.0 + Math.cos(w) * 0.138, Math.sin(w) * 0.115, 0.017, 0.012, 0.018, '#1c1f22', SEWN); } break;
    case 'watch': dome('#2b3034', {}, 0.016); t.ring(0.006, Y + 0.022, 0, 0.105, 0.094, 0.017, '#1f2326', SEWN); break;
    case 'long': dome(hair, {}, 0.013); t.ball(-0.062, Y - 0.05, 0, 0.055, 0.15, 0.09, hair, STUFF); break;
    case 'kerchief': dome(hat, {}, 0.013); t.ball(-0.075, Y - 0.03, 0, 0.05, 0.08, 0.06, hat, STUFF); t.ring(0.006, Y + 0.02, 0, 0.103, 0.092, 0.013, shade(hat, 0.8), SEWN); break;
    case 'wide': dome(shade(hat, 0.85), {}, 0.014); brim(shade(hat, 0.68), 0.07); t.ring(0.006, Y + 0.036, 0, 0.108, 0.097, 0.013, trim, SEWN); break;
    default: if (r.chance(0.75)) { dome(hair, {}, 0.01); t.ball(-0.035, Y - 0.0, 0, 0.075, 0.085, 0.088, hair, STUFF); }
  }
}

const cache = new Map();
const ready = (s) => {
  // Only models with flip-up optics need the optional joint. The worker
  // still sends the ordinary head pose for static previews and callers.
  if(s.visor)for(let i=s.visor[0];i<s.visor[1];i++)s.arrays.skinIndex[4*i]=BONE_COUNT;
  return {body:solid(s.arrays),tip:s.tip,tall:s.tall,wide:s.wide,visor:s.visor,mounts:s.mounts || {}};
};

/**
 * Bodies are made by sculptor.js, on another thread: making one here stopped the picture for 50 ms on a fast
 * computer, every time somebody came into view. Without a second thread they are made here after all.
 */
let sculptor;
function hire() {
  if (sculptor !== undefined) return;
  sculptor = null;
  if (typeof Worker !== 'function') return;
  try { sculptor = new Worker(new URL('./sculptor.js', import.meta.url), { type: 'module' }); } catch { return; }
  // Whoever it belongs to may be gone, or it may be a new raid. Then there is nobody waiting for it.
  sculptor.onmessage = ({ data }) => { const w = cache.get(data.key); if (w && !w.body) Object.assign(w, ready(data)); };
  // No second thread after all. Nobody may be left waiting for a body that is not coming.
  sculptor.onerror = () => { sculptor.terminate(); sculptor = null; for (const [k, w] of cache) if (!w.body) cache.delete(k); };
}

/** Somebody's body, or null while it is being made. `now` waits for it. */
function geometry(look, me, now = false) {
  const key = `${me}${look.slice(1).join()}`, made = cache.get(key);
  if (made?.body) return made;
  if (now || !sculptor) { const g = made || {}; Object.assign(g, ready(shape(look, me))); cache.set(key, g); return g; }
  if (!made) { cache.set(key, {}); sculptor.postMessage({ key, look, me }); }
  return null;
}

/**
 * Somebody the server says you can see is drawn at once, always. Until their own body is made they
 * borrow one of these, which are the right KIND of person: that much has to be true from the first moment.
 */
const STAND_IN = {
  scav: [0, 'scav', 'shotgun-farm', null, null, null, null, 1, [], 11], contractor: [0, 'contractor', 'carbine-line', 'helm-liner', 'rig-scout', null, null, 1, [], 12],
  guard: [0, 'guard', 'carbine-line', 'helm-liner', 'rig-linesman', null, null, 1, [], 13],
};
const standIn = (look) => geometry(STAND_IN[shownKind(look)] || STAND_IN.guard, false, true);
/** Between raids. Nobody from the last one is ever drawn again. */
export function forgetPeople() {
  for (const g of cache.values()) g.body?.dispose();
  cache.clear();
}

let mats = null;
/** Before a raid, behind the loading screen. */
export function initPeople(lampFor) {
  hire();
  for (const look of Object.values(STAND_IN)) geometry(look, false);
  // Flat and opaque: blended, the overlapping boxes of one body would add up to a flare.
  const ghost = (c) => new THREE.MeshBasicMaterial({ color: c, depthFunc: THREE.GreaterDepth, depthWrite: false });
  mats = {
    /** One per floor: they stand in that floor's light. */
    body: lampFor.map((lamp) => surface(matte(), { lamp, fogged: false, rim: true })),
    sensed: new THREE.MeshBasicMaterial({ color: 0x8fa3b8, transparent: true, opacity: 0.3, depthTest: true, depthWrite: false }),
    ghostMe: ghost(0x24463a),
  };
}

const PLAIN = [0, 'scav', null, null, null, null, null, 1, [], 0];

// Two world headings let the shoulders follow small aim changes without
// spinning both boots. On a larger turn the leading foot steps, then the
// trailing foot catches up. Bound the twist on abrupt network corrections.
function pivot(turn, aim, dt) {
  const feet = turn.feet;
  if (!turn.ready) {
    feet[0] = feet[1] = aim;
    turn.ready = true;
    turn.lead = -1;
  }
  for (let k = 0; k < 2; k++) {
    feet[k] = aim + THREE.MathUtils.clamp(angleDelta(aim, feet[k]), -.62, .62);
  }
  if (turn.lead < 0) {
    const right = Math.abs(aim - feet[0]), left = Math.abs(aim - feet[1]);
    if (Math.max(right, left) > .32 || Math.abs(feet[0] - feet[1]) > .15) {
      turn.lead = right === left ? (aim > feet[0] ? 0 : 1) : right > left ? 0 : 1;
      turn.from = feet[turn.lead];
      turn.to = aim;
      turn.time = 0;
    }
  }
  turn.lift = 0;
  if (turn.lead >= 0) {
    const t = turn.time = Math.min(1, turn.time + dt / .165);
    const heading = turn.from + angleDelta(turn.from, turn.to) * t * t * (3 - 2 * t);
    feet[turn.lead] = aim + THREE.MathUtils.clamp(angleDelta(aim, heading), -.62, .62);
    turn.lift = 4 * t * (1 - t);
    if (t === 1) turn.lead = -1;
  }
  return (feet[0] + feet[1]) * .5 - aim;
}

// Both downed actors and ordinary crawlers arrive as PRONE in a remote
// snapshot. Drive the pull from interpolated displacement: a held snapshot
// can still have velocity, and sliding along a wall can be much slower.
const PULL = .34; // metres per support-arm pull, two pulls per knee cycle
function crawlStep(c, a, dt, enabled) {
  if (!enabled) { c.ready=false; c.amount=0; return; }
  const dx=a.x-c.x, dy=a.y-c.y, d=Math.hypot(dx,dy);
  const reset=!c.ready || c.floor!==a.z || dt>=.4 || d>Math.max(.075,dt*1.35);
  c.ready=true; c.x=a.x; c.y=a.y; c.floor=a.z;
  if (reset) {
    c.phase=c.amount=c.lift=c.forward=c.side=0;
    return;
  }
  const starting=c.amount<.01;
  c.amount=damp(c.amount,d>1e-6?1:0,18,dt);
  if(d<=1e-6)return;
  const old=c.phase%1, next=old+d/PULL;
  c.phase=(c.phase+d/PULL)%2;
  const u=c.phase%1, recover=Math.max(0,(u-.62)/.38);
  // Hold the palm over one spot for the pull. During recovery lift it
  // and reach towards the next contact, even if travel reverses.
  if(starting || next>=1) {
    c.plantX=a.x+(.31-u)*PULL*dx/d;
    c.plantY=a.y+(.31-u)*PULL*dy/d;
  }
  const mix=recover*recover*(3-2*recover);
  const x=(c.plantX-a.x)*(1-mix)+(1.31-u)*PULL*dx/d*mix;
  const y=(c.plantY-a.y)*(1-mix)+(1.31-u)*PULL*dy/d*mix;
  const cos=Math.cos(a.aim), sin=Math.sin(a.aim);
  c.forward=x*cos+y*sin;
  c.side=y*cos-x*sin;
  c.lift=Math.sin(Math.PI*recover);
}

export function makePerson(scene, look, { me = false, studio = null } = {}) {
  const root = new THREE.Group(), body = new THREE.Group(), bones = BIND.map(() => new THREE.Bone());
  const carry=carryMotion();
  const turn = {feet:[0, 0], ready:false};
  const travel = {ready:false}, ankle = new THREE.Vector3(), pelvisInverse = new THREE.Quaternion();
  const soleAngles = new THREE.Euler(), soleRotation = new THREE.Quaternion(), ankleRotation = new THREE.Quaternion();
  const [hips, chest, head, gun] = bones, legs = LEG.map((k) => bones.slice(k, k + 3));
  const rig={bones,hips,chest,head,gun,legs};
  root.add(body); body.add(hips, chest); chest.add(head, gun, ...bones.slice(10,14),bones[16],bones[17]); gun.add(bones[14],bones[15]);
  bones[16].add(bones[18]);
  bones[18].position.set(BIND[18][0],BIND[18][1]-1,BIND[18][2]);
  head.position.set(0.01, 0.45, 0); gun.position.set(0, 0.2, 0);
  legs.forEach(([thigh, shin, foot], k) => { thigh.position.z = k ? -HIP_Z : HIP_Z; hips.add(thigh); thigh.add(shin); shin.add(foot); shin.position.set(0, -THIGH, 0); foot.position.set(0, -SHIN, 0); });
  let visor, skeleton = new THREE.Skeleton(bones, BIND.map(([x, y, z]) => new THREE.Matrix4().makeTranslation(-x, -y, -z)));
  function hinge(){
    visor=new THREE.Bone();
    const [x,y]=opticPivot.map(mm=>mm*.001);
    visor.position.set(x-BIND[HEAD][0],y-BIND[HEAD][1],0);
    head.add(visor);
    const inverses=[...skeleton.boneInverses,new THREE.Matrix4().makeTranslation(-x,-y,0)];
    skeleton.dispose();
    skeleton=new THREE.Skeleton([...bones,visor],inverses);
  }
  scene.add(root);

  const butt=new THREE.Vector3();
  const p = {
    crawl:{ready:false,phase:0,amount:0},
    root, tools: [], look: null, tip: 0.8, walk: (look ? look[0] : 0) * 1.7, crouch: 0, prone: 0, fall: 0, kick: 0, legYaw: 0, lean: 0, z: -1, sensed: false, mesh: null, ghost: null, age: (look ? look[0] : 0) * 2.3,
  };

  // Trigger at ignition, never from the decaying recoil value. A fresh
  // round can arrive before the previous kick has settled.
  p.fire = (id,empty=false,kick=1) => {
    p.kick=kick;
    p.cycling={id,time:0,empty};
  };
  p.dress = (l) => {
    if (p.look === l && !p.waiting) return;
    if (p.look?.[2]!==l?.[2]) p.cycling=null;
    p.look = l;
    // Your own first body is made on the spot, before there is a picture. A change of clothes shows when it is ready.
    let g = studio ? ready(shape(l, me, true)) : geometry(l || PLAIN, me, me && !p.mesh);
    p.waiting = !g;
    if (!g) { if (p.mesh) return; g = standIn(l || PLAIN); }
    if (p.mesh) root.remove(p.mesh);
    if (p.ghost) root.remove(p.ghost);
    const id=(p.waiting ? STAND_IN[shownKind(l || PLAIN)] || STAND_IN.guard : l)?.[2];
    if(g.visor&&!visor)hinge();
    p.armBind=fittedArmLayout(id,lengths[id],g.mounts?.hold);
    p.animate=makeHands(bones,p.armBind);
    p.tip = g.tip; p.mounts = g.mounts || {};
    root.scale.set(SCALE * g.wide, SCALE * g.tall, SCALE * g.wide);
    const put = (mat, order) => { const m = new THREE.SkinnedMesh(g.body, mat); m.frustumCulled = false; m.renderOrder = order; m.bind(skeleton, new THREE.Matrix4()); root.add(m); return m; };
    p.mesh = put(studio || mats.body[0], 2); p.mesh.castShadow = p.mesh.receiveShadow = true;
    if (studio) return;
    if (me) p.ghost = put(mats.ghostMe, 1);
    p.z = -1;
  };
  p.look = undefined; p.dress(look || null);

  /** Bend a leg so that its ankle is `x` ahead of the hip and `y` below it, and its foot tips by `toe`. */
  const step = ([thigh, shin, foot], x, y, toe) => {
    const d = Math.min(THIGH + SHIN - 0.004, Math.max(0.2, Math.hypot(x, y))), knee = Math.acos((THIGH * THIGH + SHIN * SHIN - d * d) / (2 * THIGH * SHIN)), up = Math.acos((THIGH * THIGH + d * d - SHIN * SHIN) / (2 * THIGH * d));
    thigh.rotation.z = Math.atan2(x, y) + up; shin.rotation.z = knee - Math.PI; foot.rotation.z = -thigh.rotation.z - shin.rotation.z + toe;
  };

  /** Pose for this frame. a = { x, y, z, aim, vx, vy, stance, alive, perception } */
  p.update = (a, dt, extra = {}) => {
    if (p.waiting) p.dress(p.look);
    // Keep the last commanded position across partial snapshots. Studios
    // and older hosts without a switch initially show the lowered pose.
    if(visor){
      const state=visor.userData;
      if(a.nvg!=null)state.raised=!a.nvg;
      const target=state.raised?1:0;
      // Quarter-turn over 240 ms with eased end stops. Keep the travel
      // fraction per actor so a reversal stays continuous at any frame rate.
      state.travel=state.travel==null?target:state.travel+THREE.MathUtils.clamp(target-state.travel,-dt/.24,dt/.24);
      visor.rotation.z=Math.PI*.5*THREE.MathUtils.smoothstep(state.travel,0,1);
    }
    const climb=a.climb;
    root.position.set(a.x, a.z * FLOOR_H+(climb?.offset||0), a.y);
    root.rotation.y = -a.aim;
    p.age += dt;
    const sensed = a.perception === 1 && a.alive !== false;
    if (!studio && (p.z !== a.z || p.sensed !== sensed)) {
      p.z = a.z; p.sensed = sensed;
      p.mesh.material = sensed ? mats.sensed : mats.body[a.z] || mats.body[0]; p.mesh.castShadow = !sensed;
      if (p.ghost) p.ghost.visible = !sensed && a.alive !== false;
    }

    const crawl=p.crawl;
    crawlStep(crawl,a,dt,!studio && !climb && !sensed && a.alive!==false && a.stance===STANCE.PRONE);
    // A remote snapshot can hold its velocity while its position stalls.
    // Integrate rendered distance, ignoring warps and floor changes. Smooth
    // only the stance blend, never the distance a support foot must cancel.
    const walking = !studio && !climb && !sensed && a.alive !== false && a.stance !== STANCE.PRONE;
    let vx = a.vx || 0, vy = a.vy || 0;
    let speed = Math.hypot(vx, vy), distance = walking ? 0 : speed * dt;
    let continuous = false;
    if (walking && travel.ready && travel.floor === a.z && dt > 0 && dt < .25) {
      const dx = a.x - travel.x, dy = a.y - travel.y, d = Math.hypot(dx, dy);
      if (d <= Math.max(.08, dt * 7)) {
        continuous = true;
        distance = d;
        speed = damp(travel.speed, d / dt, 22, dt);
        // Use rendered velocity in m/s, not per-frame displacement. The
        // inertia rig needs the same speed on 30 Hz phones and 120 Hz PCs.
        // Keep the last heading during braking, decaying both components.
        const scale = speed / (d > 1e-6 ? d : travel.speed || 1);
        vx = (d > 1e-6 ? dx : travel.vx) * scale;
        vy = (d > 1e-6 ? dy : travel.vy) * scale;
      }
    }
    travel.ready = walking;
    travel.x = a.x; travel.y = a.y; travel.floor = a.z;
    travel.speed = speed; travel.vx = vx; travel.vy = vy;
    const go = Math.min(1, speed / 1.6);
    p.crouch = damp(p.crouch, a.stance === STANCE.STAND ? 0 : 1, 12, dt);
    p.prone = damp(p.prone, a.stance === STANCE.PRONE ? 1 : 0, 9, dt);
    p.kick = damp(p.kick, 0, 18, dt);

    // Legs go where you are going; the body goes where you are looking.
    let yaw = 0, back = 1;
    if (speed > 0.2) { yaw = angleDelta(a.aim, Math.atan2(vy, vx)); if (Math.abs(yaw) > 1.8) { yaw += yaw > 0 ? -Math.PI : Math.PI; back = -1; } }
    let facing=1;
    if(climb){
      yaw=angleDelta(a.aim,Math.atan2(climb.dy,climb.dx));
      if(Math.abs(yaw)>Math.PI/2){yaw+=yaw>0?-Math.PI:Math.PI;facing=-1;}
      p.legYaw=yaw;
    }else p.legYaw = damp(p.legYaw, yaw * (go > 0 ? 1 : 0), 10, dt);
    const action=sensed || a.alive===false ? null : a.gesture;
    const supported = walking && !action && p.prone < .025;
    const planted = supported && speed <= .02 && dt < .25
      && (turn.ready || Math.abs(p.legYaw) < .04);
    if (planted) p.legYaw = pivot(turn, a.aim, dt);
    else turn.ready = false;
    const stoop=bend(action)*(1-go)*(1-p.prone);
    // Begin and end a change of stance on soft knees. Gestures, stair
    // contacts and the distance-driven prone rig keep their own timing.
    const flex = supported ? damp(travel.flex ?? p.crouch,p.crouch,16,dt) : p.crouch;
    travel.flex = flex;
    // Keep the original upper-body timing and stride length. The delayed
    // knee bend and sideways weight transfer must not move the muzzle.
    const low = Math.max(p.crouch * (1 - p.prone),stoop*.86);
    const kneeFlex = supported ? flex * (1 - p.prone) : low;
    const run = Math.min(1, Math.max(0, (speed - 2.6) / 2.4)), reach = 0.21 + run * 0.13 - low * 0.04;
    // One stride covers the ground it appears to cover, so feet do not skate.
    // When movement stops between contacts, let the free boot settle
    // onto the nearer tread while the actor holds the exact same position.
    p.plant=climb ? damp(p.plant||0,speed<.02?1:0,21,dt) : 0;
    if(climb)p.walk=climb.t*Math.PI;
    else if(crawl.ready) p.walk=crawl.phase*Math.PI;
    else p.walk += distance / (reach * SCALE * 1.32) * back;
    // Walk over an extended support leg. Running instead compresses it
    // on landing and lifts the body during the interval between steps.
    const grounded = supported && speed > .02;
    const bob = Math.cos(p.walk * 2) * 0.018 * go * (grounded ? -1 + 3 * run : 1 + run), hipY = HIP_Y - (climb?.098:.012) - low * 0.33 - go * 0.018 - run * 0.03 + bob;
    // Transfer weight onto the planted leg. The pelvis leads the shoulders
    // slightly and settles over the feet as the stride shortens.
    const shift = Math.sin(p.walk) * go * (1 - p.prone);
    // When slowing, sit back into the crouch and transfer weight between
    // the two boots. A raised weapon damps this movement. Keep it off the
    // aim axis, and shift onto the supporting leg before a pivot.
    const brace = supported ? 1 - ease(.02,1.35,speed) : 0;
    const restLoad = brace ? .034 * brace * (1 - .68 * (p.shoulder || 0))
      * Math.sin(.94*p.age + .47*Math.sin(.63*p.age)) : 0;
    const weight = planted && turn.lift
      ? restLoad * (1-turn.lift) + (turn.lead ? 1 : -1) * turn.lift * .036
      : restLoad;
    const settle = (grounded ? .014 * go * (1 - kneeFlex) : 0) + .021*brace*(1-kneeFlex);
    hips.position.set(-.114*brace*kneeFlex, hipY + (low-kneeFlex)*.33 - settle, shift * .021 + weight);
    // Once horizontal, pelvis yaw would turn a strafe into a vertical
    // scissor. A crawler keeps the hips behind the shoulders instead.
    const stride = Math.cos(p.walk);
    hips.rotation.set(-shift * .038, -(p.legYaw + stride * go * .045 * back) * (1 - p.prone), 0);
    if (supported) pelvisInverse.copy(hips.quaternion).invert();
    legs.forEach((leg, k) => {
      leg[1].rotation.x=0;
      if (leg[2].rotation.x || leg[2].rotation.y) leg[2].rotation.set(0, 0, 0);
      if(climb && p.prone<.5){
        // One boot stays fixed at the tread centre. The other clears the
        // nose and lands two treads ahead. Reversing retraces this pose.
        const j=Math.floor(climb.t), progress=climb.t-j;
        const phase=progress+(Math.round(progress)-progress)*p.plant;
        const swing=k!==(j&1), u=phase*phase*(3-2*phase);
        const target=j+.5+(swing?2*u-1:0);
        const dx=(target-climb.t)*GOING*facing/root.scale.x;
        const ankle=Math.min(COUNT,j+(swing?Math.min(2,phase*3.3):1))*STEP;
        const clearance=swing?.065*Math.sin(Math.PI*phase):0;
        step(leg,dx,hipY-.055-(ankle+clearance-climb.height)/root.scale.y,0);
        leg[0].rotation.x=0;leg[0].rotation.y=0;
        return;
      }
      const side = k ? -1 : 1;
      const moving = supported ? THREE.MathUtils.clamp((speed-.02)/.70,0,1) : Math.min(1,speed/1.3);
      const still = 1 - moving;
      const bank = -side * (.025 + .024 * still + low * .055);
      if (supported) {
        // Use the same planted ankle targets from standing through a deep
        // crouch. During a turn each boot keeps its own world-space heading.
        const stance = k ? .119 : -.102;
        const heading = planted ? turn.feet[k] - a.aim : p.legYaw;
        let x = stance, y = .055, z = side * .149, toe = 0;
        if (grounded) {
          // Zero angle is mid-stance. Sweep linearly through the plant,
          // then swing back on a cubic matching both endpoint velocities.
          // Faster running needs a shorter time in contact with the ground.
          const angle = Math.atan2(side * stride, side * Math.sin(p.walk));
          const t = Math.abs(angle), limit = 1.12 - run * .42;
          const span = Math.PI - limit, u = Math.max(0, (t - limit) / span);
          const sweep = t - u*u*(3*limit + span - u*(2*limit));
          const lift = ease(0, 1, u);
          const roll = ease(.51 * limit, limit + .15, t);
          toe = ((angle > 0 ? .28 : -.47) * roll * (1-lift) - .31 * lift) * moving;
          // Rotate about the heel on landing and the toe on push-off.
          const end = toe > 0 ? -.078 : .172, sin = Math.sin(toe), cos = Math.cos(toe);
          x = Math.sign(angle) * sweep * reach * 1.32 * SCALE / root.scale.x * moving
            + stance * still + end * (1 - cos) - .055 * sin;
          y = .055 * cos - end * sin + (.094 + .13 * run) * lift * moving;
          z = z * still + (side * HIP_Z - bank * (HIP_Y - .055 - low * .33)) * moving;
        } else if (planted && turn.lead===k) y += turn.lift*.057;
        // Undo the pelvic sway and twist before solving the leg. The
        // planted ankle stays over its mark while the hips pass over it.
        const c = Math.cos(heading), s = Math.sin(heading);
        ankle.set(c*x-s*z-hips.position.x, y-hips.position.y, s*x+c*z-hips.position.z).applyQuaternion(pelvisInverse);
        ankle.z -= side * HIP_Z;
        const lateral = Math.atan2(-ankle.z, -ankle.y);
        // A long swing clears the ground rather than stretching the shin.
        const reachY = Math.sqrt(Math.max(0, (THIGH + SHIN - .005)**2 - ankle.x**2));
        step(leg, ankle.x, Math.min(reachY, Math.hypot(ankle.y, ankle.z)), toe);
        leg[0].rotation.x = lateral;
        leg[0].rotation.y = 0;
        // The knee may open sideways, but the boot rolls around its
        // contact edge in the direction of travel, never with the knee.
        soleAngles.set(0, -heading - side*.095*still, toe);
        soleRotation.setFromEuler(soleAngles);
        ankleRotation.multiplyQuaternions(leg[0].quaternion, leg[1].quaternion)
          .invert().multiply(pelvisInverse).multiply(soleRotation);
        leg[2].quaternion.copy(ankleRotation);
        return;
      }
      const c = side * stride, c2 = c * c;
      const sweep = c * (1.32 - c2 * (.16 + .16 * c2));
      const lift = Math.max(0, -side * Math.sin(p.walk));
      const roll = Math.max(0, (Math.abs(c) - .58) / .42);
      const toe = ((c > 0 ? .2 : -.30) * roll * (1 - lift) - lift * .42) * moving;
      const sole = .046 + (toe < 0 ? -.16 : .055) * toe;
      const rest = (k ? .1 : -.09) * (1 + low * 1.3);
      const x = sweep * reach * moving + rest * still;
      const y = hipY - sole - lift * (.085 + run * .13) * moving * (back > 0 ? 1 : .7);
      const tend=action?.part?.startsWith(k ? 'left' : 'right') ? stoop : 0;
      const liftBoot=action?.part?.endsWith('Foot') ? .23 : .08;
      step(leg, x+(.38-x)*tend, y-liftBoot*tend, toe);
      // Open the knees over the boots. Inward rotation used to cross
      // the ankles in a crouch and merge both legs at normal raid zoom.
      leg[0].rotation.x = bank;
      leg[0].rotation.y = -side * .09 * still;
    });

    const breath = Math.sin(p.age * 1.7) * (1 - go) * 0.5 + 0.5;
    p.lean = damp(p.lean, low * 0.3 + (speed > 0.2 ? Math.min(0.26, 0.05 + run * 0.2) * back : 0.045), 9, dt);
    chest.position.set(-low * 0.05, 1 - HIP_Y + hipY + breath * 0.009, shift * .014);
    chest.rotation.set(Math.sin(p.walk) * 0.03 * go, Math.sin(p.walk) * 0.07 * go * back, -p.lean);
    chest.rotation.z-=stoop*.41;
    // Roll the upper body around the waist. The rifle and arms inherit it.
    const peek=(a.peek || 0)*(1-p.prone);
    chest.position.z+=peek*.31;
    chest.rotation.x+=peek*1.12;
    head.rotation.set(0, -chest.rotation.y * 0.8, p.lean * 0.85 - 0.06); head.position.x = 0.01;
    head.rotation.x -= shift * .023;
    head.position.y = .45 - bob * .42;

    // Settle the shoulder before aiming. Ease the transition out of sprint
    // and roll the action toward the player for reloads.
    // A snapshot held at a corner may still report sprint. Settle the
    // rifle with the actual stop instead of freezing it across the chest.
    const running = a.sprinting ? (walking ? ease(.2,2.1,speed) : 1) : 0;
    p.carry = damp(p.carry || 0, running, 13, dt);
    p.shoulder = damp(p.shoulder || 0, extra.ads && !action && !extra.reload && !a.sprinting ? 1 : 0, 16, dt);

    const sprint=p.carry, sway=Math.sin(p.walk*2)*.018*go*(1-p.shoulder*.8);
    const hold=p.mounts.hold, pistol=hold?.style==='cup';
    const aim=p.shoulder*(1-p.prone);
    head.position.x+=aim*(pistol ? .034 : .057);
    head.position.z=aim*(pistol ? .003 : .029);
    head.position.y-=aim*(pistol ? .026 : hold?.scoped ? .048 : .067);
    head.rotation.x+=aim*(pistol ? .06 : .24);
    head.rotation.z-=aim*(pistol ? .057 : .124);
    chest.rotation.x+=sprint*Math.sin(p.walk)*.053;

    gun.rotation.set(0, sprint * (0.55 + Math.sin(p.walk) * 0.1) - chest.rotation.y, -(sprint * 0.5) + p.kick * 0.09 + p.lean + sway);
    gun.position.set(-p.kick*.073 - p.shoulder*.04, .2 + sway*.5 + p.shoulder*.11, -.025*p.shoulder);

    // Let the stock settle with the shoulder between steps. Never
    // turn the barrel away from the aim heading or offset the camera.
    gun.rotation.x += shift * (.042 + run * .044) * (1 - p.shoulder);
    if(hold && studio && !extra.ads){
      // Relaxed low ready. Keep the hands clear of chest pouches.
      gun.rotation.set(.04,pistol ? .12 : .235,pistol ? -.39 : -.35);
      if(pistol)gun.position.set(.113,.313,.013);
      else gun.position.set(.13,.319,.127).sub(butt.set(hold.stock,-.04,.05).applyQuaternion(gun.quaternion));
      // Drop the supporting shoulder and tip the head forward. The
      // stock, arms and clothing follow this shared chest transform.
      chest.rotation.z-=pistol ? .042 : .069;
      chest.rotation.x+=.038;
      chest.rotation.y+=.094;
      head.position.x+=.021;
      head.rotation.y-=.136;
      head.rotation.z+=.022;
    }else if(hold){
      // Use the model's butt pad as the pivot. Short stocks pull the
      // elbows back. A two-hand sidearm extends on the centre line.
      const ready=(1-sprint)*(1-p.prone);
      if(pistol){
        gun.position.x+=ready*.079+aim*.148;
        gun.position.y+=ready*.05+aim*.138;
        gun.position.z+=aim*.011;
      }else{
        butt.set(hold.stock,-.04,.05).applyQuaternion(gun.quaternion);
        gun.position.x+=ready*(.077-butt.x)+aim*.04;
        gun.position.y+=ready*(.052-butt.y)+aim*.004;
        gun.position.z+=ready*(.113-butt.z)+aim*.009;
      }
    }

    carry(p,a,dt,continuous && supported && !extra.reload && !p.fall && Math.abs(peek)<.01,vx,vy,chest,head,gun);
    body.rotation.set(0, 0, -p.prone * 1.42); body.position.set(-p.prone * 0.75, p.prone * 0.2, 0);
    if (p.prone > 0.02) {
      gun.rotation.z += p.prone * 1.36; gun.position.y += p.prone * 0.12; head.rotation.z += p.prone * 0.9;
      hips.position.z += .031 * Math.sin(p.walk) * crawl.amount * p.prone;
      // Brace one boot while the other knee draws up and out. The
      // supporting leg stays long, even when crawling across the aim.
      legs.forEach(([thigh, shin, foot], k) => {
        const side = k ? -1 : 1;
        const tuck = Math.max(0, side * Math.sin(p.walk)) * crawl.amount;
        const knee = tuck * .246 + (k ? .034 : 0);
        thigh.rotation.z += (.19 + knee - thigh.rotation.z) * p.prone;
        shin.rotation.z += (-.16 - knee * 2.45 + .43 * tuck * tuck - shin.rotation.z) * p.prone;
        foot.rotation.z += (-.9 - foot.rotation.z) * p.prone;
        // Fold the shin back under the leg as the knee comes out.
        // Without that opposite rotation the leg swings as one rigid rod.
        thigh.rotation.x += (-side * (.095 + knee * .7 + tuck * .60) - thigh.rotation.x) * p.prone;
        shin.rotation.x = side * tuck * 1.32 * p.prone;
        thigh.rotation.y *= 1 - p.prone;
      });
    }

    if (p.prone && action?.part && /Calf|Foot/.test(action.part)) {
      const leg=legs[action.part.startsWith('left') ? 1 : 0];
      leg[1].rotation.z-=2.12*bend(action)*p.prone;
    }

    if (a.alive === false) poseFall(p,a,dt,body,bones);
    else p.fall=0;
    // Seeing an already open slide restores the pose without a second shot.
    const id=p.look?.[2],remote=a.enemyGun || a.squadGun;
    if(p.enemyVisible && !a.enemyGun){p.cycling=null;p.kick=0;}
    p.enemyVisible=!!a.enemyGun;
    if(p.remoteLock && !remote && p.cycling?.empty)p.cycling=null;
    p.remoteLock=!!remote?.locked;
    if(remote && id?.startsWith('pistol-')){
      if(remote.locked && !p.cycling?.empty)p.cycling={id,time:1,empty:true};
      else if(!remote.locked && p.cycling?.empty)p.cycling=null;
    }
    if(p.cycling){
      const refilled=p.cycling.empty && a.weapon?.id===p.cycling.id && a.weapon.mag>0;
      if(refilled || a.alive===false || a.fallen || sensed || p.cycling.id!==p.look?.[2] ||
        (action && !['reload','shell'].includes(action.kind)))p.cycling=null;
      else p.cycling.time+=dt;
    }
    p.animate(p,action,p.mesh.material);
    if(!studio)reactToHit(p,a,dt,rig,speed);
  };

  const port=new THREE.Vector3();
  p.port = id => {
    if(id!==p.look?.[2] || p.waiting || !p.mounts?.port)return null;
    const pivot=p.mounts.pivot, socket=pivot?bones[14]:gun;
    socket.updateWorldMatrix(true,false);
    port.fromArray(pivot||p.mounts.port);
    if(pivot)port.y+=.024;
    return port.applyMatrix4(socket.matrixWorld);
  };
  p.muzzle = () => { gun.updateWorldMatrix(true, false); return gun.localToWorld(new THREE.Vector3(p.tip, 0.02, 0.05)); };
  /** Where the glass of the light or the laser is just now, or null without one. */
  p.lens = (slot) => { const m = p.mounts?.[slot]; if (!m) return null; gun.updateWorldMatrix(true, false); return gun.localToWorld(new THREE.Vector3(...m)); };
  p.remove = () => { scene.remove(root); skeleton.dispose(); };
  return p;
}
