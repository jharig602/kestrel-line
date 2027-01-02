/**
 * Jobs, and the story they carry.
 *
 * A quest is { id, from, name, after: [ids], level, text, goals, reward, done }. Goals:
 *   { do: 'kill', n, who?, map?, part?, weapon? (a calibre-free weapon type), far? }
 *   { do: 'give', n, item }              found in raid, handed over in the Bivouac
 *   { do: 'visit', map, zone }           stand there, then get out alive
 *   { do: 'extract', n, map?, via? }
 *   { do: 'search', n, map?, zone? }
 *   { do: 'cut' | 'restore', map, zone }  complete a local breaker action
 * and 'plant', 'hold', 'use', 'signal', 'spy' and 'leave', which are in fieldwork.js with the jobs that have them.
 */
const Q = (id, from, name, after, level, text, goals, reward, done) => ({ id, from, name, after, level, text, goals, reward, done });

import { BOSSES } from './threat.js';
import { districtJobs, NIGHT_LINE } from './districtJobs.js';
import { FINDS, KEYS, ERRANDS, applyFieldwork, siteOf } from './fieldwork.js';
import { applyArcs } from './arcs.js';
import { SHELF, STREAMERS } from '../items/streamers.js';

export const QUESTS = [
  // --- Vessel: the paperwork ------------------------------------------------------------
  Q('v1', 'vessel', 'Inventory Discrepancy', [], 1,
    'Train 217 left me four blank tickets. Search four containers at Kestrel Crossing, then make it out through an open exit. I stamp the last ticket when you walk back in.',
    [{ do: 'search', n: 4, map: 'checkpoint' }, { do: 'extract', n: 1, map: 'checkpoint' }],
    { money: 14000, xp: 500, rep: 1, items: [['545-standard', 60], ['med-tin', 1]] },
    'Eleven. Good. No, it is not good, four of them were empty in the photographs from before. Before we left.'),
  Q('v2', 'vessel', 'Unauthorised Personnel', ['v1'], 1,
    'There are persons on the premises without a pass. I do not blame them. Remove six Weasels, at any station on the Line.',
    [{ do: 'kill', n: 6, who: 'scav' }], { money: 18000, xp: 800, rep: 1, items: [['smg-cutter', 1], ['9mm-ball', 60]] },
    'Six. I have written them down as "departed". It seemed politest.'),
  Q('v3', 'vessel', 'Schedule B', ['v2'], 3,
    'A manifest. Schedule B. It lists what left on the lorries. Papers like that were kept in safes and filing cabinets. Find it, bring it home, and I can close the book.',
    [{ do: 'give', n: 1, item: 'doc-manifest' }], { money: 52000, xp: 1600, rep: 2, items: [['rifle-kestrel', 1], ['762-standard', 40]] },
    'Forty-one lorries, all empty. We drove nothing home, very carefully, in convoy. So what were the depots still full of, and who knew?'),
  Q('v4', 'vessel', 'The Same Signature', ['v3', 'c2'], 5,
    'The registry upstairs at the crossing kept a ledger. The Registrar keeps it now, and he will not lend it. Close his account, then bring me a page of that ledger. Try his pockets, or the safes and filing cabinets.',
    [{ do: 'kill', n: 1, who: 'boss', map: 'checkpoint' }, { do: 'give', n: 1, item: 'doc-ledger' }], { money: 120000, xp: 3400, rep: 3, items: [['762-ap', 40]] },
    'One signature. Both columns. I served eleven years beside that signature. I countersigned it.'),

  // --- Marchetti: the claim --------------------------------------------------------------
  Q('m1', 'marchetti', 'Proof of Loss', [], 1,
    'I assess things. To assess, I need examples. Bring me two Viper tags. Do not tell me how you came by them; I will only have to write it down.',
    [{ do: 'give', n: 2, item: 'l-tags' }], { money: 16000, xp: 700, rep: 1, items: [['rig-scout', 1]] },
    'Both insured by firms that dissolved the week before the withdrawal. Isn\'t that prudent.'),
  Q('m4', 'marchetti', 'Condition Report', [], 1,
    'The Transit Warehouse is covered up to a figure I would rather not say aloud. Walk through it. Open what is closed. Then come back and tell me it is all still there, or that it is not. I have both letters ready.',
    [{ do: 'visit', map: 'checkpoint', zone: 'warehouse' }, { do: 'search', n: 5, map: 'checkpoint' }], { money: 15000, xp: 650, rep: 1, items: [['bag-day', 1]] },
    'So. Emptied from the inside, by people with the keys. I will send the second letter.'),
  Q('m2', 'marchetti', 'Salvage Rights', ['m1'], 5,
    'The hotel had two watches and a painted icon in the claim. My client would like to be reimbursed. My client would also like the watches.',
    [{ do: 'give', n: 2, item: 'l-watch' }, { do: 'visit', map: 'resort', zone: 'lobby' }], { money: 38000, xp: 1200, rep: 2, items: [['helm-breaker', 1]] },
    'Thank you. The guest list is interesting, by the way. Six names, and I have paid out on none of them.'),
  Q('m3', 'marchetti', 'Six at Table', ['m2'], 5,
    'There is a photograph from that hotel. The Concierge has it, and an unreasonable number of friends. I will pay for the photograph. I will not pay for the friends.',
    [{ do: 'kill', n: 1, who: 'boss', map: 'resort' }, { do: 'give', n: 1, item: 'doc-photo' }], { money: 130000, xp: 3200, rep: 3, items: [['rig-quartermaster', 1]] },
    'Two generals, one from each side, sharing a cake. I shall file this very carefully somewhere nobody will ever look.'),

  // --- Ridgeway: the names ----------------------------------------------------------------
  Q('r1', 'ridgeway', 'House Calls', [], 1,
    'I am out of saline, out of patience, and nearly out of soap. Two bags of saline, from any medical box, and a bar of soap. Look in kitchens and washrooms.',
    [{ do: 'give', n: 2, item: 'l-saline' }, { do: 'give', n: 1, item: 'l-soap' }], { money: 11000, xp: 500, rep: 1, items: [['med-field', 1], ['med-tourniquet', 2]] },
    'Good. Now hold still, you are bleeding on my floor and pretending you are not.'),
  Q('r2', 'ridgeway', 'Bedside Manner', ['r1'], 2,
    'You keep getting shot in the leg. Learn from it: do it to somebody else. And then come home, which is the part people forget.',
    [{ do: 'kill', n: 3, part: 'leg' }, { do: 'extract', n: 2 }], { money: 24000, xp: 1100, rep: 1, items: [['med-surgery', 1], ['med-pills', 1]] },
    'My daughter\'s husband worked the pumps in the tunnels. Nobody ever told her anything. That is why I stayed, since you did not ask.'),
  Q('r3', 'ridgeway', 'Nineteen Names', ['r2'], 9,
    'There is a shift roll in the tunnels. The night crew signed in on the ninth day. The Warden sleeps on it. I want to know if his name is there.',
    [{ do: 'visit', map: 'tunnels', zone: 'pumps' }, { do: 'give', n: 1, item: 'doc-roll' }], { money: 110000, xp: 3200, rep: 3, items: [['med-stim', 2]] },
    'Line fourteen. His handwriting was always terrible. Thank you. Go away now, please. Come back tomorrow.'),

  // --- The Cousin: both sides ----------------------------------------------------------------
  Q('c1', 'cousin', 'A Small Errand', [], 1,
    'There is a hole in the fence at the crossing. Smuggler Cut. Go out that way once, so they remember your face. It costs a little. Everything does.',
    [{ do: 'extract', n: 1, map: 'checkpoint', via: 'smuggler-cut' }], { money: 22000, xp: 700, rep: 1, items: [['mod-reflex', 1]] },
    'They liked you. They said you looked frightened. That is good, frightened people pay on time.'),
  Q('c4', 'cousin', 'Unpaid Invoices', [], 1,
    'Two Vipers at the crossing owe me money. I have decided to forgive them. They should not be told. They should not, in general, be told anything any more.',
    [{ do: 'kill', n: 2, who: 'contractor', map: 'checkpoint' }], { money: 26000, xp: 900, rep: 1, items: [['mod-brake', 1]] },
    'Forgiven! I feel lighter. You should try it.'),
  Q('c2', 'cousin', 'Carbon Copy', ['c1'], 3,
    'An order, typed twice through one carbon. Two languages. It will be in a safe or a filing cabinet. Find me one and I will tell you a thing about it for free. For free! Write down the date.',
    [{ do: 'give', n: 1, item: 'doc-order' }], { money: 60000, xp: 1700, rep: 2, items: [['mod-can', 1]] },
    'Here is the thing: I sold them the typewriter.'),
  Q('c3', 'cousin', 'Quiet Work', ['c2'], 4,
    'Six Vipers have been asking about typewriters. Any map. From fifteen metres or further, please. I am sentimental about noise.',
    [{ do: 'kill', n: 6, who: 'contractor', far: 15 }], { money: 95000, xp: 2600, rep: 3, items: [['545-ap', 60]] },
    'Somebody hired all six, separately, on the same day. Somebody is worried. Isn\'t that lovely.'),

  // --- Halvard: the transmission ---------------------------------------------------------------
  Q('h1', 'halvard', 'Dead Air', [], 1,
    'My set is dying. Two lantern batteries and two coils of wire, from any rooms you go through. If it goes quiet I will not hear them start again.',
    [{ do: 'give', n: 2, item: 'l-battery' }, { do: 'give', n: 2, item: 'l-wires' }], { money: 12000, xp: 550, rep: 1, items: [['mod-brake', 1]] },
    'There. Listen. That hiss on the low band is not static, it is a carrier. Someone has left a transmitter on for all these years.'),
  Q('h2', 'halvard', 'Relay', ['h1'], 9,
    'The relay room in the tunnels. Stand in it. Tell me whether the lamps are lit. Then get out through a portal and do not run until you are outside.',
    [{ do: 'visit', map: 'tunnels', zone: 'comms' }, { do: 'extract', n: 1, map: 'tunnels' }], { money: 65000, xp: 2100, rep: 2, items: [['mod-scope', 1]] },
    'Lit. So it still has power, so somebody still pays the bill. I know who used to.'),
  Q('h3', 'halvard', 'They Are Staying', ['h2', 'v4', 'm3', 'r3', 'c3'], 9,
    'Forty seconds of tape, from Ridge Station. It will be in a safe or a filing cabinet somewhere on the Line. I need it back before the others hear it. You will hear it, I suppose. I cannot stop you. I only ask that you let me tell you first: they told me it would end the war.',
    [{ do: 'give', n: 1, item: 'doc-tape' }], { money: 400000, xp: 9000, rep: 5, items: [['l-kestrel', 1]] },
    'It is my voice. "They are staying." I said it on both frequencies, and both sides ran from each other. Nobody died that week. Then everybody came to loot the quiet. So. Now you know, and I am the only one who can say it is true. What is that worth to you?'),
  // Winter freight. Visits only settle on a successful extraction.
  Q('reel','vessel','The Last Screening',[],2,
    'Listen to the last ten feet of film. That rattle is a wheel I signed for. Get the reel out of Aurora Cinema at Kestrel Crossing.',
    [{do:'visit',map:'checkpoint',zone:'cinema'},{do:'give',item:'proof-reel'}],
    {money:11000,xp:510,rep:1,items:[['l-trailmix',1]]},
    'Freeze it there. That stamp on the wheel belongs to the foundry.'),
  Q('die','vessel','A Crooked Wheel',['reel','line01'],3,
    'The Wheel Foundry at Freight Yard kept a stamp for each casting. Bring me the die. I can match it to the wheel on that reel.',
    [{do:'visit',map:'freight',zone:'foundry'},{do:'give',item:'proof-die'}],
    {money:17000,xp:680,rep:1,items:[['mod-bark',1]]},
    'It says timber. The passenger train was booked as timber.'),
  Q('roster','vessel','Unpaid Wages',['die'],4,
    'Timber crews got paid twice that week. Find the second roster at Mill Payroll in Blackpine. The first one has my initials on it.',
    [{do:'visit',map:'blackpine',zone:'payroll'},{do:'give',item:'proof-roster'}],
    {money:18500,xp:790,rep:1,items:[['smg-wasp',1]]},
    'A whole work crew went missing. Their foreman signed for a delivery to the hotel.'),
  Q('vial','vessel','Under Glass',['roster','line02'],5,
    'The foreman sent a sealed sample to the Winter Garden at the hotel. Bring it back cold. Ridgeway has a tray waiting.',
    [{do:'visit',map:'resort',zone:'glasshouse'},{do:'give',item:'proof-vial'}],
    {money:24500,xp:980,rep:1,items:[['med-field',1]]},
    'That is summit snow in a sealed tube. Look at the date.'),
  Q('chart','vessel','A Clear Night',['vial','line05'],7,
    'The last pilot swore he could see the crossing lights from his cockpit. Find the pressure chart in the Weather Lab at Summit Relay.',
    [{do:'visit',map:'relay',zone:'weather'},{do:'give',item:'proof-chart'}],
    {money:33500,xp:1300,rep:1,items:[['carbine-spruce',1]]},
    'Clear all night. Someone sent them underground on purpose.'),
  Q('cage','vessel','The Last Shift',['chart','line07'],9,
    'The cage stopped between shifts. Bring the broken key back from the Winding Room and check the Refuge Chamber for survivors.',
    [{do:'visit',map:'tunnels',zone:'winding'},{do:'visit',map:'tunnels',zone:'refuge-b'},{do:'give',item:'proof-keyway'}],
    {money:62000,xp:2200,rep:2,items:[['rifle-heron',1]]},
    'They snapped it in the lock from the inside. They were keeping the soldiers out.'),
  // Each pair builds standing with one handler. The first two handlers
  // offer work by level alone, even before the first story report.
  Q('v-window','vessel','Window Number Four',[],2,
    'My clerk left a kettle boiling at the Weigh Station. Check his office too. He punched out twice that afternoon, which would be a first.',
    [{do:'visit',map:'checkpoint',zone:'inspection'},{do:'visit',map:'checkpoint',zone:'scale'}],
    {money:7800,xp:260,rep:1},'Two men shared that coat. I owe the second one six months of back pay.'),
  Q('v-pay','vessel','Back Pay',['v-window','line01'],3,
    'The mill collected wages for both of them. Check the Wage Office and look through the parcels at Ferry Post.',
    [{do:'visit',map:'mill',zone:'payroll'},{do:'visit',map:'mill',zone:'mail'}],
    {money:11200,xp:410,rep:2},'He sent it all home. You can put your name on my account.'),
  Q('r-linen','ridgeway','White Sheets',[],2,
    'A bedsheet hanging above a door means there is a patient inside. Check the isolation rooms at Kestrel Crossing and bring back a bar of soap.',
    [{do:'visit',map:'checkpoint',zone:'isolation'},{do:'give',item:'l-soap',n:1}],
    {money:8600,xp:300,rep:1,items:[['med-tin',1]]},'The stitches are mine. She walked out of there.'),
  Q('r-wash','ridgeway','The Laundry Run',['r-linen','line01'],3,
    'I need a clean route from the laundry to Flood Relief. Walk both ends in Millrace before I send a single patient.',
    [{do:'visit',map:'mill',zone:'laundry'},{do:'visit',map:'mill',zone:'clinic'}],
    {money:11800,xp:430,rep:2},'You can have the spare key to my dispensary. Figuratively.'),
  Q('m-clock','marchetti','One Minute Late',['line01'],3,
    'Four passengers filed identical claims for a missed train. Check the Waiting Room and Union Canteen in Freight Yard. Which clock stopped?',
    [{do:'visit',map:'freight',zone:'waiting'},{do:'visit',map:'freight',zone:'union'}],
    {money:12500,xp:420,rep:1},'Both. That makes the fifth claim quite interesting.'),
  Q('m-clockwork','marchetti','The Fifth Claim',['m-clock'],4,
    'Our fifth passenger signed at the Exchange Bank on the same morning. Check the bank and bring me a watch with a working second hand.',
    [{do:'visit',map:'checkpoint',zone:'bank'},{do:'give',item:'l-watch',n:1}],
    {money:18700,xp:650,rep:2},'One minute late again. I will keep you on retainer.'),
  Q('c-pips','cousin','Windfalls',['line01'],4,
    'Nobody guards an orchard in winter. At least nobody should. Walk the Old Orchard and follow the tracks down to the Boat Cellar at Blackpine.',
    [{do:'visit',map:'blackpine',zone:'orchard'},{do:'visit',map:'blackpine',zone:'boathouse'}],
    {money:13500,xp:495,rep:1},'Those barrels are for the hotel. I have a reservation.'),
  Q('c-table','cousin','A Table for One',['c-pips','line02'],5,
    'Go in through the hotel Kitchen and see what they keep in the cellar. I would like to know who else is on the guest list.',
    [{do:'visit',map:'resort',zone:'kitchen'},{do:'visit',map:'resort',zone:'wine'}],
    {money:22500,xp:760,rep:2},'I have added your name. Use the good entrance next time.'),
  Q('h-beacon','halvard','The Third Echo',['line02'],6,
    'The quarry answers every signal three times. Check the Survey Cabin and the Sump Pumps. Tell me what is still running.',
    [{do:'visit',map:'quarry',zone:'print'},{do:'visit',map:'quarry',zone:'pump-hall'}],
    {money:19500,xp:680,rep:1},'A weather beacon on a pump circuit. Someone wanted it to survive a power cut.'),
  Q('h-weather','halvard','Forecast for Yesterday',['h-beacon','line05'],7,
    'Last night I heard my own forecast from six winters ago. Check the Weather Lab and Antenna Workshop. Bring me a ceramic fuse.',
    [{do:'visit',map:'relay',zone:'weather'},{do:'visit',map:'relay',zone:'aerial'},{do:'give',item:'l-fuse',n:1}],
    {money:27400,xp:870,rep:2},'The forecast was wrong. The names of the missing were right. Keep the receiver.'),
  // Second shifts. No changes to the indexed goals of older saves.
  Q('pit-brake','vessel','The Last Cage',[],6,
    'A cage went up empty and came down heavier. Go to the Crusher Head at the quarry. Look for the winch gauge and sheave in toolboxes or crates, and the foreman’s hat in lockers or crates.',
    [{do:'visit',map:'quarry',zone:'winch'},{do:'give',item:'l-manometer',n:1,map:'quarry'},{do:'give',item:'l-sheave',n:1,map:'quarry'},{do:'give',item:'l-pitcap',n:1,map:'quarry'}],
    {money:31000,xp:1300,rep:2,items:[['carbine-rook',1],['300-ball',36]]},
    'They hung a second floor under the cage. I wondered where the ore was going.'),
  Q('pit-assay','marchetti','Written Off',[],6,
    'The quarry reported a total loss. Check the assay office. Walk through it, search the quarry’s cabinets or safes for a copper sample, and its cabinets or toolboxes for the emergency switch.',
    [{do:'give',item:'l-copper',n:1,map:'quarry'},{do:'give',item:'l-cutout',n:1,map:'quarry'},{do:'visit',map:'quarry',zone:'assay'}],
    {money:37500,xp:1150,rep:2,items:[['revolver-torch',1],['357-flat',25]]},
    'Copper. Enough of it to pay every man twice. Nobody paid them once.'),
  Q('alpine-cord','ridgeway','Outside the Flags',[],6,
    'Someone left the resort trail in a whiteout. Search crates or lockers for goggles, toolboxes or crates for a beacon, and medical boxes or lockers for a striped scarf. Then walk the Slalom Run at the hotel.',
    [{do:'give',item:'l-visor',n:1,map:'resort'},{do:'give',item:'l-beacon',n:1,map:'resort'},{do:'give',item:'l-scarf',n:1,map:'resort'},{do:'visit',map:'resort',zone:'slalom'}],
    {money:32000,xp:1420,rep:2,items:[['shotgun-boar',1],['12g-slug',18]]},
    'He walked out three days later. I still owe him that scarf.'),
  Q('alpine-room','cousin','A Room Without a Door',[],7,
    'There is a room at the resort with no door and no bill. Check the suite, then look in cabinets and safes for a green fob and a blue perfume bottle.',
    [{do:'give',item:'l-fob',n:1,map:'resort'},{do:'give',item:'l-scent',n:1,map:'resort'},{do:'visit',map:'resort',zone:'suite'}],
    {money:42000,xp:1340,rep:2,items:[['smg-spur',1],['45-hp',44]]},
    'My mother wore that scent. Keep the gun. I need a minute.'),
  Q('radio-loop','halvard','A Voice on Side B',[],7,
    'Someone is reading names on the relay again. Get me a tape from a cabinet or locker and a scanner from an ammo box or crate. Search four containers while you are up there.',
    [{do:'give',item:'l-cassette',n:1,map:'relay'},{do:'give',item:'l-scanner',n:1,map:'relay'},{do:'search',map:'relay',n:4}],
    {money:37000,xp:1480,rep:2,items:[['smg-kite',1],['10mm-core',52]]},
    'Listen to what happens when he reaches the end of the list. Someone answers.'),
  Q('radio-answer','halvard','Open Channel',['radio-loop'],8,
    'Time to answer. Check the On Air Studio on the fourth floor at Summit Relay. Try the studio for a headset and the gallery below for a tube. Look for a microphone in a safe or cabinet.',
    [{do:'visit',map:'relay',zone:'broadcast-level-4'},{do:'give',item:'l-studio',n:1,map:'relay'},{do:'give',item:'l-triode',n:1,map:'relay'},{do:'give',item:'l-headset',n:1,map:'relay'}],
    {money:48000,xp:1850,rep:2,items:[['carbine-basin',1],['300-core',56],['mod-mantle',1]]},
    'Four people came back on the air. Three of them asked for you by name.'),
  Q('sump-light','ridgeway','A Light Below',['alpine-cord'],9,
    'Rescue crews went into the tunnels and their lamps are still lit. Go down to The Sump. Then find a breather in medical boxes or lockers, a lamp in crates or safes and rope in lockers or ammo boxes.',
    [{do:'visit',map:'tunnels',zone:'sump'},{do:'give',item:'l-rescuer',n:1,map:'tunnels'},{do:'give',item:'l-pitlamp',n:1,map:'tunnels'},{do:'give',item:'l-lanyard',n:1,map:'tunnels'}],
    {money:52000,xp:2100,rep:2,items:[['rifle-ash',1],['338-match',18]]},
    'See these knots? They were counting junctions on their way out.'),
  Q('sump-gates','vessel','Head of Water',['pit-brake'],10,
    'All that copper left through the old sluice. Look for the handwheel and spanner in tunnel crates and toolboxes. Walk the pump hall and the sluice, then come back up.',
    [{do:'give',item:'l-wheel',n:1,map:'tunnels'},{do:'give',item:'l-spanner',n:1,map:'tunnels'},{do:'visit',map:'tunnels',zone:'pump-hall'},{do:'visit',map:'tunnels',zone:'sluice'}],
    {money:64000,xp:2550,rep:3,items:[['rifle-hail',1],['556-tip',50]]},
    'Dry stone under the gates for the first time in years. There are wheel marks all the way to the border.'),
];

