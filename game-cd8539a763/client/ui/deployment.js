import { inspection } from '../../shared/data/inspection.js';
import { ownSide } from './mySide.js';
import { h } from './dom.js';
import { rosterPanel } from './roster.js';
import { insuranceMark } from './insurance.js';
import { itemDef } from '../../shared/items/registry.js';
import { loadoutReport } from './preflight.js';

export function kitCheck(p,medical,insurance,state,open) {
  const {warnings,covered,issues}=loadoutReport(p);
  const rows=[];
  const add=(text,label,action)=>rows.push(h('div.prep-row',{},h('span',{},text),action&&h('button',{onclick:action},label)));
  if(medical)add(medical,'Treat',open.care);
  const stock={ammo:'Ammo',magazine:'Mags',med:'Medicine',food:'Food & drink'};
  for(const {text,action,item} of issues){
    if(action==='repair')add(text,'Repair',()=>open.repair(item));
    else if(action==='clean')add(text,'Clean',open.clean);
    else if(action==='bench')add(text,'Gunsmith',()=>open.bench(item.uid));
    else if(stock[action])add(text,stock[action],()=>open.stock(action));
    else add(text,'Edit kit',open.gear);
  }
  if(insurance && p.insureCost>0)add('Uninsured items · see Insure gear');
  const report=h('details.kit-check',{open:!!state.showCheck},
    h('summary',{},covered.length>0&&insuranceMark(),h('span',{},rows.length?'Kit check · '+rows.length:'Kit checked'),
      h('strong',{},medical||warnings[0]||(rows.length?'Insurance available':'Ready'))),
    h('div.check-body',{},rows,
      covered.length>0&&h('div.covered',{},insuranceMark(),' Insured · '+covered.map(it=>itemDef(it.id).name).join(', ')),
      !rows.length && h('button',{onclick:open.gear},'Review loadout')));
  report.ontoggle=()=>{if(report.isConnected)state.showCheck=report.open;};
  return report;
}

// Keep the live band and the open inspection across host refreshes. The same
// public cards are used in planning. No guesses about unissued kits or hires.
export function soloMember(profile,role) {
  const scav=role==='scav';
  const card=inspection(profile,scav,scav ? profile.coat?.inv : profile.inv,undefined,
    scav && profile.coat ? {face:profile.coat.face} : undefined);
  return {name:profile.name,you:true,here:true,ready:true,card};
}

export function muster(sq,studio,ask) {
  const roster=rosterPanel(studio,ask),count=h('strong',{'aria-live':'polite'});
  const dock=h('section.muster',{},h('div.roll-call',{},
    h('header',{},h('b',{},sq.solo?'Solo':sq.role==='scav'?'Weasel squad':ownSide()+' squad'),count,h('span',{},'Select to inspect')),roster.band));
  dock.code=sq.code;
  dock.roleKey=sq.role;
  dock.dispose=roster.dispose;
  dock.refresh=team=>{
    const others=team.filter(m=>!m.leader);
    const ready=others.filter(m=>m.ready&&m.here&&!m.raid).length;
    count.textContent=sq.solo?'':others.length?ready+' / '+others.length+' teammates ready':'Leader only';
    count.className=ready===others.length?'clear':'';
    roster.update(team);
  };
  return dock;
}
