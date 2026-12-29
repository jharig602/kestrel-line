import { h } from './dom.js';
import { colourOf } from './squad.js';
import { itemDef } from '../../shared/items/registry.js';
import { ARMOUR_ITEMS } from '../../shared/items/armour.js';

const slots={primary:'Primary',secondary:'Secondary',sidearm:'Sidearm',helmet:'Head',body:'Body',backpack:'Pack',
  ears:'Hearing',face:'Face',eyes:'Eyes',hands:'Hands',feet:'Feet'};
const roles={contractor:'Contractor',scav:'Scavenger',hire:'Hired crew'};
const name=id=>itemDef(id).name;
const stat=(value,label)=>h('div',{},h('b',{},value),h('small',{},label));

function equipment(it){
  const armour=ARMOUR_ITEMS[it.id],def=itemDef(it.id);
  const details=[
    armour?.class?'Class '+armour.class:'',
    it.condition?it.condition.join('/')+' condition':'',
    def.grid?.join('×'),
    it.rounds!=null?(it.rounds?it.rounds+' × '+name(it.ammo):'Unloaded'):'',
    it.magazine&&name(it.magazine),
    ...(it.mods||[]).map(name)
  ].filter(Boolean);
  const image=h('img',{alt:''});
  // The planner's objectives are also used by headless map checks.
  // Load the browser renderer only when a kit has actually been opened.
  import('./icons.js').then(({icon})=>{image.src=icon(it.id);}).catch(()=>{image.hidden=true;});
  return h('div.crew-piece',{},image,
    h('div',{},h('small',{},slots[it.slot]),h('strong',{},def.name),details.length>0&&h('span',{},details.join(' · '))));
}
function inspect(card){
  const {stats:s,gear,kg,revive}=card;
  const ended=s&&(s.out+s.died+s.missing);
  return h('div.crew-inspect',{},
    h('div.crew-kind',{},roles[card.role]+' · Level '+card.level),
    s&&h('div.crew-stats',{},
      stat(s.raids,'Raids'),stat(s.kills,'Kills'),stat(s.died,'Deaths'),
      stat(s.out,'Extracts'),stat(ended?Math.round(100*s.out/ended)+'%':'—','Survival'),stat(s.streak,'Streak')),
    !gear?h('div.crew-kind',{},'Borrowed gear appears at deployment.'):
      [h('div.crew-kind',{},kg.toFixed(1)+' kg · '+(revive?'Can revive':'No revive kit')),
        gear.length?gear.map(equipment):h('div.crew-kind',{},'No equipped items')]);
}

// Each participant has an independent disclosure. Keep it open across
// readiness updates and do not recreate icons on every countdown tick.
export function rosterPanel(){
  const el=h('section.crew-roster'),entries=new Map();
  el.update=(team,hires=[])=>{
    const active=new Set();
    const cards=[...team,...hires];
    for(const [i,member] of cards.entries()){
      const {card,leader,you,ready,loaded,here,raid}=member;
      const hired=card?.role==='hire';
      const key=(hired?'hire':member.seat!=null?'seat':'player')+'-'+(member.seat??i);
      active.add(key);
      let row=entries.get(key);
      if(!row){
        const title=h('b'),status=h('span'),line=h('small'),main=h('div');
        const box=h('details.crew-card',{},h('summary',{},title,status,line),main);
        row={box,title,status,line,main};
        box.ontoggle=()=>{if(box.open&&row.card&&!main.firstChild)main.append(inspect(row.card));};
        entries.set(key,row);el.append(box);
      }
      row.box.style.setProperty('--member',hired?'#edc581':colourOf(i));
      row.title.textContent=member.name+(you?' · You':'')+(leader?' · Leader':'');
      row.status.textContent=hired?'Hire':here===false?'Offline':raid?'In raid':ready?'Ready':loaded===false?'Loading':loaded?'Planning':leader?'Planning':'Lobby';
      const weapon=card?.gear?.find(g=>g.mods);
      const body=card?.gear?.find(g=>g.slot==='body');
      const protection=body&&ARMOUR_ITEMS[body.id]?.class;
      row.line.textContent=card?['Lv '+card.level,weapon?name(weapon.id):card.gear?'Unarmed':'Borrowed kit',
        protection?'Class '+protection:'',card.revive?'Revive':''].filter(Boolean).join(' · '):'';
      const signature=JSON.stringify(card);
      if(row.signature!==signature){
        row.signature=signature;row.card=card;
        row.main.replaceChildren();
        if(card&&row.box.open)row.main.append(inspect(card));
      }
    }
    for(const [key,row] of entries)if(!active.has(key)){row.box.remove();entries.delete(key);}
  };
  return el;
}
