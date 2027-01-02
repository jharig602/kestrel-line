import { directions } from '../../shared/data/directions.js';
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

export const newJournal=()=>({mode:'story',map:'',handler:'',status:'',pins:new Set(),closed:new Set(),onlyPins:false});
export function resetFilters(j){
  j.status=j.map=j.handler='';j.onlyPins=false;j.closed.clear();
}
function select(label,options,current,change){
  return h('select',{'aria-label':label,onchange:e=>change(e.target.value)},
    options.map(([value,name])=>h('option',{value,selected:current===value},name)));
}
export function journalIndex(j,list,jobs,state,from,draw,finished,alerts){
  const filters=h('div.log-filters',{},
    select('Group jobs by',[['story','By story'],['map','By map'],['location','By location']],j.mode,v=>{j.mode=v;draw();}),
    select('Filter by map',[['','All maps'],['any','Any map'],...mapIds().map(id=>[id,mapDef(id).name])],j.map,v=>{j.map=v;draw();}),
    select('Filter by handler',[['','All handlers'],...new Map(jobs.map(q=>[from(q).id,from(q).name]))],j.handler,v=>{j.handler=v;draw();}),
    !finished&&select('Filter by job status',[['','All stages'],['new','New'],['active','In progress'],['delivery','Hand in'],['ready','Report back']],j.status,v=>{j.status=v;draw();}));
  const matches=list.filter(([q,stage])=>{
    if(!finished&&j.status&&j.status!==(alerts.get(q.id)==='Hand in'?'delivery':stage))return false;
    if(j.handler&&from(q).id!==j.handler)return false;
    if(!j.map)return true;
    const sites=jobStops(q);
    return j.map==='any'?!sites.length:sites.some(s=>s.map===j.map);
  });
  const pinned=matches.filter(([q])=>j.pins.has(q.id));
  const rows=j.onlyPins?pinned:matches;
  const applied=[j.map,j.handler,j.status].filter(Boolean).length;
  const bar=h('div.log-toolbar',{},
    h('details.log-options',{open:!!j.expanded,ontoggle:e=>{j.expanded=e.target.open;}},
      h('summary',{},'By '+j.mode+' · Filters'+(applied?' ('+applied+')':'')),filters),
    h('div.log-tools',{},
    h('button.small',{'aria-pressed':String(j.onlyPins),onclick:()=>{j.onlyPins=!j.onlyPins;draw();}},'Pinned · '+pinned.length),
    h('span',{},rows.length+' '+(rows.length===1?'job':'jobs')),
    h('button.small',{onclick:()=>{resetFilters(j);draw();}},'Reset')));
  function render(card){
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
  return {rows,bar,render};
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
    !complete&&h('p.log-how',{},directions(g)));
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
  }},s.name+(s.label==='Map-wide'?'':' · '+s.label)));
  controls.append(...buttons);
  return h('section.log-locations',{},h('small',{},'Preview area'),controls,view);
}
