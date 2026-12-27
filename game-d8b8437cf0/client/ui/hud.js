import { exitDistance, guide, drawWalk, drawExit, routeCard, exitRow, status, tint } from './exfil.js';
import { timeText, phase } from '../../shared/world/day.js';
/**
 * What you see over the world while you are in it.
 *
 * Two layers. A canvas for anything that belongs to a PLACE - sounds, the crosshair, a
 * marker on a crate - and DOM for anything that belongs to YOU.
 */

import { reloadFactor } from '../../shared/sim/weapon.js';
import { obscured } from '../../shared/sim/throws.js';
import { drawDevices } from './drones.js';
import { drawThrows } from './grenades.js';
import { touchLayout } from '../touch.js';
import { h, clock, mk } from './dom.js';
import { squadList, squadRings, colourOf } from './squad.js';
import { threatText } from '../../shared/data/threat.js';
import { modelKey } from './armory.js';
import { icon } from './icons.js';
import { marks } from './inv.js';
import { SOUND, RAID, SIM, NEEDS, EARS } from '../../shared/tuning.js';
import { PARTS, kindOf, partName } from '../../shared/items/body.js';
import { troubles } from '../../shared/sim/health.js';
import { tension, bpmOf, hungry, thirsty } from '../../shared/sim/strain.js';
import { NOISE } from '../../shared/sim/sound.js';
import { MAT, isSolid } from '../../shared/sim/materials.js';
import { DECK } from '../../shared/sim/deck.js';
import { spreadOf } from '../../shared/sim/weapon.js';
import { weapon } from '../../shared/items/weapons.js';
import { itemDef, capacityOf } from '../../shared/items/registry.js';
import { zoneAt, wallsOf } from '../../shared/world/floors.js';
import { bodyVisible } from '../../shared/sim/vision.js';
import { BTN } from '../../shared/sim/commands.js';

const SVG = 'http://www.w3.org/2000/svg';
/** Drawn for the left; the right is the same shapes seen in a mirror. */
const FIGURE = {
  head: 'M54 3C46 3 43 8 43 14L42 15L43 21L45 22L46 26L51 30H57L62 26L63 22L65 20L66 15L65 14C65 8 62 3 54 3Z',
  neck: 'M47 29L51 32H57L61 29L62 35L69 39L54 43L39 39L46 35Z',
  thorax: 'M37 41L54 45L71 41L75 47L74 57L69 70L54 66L39 70L34 57L33 47Z',
  stomach: 'M39 72L54 68L69 72L68 81L72 92L62 101L58 107H50L46 101L36 92L40 81Z',
  shoulder: 'M35 39C27 39 22 44 21 49L20 57L26 54L32 54L31 47Z',
  upperArm: 'M21 59L26 56H32L31 66L26 80L18 78L19 70Z',
  forearm: 'M17 80L26 82L25 89L17 107L10 105L12 90Z',
  hand: 'M10 107L17 109L20 114L19 119L16 116L15 125L12 126L7 121L7 115Z',
  thigh: 'M35 94L44 102L49 109L53 110L51 125L46 144L34 143L33 133L31 114Z',
  calf: 'M34 145L46 146L45 153C48 163 41 170 40 182L32 182L30 164L31 155Z',
  foot: 'M32 184H40L41 191L39 195L23 195L22 191L29 188Z',
};
// Contour lighting is just decoration. All hit testing stays on the 18 coloured paths.
function contours(svg) {
  const detail = document.createElementNS(SVG,'g');
  detail.setAttribute('class','anatomy');
  detail.setAttribute('pointer-events','none');
  detail.setAttribute('aria-hidden','true');
  for (const mirrored of [false,true]) {
    for (const [fill,d] of [
      ['#041b29','M44 13L46 8L52 6L48 11L46 20L50 26L54 27V30L47 26Z M45 15L53 16L51 19L47 18Z M46 35L53 42L40 39Z M34 47L40 58L52 61L40 61L39 68L34 56Z M53 47L54 48V58L51 58Z M39 73L46 76L48 90L40 87L37 92L40 80Z M40 91L50 96L54 106L49 103Z M21 55L28 47L31 44L30 52Z M20 76L29 62L26 73L25 78Z M12 103L21 87L23 87L16 105Z M35 98L39 108L35 118L39 137L34 135L32 115Z M42 104L51 111L49 123L44 133L46 116Z M34 150L37 154L35 174L31 163Z M43 154L45 161L39 178Z M24 193L39 190L38 194Z'],
      ['#e2fff4','M54 5L49 6L46 10L54 8Z M51 24H54V25H52Z M34 41Q24 41 23 51L28 45Z M38 44L50 47L40 48L36 53Z M42 57L53 57L50 59Z M48 73L53 71L53 75H48Z M49 78H53V81H49Z M49 84H53V87H49Z M22 63L26 59L24 66L21 70Z M16 86L20 83L14 96Z M39 110L43 116L41 134L38 120Z M35 147L44 148L40 152L36 151Z M38 157L40 161L37 177Z M30 190L35 186L39 187Z']
    ]) {
      const path=document.createElementNS(SVG,'path');
      path.setAttribute('d',d);
      path.setAttribute('fill',fill);
      path.setAttribute('opacity',fill==='#041b29'?'.38':'.35');
      if (mirrored) path.setAttribute('transform','translate(108 0) scale(-1 1)');
      detail.append(path);
    }
  }
  svg.append(detail);
}

