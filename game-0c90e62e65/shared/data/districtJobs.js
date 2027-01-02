// Goal indexes also identify partial credit in saves. Keep their actions and
// order, and pin the actual rooms on the current survey, including the floor.
const leg = action => zone => ({do:action,zone,n:1});
const visit=leg('visit'), search=leg('search'), cut=leg('cut'), restore=leg('restore');
const prizes={tare:'rig-sorter',trap:'bag-quiver',guide:'helm-skylark','room-key':'bag-aid',spare:'rig-porcelain'};
const jobs=[];
function district(map) {
  return (id, from, level, after, name, text, done, ...legs) => {
    const scav=from==='maren';
    const money=(scav ? 5000 : 8500) + level*(scav ? 1800 : 3000) + (legs.length-2)*2000;
    const xp=(scav ? 160 : 240) + level*(scav ? 75 : 135) + (legs.length-2)*80;
    jobs.push({id:'district-'+id,from,level,after:[after],name,text,done,district:map,
      ...(scav ? {side:'scav'} : {}), goals:legs.map(g=>({...g,map})),
      reward:{money,xp,rep:1,...(prizes[id]?{items:[[prizes[id],1]]}:{})}});
  };
}

const customs=district('checkpoint');
customs('tare','vessel',2,'v1','Empty Weight',
  'The truck weighed twelve tonnes less when they seized it. Look through the Evidence Lockup downstairs, walk the impound and check the Kennels for the missing cargo.',
  'He weighed the same load on both sides of the border. We paid him twice.',
  search('custody'),visit('impound'),search('dogrun'));
customs('night-bus','marchetti',3,'m4','The Night Bus',
  'The night bus stopped at the Coach Station. Look through the claims at Night Court and see how many beds the driver booked at Pension No. 4.',
  'Thirty numbered tickets, still on the roll. I shall write him one letter.',
  visit('coach'),search('police'),visit('pension'));
customs('dark-lane','cousin',5,'c1','Blind Side',
  'Cut the light at the Guard Post. Walk through the cellar the couriers use and search Customs Hall for the passports.',
  'My sister crossed with her own passport. First time in years.',
  cut('post'),visit('hideout'),search('customs'));
customs('voices','halvard',7,'h1','Spare Frequency',
  'Someone ran a wire up to the Warehouse Mezzanine. Trace it through the eastern Motor Pool and bring the Watch House radio back up.',
  'That little whistle before the call sign. My old driver still has his front teeth missing.',
  visit('mezzanine'),search('garage-row'),restore('watch'));
customs('kettle','maren',2,'s1','Second Kettle',
  'Go by the Covered Market, search the Bakehouse for supplies and get the western Motor Pool lights back on. The night bus comes in there now.',
  'Leave that second kettle full. They will be along after dark.',
  visit('bazaar'),search('bakehouse'),restore('garage'));

const freight=district('freight');
freight('short-ton','vessel',3,'line01','A Short Ton',
  'Take the stairs to the Cargo Deck. Compare the log in the Wheelhouse with the copy in Dockers’ Hall. One of those seals has been opened twice.',
  'New wax over old string. The seals never left the yard.',
  visit('hold-level-2'),search('bridge-level-3'),search('dockers'));
freight('cooler','ridgeway',4,'line02','Keep Cool',
  'The Harbour Pilot signed for my coolers. Check his office, walk past the Chandlery and put the Port Infirmary back on the circuit.',
  'Still cold inside. That buys us another morning.',
  search('pilot'),visit('tackle'),restore('netaid'));
freight('stripped','marchetti',6,'line02','Sold for Parts',
  'They insured a working vessel. Search the Parts Depot, walk the bridge and check Engine Control upstairs for what the crew sold.',
  'They even sold the bell. I bought it back for the widow.',
  search('parts'),visit('bridge'),search('engine-level-2'));
freight('low-tide','cousin',8,'line03','Low Tide',
  'Kill the glare at Bonded Spirits. Check the Dead Letter Office for a tide table and see who made it to the Hull Workshop.',
  'The tide took the footprints. It always does.',
  cut('distillery'),search('parcels'),visit('boatyard'));
