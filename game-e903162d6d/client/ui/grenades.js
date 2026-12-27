import { countCarried } from '../../shared/items/inventory.js';
import { GRENADES, TYPES, MAX_THROW, trajectory, along, cloudRadius } from '../../shared/sim/throws.js';
import { clamp } from '../../shared/core/mathx.js';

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
    if(distance<1) return null;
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
    draw(g,s) {
    if(s.bagOpen || s.dead || !ready()) { cancel(); return; }
    if(!held) pick();
    const n=count(kind), spec=GRENADES[kind], text=n?spec.name+' '+(n===Infinity?'∞':n):'Nades 0';
    if(button) {
      if(button.textContent!==text) {
        button.textContent=text;
        button.style.setProperty('--stripe',n?spec.colour:'#788996');
      }
    } else if(n) {
      g.save(); g.fillStyle='#0a141ee6'; g.fillRect(s.view.w-172,137,156,28);
      g.fillStyle=spec.colour; g.font='bold 13px system-ui'; g.textAlign='center';
      g.fillText((s.key?.('nadeKind') || 'Q')+'  ‹ '+text+' ›   '+(s.key?.('nade') || 'G')+'  Throw',s.view.w-94,156); g.restore();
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
    g.stroke(); g.setLineDash([]);
    const [x,y]=view.project(path.x,path.y,path.z,.12);
    g.beginPath(); g.ellipse(x,y,11,8,0,0,Math.PI*2); g.stroke();
    g.fillStyle=colour; g.fillRect(x-2,y-2,4,4);
    const label=(path.blocked?'Cover · ':spec.name+' · ')+path.distance.toFixed(1)+' m';
    const lx=clamp(x,62,view.w-62),ly=clamp(y-22,26,view.h-30);
    g.font='bold 13px system-ui'; g.textAlign='center'; g.fillStyle='#0a131fea';
    g.fillRect(lx-58,ly-16,116,23); g.fillStyle=colour; g.fillText(label,lx,ly);
    g.restore();
  }};
}

function glow(g,x,y,r,core,edge) {
  const fill=g.createRadialGradient(x,y,0,x,y,r);
  fill.addColorStop(0,core); fill.addColorStop(.55,edge); fill.addColorStop(1,'transparent');
  g.fillStyle=fill; g.fillRect(x-r,y-r,2*r,2*r);
}

export function drawThrows(g,s,effects) {
  if(!effects) return;
  const {view}=s;
  for(const p of effects.items) {
    if(p.z!==s.me.z) continue;
    const spec=GRENADES[p.kind], t=p.age-spec.fuse;
    const [x,y]=view.project(p.x,p.y,p.z,p.up);
    const unit=Math.abs(view.project(p.x+1,p.y,p.z,p.up)[0]-x);
    g.save(); g.translate(x,y);
    if(t<0) {
      const floor=view.project(p.x,p.y,p.z,0);
      g.fillStyle='#0b111a88'; g.beginPath(); g.ellipse(floor[0]-x,floor[1]-y,6,3,0,0,Math.PI*2); g.fill();
      g.strokeStyle=spec.colour; g.lineWidth=2.5; g.beginPath(); g.arc(0,0,10,-Math.PI/2,-Math.PI/2-2*Math.PI*t/spec.fuse); g.stroke();
      g.rotate(p.up>.13?p.age*14:.35); g.fillStyle='#1b2428'; g.fillRect(-4,-6,8,12);
      g.fillStyle=spec.colour; g.fillRect(-4,-4,8,3);
    } else if(p.kind==='smoke') {
      const radius=unit*cloudRadius(t);
      g.globalAlpha=clamp((spec.life-t)*.7,0,1);
      g.scale(1,.86);
      for(let i=0;i<15;i++) {
        const a=i*2.4+.13*t, r=radius*.63*Math.sqrt(i/15);
        glow(g,Math.cos(a)*r,Math.sin(a)*r-3*Math.sin(i+t),radius*(.68+.09*Math.sin(i+t)),
          i%2?'#b7c3cfea':'#d9e0e7ed','#8193a2bb');
      }
    } else {
      const f=t/spec.life;
      g.globalAlpha=clamp(1-f,0,1);
      const flash=p.kind==='flash';
      glow(g,0,0,unit*(2+4*f),flash?'#fffbde':'#ffde8e',flash?'#efe8b380':'#ef632576');
      if(!flash) for(let i=0;i<28;i++) {
        const a=i*2.4, r=unit*(1+3*(i%7)/7)*Math.sqrt(f);
        const px=r*Math.cos(a), py=r*Math.sin(a)*.8-2.3*unit*f*(1-f);
        g.strokeStyle=i%3?'#ffcb73':'#352921'; g.lineWidth=1+i%3;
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
