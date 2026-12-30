import { BIVOUAC, STRANGE, rung } from '../../shared/tuning.js';
import { classes, classOf } from '../../shared/data/training.js';
import { objectivePlace } from '../../shared/world/floors.js';
import { circuit,postRun,routes } from '../../shared/data/postmaster.js';
import { mapDef } from '../../shared/world/maps/index.js';
import { campaign } from '../../shared/data/line.js';
import { courierBoard } from './courier.js';
import { h, mk } from './dom.js';
import { itemDef } from '../../shared/items/registry.js';
import { carriedGrids, pointsIn } from '../../shared/items/inventory.js';
import { trader } from '../../shared/data/traders.js';

const button=(label,onclick,kind='small')=>h('button.'+kind,{onclick},label);
const panel=(title,...rows)=>h('div.ops',{},h('h3',{},title),...rows);
const item=id=>itemDef(id).name;
export function kitMenu(ctx) {
  const {p,ask,want,modal,close,note}=ctx;
  const back=()=>kitMenu({...ctx,rebuild:null});
  function write(slot,set) {
    const name=h('input',{maxLength:22,value:set?.name||'Kit '+(slot+1),'aria-label':'Preset name'});
    modal(panel(set?'Replace preset':'New preset',name,
      h('p',{},'Save equipment, attachments, ammo order, rig, pockets and backpack. Your secure case stays separate.'),
      button('Save current loadout',async()=>{
        const r=await want('saveKit',{slot,name:name.value});
        if(!r.err){close();note('Preset saved');}
      },'go'),button('Back',back)));
  }
  async function review(slot,set,budget=false) {
    const loading=h('p',{role:'status'},'Checking stash and handler prices…');
    modal(panel('Loadout review',loading));
    const r=await ask('kitQuote',{slot,budget});
    if(loading.isConnected===false)return;
    close();
    if(r.err)return note(r.err,'bad');
    const q=r.data;
    modal(panel(set.name,h('small',{},'Your balance · '+mk(p.money)),
      h('div.ops-list',{},set.rows.map(row=>h('div',{},h('span',{},row.slot||row.area),
        h('b',{},row.n>1?row.n+' × ':'',item(row.id),
          row.mag&&h('small',{},item(row.mag)),row.parts?.length>0&&h('small',{},row.parts.map(item).join(' · ')),
          row.rounds?.length>0&&h('small',{},row.rounds.slice().reverse().map(([id,n])=>n+' × '+item(id)).join(' → ')))))),
      q.swaps?.map(pair=>h('p',{},pair.split(' ').map(item).join(' → '))),
      q.purchases?.length>0&&h('div.ops-list',{},h('strong',{},'Buy missing supplies'),
        q.purchases.map(v=>h('div',{},h('span',{},trader(v.from).name+' · '+v.n+' × '+item(v.id)),h('b',{},mk(v.cost))))),
      h('p',{},'Other equipment goes to your stash. Your secure case stays with you.'),
      q.alternatives?.map(v=>h('p',{},'Alternative to '+item(v.insteadOf)+' · '+item(v.id)+' at '+trader(v.offer.from).name+' for '+mk(v.offer.cost))),
      q.error?h('p.ops-error',{},q.error):button(q.total?'Buy & equip · '+mk(q.total):'Equip from stash',async e=>{
        e.currentTarget.disabled=true;
        const source=e.currentTarget;
        const reply=await want('applyKit',{slot,budget,quote:q});
        if(source.isConnected===false)return;
        if(reply.err)return review(slot,set,budget);
        close();note('Loadout equipped');ctx.rebuild?.();
      },'go'),
      button(budget?'Use saved ammo':'Check budget ammo',()=>review(slot,set,!budget)),ctx.rebuild&&button('Skip to treatment',ctx.rebuild),
      button(ctx.rebuild?'Other presets':'Back',back)));
  }
  if(ctx.rebuild&&p.lastKit)return review('last',p.lastKit);
  modal(panel('Loadout presets',h('p',{},'Review your gear and the exact cost before equipping.'),
    ['last',0,1,2,3].map(slot=>{
      const set=slot==='last'?p.lastKit:p.loadouts?.[slot];
      if(!set&&slot==='last')return null;
      const gun=set?.rows.find(row=>['primary','secondary','sidearm'].includes(row.slot));
      return h('div.ops-card',{},h('b',{},set?.name||'Empty · '+(slot+1)),gun&&h('small',{},item(gun.id)),
        set&&button('Review',()=>review(slot,set)),
        slot!=='last'&&button(set?'Replace':'Save current kit',()=>write(slot,set)),
        set&&slot!=='last'&&button('Delete',()=>modal(panel('Delete '+set.name+'?',button('Delete preset',async()=>{
          await want('saveKit',{slot,erase:true});close();
        }),button('Back',back)))));
    })));
}
function routeBoard(p) {
  const c=circuit(p);
  if(!c)return h('p',{},'Finish Train 217 to unlock repeatable Postmaster circuits.');
  return h('details.campaign-log',{},
    h('summary',{},'Postmaster · Circuit '+(c.rounds+1)+' · '+c.cleared.length+'/'+routes.length),
    h('p',{},'Take maps in any order. Visit both stops, meet the target and extract in one Viper raid per map. No time limit between raids.'),
    h('p',{},'Complete all eight for an extra 100,000 mk, 2,500 XP and gear in Mail. The next circuit changes your orders.'),
    routes.map(id=>{
      const map=mapDef(id),run=postRun(p,id);
      return h('section',{},h('strong',{},(run?'':'✓ ')+map.name),
        run&&h('p',{},run.stops.map(z=>objectivePlace(map,z)).join(' + ')),
        run&&h('small',{},run.text+' · '+run.target.toLocaleString()+' · Pays '+mk(run.pay)+' · '+run.xp+' XP'));
    }));
}
export async function contractMenu({ask,note,modal,p}) {
  const r=await ask('contracts');
  if(r.err)return note(r.err,'bad');
  const {jobs,team}=r.data;
  modal(panel('Field contracts',h('p',{},'Viper raids count automatically. Rewards arrive at debrief. Daily reset at midnight UTC, weekly reset on Monday.'),
    routeBoard(p),
    h('details.campaign-log',{},
      h('summary',{},'Field challenges · Both roles'),
      h('section',{},h('strong',{},'Second Wind · '+Math.min(1,p?.stats?.gridRestarts||0)+'/1'),
        h('p',{},'Restart the marked generator during a grid failure, or cover a squadmate within 8 m and in sight of the panel. Earn Lineman Boots.')),
      h('section',{},h('strong',{},'Bring Them Home · '+Math.min(3,p?.stats?.rescueRuns||0)+'/3'),
        h('p',{},'Revive a teammate and extract in three separate raids for the Rescue Service Jacket.')),
      h('section',{},h('strong',{},'Closing Ranks · '+Math.min(5,p?.stats?.coveredExits||0)+'/5'),
        h('p',{},'Share an active exit countdown for four seconds and finish your extraction there. Do this five times for Rear Guard Cargos.'))),
    h('details.campaign-log',{},
      h('summary',{},'Open Season · '+(r.data.chapter||0)+'/6 · '+(campaign[r.data.chapter||0]?.[0]||'Complete')),
      h('p',{},'Complete one stage per successful Viper extraction. Gear goes to Mail. Bivouac upgrades stay unlocked.'),
      campaign.map(([name,task,pay,xp,id,upgrade],i)=>h('section',{},
        h('strong',{},(i<r.data.chapter?'✓ ':i===r.data.chapter?'Active · ':'')+(i+1)+' · '+name),
        h('p',{},task+'. Extract alive.'),
        h('small',{},item(id)+' · '+mk(pay)+' · '+xp+' XP'),upgrade&&h('p',{},upgrade)))),
    r.data.guns&&h('details.campaign-log',{},
      h('summary',{},'Guns · Stopped somebody with '+r.data.guns.had.length+' of '+r.data.guns.of.length),
      h('p',{},'The first time with each gun pays '+mk(STRANGE.FIRST[0])+' and '+STRANGE.FIRST[1]+' XP, as a Viper or as a Roughneck, home or not.'),
      Object.entries(classes).map(([k,name])=>{
        const all=r.data.guns.of.filter(id=>classOf(id)===k),left=all.filter(id=>!r.data.guns.had.includes(id));
        return all.length>0&&h('section',{},h('strong',{},(left.length?'':'✓ ')+name+' · '+(all.length-left.length)+'/'+all.length),
          left.length>0&&h('p',{},'Still to do: '+left.map(id=>itemDef(id).name).join(', ')));
      })),
    courierBoard(r.data.courier),
    team&&h('p',{},'Squad record · '+team.raids+' raids · '+team.escapes+' escapes · '+team.assists+' assists · '+team.lifts+' revives'),
    [...new Set(jobs.map(j=>j.group))].map(group=>h('section.log-contracts'+(group==='Daily'?'.daily':'.weekly'),{},
      h('h4',{},group),jobs.filter(j=>j.group===group).map(j=>h('div.ops-card',{},h('small',{},j.group+' · '+Math.max(1,Math.ceil((j.until-Date.now())/3600000))+'h left'),
      h('b',{},j.name),h('p',{},j.text),h('progress',{max:j.target,value:j.done,'aria-label':j.name}),
      h('strong',{},j.done===j.target?'Paid':j.done.toLocaleString()+' / '+j.target.toLocaleString()),
      h('small',{},mk(j.pay)+'  ·  '+j.xp+' XP'))))),
    h('p',{},'Shared freight counts the team’s new loot at extraction. Search, fight, revive or collect loot to qualify. For Lifeline, extract within 8 m of the revived player or after they leave safely.')));
}
export function teamSummary(r) {
  return [r.courier?.lost&&h('p.sub',{},'Courier · '+r.courier.stage+'/3 · '+mk(r.courier.pay)+' lost before extraction'),
    r.bounties?.map(j=>h('p.sub',{},'✓ '+j.name+' · +'+mk(j.pay)+' · +'+j.xp+' XP')),
    r.badge&&h('p.sub',{},r.badge),
    r.team?.length>1&&h('div.ops-list',{},h('strong',{},'Squad at departure · Kills / Assists / Revives · Damage · Extracted'),
      r.team.map(q=>h('div',{},h('span',{},q.name+' · '+q.state),h('b',{},q.kills+' / '+q.assists+' / '+q.lifts+' · '+(q.damage||0)+' dmg · '+(q.state==='extracted'?mk(q.loot):'—')))))];
}

export function maintenance({p,modal,want,close},guns) {
  const clean=async(gun,kit)=>{
    const r=await want('cleanGun',{uid:gun.uid,kit});
    if(!r.err)close();
  };
  const kits=pointsIn([p.stash,...carriedGrids(p.inv)],'l-clean');
  modal(panel('Weapon care',
    h('p',{},'Cleaning removes fouling. Use Repair on damaged weapons to restore durability.'),
    guns.length===0&&h('p',{},'Equip a weapon or select one in your stash.'),
    guns.map(gun=>h('div.ops-card',{},
      h('b',{},item(gun.id)),h('small',{},'Condition '+Math.round(gun.durability)+' / '+Math.round(gun.maxDurability)+' · Fouling '+Math.floor(gun.fouling||0)+'%'),
      gun.fouling>=1?[p.stations.bench>0&&button('Bench · '+rung(BIVOUAC.CLEANING,p.stations.armory)+' mk',()=>clean(gun,false)),kits>0&&button('Cleaning kit · '+Math.min(kits,Math.ceil(gun.fouling))+' of '+kits+' points',()=>clean(gun,true)),!kits&&!p.stations.bench&&h('small',{},'Needs a cleaning kit or the Workbench')]:h('p',{},'Clean')))));
}
