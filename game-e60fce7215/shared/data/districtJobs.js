import { longRaids, rebuilt } from '../world/maps/longRaids.js';

// The two surveys share a save. Each leg keeps its meaning and index across
// scales. Only the place changes. Never pay twice for switching surveys.
const leg = action => (standard, expanded) => ({
  do: action, standard, expanded, n: 1,
});
const visit=leg('visit'), search=leg('search'), cut=leg('cut'), restore=leg('restore');
const jobs=[];
function district(map) {
  return (id, from, level, after, name, text, done, ...legs) => {
    const scav=from==='maren';
    const money=(scav ? 5000 : 8500) + level*(scav ? 1800 : 3000) + (legs.length-2)*2000;
    const xp=(scav ? 160 : 240) + level*(scav ? 75 : 135) + (legs.length-2)*80;
    jobs.push({id:'district-'+id,from,level,after:[after],name,text,done,district:map,
      ...(scav ? {side:'scav'} : {}), goals:legs.map(({standard,expanded,...g})=>standard===undefined?{...g,map}:({...g,map,zone:longRaids||rebuilt(map)?'outer-'+expanded:standard})),
      reward:{money,xp,rep:1}});
  };
}

const customs=district('checkpoint');
customs('tare','vessel',2,'v1','Empty Weight',
  'A driver charged us for twelve tonnes of air. Check his stop, look through the paperwork and see where the truck finally parked.',
  'He weighed the same load on both sides of the border. We paid him twice.',
  search('impound','weighbridge'),visit('booths','rail-checkpoint'),search('garage','south-barracks'));
customs('night-bus','marchetti',3,'m4','The Night Bus',
  'None of the passengers made a claim. The driver made thirty. Walk the route and check the baggage.',
  'Thirty numbered tickets, still on the roll. I shall write him one letter.',
  visit('coach','red-junction'),search('flats','inspection-shed'),visit('pension','customs-annex'));
customs('dark-lane','cousin',5,'c1','Blind Side',
  'A light over the road picks out every passing face. I need one dark crossing and a look at what the guards left behind.',
  'My sister crossed with her own passport. First time in years.',
  cut('police','gatehouse'),visit('watch','crossroads'),search('dogrun','signal-stores'));
customs('voices','halvard',7,'h1','Spare Frequency',
  'There is a voice on the convoy channel. Trace the supply run and bring the local circuit back up so I can answer.',
  'That little whistle before the call sign. My old driver still has his front teeth missing.',
  visit('compound','border-depot'),search('bondhouse','vehicle-reserve'),restore('garage-row','radio-farm'));
customs('kettle','maren',2,'s1','Second Kettle',
  'There are people sleeping out by the road. Find somewhere warm, check the supplies and get the lights back on.',
  'Leave that second kettle full. They will be along after dark.',
  visit('bakehouse','transit-camp'),search('chemist','supply-convoy'),restore('bazaar','oil-exchange'));

const freight=district('freight');
freight('short-ton','vessel',3,'line01','A Short Ton',
  'The same consignment cleared two different yards. I want to know where the crate seals changed.',
  'New wax over old string. The seals never left the yard.',
  visit('interchange','container-port'),search('parcels','customs-bond'),search('luggage','freeport'));
freight('cooler','ridgeway',4,'line02','Keep Cool',
  'My coolers made it to the water. Find the packing list, check the crossing and restart the refrigeration circuit.',
  'Still cold inside. That buys us another morning.',
  search('netaid','harbour-office'),visit('bridge','channel-bridge'),restore('cold','cold-store'));
freight('stripped','marchetti',6,'line02','Sold for Parts',
  'They insured a working vessel. The photographs show a bare hull. Check the salvage lots and see what is left on the slip.',
  'They even sold the bell. I bought it back for the widow.',
  search('boatyard','breakers-yard'),visit('dock','dry-dock'),search('engine','salvage-slip'));
freight('low-tide','cousin',8,'line03','Low Tide',
  'There is one stretch where you can walk the pilings at low water. Kill the glare, check the cargo and walk the end of the pier.',
  'The tide took the footprints. It always does.',
  cut('net','fuel-jetty'),search('hold','lost-cargo'),visit('pilot','salvage-slip'));
freight('supper','maren',3,'s1','Supper by the Water',
  'The dock hands kept a tin under the counter for anyone who missed supper. Check the stores and see whether the old walk is safe.',
  'The lid still says Thursday. It was always fish on Thursday.',
  search('auction','fish-market'),visit('dockers','north-pier'),search('tackle','coal-siding'));

