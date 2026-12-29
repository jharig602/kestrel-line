// Replay short, ordered batches of inputs in a disposable range. The client
// never submits XP, hit counts, inventory, or the weapon class to credit.
import { practice, rangeGuns, targetModes, drillInput } from '../shared/sim/practice.js';
import { SIM } from '../shared/tuning.js';
import { credit } from '../shared/data/training.js';

export function rangeRequest(conn,m,save,now=Date.now()) {
  const p=conn.profile;
  if (m.op==='rangeStart') {
    if(!Number.isSafeInteger(m.seed) || !targetModes(p.stations.range).includes(m.mode)) return 'Invalid drill';
    const {guns,index,loaner}=rangeGuns(p,{uid:m.uid});
    if (!loaner && guns[index].uid!==m.uid) return 'Weapon unavailable';
    const sim=practice(p,guns[index],m.mode,m.seed);
    conn.drill={sim,seed:m.seed,seq:0};
    return null;
  }
  const d=conn.drill;
  if (!d || d.seed!==m.seed || d.seq!==m.seq) return 'Range out of sync. Reset the range to resume training.';
  if (!Array.isArray(m.inputs) || m.inputs.length>90 || !m.inputs.every(Array.isArray)) return 'Invalid drill inputs';
  const ticks=m.inputs.filter(row=>typeof row[0]==='number').length;
  const budget=conn.rangeBudget ??= {at:now,left:SIM.HZ*5};
  budget.left=Math.min(SIM.HZ*5,budget.left+Math.max(0,now-budget.at)*SIM.HZ/1000);
  budget.at=now;
  if (ticks>budget.left) return 'Range clock out of sync. Reset the range.';
  budget.left-=ticks;
  d.seq++;
  for(const row of m.inputs) drillInput(d.sim,row);
  const gains=d.sim.score.gains;
  if (Object.keys(gains).length) {
    credit(p.skills,gains);
    d.sim.score.gains={};
    save();
  }
  if (m.end) conn.drill=null;
  return null;
}
