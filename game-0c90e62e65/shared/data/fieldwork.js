/**
 * What there is to do out there besides getting somewhere. Laid over the jobs in quests.js and districtJobs.js, one step of a
 * job for another in the same place in the list, so a job somebody is halfway through keeps its progress. Imports nothing.
 *
 *   give    one of FINDS: it is in one box, a copy for each person on the job, and has to be carried out.
 *           With `lock` the compartment wants that key, and the key is in another box on the same map
 *   plant   { zone, item | tag, n? }  carry it in, leave it in the marked box, then get out alive
 *   hold    { zone, secs }            stay in there that long at a stretch
 *   use     { zone, tag }             eat, drink or patch up in there
 *   signal  { zone, item }            throw one of those from in there
 *   spy     { who, n?, secs }         keep somebody in sight that long without shooting
 *   leave   { quiet | within | worth } get out without a shot, inside so many minutes, or with that much on you
 *   ambush  { zone, who?, n }     put out a false call from in there, and see to whoever comes looking
 *   hunt    { who, n }            one of them in particular. The radio says where they were last heard
 *   event   { kinds }             a thing that happens out there: server/incidents.js. There will be one if it is asked for
 *
 * `trap: true` on something fetched or left: somebody has been told, and whoever is nearest comes to wait outside.
 */
const clue = (side) => ([key, map, zone, kind, name, art, desc, lock]) => ({ id: 'proof-' + key, map, zone, kind, name, art, desc, side, ...(lock ? { lock: 'key-job-' + lock } : {}) });
export const FINDS = [
  ...[
    ['letter', 'checkpoint', 'mail', 'cabinet', 'Returned Letter', 'doc-order', 'Addressed to Vessel. Stamped twice, opened never.'],
    ['punchcard', 'checkpoint', 'scale', 'cabinet', 'Punched Time Card', 'doc-manifest', 'One clerk, clocked out twice on the same afternoon.'],
    ['claim', 'checkpoint', 'bank', 'cabinet', 'The Fifth Claim', 'doc-ledger', 'A claim for a missed train, signed before the train was late.', 'bank'],
    ['replacement', 'checkpoint', 'stationer', 'cabinet', 'Replacement Order', 'doc-order', 'One rubber stamp, number 217. There already was one.'],
    ['bookings', 'checkpoint', 'pension', 'cabinet', 'Pension Bookings', 'doc-ledger', 'Thirty beds in one name, paid in coins.'],
    ['tap', 'checkpoint', 'mezzanine', 'toolbox', 'Wire Tap', 'l-wires', 'Two clips and a very long lead.'],
    ['clockhand', 'freight', 'waiting', 'toolbox', 'Stopped Clock Hand', 'l-watch', 'The minute hand from the Waiting Room. Bent at one minute past.'],
    ['enginebook', 'freight', 'dispatch', 'cabinet', 'Engine Number Book', 'doc-ledger', 'Every engine out of the yard, in pencil, at dusk.'],
    ['waxseal', 'freight', 'hold-level-2', 'toolbox', 'Twice-Opened Seal', 'l-seal', 'New wax over old string.'],
    ['clapper', 'freight', 'bridge', 'toolbox', 'Bell Clapper', 'l-bell', 'All that was left of a ship’s bell.'],
    ['wages', 'mill', 'payroll', 'cabinet', 'Wage Book', 'doc-ledger', 'Two signatures that lean the same way.'],
    ['wedge', 'mill', 'sluice', 'toolbox', 'Rubber Wedge', 'l-tape', 'Cut to fit under a sluice lever.'],
    ['carbon', 'mill', 'mill-level-4', 'cabinet', 'Bottom Carbon', 'doc-manifest', 'The faintest copy, and the only honest one.', 'records'],
    ['ash', 'blackpine', 'mill', 'crate', 'Burnt Payroll Page', 'doc-roll', 'Scorched on three sides. The names are on the fourth.'],
    ['mic', 'blackpine', 'culvert', 'toolbox', 'Buried Microphone', 'l-studio', 'Wrapped in oilcloth, still warm from its battery.'],
    ['guestlist', 'resort', 'lobby', 'cabinet', 'Lobby Guest List', 'doc-ledger', 'Six names that nobody has been paid out for.'],
    ['reservation', 'resort', 'wine', 'cabinet', 'Private Reservation', 'doc-order', 'A table for one, booked every night for a year.', 'cellar'],
    ['strap', 'resort', 'rental', 'locker', 'Stretcher Strap', 'l-lanyard', 'Webbing with ski bindings sewn to both ends.'],
    ['sublet', 'resort', 'chalet-w', 'cabinet', 'Sublet Agreement', 'doc-manifest', 'One room, three tenants, one handwriting.', 'chalet'],
    ['masterkey', 'resort', 'restaurant', 'cabinet', 'Hotel Master Key', 'l-fob', 'Opens every door but the one it hangs behind.', 'porter'],
    ['echo', 'quarry', 'print', 'cabinet', 'Echo Recording', 'doc-tape', 'The same three knocks, a second apart.'],
    ['airtag', 'quarry', 'seals', 'medbox', 'Oxygen Line Tag', 'l-rescuer', 'Marked for the lower level. Nobody works on the lower level.'],
    ['bench', 'quarry', 'depot', 'cabinet', 'Bench Plan', 'l-mapcase', 'A cutting line moved with an eraser.', 'survey'],
    ['runoff', 'quarry', 'store', 'medbox', 'Runoff Sample', 'l-vials', 'Grey water in a jam jar. Leave it to settle.'],
    ['rollcall', 'relay', 'records', 'cabinet', 'Roll Call Tape', 'doc-tape', 'Thirty names, read slowly.'],
    ['docket', 'relay', 'fuel', 'cabinet', 'Fuel Docket', 'doc-manifest', 'Enough for a truck. Signed for as a plane.'],
    ['requests', 'relay', 'plates', 'cabinet', 'Request Slips', 'doc-order', 'Love songs, mostly.', 'plates'],
    ['cartridge', 'tunnels', 'vault', 'cabinet', 'Sealed Filter', 'l-rescuer', 'Still in its paper. Still good.', 'filter'],
    // Endings: shared/data/arcs.js.
    ['third', 'checkpoint', 'customs', 'cabinet', 'The Third Copy', 'doc-order', 'Pink. Nobody ever asks for the pink one.'],
    ['tallies', 'tunnels', 'workshop', 'locker', 'Eleven Brass Tallies', 'l-seal', 'Hung up in order, the way you do at the end of a shift.'],
    ['twins', 'mill', 'lodge', 'cabinet', 'Pay-Day Photograph', 'doc-photo', 'One man, standing beside himself.'],
    ['slip', 'tunnels', 'reserves', 'cabinet', 'Border Weigh Slip', 'doc-manifest', 'Twelve tonnes of drinking water. It rang when they dropped it.'],
    ['fifth', 'freight', 'ticket', 'cabinet', 'The Fifth Ticket', 'doc-manifest', 'Punched, never used, and paid for by the railway.'],
    ['negative', 'resort', 'upstairs', 'cabinet', 'Glass Negative', 'doc-photo', 'Five people at a table. The sixth is in the mirror.', 'darkroom'],
    ['pumplog', 'tunnels', 'pumps', 'cabinet', 'Pump Log', 'doc-roll', 'Kept up to the last hour. Then kept up a little longer.'],
    ['dental', 'checkpoint', 'chemist', 'cabinet', 'Dental Chart', 'doc-roll', 'Two crosses, top row, front. “Depot Road, ice.”'],
    ['ribbon', 'mill', 'payroll-level-2', 'cabinet', 'Typewriter Ribbon', 'doc-tape', 'Every letter it ever struck, one after the other.', 'paymaster'],
  ].map(clue('contractor')),
  ...[
    ['token', 'mill', 'chapel', 'locker', 'Ferry Token', 'l-seal', 'A brass token for one crossing.'],
    ['salt', 'blackpine', 'ranger-level-2', 'cabinet', 'Salt Trail Sketch', 'l-mapcase', 'A map drawn for one reader.'],
    ['flask', 'blackpine', 'cistern-pine', 'locker', 'Planter’s Flask', 'l-water', 'Rinsed out and put away. His initials are on the cap.'],
    ['seatcard', 'freight', 'luggage', 'cabinet', 'Seat Card 40', 'doc-manifest', 'Window side. Reserved in pencil, then in ink.'],
    ['bellwire', 'tunnels', 'barracks', 'locker', 'Bell Pull', 'l-whistle', 'A wooden handle on a very long wire.'],
  ].map(clue('scav')),
];

