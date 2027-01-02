import {h,mk} from './dom.js';
import {capFor} from './padGlyph.js';
import {fullButton} from './full.js';
import {NUMBER,SHORT} from '../version.js';

// Stroke symbols share a view box and always have a text equivalent.
const paths={
  deploy:'M4 20 12 3l8 17-8-4zM12 16V9',
  stash:'M3 9h18v12H3zM2 4h20v5H2zM9 13h6',
  traders:'M3 7h17l-4-4M21 17H4l4 4M20 7l-4 4M4 17l4-4',
  tasks:'M8 5H4v16h16V5h-4M8 3h8v4H8zM8 13l3 3 5-6',
  bivouac:'M2 19 12 3l10 16zM8 19l4-7 4 7M5 9H2m20 0h-3',
  record:'M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 1 0 0 9M3 21v-2c0-7 18-7 18 0v2z',
  stats:'M4 17v-5m5 5V6m6 11V9m5 8V3M2 21h20',
  mail:'M2 5h20v14H2zM2 6l10 8L22 6',
  search:'M16 16l6 6M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0',
  settings:'M3 6h4m4 0h10M3 18h10m4 0h4M7 3h4v6H7zM13 15h4v6h-4z',
  crew:'M10 12a4 4 0 1 1 0-8 4 4 0 1 1 0 8M3 21v-2c0-7 14-7 14 0v2M16 5c5 0 5 7 0 7M18 15q4 1 4 6',
  aid:'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',
  tools:'M14 3a6 6 0 0 0-6 8l-6 6 5 5 6-6a7 7 0 0 0 8-8l-4 4-5-5 4-4z',
  map:'M3 5l6-2 6 3 6-2v15l-6 2-6-3-6 2zM9 3v15m6-12v15',
  bell:'M5 10a7 7 0 0114 0v4l2 3H3l2-3zM10 20q2 2 4 0',
  chevron:'M9 5l7 7-7 7',
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  shield:'M12 2l8 3v6q0 7-8 11-8-4-8-11V5zM8 11l3 3 5-6'
};
const masks=new Map();
export function symbol(id) {
  if(!masks.has(id)){
    const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" stroke="black" fill="none" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[id]+'"/></svg>';
    masks.set(id,'--symbol-url:url("data:image/svg+xml,'+encodeURIComponent(svg)+'")');
  }
  return h('i.ui-symbol',{'aria-hidden':'true',style:masks.get(id)});
}
export const destinations=[
  ['deploy','Deploy'],['stash','Stash'],['traders','Trade'],['tasks','Tasks'],['bivouac','Bivouac'],['stats','Records'],['record','You']
];
export function menuBar({tab,panel,money,alerts,mail,updates,select,find,settings,wallet,badge}){
  const active=tab==='flea'?'traders':tab;
  const utility=(id,label,icon,fn)=>h('button.'+id,{onclick:fn,title:label,'aria-label':label,'aria-haspopup':'dialog'},symbol(icon),h('span',{},label));
  return [
    h('div.wordmark',{},h('div.brand',{},'KESTREL LINE'),h('div.ver',{title:'Squad members need the same build'},h('b',{},'v'+NUMBER),SHORT)),
    h('nav',{'aria-label':'Main menu'},capFor('prev'),destinations.map(([id,name])=>{
      const current=active===id;
      const count=id==='tasks'?badge(alerts.tasks.size,'jobs available, to deliver or to report'):id==='bivouac'?badge(alerts.build.size,'upgrades ready'):null;
      return h('button'+(current?'.on':''),{'data-tab':id,onclick:()=>select(id),'aria-current':current?'page':'false',
        title:id==='traders'?'Handlers and Line Exchange':id==='record'?'Your profile and ranks':id==='stats'?'Statistics and achievements':name},
        symbol(id),h('span',{},name),count);
    }),capFor('next')),
    h('div.utilities',{},utility('open-finder','Find','search',find),updates,mail,
      h('button.money',{title:'Wallet and exchange rates',onclick:wallet,'aria-label':'Wallet · '+mk(money)},mk(money)),
      utility('settings-open','Settings','settings',settings),fullButton())
  ];
}
export function marketSwitch(tab,go){
  return h('div.market-switch',{role:'group','aria-label':'Where to trade'},
    [['traders','Handlers'],['flea','Line Exchange']].map(([key,name])=>
      h('button',{'aria-pressed':String(key===tab),onclick:()=>{if(tab!==key)go(key);}},name)));
}