const mill=district('mill');
mill('carbon','vessel',3,'line01','Carbon Copy',
  'There are two copies of every order. Compare the ones in storage with the marks at dispatch.',
  'The top sheet says paper. Underneath it says passenger.',
  search('depot','kiln-row'),visit('dispatch','sorting-office'),search('sorting','charcoal-pits'));
mill('waterline','ridgeway',5,'mill-bell','Above the Waterline',
  'The water has been coming up brown. Check the intake route and put the filters back on.',
  'Clear enough to see the bottom of the cup again.',
  visit('weir','switch-house'),search('pumps','silage-plant'),restore('filter','water-tower'));
mill('woodcut','cousin',6,'mill-bell','Chalk Ends',
  'Look for chalked timber along the run. The cutters keep their own tally in the tool boxes.',
  'Six short strokes and a long one. Seven families still drawing wood.',
  visit('span','log-pond'),search('shed','log-exchange'),search('boiler','saw-shed'));
mill('whistle','marchetti',8,'line-slip','After the Whistle',
  'A mill cannot run without a crew. Check where they slept, where their kit went and cut the power on the idle line.',
  'Two sets of boots per man. One pair always standing by the clock.',
  visit('lodge','mill-cottages'),search('vaulted','woodcutters-camp'),cut('pulper','pulpworks'));
mill('raft','maren',4,'s1','Raft Money',
  'The ferryman hid small change in a box for children who came alone. Look around and tell me if the landing is still there.',
  'Enough for two crossings. I will keep it by the door.',
  search('square','timber-yard'),visit('lock','lower-locks'));

const forest=district('blackpine');
forest('sparks','ridgeway',4,'line01','Cold Ash',
  'Even a dead fire can walk underground. Check the scar, search the crew supplies and get the warning lights working.',
  'A thin line of smoke was all the warning they had last time.',
  visit('burn','burn-scar'),search('rescue','lower-camp'),restore('cistern-pine','fire-lookout'));
forest('blind','cousin',5,'pine-watch','Upwind',
  'Somebody is hunting on a closed hillside. Look over the clearing and check what they carry up there.',
  'Not a single spent cartridge. They were counting trucks.',
  visit('meadow','north-clearing'),search('hides','fox-hunt'),visit('landing','dry-creek'));
forest('fence','marchetti',7,'pine-watch','The Missing Fence',
  'The survey puts a fence along the ridge. Walk the far end and check the stores for wire.',
  'One roll of wire bought every spring. The fence is still on paper.',
  visit('tarn','east-bluff'),search('shed','elk-crossing'),search('outfit','cedar-hollow'));
forest('hide','halvard',9,'pine-watch','Under Canvas',
  'Somebody has set up a listening camp under the trees. Trace the trail, cut the light and check their hiding place.',
  'They were listening to the birds. I had quite forgotten people did that.',
  visit('ranger','tree-nursery'),cut('culvert','pine-lodge'),search('hides','old-hide'));
forest('trap','maren',4,'s1','The Long Line',
  'My brother walked this line with a little sack of salt. Check his box and follow the trail to the water.',
  'A pinch for the fish and a pinch for the walk home.',
  visit('meadow','trappers-pool'),search('outfit','fish-camp'));
forest('guide','maren',7,'district-trap','Two Bedrolls',
  'One guide went back for a boy who was afraid to cross the open ground. See if they left their packs at camp.',
  'Two bedrolls missing. Good. They went together.',
  visit('landing','high-meadow'),search('rescue','ranger-camp'));

const hotel=district('resort');
hotel('late','marchetti',5,'line02','Late Checkout',
  'A guest kept three addresses on one room bill. Look over the lodgings and see where the luggage ended up.',
  'The handwriting changes halfway down the bill. He was renting out his room.',
  search('chalet-e','hillside-villas'),visit('chalet-w','west-cabins'),search('stag','pine-court'));
hotel('patrol','ridgeway',6,'line05','Red Pennant',
  'The patrol marked a casualty route with red pennants. Check the medical stores, walk the approach and restore the lights.',
  'A clear run all the way down. The stretcher crew will be grateful.',
  search('rinkaid','rescue-post'),visit('lift','gondola-base'),restore('skate','ice-rink'));
hotel('guestbook','vessel',7,'line05','Names in Pencil',
  'The permanent guests signed in pencil. Compare the registers and visit the place they met on Sundays.',
  'A list of first names. The children signed themselves in.',
  search('club','lake-club'),visit('festival','chapel-green'),search('pine','north-lift'));
hotel('lights','cousin',8,'line05','Closing Night',
  'The lights come on every evening for an audience that never arrives. Check the route backstage and pull the switch.',
  'For the first time in a year I could see the stars over the seats.',
  visit('ice','passageway'),search('radio','ridge-lodge'),cut('stands','power-yard'));