freight('supper','maren',3,'s1','Supper by the Water',
  'The dock hands kept a tin under the counter for anyone who missed supper. Check the stores and see whether the old walk is safe.',
  'The lid still says Thursday. It was always fish on Thursday.',
  search('auction'),visit('net'),search('diesel'));

const mill=district('mill');
mill('carbon','vessel',3,'line01','Carbon Copy',
  'The Steam House kept a carbon of every order. Take the stairs to Mill Records and compare the routing marks with the bundles in the Rag Warehouse.',
  'The top sheet says paper. Underneath it says passenger.',
  search('boiler'),visit('mill-level-4'),search('depot'));
mill('waterline','ridgeway',5,'mill-bell','Above the Waterline',
  'The tap at the Toll House runs brown. Check the Sand Filters underground and get the Bread Kitchen back on power so they can boil water.',
  'Clear enough to see the bottom of the cup again.',
  visit('dispatch'),search('filter'),restore('bakehouse'));
mill('woodcut','cousin',6,'mill-bell','Chalk Ends',
  'Look for chalk marks in the Roller Gallery. Compare the tally in the Drying Loft with the copy they hid downstairs in the Flood Archive.',
  'Six short strokes and a long one. Seven families still drawing wood.',
  visit('mill-level-2'),search('sorting'),search('vaulted'));
mill('whistle','marchetti',8,'line-slip','After the Whistle',
  'A mill cannot run without a crew. Check where they slept, where their kit went and cut the power on the idle line.',
  'Two sets of boots per man. One pair always standing by the clock.',
  visit('cottages'),search('lodge'),cut('mill'));
mill('raft','maren',4,'s1','Raft Money',
  'The Net Mender took up a collection for the ferry. Check his box and see where they tied the raft at Chapel Steps.',
  'Enough for two crossings. I will keep it by the door.',
  search('shed'),visit('chapel'));

const forest=district('blackpine');
forest('sparks','ridgeway',4,'line01','Cold Ash',
  'Check the Lightning Scar for embers, search the Tree Nursery for fire gear and get the Saw Hall lights working again.',
  'A thin line of smoke was all the warning they had last time.',
  visit('burn'),search('nursery'),restore('mill'));
forest('blind','cousin',5,'pine-watch','Upwind',
  'Somebody is watching the trucks. Walk the Fire Tower Deck, search Fire Watch and check the view from Log Landing.',
  'Not a single spent cartridge. They were counting trucks.',
  visit('tower-deck'),search('watch'),visit('landing'));
forest('fence','marchetti',7,'pine-watch','The Missing Fence',
  'Walk out to the Trail Garage. Check the Germination Lab upstairs and the Trapper’s Cabin for the fencing invoices.',
  'One roll of wire bought every spring. The fence is still on paper.',
  visit('shed'),search('seed-level-2'),search('hides'));
forest('hide','halvard',9,'pine-watch','Under Canvas',
  'The microphone leads into the Storm Culvert. Cut the lodge power and check the planting crew’s quarters for a listening set.',
  'They were listening to the birds. I had quite forgotten people did that.',
  visit('culvert'),cut('lodge'),search('bunk'));
forest('trap','maren',4,'s1','The Long Line',
  'My brother marked his salt trail in the Ranger Map Room upstairs. Walk his route to Canoe Hire and check the box he left there.',
  'A pinch for the fish and a pinch for the walk home.',
  visit('ranger-level-2'),search('outfit'));
forest('guide','maren',7,'district-trap','Two Bedrolls',
  'A guide went back for a boy afraid of the clearing. Check the Helitack Base and look upstairs in the Crew Dormitory for their bedrolls.',
  'Two bedrolls missing. Good. They went together.',
  visit('rescue'),search('bunk-level-2'));

const hotel=district('resort');
hotel('late','marchetti',5,'line02','Late Checkout',
  'A guest kept three addresses on one bill. Check the East Loft for a forwarding slip, visit West Chalet and look for the signature at the Alpine Bar.',
  'The handwriting changes halfway down the bill. He was renting out his room.',
  search('chalet-e-level-2'),visit('chalet-w'),search('tavern'));
