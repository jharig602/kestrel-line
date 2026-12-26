import { h } from './dom.js';
import { painter } from './winterScene.js';
import { practice } from '../practice.js';
import { reloadCues } from '../combatCues.js';
import { own, wake } from '../audio.js';
import { SIM } from '../../shared/tuning.js';
import { gunTag } from '../../shared/items/weapons.js';
import { itemDef, makeItem } from '../../shared/items/registry.js';
import { everyItem, locate } from '../../shared/items/inventory.js';

function lane(g,w,h) {
  const { rect, poly, line, glow, fade, pine, alpine, rnd } = painter(g);
  const mid=w/2, end=h*.56;
  alpine(w,end);
  rect(fade(end,h,'#8696a7','#c2cbd2','#8497a8'),0,end,w,h-end);
  for (let i=0;i<67;i++) pine(rnd()*w,end+h*.05,h*(.09+rnd()*.32));
  const far=w*.25;
  rect('#36424b',mid-far,end-h*.13,far*2,h*.18);
  for(let i=0;i<8;i++) rect('#1b2d37',mid-far,end-h*.13+i*h*.022,far*2,2);
  rect('#d8e1e7',mid-far,end-h*.14,far*2,5);
  for(const sign of [-1,1]) {
    const x=mid+sign*far, edge=mid+sign*w*.54;
    poly('#453832',[x,end-h*.16],[edge,h*.11],[edge,h],[x,end+h*.05]);
    for(let i=0;i<=12;i++) line('#231e1e',1.5,[x,end-h*.16+i*h*.0175],[edge,h*(.11+i*.074)]);
    line('#c7d4da',6,[x,end-h*.16],[edge,h*.11]);
    for(let i=0;i<5;i++){
      const v=(i/4)**1.5, px=x+(edge-x)*v, y=end-h*.17-v*h*.3;
      rect('#262a2d',px-5-v*6,y,10+v*12,h*(.22+.69*v));
      rect('#efb665',px-4-v*4,y+9,8+8*v,6+v*6);
      glow('#fb953863',px,y+13,30+v*40);
    }
    line('#ece4c4',3,[mid+sign*w*.12,end+h*.05],[mid+sign*w*.38,h]);
  }
  for(let i=0;i<400;i++) rect('#35465728',rnd()*w,h*(.63+rnd()*.37),1+rnd()*6,1+rnd()*2);
  for(let i=0;i<3;i++) rect('#22201f',0,h*(.92+i*.03),w,h*.028);
  rect('#68513e',0,h*.91,w,h*.025);
}