/** Eighteen parts, each its own colour. Also the drop target for medicine. */
export function figure() {
  const s = document.createElementNS(SVG, 'svg'); s.setAttribute('viewBox', '0 0 108 198'); s.classList.add('figure');
  const parts = {};
  for (const p of PARTS) {
    const e = document.createElementNS(SVG, 'path'); e.setAttribute('d', FIGURE[kindOf(p)]); e.dataset.part = p;
    if (p.startsWith('right')) e.setAttribute('transform', 'translate(108 0) scale(-1 1)');
    const t = document.createElementNS(SVG, 'title'); e.append(t); s.append(e); parts[p] = [e, t];
  }
  contours(s);
  return {
    el: s,
    update(health) {
      if (!health) return;
      for (const p of PARTS) {
        const q = health[p], f = q.hp / q.max, [e, t] = parts[p];
        e.style.fill = q.blacked ? '#211d23' : f >= .95 ? '#75c9ac' : f >= .7 ? '#a9c77b' : f >= .4 ? '#f5b656' : '#ef644a';
        e.setAttribute('class', `${q.bleed === 2 ? 'heavy' : q.bleed === 1 ? 'light' : ''} ${q.fractured ? 'broken' : ''} ${q.blacked ? 'gone' : ''}`);
        t.textContent = `${partName(p)} ${Math.ceil(q.hp)}/${q.max}` +
          (q.blacked ? ' · Lost' : '') + (q.fractured ? ' · Fracture' : '') +
          (q.bleed === 2 ? ' · Heavy bleeding' : q.bleed ? ' · Bleeding' : '');
      }
    },
  };
}

const GLYPH = {
  heart: 'M12 21C5 15.500 2 12 2 8a5 5 0 0 1 10-1.500A5 5 0 0 1 22 8c0 4-3 7.500-10 13z',
  food: 'M5 7a7 2.600 0 0 1 14 0v11a7 2.600 0 0 1-14 0zM5 10.500c3 2 11 2 14 0v1.600c-3 2-11 2-14 0z',
  water: 'M12 2c4 5.500 6.500 9 6.500 12.500a6.500 6.500 0 0 1-13 0C5.500 11 8 7.500 12 2z',
};
/** A small picture and what goes beside it. */
function gauge(kind, title, ...beside) {
  const s = document.createElementNS(SVG, 'svg'), d = document.createElementNS(SVG, 'path'); s.setAttribute('viewBox', '0 0 24 24'); d.setAttribute('d', GLYPH[kind]); d.setAttribute('fill-rule', 'evenodd'); s.append(d);
  return h(`span.${kind}`, { title }, s, ...beside);
}