hotel('room-key','marchetti',10,'district-late','The Master Key',
  'A single master key is listed on three inventories. Check both ends of the staff route and the rooms between.',
  'The cleaners made a copy for every floor. Sensible people.',
  visit('hare','summit-hotel'),search('staff','lower-chalets'),search('chalet-n','piste-lodge'));
hotel('lesson','maren',5,'s4','First Lesson',
  'The little ones made the trip in boots two sizes too big. Check their kit and make sure the ride home still runs.',
  'I have a basket of wool socks for the next class.',
  search('nursery','snow-school'),visit('garage','ski-tow'),search('lodge','bus-terminus'));

const pit=district('quarry');
pit('bench','vessel',6,'line02','Bench Marks',
  'The shift sheet calls for one more cut. Check the office records and walk the edge of the works.',
  'They moved the line with a pencil. Saved a month of digging.',
  search('office','foreman-camp'),visit('rim','slag-heap'),search('depot','blasting-store'));
pit('axle','marchetti',7,'line-pit','Bent Axle',
  'A driver blames the grade. Check his tools, walk the ramp and see what the repair crew put aside.',
  'A cracked axle painted over three times. The grade is innocent.',
  search('parts','cut-stone'),visit('east','east-ramp'),search('garage','haul-garage'));
pit('wash','ridgeway',8,'line-pit','Dust in the Water',
  'Wash water is getting into the drinking supply. Inspect the runoff and shut down the line until it clears.',
  'I left a jar on the sill. Half an inch of stone settled out overnight.',
  visit('bend','test-pit'),search('baths','gravel-wash'),cut('intake','dredge-works'));
pit('rattle','halvard',10,'line06','The Rattle',
  'Something knocks in threes when the machinery stops. Check the equipment, walk the approach and start it up again.',
  'An old pipe ringing against the wall. Nobody trapped below it.',
  search('screen','equipment-park'),visit('west','west-ramp'),restore('tail','drill-tower'));
pit('lunch','maren',6,'s4','Lunch Pails',
  'The men used to leave half their lunch for the late shift. See what is left along the haul road.',
  'Every pail washed and put back. They expected another shift.',
  search('canteen','sorting-belt'),visit('belt','boulder-road'),search('parts','aggregate-bin'));

const summit=district('relay');
summit('static','halvard',7,'line05','Static at Noon',
  'Every noon the receiver spits out six seconds of weather. Trace the cable run and restart the local supply.',
  'There it is. Six seconds of rain against a tin roof.',
  visit('array','radio-hill'),search('plates','doppler-site'),restore('exchange','repeater-6'));
summit('cargo','vessel',8,'line06','Grounded',
  'A cargo flight reported an arrival before it took off. Check the ground crew records and the landing route.',
  'The pilot signed from a truck. That explains the mileage.',
  visit('parachute','air-strip'),search('motor','snowcat-depot'),search('fuel','cable-station'));
summit('white','ridgeway',9,'line06','White Room',
  'My rescue team lost its bearings. Check the lookout, find the emergency stocks and bring up the lamps.',
  'The first light appeared right under their feet. They were standing on the roof.',
  visit('pass','fog-station'),search('cache','avalanche-post'),restore('rescue','weather-annex'));
summit('frost','cousin',10,'line07','Frost on the Line',
  'The night shift has been running a private radio service. Trace the feed and give them a quiet evening.',
  'Three requests for love songs and one for a lift down the mountain.',
  search('cryolab','ice-observatory'),visit('summit','signal-school'),cut('cooling','generator-yard'));
summit('spare','marchetti',11,'district-cargo','Spare Driver',
  'Two drivers booked the same truck. Check the supply records and see whether the pass could take two vehicles.',
  'The second driver is a dog. They entered him on the form for the meal allowance.',
  search('stores-south','supply-camp'),visit('ridgeway','east-notch'));
summit('blankets','maren',7,'s8','Wool and Wire',
  'A driver promised me two blankets for a length of copper. Find his kit and see if the signal is back.',
  'He sent three. One for the man who brought them.',
  search('refuge','motor-pool'),visit('rectifier','east-relay'));

const underground=district('tunnels');
underground('pressure','ridgeway',9,'line07','Breathing Room',
  'There is a sharp taste to the air below the station. Trace the valves and check the filter stock.',
  'Fresh cartridges still in their paper. I can send a crew down.',
  visit('cistern','valve-bank'),search('vault','filter-hall'));