export function openRange(profile, chosen) {
  if (document.querySelector('.practice')) return;
  const level=profile.stations.range || 0;
  const ctx={inv:profile.inv,stash:profile.stash};
  const guns=[...everyItem(ctx)].filter(i=>itemDef(i.id).type==='weapon');
  if (!guns.length) guns.push(makeItem('carbine-line'));
  const locations={equip:'equipped',bag:'bag',pockets:'pockets',stash:'stash',secure:'secure'};
  const gunSelect=h('select',{'aria-label':'Practice weapon'},guns.map((it,i)=>
    h('option',{value:i}, itemDef(it.id).name+' · '+(locations[locate(ctx,it.uid)?.c] || 'loaner'))));
  gunSelect.selectedIndex=Math.max(0,guns.findIndex(i=>i.uid===chosen?.uid));
  const mode=h('select',{'aria-label':'Target'},['Paper',...(level?['Steel']:[]),...(level>=2?['Moving','20 s drill']:[])].map(t=>h('option',{},t)));
  const distance=h('select',{'aria-label':'Distance'},(level?[10,25,50]:[10,25]).map(n=>h('option',{value:n},n+' m')));
  const canvas=h('canvas',{'aria-label':'Practice lane'}), g=canvas.getContext('2d'), backdrop=h('canvas');
  const button=(name,fn)=>h('button',{onclick:fn},name);
  const stats=h('div.range-stats'), count=h('b.range-count'), note=h('div.range-note');
  const reload=button('Reload',()=>pending=true), fire=h('button.range-fire',{},'Fire');
  const focus=button('Focus',()=>{ ads=!ads; focus.setAttribute('aria-pressed',String(ads)); });
  const again=button('Reset',reset), exit=button('Exit',close);
  const root=h('div.practice',{role:'dialog','aria-label':'Shooting Range','aria-modal':'true'},
    h('div.range-head',{},h('strong',{},'Shooting Range'),gunSelect,distance,mode,again,exit),
    h('div.range-lane',{},canvas,stats,note),
    h('div.range-foot',{},count,h('span',{},'Practice ammo · Gear stays intact'),reload,focus,fire));
  document.body.append(root);
  let sim, marks, elapsed, last, accum, pointer, trig, pending, tapped, ads=true, started, flash, points, dry, keyFire;
  let ax=.5, ay=.5, width=0, height=0, frameId;
  const cues=reloadCues(own.reload), stop=new AbortController(), opts={signal:stop.signal};
  function release() { pointer=trig=null; tapped=keyFire=pending=false; }
  function reset() {
    release(); cues(null); started=false; elapsed=accum=0; flash=points=dry=0;
    sim=practice(guns[gunSelect.selectedIndex]); marks=[]; last=performance.now();
    ax=ay=.5; focus.setAttribute('aria-pressed',String(ads)); again.textContent='Reset';
    note.textContent=mode.value==='20 s drill'?'First shot starts the clock':'Tap to shoot or drag to aim · R to reload';
  }
  function close() { cancelAnimationFrame(frameId); stop.abort(); root.remove(); }
  for (const s of [mode,distance,gunSelect]) s.onchange=()=>{ reset(); s.blur(); };
  function aim(e) {
    const b=canvas.getBoundingClientRect();
    ax=(e.clientX-b.left)/b.width; ay=(e.clientY-b.top)/b.height;
  }
  canvas.onpointerdown=e=>{
    if(pointer || e.button!==0) return;
    wake(); canvas.setPointerCapture(e.pointerId); aim(e);
    pointer={id:e.pointerId, x:e.clientX,y:e.clientY,mouse:e.pointerType==='mouse',moved:false};
    if(pointer.mouse) tapped=true;
  };
  canvas.onpointermove=e=>{
    if(pointer && e.pointerId!==pointer.id) return;
    if(pointer || e.pointerType==='mouse') aim(e);
    if(pointer && Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)>5) pointer.moved=true;
  };
  canvas.onpointerup=e=>{
    if (pointer?.id!==e.pointerId) return;
    if(!pointer.mouse && !pointer.moved) { aim(e); tapped=true; }
    pointer=null;
  };
  canvas.onlostpointercapture=canvas.onpointercancel=e=>{ if(pointer?.id===e.pointerId) pointer=null; };
  fire.onpointerdown=e=>{ if(trig!=null) return; wake(); trig=e.pointerId; fire.setPointerCapture(trig); tapped=true; };
  fire.onlostpointercapture=fire.onpointercancel=fire.onpointerup=e=>{ if(trig===e.pointerId) trig=null; };
  window.addEventListener('blur',release,opts);
  window.addEventListener('keydown',e=>{
    if(e.code==='Escape') {e.stopImmediatePropagation(); close(); return;}
    if(e.target.tagName==='SELECT') return;
    if(e.code==='KeyR') pending=true;
    if(e.code==='Space') { e.preventDefault(); if(!keyFire) { wake(); tapped=true; } keyFire=true; }
  },{...opts,capture:true});
  window.addEventListener('keyup',e=>{if(e.code==='Space') keyFire=false;},opts);
  function frame(now) {
    if(!root.isConnected) return close();
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w || !h) {frameId=requestAnimationFrame(frame);return;}
    if(w!==width || h!==height) {
      width=w; height=h;
      const scale=Math.min(2,devicePixelRatio || 1);
      canvas.width=backdrop.width=Math.round(w*scale); canvas.height=backdrop.height=Math.round(h*scale);
      g.setTransform(scale,0,0,scale,0,0);
      const bg=backdrop.getContext('2d'); bg.scale(scale,scale); lane(bg,w,h);
    }
    const drill=mode.value==='20 s drill', moving=drill || mode.value==='Moving';
    const dist=Number(distance.value), radius=Math.min(w*.19,h*.234*Math.sqrt(10/dist)*(ads?sim.fx.zoom:1));
    const cx=w*(.5+(moving?Math.sin(elapsed*1.95)*.22:0)), cy=h*.5;
    const dt=Math.min(.1,Math.max(0,(now-last)/1000)); last=now; accum+=dt;
    if(started || !drill) elapsed+=dt;
    const ended=drill && elapsed>=20;
    if(ended) {note.textContent='Time · '+sim.score.points+' points';again.textContent='Retry';}
    while(accum>=SIM.DT) {
      accum-=SIM.DT;
      if(ended) continue;
      const firing=tapped || keyFire || trig!=null || !!pointer?.mouse;
      const shot=sim.tick({fire:firing,reload:pending,ads,offsetX:(ax*w-cx)/radius*.5,offsetY:(ay*h-cy)/radius*.5,distance:dist});
      if(firing && !sim.gun.mag && !shot && !dry && !sim.gun.reloading) own.dry();
      dry=firing; cues(sim.gun,!!sim.spec.shellTime);
      if(shot) {
        started=true; note.textContent=''; points=shot.best; flash=now+240;
        own.shot(gunTag(sim.gun.id,sim.fx.loud<.6),null,null);
        if(points) own.hit(mode.value==='Steel'?'armor':'hit');
        marks.push(...shot.holes.filter(p=>Math.hypot(p.x,p.y)<=.5)); marks=marks.slice(-100);
      }
      tapped=pending=false;
    }
    const {oval,rect,line}=painter(g);
    g.drawImage(backdrop,0,0,w,h);
    const steel=mode.value==='Steel';
    oval('#13283a70',cx,h*.812,radius*.86,5);
    rect('#534533',cx-5,cy,10,h*.31);
    oval('#1a222a',cx,cy,radius+5);
    for(let i=10;i>0;i--) {
      oval(steel?(i>2?'#778b97':'#ff9d34'):i<=2?'#c04b2e':i<=6?'#242932':'#eee2c4',cx,cy,radius*i/10);
      g.lineWidth=1; g.strokeStyle='#87857c'; g.stroke();
    }
    for(const p of marks) {
      const x=cx+p.x*radius*2,y=cy+p.y*radius*2;
      oval('#ffd582',x,y,3.4);oval('#131719',x,y,2.3);
    }
    const x=ax*w,y=ay*h, spread=Math.min(h*.35,Math.tan(sim.spread(ads))*dist*radius*2);
    g.shadowBlur=3;g.shadowColor='#000';
    g.beginPath();g.arc(x,y,Math.max(6,spread),0,Math.PI*2);g.strokeStyle='#ffffff88';g.stroke();
    for (const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]) line('#fff',2,[x+dx*6,y+dy*6],[x+dx*17,y+dy*17]);
    oval(sim.gun.mods?.laser?'#ff442a':'#fff',x,y,2.5);
    if(now<flash) {
      g.fillStyle=points?'#ffcf7c':'#fff'; g.font='bold 17px monospace';
      g.fillText(points?'+'+points:'MISS',x+18,y-14);
    }
    g.shadowBlur=0;
    const {shots,hits,points:total}=sim.score, reloadTime=sim.gun.reloading;
    const label=(drill?Math.max(0,Math.ceil(20-elapsed))+'s  ·  ':'')+hits+'/'+shots+' hits  ·  '+total+' pts';
    if(stats.textContent!==label) stats.textContent=label;
    const ammo=reloadTime?'Loading…':sim.gun.mag+' / '+sim.capacity;
    if(count.textContent!==ammo) count.textContent=ammo;
    reload.disabled=!!reloadTime || sim.gun.mag===sim.capacity || ended;
    fire.disabled=ended;
    frameId=requestAnimationFrame(frame);
  }
  reset(); frameId=requestAnimationFrame(frame);
}
