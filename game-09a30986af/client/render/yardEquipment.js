import {yardMonitor,hollowReed,fitter,sluice} from './yardHeadwear.js';
import {cableMitts,mechanic,feltBoots} from './yardWorkwear.js';
import {rapid,frostline,redoubt,keystone} from './yardCarriers.js';

// Preserve measured pickup extents in X, Z, Y order.
export const yardBounds={
  'wear-yard-monitor':[0.588,0.53716528,0.22],
  'wear-cable-mitts':[0.588,0.48027974,0.22],
  'wear-felt-patrol-boots':[0.80599999,0.64769202,0.22],
  'rig-redoubt':[0.77035445,0.71487445,0.36000001],
  'wear-fitter-goggles':[0.588,0.25283095,0.17315467],
  'wear-sluice-mask':[0.588,0.43699247,0.22],
  'wear-mechanic-wraps':[0.588,0.47322905,0.22],
  'bag-rapid':[0.46229443,0.67691439,0.36000001],
  'wear-hollow-reed-set':[0.588,0.53024662,0.22],
  'bag-frost':[0.60464382,0.93161863,0.36000001],
  'rig-keystone':[0.5615744,0.6389544,0.36000001]
};
export const yardBuilders={
  'wear-yard-monitor':yardMonitor,
  'wear-cable-mitts':cableMitts,
  'wear-felt-patrol-boots':feltBoots,
  'rig-redoubt':redoubt,
  'wear-fitter-goggles':fitter,
  'wear-sluice-mask':sluice,
  'wear-mechanic-wraps':mechanic,
  'bag-rapid':rapid,
  'wear-hollow-reed-set':hollowReed,
  'bag-frost':frostline,
  'rig-keystone':keystone
};
export const yardItem=id=>Object.hasOwn(yardBuilders,id);