// Keep every established ID and its indexed goals. Older saves may have
// reported a later chapter out of order. Keep those reports and offer only
// the first unfinished chapter, without repeating any reward.
const chapter = (id,from,name,level,text,goals,reward,done) =>
  Q(id,from,name,[],level,text,goals,reward,done);
export const STORY = [
  chapter('line01','vessel','Return to Sender',1,
    'Follow the mail run to the Parcel Office at Kestrel Crossing. Search three containers anywhere at the crossing. The last letter left here was addressed to me.',
    [{do:'visit',map:'checkpoint',zone:'mail'},{do:'search',map:'checkpoint',n:3}],
    {money:9500,xp:350,rep:1,items:[['smg-pipit',1],['9mm-ball',36]]},
    'A bag full of letters addressed to the freight yard. The postman was delivering a warning.'),
  chapter('line02','vessel','Second Shift',3,
    'Those letters were addressed to the night crew. Find the Dispatch Office and the Engine Shed. The foreman used to walk that route at dusk and write down every engine number.',
    [{do:'visit',map:'freight',zone:'dispatch'},{do:'visit',map:'freight',zone:'depot'}],
    {money:16500,xp:650,rep:1,items:[['key-bond',1],['545-standard',24]]},
    'Engine 217 ran twice that night. One run to the mill, one back. Take this key. We will need the bond store later.'),
  chapter('mill-bell','vessel','The Silent Shift',3,
    'The paper mill blew its whistle at six every morning. On the last morning it blew twice. Look in Paper Machine Hall, then take the stairs down to Sluice Control and see who opened the gates.',
    [{do:'visit',map:'mill',zone:'mill'},{do:'visit',map:'mill',zone:'sluice'}],
    {money:15500,xp:570,rep:1,items:[['l-water',2]]},
    'A wedge under the lever. They flooded their own mill to keep the bridge standing.'),
  chapter('line-slip','vessel','The Second Postmark',3,
    'The wedge was cut from a rubber stamp. Get back to Kestrel Crossing. Take the stairs at Print Works to the fourth-floor Print Archive. Compare the stamp with the replacement order at the Telegraph Office.',
    [{do:'visit',map:'checkpoint',zone:'print-level-4'},{do:'visit',map:'checkpoint',zone:'stationer'}],
    {money:12900,xp:490,rep:1,items:[['med-tin',1]]},
    'Two sets of dies, both numbered 217. Take that key back to the bond store at Freight.'),
  chapter('line03','vessel','Customs Stamp',3,
    'One lead freight seal, tucked into a toolbox or a crate, is worth more to me than the whole train. Find me one, and look in at the Bonded Store at Freight Yard. I can trace the consignment back to its sender.',
    [{do:'give',item:'l-seal',n:1},{do:'visit',map:'freight',zone:'bond'}],
    {money:22000,xp:900,rep:1,items:[['carbine-rime',1],['545-standard',36]]},
    'Medical supplies, marked for demolition. A curious choice of paperwork.'),
  chapter('pine-watch','vessel','Smoke Signals',4,
    'The ranger called in smoke at the sawmill. Walk up to Fire Watch and check the mill floor before the whole reserve goes up.',
    [{do:'visit',map:'blackpine',zone:'watch'},{do:'visit',map:'blackpine',zone:'mill'}],
    {money:17000,xp:630,rep:1,items:[['l-water',2]]},
    'No fire. Someone was burning the payroll books.'),
  chapter('line04','ridgeway','The Night Nurse',4,
    'The names missing from the payroll turn up on a nursing rota. The rail clinic on the south side kept emergency stocks after the last rota ended. Look through the yard and make sure someone could still work there.',
    [{do:'visit',map:'freight',zone:'clinic'},{do:'search',map:'freight',n:5}],
    {money:12500,xp:460,rep:1,items:[['med-tin',1],['med-splint',1]]},
    'The nurse kept working. No wages, no train home, no patients on the books.'),
  chapter('line05','ridgeway','Lost Property',5,
    'A hotel porter described an entire ward in the Ski Annex. Visit it and the Rental Shop. Look for the space where the stretchers used to be.',
    [{do:'visit',map:'resort',zone:'annex'},{do:'visit',map:'resort',zone:'rental'}],
    {money:31000,xp:1200,rep:1,items:[['shotgun-bell',1],['12g-buck',16]]},
    'They made the stretchers out of skis. Clever. Awful, but clever.'),
  chapter('line-pit','ridgeway','The Air Below',6,
    'The stretchers went down to Redwater on the ore trucks. Check the Dust Clinic, then go below the quarry to the Pressure Locks. Someone ran an oxygen line through there.',
    [{do:'visit',map:'quarry',zone:'ward'},{do:'visit',map:'quarry',zone:'seals'}],
    {money:26900,xp:1080,rep:1,items:[['med-field',1],['med-splint',1]]},
    'So they could breathe under the hill. The relay code is scratched into the pump. Vessel will know it.'),
  chapter('line06','vessel','The Quiet Frequency',7,
    'The code on the pump and the seals both point to a transmitter at Summit Relay. Bring a ceramic fuse from the field and check the Battery House.',
    [{do:'give',item:'l-fuse',n:1},{do:'visit',map:'relay',zone:'batteries'}],
    {money:36500,xp:1550,rep:2,items:[['key-relay',1],['carbine-switch',1],['545-standard',40]]},
    'The light came on. A woman is reading a list of times. I know that timetable.'),
  chapter('line07','vessel','The Midnight Service',7,
    'Visit the Tape Library and the Monitoring Room upstairs in Broadcast Hall. The freight train is still running on the radio, five minutes late as usual.',
    [{do:'visit',map:'relay',zone:'records'},{do:'visit',map:'relay',zone:'broadcast-level-3'},{do:'search',map:'relay',n:6}],
    {money:47000,xp:1950,rep:2,items:[['rifle-signal',1],['762-standard',30]]},
    'It is a roll call. Each stop is a name. The nurse got nearly everyone home.'),
  chapter('line08','ridgeway','Last Carriage',9,
    'Nearly everyone. Someone stayed in the Cable Bypass to keep the signal alive. Go there. Come back and tell me what to write on the memorial.',
    [{do:'visit',map:'tunnels',zone:'bypass'},{do:'search',map:'tunnels',n:5}],
    {money:85500,xp:3200,rep:2,items:[['l-whistle',1],['med-surgery',1]]},
    'A postman. I should have guessed. His name goes first. There is a letter here for someone at Kestrel Crossing.'),
  chapter('line-home','vessel','Delivered by Hand',9,
    'We spent all winter following that postman. His last letter has no address, just a drawing of the crossing. Walk his last round for him, from the Guard Post to the Parcel Office. I will wait here.',
    [{do:'visit',map:'checkpoint',zone:'post'},{do:'visit',map:'checkpoint',zone:'mail'}],
    {money:78500,xp:2500,rep:2,items:[['rifle-signal',1],['762-ap',24]]},
    'The letter was for me. A list of the people we were told never made it out, each in their own handwriting. Tonight the board says Train 217 arrived on time.'),
];
STORY.forEach((q,i)=>{
  q.chapter=i+1;
  q.after=STORY.slice(0,i).map(step=>step.id);
});
QUESTS.push(...STORY,...NIGHT_LINE);
export { NIGHT_LINE };


