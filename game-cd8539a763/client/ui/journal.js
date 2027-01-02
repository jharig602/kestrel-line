import { h } from './dom.js';
import { EVIDENCE } from '../../shared/data/evidence.js';
import { icon } from './icons.js';
import { cutaway } from './cutaway.js';
import { survey,frame as bounds,pixelsPerMetre } from './recon.js';
import { terrainChart } from './terrainChart.js';
import { loadMap, mapIds, mapDef } from '../../shared/world/maps/index.js';
import { deliveryGrids, foundInGrids } from '../../shared/items/inventory.js';
import { itemDef } from '../../shared/items/registry.js';
import { jobStops, journalGroups, series, needsExit, stopFor } from './missionIndex.js';
import { drawGrid } from './mapGrid.js';

const prefs='kestrel.display.journal';
export function newJournal(){
  let saved;
  try { saved=JSON.parse(localStorage.getItem(prefs)); }catch{}
  return {mode:['map','story','location'].includes(saved?.mode)?saved.mode:'map',
    map:saved?.map||'',handler:saved?.handler||'',status:'',pins:new Set(),closed:new Set(),onlyPins:false};
}
export function rememberJournal(j){
  const {map,mode,handler}=j;
  try { localStorage.setItem(prefs,JSON.stringify({map,mode,handler})); }catch{}
}
export function resetFilters(j){
  delete j.deploy;
  j.status=j.map=j.handler='';j.onlyPins=false;j.closed.clear();
}
export const jobMaps=q=>[...new Set(jobStops(q).map(s=>s.map))];
export function mapCounts(list){
  const counts=new Map([['',list.length]]);
  for(const [q] of list){
    const ids=jobMaps(q);
    for(const id of ids.length?ids:['any'])counts.set(id,(counts.get(id)||0)+1);
  }
  return counts;
}
const short={checkpoint:'Crossing',blackpine:'Blackpine',resort:'Hotel',mall:'Mall',quarry:'Quarry',relay:'Relay',tram:'Tram',tunnels:'Tunnels',freight:'Freight'};
export const mapTitle=id=>!id?'All':id==='any'?'Any map':short[id]||mapDef(id).name;
export function journalIndex(j,list,jobs,state,from,draw,finished,alerts){
  function change(values){Object.assign(j,values);rememberJournal(j);draw();}
  const counts=mapCounts(list);
  if(j.deploy!==undefined){
    j.map=counts.has(j.deploy)?j.deploy:'';
    delete j.deploy;
    if(!finished)rememberJournal(j);
  }
  if(!counts.has(j.map))j.map='';
  const sites=j.map?list.filter(([q])=>{
    const ids=jobMaps(q);return j.map==='any'?!ids.length:ids.includes(j.map);
  }):list;
  if(j.handler&&!sites.some(([q])=>from(q).id===j.handler))j.handler='';
  const matches=sites.filter(([q])=>!j.handler||from(q).id===j.handler);
  const pinned=matches.filter(([q])=>j.pins.has(q.id));
  const rows=j.onlyPins?pinned:matches;
  const maps=h('div.task-maps',{'aria-label':'Jobs by map'},['',...mapIds(),'any'].filter(id=>counts.has(id)).map(id=>
    h('button',{'aria-pressed':String(id===j.map),onclick:()=>change({map:id,onlyPins:false})},mapTitle(id),h('b',{},counts.get(id)))));
  const filter=id=>change({handler:j.handler===id?'':id});
  const bar=h('div.log-toolbar',{},
    h('select',{'aria-label':'Group jobs by',onchange:e=>change({mode:e.target.value})},
      ['map','story','location'].map(value=>h('option',{value,selected:j.mode===value},'By '+value))),
    h('button.small',{'aria-pressed':String(j.onlyPins),onclick:()=>change({onlyPins:!j.onlyPins})},'Pinned '+pinned.length),
    j.handler&&h('button.small',{onclick:()=>filter(j.handler)},from(matches[0][0]).name+' ×'));
  const stage=([q,s])=>alerts.get(q.id)==='Hand in'||s==='ready'?'ready':s;
  const order=['ready','active','new','done'];
  rows.sort((a,b)=>order.indexOf(stage(a))-order.indexOf(stage(b)));
  const turnable=rows.filter(row=>stage(row)==='ready').map(([q])=>q);
  function render(card){
    if(j.mode==='map'){
      return [['ready','Ready to turn in'],['active','In progress'],['new','New'],['done','Finished']].map(([id,name])=>{
        const subset=rows.filter(row=>stage(row)===id);
        return subset.length?h('section.job-lane.'+id,{},h('h3',{},name,h('small',{},subset.length)),subset.map(card)):null;
      });
    }
    const sections=journalGroups(rows,j.mode,j.map);
    return sections.map(group=>{
      const key=j.mode+'/'+group.id;
      const chain=j.mode==='story'&&group.id!=='single';
      const parts=chain?jobs.filter(k=>series(k).id===group.id).sort((a,b)=>series(a).part-series(b).part):[];
      const complete=parts.filter(k=>state(k)==='done').length;
      const detail=h('details.log-group', {open:!j.closed.has(key)},
        h('summary',{},h('b',{},group.name),h('span',{},chain?complete+' / '+parts.length+' done':String(group.rows.length)),
          chain&&h('span.log-track',{},parts.map(k=>h('i.'+state(k),{title:'Part '+series(k).part+' · '+(state(k)==='shut'?'Locked':k.name)})))),
        group.rows.map(card));
      detail.ontoggle=()=>{if(detail.isConnected)(detail.open?j.closed.delete(key):j.closed.add(key));};
      return detail;
    });
  }
  return {rows,bar,render,maps,filter,turnable};
}

