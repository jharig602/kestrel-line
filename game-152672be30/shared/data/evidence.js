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