/** Who scavengers answer to. Not a handler: there is nothing to buy, and only a scavenger ever meets them. */
export const MAREN = { id: 'maren', name: 'Maren', was: 'Cook at the old canteen', colour: '#b9783f' };
/** The last job there is, and the one that wants a keepsake from everybody. */
export const GUESTS = 's13', ENCORE = 's14';
const S = (...a) => ({ ...Q(...a), side: 'scav' });

/** Jobs for a scavenger. Only what is done in a borrowed coat counts towards them, and they never lead to the other story. */
export const SCAV_QUESTS = [
  S('s1', 'maren', 'Bring the Coat Back', [], 1,
    'That coat belonged to a brakeman. Go out as a Weasel, on any map, and bring it back through an open exit. Stay inside the markings until the count runs out, then I can stop worrying.',
    [{ do: 'extract', n: 1 }], { money: 6000, xp: 260, rep: 1, items: [['l-tin', 2], ['l-water', 1]] },
    'There. One coat, one of you. You would be surprised how rarely that adds up.'),
  S('mill-loaf','maren','Bread by Boat',['s1'],3,
    'They used to tie a loaf to every door above the waterline. See if the Bread Kitchen still stands, then check the landing at Ferry Post.',
    [{do:'visit',map:'mill',zone:'bakehouse'},{do:'visit',map:'mill',zone:'mail'}],
    {money:11000,xp:430,rep:1,items:[['l-tin',2]]},
    'A week after the roads went under, the baker was still making deliveries.'),
  S('pine-seed','maren','Next Spring',['s1'],4,
    'We planted the west slope by hand. Find the Seed Bank and get back out of Blackpine. I need to know if there is still a roof on it.',
    [{do:'visit',map:'blackpine',zone:'seed'},{do:'extract',map:'blackpine',n:1}],
    {money:12500,xp:480,rep:1,items:[['l-tin',2]]},
    'I kept the keys. Come spring, we plant again.'),
  S('planting','maren','Count the Faces',['s1'],4,
    'There’s a crew photograph at Planting Crew in Blackpine. My brother is in it. Put it inside your coat. The rain will take his face off.',
    [{do:'visit',map:'blackpine',zone:'bunk'},{do:'give',item:'proof-portrait'}],
    {money:13500,xp:510,rep:1,items:[['l-pinetea',1]]},
    'Third from the left. Still wearing my scarf.'),
  S('sapling','maren','A Forest for Tomorrow',['planting'],4,
    'My brother planted the first row of that orchard. Bring me the envelope from the Seed Bank and check the old trees on your way out.',
    [{do:'visit',map:'blackpine',zone:'seed'},{do:'visit',map:'blackpine',zone:'orchard'},{do:'give',item:'proof-seeds'}],
    {money:19500,xp:730,rep:1,items:[['bag-line',1]]},
    'There are enough seeds here to put the hill back together.'),
  S('s2', 'maren', 'Something Hot', ['s1'], 1,
    'Forty people eat here. The army left us eleven thousand tins and the wrong key. Bring me two tins of stew that will open, and matches that will light. Look in kitchens and lockers, anywhere on the Line.',
    [{ do: 'give', n: 2, item: 'l-tin' }, { do: 'give', n: 1, item: 'l-matches' }], { money: 7500, xp: 320, rep: 1, items: [['med-tin', 1], ['12g-buck', 16]] },
    'Stew again. Nobody complains. I listen very carefully for it, and nobody does.'),
  S('s3', 'maren', 'Finders', ['s1'], 1,
    'They say we steal. We lived here when it was put there. Open what is shut and look inside, nine boxes or cupboards on any map, and do not hurry. Hurrying is what thieves do.',
    [{ do: 'search', n: 9 }], { money: 9000, xp: 420, rep: 1, items: [['bag-day', 1]] },
    'My mother cleaned those offices for thirty years. She knew what was in every drawer. She would have saved you the trouble.'),
  S('s4', 'maren', 'Canteen Hours', ['s2'], 3,
    'My old kitchen is in the freight yard. Go and stand in it for me. I want to know whether the clock over the hatch is still going.',
    [{ do: 'visit', map: 'freight', zone: 'union' }, { do: 'extract', n: 1, map: 'freight' }], { money: 11000, xp: 520, rep: 1, items: [['shotgun-drover', 1], ['12g-buck', 16]] },
    'Stopped at ten past nine. That is when the lorries came. We had soup on. We left it on.'),
  S('s5', 'maren', 'No Trespassing', ['s3'], 2,
    'The ones in matching clothes shot Anton for a lantern. He had not lit it. Two Vipers would be fair, wherever you meet them. I am not asking for more than fair.',
    [{ do: 'kill', n: 2, who: 'contractor' }], { money: 16000, xp: 750, rep: 1, items: [['rig-scout', 1]] },
    'Fair, then. I do not feel better. I did not expect to. Eat something.'),
  S('s6', 'maren', 'Small Hands', ['s4'], 3,
    'There are six children at the end table who all say they are not cold. Two pairs of mittens, from lockers and bedrooms. And cocoa, from a kitchen, so that they have a reason to take them off.',
    [{ do: 'give', n: 2, item: 'l-mittens' }, { do: 'give', n: 1, item: 'l-cocoa' }], { money: 12500, xp: 650, rep: 2, items: [['med-field', 1]] },
    'One of them asked if you were a soldier. I said no, you were from here. I hope that is all right.'),
  S('s7', 'maren', 'The Way We Always Went', ['s5'], 2,
    'There is a gap in the fence at the crossing. Vipers pay to use it. You do not, you are with me. Go out that way, so that they know the coat.',
    [{ do: 'extract', n: 1, map: 'checkpoint', via: 'smuggler-cut' }, { do: 'search', n: 4, map: 'checkpoint' }], { money: 18000, xp: 800, rep: 1, items: [['carbine-marker', 1], ['545-standard', 40]] },
    'My brother cut that fence. For courting, not for smuggling. It was a great disappointment to the police.'),
  S('s8', 'maren', 'Service Entrance', ['s6'], 5,
    'The hotel owes nineteen of us our last month. Go in by the kitchen, like staff, and see the Restaurant while you are at it. Whatever is loose is wages.',
    [{ do: 'visit', map: 'resort', zone: 'kitchen' }, { do: 'visit', map: 'resort', zone: 'restaurant' }, { do: 'search', n: 5, map: 'resort' }], { money: 28000, xp: 1200, rep: 1, items: [['rig-linesman', 1]] },
    'Paid in full. I have crossed all nineteen off. Four of them were here to see me do it.'),
  S('s9', 'maren', 'From a Distance', ['s7'], 3,
    'They are bringing better guns this winter. So do not stand close to them. Four Vipers, from twelve metres or more, and then come home and say nothing about it at the table.',
    [{ do: 'kill', n: 4, who: 'contractor', far: 12 }], { money: 32000, xp: 1400, rep: 1, items: [['rifle-kestrel', 1], ['762-standard', 30]] },
    'You said nothing about it at the table. Everybody noticed.'),
  S('s10', 'maren', 'Night Shift', ['s8'], 7,
    'Somebody is keeping house at the relay. We see the smoke. Look in at the Night Quarters and the Aid Station. If the beds are made, they are one of ours.',
    [{ do: 'visit', map: 'relay', zone: 'dorm' }, { do: 'visit', map: 'relay', zone: 'aid' }], { money: 38000, xp: 1700, rep: 2, items: [['helm-breaker', 1]] },
    'Hospital corners! That is a railway nurse, or I never met one. Leave her be. Leave her a tin, next time.'),
  S('s11', 'maren', 'Under the Hill', ['s9', 's10'], 9,
    'When the shelling started we took everybody into the caverns. A hundred and six. I counted them in and I have never been back to count what we left. Both caverns. Take your time.',
    [{ do: 'visit', map: 'tunnels', zone: 'north-cave' }, { do: 'visit', map: 'tunnels', zone: 'south-cave' }], { money: 60000, xp: 2600, rep: 2, items: [['med-surgery', 1], ['med-stim', 1]] },
    'A pram, eleven blankets and somebody\'s good shoes. Yes. That is right. Those were mine, the shoes.'),
  S('s12', 'maren', 'A Long Table', ['s11'], 9,
    'We are going to have a dinner. A real one, sitting down, all at once. I need two tins of real coffee, and a bottle of brandy for the ones who will cry. Kitchens and lockers, the hotel above all. And I need you to come home alive five more times, because I have already laid you a place.',
    [{ do: 'give', n: 2, item: 'l-coffee' }, { do: 'give', n: 1, item: 'l-brandy' }, { do: 'extract', n: 5 }], { money: 110000, xp: 5200, rep: 4, items: [['rig-quartermaster', 1], ['l-icon', 1]] },
    'Everybody came. The clock over the hatch is going again, did you see? Ten past nine, and nobody had to leave.'),
  S('night-mail','maren','Return Post',[],6,
    'My mail used to arrive by pipe. At Freight Yard, check lockers or toolboxes for a punch and cabinets or crates for a mail capsule. Then walk through the Sorting Hall.',
    [{do:'give',item:'l-punch',n:1,map:'freight'},{do:'give',item:'l-capsule',n:1,map:'freight'},{do:'visit',map:'freight',zone:'sorting'}],
    {money:26000,xp:1150,rep:1,items:[['revolver-bison',1],['357-jacket',28]]},
    'A receipt for a seat on the night train. I paid for that seat ten years ago.'),
  S('night-guard','maren','All Aboard',['night-mail'],8,
    'Find my train at Freight Yard. Check lockers or crates for a red lamp, toolboxes or ammo boxes for a bonded padlock and cabinets or safes for the manifest. Get out alive.',
    [{do:'give',item:'l-bondlock',n:1,map:'freight'},{do:'give',item:'l-manifest',n:1,map:'freight'},{do:'give',item:'l-redlamp',n:1,map:'freight'},{do:'extract',map:'freight',n:1}],
    {money:47000,xp:1750,rep:2,items:[['rifle-rampart',1],['762-ap',28]]},
    'Look at the passenger list. They kept a seat open for every one of us.'),
  S(GUESTS, 'maren', 'The Guest Shelf', ['s12'], 7,
    'When 217 went quiet we put the canteen aerial on the roof. Eighteen voices kept us company. Each sent a gift. The shelf went missing on the last lorry. Bring me one raid find from each of them.',
    STREAMERS.slice(0, SHELF).map(([item]) => ({ do: 'give', n: 1, item })), { money: 3000000, xp: 24000, rep: 10, items: [['l-goldmic', 1]] },
    'Eighteen gifts. Eighteen voices. Slide over, the night shift is coming in. You get the chair by the speaker.'),
  S(ENCORE, 'maren', 'The Second Shelf', [GUESTS], 7,
    'Word got round that 217 is listening again. Eighteen more shows sent something for the canteen, and none of it arrived. I have put up another shelf. Bring me one raid find from each of them.',
    STREAMERS.slice(SHELF).map(([item]) => ({ do: 'give', n: 1, item })), { money: 3500000, xp: 26000, rep: 10, items: [['l-goldmic', 1]] },
    'Both shelves full. Listen to that dial, there is not a quiet spot left on it. This microphone is the other half of the pair.'),
];

