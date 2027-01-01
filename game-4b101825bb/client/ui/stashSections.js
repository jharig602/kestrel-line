import { h } from './dom.js';
import { icon } from './icons.js';
import { sizeOf } from '../../shared/items/inventory.js';
import { fixed } from '../../shared/data/logistics.js';
import { sections,sectionPlan,sectionLimit } from '../../shared/items/sections.js';

const description=kind=>sections.find(([k])=>k===kind);
const area=({x,y,w,h},unit)=>'left:calc('+x+' * '+unit+');top:calc('+y+' * '+unit+');width:calc('+w+' * '+unit+');height:calc('+h+' * '+unit+')';
function marker(s,editing){
  const [,name,color]=description(s.kind);
  const label=s.w>=3?name:name.slice(0,s.w===1?1:3);
  return h('div.section-edge',{style:area(s,editing?'var(--sq)':'var(--cell)')+';--ink:'+color,
    'aria-hidden':'true'},h('span',{},label));
}
export function showSections(grid,plan){
  if(!plan.length)return;
  // Under the real tiles, with no hit targets. Drag, tooltips and search
  // must keep using the actual grid, including in Trade and Mail.
  const layer=h('div.section-layer',{},plan.map(s=>marker(s,false)));
  grid.prepend(layer);
}