export function makeHud(root) {
  const canvas = h('canvas.overlay'), g = canvas.getContext('2d');
  const body = figure();
  const el = {
    local: h('time.local-time'), clock: h('b'), zone: h('span'), exits: h('div.exits'), mates: h('div.mates'), fallen: h('div.fallen', {}, h('b'), h('strong'), h('span')), stam: h('u'), status: h('div.status'), gun: h('div.gunname'), gaugeMag: h('div.mag-strip',{'aria-hidden':'true'},h('i')), mag: h('b.mag'), res: h('span.res'), mode: h('span.mode'), pic: h('div.gunpic'),
    prompt: h('div.prompt'), act: h('div.act', {}, h('span'), h('i', {}, h('u'))), out: h('div.extract', {}, h('span'), h('b')), feed: h('div.feed'), net: h('pre.netdbg'), quick: h('div.quick'), kg: h('span'),
  };
  const beat = h('b'), fed = h('b'), wet = h('b');
  const needs = { heart: gauge('heart', 'Heart rate', beat), food: gauge('food', 'Food', fed), water: gauge('water', 'Water', wet) };
  el.needs = h('div.needs', {}, needs.heart, needs.food, needs.water);
  const dom = h('div.hud', {}, canvas,
    h('div.top', {}, el.local, el.clock, el.zone), el.exits, el.mates, el.fallen,
    h('div.bl', {}, body.el, h('div.vitals', {}, el.status, h('div.stam', {}, el.stam), el.needs, h('div.kg', {}, el.kg))),
    h('div.br', {}, el.pic, h('div', {}, el.gun, h('div.rounds', {}, el.mag, el.res), el.gaugeMag, el.mode)),
    el.prompt, el.act, el.out, el.feed, el.quick, el.net);
  root.append(dom);
  let W = 0, H = 0, lastSlow = 0;

  const hud = {
    el: dom, dirty: true,
    show(on) { dom.style.display = on ? '' : 'none'; },
    say(text, cls = '') { const n = h(`div${cls ? `.${cls}` : ''}`, {}, text); el.feed.prepend(n); setTimeout(() => n.classList.add('old'), 3600); setTimeout(() => n.remove(), 4400); while (el.feed.children.length > 6) el.feed.lastChild.remove(); },
    kill(k) { hud.say(`${k.name} · ${partName(k.part || 'thorax').toLowerCase()} · ${k.metres} m  +${k.xp} xp`, 'kill'); },

    /** s: { view, pred, me, map, cursor, now, buttons, near, action, inv, hand, kg, fx, exits, blocked, debug, bagOpen } */
    draw(s) {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      if (W !== s.view.w || H !== s.view.h) { W = s.view.w; H = s.view.h; canvas.width = W * dpr; canvas.height = H * dpr; }
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      if (s.mates.length || s.marks?.length) squadRings(g, s);
      places(g, s); sounds(g, s); damage(g, s, W, H); if (!s.bagOpen && !s.dead && !s.down && !s.watching && !s.throws.active()) crosshair(g, s);
      if (s.devices) drawDevices(g,s.view,s.devices,s.now,s.me.z);
      drawThrows(g,s,s.grenades);
      s.throws.draw(g,s);

      if (s.now - lastSlow < 90) return;
      lastSlow = s.now;
      const { pred, me } = s, w = me.weapon, left = pred.ticksLeft * SIM.DT;
      el.local.hidden = !!s.practice;
      if (!s.practice) {
        const below = s.map.light === 'dark' || me.z === s.map.basement;
        el.local.textContent = timeText(s.view.minute) + ' · ' + (below ? 'Below' : phase(s.view.minute));
      }
      el.clock.textContent = clock(left); el.clock.className = left < 180 ? 'late' : '';
      el.zone.textContent = `${zoneAt(s.map, me.x, me.y, me.z)?.name || s.map.name}${me.z === s.map.basement ? ' · basement' : me.z ? ' · upstairs' : ''}`;
      if(s.practice) {
        const {hits,shots,points,metres,left}=s.practice.score;
        el.clock.className='';
        el.clock.textContent=(left===null?'':Math.ceil(left)+'s · ')+hits+'/'+shots+' hits · '+points+' pts';
        if(s.practice.challenge) {
          const {goal,name,id}=s.practice.challenge;
          el.clock.textContent=id==='lights'?Math.ceil(left)+'s · '+hits+' / '+goal+' plates':shots+' / 10 shots · '+points+' pts';
          el.zone.textContent=name+(id==='lights'?' · Hit the green plate':' · Goal '+goal);
        } else el.zone.textContent=s.practice.mode+(s.practice.score.plates?' · Frag hits '+s.practice.score.plates:'')+(metres?' · Last hit '+metres+' m':'')+' · '+(s.key?.('pause') || (touchLayout?'Menu':'Esc'))+' for range';
      }
      body.update(pred.health);
      const hl = pred.health, tags = [];
      if (hl) {
        const all = Object.values(hl);
        if (all.some((p) => p.bleed === 2)) tags.push(['Heavy bleed', 'bad']); else if (all.some((p) => p.bleed === 1)) tags.push(['Bleeding', 'warn']);
        const broken = PARTS.filter((p) => hl[p].fractured || hl[p].blacked);
        if (broken.length) tags.push([broken.length > 2 ? `${broken.length} parts broken` : broken.map((p) => `${partName(p)} ${hl[p].blacked ? 'destroyed' : 'broken'}`).join(', '), broken.some((p) => hl[p].blacked) ? 'bad' : 'warn']);
        if (!(me.pain > 0)) for (const t of troubles({ parts: hl }).slice(0, 4)) tags.push([t, 'warn']);
      }
      if (me.winded) tags.push(['Winded', 'warn']);
      const tense = tension(me);
      if (tense > 0) tags.push(['Shaking hands', tense > 0.6 ? 'bad' : 'warn']);
      if (me.ears > EARS.NOTICED) tags.push(['Hearing dulled', me.ears > 0.6 ? 'bad' : 'warn']);
      if (thirsty(me)) tags.push([me.water > 0 ? 'Thirsty' : 'Parched', me.water > 0 ? 'warn' : 'bad']);
      if (hungry(me)) tags.push([me.food > 0 ? 'Hungry' : 'Starving', me.food > 0 ? 'warn' : 'bad']);
      el.needs.style.display = s.practice ? 'none' : '';
      beat.textContent = bpmOf(me); needs.heart.className = `heart${tense > 0.6 ? ' bad' : tense > 0 ? ' warn' : ''}`;
      for (const [k, value] of [['food', fed], ['water', wet]]) { value.textContent = Math.ceil(me[k] ?? 100) + '%'; needs[k].className = `${k}${me[k] <= 0 ? ' bad' : me[k] < NEEDS.LOW ? ' warn' : ''}`; }
      if (me.pain > 0) tags.push([`Painkillers ${Math.ceil(me.pain)}s`, 'good']);
      if (me.stim > 0) tags.push([`Cold Start ${Math.ceil(me.stim)}s`, 'good']);
      const hurt = hl && Object.values(hl).some((p) => p.bleed || p.fractured || p.hp < p.max * 0.75);
      if (hurt) tags.push(['H to treat', 'key']); else if (Math.min(me.food, me.water) < NEEDS.LOW) tags.push([me.water <= me.food ? 'H to drink' : 'H to eat', 'key']);
      el.status.replaceChildren(...tags.map(([t, c]) => h(`span.${c}`, {}, t)));
      el.stam.style.width = `${me.stamina * 100}%`; el.stam.className = me.winded ? 'out' : '';
      el.kg.textContent = `${s.kg.toFixed(1)} kg`;
      if (w) {
        const def = weapon(w.id);
        el.gun.textContent = itemDef(w.id).name;
        const capacity = capacityOf(w), low = w.mag <= capacity * .25;
        el.mag.textContent = w.mag; el.mag.className = low ? 'mag low' : 'mag';
        el.gaugeMag.hidden = !capacity;
        el.gaugeMag.firstChild.style.width = Math.min(100, 100*w.mag/(capacity||1))+'%';
        el.gaugeMag.classList.toggle('low',low);
        const source = {rig:'RIG',pockets:'POCKET',bag:'BAG',secure:'SAFE'}[me.magSource] || 'NEXT';
        el.res.textContent = me.reserve === null ? ' / ∞' : w.magazine !== undefined ? ` · ${source} ${me.reserve}` : ` / ${me.reserve}`;
        el.mode.textContent = w.jam > 0 ? 'STOPPAGE' : w.reloading > 0 ? (reloadFactor(me) > 1 ? 'Reload · '+(me.sprinting?'Run':'Walk') : 'reloading') : w.mag === 0 ? (me.reserve === 0 ? (w.magazine !== undefined ? 'Pack a mag in Bag' : 'no ammunition') : touchLayout ? 'Reload' : 'R to reload') : `${def.modes.length > 1 ? (w.mode === 'auto' ? 'automatic' : 'single') : def.modes[0] === 'auto' ? 'automatic' : 'single'} · ${itemDef(w.ammoId).name}`;
        el.mode.classList.toggle('bad', w.jam > 0 || w.mag === 0);
        const model = modelKey(w);
        if (el.pic.dataset.u !== model) {
          el.pic.dataset.u = model;
          el.pic.style.backgroundImage = `url(${icon(w.id, w)})`;
        }
      } else { el.gaugeMag.hidden=true; el.gun.textContent = 'Unarmed'; el.mag.textContent = ''; el.res.textContent = ''; el.mode.textContent = ''; el.pic.style.backgroundImage = ''; el.pic.dataset.u = ''; }

      el.mates.replaceChildren(...squadList(s.mates, me, s.map.basement)); el.mates.style.display = s.mates.length ? '' : 'none';
      const picked = s.exits.find(e=>e.pinned);
      const primary = picked || s.exits.filter(e=>!e.blocked && !e.cost).sort((a,b)=>exitDistance(me,a)-exitDistance(me,b))[0] || s.exits[0];
      el.exits.hidden = !primary || !!s.watching || !!s.down || s.dead;
      if(primary) {
        const list = touchLayout ? [primary] : [primary,...s.exits.filter(e=>e!==primary)];
        el.exits.replaceChildren(h('div.lab',{},picked?'Tracked exit':'Exits · Map to track'),
          ...list.map(e=>exitRow(e,s.exits.indexOf(e),me,e.pinned?s.route:null)));
      }

      el.fallen.style.display = s.down ? '' : 'none';
      if (s.down) { el.fallen.children[0].textContent = s.down.helped ? 'They have got you' : 'You are down'; el.fallen.children[1].textContent = s.down.helped ? '' : s.down.left; el.fallen.children[2].textContent = s.down.helped ? 'Hold on' : s.watching ? '' : `Crawl to cover. ${s.key?.('mark') || (touchLayout ? 'Mark' : 'V')} shows them where you are`; }
      const pr = s.near ? [`${s.near.verb} `, h('b', {}, s.near.name), ...marks(s.near.wants || [])] : null;
      el.prompt.style.display = pr && !s.action && !s.bagOpen && !s.dead ? '' : 'none';
      if (pr) el.prompt.replaceChildren(h('kbd', {}, s.key?.('use') || 'F'), ...pr);
      el.net.textContent = s.debug || ''; el.net.style.display = s.debug ? '' : 'none';
      el.quick.style.display = s.bagOpen ? 'none' : '';
      const keys = [['Tab', 'bag'], ['M', 'map'], ['H', 'heal'], ['B', 'fire mode', 'mode'], ['1 2', 'weapon', 'swap'], ...(s.mates.length ? [['V', 'point', 'mark']] : [])].map(([k, t, job]) => [s.key?.(job || t) || k, t]), saysKeys = keys.join();
      if (el.quick.dataset.says !== saysKeys) el.quick.dataset.says = saysKeys, el.quick.replaceChildren(...keys.map(([k, t]) => h('span', {}, h('kbd', {}, k), t)));
    },
    progress(s) {
      needs.heart.firstChild.style.transform = `scale(${(1 + 0.3 * Math.exp(-(s.me.beat || 0) * 9)).toFixed(3)})`;
      const a = s.action;
      el.act.style.display = a ? '' : 'none';
      if (a) { el.act.firstChild.textContent = a.label; el.act.lastChild.firstChild.style.width = `${Math.min(100, (1 - (a.until - s.now) / 1000 / a.time) * 100)}%`; }
      const x = s.pred.extract, z = s.exitHere;
      el.out.style.display = x > 0 || z ? '' : 'none';
      if(x>0 || z) {
        const wait = z?.blocked;
        el.out.firstChild.textContent = (z?.name||'Extracting')+(z?.cost && !wait?' · '+mk(z.cost):'');
        el.out.lastChild.textContent = wait || 'Stay inside  '+Math.max(0,RAID.EXTRACT_SECONDS-x).toFixed(1)+' s';
        el.out.classList.toggle('shut',!!wait);
        el.out.style.setProperty('--leaving', Math.min(100,x/RAID.EXTRACT_SECONDS*100)+'%');
      }
    },
  };
  return hud;
}

