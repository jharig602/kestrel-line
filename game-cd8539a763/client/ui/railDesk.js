import {railEar} from '../railMotion.js';
import { railway, casesAt, setTrainCover } from '../../shared/world/rail.js';
import { mapDef } from '../../shared/world/maps/index.js';

export function railDesk(ui,game,send,cue,say){
  const desk=document.createElement('div'),title=document.createElement('strong');
  const home=document.createElement('button'),ride=document.createElement('button');
  desk.className='rail-desk';
  desk.hidden=true;
  home.textContent='Go home';
  desk.append(title,home,ride);
  ui.append(desk);
  desk.addEventListener('pointerdown',e=>e.stopPropagation());
  const choose=to=>{
    if(!passenger||desk.hidden)return;
    send({kind:passenger.kind,to}).then(r=>{if(r?.err)say(r.err);});
  };
  home.onclick=()=>choose(null);
  ride.onclick=()=>choose(passenger?.to);
  let passenger=null;
  function reset(){
    game.services={};
    game.coachCases=[];
    passenger=null;
    desk.hidden=true;
  }
  function note(s,me){
    if(game.mode!=='raid'||game.result)return;
    const q=railway(game.map.id,s.kind);
    if(!q)return;
    const old=game.services[s.kind],changed=s.phase!==old?.phase;
    const name=s.kind==='train'?'Train 217':'Tram 17',on=s.phase==='standing';
    const {dist,pan,speed}=railEar(q,s,me);
    if(changed||s.phase==='approach'||s.phase==='leaving')
      cue(s.kind,changed?s.phase:'moving',dist,pan,speed);
    if(changed){
      if(s.phase==='approach')say(name+' · '+q.name+' · Due in '+Math.ceil(s.at-s.now)+'s');
      if(on)say(name+' · '+q.name+' · Stand in the open coach for a free trip home');
      if(s.kind==='train'){
        game.coachCases=on?casesAt(game.map.id):[];
        setTrainCover(game.map,on?s.cover:null);
      }
    }
    if(s.phase==='gone')delete game.services[s.kind];
    else game.services[s.kind]=s;
    passenger=Object.values(game.services).find(q=>q.inCar);
    if(!passenger){desk.hidden=true;return;}
    if(passenger!==s)return;
    title.textContent=name+' · '+Math.max(0,Math.ceil(s.until-s.now))+'s to departure'+
      (s.to?(document.documentElement.classList.contains('padded')?' · Map to switch':' · O to switch'):' · Home only');
    ride.hidden=!s.to;
    ride.textContent=s.to?'Ride on to '+mapDef(s.to).name:'';
    home.setAttribute('aria-pressed',String(!s.chosen));
    ride.setAttribute('aria-pressed',String(s.chosen));
  }
  return {reset,note,
    switchTrip(){
      if(desk.hidden||!passenger?.to)return false;
      choose(passenger.chosen?null:passenger.to);
      return true;
    },
    draw(view,elapsed,blocked){
      desk.hidden=!passenger||blocked;
      view.level?.rail?.(game.services,elapsed,view.weather,view.climate);
    }};
}
