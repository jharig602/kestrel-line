import { longRaids, regions } from '../../shared/world/maps/longRaids.js';
import { minuteAt, timeText, phase, terrain } from '../../shared/world/day.js';
import { h } from './dom.js';
import { tourDays, threatText } from '../../shared/data/threat.js';

export function briefing(def, number,open,access) {
  const light = h('time.field-time', { title:'Local time · 8× speed' });
  light.tick = () => {
    const m = minuteAt(), label = timeText(m) + '  ' + (def.light === 'dark' ? 'Underground' : phase(m)+' · '+terrain(def.id));
    if (light.textContent !== label) light.textContent = label;
  };
  light.tick();
  const heading = h('h1', {}, def.name);
  const details = h('div.brief-meta', {}, light, h('i'), def.minutes + ' min', h('i'),
    h('span', {title:'Danger ' + def.danger + ' of 3'}, '◆'.repeat(def.danger) + '◇'.repeat(3 - def.danger)));
  return h('section.briefing.' + def.id, {}, h('div.route-art'), h('div.brief-copy', {},
    h('div.route-kicker', {}, h('strong',{},(longRaids?'Long raid ':'Route ')+String(number).padStart(2,'0')), h('b',{},access?.contractor.open?'Open for deployment':access?.scav.open?'Scavenger access':'Route locked')),
    heading, details, h('p.brief-who', {}, threatText(def).map((t, i) => h(i ? 'span' : 'b', {}, t))), h('p', {}, longRaids ? regions[def.id].slice(0,2).join(' × ')+' m · '+regions[def.id][3]+' contractor exits · Two free routes' : def.blurb),
    ['mill','blackpine','freight','relay','quarry'].includes(def.id) &&
      h('small.tour-time',{},'Patrol changes in '+Math.ceil((tourDays-Date.now()%tourDays)/3600000)+' h')),survey(def,open));
}

// Draw the actual site boundary, including the spaces between routes.
// Cache the small chart so a squad status change costs just one blit.
const charts = new Map();
function survey(def,open) {
  if (longRaids || !def.contour) return h('button.survey-chart',{onclick:open},h('span',{},'View map'));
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
