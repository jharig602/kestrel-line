// Original gear, canteen and snow effects, mono 24 kHz, sixteen 700 ms
// slots with padded edges. No per-action fetches or decoding on the hot path.
const clips = {
  packet:[0,1.12], take:[1,1.3], cap:[2,1.36], wrap:[3,.96],
  open:[4,.62], close:[4,1.08], tear:[4,.88], pull:[5,1.15],
  gear:[6,.92], shuffle:[7,1.14], latch:[8,1.15], rummage:[9,1],
  sling:[10,.94], sip:[11,1], bite:[0,1.55]
};
export function createFoley(ac,soft,place,hiss,tone,play,volume) {
  let bank, lastSnow=0, lastImpact=-1, lastHand=-1, lastBurn=-1;
  const hands=ac.createGain();
  hands.gain.value=volume;
  hands.connect(soft);
  fetch(new URL('./foley.mp3',import.meta.url)).then(r=>r.arrayBuffer())
    .then(data=>ac.decodeAudioData(data)).then(b=>{if(b.duration>=11.18)bank=b;})
    .catch(()=>{}); // use synthesised contacts offline
  function sample(slot,rate,gain,to) {
    if (!bank) return false;
    const s=ac.createBufferSource(), g=ac.createGain();
    s.buffer=bank;
    s.playbackRate.value=rate*(.95+.1*Math.random());
    g.gain.value=gain;
    s.connect(g);g.connect(to);
    s.start(ac.currentTime,.7*slot,.68);
    return true;
  }
  function snow(k,to) {
    lastSnow=(lastSnow+1+Math.floor(Math.random()*3))%4;
    return sample(12+lastSnow,1.2,.53*k,to);
  }
  function burn(pan,k) {
    const t=ac.currentTime;
    if(t-lastBurn<.19)return;
    lastBurn=t;
    const p=place(pan,.28*k,6100,.03,soft);
    hiss(t,.48,{f:770,f2:380,g:.48,a:.035},p);
    for(let i=0;i<3;i++)hiss(t+.13*i+Math.random()*.06,.05,
      {type:'bandpass',f:1400+Math.random()*2500,g:.19},p);
  }
  function handling(kind,part) {
    const t=ac.currentTime;
    if(!part?.spatial && t-lastHand<.045 && !['fall','jam','beep','radio'].includes(kind))return;
    if(!part?.spatial)lastHand=t;
    const p=place(part?.pan??0,.36*(part?.level??1),kind==='bite'?2050:8600,0,hands);
    const tap=(key,g,rate=1,at=0)=>play(key,p,{g,rate,at});
    const rub=(f,f2,d=.21,g=.28)=>hiss(t,d,{type:'bandpass',f,f2,g,a:.02},p);
    if(Object.hasOwn(clips,kind)){
      const [slot,rate]=clips[kind];
      if(!sample(slot,rate,.61,p)){
        if(kind==='sip'){
          tone(t,.11,390,210,.14,p);tone(t+.11,.12,290,480,.1,p);
        }else rub(2400,920);
      }
    }
    switch(kind){
      case 'open': case 'close': rub(kind==='open'?940:2630,kind==='open'?2400:890,.22,.2);break;
      case 'fit': case 'strip': {
        const rate=(kind==='fit'?1:.81)/(1+.44*part.kg);
        if(part.slot==='muzzle')rub(2800,870,.28,.25);
        if(part.slot==='grip'||part.slot==='stock')tap('thud',.29,rate);
        tap(part.slot==='optic'?'tick':'mag',.48,rate,.034);
        tap('tick',.37,1.18*rate,part.slot==='muzzle'?.183:.086);
        if(/fold|adjustable/.test(part.id))tap('bolt',.4,.88,.144);
        break;
      }
      case 'switchBeam':
        if(part.light)tap('tick',.48,.82);
        if(part.laser)tap('tick',.36,1.39,part.light?.027:0);
        break;
      case 'shoulder': case 'lower': {
        const up=kind==='shoulder';
        if(part.grip)rub(up?760:1330,up?1580:630,.124,.12+.15*part.grip.kg);
        if(part.stock){
          tap('thud',.13+.21*part.stock.kg,.93,.025);
          if(/wire|fold|adjustable/.test(part.stock.id))tap('tick',.11,.78,.052);
        }
        if(part.optic) {
          rub(810,570,.093,.103);
          if(up && part.optic.variable)tap('tick',.16,1.21,.06);
        }
        break;
      }
      case 'drop': tap('thud',.58,.88);tap('soft',.23,1.17,.05);break;
      case 'cloth': rub(780,1550,.24,.17);break;
      case 'crawl': rub(890,430,.33,.18);tap('soft',.09,.78);break;
      case 'prone': case 'fall': tap('deep',kind==='fall'?1.15:.55);rub(1280,390,.36);tap('mag',.17,.8,.09);break;
      case 'mag': case 'draw': tap('mag',.51,.88);rub(720,1800);break;
      case 'seat': tap('mag',.67);tap('thud',.43,1.2,.025);break;
      case 'bolt': tap('bolt',.57);break;
      case 'tool': tap('hard',.22,1.36);tap('bolt',.26,1.17,.092);break;
      case 'brush': rub(3200,1240,.29);break;
      case 'pills': for(let i=0;i<4;i++)tap('tick',.25,1.54+.22*Math.random(),i*.039);break;
      case 'plunger': tap('tick',.38);rub(3300,1820,.19,.16);break;
      case 'round': tap('tick',.39,1.14);tap('mag',.27,1.21,.038);rub(2200,1300,.092,.21);break;
      case 'eject': tap('tick',.43,.9);tap('case steel',.28,1.14,.064);break;
      case 'jam': tap('mag',.46,.68);tap('tick',.37,.7,.028);break;
      case 'lever': case 'throw': tap('tick',.56);tap('bolt',.32,1.13,.07);if(kind==='throw')rub(1630,570);break;
      case 'plates': case 'floorWeight':
        if(kind==='floorWeight'){tap('thud',.61,.72);tone(t,.17,112,52,.25,p);}
        for(const [delay,f] of [[0,657],[.034,992],[.071,1503]]){
          tone(t+delay,.12,f,f*.99,.073,p);
          hiss(t+delay,.048,{type:'bandpass',f:3650,f2:1800,g:.19},p);
        }
        break;
      case 'slide': rub(570,1880,.55,.34);tone(t,.42,118,252,.036,p,'triangle');break;
      case 'catch': tap('tick',.37,.68);rub(1380,380,.5,.29);break;
      case 'stride': case 'pivot':
        tap('thud',.4,.9+Math.random()*.28);rub(1150,511,.12,.31);
        if(kind==='pivot')tone(t+.01,.116,1170,690,.048,p);
        break;
      case 'immerse': case 'emerge': {
        const into=kind==='immerse';
        rub(into?660:1800,into?2400:700,.63,.49);
        hiss(t,.7,{f:1100,f2:280,g:into?.75:.36,a:.09},p);
        for(let j=0;j<7;j++){
          const f=410+Math.random()*1100,at=t+.07*j;
          tone(at,.08,f,f*1.66,.05,p);
          hiss(at,.11,{type:'bandpass',f:f*4,f2:f,g:.16},p);
        }
        break;
      }
      case 'tick': tap('tick',.54);break;
      case 'shutdown': tap('tick',.29,.77);tone(t+.02,.14,920,390,.053,p);break;
      case 'device': tap('tick',.35);tone(t+.05,.12,930,935,.082,p);break;
      case 'loss': rub(3600,740,.28,.19);tap('radio',.23,1.13,.04);break;
      case 'radio': tap('tick',.38);tap('radio',.41,1,.036);break;
      case 'charge': tone(t,.26,510,1290,.062,p);break;
      case 'beep': tone(t,.13,1390,1380,.13,p);break;
    }
  }
  // The projectile already travelled to the plate. Only the sound travels
  // back. Remote squad reports contain no material, so use a neutral thud.
  function target(distance,pan,steel,level=1){
    const t=ac.currentTime;
    if(t-lastImpact<.035)return;
    lastImpact=t;
    const d=Math.max(1,Math.min(100,distance)),at=d/343;
    const p=place(pan,.78*level/(1+d*.024),12200/(1+d*.016),.065);
    if(steel){
      const pitch=.96+.08*Math.random();
      play('hit steel',p,{g:.68,at});
      play('hard',p,{g:.33,rate:.81,at:at+.006});
      hiss(t+at,.16,{type:'bandpass',f:2630,f2:890,g:.36},p);
      for(const [hz,decay,g] of [[526,.32,.13],[887,.46,.091],[1683,.27,.083],[2810,.17,.048]])
        tone(t+at,decay,hz*pitch,hz*pitch*.997,g,p);
    }else {
      play('thud',p,{g:.77,rate:1.31,at});
      if(steel===false)play('hit wood',p,{g:.64,at});
    }
  }
  return {snow,handling,target,burn,reset(){lastImpact=lastHand=lastBurn=-1;},
    level(v){hands.gain.setTargetAtTime(v,ac.currentTime,.025);}};
}