/** Keys to those compartments. There is always another where it hangs, for as long as the job wants it. */
export const KEYS = [
  ['bank', 'checkpoint', 'stationer', 'cabinet', 'Deposit Box Key', 'Exchange Bank, box 217. Left at the Telegraph Office.'],
  ['records', 'mill', 'boiler', 'toolbox', 'Records Drawer Key', 'Mill Records, bottom drawer. Hung in the Steam House, where nobody files anything.'],
  ['cellar', 'resort', 'kitchen', 'cabinet', 'Cellar Ledger Key', 'Hotel Wine Cellar. The cook has it. The cook always has it.'],
  ['chalet', 'resort', 'chalet-e-level-2', 'cabinet', 'West Chalet Desk Key', 'Opens a desk in the West Chalet. Kept in the East Loft.'],
  ['porter', 'resort', 'chalet-n', 'locker', 'Porter’s Drawer Key', 'Hotel Restaurant, sideboard, second drawer. The porter slept in the North Chalet.'],
  ['darkroom', 'resort', 'staff', 'locker', 'Darkroom Key', 'Guest Floor, linen cupboard. The hotel photographer slept in Staff House and developed in the bath.'],
  ['paymaster', 'mill', 'laundry', 'locker', 'Paymaster’s Drawer Key', 'Upstairs at the Wage Office. It went through the wash at the Public Washhouse.'],
  ['survey', 'quarry', 'office', 'cabinet', 'Plan Chest Key', 'Opens the plan chest in the Powder Vault. Signed out from the Shift Office.'],
  ['plates', 'relay', 'cryolab', 'cabinet', 'Plate Drawer Key', 'Plate Archive, drawer nine. Cold enough to stick to a glove.'],
  ['filter', 'tunnels', 'stores', 'toolbox', 'Filter Cage Key', 'Filter Vault, inner cage. Signed out to Stores and never signed back.'],
].map(([key, map, zone, kind, name, desc]) => ({ id: 'key-job-' + key, map, zone, kind, name, desc, art: 'l-padlock', side: 'contractor', key: true }));

const find = (key) => { const f = FINDS.find((q) => q.id === 'proof-' + key); return { do: 'give', item: f.id, n: 1, map: f.map }; };
const plant = (map, zone, what, n = 1) => ({ do: 'plant', map, zone, ...(/^(food|gun)$/.test(what) ? { tag: what } : { item: what }), n });
const hold = (map, zone, secs) => ({ do: 'hold', map, zone, secs });
const use = (map, zone, tag) => ({ do: 'use', map, zone, tag });
const signal = (map, zone, item) => ({ do: 'signal', map, zone, item });
const spy = (map, who, n = 1, secs = 4) => ({ do: 'spy', map, who, n, secs });
const leave = (map, how) => ({ do: 'leave', map, ...how });
const ambush = (map, zone, n = 2, who = null) => ({ do: 'ambush', map, zone, n, ...(who ? { who } : {}) });
const hunt = (map, n = 1, who = 'contractor') => ({ do: 'hunt', map, who, n });
const event = (...kinds) => ({ do: 'event', n: 1, kinds });
const trap = (g) => ({ ...g, trap: true });
const search = (map, zone) => ({ do: 'search', n: 1, map, zone }), cut = (map, zone) => ({ do: 'cut', map, zone }), restore = (map, zone) => ({ do: 'restore', map, zone });

