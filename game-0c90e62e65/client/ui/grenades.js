import {grenadeArt} from './grenadeArt.js';
import {signalSmoke} from './signalSmoke.js';
import {drawSupply} from './deployed.js';
import { countCarried } from '../../shared/items/inventory.js';
import { GRENADES, throwKinds as TYPES, effectOf, MAX_THROW, trajectory, along, cloudRadius } from '../../shared/sim/throws.js';
import { daylight } from '../../shared/world/day.js';
import { clamp } from '../../shared/core/mathx.js';

/** How near the button, in pixels, a dragged thumb calls the throw off. */
const BACK=24;

export function throwControls(button,game,input,pred,view,ready,send,say) {
  let kind='frag', held=null;
  const count = type => game.role==='practice' ? Infinity : game.inv ? countCarried(game.inv,'g-'+type) : 0;
  function pick(advance=false) {
    const start=TYPES.indexOf(kind);
    for(let i=0;i<TYPES.length;i++) {
      const next=TYPES[(start+i+Number(advance))%TYPES.length];
      if(count(next)) { kind=next; return true; }
    }
    return false;
  }
  function cancel() { held=null; button?.classList.remove('held'); }
  function begin(p) {
    if (!ready() || held) return;
    if (!pick()) { say('No grenades · Buy from Vessel or search crates'); return; }
    held=p;
    button?.classList.add('held');
  }
  function aim() {
    if (!held) return null;
    if (!ready()) { cancel(); return null; }
    if (held.id==='key') {
      const [x,y]=view.unproject(input.cursorX,input.cursorY,pred.me.z);
      held.dx=x-pred.me.x; held.dy=y-pred.me.y;
    }
    const length=Math.hypot(held.dx,held.dy);
    const distance=held.id==='key'?length:(length-10)*MAX_THROW/76;
    // A thumb back on the button means no. Nobody wants one that close anyway.
    if(distance<1 || (held.dragged && length<BACK)) return null;
    return {kind, angle:Math.atan2(held.dy,held.dx),distance:Math.min(MAX_THROW,distance)};
  }
  function finish() {
    const args=aim(), tap=held && !held.dragged && !/key|pad/.test(held.id);
    cancel();
    if (args) send(args);
    else if (tap) { pick(true); say(GRENADES[kind].name+' · Drag to throw'); }
  }
  if(button) {
    const move=e=>{
      if(held?.id!==e.pointerId) return;
      held.dx=e.clientX-held.x; held.dy=e.clientY-held.y;
      held.dragged ||= Math.hypot(held.dx,held.dy)>14;
    };
    button.onpointerdown=e=>{
      if(e.button!==0 || held) return;
      e.preventDefault(); button.setPointerCapture(e.pointerId);
      begin({id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0});
    };
    button.onpointermove=move;
    button.onpointerup=e=>{ if(held?.id===e.pointerId) { move(e); finish(); } };
    button.onpointercancel=button.onlostpointercapture=e=>{ if(held?.id===e.pointerId) cancel(); };
    button.oncontextmenu=e=>e.preventDefault();
  }
  window.addEventListener('keydown',e=>{
    if(!ready() || e.repeat || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target?.tagName)) return;
    if(e.code==='KeyG') begin({id:'key'});
    if(e.code==='KeyQ' && !held) say(pick(true)?GRENADES[kind].name+' · Hold G to aim':'No grenades');
    if(e.code==='Escape') cancel();
  });
  // The other mouse button puts it away, and does not raise the gun until it is pressed again.
  window.addEventListener('mousedown',e=>{
    if(e.button!==2 || held?.id!=='key') return;
    e.preventDefault(); e.stopPropagation(); cancel(); say('Put away');
  },true);
  window.addEventListener('keyup',e=>{ if(e.code==='KeyG' && held?.id==='key') finish(); });
  // A controller: held, aimed with the stick, let go.
  const padBegin=()=>{ begin({id:'pad',dx:0,dy:0}); return held?.id==='pad'; };
  /** `push` is how far the stick is over, from 0 to 1. At rest it goes a middling way, in front of you. */
  const pad=(angle,push)=>{ if(held?.id!=='pad') return; const far=10+76*(push ? clamp((push-.3)/.65,.12,1) : .55); held.dx=far*Math.cos(angle); held.dy=far*Math.sin(angle); };
  const padEnd=(ok)=>{ if(held?.id!=='pad') return; if(ok) finish(); else { cancel(); say('Hold it to aim, and let go to throw'); } };
  const cycle=()=>{ if(!held && ready()) say(pick(true)?GRENADES[kind].name:'No grenades'); };
  window.addEventListener('blur',cancel);
  document.addEventListener('visibilitychange',cancel);
  return { cancel, active:()=>!!held, padBegin, pad, padEnd, cycle,
    draw(g,s,hint) {
    if(s.bagOpen || s.dead || !ready()) {
      if(hint)hint.hidden=true;
      cancel(); return;
    }
    if(!held) pick();
    const n=count(kind), spec=GRENADES[kind], text=n?spec.name+' '+(n===Infinity?'∞':n):'Nades 0';
    if(button) {
      if(button.textContent!==text) {
        button.textContent=text;
        button.style.setProperty('--stripe',n?spec.colour:'#788996');
      }
    } else if(hint) {
      // Keep this in the same layout as the exits instead of painting under them.
      hint.hidden=!n;
      if(n){
        const cycle=s.key?.('nadeKind')||'Q', toss=s.key?.('nade')||'G';
        const label=cycle+' '+text+' '+toss;
        if(hint.dataset.label!==label){
          hint.dataset.label=label;
          hint.style.setProperty('--stripe',spec.colour);
          hint.children[0].textContent=cycle;
          hint.children[1].textContent=text;
          hint.children[2].textContent=toss;
        }
      }
    }
    const args=aim();
    if(!args) return;
    const path=trajectory(game.map,pred.me,args.angle,args.distance);
    const colour=path.blocked?'#ff7464':spec.colour;
    g.save(); g.strokeStyle=colour; g.lineWidth=2; g.setLineDash([5,4]);
    g.beginPath();
    for(let i=0;i<=24;i++) {
      const p=along(path,i/24);
      const [x,y]=view.project(p.x,p.y,p.z,p.up);
      g.lineTo(x,y);
    }
    g.strokeStyle='#0b141cc9';g.lineWidth=4;g.stroke();
    g.strokeStyle=colour;g.lineWidth=2;g.stroke();g.setLineDash([]);
    const [x,y]=view.project(path.x,path.y,path.z,.12);
    g.beginPath(); g.ellipse(x,y,11,8,0,0,Math.PI*2); g.stroke();
    g.fillStyle=colour; g.fillRect(x-2,y-2,4,4);
    const label=(path.blocked?'Cover · ':spec.name+' · ')+path.distance.toFixed(1)+' m';
    const lx=clamp(x,62,view.w-62),ly=clamp(y-22,26,view.h-30);
    g.font='bold 13px system-ui'; g.textAlign='center'; g.fillStyle='#0a131fea';
    g.fillRect(lx-58,ly-16,116,23); g.fillStyle=colour; g.fillText(label,lx,ly);
    const out=held.id==='key'?'Right click to cancel':held.id==='pad'?(s.key?.('crouch')||'Crouch')+' to cancel':'Back to the button to cancel';
    g.font='12px system-ui'; const wide=g.measureText(out).width/2+8, ox=clamp(x,wide+4,view.w-wide-4);
    g.fillStyle='#0a131fc4'; g.fillRect(ox-wide,y+16,2*wide,20); g.fillStyle='#dfe6ea'; g.fillText(out,ox,y+30);
    g.restore();
  }};
}

