// Local acoustic landmarks. Nothing here queries actors, loot or mission state.
import {makeRng} from '../shared/core/rng.js';
import {unpowered} from '../shared/world/controls.js';
import {tension} from '../shared/sim/strain.js';

const districts={
  checkpoint:{booths:'radio',customs:'radio',dogrun:'dog',watch:'flag'},
  freight:{dock:'hull',quay:'crane',boatyard:'crane',hold:'hull',bridge:'hull'},
  mill:{mill:'belt',boiler:'steam',weir:'rush',pulper:'belt',lock:'rush'},
  blackpine:{burn:'branch',meadow:'crow',orchard:'pecker',landing:'pecker',ranger:'dog',hides:'branch'},
  resort:{ice:'ice',hotel:'pane',suite:'pane',lobby:'pane','outer-lake-club':'gull',lift:'wire'},
  quarry:{rim:'talus',west:'talus',east:'talus',screen:'belt',winch:'crane'},
  relay:{aerial:'wire',array:'wire',summit:'wire',rectifier:'hum',broadcast:'hum',batteries:'hum'},
  garrison:{comms:'radio',garage:'engine',pumps:'engine',square:'flag',northpost:'radio'},
  tunnels:{spine:'hull',blast:'hull',sump:'drip',generators:'engine',compressor:'steam',gallery:'drip',reserves:'drip'},
  tram:{power:'arc',platform:'squeal',hall:'hull',dispatch:'radio',workshop:'arc','tram-9':'squeal'},
  mall:{garden:'ice',gallery:'ice',foyer:'pa',north:'pa',south:'pa',security:'radio',east:'arc',west:'arc',iceplant:'steam'}
};
const electric=new Set(['radio','belt','arc','hum','pa','steam']);
const birds=new Set(['gull','crow','dog','pecker']);
const exposed=new Set(['flag','door','wire','sign','pane','branch']);
const unit=v=>Math.max(0,Math.min(1,v));

export function landmarks(map,props=[]){
  const result=props.slice(),profile=districts[map.id];
  for(const zone of map.zones||[]){
    const kind=profile?.[zone.id];
    if(kind)result.push({kind,x:(zone.x0+zone.x1+1)/2,y:(zone.y0+zone.y1+1)/2,z:zone.z||0});
  }
  return result;
}

export function siteLevel(map,site,me,sky,inside,below,quiet){
  const {kind,x,y,z=0}=site;
  if(z!==(me.z||0))return 0;
  const d=Math.hypot(x-me.x,y-me.y);
  const radius=birds.has(kind)?72:kind==='cart'?12:kind==='ember'?6:kind==='engine'?22:39;
  if(d>=radius)return 0;
  if(electric.has(kind)&&(map.outage||unpowered(map,site)))return 0;
  let gain=1-d/radius;
  const wind=sky.wind||0;
  if(exposed.has(kind)){
    if(below)return 0;
    gain*=unit((wind-1)/7)*(inside&&kind!=='pane'?.24:1);
  }
  if(birds.has(kind)){
    if(quiet||below||kind!=='dog'&&(sky.climate?.sun?.daylight??1)<.19)return 0;
    gain*=unit(1-(sky.rain||0)-(sky.snow||0)-wind/20)*(inside?.2:1);
  }
  if(kind==='gutter')gain*=unit((sky.rain||0)*1.7);
  if(kind==='ember')gain*=1-unit(sky.rain||0);
  return gain;
}

// The duration, centre frequencies and attack of each contact describe the
// object. No voice recordings, dialogue, invented footsteps or phantom shots.
export function soundObject(kind,t,to,rng,hiss,tone,mobile){
  const pitch=rng.range(.91,1.08);
  const air=(at,d,f,f2,g,q=1,a=.006)=>hiss(t+at,d,{type:'bandpass',f:f*pitch,f2:f2*pitch,q,g,a},to);
  const ring=(at,d,f,f2,g)=>tone(t+at,d,f*pitch,f2*pitch,g,to);
  const knocks=(n,delay,f,g)=>{for(let i=0;i<n;i++)air(i*delay*rng.range(.94,1.06),.082,f*rng.range(.9,1.2),f*.4,g*(1-.7*i/n),1.45);};
  switch(kind){
    case 'ice':air(0,1.2,390,145,.52,12,.13);air(.32,.38,2230,540,.17,22,.018);break;
    case 'wire': air(0,1.8,710,1060,.26,26,.36);air(.38,1.2,460,310,.24,18,.24);break;
    case 'radio':case 'pa':{
      // Failing speaker cone with a squelch gate, no intelligible callouts.
      air(0,.14,2950,1720,.17);air(.07,.83,1100,730,.13,2,.12);
      air(.22,.32,430,640,.23,6,.08);air(.59,.17,1550,870,.16,4);
      if(kind==='pa')air(.68,1.1,2360,2190,.17,44,.16);
      break;
    }
    case 'pane':case 'sign':case 'door':
      air(0,.8,kind==='door'?380:915,kind==='door'?170:650,.23,17,.12);
      knocks(3,.093,kind==='pane'?3550:1310,.125);break;
    case 'flag':air(0,.52,890,1930,.25,.75,.12);air(.21,.21,1340,620,.3);ring(.27,.18,1320,1275,.025);break;
    case 'gutter':case 'drip':{
      if(kind==='gutter')air(0,1.43,2100,1150,.18,.86,.23);
      for(let i=0;i<(mobile?2:4);i++){
        const f=rng.range(570,1320);ring(i*.24+rng.next()*.16,.104,f,f*1.42,.05);
      }
      break;
    }
    case 'hull':case 'crane':case 'squeal':{
      const f=kind==='hull'?108:kind==='crane'?317:1120;
      air(0,1.8,f,f*.73,.83,13,.29);air(.16,1.31,f*2.01,f*1.72,.39,22,.21);
      air(.79,.22,900,245,.19);break;
    }
    case 'talus':case 'cart':
      air(0,1.2,430,120,.43,1,.19);
      knocks(mobile?4:7,kind==='cart'?.124:.087,kind==='cart'?2250:1370,.21);break;
    case 'steam':case 'rush':air(0,1.91,kind==='steam'?3900:960,610,.29,.73,.31);break;
    case 'arc':case 'ember':knocks(3,.053,kind==='arc'?4820:2140,.2);air(.07,.36,425,237,.14);break;
    case 'belt':case 'engine':case 'hum':
      air(0,1.72,kind==='hum'?120:92,kind==='hum'?122:108,.59,4,.3);
      air(.12,1.39,kind==='hum'?360:252,kind==='hum'?360:260,.37,10,.18);
      if(kind==='belt')knocks(3,.27,510,.16);break;
    case 'branch':air(0,.64,430,220,.33,3,.13);knocks(3,.06,1820,.14);break;
    case 'pecker':knocks(mobile?5:8,.055,1280,.26);break;
    case 'wings':for(let i=0;i<(mobile?4:7);i++)air(i*.106,.18,1210,420,.34-i*.035,1,.034);break;
    case 'crow':case 'gull':case 'dog':{
      const f=kind==='gull'?1290:kind==='dog'?318:590;
      const d=kind==='dog'?.26:.53;
      for(const at of [0,.53+rng.next()*.23]){
        air(at,d,f*1.23,f*.74,.44,10,d*.21);
        air(at,d*.91,f*2.1,f*1.68,.29,7,d*.18);
      }
      break;
    }
  }
}