// Optional jobs never gate a story chapter, an extraction or a route.
for (const q of districtJobs) (q.side==='scav' ? SCAV_QUESTS : QUESTS).push(q);

for (const [side, q] of ERRANDS.map((e) => [e[9], Q(...e)])) (side ? SCAV_QUESTS : QUESTS).push(side ? { ...q, side } : q);
for (const q of [...QUESTS, ...SCAV_QUESTS]) q.goals.forEach((g, i) => { if (g.do === 'plant') g.site = siteOf(q.id, i); });
applyFieldwork([...QUESTS, ...SCAV_QUESTS]);
applyArcs([...QUESTS, ...SCAV_QUESTS]);

export const quest = (id) => QUESTS.find((q) => q.id === id) || SCAV_QUESTS.find((q) => q.id === id);
/** The jobs there are for one side. */
export const questsFor = (side) => (side === 'scav' ? SCAV_QUESTS : QUESTS);

/**
 * What is left to do on this map, of the jobs somebody is on: [{ q, g, have, n, reached }]. What is done is not in it. A place
 * that has been reached stays, as it only counts once you are out; `reached` is [[quest id, goal]] and comes with each update.
 */
export function leftHere(side, quests, mapId, reached = []) {
  return questsFor(side).filter((q) => quests[q.id]?.s === 'active').flatMap((q) => q.goals.map((g, i) => ({ q, g, have: quests[q.id].g[i] || 0, n: g.n || 1, reached: reached.some(([id, k]) => id === q.id && k === i) }))
    .filter((t) => t.have < t.n && (!t.g.map || t.g.map === mapId)));
}

