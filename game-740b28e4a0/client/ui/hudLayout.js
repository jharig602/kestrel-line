import {h} from './dom.js';

// Coordinates describe the available travel of each block, not the camera.
// Leave the crosshair, world markers, touch input and interactions alone.
const blocks=[
  ['bl','Vitals',2,98],['br','Weapon',98,98],['top','Clock',50,2],
  ['raid-navigation','Exits',98,2],['mates','Squad & objectives',2,2],['quick','Shortcuts',50,98]
];
const limits={x:[0,100],y:[0,100],scale:[75,135],opacity:[40,100]};
const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
const store='kestrel.hudLayouts.v1';
let saved;
try{saved=JSON.parse(localStorage.getItem(store));}catch{}
let profile=saved?.active===1?1:0,layouts=[{},{}],root,observer;
export function cleanBlock(data){
  const out={};
  for(const [id,[lo,hi]] of Object.entries(limits))
    if(Number.isFinite(data?.[id]))out[id]=clamp(Math.round(data[id]),lo,hi);
  return out;
}
for(const [i,layout] of layouts.entries())for(const [id] of blocks)
  layout[id]=cleanBlock(saved?.layouts?.[i]?.[id]);

function position(node,id){
  const s=node.style,b=layouts[profile][id];
  s.translate='';s.scale='';s.opacity='';
  if(!b||!Object.keys(b).length)return;
  const first=node.getBoundingClientRect();
  if(!first.width||!first.height)return;
  const size=Math.min((b.scale??100)/100,innerWidth/first.width,innerHeight/first.height);
  s.scale=String(size);
  s.opacity=String((b.opacity??100)/100);
  const rect=node.getBoundingClientRect();
  const offset=(at,pos,span,room)=>clamp(at==null?pos:at*(room-span)/100,0,Math.max(0,room-span))-pos;
  s.translate=offset(b.x,rect.left,rect.width,innerWidth)+'px '+offset(b.y,rect.top,rect.height,innerHeight)+'px';
}
function refresh(){
  if(!root)return;
  for(const [id] of blocks){
    const selector=id==='mates'?'field-column':id==='raid-navigation'&&document.documentElement.classList.contains('touch')?'exits':id;
    const node=root.querySelector('.'+selector);
    if(node)position(node,id);
  }
}
export function bindHud(el){
  if(typeof ResizeObserver==='undefined')return;
  if(!root)window.addEventListener('resize',refresh);
  observer?.disconnect();
  root=el;
  observer=new ResizeObserver(entries=>{
    for(const {target} of entries)position(target,target.dataset.layout);
  });
  for(const [id] of blocks){
    const selector=id==='mates'?'field-column':id==='raid-navigation'&&document.documentElement.classList.contains('touch')?'exits':id;
    const node=el.querySelector('.'+selector);
    if(node){node.dataset.layout=id;observer.observe(node);}
  }
  refresh();
}

export function layoutPanel(){
  let active=blocks[0][0];
  const board=h('div.hud-plan',{'aria-label':'Preview layout'}),controls=h('div.layout-sliders');
  const selection=h('select',{'aria-label':'HUD group',onchange:e=>choose(e.target.value)},
    blocks.map(([id,label])=>h('option',{value:id},label)));
  const profiles=h('div.layout-profiles',{},[0,1].map(i=>h('button.small',{onclick:()=>{profile=i;save();choose(active);}},'Layout '+(i+1))));
  const knobs={};
  function save(){
    try{localStorage.setItem(store,JSON.stringify({active:profile,layouts}));}catch{}
    refresh();
  }
  function redraw(){
    [...profiles.children].forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===profile)));
    blocks.forEach(([id,label,x,y],i)=>{
      const tile=board.children[i],v={x,y,scale:100,opacity:100,...layouts[profile][id]};
      tile.setAttribute('aria-pressed',String(active===id));
      tile.style.left=v.x+'%';tile.style.top=v.y+'%';
      tile.style.transform='translate(-'+v.x+'%,-'+v.y+'%)';
      tile.style.fontSize=11*v.scale/100+'px';tile.style.opacity=String(v.opacity/100);
      if(active===id)for(const key of Object.keys(knobs)){
        knobs[key].input.value=v[key];knobs[key].value.textContent=v[key]+'%';
      }
    });
  }
  function choose(id){active=id;selection.value=id;redraw();}
  function change(updates){
    layouts[profile][active]=cleanBlock({...layouts[profile][active],...updates});
    redraw();save();
  }
  for(const [id,label] of blocks){
    const tile=h('button',{onclick:()=>choose(id)},label);
    let grab;
    tile.onpointerdown=e=>{
      choose(id);tile.setPointerCapture(e.pointerId);
      const r=tile.getBoundingClientRect();grab=[e.clientX-r.left,e.clientY-r.top];
    };
    tile.onlostpointercapture=()=>{grab=null;};
    tile.onpointermove=e=>{
      if(!grab||!tile.hasPointerCapture(e.pointerId))return;
      const r=board.getBoundingClientRect();
      change({x:100*(e.clientX-r.left-grab[0])/Math.max(1,r.width-tile.offsetWidth),
        y:100*(e.clientY-r.top-grab[1])/Math.max(1,r.height-tile.offsetHeight)});
    };
    board.append(tile);
  }
  for(const [key,label] of Object.entries({x:'Across',y:'Down',scale:'Size',opacity:'Opacity'})){
    const [min,max]=limits[key],input=h('input',{type:'range',min,max,'aria-label':label,oninput:e=>change({[key]:+e.target.value})}),value=h('output');
    knobs[key]={input,value};
    controls.append(h('label',{},label,input,value));
  }
  choose(active);
  return h('div.layout-tools',{},profiles,h('p.hint',{},'Drag a panel or use the sliders. Saved locally.'),
    board,selection,controls,h('div.layout-reset',{},
      h('button.small',{onclick:()=>{layouts[profile][active]={};choose(active);save();}},'Reset panel'),
      h('button.small',{onclick:()=>{layouts[profile]={};choose(active);save();}},'Reset this layout')));
}
