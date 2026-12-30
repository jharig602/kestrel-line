import {bastion,warden,ash} from './bastionMasks.js';
import {nightClerk,survey,lampwick,snowblind,starling} from './bastionOptics.js';
import {bulwark,portage,courierGloves} from './bastionKit.js';

// Preserve measured pickup extents in X, Z, Y order.
export const bastionBounds={
  'helm-bastion':[0.45499441,0.46880201,0.31330139],
  'wear-night-clerk-set':[0.588,0.51693052,0.22],
  'wear-survey-phones':[0.588,0.5235039,0.22],
  'wear-courier-gloves':[0.588,0.46617836,0.22],
  'wear-ash-filter':[0.588,0.43699247,0.22],
  'wear-lampwick-mono':[0.80599999,0.72644359,0.22],
  'rig-bulwark':[0.7542944,0.84992445,0.36000001],
  'helm-warden':[0.45499441,0.50463444,0.36000001],
  'bag-portage':[0.70830381,0.95504445,0.36000001],
  'wear-snowblind-twin':[0.80599999,0.59567058,0.22],
  'wear-starling-array':[0.80599999,0.48263875,0.22]
};
export const bastionBuilders={
  'helm-bastion':bastion,
  'wear-night-clerk-set':nightClerk,
  'wear-survey-phones':survey,
  'wear-courier-gloves':courierGloves,
  'wear-ash-filter':ash,
  'wear-lampwick-mono':lampwick,
  'rig-bulwark':bulwark,
  'helm-warden':warden,
  'bag-portage':portage,
  'wear-snowblind-twin':snowblind,
  'wear-starling-array':starling
};
export const bastionItem=id=>Object.hasOwn(bastionBuilders,id);