hotel('patrol','ridgeway',6,'line05','Red Pennant',
  'The patrol marked a casualty route with red pennants. Check the medical stores, walk the approach and restore the lights.',
  'A clear run all the way down. The stretcher crew will be grateful.',
  search('staff'),visit('lift'),restore('skate'));
hotel('guestbook','vessel',7,'line05','Names in Pencil',
  'The permanent guests signed in pencil. Compare the Curling Club register and the log upstairs on the Lift Platform. Their Sunday meeting place was the Bathhouse.',
  'A list of first names. The children signed themselves in.',
  search('club'),visit('spa'),search('lift-level-2'));
hotel('lights','cousin',8,'line05','Closing Night',
  'Walk across Lantern Rink after the last performance. Look for the switch diagram at Ski Patrol and cut the power at the Ski Shop.',
  'For the first time in a year I could see the stars over the seats.',
  visit('ice'),search('lodge'),cut('garage'));
hotel('room-key','marchetti',10,'district-late','The Master Key',
  'A single master key is listed on three inventories. Check both ends of the staff route and the rooms between.',
  'The cleaners made a copy for every floor. Sensible people.',
  visit('hotel'),search('rinkaid'),search('chalet-n'));
hotel('lesson','maren',5,'s4','First Lesson',
  'The children left Ski School in borrowed boots. Check the lost property, walk the Promenade and search the Sleigh Barn for their ride home.',
  'I have a basket of wool socks for the next class.',
  search('nursery'),visit('path'),search('barn'));

const pit=district('quarry');
pit('bench','vessel',6,'line02','Bench Marks',
  'The shift sheet calls for one more cut. Check the office records and walk the edge of the works.',
  'They moved the line with a pencil. Saved a month of digging.',
  search('office'),visit('depot'),search('weigh'));
pit('axle','marchetti',7,'line-pit','Bent Axle',
  'Check the Bit Store, walk the Winch Gallery and look upstairs in Hoist Controls for the last brake inspection. All three are at Redwater Quarry.',
  'A cracked axle painted over three times. The grade is innocent.',
  search('parts'),visit('winch-level-3'),search('winch-level-4'));
pit('wash','ridgeway',8,'line-pit','Dust in the Water',
  'Wash water is getting into the drinking supply. Inspect the runoff and shut down the line until it clears.',
  'I left a jar on the sill. Half an inch of stone settled out overnight.',
  visit('store'),search('baths'),cut('pump-hall'));
pit('rattle','halvard',10,'line06','The Rattle',
  'Three knocks every time the belt stops. Check Screen Controls, listen at Copper Canteen and restart the circuit at Assay House.',
  'An old pipe ringing against the wall. Nobody trapped below it.',
  search('screen-level-3'),visit('canteen'),restore('assay'));
pit('lunch','maren',6,'s4','Lunch Pails',
  'Check Screen House for lunch pails and look in the Refuge Chamber below. The list of men on the late shift is upstairs in Shift Records.',
  'Every pail washed and put back. They expected another shift.',
  search('screen'),visit('refuge'),search('office-level-2'));

const summit=district('relay');
summit('static','halvard',7,'line05','Static at Noon',
  'At noon somebody plays six seconds of rain. Visit the Exchange below ground, check Tracking Station and power up the Tape Library.',
  'There it is. Six seconds of rain against a tin roof.',
  visit('exchange'),search('array'),restore('records'));
summit('cargo','vessel',8,'line06','Grounded',
  'A cargo flight landed before it took off. Walk the Fuel House, check the Drop Store and compare the times upstairs in Tracking Control.',
  'The pilot signed from a truck. That explains the mileage.',
  visit('fuel'),search('parachute'),search('array-level-2'));
summit('white','ridgeway',9,'line06','White Room',
  'My rescue team lost the trail. Go up to the Forecast Office, check the Command Bunker for emergency stocks and bring up the Storm Shelter lamps.',
  'The first light appeared right under their feet. They were standing on the roof.',
  visit('weather-level-2'),search('bunker'),restore('refuge'));
