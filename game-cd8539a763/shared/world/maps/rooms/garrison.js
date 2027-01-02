// Reuse the district builders' measured footprints, keeping stairs and the
// four through-doors open. Each storey has its own work or sleeping layout.
const barracks=[[7,2],[17,2],[2,6],[7,6],[17,6],[2,10],[7,10],[17,10]];
const above=barracks.slice(1), small=[[12,2],[2,6],[12,6]], rear=[[2,6]], loft=small.slice(0,2);
const fit=(at,models)=>models.split(' ').map((key,i)=>['='+key,...at[i]]);
const post=(model)=>[[model,1,2,2,1],['radio',6,2,2,1]];
export default {
 dorm:fit(barracks,'lockers berth berth berth wash berth berth bags'),
 'dorm-level-2':fit(above,'berth lockers berth berth berth berth writing'),
 'dorm-level-3':fit(above,'bags berth berth berth berth lockers wash'),
 union:fit(barracks,'coffee pass dining dining bread dining dining wash'),
 'union-level-2':fit(above,'books chart writing chart counter diagram writing'),
 'union-level-3':fit(above,'sofa books sofa writing sofa berth bags'),
 garage:fit([[14,2],[2,7],[14,7],[2,12],[14,12]],'engine roller parts tools pallet'),
 registry:fit([[7,2],[17,2],[2,6],[7,6],[17,6],[7,10],[17,10]],'books diagram waiting counter interview chart writing'),
 'registry-level-2':fit(above,'writing chart interview books writing writing keys'),
 'registry-level-3':fit(above,'cables radio console console microphone diagram writing'),
 bakehouse:fit(small,'oven dough bread'),
 stores:[...fit(rear,'stock'),['pallet',6,1,2,2],['lockers',11,1,3,1]],
 'stores-level-2':[...fit(rear,'bales'),['bags',5,1,3,1],['stock',12,2,3,1]],
 chemist:[...fit(small,'dispense exam wash'),['waiting',5,1,3,1]],
 print:[['roller',6,2,3,2],['diagram',11,1,3,1],['chart',2,7,3,1],['tools',7,7,2,1]],
 'print-level-2':fit(loft,'chart writing'),
 laundry:fit(small,'bales wash fabric'),mail:fit(small,'pigeon counter scale'),
 'watch-house':fit(small,'radio interview lockers'),
 tavern:fit(loft,'bottles dining'),'tavern-level-2':fit(loft,'berth sofa'),
 comms:[...fit(rear,'radio'),['cables',9,1,2,1]],
 'comms-level-2':fit(rear,'console'),'comms-level-3':fit(rear,'microphone'),
 bank:[...fit(rear,'till'),['counter',9,2,3,1]],'bank-level-2':fit(rear,'books'),
 pumps:fit([[2,7],[8,7]],'valves levers'),boiler:fit([[2,7],[8,7]],'drum breakers'),
 northpost:post('chart'),eastpost:post('keys'),southpost:post('till'),westpost:post('scope'),
 vaulted:[...fit([[2,6],[2,14]],'keys books'),['stock',10,11,3,1],['counter',9,8,4,1]],
 cold:[...fit([[2,6],[2,14]],'cold barrels'),['pallet',8,11,2,2]]
};