// ---------------------------------------------------------------------------
// The canvas layer
// ---------------------------------------------------------------------------

function places(g, s) {
  const { view, me, map } = s;
  g.textAlign = 'center'; g.font = '600 11px var(--mono, Consolas), monospace';
  if(s.practice) {
    g.save(); g.font='600 11px monospace';
    for(const t of s.practice.targets) {
      const a=t.a;
      if(me.dazzled || obscured(me,a,me.clouds) || !bodyVisible(wallsOf(map,0),me.x,me.y,a.x,a.y)) continue;
      const [x,y]=view.project(a.x,a.y,0,1.25);
      const distance=Math.round(Math.hypot(a.x-me.x,a.y-me.y));
      const top=y-Math.max(21,view.h*.032);
      g.fillStyle='#081521cc';g.fillRect(x-18,top-11,36,15);
      if(t.lit) {
        g.strokeStyle='#5affc0'; g.lineWidth=2;g.beginPath();g.arc(x,y,15,0,2*Math.PI);g.stroke();
        g.fillStyle='#70ffce'; g.fillText('HIT',x,top); continue;
      }
      g.fillStyle=t.flash>s.practice.world.tick?'#ffb040':'#ffedc6';
      g.fillText(distance+' m',x,top);
    }
    g.restore();
  }
  // Something lying about that you need, by the same marks as in the bag.
  if (s.wants) for (const l of view.loose.values()) {
    const c = l.userData; if (c.z !== me.z || s.near?.id === c.id) continue;
    const d = Math.hypot(c.x - me.x, c.y - me.y); if (d > 6.5) continue;
    const why = s.wants({ id: c.item, fir: true }); if (!why.length || !bodyVisible(wallsOf(map, me.z), me.x, me.y, c.x, c.y)) continue;
    const [x, y] = view.project(c.x, c.y, c.z, 0.5); g.save(); g.globalAlpha = Math.min(1, (1 - d / 6.5) * 2); g.translate(x, y - 12);
    if (why.some((w) => w.kind === 'job')) { g.fillStyle = '#ffb347'; g.beginPath(); g.arc(0, 0, 6, 0, 7); g.fill(); g.fillStyle = '#1b1204'; g.fillRect(-1, -4, 2, 5); g.fillRect(-1, 2, 2, 2); }
    else { g.fillStyle = '#7cc4ff'; g.beginPath(); for (const [px, py] of [[0, -6], [6, 0], [4, 0], [4, 6], [-4, 6], [-4, 0], [-6, 0]]) g.lineTo(px, py); g.fill(); }
    g.restore();
  }
  for (const c of map.containers) {
    if (c.z !== me.z) continue;
    const d = Math.hypot(c.x - me.x, c.y - me.y);
    if (d > 6.5 || s.near?.id === c.id || !bodyVisible(wallsOf(map, me.z), me.x, me.y, c.x, c.y)) continue;
    const [x, y] = view.project(c.x, c.y, c.z, 1.1), a = (1 - d / 6.5) * 0.8;
    const searched = s.searched.has(c.id);
    g.save(); g.translate(x,y); g.globalAlpha = Math.min(1,a*1.5);
    g.lineWidth=1.5; g.lineJoin='round';
    g.fillStyle='#111922'; g.strokeStyle=searched?'#b7c9cb':'#ffda8d';
    g.beginPath(); g.moveTo(0,-6); g.lineTo(6,0); g.lineTo(0,6); g.lineTo(-6,0); g.closePath();
    g.fill(); g.stroke();
    if (searched) {
      g.beginPath(); g.moveTo(-2.6,0); g.lineTo(-.8,1.9); g.lineTo(2.6,-1.9); g.stroke();
    } else { g.fillStyle='#ffda8d'; g.fillRect(-1.5,-1.5,3,3); }
    g.restore();
  }
  if (s.near) { const [x, y] = view.project(s.near.x, s.near.y, s.near.z, 0.6); g.strokeStyle = 'rgba(255,228,150,.9)'; g.lineWidth = 2; const k = 17 + Math.sin(s.now / 160) * 2; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { g.beginPath(); g.moveTo(x + a * k, y + b * (k - 7)); g.lineTo(x + a * k, y + b * k); g.lineTo(x + a * (k - 7), y + b * k); g.stroke(); } }
  s.exits.forEach((e,i)=>drawExit(g,view,me,e,i,s.exitHere?.id===e.id));
}

