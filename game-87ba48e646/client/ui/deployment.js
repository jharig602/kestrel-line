import { h } from './dom.js';
import { rosterPanel } from './roster.js';
import { insuranceMark } from './insurance.js';
import { itemDef } from '../../shared/items/registry.js';
import { loadoutReport } from './preflight.js';

export function kitCheck(p,medical,insurance,state,edit) {
  const {warnings,covered}=loadoutReport(p);
  if(medical)warnings.unshift(medical);
  if(insurance&&p.insureCost>0)warnings.push('Uninsured items');
  const first=warnings[0];
  const report=h('details.kit-check',{open:!!state.showCheck},
    h('summary',{},covered.length>0&&insuranceMark(),h('span',{},first?'Check kit · '+warnings.length:'Kit checked'),
      h('strong',{},first||'No alerts')),
    h('div.check-body',{},warnings.map(w=>h('div',{},w)),
      covered.length>0&&h('div.covered',{},insuranceMark(),' Insured · '+covered.map(it=>itemDef(it.id).name).join(', ')),
      h('button',{onclick:edit},'Open loadout ›')));
  report.ontoggle=()=>{if(report.isConnected)state.showCheck=report.open;};
  return report;
}

// Keep the live band and the open inspection across host refreshes. The same
// public cards are used in planning. No guesses about unissued kits or hires.
export function muster(sq,studio,ask) {
  const roster=rosterPanel(studio,ask),count=h('strong',{'aria-live':'polite'});
  const dock=h('section.muster',{},h('div.roll-call',{},
    h('header',{},h('b',{},sq.role==='scav'?'Roughneck squad':'Viper squad'),count,h('span',{},'Select to inspect')),roster.band));
  dock.code=sq.code;
  dock.roleKey=sq.role;
  dock.dispose=roster.dispose;
  dock.refresh=team=>{
    const others=team.filter(m=>!m.leader);
    const ready=others.filter(m=>m.ready&&m.here&&!m.raid).length;
    count.textContent=others.length?ready+' / '+others.length+' teammates ready':'Leader only';
    count.className=ready===others.length?'clear':'';
    roster.update(team);
  };
  return dock;
}
