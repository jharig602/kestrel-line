import { DRAWS } from '../../shared/world/draws.js';
import {calendarAt,climate} from '../../shared/world/year.js';
import { DAY_RATE, timeText } from '../../shared/world/day.js';
import { forecast } from '../weather.js';
import { h } from './dom.js';
import { tourDays, threatText } from '../../shared/data/threat.js';

// Use the same seasonal clock as the first frame of a new raid. A squall
// triggered by an incident later in a raid isn't known on the Deploy screen.
export function fieldReport(def,now=Date.now()) {
  const {day,minute}=calendarAt(now);
  const below=def.light==='dark'||def.id==='tunnels';
  const weather=below?null:forecast(def,0,minute,day)(0);
  const c=weather?.climate??climate(def.id,day,minute);
  const {sunrise,sunset,phase}=c.sun;
  return {
    day,time:timeText(minute),date:c.label,season:c.season,temperature:c.temperature,
    condition:below?(def.id==='tram'?'Indoors':'Underground'):weather.name,phase:below?null:phase,
    sunrise:below?null:timeText(Math.round(sunrise)),
    sunset:below?null:timeText(Math.round(sunset))
  };
}

const cloud='M6 14a4 4 0 1 1 .5-8A6 6 0 0 1 18 8a3 3 0 1 1 0 6H6';
const signs={
  Clear:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
  Moon:'M20 15A9 9 0 0 1 9 4a9.3 9.3 0 1 0 11 11Z',
  Cloudy:'M6 18a4 4 0 1 1 .5-8A6 6 0 0 1 18 12a3 3 0 1 1 0 6H6Z',
  Fog:cloud+'M3 18h13m-8 4h13',
  Rain:cloud+'M7 17l-2 4m8-4-2 4m8-4-2 4',
  'Rain and snow':cloud+'M6 17l-2 4m8-5v6m-3-3h6m-5-2 4 4m0-4-4 4M20 17l-2 4',
  'Freezing rain':cloud+'M7 16l-2 3m8-3-2 3m8-3-2 3M4 22h16',
  Thunderstorm:cloud+'M13 11l-4 6h6l-4 5',
  Snow:'M12 2v20M3.34 7l17.32 10M3.34 17 20.66 7M9 4l3 3 3-3M9 20l3-3 3 3M4 10l4-.5L7 5m10 14-1-4.5 4-.5M4 14l4 .5L7 19M17 5l-1 4.5 4 .5',
  Blizzard:cloud+'M3 18h14a1.6 1.6 0 1 0-1.5-2M7 22h13',
  Squall:cloud+'M3 18h11m-6 4h9m2-5-2 4',
  Indoors:'M3 21V9l9-6 9 6v12M3 21h18M8 21v-7h8v7',
  Underground:'M2 20V12a10 10 0 0 1 20 0v8M6 20v-8a6 6 0 0 1 12 0v8M2 20h20'
};
function skySymbol(name){
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
  svg.setAttribute('viewBox','0 0 24 24');
  svg.setAttribute('aria-hidden','true');
  path.setAttribute('d',signs[name]);
  svg.append(path);
  return svg;
}

export function briefing(def, number,open,access) {
  const light = h('time.field-time');
  const weather = h('div.weather-row');
  const local = h('div.brief-meta', {}, light, h('i'), def.minutes + ' min', h('i'),
    h('span', {title:'Danger ' + def.danger + ' of 3'}, '◆'.repeat(def.danger) + '◇'.repeat(3 - def.danger)));
  const details = h('div.field-report',{},local,weather);
  let prior;
  light.tick = () => {
    const r=fieldReport(def);
    const label=r.time+' · '+r.date+(r.phase?' · '+r.season+' · '+r.temperature:'');
    if(light.textContent!==label)light.textContent=label;
    const key=[r.day,r.condition,r.phase,r.sunrise,r.sunset].join('/');
    if(key===prior)return;
    prior=key;
    light.title='Day '+(r.day+1)+' of 365 · Local time at '+DAY_RATE+'× speed';
    const icon=r.condition==='Clear'&&r.phase==='Night'?'Moon':r.condition;
    const current=h('strong',{},skySymbol(icon),r.condition);
    weather.dataset.sky=icon;
    if(!r.phase){
      weather.replaceChildren(current,h('span',{},'Bring a light'));
      return;
    }
    const event=(name,at,arrow)=>h('span',{},h('b',{'aria-hidden':'true'},arrow),name+' ',h('time',{},at));
    weather.replaceChildren(current,h('em',{},r.phase),
      h('div.daylight-hours',{},event('Sunrise',r.sunrise,'↑'),event('Sunset',r.sunset,'↓')));
  };
  light.tick();
  const heading = h('h1', {}, def.name);
  return h('section.briefing.' + def.id, {}, h('div.route-art'), h('div.brief-copy', {},
    h('div.route-kicker', {}, h('strong',{},'Route '+String(number).padStart(2,'0')), h('b',{},access?.contractor.open?'Open for deployment':access?.scav.open?'Weasel access':'Route locked')),
    heading, details, h('p.brief-who', {}, threatText(def).map((t, i) => h(i ? 'span' : 'b', {}, t))), h('p', {}, def.blurb), DRAWS[def.id] && h('p.brief-known', {}, h('b', {}, 'Known for '), DRAWS[def.id].known),
    ['mill','blackpine','freight','relay','quarry'].includes(def.id) &&
      h('small.tour-time',{},'Patrol changes in '+Math.ceil((tourDays-Date.now()%tourDays)/3600000)+' h')),survey(def,open));
}

// Draw the actual site boundary, including the spaces between routes.
// Cache the small chart so a squad status change costs just one blit.
const charts = new Map();
function survey(def,open) {
  if (def.land || !def.contour) return h('button.survey-chart',{onclick:open,title:'View the map, objectives and building levels'},h('span',{},def.id==='tunnels'?'Tunnel map':'Satellite map'));
  const rows=def.floors[0], hgt=rows.length, w=rows[0].length;
  if(!charts.has(def.id)){
    const tile=h('canvas',{width:w*2,height:hgt*2});
    const g=tile.getContext('2d');
    for(let y=0;y<hgt;y++)for(let x=0;x<w;x++){
      const ch=rows[y][x]; if(ch==='!')continue;
      const rim=!x||!y||x===w-1||y===hgt-1||rows[y-1][x]==='!'||rows[y+1][x]==='!'||rows[y][x-1]==='!'||rows[y][x+1]==='!';
      g.fillStyle=rim?'#bde8db':ch==='.'?'#305768':ch==='R'?'#19323d':'#86a9b3';
      g.fillRect(x*2,y*2,2,2);
    }
    g.strokeStyle='#ffbd61';g.lineWidth=3;g.lineJoin='round';
    for(const [, ...path] of def.contour.runs){
      g.beginPath();for(const [x,y] of path)g.lineTo(x*2+1,y*2+1);g.stroke();
    }
    charts.set(def.id,tile);
  }
  const c=h('canvas',{width:2*w,height:2*hgt,'aria-hidden':'true'});
  c.getContext('2d').drawImage(charts.get(def.id),0,0);
  return h('button.survey-chart',{onclick:open,title:'Open map and objectives'},c,h('span',{},'Plan route'));
}