function glow(g,x,y,r,core,edge) {
  const fill=g.createRadialGradient(x,y,0,x,y,r);
  fill.addColorStop(0,core); fill.addColorStop(.55,edge); fill.addColorStop(1,'transparent');
  g.fillStyle=fill; g.fillRect(x-r,y-r,2*r,2*r);
}

// Only the currently visible part of the throw comes over the wire.
// Reconstruct smoke from that same sample for nearby interaction markers.
export function visibleClouds(effects){
  if(!effects?.items?.length) return null;
  const out=[];
  for(const p of effects.items)if(effectOf(p.kind)==='smoke'){
    const radius=cloudRadius(p.age-GRENADES[p.kind].fuse);
    if(radius>0)out.push({x:p.x,y:p.y,z:p.z,radius});
  }
  return out;
}

// Build the shaded wisps once. Age drives all movement, keeping the billows
// in place between network samples even if other effects come and go.
let dustSprite;
function plume(){
  if(dustSprite)return dustSprite;
  const c=document.createElement('canvas'); c.width=c.height=160;
  const g=c.getContext('2d');
  const colours=['#998879','#4c4642'];
  glow(g,80,80,80,colours[1],colours[1]+'b8');
  // Stable turbulence over three scales. A small source texture keeps
  // the overhead bounded even when several clouds share the same room.
  let seed=152;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let layer=0;layer<3;layer++){
    for(let i=0;i<32*(1+layer);i++){
      const a=rand()*Math.PI*2, r=(47+layer*7)*Math.sqrt(rand());
      const x=80+r*Math.cos(a), y=80+r*Math.sin(a);
      const size=(18+rand()*20)/(1+layer);
      const tone=colours[rand()+y/240>.87?1:0];
      glow(g,x,y,size,tone+'51',tone+'20');
    }
  }
  dustSprite=c;return c;
}
function casing(g,p,spec,left){
  const frag=effectOf(p.kind)==='frag';
  g.lineCap='round';
  g.strokeStyle='#0c151bd9';g.lineWidth=4;g.beginPath();g.arc(0,0,10,0,Math.PI*2);g.stroke();
  g.strokeStyle=spec.colour;g.lineWidth=2;g.beginPath();g.arc(0,0,10,-Math.PI/2,-Math.PI/2+2*Math.PI*left);g.stroke();
  g.rotate(p.up>.13?p.age*14:.35);
  if((!p.tool && grenadeArt(g,p.kind,21))||drawSupply(g,p.tool||'g-'+p.kind,18))return;
  g.fillStyle='#172025';g.fillRect(-2,-7,4,3);
  g.beginPath();g.roundRect(-4,-5,8,11,frag?4:1);
  g.fillStyle=frag?'#535b3d':'#69747a';g.fill();g.strokeStyle='#0d1519';g.lineWidth=1.4;g.stroke();
  g.fillStyle=spec.colour;g.fillRect(-3,-3,6,2);
  g.fillStyle='#d9dcc6';g.fillRect(-2,-7,6,1);g.fillRect(-2,0,1,4);
  if(effectOf(p.kind)==='flash'){g.fillStyle='#141e23';g.fillRect(0,0,3,1);g.fillRect(0,3,3,1);}
}