summit('frost','cousin',10,'line07','Frost on the Line',
  'The night shift has been running a private radio service. Trace the feed and give them a quiet evening.',
  'Three requests for love songs and one for a lift down the mountain.',
  search('cryolab'),visit('plates'),cut('batteries'));
summit('spare','marchetti',11,'district-cargo','Spare Driver',
  'Two drivers booked one truck. Check the duty list upstairs in Crew Bunks and walk out to the Avalanche Cache.',
  'The second driver is a dog. They entered him on the form for the meal allowance.',
  search('dorm-level-2'),visit('cache'));
summit('blankets','maren',7,'s8','Wool and Wire',
  'A driver promised me two blankets for a length of copper. Search the Snowcat Shed at Summit Relay, then go to Converter Hall and look for the signal.',
  'He sent three. One for the man who brought them.',
  search('motor'),visit('rectifier'));

const underground=district('tunnels');
underground('pressure','ridgeway',9,'line07','Breathing Room',
  'There is a sharp taste to the air below the station. Trace the valves and check the filter stock.',
  'Fresh cartridges still in their paper. I can send a crew down.',
  visit('vault'),search('stores'));
underground('cart','vessel',10,'line08','Hand Car',
  'A trolley carried passengers after closing. Search the Repair Bay, walk the Pressure Gauges platform and check the Rotor Gallery for its docket.',
  'A child drew the journey on the back of the docket. Six wheels and a very large moon.',
  search('refit'),visit('pump-hall-level-2'),search('turbines-level-2'));
underground('wire','maren',9,'s10','The Bell Pull',
  'We used to ring a bell for supper underground. Find the wire stores and follow the old run.',
  'Give it two pulls if you want a second helping.',
  search('workshop'),visit('barracks'));

// Eight for places hardly anybody went (shared/world/draws.js). Keep them last.
customs('third-floor','marchetti',3,'m4','Third Floor, No Lift',
  'A family at Courtyard Flats left in one night and paid the rent for a year. Look through their rooms, light the lamps at the Toll Office so the porter will talk, and see what the Old Rectory wrote down.',
  'Christened, married and buried in one book, all on a Tuesday. Those were not their names.',
  search('flats'),restore('posthouse'),search('rectory'));
freight('ballast','cousin',5,'line02','Ballast',
  'That ship in the Freight Yard sits too high for a full one. Look in the Open Hold, shut the Hull Workshop down before they move the rest, and find out at the Dispatch Office where the weight went.',
  'Forty tonnes of sand. Somebody insured it as copper.',
  search('hold'),cut('boatyard'),search('dispatch'));
mill('dry-shelf','halvard',6,'line01','The Dry Shelf',
  'The river at Millrace took every page but one shelf. Search the Flood Archive, then put a light on in Pilgrim House so whoever saved it knows we came.',
  'Dry as the day they were written. Someone carried them up in the night, one box at a time.',
  search('vaulted'),restore('lodge'));
forest('lookout','halvard',6,'pine-watch','Nothing to Report',
  'The lookout at Blackpine signed the same line for forty nights. Search the Fire Watch, get the radio power back at the Helitack Base and find his pay at Mill Payroll.',
  'Nobody was up there. He drew double wages for the view.',
  search('watch'),restore('rescue'),search('payroll'));
hotel('cellar-book','vessel',7,'line05','The Cellar Book',
  'The hotel bought wine all winter for guests it never had. Search the Wine Cellar, then cut the pumps at Thermal Springs. Something has been keeping that cellar warm.',
  'There is a door behind the third rack. The bottles were there to keep people from leaning on it.',
  search('wine'),cut('bores'));
pit('short-fuse','marchetti',7,'line02','Short Fuse',
  'The Powder Vault is six cases light and the books balance. It is at Redwater Quarry. Search the vault, then the Survey Cabin for a map with one hole too many.',
  'A shaft that is not on any drawing. I am not sending anybody down it. Not yet.',
  search('depot'),search('print'));
