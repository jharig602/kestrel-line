import { districtJobs } from './districtJobs.js';
import { POSTMASTER } from './clothing.js';

// One standing order per map. No calendar reset, and squads on the same
// circuit get identical orders. Only the completed map IDs go in the save.
export const routes=[...new Set(districtJobs.map(q=>q.district))];
const stops=routes.map(id=>[...new Set(districtJobs.filter(q=>!q.side && q.district===id)
  .flatMap(q=>(q.rooms||q.goals).map(g=>g.zone)).filter(Boolean))]);
// Every other circuit takes the bag through smaller streets, upper rooms
// and maintenance spaces. Keep the regular district rotation in between.
const detours={
  checkpoint:[['print','bookshop'],['flats-level-3','rectory'],['cistern','clockhouse'],['dyer','weaver'],['stable','wool'],['orchard','linden'],['hatter','kilnRow'],['customsAnnex','posthouse'],['lodgeGate','warden'],['flats-level-2','drain'],
    ['compound','chemist'],['print-level-2','bakeryRow'],['print-level-3','trades'],
    ['motorpool','freightHouse'],['flats','toll']],
  freight:[['bridge-level-2','hold'],['dispatch-level-2','ticket'],['engine','switchgear'],['luggage','pedestrian'],['quay','cold'],['dock','switchman']],
  mill:[['payroll-level-2','pulper'],['clinic-level-2','bakehouse-level-2'],['weir','square']],
  blackpine:[['meadow','cistern-pine'],['tower-deck','boathouse'],['landing','ranger-level-2']],
  resort:[['upstairs','boiler'],['chalet-n-level-2','chalet-w-level-2'],['drive','bores']],
  quarry:[['assay-level-2','intake'],['screen-level-2','tail'],['rim','refuge']],
  mall:[['cafe','bank'],['plough','games'],['fashion','radios'],['flowers','vault'],['sports','carpark'],['glasshouse','fuel'],['chemist','jeweller'],['furniture','loop'],['north','south'],['west','east'],['gallery','service']],
  tram:[['tram-4','dispatch'],['tram-9','platform'],['waiting','tram-6'],['tram-2','control'],['hall','lamps'],['tram-11','boiler'],['tram-17','archive']],
  garrison:[['comms-level-2','tavern-level-2'],['print-level-2','bank-level-2'],['rampart','union-level-2'],
    ['dorm-level-3','pumps'],['stores','northpost'],['print','eastpost'],['comms','union-level-3'],['bank','registry-level-2'],['registry-level-3','pumps']],
  relay:[['broadcast-level-4','cooling'],['astronomy','ups'],['escape','weather-level-2'],['ring','broadcast-level-3']],
  tunnels:[['generators','reserves'],['compressor','blast'],['turbines-level-2','gallery']],
};
const orders=[
  ['opened','Search containers or bodies',4,1],
  ['engaged','Squad kills within sharing range or your own',2,1],
  ['looted','Bring out new loot (mk)',35000,10000],
  ['zones','Visit areas including both stops',5,1],
];
export function circuit(p){
  if(!p?.wardrobe?.owned?.includes(POSTMASTER.id))return null;
  const {rounds,cleared}=p.postmaster||{};
  return {rounds:Number.isSafeInteger(rounds)&&rounds>0?rounds:0,
    cleared:routes.filter(id=>Array.isArray(cleared)&&cleared.includes(id))};
}
export function postRun(p,id) {
  const c=circuit(p),i=routes.indexOf(id);
  if(!c||i<0||c.cleared.includes(id))return null;
  const n=c.rounds,tier=Math.min(n,3),pool=stops[i];
  const [key,text,base,step]=orders[(n+i)%orders.length];
  const turn=Math.floor(n/2),start=(turn+i)%pool.length;
  const extra=detours[id];
  const pair=n%2===0 && extra?.length ? extra[turn%extra.length] :
    [pool[start],pool[(start+Math.ceil(pool.length/2))%pool.length]];
  return {round:n+1,stops:[...pair],
    key,text,target:base+tier*step,pay:30000+tier*5000,xp:800+tier*150};
}
export function postStatus(run,s){
  const zones=s.zones instanceof Set?s.zones:new Set(s.zones);
  const reached=run.stops.filter(id=>zones.has(id));
  const count=Math.min(run.target,run.key==='zones'?zones.size:s[run.key]||0);
  return {reached,count,ready:reached.length===run.stops.length && count===run.target};
}