export function pinButton(j,q,draw){
  const on=j.pins.has(q.id);
  return h('button.small.pin-job',{'aria-pressed':String(on),title:'Keep in this session’s pinned list and put active jobs first on the raid map',
    onclick:()=>{if(on)j.pins.delete(q.id);else j.pins.add(q.id);draw();}},on?'Pinned · remove':'Pin job');
}
export function goalNote(p,q,g,complete,stage){
  const give=g.do==='give';
  const clue=give&&EVIDENCE.find(e=>e.id===g.item&&e.side===(q.side||'contractor'));
  const site=stopFor(q,clue||g);
  return h('div.log-goal',{},
    g.item&&h('img',{src:icon(g.item),alt:itemDef(g.item).name}),
    h('span',{},site?[site.name,site.label].join(' · '):give?'Hand in at base':'Any map'),
    !complete&&give&&h('b',{},foundInGrids(deliveryGrids(p),g.item)+' available · raid finds only'),
    !complete&&needsExit(g)&&h('b',{},'Extract alive'),
    !complete&&stage==='new'&&h('small',{},'Accept first'),
    !complete&&g.do==='give'&&h('small',{},'Any eligible raid find counts.'));
}

// Generate the same floor chart as the raid map, and only when requested.
// No actors, container contents or randomized exits enter this view.
export function journalMap(q){
  const sites=jobStops(q);
  if(!sites.length)return;
  const view=h('div.log-view');
  const controls=h('div.log-places');
  const buttons=sites.map(s=>h('button.small',{'aria-pressed':'false',onclick:()=>{
    const on=buttons.findIndex(b=>b.getAttribute('aria-pressed')==='true');
    buttons.forEach(b=>b.setAttribute('aria-pressed','false'));view.replaceChildren();
    const index=sites.indexOf(s);
    if(on===index)return;
    buttons[index].setAttribute('aria-pressed','true');
    showSite(view,s);
  }},s.name+(s.label==='Map-wide'?'':' · '+s.label)));
  controls.append(...buttons);
  return h('section.log-locations',{},h('small',{},'Preview area'),controls,view);
}

export function showSite(view,s){
    const map=loadMap(s.map), point=s.spot||s.exit, z=point?.z||0;
    const {x,y,w,h:height}=bounds(map),k=pixelsPerMetre;
    const canvas=h('canvas',{width:w*k,height:height*k}),g=canvas.getContext('2d');
    const frame=h('div.log-chart',{},canvas);
    const shot=survey(map),slice=cutaway(map,z);
    let fallback;
    function paint(){
      const base=shot?.canvas?shot:(fallback??=terrainChart(map,0));
      if(shot?.canvas)fallback=null;
      g.clearRect(0,0,canvas.width,canvas.height);
      g.drawImage(base.canvas,(base.x-x)*k,(base.y-y)*k,base.w*k,base.h*k);
      slice?.draw(g,{dx:-x*k,dy:-y*k,k});
      drawGrid(g,map,{dx:-x*k,dy:-y*k,k},canvas.width,canvas.height,Math.max(18,Math.round(canvas.width/100)));
    }
    paint();
    for(const image of [shot,slice?.photo])if(image&&!image.canvas)image.ready.then(ok=>{
      if(ok&&frame.parentNode===view)paint();
    });
    if(point){
      const px=point.x??(point.x0+point.x1+1)/2,py=point.y??(point.y0+point.y1+1)/2;
      frame.append(h('i',{style:'left:'+100*(px-x)/w+'%;top:'+100*(py-y)/height+'%'}));
    }
    view.append(frame,h('small',{},s.name+' · '+s.label+(point?' · Approximate area':' · No fixed marker')));
}
