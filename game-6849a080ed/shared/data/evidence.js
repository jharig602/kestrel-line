import { FINDS } from './fieldwork.js';
// Each player with the outstanding objective can collect one copy per raid.
// These objects can change hands or leave with a scavenger like ordinary loot.
export const EVIDENCE=[
  ['checkpoint','cinema','cabinet','reel','Last Screening','doc-tape','A damaged newsreel from Aurora Cinema.'],
  ['freight','foundry','toolbox','die','Wheel Stamp','l-seal','The die from Wheel Foundry.'],
  ['blackpine','payroll','cabinet','roster','Redacted Roster','doc-ledger','A list of night workers from Mill Payroll.'],
  ['resort','glasshouse','medbox','vial','Greenhouse Sample','l-saline','A vial from the Winter Garden.'],
  ['relay','weather','cabinet','chart','Pressure Chart','doc-order','An annotated chart from the Weather Lab.'],
  ['tunnels','winding','toolbox','keyway','Cage Key','l-wrench','A broken key from the Winding Room.'],
  ['blackpine','bunk','locker','portrait','Crew Photograph','doc-photo','A photo from Planting Crew.'],
  ['blackpine','seed','cabinet','seeds','Fir Seed Envelope','doc-manifest','The final packet in the Seed Bank.']
].map(([map,zone,kind,key,name,art,desc],i)=>({map,zone,kind,east:['die','chart'].includes(key),side:['portrait','seeds'].includes(key)?'scav':'contractor',id:'proof-'+key,name,art,desc,serial:i+1})).concat(FINDS);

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