underground('cart','vessel',10,'line08','Hand Car',
  'A little maintenance trolley made a trip after the last passenger train. Check the tools and walk its route.',
  'A child drew the journey on the back of the docket. Six wheels and a very large moon.',
  search('refit','service-bays'),visit('gallery','crosscut'),search('workshop','pump-control'));
underground('wire','maren',9,'s10','The Bell Pull',
  'We used to ring a bell for supper underground. Find the wire stores and follow the old run.',
  'Give it two pulls if you want a second helping.',
  search('reserves','cable-store'),visit('stores','ore-line'));

export const districtJobs=jobs;

// A second main story advances alongside Train 217. Keep its numbering,
// route gates and final reward independent of the original campaign.
const night=[];
function chapter(map,gate,level,from,name,text,done,...legs) {
  const number=night.length+1;
  night.push({id:'night-line-'+number,nightChapter:number,district:map,level,from,name,text,done,
    after:[gate,...(number>1?[night.at(-1).id]:[])],
    goals:legs.map(({standard,expanded,...g})=>standard===undefined?{...g,map}:({...g,map,zone:longRaids||rebuilt(map)?'outer-'+expanded:standard})),
    reward:{money:14000+level*4100,xp:550+level*230,rep:2,
      items:number===8?[['rifle-signal',1],['762-ap',40]]:[['med-tin',1]]}});
}
const kill=(who,n=1,boss)=>({do:'kill',who,n,boss});
const proof=item=>({do:'give',item,n:1,bossFile:true});

chapter('checkpoint','line01',2,'vessel','The Other Platform',
  'Someone issued a night pass after the last train left. Follow the trucks through both checkpoints. The Registrar has a copy in his pocket.',
  'This punch has a chipped tooth. The same mark is on every ticket from the night ferry.',
  visit('booths','weighbridge'),search('bondhouse','customs-annex'),
  kill('boss',1,'registrar'),proof('proof-pass'));
chapter('freight','line01',3,'vessel','Manifest of Names',
  'A patrol is moving freight between the quay and the bonded stores. Break up the detail and find the passenger count.',
  'They booked thirty children as thirty sacks of mail. I signed the transfer.',
  search('dockers','customs-bond'),visit('quay','container-port'),kill('detail',2));
chapter('mill','line01',3,'ridgeway','Paper Boats',
  'My patients folded their tickets into boats and let them go in the canal. Follow the water upstream. Get the lamps on before the next boat comes through.',
  'A child drew a pine tree where the station name should be. I know that trail.',
  visit('lock','lower-locks'),restore('filter','sorting-office'),search('lodge','mill-cottages'));
chapter('blackpine','line01',4,'ridgeway','The Guide’s Coat',
  'A guide took the children across the ridge. The patrol captain took his coat. Find the camp, check the trail and take down whoever commands that patrol now.',
  'They stitched a hotel laundry tag inside the collar. Number 217.',
  search('hides','ranger-camp'),visit('tarn','east-bluff'),kill('boss'));
chapter('resort','line02',5,'vessel','No Charge for Children',
  'The guest list stops one floor short. Check where the coaches unloaded, then the staff quarters. The Concierge keeps a carbon copy in his coat. His guards know why.',
  'Room 217 was a meeting place. The names went out through a service door under the kitchen.',
  visit('lift','bus-terminus'),search('staff','hillside-villas'),kill('guard',2),
  kill('boss',1,'concierge'),proof('proof-room'));
chapter('quarry','line02',6,'ridgeway','Dust on the Blankets',
  'I found quarry grit in the seams of their blankets. Follow the haul road, shut down the floodlights and clear the escort from the works.',
  'A single wheel track in the powder, then a dozen pairs of little boots beside it.',
  visit('bend','boulder-road'),cut('intake','haul-garage'),search('parts','equipment-park'),kill('detail',2));
chapter('relay','line05',7,'vessel','Two Short, One Long',
  'Three bursts went out the night they disappeared. Trace the transmitter. The officer on duty is still jamming that channel.',
  'The reply came from below the mountain. It was the sound of a station bell.',
  search('plates','signal-school'),restore('exchange','cable-station'),visit('summit','radio-hill'),kill('boss'));
chapter('tunnels','line07',9,'ridgeway','The Last Signal',
  'The Warden wrote down every signal that passed under the hill. Clear his guard, check both ends of the service line and bring back the strip from his pockets.',
  'Thirty arrived. Thirty walked out. There is a thirty-first name in the margin. The guide made it too.',
  visit('gallery','crosscut'),search('reserves','cable-store'),kill('guard',2),
  kill('boss',1,'warden'),proof('proof-signal'));

export const NIGHT_LINE=night;
