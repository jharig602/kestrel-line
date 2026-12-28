// Each player with the outstanding objective can collect one copy per raid.
// These objects can change hands or leave with a scavenger like ordinary loot.
export const EVIDENCE=[
  ['checkpoint','cinema','0.147.26','reel','Last Screening','doc-tape','A damaged newsreel from the cinema’s northwest filing cabinet.'],
  ['freight','foundry','0.100.72','die','Wheel Stamp','l-seal','The die from the northeast tool chest at Wheel Foundry.'],
  ['blackpine','payroll','0.160.59','roster','Redacted Roster','doc-ledger','A list of night workers from the northwest filing cabinet at Mill Payroll.'],
  ['resort','glasshouse','0.144.86','vial','Greenhouse Sample','l-saline','A vial from the medical box in the northwest of the Winter Garden.'],
  ['relay','weather','0.30.87','chart','Pressure Chart','doc-order','An annotated chart from the northeast cabinet in Weather Lab.'],
  ['tunnels','winding','0.38.94','keyway','Cage Key','l-wrench','A broken key from the northwest toolbox in the Winding Room.'],
  ['blackpine','bunk','0.39.141','portrait','Crew Photograph','doc-photo','A photo from the northwest locker at Planting Crew.'],
  ['blackpine','seed','0.131.147','seeds','Fir Seed Envelope','doc-manifest','The final packet in the northwest cabinet of the Seed Bank.']
].map(([map,zone,box,key,name,art,desc],i)=>({map,zone,box,id:'proof-'+key,name,art,desc,serial:i+1}));

// These records travel on a boss, not in a fixed container. Each player
// with an outstanding hand-in can recover one copy from the pockets.
export const BOSS_FILES = [
  {boss:'registrar',id:'proof-pass',name:'Counterfeit Night Pass',art:'doc-manifest',serial:21,
    desc:'A duplicate pass stamped for a train that never ran. Search the Registrar’s pockets at Kestrel Crossing.'},
  {boss:'concierge',id:'proof-room',name:'Room 217 Carbon',art:'doc-ledger',serial:22,
    desc:'A carbon slip with a list of children in place of a room charge. Search the Concierge’s pockets at the resort.'},
  {boss:'warden',id:'proof-signal',name:'Last Signal Strip',art:'doc-tape',serial:23,
    desc:'The strip from the last train out. Search the Tunnel Warden’s pockets underground.'},
];