/** Goals as a sentence, for the log. */
const EVENTS = { 'drop,shipment': 'Take something from a supply drop or arms shipment', 'drop,shipment,convoy': 'Take something from a drop, a shipment or a convoy', ambush: 'Take something from the pack in an ambush warning', hold: 'Hold a contested uplink until it transmits', outage: 'Restart the grid when it fails', convoy: 'Take something from an emergency convoy' };
/** With the article, unless it brings its own. */
const the = (name) => (/^(The|Suite) /.test(name) ? name.replace(/^The /, 'the ') : 'the ' + name);
export function goalText(g, itemName, mapName, zoneName, includeMap = true) {
  const at = includeMap && g.map ? ` at ${mapName(g.map)}` : '';
  if (g.do === 'kill') {
    if (g.boss) return 'Defeat '+BOSSES[g.boss]+at;
    if (g.who==='detail') return 'Defeat bosses or their guards'+at;
    if (g.who==='guard') return 'Defeat boss guards'+at;
    const who = { scav: 'Weasels', contractor: 'Vipers', boss: 'the boss' }[g.who] || 'anyone';
    return `Kill ${who}${g.part ? ` with a hit to the ${g.part}` : ''}${g.far ? ` from ${g.far} m or more` : ''}${at}`;
  }
  if (g.bossFile) return 'Hand over '+itemName(g.item)+' from the boss’s pockets (✓ raid find)';
  const f = g.do === 'give' && FINDS.find((q) => q.id === g.item);
  if (f) return `Bring back ${the(itemName(g.item))} from ${zoneName(f.map, f.zone)}${at}${f.lock ? ` (locked: key in ${zoneName(f.map, KEYS.find((k) => k.id === f.lock).zone)})` : ''}`;
  if (g.do === 'give') return `Hand over ${itemName(g.item)} (✓ raid find)`;
  if (g.do === 'plant') return `Leave ${g.n > 1 ? g.n + ' × ' : ''}${g.item ? itemName(g.item) : g.tag === 'gun' ? 'a spare gun' : g.n > 1 ? 'anything to eat' : 'something to eat'} in ${zoneName(g.map, g.zone)}${at} and get out alive`;
  if (g.do === 'hold') return `Stay in ${zoneName(g.map, g.zone)}${at} for ${g.secs} seconds`;
  if (g.do === 'use') return `${g.tag === 'drink' ? 'Have something to drink' : 'Have something to eat'} in ${zoneName(g.map, g.zone)}${at}`;
  if (g.do === 'signal') return `Throw a ${itemName(g.item)} in ${zoneName(g.map, g.zone)}${at}`;
  if (g.do === 'spy') return `Watch ${g.n} ${g.who === 'contractor' ? 'Vipers' : g.who === 'scav' ? 'Weasels' : 'guards'}${at} for ${g.secs} seconds each`;
  if (g.do === 'ambush') return `Lie low in ${zoneName(g.map, g.zone)}${at}, put out a false call, and stop ${g.n} of ${g.who === 'contractor' ? 'the Vipers' : 'those'} who come`;
  if (g.do === 'hunt') return `Track down and stop ${g.n > 1 ? g.n + ' marked Vipers' : 'one marked Viper'}${at} (listen to the radio)`;
  if (g.do === 'event') return `${EVENTS[g.kinds.join()] || 'Take part in a live event'} and get out alive`;
  if (g.do === 'leave') return `Get out${includeMap && g.map ? ` of ${mapName(g.map)}` : ''} ${g.quiet ? 'without firing a shot' : g.within ? `within ${g.within} minutes` : `with ${g.worth.toLocaleString('en')} mk of loot in one raid`}`;
  if (g.zone && g.do !== 'visit') {
    const place=zoneName(g.map,g.zone)+at;
    if (g.do==='search') return 'Search a container in '+place;
    if (g.do==='cut') return 'Cut local power in '+place;
    if (g.do==='restore') return 'Switch the lights back on in '+place;
  }
  if (g.do === 'visit') return `Reach ${the(zoneName(g.map, g.zone))}${at} and get out alive`;
  if (g.do === 'extract') return `Extract${at}${g.via ? ' by the Smuggler Cut' : ''}`;
  return `Search containers${at}`;
}