/** Job: { which step: what it is now }, what they say, what they say afterwards if that changes, and what the errand costs you. */
export const FIELDWORK = {
  // --- Vessel
  reel: [{ 0: hold('checkpoint', 'cinema', 30) }, 'Sit in Aurora Cinema for half a minute and listen to the projector room. That rattle is a wheel I signed for. Then bring me the reel.'],
  die: [{ 0: cut('freight', 'foundry') }, 'The Wheel Foundry at Freight Yard kept a stamp for each casting. Put its lights out first. I would rather nobody saw you take the die.'],
  roster: [{ 0: leave('blackpine', { quiet: true }) }, 'Timber crews got paid twice that week. The second roster is at Mill Payroll in Blackpine, and it has my initials on it. Go in and out of the reserve without firing a shot. Nobody is to remember you.'],
  vial: [{ 0: leave('resort', { within: 18 }) }, 'The foreman sent a sealed sample to the Winter Garden at the hotel. It will not stay cold for ever. Be out of the resort within eighteen minutes. Ridgeway has a tray waiting.'],
  chart: [{ 0: restore('relay', 'weather') }, 'The last pilot swore he could see the crossing lights from his cockpit. Put the Weather Lab lamps back on at Summit Relay and find the pressure chart.'],
  cage: [{ 0: hold('tunnels', 'winding', 40), 1: plant('tunnels', 'refuge-b', 'l-water') }, 'The cage stopped between shifts. Wait in the Winding Room and listen for the hoist, then bring me the broken key. Leave a canteen of water in the Refuge Chamber. Somebody may still come up.'],
  'v-window': [{ 0: use('checkpoint', 'inspection', 'drink'), 1: find('punchcard') }, 'My clerk left a kettle boiling at the Weigh Station. Have something to drink there. He would have offered. Then bring me his time card from the Weigh Office. He punched out twice that afternoon, which would be a first.'],
  'v-pay': [{ 0: find('wages'), 1: search('mill', 'mail') }, 'The mill collected wages for both of them. Both places are in Millrace. Bring me the book from the Wage Office, and look through the parcels at Ferry Post.'],
  line01: [{ 0: find('letter') }, 'Follow the mail run to the Parcel Office at Kestrel Crossing. The last letter that came back is addressed to me. Bring it out with you. Search three containers while you are there. I should like to know what else was returned.'],
  line02: [{ 0: find('enginebook') }, 'Those letters were addressed to the night crew. The foreman wrote down every engine number at dusk. Take his book from the Dispatch Office, then walk his route as far as the Engine Shed.'],
  'mill-bell': [{ 1: find('wedge') }, 'The paper mill blew its whistle at six every morning. On the last morning it blew twice. Look in Paper Machine Hall, then take the stairs down to Sluice Control. Something is holding a gate open. Bring it to me.'],
  'line-slip': [{ 1: find('replacement') }, 'The wedge was cut from a rubber stamp. Get back to Kestrel Crossing. Take the stairs at Print Works to the fourth-floor Print Archive, then bring me the replacement order from the Telegraph Office.'],
  'pine-watch': [{ 0: hold('blackpine', 'watch', 45), 1: find('ash') }, 'The ranger called in smoke at the sawmill. Keep watch from Fire Watch for three quarters of a minute, then go through the Saw Hall. If somebody has been burning paper, bring me what is left.'],
  line06: [{ 1: plant('relay', 'batteries', 'l-battery', 2) }, 'The code on the pump and the seals both point to a transmitter at Summit Relay. Bring me a ceramic fuse, from any crate or room with machines in it, and leave two lantern batteries in the Battery House. I want to hear what it says.'],
  line07: [{ 0: find('rollcall') }, 'Bring me the tape from the Tape Library and look in at the Monitoring Room upstairs in Broadcast Hall. The freight train is still running on the radio, five minutes late as usual.'],
  'sump-gates': [{ 2: cut('tunnels', 'pump-hall') }, 'All that copper left through the old sluice. Look for the handwheel and spanner in tunnel crates and toolboxes. Shut off the power in the Pressure Hall, walk down to Sluice Control, then come back up.'],
  'district-short-ton': [{ 0: find('waxseal') }, 'Take the stairs to the Cargo Deck. One of those seals has been opened twice. Bring me that one, and compare the log in the Wheelhouse with the copy in Dockers’ Hall.'],
  'district-carbon': [{ 1: find('carbon') }, 'The Steam House kept a carbon of every order, and the key to the drawer in Mill Records. Take the key, take the stairs, and bring me the bottom copy. Compare it with the bundles in the Rag Warehouse.'],
  'district-guestbook': [{ 1: leave('resort', { quiet: true }) }, 'The permanent guests signed in pencil. Compare the Curling Club register and the log upstairs on the Lift Platform. They have had enough shooting. Leave without adding to it.'],
  'district-bench': [{ 1: find('bench') }, 'The shift sheet calls for one more cut. The plans are locked in the Powder Vault and the key was signed out from the Shift Office. Bring me the plan and check the Blasting Store.'],
  'district-cargo': [{ 0: trap(find('docket')) }, 'A cargo flight landed before it took off. Bring me the docket from the Fuel House and do not dawdle over it, they count them, check the Drop Store and compare the times upstairs in Tracking Control.'],
  // --- Ridgeway
  r3: [{ 0: hold('tunnels', 'pumps', 40) }, 'There is a shift roll in the tunnels. The Warden sleeps on it. I want to know if his name is there. Stop in the Pump Room on your way. He used to say you could hear the whole mountain breathe in there. Stay long enough to hear it.'],
  'r-linen': [{ 0: plant('checkpoint', 'isolation', 'med-bandage', 2) }, 'A bedsheet hanging above a door means there is a patient inside. Leave two field dressings in the Isolation Ward at Kestrel Crossing. Do not wait to be thanked. And bring me a bar of soap. Any kitchen or washroom will have one.'],
  'r-wash': [{ 1: plant('mill', 'clinic', 'med-tin') }, 'I need a clean route from the laundry to Flood Relief. Walk it in Millrace, and leave a glovebox tin at the far end. I will not send a patient to an empty shelf.', null, 4200],
  line04: [{ 0: plant('freight', 'clinic', 'med-tin') }, 'The names missing from the payroll turn up on a nursing rota. Someone may still be working at the Rail Clinic in the Freight Yard. Leave a glovebox tin where they will find it, and look through five containers in the yard for what they were sent.', null, 4200],
  line05: [{ 1: find('strap') }, 'A hotel porter described an entire ward in the Ski Annex at Kestrelhorn. Walk in and look for the space where the stretchers used to be, then bring me whatever they used for straps from the Rental Shop.'],
  'line-pit': [{ 1: trap(find('airtag')) }, 'The stretchers went down to Redwater on the ore trucks. Check the Dust Clinic, then go below the quarry to the Pressure Locks. Someone ran an oxygen line through there. Bring me the tag off it, and be quick. Somebody still checks that line.'],
  line08: [{ 0: hold('tunnels', 'bypass', 60) }, 'Nearly everyone. Someone stayed in the Cable Bypass to keep the signal alive. Go there. Give him a minute. A whole one. Then come back and tell me what to write on the memorial.'],
  'district-cooler': [{ 1: plant('freight', 'tackle', 'aid-bitterleaf-antibiotic') }, 'The Harbour Pilot signed for my coolers. Check his office, leave a course of bitterleaf with the Chandlery, and put the Port Infirmary back on the circuit.', null, 3100],
  'district-waterline': [{ 0: plant('mill', 'dispatch', 'l-water', 2) }, 'The tap at the Toll House runs brown. Leave them two canteens to be going on with. Check the Sand Filters underground and get the Bread Kitchen back on power so they can boil the rest.'],
  'district-sparks': [{ 0: signal('blackpine', 'burn', 'g-smoke') }, 'I need to know which way a fire would run. Throw smoke at the Lightning Scar and watch it. Search the Tree Nursery for fire gear and get the Saw Hall lights working again.', null, 2400],
  'district-patrol': [{ 1: plant('resort', 'lift', 'med-splint', 2) }, 'The patrol marked a casualty route with red pennants. Check the medical stores in Staff House, leave two splints at the Lift Station and get the lights back on at Skate Hire.', null, 5200],
  'district-wash': [{ 0: find('runoff') }, 'Wash water is getting into the drinking supply. Bring me a jar of it from the Test Pit, check the Miner Baths and shut down the Sump Pumps until it clears.'],
  'district-white': [{ 0: signal('relay', 'weather-level-2', 'g-lark') }, 'My rescue team lost the trail. Go up to the Forecast Office and throw them a rescue flare. Check the Command Bunker for emergency stocks and bring up the Storm Shelter lamps.', null, 4200],
  'district-pressure': [{ 0: find('cartridge') }, 'There is a sharp taste to the air below the station. The good filters are caged in the Filter Vault. Stores signed out the key and never signed it back. Bring me one sealed filter.'],
  // --- Marchetti
  m2: [{ 1: find('guestlist') }, 'The hotel had two watches and a painted icon in the claim. My client would like to be reimbursed. My client would also like the watches. I would like the guest list from the hotel Lobby. Any two officer watches will do; people kept them in safes.'],
  'm-clock': [{ 0: find('clockhand'), 1: hold('freight', 'union', 60) }, 'Four passengers filed identical claims for a missed train. Bring me the hand off the Waiting Room clock, then stand in the Union Canteen for one minute by your own watch. Which clock stopped?'],
  'm-clockwork': [{ 0: trap(find('claim')) }, 'Our fifth passenger kept a deposit box at the Exchange Bank. The key was left at the Telegraph Office. Bring me the claim that is in there, and a watch with a working second hand. The fifth passenger may want it back.'],
  'district-night-bus': [{ 2: find('bookings') }, 'The night bus stopped at the Coach Station. Look through the claims at Night Court and bring me the bookings from Pension No. 4. I would like to see how many beds the driver paid for.'],
  'district-stripped': [{ 1: find('clapper') }, 'They insured a working vessel, the one in the Freight Yard. Search the Parts Depot, bring me whatever is left of the bell on the bridge, and check Engine Control upstairs for what the crew sold.'],
  'district-fence': [{ 0: trap(plant('blackpine', 'shed', 'tool-camera')) }, 'Somebody bills me for a fence I have never seen. Leave a camera in the Trail Garage. They will hear you do it, so have a way out in mind. Check the Germination Lab upstairs and the Trapper’s Cabin for the fencing invoices.', null, 15200],
  'district-late': [{ 1: trap(find('sublet')) }, 'A guest kept three addresses on one bill. The desk in the West Chalet is locked, and the key is in the East Loft. Bring me what is in it, and look for the signature at the Alpine Bar. The guest is not fond of visitors.'],
  'district-room-key': [{ 0: trap(find('masterkey')) }, 'A single master key is listed on three inventories. It is in a locked drawer in the hotel Restaurant. The porter kept the key to that in the North Chalet, naturally. Bring me the master, and check the First Aid Hut. If a key like that is lying about, somebody is watching who picks it up.'],
  'district-spare': [{ 1: plant('relay', 'cache', 'food') }, 'Two drivers booked one truck. Check the duty list upstairs in Crew Bunks. Then leave something to eat at the Avalanche Cache. The second driver missed his supper.'],
  // --- the Cousin
  'c-pips': [{ 0: ambush('blackpine', 'orchard', 2), 1: trap(plant('blackpine', 'boathouse', 'shotgun-farm')) }, 'Nobody guards an orchard in winter. Somebody is. Call for help from the Old Orchard and see to the two who come running. Then leave a Farm Double in the Boat Cellar. My friend is meeting the rest of them. Do not stay for that.', 'They were not friendly people. My friend sends regards, and barrels.', 5200],
  'c-table': [{ 0: use('resort', 'kitchen', 'food'), 1: find('reservation') }, 'Have a meal in the hotel Kitchen. Bring your own, I would not trust theirs. The cook hides the key to a drawer in the Wine Cellar. I want to know who books a table for one.'],
  'district-dark-lane': [{ 1: plant('checkpoint', 'hideout', 'pistol-mk3') }, 'Cut the light at the Guard Post. Leave a Vessel Mk3 in the cellar the couriers use, for my sister, and search Customs Hall for the passports.', null, 6200],
  'district-low-tide': [{ 2: plant('freight', 'boatyard', 'food', 2) }, 'Kill the glare at Bonded Spirits. Check the Dead Letter Office for a tide table. Then leave food for two in the Hull Workshop. They have been under that boat since Tuesday.'],
  'district-blind': [{ 0: spy('blackpine', 'contractor', 3) }, 'Somebody is counting the trucks, so count them back. Keep three Vipers at Blackpine in sight long enough to describe them. Do not shoot while you are at it. Then search Fire Watch and check the view from Log Landing.'],
  'district-frost': [{ 1: find('requests') }, 'The night shift has been running a private radio service. The request slips are locked in the Plate Archive and the key is on ice in Cryogenics. Bring them to me, then give them a quiet evening at the Battery House.'],
  // --- Halvard
  h2: [{ 0: plant('tunnels', 'comms', 'l-battery') }, 'The relay room in the tunnels. If the lamps are lit, I want them to stay lit. Leave a lantern battery in there. Then get out through a portal and do not run until you are outside.'],
  'h-beacon': [{ 0: find('echo'), 1: plant('quarry', 'pump-hall', 'tool-sensor') }, 'The quarry answers every signal three times. Bring me the recording from the Survey Cabin and leave a motion sensor by the Sump Pumps. Something down there is moving on a schedule.', null, 12500],
  'h-weather': [{ 0: hold('relay', 'weather', 45), 1: plant('relay', 'aerial', 'l-wires', 2) }, 'Last night I heard my own forecast from six winters ago. Stand in the Weather Lab until it comes round again. Leave two coils of wire in the Antenna Workshop and bring me a ceramic fuse.'],
  'radio-answer': [{ 0: hold('relay', 'broadcast-level-4', 45) }, 'Time to answer. Hold the On Air Studio on the fourth floor at Summit Relay for as long as it takes to read a short list of names. Try the studio for a headset and the gallery below for a tube. Look for a microphone in a safe or cabinet.'],
  'district-voices': [{ 0: find('tap') }, 'Someone ran a wire up to the Warehouse Mezzanine. Bring me what is on the end of it. Then trace it through the eastern Motor Pool and bring the Watch House radio back up.'],
  'district-hide': [{ 0: find('mic') }, 'There is a microphone buried in the Storm Culvert. Dig it out. Cut the lodge power and check the planting crew’s quarters for a listening set.'],
  'district-rattle': [{ 1: hold('quarry', 'canteen', 45) }, 'Three knocks every time the belt stops. Check Screen Controls, sit still in Copper Canteen until you have heard all three, and restart the circuit at Assay House.'],
  'district-static': [{ 0: plant('relay', 'exchange', 'l-wires', 2) }, 'At noon somebody plays six seconds of rain. Leave two coils of wire at the Exchange below ground so I can listen in. Check Tracking Station and power up the Tape Library.'],
  // --- Maren
  'mill-loaf': [{ 1: plant('mill', 'mail', 'food') }, 'They used to tie a loaf to every door above the waterline. See if the Bread Kitchen still stands. Then find something to eat and leave it at Ferry Post. Somebody has to start again.'],
  sapling: [{ 0: search('blackpine', 'seed') }, 'My brother planted the first row of that orchard. Go through the Seed Bank, bring me the envelope he left, and check the old trees on your way out.'],
  s4: [{ 0: plant('freight', 'union', 'food') }, 'My old kitchen is in the freight yard. Put something on the counter for me. A tin, a biscuit, whatever you turn up. Then tell me whether the clock over the hatch is still going.'],
  s8: [{ 1: leave('resort', { worth: 25000 }) }, 'The hotel owes nineteen of us our last month. Go in by the kitchen, like staff. Whatever is loose is wages. Do not come out with less than 25,000 of it.'],
  s10: [{ 1: plant('relay', 'aid', 'food') }, 'Somebody is keeping house at the relay. We see the smoke. Look in at the Night Quarters, at Summit Relay. If the beds are made, they are one of ours. Leave them a bite to eat at the Aid Station.', 'Hospital corners! That is a railway nurse, or I never met one. She will have found it by now.'],
  s11: [{ 1: hold('tunnels', 'south-cave', 60) }, 'When the shelling started we took everybody into the caverns. A hundred and six. I counted them in and I have never been back to count what we left. Look in the upper one. In the lower one, stay long enough to count.'],
  'district-kettle': [{ 0: plant('checkpoint', 'bazaar', 'food') }, 'Leave something to eat at the Covered Market, search the Bakehouse for supplies and get the western Motor Pool lights back on. The night bus comes in there now.'],
  'district-raft': [{ 1: find('token') }, 'The Net Mender took up a collection for the ferry. Check his box, and bring me the token they left at Chapel Steps.'],
  'district-trap': [{ 0: find('salt') }, 'My brother drew his salt trail for me. It is in the Ranger Map Room upstairs. Bring me the sketch, and check the box he left at Canoe Hire.'],
  'district-lunch': [{ 1: plant('quarry', 'refuge', 'food') }, 'Check Screen House for lunch pails and leave a bite to eat in the Refuge Chamber below. The list of men on the late shift is upstairs in Shift Records.'],
  'district-wire': [{ 1: find('bellwire') }, 'We used to ring a bell for supper underground. Go through the Workshop, then bring me the pull from the Barracks. It is only a handle and some wire. I know what it is.'],
};