function sounds(g, s) {
  const life = SOUND.MARKER_LIFETIME * 1000;
  for (const ev of s.pred.sounds) {
    if (ev.kind === NOISE.CRACK) continue;
    const age = (s.now - ev.bornAt) / life;
    if (age < 0 || age > 1) continue;
    let [x, y] = s.view.project(ev.x, ev.y, ev.z, 0.2);
    const shot = ev.kind === NOISE.GUNSHOT, col = shot ? '255,140,90' : ev.kind === NOISE.VOICE ? '150,200,255' : '236,206,150', a = (1 - age) ** 1.5 * (0.35 + ev.strength * 0.65);
    const m = 34, off = x < m || y < m || x > s.view.w - m || y > s.view.h - m;
    if (off) {
      if (!shot) continue;
      // Off the edge: a wedge on the rim of the screen says which way.
      const cx = s.view.w / 2, cy = s.view.h / 2, dx = x - cx, dy = y - cy, k = Math.min((cx - m) / Math.abs(dx || 1), (cy - m) / Math.abs(dy || 1));
      x = cx + dx * k; y = cy + dy * k; const t = Math.atan2(dy, dx);
      g.fillStyle = `rgba(${col},${a})`; g.beginPath(); g.moveTo(x + Math.cos(t) * 13, y + Math.sin(t) * 13); g.lineTo(x + Math.cos(t + 2.4) * 11, y + Math.sin(t + 2.4) * 11); g.lineTo(x + Math.cos(t - 2.4) * 11, y + Math.sin(t - 2.4) * 11); g.fill();
      continue;
    }
    // Fainter means less certain, and less certain is drawn wider.
    // With dulled hearing it could be anywhere in here, so this part is to scale.
    const r = (9 + age * 26) * (0.7 + (1 - ev.strength) * 1.5) + (ev.ears || 0) * EARS.FUZZ * Math.abs(s.view.project(ev.x + 1, ev.y, ev.z, 0.2)[0] - x);
    g.strokeStyle = `rgba(${col},${a})`; g.lineWidth = shot ? 2.5 : 1.5; g.beginPath(); g.ellipse(x, y, r, r * 0.84, 0, 0, 7); g.stroke();
    if (ev.z !== s.me.z) { g.fillStyle = `rgba(${col},${a})`; g.font = '700 12px Consolas, monospace'; g.fillText((ev.z===s.map.basement ? -1 : ev.z) > (s.me.z===s.map.basement ? -1 : s.me.z) ? '▲' : '▼', x, y + 4); }
  }
}

function damage(g, s, W, H) {
  const { fx, pred } = s;
  let low = 0;
  if (pred.health) low = 1 - Math.min(pred.health.thorax.hp / pred.health.thorax.max, pred.health.head.hp / pred.health.head.max);
  const k = Math.min(0.85, fx.hurt * 0.6 + Math.max(0, low - 0.45) * (0.7 + Math.sin(s.now / 260) * 0.12));
  if (k > 0.01) { const q = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.34, W / 2, H / 2, Math.max(W, H) * 0.62); q.addColorStop(0, 'rgba(120,10,8,0)'); q.addColorStop(1, `rgba(120,10,8,${k})`); g.fillStyle = q; g.fillRect(0, 0, W, H); }
  const [mx, my] = s.view.project(s.me.x, s.me.y, s.me.z, 0.9);
  fx.hurtDirs = fx.hurtDirs.filter((d) => s.now - d.at < 1500);
  for (const d of fx.hurtDirs) { const a = 1 - (s.now - d.at) / 1500; g.strokeStyle = `rgba(255,70,50,${a})`; g.lineWidth = 6; g.beginPath(); g.arc(mx, my, 92, d.a - 0.34, d.a + 0.34); g.stroke(); }
}

