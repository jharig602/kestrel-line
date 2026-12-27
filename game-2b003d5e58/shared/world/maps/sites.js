// Ground-floor work sites, in final map coordinates after all extensions.
// [model, west, north, width, depth, blocks sight]. Keep a clear walk around
// each footprint. Gates on the original crossing are on existing walls.
const sites = {
  checkpoint: [
    ['saloon',18,30,4,2,true],
    ['tow',6,30,5,2,true],
    ['booth',39,54,2,2,true],
    ['latrine',46,62,1,1,true],
    ['concrete',31,50,3,1],
    ['bags',39,49,3,1],
    ['tyres',86,41,2,1],
    ['kiosk',141,48,2,1,true],
    ['news',135,48,1,1],
    ['bike',142,90,2,1],
    ['refuse',142,83,3,2],
    ['fruit',73,99,3,1],
    ['wreck',51,143,4,2,true],
  ],
  freight: [
    ['hoist',260,73,4,2,true],
    ['lobster',176,69,2,2],
    ['nets',189,24,3,1],
    ['skiff',206,89,4,2],
    ['cart',143,65,2,1],
    ['buoys',360,60,2,1],
    ['spools',119,71,3,2],
    ['bollards',377,62,2,1],
  ],
  mill: [
    ['forklift',52,71,3,2,true],
    ['reels',43,71,3,2],
    ['pulp',66,70,2,2],
    ['valves',143,88,3,1],
    ['skip',161,87,3,2],
    ['spare',123,88,2,1],
  ],
  blackpine: [
    ['pickup',144,85,5,2,true],
    ['saw',151,81,3,1],
    ['camp',74,114,2,2],
    ['coolbox',78,113,2,1],
    ['kayak',77,149,4,1],
    ['hives',39,113,3,1],
    ['sign',127,23,1,1],
  ],
  resort: [
    ['station',88,56,3,1],
    ['snowmobile',75,48,3,1],
    ['sled',107,57,3,1],
    ['bagsCart',37,36,2,1],
    ['grill',62,122,2,1],
    ['skiRack',95,48,2,1],
    ['chair',111,156,3,1],
    ['iceCart',150,49,2,1],
  ],
  quarry: [
    ['excavator',109,50,6,3,true],
    ['mixer',126,41,2,1],
    ['latrine',107,32,1,1,true],
    ['basin',109,32,1,1],
    ['pipes',66,49,4,2],
    ['compactor',68,44,2,1],
    ['blocks',126,38,3,1],
    ['wheelbarrow',122,40,2,1],
    ['tracks',51,69,3,2],
  ],
  relay: [
    ['antenna',112,26,2,2],
    ['battery',103,30,2,1],
    ['wind',32,102,1,1],
    ['diesel',129,92,3,2],
    ['beacons',113,101,2,1],
    ['stretcher',146,154,2,1],
  ],
  tunnels: [
    ['pump',61,52,3,1],
    ['hoses',69,52,2,1],
    ['bits',48,79,2,1],
    ['jacks',55,82,2,1],
    ['drill',43,84,3,1],
    ['trolley',100,56,3,1],
    ['masks',149,112,2,1],
  ],
};

export function placeSites(def) {
  for (const [kind,x,y,w,h,tall=false] of sites[def.id] || []) {
    const floor=def.floors[0];
    for (let j=y;j<y+h;j++) {
      const row=floor[j];
      if (row.slice(x,x+w)!=='.'.repeat(w)) throw Error('Occupied site '+def.id+' '+kind);
      floor[j]=row.slice(0,x)+(tall?'v':'o').repeat(w)+row.slice(x+w);
    }
    def.fittings.push({kind,x,y,z:0,w,h,tall,site:true});
  }
}