// All movement derives from the visible sample. No emitter survives a
// missing item, change of floor or cancelled observation.
function special(g,p,spec,t,u){
  const fire=spec.effect==='fire',flare=spec.effect==='flare';
  const fade=clamp((spec.life-t)*1.6,0,1),pulse=.5+.5*Math.cos(t*(flare?17:6));
  const tool=p.tool&&drawSupply(g,p.tool,23);
  if(!tool)grenadeArt(g,p.kind,18);
  if(!fire&&!flare){
    glow(g,2,-5,3+3*pulse,'#fffdec',spec.colour+'ac');
    return;
  }
  g.globalAlpha=fade;
  const scale=fire?spec.radius:1.45;
  glow(g,0,0,u*scale*(.91+.12*pulse),fire?'#e9571666':'#ff204bd0',spec.colour+'33');
  // Many small tongues along the burning patch. The signal flare
  // stays a single hot source with rising sparks and drifting vapour.
  if(fire){
    for(let i=0;i<39;i++){
      const a=i*2.4,r=u*scale*Math.sqrt(i/39)*.9;
      const x=Math.cos(a)*r,y=Math.sin(a)*r*.81;
      const h=u*(.48+.29*Math.sin(i*17+7*t)+.22*Math.cos(i*4-13*t));
      const w=u*(.19+.08*Math.cos(9*i+6*t));
      const lean=.21*h*Math.sin(i+7*t);
      const c=g.createLinearGradient(x,y+w,x,y-h);
      c.addColorStop(0,'#fff1a99a');c.addColorStop(.34,'#ff9411df');c.addColorStop(1,'#ff461800');
      g.fillStyle=c;g.beginPath();g.moveTo(x-w,y);
      g.quadraticCurveTo(x-w,y-h*.41,x+lean,y-h);
      g.bezierCurveTo(x+lean-w*.5,y-h*.37,x+w,y-h*.4,x+w,y);
      g.quadraticCurveTo(x,y+w,x-w,y);g.fill();
    }
  }else{
    for(let j=0;j<6;j++){
      const f=(t*.55+j/6)%1,r=u*(.24+f*.75);
      g.globalAlpha=fade*.29*(1-f);
      g.drawImage(plume(),u*(.6*f+.15*Math.sin(t+3*j))-r,-2.26*u*f-r,2*r,2*r);
    }
    g.globalAlpha=fade;glow(g,0,-4,u*.34,'#ffffff','#ffc6cbcc');
  }
  for(let i=0;i<18;i++){
    const f=(t*(.75+.05*i)+i*.63)%1,a=2.4*i;
    const x=Math.sin(a)*u*(fire?2.4:f*.86);
    const y=Math.cos(a)*u*(fire?1.62:.19)-u*(f+.26*Math.sin(Math.PI*f));
    g.globalAlpha=fade*(1-f);g.fillStyle=fire?'#ffe794':'#ffe4eb';
    g.fillRect(x,y,1.45,2.62);
  }
}