function crosshair(g, s) {
  const { me, cursor, view, fx } = s, x = cursor.x, y = cursor.y;
  const [mx, my] = view.project(me.x, me.y, me.z, 1.25), d = Math.hypot(x - mx, y - my);
  // The ring IS the cone the next round will leave in, at the distance you are pointing.
  const r = me.weapon ? Math.max(4, Math.min(120, Math.tan(Math.min(0.6, spreadOf(me, { buttons: s.buttons }))) * d)) : 5;
  const busy = me.busy || me.sprinting || me.weapon?.reloading > 0;
  const ads = !!(s.buttons & BTN.ADS), optic = ads && me.weapon?.mods?.optic?.id;
  const laser = me.weapon?.mods?.laser, accent = laser && itemDef(laser.id).dot || '#ffb757';
  // Dual strokes keep the same sight readable in both snow and unlit rooms.
  function ink(colour, width) {
    g.strokeStyle = 'rgba(3,11,20,.8)'; g.lineWidth = width + 1.9; g.stroke();
    g.strokeStyle = colour; g.lineWidth = width; g.stroke();
  }
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  if (d > 40 && !me.gone) {
    // Mark only the local player. The gap faces the projected shot direction.
    const radius = Math.max(14, Math.min(36, view.h * .041));
    g.save(); g.translate(mx, my); g.rotate(Math.atan2(y-my, x-mx));
    g.globalAlpha = .81;
    g.beginPath();
    for (const side of [-1,1]) {
      g.moveTo(radius * Math.cos(1), side * radius * Math.sin(1));
      g.arc(0, 0, radius, side, side * 2.22, side < 0);
    }
    ink('#88edd5', 1.55);
    g.beginPath(); g.moveTo(radius+2,-3.5); g.lineTo(radius+6,0); g.lineTo(radius+2,3.5);
    ink(ads ? '#ffbf62' : '#abf6e5',1.9);
    g.restore();
  }
  g.translate(x,y); g.globalAlpha = busy ? .48 : 1;
  g.beginPath();
  if (ads) g.arc(0,0,r,0,Math.PI*2);
  for (let i=0; i<4; i++) {
    g.moveTo(r+3,0); g.lineTo(r+(optic==='mod-scope'?15:9),0);
    if (optic==='mod-scope') {
      for (const t of [7,12]) { g.moveTo(r+t,-2); g.lineTo(r+t,2); }
    }
    if (optic==='mod-halo') {
      g.moveTo((r+6)*Math.cos(.38),(r+6)*Math.sin(.38)); g.arc(0,0,r+6,.38,1.19);
    }
    g.rotate(Math.PI/2);
  }
  ink('#effbff',ads?1.25:1.6);
  g.beginPath();
  if (optic==='mod-prism') {
    g.moveTo(-3,2.5); g.lineTo(0,-1); g.lineTo(3,2.5);
    ink(accent,1.6);
  } else {
    const size = laser ? 2.3 : optic==='mod-reflex' ? 2 : 1.35;
    g.arc(0,0,size,0,Math.PI*2);
    g.strokeStyle='#071321'; g.lineWidth=2; g.stroke();
    g.fillStyle = ads || laser ? accent : '#f2fcff'; g.fill();
  }
  g.restore();
  g.shadowColor = '#000'; g.shadowBlur = 3;
  // One of yours is in the way. It says so and leaves the rest to you.
  if (s.friend) { g.strokeStyle = '#5ec8ff'; g.lineWidth = 2.4; g.beginPath(); g.arc(x, y, 13, 0, 7); g.moveTo(x - 9.2, y + 9.2); g.lineTo(x + 9.2, y - 9.2); g.stroke(); }
  const left = me.weapon?.reloading || 0;
  // The longest it has been this time round: bad hands and a fumble both add to it.
  fx.reloadAll = left > 0 ? Math.max(left, left > (fx.reloadLeft || 0) + 0.3 ? 0 : fx.reloadAll || 0) : 0; fx.reloadLeft = left;
  if (left > 0) { const T = fx.reloadAll; g.strokeStyle = '#ffd98a'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 20, -1.57, -1.57 + 6.28 * (1 - me.weapon.reloading / T)); g.stroke(); }
  if (fx.hitMark > 0) {
    const kill = fx.marker === 'kill', armor = fx.marker === 'armor';
    g.save(); g.translate(x, y);
    g.globalAlpha = Math.min(1, fx.hitMark * 1.65);
    g.lineWidth = 2.5; g.lineJoin = 'round';
    g.strokeStyle = armor ? '#ffca69' : kill ? '#ff624d' : '#fff';
    g.beginPath();
    if (armor) {
      // Keep the shield clear of the target and the spread ring.
      g.translate(0, -Math.max(24, Math.min(39, r + 13)));
      g.moveTo(0, -8); g.lineTo(8, -5); g.quadraticCurveTo(8, 5, 0, 10);
      g.quadraticCurveTo(-8, 5, -8, -5); g.closePath();
      g.fillStyle = 'rgba(25,19,11,.72)'; g.fill();
    } else {
      const out = 14 + 4 * fx.hitMark;
      for (const a of [-1, 1]) for (const b of [-1, 1]) {
        g.moveTo(a * 7, b * 7); g.lineTo(a * out, b * out);
        if (kill) { g.moveTo(a * (out + 3), b * (out + 3)); g.lineTo(a * (out + 6), b * (out + 6)); }
      }
    }
    g.stroke(); g.restore();
  }
  g.shadowBlur = 0;
}

// ---------------------------------------------------------------------------
// The map
// ---------------------------------------------------------------------------

const PLAN = { [MAT.ROCK]: '#2a323c', [MAT.CONCRETE]: '#aab4be', [MAT.BRICK]: '#b89a8a', [MAT.SHEET]: '#8fa3b5', [MAT.PLYWOOD]: '#a58a62', [MAT.GLASS]: '#7fc4dc', [MAT.FENCE]: '#5f6b77', [MAT.SNOWBANK]: '#4a5663', [MAT.TREE]: '#31463a', [MAT.LOW]: '#5a5140', [MAT.TALL]: '#6b7f8a' };
const landTints={mill:'#254141',blackpine:'#233d38',checkpoint:'#363a31',freight:'#34353a',resort:'#2b3d4c',relay:'#263849'};
const UNDER = { snow: '#1d252e', road: '#272d34', wood: '#33291f', tile: '#2c3434', metal: '#262e37', rock: '#1f2329' };