// --- Plain walks that had something better in them ------------------------------------
Object.assign(FIELDWORK, {
  'alpine-room': [{ 2: use('resort', 'suite', 'drink') }, 'There is a room at the resort with no door and no bill. Look in cabinets and safes for a green fob and a blue perfume bottle. Then sit down in Suite 9 and have a drink. Bring your own. I want to know who comes to ask what you are doing there.'],
  'district-supper': [{ 1: use('freight', 'net', 'food') }, 'The dock hands kept a tin under the counter for anyone who missed supper. Check the stores for it, and eat something in the Net Loft, where they used to. Tell me whether you could do it in peace.'],
  'night-line-7': [{ 2: hold('relay', 'summit', 40) }, 'Three bursts went out that night. Check the Transmitter Gallery, restore power in Broadcast Hall and wait in the Telescope Enclosure until you have heard all three. The duty officer is still jamming us.'],
  'district-cart': [{ 1: hold('tunnels', 'pump-hall-level-2', 30) }, 'A trolley carried passengers after closing. Search the Repair Bay and check the Rotor Gallery for its docket. In between, stand on the Pressure Gauges platform for half a minute. If the needles move, something is still running down there.'],
  'district-whistle': [{ 0: ambush('mill', 'cottages', 2) }, 'A mill cannot run without a crew, and somebody is still paying one. Call for help from the Mill Cottages and see to the first two who come. Then find out where their kit went and cut the power on the idle line.'],
});

