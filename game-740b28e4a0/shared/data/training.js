import { walkable, stops } from '../camp.js';
import { BIVOUAC, CRAFT, rung } from '../tuning.js';
import { WEAPONS } from '../items/weapons.js';

export const classes = {
  pistol:'Pistols', revolver:'Revolvers', smg:'SMGs', carbine:'Carbines', assault:'Assault rifles',
  marksmanRifle:'Marksman rifles', shotgun:'Shotguns', sniper:'Sniper rifles', lmg:'LMGs',
};
const families = { 'assault rifle':'assault', 'marksman rifle':'marksmanRifle', 'sniper rifle':'sniper', LMG:'lmg', SMG:'smg', shotgun:'shotgun' };
// Older weapons predate family tags. Classify by action, not by holster slot.
export function classOf(id) {
  if (!Object.hasOwn(WEAPONS,id)) return null;
  const gun=WEAPONS[id], type=id.split('-')[0];
  return families[gun.family] || (type==='rifle' ? (gun.modes.includes('auto')?'assault':'marksmanRifle') : type);
}
/** The same class the missions count, as one gun would say it: 'Sniper rifle'. */
export const className = (id) => (classes[classOf(id)] || '').replace(/s$/, '');
export const SKILLS = {
  strength:{name:'Strength',text:'Raise the carry threshold by 1 kg',source:'Haul heavy gear or lift weights',per:900},
  endurance:{name:'Endurance',text:'Use 3.5% less sprint stamina',source:'Spend time in raids or row',per:900},
  speed:{name:'Speed',text:'Sprint 0.6% faster',source:'Sprint in raids or run shuttles',per:900},
  maintenance:{name:'Weapon care',text:'Reduce weapon wear and fouling by 3%',source:'Clean dirty weapons or repair guns',per:45},
  stealth:{name:'Stealth',text:'Reduce footstep noise by 2%',source:'Travel crouched or prone',per:120},
  marksman:{name:'Marksmanship',text:'Tighten base spread by 2% on every gun',source:'Hit targets in raids or at the range',per:260},
  reload:{name:'Reloading',text:'Reduce reload time by 1.5% and packing time by 0.01 s per round',source:'Pack rounds in raids or reload in raids and at the range',per:40},
  medic:{name:'First Aid',text:'Reduce treatment time by 3%',source:'Treat wounds',per:140},
  craft:{name:'Crafting',text:'Make things 4% faster. Levels 2, 4 and 6 open better recipes',source:'Make things at the Bivouac',per:CRAFT.PER},
  scavenge:{name:'Scavenging',text:'Reduce search time by 3.5% and increase the glow around loose loot',source:'Search containers and bodies',per:12},
  ...Object.fromEntries(Object.entries(classes).map(([id,name])=>[id,{name,per:100,
    text:'Reduce recoil buildup by 2% and reload time by 0.5%',source:'Land hits or reload this class'}])),
};
export const skillLevel=(xp,id)=>Math.min(10,Math.floor(Math.sqrt(Math.max(0,xp)/SKILLS[id].per)));
export const modelKey=id=>'model/'+id;
export const modelLevel=xp=>Math.min(10,Math.floor(Math.sqrt(Math.max(0,xp||0)/60)));
export const skillName=id=>SKILLS[id]?.name||(id.startsWith('model/')&&WEAPONS[id.slice(6)]?.name)||id;
export function trainingOf(skills={}) {
  const level=k=>skillLevel(skills[k]||0,k);
  return {scavenge:level('scavenge'),wear:1-.03*level('maintenance'),speed:1+.006*level('speed'), aim:1-.02*level('marksman'), reload:1-.015*level('reload'), packingLevel:level('reload'),
    models:Object.fromEntries(Object.keys(WEAPONS).filter(id=>skills[modelKey(id)]>=60).map(id=>[id,modelLevel(skills[modelKey(id)])])),
    mastery:Object.fromEntries(Object.keys(classes).map(k=>[k,level(k)]))};
}
export const mastery=(actor,id)=>(actor.training?.mastery?.[classOf(id)]||0)+.5*(actor.training?.models?.[id]||0);
export const exercises={strength:'Deadlifts',endurance:'Rowing',speed:'Shuttle runs'};
export const gymXP=p=>rung(BIVOUAC.GYM,p.stations.gym);
export const restMinutes=p=>rung(BIVOUAC.REST,p.stations.tub);
export const restLeft=(p,id,now)=>Math.max(0,(p.workouts?.[id]||0)+restMinutes(p)*60000-now);
export const rangeBonus=p=>rung(BIVOUAC.COACH,p.stations.coach);
export const needsSoak=(p,id)=>!!p.stations.tub && p.needsSoak?.[id]===true;
export const pendingSoak=p=>Object.keys(exercises).some(id=>needsSoak(p,id));
export function soak(p,{x,y}){
  if(!pendingSoak(p))return 'No workout needs recovery';
  if(!walkable(x,y)||Math.hypot(x-stops.tub[0],y-stops.tub[1])>1.03)return 'Stand by the recovery tub';
  p.needsSoak={};
  return null;
}

