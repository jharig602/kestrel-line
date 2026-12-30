// Dedicated inventory portraits. Keep the fitted and dropped models independent.
// Each row is in atlas order, so new registry entries never shift old portraits.
const sheets = {
  glass: [
    'fit-busker-ring fit-ledger-dot fit-parade-reflex fit-pinpoint-glass fit-spindle-prism',
    'fit-slope-magnifier fit-sidetrack-canted-sight fit-twin-gate-scope fit-vantage-variable fit-timberline-variable',
    'fit-skylight-surveyor fit-lookout-long-glass fit-stove-can fit-pinecone-hush fit-spool-suppressor',
    'fit-vesper-tube fit-night-ferry-can fit-crown-brake fit-foundry-barrel-kit fit-wye-compensator',
    'fit-highline-barrel-kit fit-barrel-shroud fit-pivot-grip fit-skiff-palm-rest fit-forge-handguard'
  ],
  mounts: [
    'fit-canter-rail fit-sidecar-handstop fit-herringbone-wrap fit-crossbar-grip fit-static-bipod',
    'fit-longbridge-bipod fit-pylon-stock fit-cabin-pad fit-tailboard-stock fit-contour-rest',
    'fit-tackle-fold fit-reed-adjustable fit-railway-adjustable fit-shoulder-yoke fit-atlas-brace',
    'fit-fuchsia-line fit-bluebell-pointer fit-signal-red-dot fit-meadow-beam fit-sulfur-laser',
    'fit-barge-lamp fit-porthole-flood fit-carriage-torch fit-narrow-cut-light fit-whitecap-beam'
  ],
  signals: [
    'g-pebble g-scree g-ruby g-sapphire g-ochre',
    'g-arc g-kiln g-chatter g-whistler g-lark'
  ],
  outfit: [
    'rig-sorter rig-underpass rig-ferry rig-stoker rig-pathfinder',
    'rig-gantry rig-porcelain rig-redoubt rig-keystone rig-bulwark',
    'helm-brakeman helm-foundry helm-rivet helm-skylark helm-lock',
    'helm-flint helm-switchyard helm-bastion helm-tarn helm-warden',
    'bag-ticket bag-quiver bag-parcel bag-wader bag-climber'
  ],
  wardrobe: [
    'wear-whistle-earhooks wear-yard-monitor wear-hollow-reed-set wear-survey-phones wear-night-clerk-set',
    'wear-horizon-muffs wear-coal-scarf wear-frost-wrap wear-sluice-mask wear-ash-filter',
    'wear-drift-hood wear-cut-glasses wear-slate-shades wear-fitter-goggles wear-blast-visor',
    'wear-lampwick-mono wear-snowblind-twin wear-starling-array wear-parcel-gloves wear-cable-mitts',
    'wear-mechanic-wraps wear-courier-gloves wear-canvas-walkers wear-felt-patrol-boots wear-needle-soles'
  ],
  stores: [
    'bag-toolbox bag-frost bag-aid bag-rapid bag-portage',
    'rig-quay helm-patrol bag-courier box-magazine-file box-ordnance-drawer',
    'box-optician-latchbox box-archive-folio box-key-cabinet box-pantry-chest box-counting-safe',
    'box-relay-cabinet box-fitters-locker box-quartier-armoire box-long-gun-cupboard box-sealkeeper-vault',
    'med-cadet med-dawn aid-cinder-clot aid-stopline-gauze aid-harbor-clamp'
  ],
  trauma: [
    'aid-rigging-splint aid-wayfarer-sutures aid-canal-surgery-set aid-spine-rescue-kit',
    'aid-emergency-plasma aid-transit-trauma-pack aid-relay-aid-chest aid-bitterleaf-antibiotic',
    'aid-clinic-refill-kit aid-lantern-pain-ampoule aid-numbroot-tabs aid-bellrush-injector',
    'aid-long-haul-serum aid-second-wind-vial aid-triage-responder aid-line-medic-console'
  ],
  survey: [
    'tool-glass tool-range tool-sensor tool-camera',
    'tool-wedge tool-breach tool-marker tool-screen',
    'd-moth d-moth-strike d-badger d-badger-strike',
    'scout-skylark-recon-drone scout-bore-survey-rover aid-telescoping-brace'
  ]
};
// Visible width and height per cell avoid an extra canvas read during loading.
const sizes = {
  glass:[115,130,130,109,110,130,130,98,130,113,130,109,130,99,130,101,130,93,130,83,130,74,130,69,130,85,130,82,130,78,130,73,130,76,130,103,130,76,130,95,130,70,130,82,88,130,130,125,130,72],
  mounts:[130,109,113,130,130,74,88,130,130,65,130,55,130,48,130,59,130,53,130,61,130,45,130,57,130,62,130,63,130,69,130,86,130,87,130,83,130,82,130,79,130,86,130,87,130,86,130,83,130,78],
  signals:[95,129,96,129,72,129,80,129,68,129,65,129,88,129,92,129,71,129,42,129],
  outfit:[121,132,102,132,123,132,113,132,132,119,132,118,116,132,132,130,128,132,112,132,132,120,132,125,132,108,132,125,132,120,132,132,128,132,132,120,132,119,122,132,132,127,87,132,132,126,98,132,86,132],
  wardrobe:[107,132,119,132,117,132,120,132,125,132,118,132,125,132,132,124,132,131,132,124,99,132,132,75,132,67,132,82,131,132,132,96,132,113,132,108,132,122,132,120,132,112,132,131,132,95,124,132,132,93],
  stores:[127,132,97,132,127,132,125,132,92,132,132,123,128,132,112,132,128,132,132,109,132,130,132,86,129,132,132,129,123,132,132,103,132,103,108,132,132,125,130,132,132,106,132,111,132,126,132,106,132,102],
  trauma:[114,132,129,132,132,119,132,90,98,132,123,132,132,107,75,132,128,132,30,132,119,132,132,126,41,132,68,132,132,120,132,128],
  survey:[132,107,82,132,78,132,106,132,132,123,128,132,62,132,114,132,132,87,132,90,132,118,132,116,132,81,132,124,70,132]
};
export const gearTiles = new Map();
export const gearSheets = new Map();
for (const [name, rows] of Object.entries(sheets)) {
  const file = 'gear-' + name, columns = rows[0].split(' ').length;
  gearSheets.set(file, [columns * 144, rows.length * 144]);
  rows.forEach((row, j) => row.split(' ').forEach((id, i) => {
    const p=2*(j*columns+i);
    gearTiles.set(id, {file, x:i*144, y:j*144, w:sizes[name][p], h:sizes[name][p+1]});
  }));
}
// Waiting for a portrait of their own.
export const borrowed = { 'fit-nocturne-ir-laser': 'fit-meadow-beam', 'fit-umbral-ir-lamp': 'fit-porthole-flood' };
for (const [id, as] of Object.entries(borrowed)) gearTiles.set(id, gearTiles.get(as));