summit('cold-start','cousin',8,'line05','Cold Start',
  'There is a snowcat up at Summit Relay that starts first time. Look through the Snowcat Shed and find what they were cooling in the Cooling Plant before they left.',
  'Good engine. I would not drink anything out of that plant, though.',
  search('motor'),search('cooling'));
underground('night-shift','ridgeway',9,'line07','Night Shift',
  'The last shift at the Tunnel Complex signed in and never signed out. Search the Generator Hall and the Emergency Rations for how long they thought they would be staying.',
  'Ninety days of food for eleven people. They took it all and left the tins in rows.',
  search('generators'),search('reserves'));

// The Hawks' own town. They count everything, and they have been counting what Vessel lost.
const gates=district('garrison');
gates('gates','vessel',6,'line02','Four Gates',
  'The Hawks tax every cart at four gates and write all of it down. Search the Levy Gatehouse in the south of Hawksgate, then walk to the Traverse Gatehouse in the west. I want to know which gate our lorries used.',
  'Every one through the west gate, and every one stamped “returned empty”. They were not empty when they left me.',
  search('southpost'),visit('westpost'));
gates('ration','ridgeway',6,'line02','Ration Strength',
  'A garrison of ninety draws rations for a hundred and twenty. Search the Garrison Bakery, then look through the Field Hospital for who the other thirty are. Both are in the north of Hawksgate.',
  'Thirty half portions. You do not feed soldiers half portions.',
  search('bakehouse'),search('chemist'));
gates('uniform','marchetti',7,'line02','Alterations',
  'Thirty army coats were cut down to fit somebody very much smaller. Search the Uniform Laundry, then go upstairs in the Quartermaster and search the Kit Loft for the order. It was signed at the Officers’ Mess, in the east, so search in there too.',
  'Sleeves taken up by a hand’s width. Somebody was told to be kind and did it on paper.',
  search('laundry'),search('stores-level-2'),search('union'));
gates('coach','cousin',7,'line02','Survey Coach',
  'They call it a survey coach. It has curtains. Put the lights out at the Transit Depot so nobody counts you, then search the Survey Patrol office for where that coach goes.',
  'A tram depot! They drove them to a tram depot. I know the one.',
  cut('garage'),search('watch-house'));
gates('numbers','halvard',8,'line05','Numbers Station, Hawksgate',
  'Somebody over there reads numbers at night, very gently. Climb to the Mast Room at the top of the Signals House and search it. Then get the lights back on in the Seal Office, so they can go on reading.',
  'They are not numbers. They are ages. Seven, nine, nine, eleven.',
  search('comms-level-3'),restore('mail'));
gates('command','vessel',8,'line05','Muster Roll',
  'The Provost keeps the real list. It went under Command Hall when the shooting started. Search Command Hall, then go down to the Muster Vault and search that too, then thin out the people who guard the Provost. Two will do.',
  'Thirty names in the Provost’s own hand, and beside each one: “in our care, until asked for”. I am asking.',
  search('registry'),search('vaulted'),{do:'kill',who:'guard',n:2});
gates('table','maren',6,'s4','The Long Table',
  'There is a tavern in Hawksgate called The Long Table. I like them already. Search it for whatever they give children there, and look in on the Cold Cellar under the town to see that they have enough put by.',
  'Honey cake. They bake it on Sundays. I should like to hate these people and they are not helping.',
  search('tavern'),visit('cold'));
gates('boots','maren',7,'s4','Small Boots',
  'Somebody saw a row of little boots drying on the stairs of a barracks. Search the ground floor of the First Barracks, then go upstairs and search the Second Landing. Then put the lights on in the Heating Plant, in the east. If they are there, they will be cold.',
  'Twenty-nine pairs. Dry, greased and in a row. And one pair gone.',
  search('dorm'),search('dorm-level-2'),restore('boiler'));

// Six trams under one roof. An early place, so it starts with small things, and ends on a platform with thirty cups.
const trams=district('tram');
trams('lost-tickets','vessel',2,'v1','Left on the Tram',
  'People leave everything on trams, and the Tram Depot keeps all of it. Search Lost Property on the west side, then go through the Ticket Office in the north for whoever never came to collect.',
  'Thirty parcels on thirty tickets, all handed in on one night. Nobody has ever asked for them.',
  search('lost'),search('ticket'));
