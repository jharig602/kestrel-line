/** On each raid, three supply runs draw extra traffic. Everyone else still uses the local
 * rounds in tactics.js. Stops use real search points on the connected navigation graph.
 * These are suggestions for the AI, never waypoints derived from a player's position. */
import { navFor, randomPoint } from './nav.js';

const RUNS = {
  quarry: [
    ["assay","office","screen"], ["ward","parts","garage"], ["winch","baths","depot"],
    ["canteen","pump-hall","print"], ["parts","baths","screen"], ["shop","winch","depot"],
  ],
  mill: [
    ['payroll','mill','depot'], ['sorting','boiler','dispatch'], ['clinic','lodge','bakehouse'],
    ['mail','laundry','pumps'], ['shed','sorting','depot'], ['mail','clinic','mill'],
  ],
  blackpine: [
    ['ranger','hides','orchard'], ['rescue','watch','mill'], ['payroll','mill','landing'],
    ['bunk','watch','seed'], ['outfit','shed','rescue'], ['payroll','hides','ranger'],
  ],
  mall: [['store','fashion','toys'],['foodcourt','cinema','market'],['shelter','cellar','security'],['jeweller','sports','toyworks']],
  tram: [['lost','canteen','sand'],['workshop','power','dispatch'],['paint','ticket','waiting']],
  garrison: [['northpost','print','bank'],['boiler','garage','pumps'],['dorm','stores','westpost']],
  checkpoint: [
    ['impound','customs','warehouse'], ['bondhouse','bazaar','police'],
    ['flats','bank','customs'], ['isolation','motorpool','coach'],
    ['mail','customs','print'], ['rectory','posthouse','bazaar'],
  ],
  freight: [
    ['dispatch','bond','depot'], ['sorting','union','clinic'],
    ['bridge','hold','engine'], ['auction','distillery','tackle'],
    ['foundry','netaid','boatyard'], ['net','hold','dispatch'],
  ],
  resort: [
    ['restaurant','lobby','kitchen'], ['annex','spa','tavern'],
    ['skate','rental','glasshouse'], ['chalet-n','chalet-e','club','chalet-w'],
    ['lodge','rental','garage'], ['barn','restaurant','laundry'],
  ],
  relay: [
    ['batteries','broadcast','aerial'], ['records','aid','weather'],
    ['summit','plates','cryolab'], ['astronomy','parachute','rectifier'],
    ['dorm','refuge','fuel','motor'], ['motor','broadcast','cooling'],
  ],
  tunnels: [
    ['workshop','stores','pumps'], ['gallery','vault','pumps'],
    ['compressor','winding','reserves'], ['pump-hall','vault','gallery'],
    ['refit','refuge-b','pump-hall'],
  ],
};

export function supplyRuns(map,rng) {
  const nav=navFor(map), runs=[];
  // Two separate approaches to Crosscut (pumps), with a rotating southern
  // circuit. These are ordinary supply patrols, not routes to the player.
  const routes=map.id==='tunnels'
    ? rng.shuffle([...RUNS.tunnels.slice(0,2),rng.pick(RUNS.tunnels.slice(2))])
    : rng.shuffle([...(RUNS[map.id] || [])]).slice(0,3);
  if(map.land && map.id!=='tunnels'){
    const sites=map.zones.filter(q=>q.id?.startsWith('outer-') && q.name!==map.land.hub);
    const pool=rng.shuffle(sites.slice());
    for(let i=1;i<3&&pool.length>=3;i++){
      const first=pool.pop();
      pool.sort((a,b)=>Math.hypot(b.x0-first.x0,b.y0-first.y0)-Math.hypot(a.x0-first.x0,a.y0-first.y0));
      routes[i]=[first,pool.pop(),pool.pop()].map(q=>q.id);
    }
  }
  for(const ids of routes) {
    const points=[];
    for(const id of ids) {
      const q=map.zones.find(z=>z.id===id);
      if(!q) continue;
      const loot=map.containers.filter(c=>c.z===(q.z||0) && c.x>=q.x0 && c.x<q.x1+1 && c.y>=q.y0 && c.y<q.y1+1);
      const stop=(loot.length && randomPoint(nav,rng,{near:rng.pick(loot),range:2})) || randomPoint(nav,rng,{zone:q});
      if(stop) points.push(stop);
    }
    if(points.length>1) runs.push(rng.chance(.5)?points:points.reverse());
  }
  return runs;
}

// Join at the nearest stop. A squadmate follows the leader as usual.
export function joinRun(bot,run) {
  if(!run) return;
  const a=bot.actor, distance=p=>Math.hypot(a.x-p.x,a.y-p.y);
  bot.beat=run;
  bot.stop=run.reduce((i,p,j)=>distance(p)<distance(run[i])?j:i,0);
}