/** The paper map itself, `k` pixels to a metre. `bare` leaves the names off, for when it is too small to read them. */
export function mapPlan(map, me, exits, tasks, k, bare = false, mates = [], magnify = 1, route = null) {
  const z = me ? me.z : 0, f = map.floors[z], base = map.floors[0];
  const c = h('canvas', { width: map.w * k, height: map.h * k }), g = c.getContext('2d');
  // Leave the streets off the basement plan and frame the excavated rooms.
  if (f.basement) {
    let left=f.w, top=f.h, right=0, bottom=0;
    f.deck.forEach((d,i)=>{
      if (d===DECK.NONE) return;
      const x=i%f.w, y=Math.floor(i/f.w);
      left=Math.min(left,x); right=Math.max(right,x);
      top=Math.min(top,y); bottom=Math.max(bottom,y);
    });
    c.width=(right-left+9)*k; c.height=(bottom-top+7)*k;
    g.translate((4-left)*k,(3-top)*k);
  }
  if (!f.basement && map.contour) {
    g.fillStyle = '#091622'; g.fillRect(0,0,c.width,c.height);
    g.save(); g.strokeStyle='#84afc41a';g.lineWidth=1;
    g.beginPath();
    for(let x=-c.height;x<c.width;x+=k*2){g.moveTo(x,0);g.lineTo(x+c.height,c.height);}
    g.stroke();g.restore();
  }
  const paint = (fl, zz, a) => {
    g.globalAlpha = a;
    for (let y = 0; y < fl.h; y++) for (let x = 0; x < fl.w; x++) {
      const i = y * fl.w + x, m = fl.walls.cells[i];
      if (fl.deck[i] === DECK.NONE) continue;
      g.fillStyle = isSolid(m) ? PLAN[m] || '#666' : UNDER[['snow', 'road', 'wood', 'tile', 'metal', 'rock'][fl.surface[i]]]; g.fillRect(x * k, y * k, k + 0.5, k + 0.5);
      if(!zz && map.contour && m===MAT.OPEN && !fl.surface[i]){
        g.fillStyle=landTints[map.id] || '#233343';g.fillRect(x*k,y*k,k+.5,k+.5);
      }
      if (fl.deck[i] === DECK.STAIR_UP || fl.deck[i] === DECK.STAIR_DOWN) { g.fillStyle = '#5dd39a'; g.fillRect(x * k, y * k, k, k); }
    }
    g.globalAlpha = 1;
  };
  if (!f.basement) paint(base, 0, z ? 0.35 : 1);
  if (z) paint(f, z, 1);
  if(!z && map.contour){
    g.save();
    g.strokeStyle='#e4c78999';g.lineWidth=Math.max(1,k*.37);g.lineJoin='round';
    for(const [, ...path] of map.contour.runs){
      g.beginPath();for(const [x,y] of path)g.lineTo((x+.5)*k,(y+.5)*k);g.stroke();
    }
    g.strokeStyle='#b5d8df24';g.lineWidth=1;g.beginPath();
    for(let x=16;x<map.w;x+=16){g.moveTo(x*k,0);g.lineTo(x*k,c.height);}
    for(let y=16;y<map.h;y+=16){g.moveTo(0,y*k);g.lineTo(c.width,y*k);}
    g.stroke();g.restore();
  }
  if(!z && map.trails?.length) {
    g.save();g.strokeStyle='#ac9768aa';g.lineWidth=Math.max(1,k);
    for(const road of map.trails) {
      g.beginPath();
      for(const [x,y] of road)g.lineTo((x+.5)*k,(y+.5)*k);
      g.stroke();
    }
    g.restore();
  }
  if (bare) {
    g.fillStyle = '#ffd36a'; g.textAlign = 'center'; g.font = `${k * 7}px Georgia, serif`;
    for (const q of map.zones) if (tasks.some((t) => t.zone === q.id)) g.fillText('★', (q.x0 + q.x1 + 1) / 2 * k, ((q.y0 + q.y1 + 1) / 2 + 2.5) * k);
    return c;
  }
  g.textAlign = 'center'; g.shadowColor = '#000'; g.shadowBlur = 4;
  const small = magnify > 1;
  g.font = small ? `bold ${5*k}px sans-serif` : `600 ${Math.max(f.basement ? 17 : 13, k * 1.1)}px Georgia, serif`;
  for (const q of map.zones) if (q.name && (q.z || 0) === z) {
    const task = tasks.some(t=>t.zone===q.id);
    if (small && !task) continue;
    g.fillStyle = task ? '#ffd36a' : 'rgba(232,226,208,.86)';
    g.fillText(small ? '★' : (task?'★ ':'')+q.name, (q.x0+q.x1+1)/2*k, ((q.y0+q.y1+1)/2-(f.basement?2:0))*k);
  }
  g.font = `italic ${Math.max(12, k * 0.92)}px Georgia, serif`;
  for (const m of map.marks) if ((m.z || 0) === z) { g.fillStyle = '#d9b36a'; g.fillRect(m.x * k, m.y * k, m.w * k, m.h * k); if (!small) g.fillText(m.name, Math.max(52, Math.min(map.w * k - 56, (m.x + m.w / 2) * k)), (m.y - 0.35) * k); }
  g.font = `700 ${Math.max(10, k)}px Consolas, monospace`;
  if (map.basement!=null && (z===0 || f.basement)) {
    g.font = 'bold '+Math.max(19,k*2.5)*magnify+'px sans-serif';
    for(let i=0;i<f.deck.length;i++) if(f.deck[i]===(f.basement?DECK.STAIR_UP:DECK.STAIR_DOWN)) {
      const x=(i%f.w+.5)*k,y=(Math.floor(i/f.w)+.5)*k;
      g.fillStyle='#123534';g.beginPath();g.arc(x,y,1.65*k*magnify,0,Math.PI*2);g.fill();
      g.fillStyle='#83f4d0';g.fillText(f.basement?'↑':'↓',x,y+.95*k*magnify);
    }
    g.font = '700 '+Math.max(14,k)+'px Consolas, monospace';
  }
  drawWalk(g,route,z,k,magnify);
  for (const [i,e] of exits.entries()) {
    if (f.basement && e.z!==z) continue;
    const r = small ? 2*k*magnify : .8*k;
    const x = Math.min(c.width-r,Math.max(r,e.x*k)), y = Math.min(c.height-r,Math.max(r,e.y*k));
    if(e.pinned) {
      g.strokeStyle='#ffbd61';g.lineWidth=k*.52*magnify;g.beginPath();g.arc(x,y,r+k*.68*magnify,0,7);g.stroke();
    }
    g.fillStyle = e.blocked ? '#ecb25a' : e.cost ? '#9edfff' : '#7ee8a8';
    g.beginPath(); g.arc(x,y,r,0,7); g.fill();
    if (small) {
      g.save(); g.fillStyle='#101b22'; g.shadowBlur=0; g.font='bold '+r*1.55+'px sans-serif';
      g.fillText(String(i+1), x, y+r*.55); g.restore();
    } else {
      const edge=g.measureText(e.name).width/2+3;
      g.fillText(e.name, Math.max(edge, Math.min(map.w*k-edge,x)), y+(e.y>map.h-6?-k*1.4:k*2.2));
    }
  }
  for (const m of mates) if (!m.how || m.how === 3) { g.globalAlpha = m.z === z ? 1 : 0.5; g.fillStyle = colourOf(m.n); g.beginPath(); g.arc(m.x * k, m.y * k, k * 0.75*magnify, 0, 7); g.fill(); if (!small) g.fillText(m.name, m.x * k, m.y * k - k * 1.1); g.globalAlpha = 1; }
  if (me) { g.save(); g.translate(me.x * k, me.y * k); g.rotate(me.aim);
    if (small) {
      g.scale(magnify*1.6,magnify*1.6);
      g.fillStyle='#a85816';g.beginPath();g.arc(0,0,k*1.65,0,7);g.fill();
    }
    g.fillStyle = '#fff'; g.beginPath(); g.moveTo(k * 1.5, 0); g.lineTo(-k, k * 0.9); g.lineTo(-k * 0.4, 0); g.lineTo(-k, -k * 0.9); g.fill(); g.restore(); }
  return c;
}

