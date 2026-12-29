// Rendered overlaps end inside two identical passages, clear of MP3 padding.
// One short buffer at a time (two during a switch). Long location recordings
// stream instead, so an eight-minute map never has to fit in decoded memory.
export const loops = {
  lobby:[12.72,53.136961], shelter:[5.2,114.076349], deploy:[6.61,78.766848],
  extracted:[14.86,83.531202], killed:[10.9,77.103651], missing:[13.53,78.984354],
};
export const maps=['checkpoint','freight','mill','blackpine','resort','relay','tunnels'];
const file = id => new URL('./score/'+id+'.mp3',import.meta.url).href;
const overlap=8;

export function gainFor(key,levels) {
  const bus=maps.includes(key)?'landscape':key==='lobby'?'music':
    key==='shelter'||key==='deploy'?key:'results';
  return (levels.soundtrack??1)*(levels[bus]??levels.music);
}
export function soundtrack(ac,out,levels) {
  const bus=()=>{const b=ac.createGain();b.connect(out);return b;};
  const music=bus(),field=bus(),shade=ac.createGain();
  shade.connect(field);
  let current=null,pending=null,scene=null,inside=false,nextQuiet=0;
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
    nextQuiet=ac.currentTime+38+Math.random()*65;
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
  function stream(key,variant,first) {
    const d=deck(key,shade), el=d.el=new Audio();
    d.variant=variant;
    d.source=ac.createMediaElementSource(el);
    d.source.connect(d.gain);
    el.preload='auto';
    el.onerror=()=>failed(d);
    el.onended=()=>{if (d===current) tick();};
    el.onloadedmetadata=()=>{
      if (pending!==d || !Number.isFinite(el.duration)) return;
      el.currentTime=first ? .3+Math.random()*Math.max(0,el.duration-56) : .12;
      d.ready=true;
      tick();
    };
    el.src=file(key+'-'+variant);
    el.load();
  }
  function play(d) {
    if (d.playing) return;
    d.playing=true;
    d.el.play().then(()=>{
      if (pending!==d) return;
      const left=current?.el ? current.el.duration-current.el.currentTime : 0;
      switchTo(d,left>0 ? Math.min(overlap,Math.max(.2,left-.15)) : 1.6);
    }).catch(()=>failed(d));
  }
  function tick() {
    for(const d of retired) if (ac.currentTime>=d.until) dispose(d);
    if (!scene || !maps.includes(scene)) return;
    const d=current;
    const left=d?.el ? d.el.duration-d.el.currentTime : 0;
    if (pending?.ready && left<=overlap+.2) play(pending);
    if (!d?.el || d.key!==scene) return;
    if (left<19 && !pending && ac.currentTime>=(d.retry||0)) {
      d.retry=ac.currentTime+4;
      stream(scene,d.variant==='a'?'b':'a',false);
    }
    // Vary the bed under the permanent local wind and room sounds.
    if (left>25 && ac.currentTime>nextQuiet) {
      const now=ac.currentTime;
      ramp(shade,.16,3);
      shade.gain.linearRampToValueAtTime(1,now+9+Math.random()*7);
      nextQuiet=now+53+Math.random()*72;
    }
  }
  function levelsChanged() {
    if (!maps.includes(scene)) ramp(music,gainFor(scene,levels),.08);
    ramp(field,gainFor(maps[0],levels)*(inside ? .35 : 1),.35);
  }
  function select(key) {
    if(key==='quarry') key='freight';
    const place=maps.includes(key);
    if (!levels.volume || !gainFor(key,levels) || document.hidden) key=null;
    if (!key) {
      scene=null;cancel();
      if (document.hidden) {
        dispose(current);for(const d of retired) dispose(d);
      } else {
        fade(current,.12);
        for(const d of retired) if(d.until>ac.currentTime+.13) {
          ramp(d.gain,0,.12); d.until=ac.currentTime+.12;
        }
      }
      current=null;return;
    }
    if (scene===key && (current?.key===key || pending?.key===key)) return;
    cancel();
    scene=key;
    inside=false;levelsChanged();ramp(shade,1,.25);
    if (current?.key===key) return;
    // Never let a slow network keep the deployment score over live footsteps.
    if (current && (place || current.el)) { fade(current,.86);current=null; }
    if(place) stream(key,Math.random()<.5?'a':'b',true);
    else if(Object.hasOwn(loops,key)) song(key);
  }
  music.gain.value=gainFor('lobby',levels);
  field.gain.value=gainFor(maps[0],levels);
  setInterval(tick,125);
  return {select,levelsChanged,indoor(on) {
    if (on!==inside) { inside=on;levelsChanged(); }
  }};
}