// Use the same timing windows on both ends. A missed sweep costs no XP.
export const repPeriod={strength:1550,endurance:1350,speed:1150};
export const setReps=3, maxSweeps=9, halfWindow=.13;
export const soakMs=4800;
export function repWindow(id,seed,ms){
  const phase=ms/repPeriod[id], sweep=Math.floor(phase);
  const center=.44+((seed+7*sweep)%13)*.02;
  const progress=phase-sweep;
  return {sweep,center,progress,hit:sweep<maxSweeps&&Math.abs(progress-center)<=halfWindow};
}
export function validSet(set,{id,taps},now){
  if(!set||set.id!==id||!Array.isArray(taps)||taps.length!==setReps)return false;
  const elapsed=now-set.started;
  if(elapsed>maxSweeps*repPeriod[id]+5000)return false;
  let last=-1;
  for(const time of taps){
    if(!Number.isFinite(time)||time<0||time>elapsed+50)return false;
    const {sweep,hit}=repWindow(id,set.seed,time);
    if(!hit||sweep<=last)return false;
    last=sweep;
  }
  return true;
}
export function workoutError(p,id,now){
  if (!Object.hasOwn(exercises,id) || !gymXP(p)) return 'Build the gym first';
  if (restLeft(p,id,now)) return 'Recover before repeating this exercise';
  if(needsSoak(p,id))return 'Use the recovery tub before repeating this exercise';
  if(p.skills[id]>=SKILLS[id].per*100)return 'Already at level 10';
  return null;
}
export function workout(p,{id},now=Date.now()) {
  const error=workoutError(p,id,now);
  if(error)return error;
  const gain=Math.min(gymXP(p),SKILLS[id].per*100-p.skills[id]);
  (p.workouts ??= {})[id]=now;
  if(p.stations.tub)(p.needsSoak??={})[id]=true;
  p.skills[id]+=gain;
  if(id==='endurance') p.stats.gymEndurance=(p.stats.gymEndurance||0)+gain;
  return null;
}
// Each successful trigger pull counts once, including buckshot. Tube-fed
// weapons get a smaller award for each shell that actually went in.
export function gunXP(gains,id,event,range=0) {
  const key=classOf(id);
  if (!key) return;
  const add=(k,n)=>{gains[k]=(gains[k]||0)+n;};
  add(modelKey(id),event==='hit'?(range?8*range:20):(event==='shell'?2:6)*(range||2));
  if (event==='hit') {
    if(range) add('marksman',16*range); // Raid marksmanship already uses damage.
    add(key,range ? 8*range : 20);
  } else {
    const n=(event==='shell'?4:12)*(range||2);
    add('reload',n); add(key,n);
  }
}
export function credit(skills,gains) {
  for(const [k,n] of Object.entries(gains)) skills[k]=(skills[k]||0)+n;
}