/** Jobs that are only this: [id, from, name, after, level, said, goals, reward, said afterwards]. Maren's are `scav`. */
export const ERRANDS = [
  ['f-drop', 'cousin', 'Falling Goods', ['c1'], 2, 'Things fall out of the sky in this valley. Nobody has written it down, so nobody owns it. When the radio calls a supply drop or a shipment, get there first and take something out of it. Then get home. I will know it when I see it.',
    [event('drop', 'shipment')], { money: 16500, xp: 700, rep: 1, items: [['g-smoke', 2]] }, 'Still has the parachute cord on it. Lovely. My aunt will want that cord.'],
  ['f-bait', 'halvard', 'A Very Loud Silence', ['h1'], 4, 'Now and then somebody leaves a weapons pack in the open and the whole band goes quiet at once. That is people holding their breath. Take something from the pack without joining the people who left it, and come and tell me how many you counted.',
    [event('ambush')], { money: 27500, xp: 1100, rep: 1, items: [['med-kick', 1]] }, 'Three! I only had two on the tape. The third one must breathe through his nose.'],
  ['f-uplink', 'halvard', 'Eight Seconds', ['f-bait'], 6, 'There is an uplink they fight over. It needs eight clear seconds and nobody ever gives it eight clear seconds. Hold it until it goes through. I will be on the other end with a pencil.',
    [event('hold')], { money: 36000, xp: 1500, rep: 2, items: [['tool-sensor', 1]] }, 'I got all of it. It was a birthday message. Forty years late, by the sound of him.'],
  ['f-grid', 'vessel', 'Lights Out', ['v3'], 4, 'When the grid goes down my clock stops, my lamp goes out and my safe will not open. This is a disgrace. The next time it fails, find the marked panel and start it again. I shall be sitting in the dark until you do.',
    [event('outage')], { money: 26000, xp: 1100, rep: 2, items: [['l-battery', 2]] }, 'I had just found the matches. Thank you.'],
  ['f-convoy', 'ridgeway', 'Two Stops', ['r2'], 5, 'A medical convoy runs without a timetable and stops twice. The first stop is dressings. I have eleven people and no dressings. Take what you can carry from either stop. They will not thank you. I will.',
    [event('convoy')], { money: 25000, xp: 1300, rep: 2, items: [['med-kick', 2]] }, 'Eleven people. Eleven dressings. Go and wash your hands, there is soup.'],
  ['f-name', 'marchetti', 'A Particular Gentleman', ['m2'], 6, 'One of the Vipers at Kestrel Crossing has made nine claims on the same leg. I am not interested in the others. Halvard will tell you where he was last heard. Close the file.',
    [hunt('checkpoint')], { money: 31000, xp: 1300, rep: 2, items: [['mod-reflex', 1]] }, 'For the record, which leg? No. Never mind. Both, I see.'],
  ['f-call', 'cousin', 'Wrong Number', ['c2', 'line02'], 6, 'People will walk straight into anything if it sounds like somebody they know. Get into the Union Canteen at Freight Yard and ask for help on their channel. Two of them should be plenty. Sit where you can see the door.',
    [ambush('freight', 'union', 2)], { money: 38000, xp: 1700, rep: 2, items: [['g-smoke', 2]] }, 'I was listening. You do a very good frightened voice. Should I be worried about you?'],
  ['f-table', 'marchetti', 'Set for Two', ['f-name', 'line-pit'], 8, 'A client wishes to meet the people who cancelled his policy. Leave a watch in the Copper Canteen at Redwater as proof of good faith, then call them in from Assay House and explain the small print. Expect them to be early. They were early last time.',
    [trap(plant('quarry', 'canteen', 'l-watch')), ambush('quarry', 'assay', 2)], { money: 76000, xp: 2900, rep: 3, items: [['med-kick', 2]] }, 'My client considers the matter settled. He would like the watch back. I have told him it was lost in the post.'],
  ['f-debt', 'cousin', 'Two Coats Too Many', ['f-call', 'line05'], 9, 'Two of the Vipers at the hotel are wearing coats that belong to my aunt. She does not want the coats back. She wants them to stop being worn. Listen to the radio, find those two and leave the rest alone, unless they insist.',
    [hunt('resort', 2)], { money: 82000, xp: 3100, rep: 3, items: [['g-frag', 2]] }, 'She asked if they were cold. I said not for long. She liked that.'],
  ['f-last', 'halvard', 'The Man Who Whistles', ['f-uplink', 'line07'], 12, 'So somebody with all his teeth is whistling my driver’s tune at Summit Relay. He took it from him, along with whatever else he had on him. Find that man. Then be out within twenty minutes, because the people he whistles to will notice when he stops.',
    [hunt('relay'), leave('relay', { within: 20 })], { money: 118000, xp: 4300, rep: 3, items: [['mod-prism', 1]] }, 'He had the cap! My driver’s cap. And there is a tape in the lining: he bought it off an old man with no front teeth who wanted the bus fare home. Home. Did you hear that? He went home.'],
  ['a-third-copy', 'vessel', 'In Triplicate', ['v4'], 8, 'White for them, yellow for us, and pink for whoever ordered it. I have been thinking about the man who handed me the pen. The pink copy is still in Customs Hall. He sends somebody to the Cordon for it every winter, so he knows where it is too. Bring it to me before he has it, put out the lights at the Watch House so nobody sees which way you went, and stop the man he sent.',
    [trap(find('third')), cut('checkpoint', 'watch'), hunt('checkpoint')], { money: 88000, xp: 3300, rep: 3, items: [['med-kick', 1], ['mod-prism', 1]] }, 'It is signed. He was a clerk. A junior clerk, twenty-two years old, and somebody told him it was urgent. Eleven years I have looked for a monster. I shall leave Schedule B open one more night, and then I shall close it.'],
  ['a-eleven', 'vessel', 'Eleven Coats', ['cage'], 10, 'If they locked it from the inside then there were people on the inside. A shift hangs up its tallies when it goes home. See if anybody did, down in the Workshop. Look in the Air Works for their coats. And if there are none left on the hooks, go to Planting Crew at Blackpine and leave supper for two. That is where the mountain lets you out.',
    [find('tallies'), search('tunnels', 'compressor'), plant('blackpine', 'bunk', 'food', 2)], { money: 104000, xp: 3900, rep: 3, items: [['rifle-heron', 1], ['545-ap', 30]] }, 'Eleven tallies and not one coat. They walked out through the mountain, the timber crew, the lot of them, and nobody told the foreman. I have written “present” eleven times. For once the column balances.'],
  ['a-second-man', 'vessel', 'The Second Man', ['district-whistle'], 9, 'Two sets of boots. One coat. One clerk who was never late and never ill in eleven years. I have a suspicion and it is making me smile, which I do not trust. There is a pay-day photograph in Pilgrim House. Bring it to me. Then leave something to eat at the Weigh Station, twice, because I think that has been the trouble all along.',
    [find('twins'), search('mill', 'payroll'), plant('checkpoint', 'inspection', 'food', 2)], { money: 82000, xp: 3100, rep: 3, items: [['bag-freight', 1]] }, 'Twins. I had twins at window four for eleven years on one wage and one coat, and one of them always outside in the cold. They came for the food. Both of them. I have put them down for back pay and leave, and I have ordered a second kettle.'],
  ['a-border', 'vessel', 'The Weight of Water', ['sump-gates'], 12, 'Wheel marks all the way to the border. You will remember a lorry that weighed twelve tonnes less when they seized it. There is a slip in the Emergency Rations, underground, that says it was carrying water. Bring it to me. Look in the Runoff Tank, on our side. Then call from the Rail Office and ask who is still collecting. I expect two of them will come and tell you in person.',
    [trap(find('slip')), ambush('checkpoint', 'freightHouse', 2), search('checkpoint', 'cistern')], { money: 132000, xp: 4700, rep: 4, items: [['rifle-signal', 1], ['762-ap', 24]] }, 'Copper out, water in the book, and the same twelve tonnes paid for three times. It bought the lorries. Our forty-one empty lorries, that we drove home so carefully. So that is what the depots were full of. I need to sit down with Marchetti. I will bring the biscuits.'],
  ['a-porter', 'marchetti', 'The Porter’s Round', ['district-late'], 7, 'A man rents out his own hotel room and carries on living in it. Somebody carried the bags. Have a drink at the Alpine Bar, where the porters go, and look through what they left in the Bathhouse. Then stand about in the Hotel for half a minute, like somebody waiting for a lift. I am told you can count the guests from there.',
    [use('resort', 'tavern', 'drink'), search('resort', 'spa'), hold('resort', 'hotel', 30)], { money: 58000, xp: 2300, rep: 2, items: [['med-field', 1]] }, 'Five bags up, five bags down, and four guests. I do love a porter. They never see anything, and they will tell you exactly how much it weighed.'],
  ['a-fifth', 'marchetti', 'The Man Who Missed It', ['district-room-key'], 11, 'He had a key to every door, an address at the hotel and a claim for a train he was never going to catch. His ticket is at the Ticket Hall. Bring it here. Put the lights back on at the Signal Box, so I can see what he would have seen from there. And do be out of the yard within twenty minutes. He always was.',
    [trap(find('fifth')), restore('freight', 'switchman'), leave('freight', { within: 20 })], { money: 121000, xp: 4400, rep: 4, items: [['mod-hush', 1], ['med-kick', 2]] }, 'Paid for by the railway. Naturally. He stood in the signal box and stopped the clocks for one minute, so that four people could get off before the soldiers got on. Then he claimed for a watch. I have paid all five. If you repeat that I shall deny it, I have a reputation.'],
  ['a-camera', 'marchetti', 'The Sixth Guest', ['f-table'], 10, 'Six at table. Five in the photograph. So one of them was holding the camera. The hotel photographer kept his plates on the Guest Floor and his key in Staff House. Bring me the negative. While you are there, search the First Aid Hut, because one of the five left in a hurry. Be out of the hotel within twenty minutes. And whoever sees you with it will want it more than I do.',
    [trap(find('negative')), search('resort', 'rinkaid'), leave('resort', { within: 20 })], { money: 109000, xp: 4000, rep: 3, items: [['mod-watch', 1]] }, 'There. In the mirror behind the cake. I know that tie. I chose that tie. I sold both generals the same policy that evening, and I took the photograph because somebody asked me to, and I have been looking for the sixth guest ever since. What an excellent assessor I am.'],
  ['a-line-fifteen', 'ridgeway', 'Line Fifteen', ['r3'], 10, 'I read his line forty times. Then I read the next one. There is a line fifteen, in a different hand, and it is dated a week after. Somebody was still keeping the pumps. Find me the log in the Pump Room, put the lights back on in the Repair Bay, and leave a glovebox tin in the Barracks in case anybody is still being stubborn.',
    [find('pumplog'), restore('tunnels', 'refit'), plant('tunnels', 'barracks', 'med-tin')], { money: 106000, xp: 3900, rep: 3, items: [['med-field', 1], ['med-kick', 2]] }, 'He taught somebody his job. That is line fifteen. Some boy who had never held a spanner kept the water out for a week so that nineteen people could get up the shaft. My daughter rang on Sunday. I read it to her. We were on for two hours. The kettle boiled dry.'],
  ['a-forty-beds', 'ridgeway', 'Forty Beds', ['district-pressure'], 10, 'Clean linen, clean water, clean air. I am running out of things to blame. I want to open on Monday. Two field dressings in the Dispensary at the crossing, two canteens in the Rail Clinic, and be seen at the Recovery Ward in Millrace: throw smoke, so the walking ones know which door it is.',
    [plant('checkpoint', 'chemist', 'med-bandage', 2), plant('freight', 'clinic', 'l-water', 2), signal('mill', 'clinic-level-2', 'g-smoke')], { money: 112000, xp: 4100, rep: 4, items: [['med-kick', 3]] }, 'Forty beds and thirty-one full. Do you know what that means? It means nine of them went home. I stood and looked at nine empty beds like a fool. Then I changed the sheets.'],
  ['a-ribbon', 'cousin', 'One Letter at a Time', ['f-call'], 7, 'The people who came to the telephone had a page in their pocket, and I know the letter “e” on that page. It is mine. A typewriter remembers, if you have the ribbon. It is upstairs at the Wage Office in Millrace, locked up, and the key went through the wash. Then look in the Telegraph Office for whoever bought the paper.',
    [trap(find('ribbon')), search('checkpoint', 'stationer')], { money: 61000, xp: 2400, rep: 2, items: [['mod-hush', 1]] }, 'Six sales on one ribbon. Five of them are governments. The sixth paid in coins and wrote something very short. I am going to need better light, and a drink.'],
  ['a-sixth-sale', 'cousin', 'The Sixth Sale', ['a-ribbon'], 9, 'He bought my typewriter for one evening. He wrote one page, and then somebody else sat down at the same machine and wrote the order. He has been paying people to find the ribbon ever since. I would like to ask why, but he only sends Vipers. Two of them are at Redwater. Listen for them. Then leave a radio in Shift Records and I will ask him myself.',
    [hunt('quarry', 2), plant('quarry', 'office-level-2', 'l-radio')], { money: 98000, xp: 3600, rep: 3, items: [['g-frag', 2], ['med-kick', 1]] }, 'It was a love letter. All that money and all those people, and it was a love letter, and it was on the ribbon in front of the worst order in the world, and he was ashamed that somebody would read them together. I cut it out with scissors. I have posted it. She writes back every week.'],
  ['a-sunday', 'cousin', 'Sunday Lunch', ['f-debt'], 11, 'My aunt wishes to meet you. This is not a thing she does. Leave food for three in the Laundry at the hotel, she will send somebody down. Look in the Boiler Room for her good plates. Then sit in the Winter Garden and eat something, properly, with your back straight. And no shooting. She will know.',
    [plant('resort', 'laundry', 'food', 3), search('resort', 'boiler'), use('resort', 'glasshouse', 'food'), leave('resort', { quiet: true })], { money: 125000, xp: 4500, rep: 4, items: [['rig-quartermaster', 1]] }, 'She says you eat nicely. She was wearing the perfume. I should perhaps have mentioned that my aunt and my mother are the same person, it is a matter of taxes. She has decided that you are my cousin. Welcome. It is a terrible family.'],
  ['a-teeth', 'halvard', 'Two Crosses, Top Row', ['district-static'], 9, 'My driver lost two front teeth on Depot Road, on the ice, being sensible. After that he could not whistle an S to save his life. The man on the radio can. Get me the dental chart from the Dispensary so I know I am not going mad. Then sit in the Exchange, under the relay, for as long as it takes to hear all four bars, and get a look at two of the people up there.',
    [find('dental'), hold('relay', 'exchange', 45), spy('relay', 'contractor', 2)], { money: 86000, xp: 3300, rep: 3, items: [['tool-sensor', 1], ['l-battery', 2]] }, 'Two crosses. Top row. So that is not him whistling. That is somebody with a full set of teeth and my driver’s tune. Then where is my driver?'],
  ['a-anton', 'maren', 'Somebody Left a Light On', ['f-lantern'], 6, 'It is out, and I still see it. So we will do it properly. Anton used to sit up in Fire Watch. Put a battery in there, a good one. Then go down to Dry Tarn and throw one of those bright ones, so we can see it from the canteen. And do not shoot anybody. Not for this.',
    [plant('blackpine', 'watch', 'l-battery'), signal('blackpine', 'tarn', 'g-lark'), leave('blackpine', { quiet: true })], { money: 47000, xp: 2100, rep: 3, items: [['med-field', 1]] }, 'We all stood at the window. Nobody said anything. Then somebody started the washing up. That is the end of it. No more of them on Anton’s account. He would have hated the noise.', 'scav'],
  ['a-last-row', 'maren', 'The Last Row', ['district-guide'], 8, 'Two bedrolls gone, and one of them was his. He never left a row half done. Go and look at the last trees he planted, on the Elk Meadow, and stay until you have counted them. Look at the Fire Cistern, he kept his flask there. And give the Tree Nursery some water. Somebody has to, until he is back.',
    [hold('blackpine', 'meadow', 45), find('flask'), plant('blackpine', 'nursery', 'l-water', 2)], { money: 59000, xp: 2600, rep: 3, items: [['bag-freight', 1]] }, 'He rinsed it. He finished the row, and rinsed his flask, and put it away, and went after a boy who was afraid of the clearing. That is not a man who was lost. That is a man who meant to be gone for a while. I have put up a hook for his coat.', 'scav'],
  ['a-seat-forty', 'maren', 'Seat Forty', ['night-guard'], 9, 'They kept a seat for every one of us. Mine is forty. Bring me the card from Left Luggage. Then sit in the Waiting Room for a minute, like a person with a ticket, and have something to eat in Dockers’ Hall on the way out. I want somebody to have done it, at least once.',
    [find('seatcard'), hold('freight', 'waiting', 60), use('freight', 'dockers', 'food')], { money: 66000, xp: 2800, rep: 3, items: [['l-stew', 2], ['med-kick', 1]] }, 'By the window. Look, in pencil, and then somebody went over it in ink. They were sure of us. When the train runs I will take it to the end of the line and straight back, because there is supper to do.', 'scav'],
  ['f-parcel', 'maren', 'Manna', ['s1'], 2, 'When something comes down on a parachute the ones in matching clothes run at it like geese. You are quicker than a goose. Get there first, take something out of it and bring yourself home. We will see what it is when it is on the table.',
    [event('drop', 'shipment', 'convoy')], { money: 13500, xp: 650, rep: 1, items: [['l-stew', 1]] }, 'Well, you cannot eat it. But somebody will give us something we can eat for it.', 'scav'],
  ['f-lantern', 'maren', 'Anton’s Lantern', ['s5', 'pine-seed'], 5, 'One of them kept it. Anton’s lantern. He wears it on his belt at Blackpine and people have seen it going about at night. Ask on the radio where he has been. You need not bring the lantern. I only want it to stop.',
    [hunt('blackpine')], { money: 34000, xp: 1700, rep: 2, items: [['med-field', 1]] }, 'Then it is out. Good. Sit. I will tell you about Anton, he was a terrible cook.', 'scav'],
];

/** What each step wants, by the job and the step: 'job/step'. Also the name of the box something is left in. */
export const siteOf = (id, i) => `plant-${id}/${i}`;
export const DROPS = Object.entries(FIELDWORK).flatMap(([id, [steps]]) => Object.entries(steps).map(([i, g]) => [id, i, g])).concat(ERRANDS.flatMap((e) => e[6].map((g, i) => [e[0], i, g]))).filter(([, , g]) => g.do === 'plant')
  .map(([id, i, g]) => ({ id: siteOf(id, i), map: g.map, zone: g.zone, kind: 'locker', plant: true, quest: id }));

export function applyFieldwork(quests) {
  for (const q of quests) {
    const w = FIELDWORK[q.id]; if (!w) continue; const [steps, text, done, pay] = w;
    // The Postmaster's round still goes by the rooms the job used to send you to.
    q.rooms = q.goals; q.goals = q.goals.map((g, i) => steps[i] ? { ...steps[i], ...(steps[i].do === 'plant' ? { site: siteOf(q.id, i) } : {}) } : g);
    q.text = text; if (done) q.done = done; if (pay) q.reward = { ...q.reward, money: (q.reward.money || 0) + pay };
  }
}