// Keep one transient landmark at a time and a separate, self-only breath.
// Reset disconnects all scheduled tails before the next district starts.
export function districtAudio(ac,bed,soft,mobile,sites,hiss,tone){
  const rng=makeRng(0x7183);
  const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  let current,points,bus,body,check,due,breathe,hurt,quiet,flock,previous,passed;
  function reset(){
    bus?.disconnect();body?.disconnect();
    bus=ac.createGain();body=ac.createGain();bus.connect(bed);body.connect(soft);
    current=null;previous=null;passed=new Set();
    check=quiet=hurt=flock=0;due=ac.currentTime+3;breathe=ac.currentTime+.65;
  }
  reset();
  function emit(q,me,t,level){
    const p=ac.createGain();p.gain.value=level*(mobile?.128:.17);
    if(mobile)p.connect(bus);
    else{
      const side=ac.createStereoPanner();
      side.pan.value=.78*Math.tanh((q.x-me.x)/9);p.connect(side);side.connect(bus);
    }
    soundObject(q.kind,t,p,rng,hiss,tone,mobile);
  }
  function update(map,me,sky,inside,below,handling){
    const t=ac.currentTime;
    if(t<check||ac.state!=='running')return;
    check=t+(mobile?.24:.14);
    if(current!==map){current=map;points=landmarks(map,sites(map));}
    const strain=Math.max(tension(me)||0,me.winded?1:me.sprinting?.56:0,t<hurt?.76:0);
    if(t>=breathe&&strain>.18&&handling>0&&!me.dead&&!me.gone&&me.alive!==false){
      const effort=.025+.059*strain;
      body.gain.value=handling;
      hiss(t,.5,{type:'bandpass',f:975,f2:430,q:.88,g:effort,a:.095},body);
      hiss(t+.52,.37,{type:'bandpass',f:840,f2:1360,q:1.23,g:effort*.57,a:.105},body);
      breathe=t+2.35-1.24*strain+rng.range(-.08,.08);
    }
    let chosen=null,weight=0;
    for(const q of points){
      if(q.kind==='cart'){
        if(!reduced&&(q.drop>=.03||sky.wind>2.5)&&!passed.has(q)&&(q.z||0)===(me.z||0)&&Math.hypot(q.x-me.x,q.y-me.y)<12){
          passed.add(q);emit(q,me,t,.78);due=t+3;
        }
        continue;
      }
      if(t<due)continue;
      const level=siteLevel(map,q,me,sky,inside,below,t<quiet);
      const score=level*rng.range(.6,1.3)*(previous===q?.3:1);
      if(level>.045&&score>weight){chosen={q,level};weight=score;}
    }
    if(t<due)return;
    if(!below&&inside&&sky.rain>.2&&(!chosen||rng.chance(.43))){
      chosen={q:{kind:'gutter',x:me.x+rng.range(-6,6)},level:sky.rain};
    }
    if(chosen){
      emit(chosen.q,me,t,chosen.level);previous=chosen.q;
      due=t+rng.range(mobile?8:5,14);
    }else due=t+1.6;
  }
  return {reset,update,
    wound(){hurt=ac.currentTime+4;breathe=ac.currentTime+.89;},
    heard(t){quiet=Math.max(quiet,t+16);due=Math.max(due,t+2.3);},
    scatter(q,me){
      const t=ac.currentTime;
      if(t<flock||!q||!me||ac.state!=='running'||(q.z||0)!==(me.z||0))return;
      const gain=unit(1-Math.hypot(q.x-me.x,q.y-me.y)/37);
      if(!gain)return;
      emit({kind:'wings',x:q.x},me,t,gain);flock=t+12;
    }
  };
}