/** The folded paper map: structure, names, exits, you. Never anybody else. */
export function mapSheet(map, me, exits, tasks, mates = [], onPick = ()=>{}) {
  exits=exits.map(e=>({...e}));
  let picked=exits.find(e=>e.pinned);
  // Distances in the list and the plotted course both follow walkable tiles.
  const paths=new Map();
  if(me) for(const e of exits) {
    const r=guide(map,e)(me);
    if(r) {paths.set(e,r);e.walk=r.metres;}
  }
  const walk=()=>paths.get(picked);
  let route=walk();
  const k = Math.max(8, Math.floor(Math.min((innerWidth - 380) / map.w, (innerHeight - 130) / map.h)));
  // Number the exits at overview scale. Keep full names on the street plan.
  const compact = me?.z !== map.basement && map.w>140 && (innerWidth-300<map.w*6 || innerHeight<map.h*6);
  const magnify = compact ? Math.min(3,Math.max(1.5,map.h*4/innerHeight)) : 1;
  let overview = mapPlan(map,me,exits,tasks,k,false,mates,magnify,route);
  const viewport = h('div.plan-viewport', {}, overview);
  let plan = compact ? null : overview;
  const toggle = h('button.plan-zoom', {type:'button', 'aria-pressed':'false'}, 'Zoom in');
  const focus = overview.getContext('2d').getTransform();
  let detail = false;
  toggle.onclick = () => {
    detail = !detail;
    plan ||= mapPlan(map,me,exits,tasks,k,false,mates,1,route);
    viewport.replaceChildren(detail ? plan : overview);
    viewport.classList.toggle('detail', detail);
    toggle.textContent = detail ? 'Overview' : 'Zoom in';
    toggle.setAttribute('aria-pressed', String(detail));
    if (!detail) { viewport.scrollTo(0,0); return; }
    // mapPlan translates the origin on cropped basement floors.
    const x = me ? me.x*k+focus.e : plan.width/2, y = me ? me.y*k+focus.f : plan.height/2;
    viewport.scrollTo(x * plan.clientWidth/plan.width - viewport.clientWidth/2,
                      y * plan.clientHeight/plan.height - viewport.clientHeight/2);
  };
  viewport.onpointerdown = (e) => {
    if (!detail || e.button !== 0) return;
    e.preventDefault();
    const left = viewport.scrollLeft, top = viewport.scrollTop;
    const move = (ev) => {
      if (e.pointerId === ev.pointerId) viewport.scrollTo(left+e.clientX-ev.clientX, top+e.clientY-ev.clientY);
    };
    const end = (ev) => {
      if (ev.pointerId !== e.pointerId) return;
      window.removeEventListener('pointermove',move);
      window.removeEventListener('pointerup',end);
      window.removeEventListener('pointercancel',end);
    };
    window.addEventListener('pointermove',move);
    window.addEventListener('pointerup',end);
    window.addEventListener('pointercancel',end);
  };
  const note=h('div.exit-note');
  const cards=exits.map((e,i)=>routeCard(e,i,me,choose));
  function update() {
    cards.forEach((card,i)=>card.setAttribute('aria-pressed',String(exits[i]===picked)));
    note.textContent = picked ? (route ? Math.round(route.metres)+' m walk · '+picked.name : picked.name)+' · '+status(picked) : 'Select an exit to track it';
  }
  function choose(e) {
    picked = picked===e ? null : e;
    for(const q of exits) q.pinned=q===picked;
    onPick(picked); route=walk(); update();
    redraw();
  }
  function redraw() {
    const left=viewport.scrollLeft, top=viewport.scrollTop;
    overview=mapPlan(map,me,exits,tasks,k,false,mates,magnify,route);
    plan=detail?mapPlan(map,me,exits,tasks,k,false,mates,1,route):null;
    viewport.replaceChildren(plan||overview);
    viewport.scrollTo(left,top);
  }
  update();
  const sheet = h('div.sheet', {}, viewport, h('div.legend', {},
    h('div.exit-heading',{},h('h3',{},map.name),toggle),
    map.basement!=null && me?.z===map.basement && h('p',{},'↑ Follow the stairs back to the surface.'),
    exits.length>0 && h('div.exit-list',{},note,cards),
    tasks.length>0 && h('div.lab',{},'Tasks here'),
    tasks.map(t=>h('div.task',{},h('b',{},t.name),h('span',{},t.text),h('em',{},t.count))),
    h('p',{},map.blurb),map.basement!=null && me?.z!==map.basement && h('p',{},'↓ Stairs to the basement'),
    map.id!=='practice' && h('p.came',{},h('b',{},'Who is about: '),threatText(map).join('. '))));
  // The simulation continues under the map. Refresh the clock or price
  // without replacing buttons or disturbing controller focus and scrolling.
  sheet.refreshExits = current=>{
    for (const [i,e] of exits.entries()){
      const next=current.find(q=>q.id===e.id);
      if(!next || next.blocked===e.blocked && next.cost===e.cost) continue;
      const open=!!e.blocked!==!!next.blocked;
      Object.assign(e,{blocked:next.blocked,cost:next.cost});
      cards[i].lastChild.lastChild.textContent=status(e);
      cards[i].style.setProperty('--signal',tint(e));
      update();
      if(open) redraw();
    }
  };
  return sheet;
}