export function drawThrows(g,s,effects) {
  if(!effects) return;
  const {view}=s;
  for(const p of effects.items) {
    if(p.z!==s.me.z || p.age>=GRENADES[p.kind].fuse+(p.life??GRENADES[p.kind].life)) continue;
    const spec=p.life?{...GRENADES[p.kind],life:p.life}:GRENADES[p.kind], t=p.age-spec.fuse;
    const [x,y]=view.project(p.x,p.y,p.z,p.up);
    const unit=Math.abs(view.project(p.x+1,p.y,p.z,p.up)[0]-x);
    g.save(); g.translate(x,y);
    if(t<0) {
      const floor=view.project(p.x,p.y,p.z,0);
      g.fillStyle='#0b111a88'; g.beginPath(); g.ellipse(floor[0]-x,floor[1]-y,6,3,0,0,Math.PI*2); g.fill();
      casing(g,p,spec,-t/spec.fuse);
    } else if(effectOf(p.kind)==='smoke') {
      const underground=s.map?.light==='dark' || p.z===s.map?.basement;
      const sun=underground?0:(view.climate?.sun.daylight??daylight(view.minute??720));
      signalSmoke(g,p.kind,t,unit*cloudRadius(t),sun<.18?0:sun<.65?1:2);
    } else if(['alarm','fire','decoy','flare'].includes(spec.effect)){
      special(g,p,spec,t,unit);
    } else {
      const f=t/spec.life;
      g.globalAlpha=clamp(1-f,0,1);
      const flash=effectOf(p.kind)==='flash';
      if(flash){
        const reach=unit*spec.radius*(.39+.54*f);
        glow(g,0,0,reach,'#fffef5',spec.colour+'69');
        glow(g,0,0,unit*(1.5-f),'#fff','#fffdebae');
        g.globalAlpha*=Math.max(0,1-3*f);
        g.scale(1,.15);glow(g,0,0,reach,'#fff',spec.colour+'9a');
      }
      else {
        const dust=plume();
        g.globalAlpha=.62*(1-f);
        for(let i=0;i<8;i++){
          const a=i*2.4, d=unit*Math.sqrt(f), r=d*(.7+.19*Math.sin(i*7));
          g.drawImage(dust,d*Math.cos(a)-r,d*(.66*Math.sin(a)-.5)-r,2*r,2*r);
        }
        // A brief hot core gives way to dust and falling fragments.
        g.globalAlpha=Math.max(0,1-4*f);
        if(f<.25)glow(g,0,0,unit*(1.55+3*f),'#ffe4a4','#ed89389a');
        g.globalAlpha=1-f;
      }
      if(!flash) for(let i=0;i<28;i++) {
        const a=i*2.4+.31*Math.sin(i*21), r=unit*(spec.radius/5)*(1.97+1.42*Math.sin(i*3.92))*Math.sqrt(f);
        const px=r*Math.cos(a), py=r*Math.sin(a)*.8-2.3*unit*f*(1-f);
        g.strokeStyle=i%3 && f<.32?spec.colour:'#352921'; g.lineWidth=1+i%3;
        g.beginPath(); g.moveTo(px,py); g.lineTo(px*.88,py*.88); g.stroke();
      }
    }
    g.restore();
  }
  if(effects.flash>0) {
    g.save(); g.globalAlpha=Math.min(.93,effects.flash*1.65);
    g.fillStyle='#cbc6b6'; g.fillRect(0,0,view.w,view.h);
    g.fillStyle='#313333'; g.font='bold 16px system-ui'; g.textAlign='center'; g.fillText('DAZZLED',view.w/2,view.h*.35); g.restore();
  }
}