trams('sand','cousin',2,'c1','Sand on the Rails',
  'Trams need dry sand to stop on ice. So do smugglers, I am told. Search the Sand Store on the south side, then look over the Workshop in the north-east.',
  'Sand, yes. And under the sand, wool. Who hides wool?',
  search('sand'),search('workshop'));
trams('power','halvard',3,'m4','Third Rail',
  'Somebody is still drawing current in the Tram Depot. Put the lights out in the Power Room, on the east side, then climb the stairs in Dispatch to the Control Room and search it for what was switched on.',
  'Heaters. One tram, every night, with all of its heaters on.',
  cut('power'),search('control'));
trams('platform','ridgeway',4,'line01','Thirty Cups',
  'There is a platform under the Tram Depot that no tram has used for years. Take the stairs down from the Boiler Room, search the Old Platform, then search the Lamp Store beside it.',
  'Cups, blankets and a bucket of sand to play in. They waited there, and somebody was kind to them while they did.',
  search('platform'),search('lamps'));
trams('soup','maren',2,'s1','Soup for the Night Shift',
  'The night shift at the Tram Depot still eats in the Canteen, on the south side. See what is left on the shelves there, then look through the Drivers’ Lockers next door.',
  'They had set thirty small bowls aside. Nobody would tell me for whom. Nobody would look at me either.',
  search('canteen'),search('lockers'));
trams('curtains','maren',4,'s4','Curtains',
  'One of those trams had curtains, same as that coach. Search the Paint Shop in the north-west for the cloth, then go through Tram 17, in the middle of the hall, and up to the Archive above Dispatch for where it went.',
  'Every night to the Old Platform, and never on the sheet. There is a strap in it put up low enough for a child to hold.',
  search('paint'),search('tram-17'),search('archive'));

// The last night of the thirty children. The last clue is at the platform
// even on nights when the train never stops here.
const lantern=district('mall');
lantern('window-coats','vessel',8,'line05','Made to Measure',
  'Search the big window in the Department Store in the north-west. Then call at the Tailor, across the West Arcade, for the order book.',
  'Thirty coats in that window. Every hem turned up, with room to let it down again.',
  search('store'),search('tailor'));
lantern('toy-bill','marchetti',8,'line05','One Receipt',
  'Try the Toy Shop beside the north entrance. Follow the work order upstairs to the Toy Workshop above Furniture Hall.',
  'One bill for thirty toys. They each chose their own. Somebody made a list in crayon.',
  search('toys'),search('toyworks'));
lantern('matinee','ridgeway',8,'line05','The Late Matinée',
  'Search the Cinema Foyer east of the north entrance. Take the stairs there and look through the Lantern Cinema above.',
  'Thirty seats taken. The ticket girl drew stars on the stubs so they could see them in the dark.',
  search('foyer'),search('cinema'));
lantern('lights-low','halvard',8,'line05','A Light Left On',
  'Go down from Furniture Hall to the Night Shelter. Search it, then restore the power in the Ice Plant next door.',
  'Thirty little beds, turned down and empty. They left together, before the ice had set.',
  search('shelter'),restore('iceplant'));
lantern('last-trace','vessel',8,'line05','All Aboard',
  'Find the list in the Security Office above Goods Hall. Search the skate bags at the edge of the Winter Garden, then check the luggage at Arcade Halt to the north.',
  'Train 217. Thirty on, thirty off at the far end. The conductor knew them all by name.',
  search('security'),search('garden'),search('halt'));
lantern('last-orders','maren',8,'s8','Last Orders',
  'Search the Food Market in the north-east, then take the stairs by the cinema to the Food Court above the market.',
  'A bag of rolls, an apple and a flask for each of them. A long way to go.',
  search('market'),search('foodcourt'));
lantern('cold-store','maren',8,'s8','Cold Store',
  'Search the lorries in the Goods Yard, east of the shops. Search Goods Hall through the dock doors and go downstairs to the Goods Cellar.',
  'No more deliveries after midnight. Even the driver went with them.',
  search('yard'),search('goods'),search('cellar'));

