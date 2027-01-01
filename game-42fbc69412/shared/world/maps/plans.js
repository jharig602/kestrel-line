import {portPlan} from './harbor.js';
import {customsPlan} from './cordon.js';
// Metres east and south, looking down on the approved aerials. Buildings use
// northwest corner and size. Routes are polylines with a half width in metres.
export const plans={
 checkpoint:customsPlan,
 freight:portPlan,
 mill:{
  roadside:[['reels', 59, 57], ['forklift', 67, 51], ['cart', 47, 69], ['pulp', 60, 76]],
  rooms:[['depot',8,12,23,17],['mill',40,12,34,29],['boiler',9,36,20,13],['payroll',38,46,17,12],['sorting',11,58,18,13],
   ['shed',12,96,24,15],['dispatch',51,93,16,15],['lodge',113,12,19,14],['clinic',111,37,21,16],['bakehouse',150,44,19,15],
   ['pumps',114,83,19,16],['laundry',146,84,22,14],['mail',142,110,20,14],['chapel',141,10,14,18],['cottages',163,14,12,13]],
  yards:[['span',74,68,36,9],['lock',76,16,34,6],['weir',69,111,42,6],['square',33,61,40,22],['levee',102,28,7,80]],
  water:[[12,[91,0],[87,32],[92,72],[87,104],[94,138]],[7,[68,98],[50,134]]],
  lines:[['road',4,[2,79],[32,79],[67,72],[139,72],[177,72]],['road',3,[34,4],[34,78],[42,96],[42,135]],['road',3,[138,3],[138,75],[138,103],[113,114],[114,134]],['trail',2,[74,18],[110,18]],['trail',2,[45,114],[114,114]],['trail',2,[63,43],[69,65]],['trail',2,[141,104],[174,104]]],
  marks:{paddle:[75,26],reels:[35,35],press:[49,24],chimney:[30,46],float:[70,97],awning:[52,61],gauge:[109,22],davit:[106,101]},
  props:[['tank',164,35],['timber',15,118],['timber',15,124],['timber',29,121],['truck',24,87],['timber',60,88]],
  targets:'boiler mill cottages payroll bakehouse dispatch sorting shed pumps laundry depot mail lodge clinic',
  cellar:'pulper filter vaulted sluice',under:[52,42],guard:'mill',haunts:'mill lodge',
  gates:[[42,131],[139,6],[110,102],[5,51],[176,72],[72,111]],spawns:[[6,7],[6,130],[174,130],[172,8],[105,48],[127,122]]
 },
 blackpine:{
  roadside:[['deadfall', 90, 68], ['stone', 111, 78], ['pickup', 134, 62]],
  rooms:[['ranger',24,24,22,16],['rescue',48,45,21,14],['watch',17,50,15,10],['mill',161,22,35,17],['payroll',173,45,19,13],['shed',200,39,17,13],
   ['hides',21,103,17,11],['outfit',61,110,17,10],['seed',168,109,23,17],['bunk',193,90,18,15],['nursery',144,93,22,11],['lodge',45,125,16,11]],
  yards:[['burn',77,7,61,36],['landing',145,46,21,15],['orchard',32,85,31,18],['meadow',79,61,60,33],['tarn',116,96,21,9]],
  lakes:[[108,138,38,32]],water:[[3,[0,76],[54,76],[67,94],[90,123]]],
  lines:[['trail',3,[5,65],[39,65],[39,44],[54,19],[71,24],[87,46],[128,44],[154,18],[212,15]],['trail',3,[37,65],[69,81],[100,73],[136,66],[155,67],[198,63],[217,72]],['trail',3,[71,81],[44,103],[43,144],[6,148]],['trail',3,[217,72],[180,81],[169,103],[159,126],[148,145],[199,147],[214,123],[215,78]],['trail',2,[47,104],[69,104],[98,104],[132,108],[157,111]],['trail',2,[193,15],[197,62]],['trail',2,[154,64],[143,43],[148,9]]],
  marks:{tower:[54,27],kilns:[198,31],skidder:[151,49],hide:[107,89],canoes:[79,116],silo:[185,131],windfall:[100,28],tent:[17,120]},
  props:[['timber',161,47],['timber',161,54],['truck',152,34],['car',66,37],['tent',78,94],['tent',70,96]],
  targets:'ranger hides lodge rescue watch payroll shed outfit bunk mill seed nursery ranger shed outfit watch',
  cellar:'cistern-pine culvert boathouse',under:[52,82],guard:'payroll',
  gates:[[7,65],[146,8],[217,62],[12,147],[218,109],[63,132]],spawns:[[11,12],[210,11],[212,146],[15,134],[119,51],[159,94]]
 },
 resort:{
  roadside:[['bagsCart', 89, 49], ['saloon', 119, 62], ['snowdrift', 81, 70], ['snowmobile', 109, 88], ['skiRack', 140, 63]],
  rooms:[['hotel',63,18,72,27],['lift',22,28,22,16],['chalet-n',155,15,19,14],['chalet-e',162,53,21,15],['chalet-w',15,96,22,16],
   ['glasshouse',137,96,32,19],['garage',143,50,15,12],['staff',43,9,15,12],['spa',63,112,21,14],['barn',172,105,15,13],
   ['tavern',12,56,19,12],['lodge',12,120,17,11],['nursery',33,68,19,12],['rental',149,72,16,11],['rinkaid',41,112,15,11],
   ['club',119,117,14,12],['skate',174,78,14,11],['annex',138,25,13,14]],
  yards:[['slalom',6,7,25,42],['drive',53,52,85,44],['path',47,48,99,6]],
  lines:[['road',4,[98,139],[98,92],[76,85],[69,69],[79,56],[98,53],[118,56],[129,69],[121,84],[98,92]],['road',3,[5,86],[49,86],[70,70]],['road',3,[127,70],[142,88],[189,97]],['trail',2,[41,43],[56,52],[79,56]],['trail',2,[41,86],[41,109],[89,109]],['trail',2,[186,43],[121,49]],['trail',2,[131,84],[121,98],[121,115]],['trail',2,[7,28],[17,10],[40,9]]],
  beside:{stand:[145,84]},
  marks:{coach:[79,99],pylon:[13,16],stand:[147,88],bell:[106,40],fountain:[97,69],groomer:[57,76],gondola:[26,21],kiln:[162,118],sleigh:[118,89],score:[50,87]},
  props:[['lift',9,6],['lift',20,23],['snowcat',47,47],['bus',90,120],['car',34,91],['car',113,106]],
  targets:'club chalet-e chalet-w barn nursery lodge garage tavern spa hotel annex rental skate rinkaid staff lift chalet-n lift',
  cellar:'wine laundry boiler bores',under:[67,23],guard:'hotel',haunts:'hotel glasshouse',boss:'concierge',
  gates:[[98,136],[183,15],[15,35],[6,121],[177,132],[6,86],[59,6]],spawns:[[8,9],[184,7],[184,132],[38,132],[13,75],[121,103]]
 },
 quarry:{
  roadside:[['excavator', 66, 44], ['mixer', 110, 35], ['pipes', 49, 90], ['compactor', 152, 77]],
  rooms:[['assay',31,18,21,14],['office',66,13,23,15],['screen',115,14,21,18],['winch',151,14,24,21],
   ['garage',9,50,17,12],['parts',32,47,16,12],['ward',12,91,21,14],['baths',170,59,23,14],['depot',164,99,24,13],
   ['canteen',42,119,22,15],['pump-hall',89,119,26,14],['print',135,122,16,12],['shop',177,119,18,12],['store',10,118,17,12],['weigh',179,25,17,12]],
  yards:[['belt',62,79,80,7],['rim',26,36,145,8],['bend',35,137,141,10],['west',39,64,14,51],['east',151,56,12,58]],
  lakes:[[102,80,43,32]],
  lines:[['road',4,[7,82],[41,82],[53,51],[75,39],[128,39],[155,50],[161,82],[151,106],[133,115],[70,115],[41,100],[41,82]],['trail',3,[41,82],[163,82]],['road',3,[154,82],[196,82],[196,145],[20,145],[6,113],[41,110]],['trail',2,[7,42],[64,41]],['trail',2,[102,5],[102,40]],['trail',2,[121,116],[121,149]]],
  marks:{crusher:[145,38],coreborer:[128,120],hopper:[138,27],dumper:[169,88],cable:[48,74],shaft:[64,110],core:[89,34],bank:[29,136]},
  props:[['truck',180,93],['tank',175,47],['stone',67,18],['conveyor',143,22],['truck',36,74],['derrick',157,122]],
  targets:'store garage baths office depot assay parts screen ward pump-hall shop print winch canteen weigh',
  cellar:'intake seals tail refuge',under:[74,112],guard:'screen',haunts:'screen depot',
  gates:[[103,6],[196,48],[6,82],[195,142],[39,144],[182,10]],spawns:[[12,12],[192,11],[12,142],[170,140],[47,69],[151,89]]
 },
 relay:{
  roadside:[['diesel', 126, 48], ['battery', 127, 62], ['pickup', 112, 71], ['hoses', 107, 81]],
  rooms:[['broadcast',79,41,42,24],['batteries',34,30,21,13],['dorm',77,12,25,15],['array',137,15,20,16],['aerial',149,52,19,13],
   ['records',47,66,20,13],['aid',27,91,20,13],['weather',16,60,22,16],['rectifier',164,85,30,16],['refuge',56,111,18,11],
   ['cache',187,60,17,14],['fuel',12,29,15,13],['summit',178,13,24,20],['plates',182,38,20,13],['cryolab',110,10,17,14],
   ['astronomy',126,92,22,12],['parachute',9,114,20,12],['motor',185,116,21,15]],
  yards:[['ring',71,34,71,48],['approach',59,84,94,7],['pass',45,123,130,25]],
  lines:[['road',3,[10,144],[78,144],[129,133],[161,133],[164,124],[151,118],[85,118],[82,108],[103,95],[103,80]],
   ['road',3,[3,85],[75,85],[75,33],[132,33],[141,45],[141,76],[75,76]],['road',3,[139,73],[171,77],[210,77],[210,10],[165,10],[165,39],[134,40]],
   ['road',3,[152,79],[155,109],[188,108]],['trail',2,[15,51],[66,51],[67,10]],['trail',2,[39,83],[42,50]],['trail',2,[72,32],[125,32]]],
  marks:{dish:[127,55],medevac:[9,85],auger:[165,112],belfry:[70,21],kiosk:[92,91],radome:[167,22],windmill:[24,46],scope:[188,20],beacon:[148,110]},
  props:[['antenna',62,22],['transformer',39,21],['transformer',49,21],['snowcat',82,89],['truck',172,67],['car',197,108]],
  targets:'broadcast summit array dorm batteries fuel aerial weather motor plates cryolab records refuge cache parachute aid',
  cellar:'ups bunker exchange cooling escape',under:[63,48],guard:'broadcast',haunts:'broadcast rectifier',
  gates:[[6,85],[111,5],[211,81],[66,145],[202,141],[7,20]],spawns:[[12,10],[207,9],[208,142],[12,137],[70,103],[154,43]]
 },
 tunnels:{
  roadside:[['trolley', 53, 43], ['drill', 80, 44], ['valves', 103, 36], ['pipes', 123, 42]],
  rooms:[['barracks',17,15,23,15],['generators',51,13,30,18],['comms',93,17,20,14],['workshop',12,49,21,14],['stores',44,49,19,14],['pumps',88,48,23,15],
   ['winding',42,102,29,21],['pump-hall',94,101,20,18],['refuge-b',146,101,24,19],['refit',177,99,17,15],['compressor',10,98,20,15],['vault',117,65,16,12],['reserves',61,75,16,11]],
  circle:[158,42,25],yards:[['north-cave',7,6,31,9],['south-cave',8,85,27,10],['sluice',115,81,15,11],['spine',6,35,126,10],['north-line',10,5,118,5],['south-line',4,125,190,7],['sump',83,78,91,15],['bypass',112,49,31,6],['gallery',141,70,44,8],['blast',17,73,23,15]],
  lakes:[[126,86,46,10]],
  lines:[['gallery',4,[6,39],[158,39],[193,39]],['rail',1,[5,39],[125,39]],['gallery',3,[6,7],[192,7],[192,87],[137,87],[136,126],[7,126],[7,7]],
    ['gallery',3,[46,7],[46,40],[37,46],[37,94],[37,127]],['gallery',3,[84,8],[84,71],[79,91],[79,125]],['gallery',3,[104,7],[104,39]],['gallery',3,[120,8],[120,61],[141,61],[157,48]],['gallery',3,[8,70],[84,70],[111,70]],['gallery',3,[6,91],[82,91]],
    ['gallery',3,[156,57],[156,77],[188,77]],['gallery',2,[81,88],[176,88]],['gallery',3,[126,60],[126,129]],['gallery',3,[174,84],[174,127]],['gallery',2,[8,96],[111,96]],['gallery',3,[95,124],[192,124]]],
  marks:{loco:[26,38],borer:[34,79],icefall:[10,10],valve:[111,65],clock:[67,37],fan:[121,24],liftcage:[51,111],rotor:[156,40],muckcart:[141,87]},
  props:[['wagon',14,39],['wagon',54,39],['wagon',108,39]],
  targets:'barracks vault pumps pump-hall refit stores workshop',guard:'generators',haunts:'generators pumps',boss:'warden',
  gates:[[6,8],[193,39],[88,7],[6,126],[190,125],[123,128],[6,68]],
  spawns:[[8,23],[189,11],[187,123],[16,125],[78,88],[143,77]]
 }
};
