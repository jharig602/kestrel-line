// Rendered overlaps end inside two identical passages, clear of MP3 padding.
export const loops = {
  lobby:[12.72,53.136961], deploy:[6.61,78.766848],
  extracted:[14.86,83.531202], killed:[10.9,77.103651], missing:[13.53,78.984354],
};
// Inventory of retained recordings for the asset audit only. Never streamed.
export const maps=['checkpoint','freight','mill','blackpine','resort','relay','tunnels'];
export const lairs=['event','hunted','boss','registrar'];
/** How loud the hunters' music is, by how near they are (0 to 1): always there, and never louder than any other piece. */
export const nerves=close=>.3+.7*close**1.4;
/** A boss without a piece of their own has the one they share (theme-boss.mp3), and an ambush has the hunters'. */
export const songFor=(id,have=lairs)=>!id||have.includes(id)?id:id==='ambush'&&have.includes('hunted')?'hunted':!['hunted','ambush','event'].includes(id)&&have.includes('boss')?'boss':null;
const file = id => new URL('./score/'+id+'.mp3',import.meta.url).href;
export function gainFor(key,levels) {
  if(key!=='boss'&&!Object.hasOwn(loops,key))return 0;
  const bus=key==='boss'?'boss':key==='lobby'?'music':key==='deploy'?key:'results';
  return (levels.soundtrack??1)*(levels[bus]??levels.music);
}
export function soundtrack(ac,out,levels) {
  const bus=()=>{const b=ac.createGain();b.connect(out);return b;};
  const music=bus();
  const lairBus=bus();
  const nearBus=ac.createGain();nearBus.connect(lairBus);
  let lair=null;
  let current=null,pending=null,scene=null;
  const retired=new Set();
  function ramp(node,value,seconds) {
    const g=node.gain, now=ac.currentTime;
    const from=g.value;
    g.cancelScheduledValues(now);
    g.setValueAtTime(from,now);
    g.linearRampToValueAtTime(value,now+seconds);
  }
  function mix(d,up,seconds) {
    const now=ac.currentTime,g=d.gain.gain,start=g.value;
    g.cancelScheduledValues(now);
    g.setValueAtTime(start,now);
    for(let i=1;i<=24;i++) {
      const phase=i*Math.PI/48;
      g.linearRampToValueAtTime(up ? Math.sin(phase) : start*Math.cos(phase),now+seconds*i/24);
    }
  }
  function dispose(d) {
    if (!d || d.disposed) return;
    d.disposed=true;
    retired.delete(d);
    d.abort?.abort();
    if(d.el) {
      d.el.onended=d.el.onerror=d.el.onloadedmetadata=null;
      d.el.pause(); d.el.removeAttribute('src'); d.el.load();
    } else if(d.source) d.source.stop();
    d.source?.disconnect();
    d.gain.disconnect();
  }
  function fade(d,seconds) {
    if (!d || retired.has(d)) return;
    mix(d,false,seconds);
    retired.add(d);
    d.until=ac.currentTime+seconds;
  }
  function cancel() {
    dispose(pending);pending=null;
  }
  function switchTo(d,duration) {
    if (pending!==d) return;
    fade(current,duration);
    current=d; pending=null;
    mix(d,true,duration);
  }
  function deck(key,channel) {
    const gain=ac.createGain(); gain.gain.value=0; gain.connect(channel);
    return pending={key,gain};
  }
  function failed(d) {
    if (d===pending) cancel();
    if (current===d) { dispose(d); current=null; }
  }
  async function song(key) {
    const d=deck(key,music);
    d.abort=new AbortController();
    try {
      const r=await fetch(file(key),{signal:d.abort.signal});
      if (!r.ok) throw Error('Music unavailable');
      const bytes=await r.arrayBuffer();
      if (d!==pending) return;
      const buffer=await ac.decodeAudioData(bytes);
      if (pending!==d) return;
      const src=d.source=ac.createBufferSource();
      src.buffer=buffer;
      [src.loopStart,src.loopEnd]=loops[key];
      src.loop=true;
      src.connect(d.gain);
      src.start();
      switchTo(d,key==='deploy' ? .65 : 1.25);
    } catch { failed(d); }
  }
  function lairDeck(id) {
    const gain=ac.createGain(),el=new Audio(),d={key:id,gain,el,lair:true};
    gain.gain.value=0;gain.connect(nearBus);
    d.source=ac.createMediaElementSource(el);d.source.connect(gain);
    el.onerror=()=>{if(lair===d)lair=null;dispose(d);};
    el.src=file('theme-'+id);
    el.play().then(()=>{if(lair===d)mix(d,true,2.6);}).catch(()=>{if(lair===d)lair=null;dispose(d);});
    return d;
  }
  // null: the boss is dead, was never there, or you have left.
  function setLair(id,close=1) {
    if(id)ramp(nearBus,nerves(close),1.6);
    id=songFor(id);
    if(!id||scene!=='raid'||document.hidden||!levels.volume||!gainFor('boss',levels)) id=null;
    if((lair?.key??null)===id)return;
    if(lair)fade(lair,id?2:4.5);
    lair=id?lairDeck(id):null;
  }
  function tick() {
    if(lair&&Number.isFinite(lair.el.duration)&&lair.el.duration-lair.el.currentTime<4){
      const d=lair;lair=lairDeck(d.key);fade(d,3.7);
    }
    for(const d of retired) if (ac.currentTime>=d.until) dispose(d);
  }
  function levelsChanged() {
    ramp(lairBus,gainFor('boss',levels),.2);
    if (scene!=='raid') ramp(music,gainFor(scene,levels),.08);
  }
  function select(key) {
    // Raids retain the event channel but have no background music deck.
    const raid=key==='raid';
    if (!levels.volume || (!raid&&!gainFor(key,levels)) || document.hidden) key=null;
    if (key!=='raid') setLair(null);
    if (!key||key==='raid') {
      scene=key;cancel();
      if (document.hidden) {
        dispose(current);for(const d of retired) dispose(d);
      } else {
        fade(current,.12);
        for(const d of retired) if((!key||!d.lair)&&d.until>ac.currentTime+.13) {
          ramp(d.gain,0,.12); d.until=ac.currentTime+.12;
        }
      }
      current=null;return;
    }
    if (scene===key && (current?.key===key || pending?.key===key)) return;
    cancel();
    scene=key;
    levelsChanged();
    if (current?.key!==key) song(key);
  }
  music.gain.value=gainFor('lobby',levels);
  lairBus.gain.value=gainFor('boss',levels);
  setInterval(tick,125);
  return {select,levelsChanged,lair:setLair};
}
