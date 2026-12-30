import { h } from './dom.js';
import { ui } from '../audio.js';

// One row at a time so every crate is reachable. Simulation uses elapsed
// time, independent of screen refresh. A hidden tab never costs a life.
export function nightShift(rng=Math.random) {
  const s={lane:1,rows:0,lives:3,score:0,progress:0,ended:false};
  function row() {
    s.crate=Math.floor(rng()*3);
    s.block=(s.crate+1+Math.floor(rng()*2))%3;
  }
  row();
  s.move=d=>{ if(!s.ended) s.lane=Math.max(0,Math.min(2,s.lane+d)); };
  s.advance=seconds=>{
    if(s.ended) return;
    s.progress+=seconds/(1.6-.027*s.rows);
    if(s.progress<1) return;
    const result=s.lane===s.block?'bad':s.lane===s.crate?'good':'tick';
    if(result==='good') s.score++;
    if(result==='bad') s.lives--;
    s.rows++; s.ended=!s.lives || s.rows===24;
    s.progress-=1;
    if(!s.ended) row();
    return result;
  };
  return s;
}

export function cabinet(best,save,close) {
  let run, last, frame, stopped=false;
  const truck=h('i.truck'), crate=h('i.freight-box'), gate=h('i.roadblock');
  const sky=h('div.pixel-sky',{},h('i'),h('b'));
  const road=h('div.night-road',{},truck,crate,gate);
  const panel=h('div.night-title'), score=h('b'), lives=h('b'), count=h('b');
  const status=h('div.night-stats',{},score,count,lives);
  const left=h('button.turn-left',{'aria-label':'Steer left',onclick:()=>move(-1)},'◀');
  const right=h('button.turn-right',{'aria-label':'Steer right',onclick:()=>move(1)},'▶');
  const start=h('button.ignition',{onclick:launch},'Start');
  const el=h('div.arcade-box',{},h('div.night-brand',{},'NIGHT SHIFT',h('span',{},'KL  //  01')),
    h('div.night-screen',{},sky,road,status,panel),
    h('div.night-controls',{},left,start,right));
  const x=n=>(n+.5)*100/3+'%';
  function title(text,desc) { panel.hidden=false;panel.replaceChildren(h('strong',{},text),h('span',{},desc)); }
  function display(){
    score.textContent='BOX '+run.score; lives.textContent='♥'.repeat(run.lives)||'OUT';
    count.textContent=run.rows+' / 24';
    truck.style.left=x(run.lane);
    crate.style.left=x(run.crate);gate.style.left=x(run.block);
    crate.style.top=gate.style.top=(run.progress*80-3)+'%';
    road.style.backgroundPositionY=((run.rows+run.progress)*120)+'px';
  }
  function move(d) { if(run && !run.ended) {run.move(d);display();} }
  function launch() {
    if(run && !run.ended) return;
    run=nightShift(); last=performance.now();
    start.disabled=true; start.textContent='Drive'; panel.hidden=true;
    display();ui('click'); frame=window.requestAnimationFrame?.(tick);
  }
  function tick(now) {
    if(stopped || !el.isConnected) return;
    const result=run.advance(document.hidden?0:Math.max(0,Math.min(.12,(now-last)/1000))); last=now;
    if(result) ui(result);
    display();
    if(run.ended) {
      start.disabled=false;start.textContent='Retry';
      best=Math.max(best,run.score);
      title(run.score+' crates  ·  Best '+best,run.score>=5?'Neon mountain sign earned':'Collect 5 crates to win the sign');
      if(run.score) save(run.score);
    } else frame=requestAnimationFrame(tick);
  }
  function key(e) {
    if(!el.isConnected || e.repeat) return;
    if(['ArrowLeft','a','A'].includes(e.key)) move(-1);
    else if(['ArrowRight','d','D'].includes(e.key)) move(1);
    else if(e.key===' ') launch();
    else if(e.key==='Escape') close();
    else return;
    e.preventDefault();
  }
  el.stop=()=>{stopped=true;window.cancelAnimationFrame?.(frame);window.removeEventListener?.('keydown',key);};
  window.addEventListener('keydown',key);
  title('Best '+best+'  /  Goal 5','Catch the gold crates. Dodge red barriers.');
  return el;
}
