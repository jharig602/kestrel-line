/**
 * What a body is made of: eighteen parts. DATA; the numbers are BODY_PARTS in tuning.js.
 *
 * Four down the middle and seven on each side. A `kind` is the part without its side, and it
 * is what has the rules. A `region` is what you would bandage in one go: an arm, a leg, the
 * trunk, the head and neck.
 */

export const PART = {
  HEAD: 'head', NECK: 'neck', THORAX: 'thorax', STOMACH: 'stomach',
  LEFT_SHOULDER: 'leftShoulder', LEFT_UPPER_ARM: 'leftUpperArm', LEFT_FOREARM: 'leftForearm', LEFT_HAND: 'leftHand',
  LEFT_THIGH: 'leftThigh', LEFT_CALF: 'leftCalf', LEFT_FOOT: 'leftFoot',
  RIGHT_SHOULDER: 'rightShoulder', RIGHT_UPPER_ARM: 'rightUpperArm', RIGHT_FOREARM: 'rightForearm', RIGHT_HAND: 'rightHand',
  RIGHT_THIGH: 'rightThigh', RIGHT_CALF: 'rightCalf', RIGHT_FOOT: 'rightFoot',
};

/** Ordered, because the wire format indexes by position. */
export const PARTS = Object.values(PART);

const KIND = Object.fromEntries(PARTS.map((p) => { const k = p.replace(/^(left|right)/, ''); return [p, k[0].toLowerCase() + k.slice(1)]; }));
const ARM = ['shoulder', 'upperArm', 'forearm', 'hand'], LEG = ['thigh', 'calf', 'foot'];
const REGION = Object.fromEntries(PARTS.map((p) => {
  const k = KIND[p], side = p.startsWith('left') ? 'left' : 'right';
  return [p, ARM.includes(k) ? `${side}Arm` : LEG.includes(k) ? `${side}Leg` : k === 'head' || k === 'neck' ? 'head' : 'trunk'];
}));
const NAME = { thorax: 'Chest', upperArm: 'upper arm' };

export const kindOf = (part) => KIND[part];
export const regionOf = (part) => REGION[part];
export const isLimb = (part) => REGION[part] !== 'head' && REGION[part] !== 'trunk';
/** Every part you could reach with the same bandage, this one first. */
export const sameRegion = (part) => [part, ...PARTS.filter((p) => p !== part && REGION[p] === REGION[part])];
export function partName(part) {
  const k = KIND[part];
  if (!k) return part;
  const n = NAME[k] || k, side = part.startsWith('left') ? 'Left ' : part.startsWith('right') ? 'Right ' : '';
  return side ? side + n : n[0].toUpperCase() + n.slice(1);
}