export const districtJobs=jobs;

// A second main story advances alongside Train 217. Keep its numbering,
// route gates and final reward independent of the original campaign.
const night=[];
function chapter(map,gate,level,from,name,text,done,...legs) {
  const number=night.length+1;
  night.push({id:'night-line-'+number,nightChapter:number,district:map,level,from,name,text,done,
    after:[gate,...(number>1?[night.at(-1).id]:[])],
    goals:legs.map(g=>({...g,map})),
    reward:{money:14000+level*4100,xp:550+level*230,rep:2,
      items:number===8?[['rifle-signal',1],['762-ap',40]]:[['med-tin',1]]}});
}
const kill=(who,n=1,boss)=>({do:'kill',who,n,boss});
const proof=item=>({do:'give',item,n:1,bossFile:true});

chapter('checkpoint','line01',2,'vessel','The Other Platform',
  'A night pass was stamped after the last train. Look upstairs in the Registry Office, search the Seizure Store and check the Registrar’s pockets for his copy.',
  'This punch has a chipped tooth. The same mark is on every ticket from the night ferry.',
  visit('registry'),search('bondhouse'),
  kill('boss',1,'registrar'),proof('proof-pass'));
chapter('freight','line01',3,'vessel','Manifest of Names',
  'A patrol is moving freight on passenger orders. Find the count upstairs in the Signal Cabin, visit Sorting Hall and break up the detail.',
  'They booked thirty children as thirty sacks of mail. I signed the transfer.',
  search('switchman-level-2'),visit('sorting'),kill('detail',2));
chapter('mill','line01',3,'ridgeway','Paper Boats',
  'My patients folded their tickets into boats. Start at the Pump Exchange, get the Wage Office lamps on and check the Finishing Room upstairs for the sheet they cut the boats from.',
  'A child drew a pine tree where the station name should be. I know that trail.',
  visit('pumps'),restore('payroll'),search('mill-level-3'));
chapter('blackpine','line01',4,'ridgeway','The Guide’s Coat',
  'A guide took the children across Dry Tarn. Search Ranger House, walk the lake bed and bring down the patrol commander who took his coat.',
  'They stitched a hotel laundry tag inside the collar. Number 217.',
  search('ranger'),visit('tarn'),kill('boss'));
chapter('resort','line02',5,'vessel','No Charge for Children',
  'The guest list stops one floor short. Visit East Chalet and search the Laundry below the hotel for a sewn number. The Concierge keeps a carbon in his coat. His guards know why.',
  'Room 217 was a meeting place. The names went out through a service door under the kitchen.',
  visit('chalet-e'),search('laundry'),kill('guard',2),
  kill('boss',1,'concierge'),proof('proof-room'));
chapter('quarry','line02',6,'ridgeway','Dust on the Blankets',
  'I found quarry grit in their blankets. Walk the Drive Floor, shut off the Haul Garage lights, check the Jack Shed and clear the escort.',
  'A single wheel track in the powder, then a dozen pairs of little boots beside it.',
  visit('winch-level-2'),cut('shop'),search('garage'),kill('detail',2));
chapter('relay','line05',7,'vessel','Two Short, One Long',
  'Three bursts went out that night. Check the Transmitter Gallery, restore power in Broadcast Hall and walk to the Telescope Enclosure. The duty officer is still jamming us.',
  'The reply came from below the mountain. It was the sound of a station bell.',
  search('broadcast-level-2'),restore('broadcast'),visit('summit'),kill('boss'));
chapter('tunnels','line07',9,'ridgeway','The Last Signal',
  'The Warden recorded every call. Visit Turbine Hall, search Hoist Controls for the log, clear the guard and bring back the strip from his pockets.',
  'Thirty arrived. Thirty walked out. There is a thirty-first name in the margin. The guide made it too.',
  visit('turbines'),search('winding-level-2'),kill('guard',2),
  kill('boss',1,'warden'),proof('proof-signal'));

export const NIGHT_LINE=night;
