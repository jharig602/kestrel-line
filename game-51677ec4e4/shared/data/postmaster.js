import { districtJobs } from './districtJobs.js';
import { POSTMASTER } from './clothing.js';

// One standing order per map. No calendar reset, and squads on the same
// circuit get identical orders. Only the completed map IDs go in the save.
export const routes=[...new Set(districtJobs.map(q=>q.district))];
const stops=routes.map(id=>[...new Set(districtJobs.filter(q=>!q.side && q.district===id)
  .flatMap(q=>q.goals.map(g=>g.zone)))]);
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
  const start=(n+i)%pool.length;
  return {round:n+1,stops:[pool[start],pool[(start+Math.ceil(pool.length/2))%pool.length]],
    key,text,target:base+tier*step,pay:30000+tier*5000,xp:800+tier*150};
}
export function postStatus(run,s){
  const zones=s.zones instanceof Set?s.zones:new Set(s.zones);
  const reached=run.stops.filter(id=>zones.has(id));
  const count=Math.min(run.target,run.key==='zones'?zones.size:s[run.key]||0);
  return {reached,count,ready:reached.length===run.stops.length && count===run.target};
}