export function sectionEditor(p,close,save){
  const stash=p.stash,original=p.logistics?.sections||[];
  let plan=original.slice(),start=null,drag=null,cursor={x:0,y:0},saving=false;
  const history=[];
  const pick=h('select',{'aria-label':'Section category'},sections.map(([value,name])=>h('option',{value},name)));
  const message=h('div.section-note',{role:'status'});
  const rows=h('div.section-list');
  const count=h('span');
  const overlay=h('div.section-layer');
  const ghost=h('div.section-ghost',{hidden:true});
  const grid=h('div.section-board',{tabIndex:0,role:'group','aria-label':'Stash. Use arrow keys and Enter to mark two corners.',
    style:'width:calc(var(--sq) * '+stash.w+');height:calc(var(--sq) * '+stash.h+')'});
  for(const {item,x,y,r} of stash.items){
    const [w,height]=sizeOf(item,r),pin=fixed(p,item)||p.insured?.includes(item.uid);
    grid.append(h('span.section-art'+(pin?'.pinned':''),{style:area({x,y,w,h:height},'var(--sq)')},
      h('img',{src:icon(item.id,item),alt:'',draggable:false,loading:'lazy',style:r?'width:'+height/w*100+'%;height:'+w/height*100+'%;transform:rotate(90deg)':''})));
  }
  grid.append(overlay,ghost);
  const scroll=h('div.section-scroll',{},grid);
  const undo=h('button.small',{onclick:()=>{
    if(start){cancel();return;}
    if(history.length){plan=history.pop();draw();}
  }},'Undo');
  const clear=h('button.small',{onclick:()=>commit([])},'Clear all');
  const apply=h('button.go',{onclick:async()=>{
    if(saving||start)return;
    saving=true;draw();
    try{
      const err=await save(plan);
      if(!err){if(panel.isConnected)close();return;}
      message.textContent=err;
    }finally{
      saving=false;buttons();
      rows.querySelectorAll('button').forEach(button=>{button.disabled=false;});
    }
  }},'Save sections');
  const options=h('div.section-options',{},
    h('label',{},'Assign to',pick),
    h('p',{},'Drag or tap two corners. Scroll for more rows.'),
    message,h('div.section-count',{},'Sections',count),rows,
    h('p.section-help',{},'Tidy up puts gear in its own box first, like medicine in a Dispensary Box. Once that is full it goes to its section, then Overflow, then the lowest free space. Locked and insured items stay put.'),
    h('p.section-brief',{},'Tidy up fills an item’s own box first, then its section, then Overflow.'),
    h('div.section-tools',{},undo,clear),
    h('div.section-tools',{},h('button.small',{onclick:close},'Cancel'),apply));
  const panel=h('section.section-editor',{'aria-label':'Stash sections'},
    h('header',{},h('h3',{},'Stash sections'),h('span',{},stash.w+' × '+stash.h+' cells')),
    h('div.section-work',{},scroll,options));
  function buttons(){
    undo.textContent=start?'Cancel corner':'Undo';
    undo.disabled=saving||(!history.length&&!start);
    apply.disabled=saving||!!start;
    clear.disabled=saving||!plan.length;
    pick.disabled=saving;
  }
  function cancel(){
    start=drag=null;ghost.hidden=true;message.textContent='';buttons();
  }
  function commit(next){
    if(saving)return;
    history.push(plan);
    plan=next;
    draw();
  }
  function draw(){
    cancel();
    overlay.replaceChildren(...plan.map(s=>marker(s,true)));
    count.textContent=plan.reduce((sum,s)=>sum+s.w*s.h,0)+' / '+stash.w*stash.h+' cells';
    rows.replaceChildren(...plan.map((s,i)=>{
      const [,name,color]=description(s.kind);
      const where='Row '+(s.y+1)+' · '+s.w+'×'+s.h;
      return h('div',{style:'--ink:'+color},
        h('button.section-jump',{disabled:saving,onclick:()=>{
          cancel();pick.value=s.kind;
          const el=overlay.children[i];
          scroll.scrollTop=el.offsetTop-8;
          overlay.querySelector('.picked')?.classList.remove('picked');
          el.classList.add('picked');
        }},name,h('small',{},where)),
        h('button.section-delete',{disabled:saving,'aria-label':'Remove '+name+' at '+where,onclick:()=>commit(plan.filter((_,j)=>j!==i))},'×'));
    }));
    if(!plan.length)rows.append(h('p',{},'No sections yet. Unmarked cells are shared space.'));
  }
  const clamp=(n,max)=>Math.min(max-1,Math.max(0,n));
  function cell(e){
    const b=grid.getBoundingClientRect();
    return {x:clamp(Math.floor((e.clientX-b.left)*stash.w/b.width),stash.w),
      y:clamp(Math.floor((e.clientY-b.top)*stash.h/b.height),stash.h)};
  }
  function preview(end){
    const a=start||end;
    const s={kind:pick.value,x:Math.min(a.x,end.x),y:Math.min(a.y,end.y),
      w:Math.abs(a.x-end.x)+1,h:Math.abs(a.y-end.y)+1};
    const valid=sectionPlan([...plan,s],stash);
    ghost.hidden=false;
    ghost.style.cssText=area(s,'var(--sq)')+';--ink:'+(valid?description(s.kind)[2]:'#ff9089');
    message.textContent=!valid?(plan.length>=sectionLimit?'Section limit reached':'Already marked · Remove the old section first'):
      (start?'Select opposite corner · ':'')+s.w+' × '+s.h+' · '+s.w*s.h+' cells';
    return valid;
  }
  function finish(end){
    const next=preview(end);
    if(next)commit(next);
    else {start=null;ghost.hidden=true;buttons();}
  }
  pick.onchange=cancel;
  grid.onpointerdown=e=>{
    if(saving||e.button!==0||e.isPrimary===false)return;
    const point=cell(e);
    drag={id:e.pointerId,second:!!start};
    start??=point;cursor=point;
    grid.setPointerCapture(e.pointerId);
    preview(point);buttons();
  };
  grid.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return;
    cursor=cell(e);preview(cursor);
  };
  grid.onpointerup=e=>{
    if(drag?.id!==e.pointerId)return;
    const {second}=drag;
    drag=null;cursor=cell(e);
    if(second||cursor.x!==start.x||cursor.y!==start.y)finish(cursor);
  };
  grid.onlostpointercapture=grid.onpointercancel=e=>{
    if(drag?.id!==e.pointerId)return;
    if(drag.second){drag=null;preview(start);}else cancel();
  };
  grid.onkeydown=e=>{
    if(saving||drag)return;
    const step={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if(step)cursor={x:clamp(cursor.x+step[0],stash.w),y:clamp(cursor.y+step[1],stash.h)};
    else if(e.key==='Enter'||e.key===' '){
      if(start){finish(cursor);e.preventDefault();return;}
      start=cursor;buttons();
    }else return;
    e.preventDefault();preview(cursor);ghost.scrollIntoView({block:'nearest'});
  };
  draw();
  return panel;
}
