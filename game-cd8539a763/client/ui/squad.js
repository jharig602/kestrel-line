import { ownSide, ownSides } from './mySide.js';
import { parseInvite } from '../invite.js';
import { consentRefresh, memberInvite, temporaryInvite } from '../solo.js';
import { rankOf } from '../../shared/data/ranks.js';
/** Going in with friends: the box on the Deploy page, the list in a raid, and how you tell which of them is which. */
import { h, clock } from './dom.js';
import { ui } from '../audio.js';
import { SQUAD } from '../../shared/tuning.js';
import { rest } from '../guess.js';
import { LONG, SIGNS, restSays, spaced, pastedSquadCode } from '../../shared/number.js';
import { itemDef } from '../../shared/items/registry.js';
import { mapDef } from '../../shared/world/maps/index.js';
import { gridName } from '../../shared/world/mapGrid.js';
import { gridEnabled } from './mapGrid.js';

export const colourOf = (n) => SQUAD.COLOURS[n % SQUAD.COLOURS.length];
const dot = (n) => h('i.sq-dot', { style: `background:${colourOf(n)}` });

/**
 * `sq` is what the server last said, or null. `act(what, args)` asks it for something. The code has buttons to
 * press it in with, because a television has no keyboard.
 */
import { squadCheck } from './fieldNotes.js';
export function squadBox(sq, { befriend, act, modal, close, late, solo, live, link, compose, now = Date.now }) {
  if (!sq) return h('div.squad', {}, h('div.lab', {}, 'Squad'), h('div.sq-start', {}, h('button', { onclick: () => act('make') }, 'Start a squad'), h('button', { onclick: () => keypad({ modal, title: 'Join a squad', signs: SIGNS, rest, hint: 'Paste a squad link or type the eight-character code.', enter: async (code, say, gone, invite) => { say('Connecting. This can take half a minute'); const r = await act('join', { code, gone, invite }); if (!r.err && !gone()) close(); return r.err; } }) }, 'Join with link or code')),
    solo && h('p.hint', {}, 'Whoever starts it runs the game for everybody, so they have to keep the page open. Your browsers talk to each other directly, which means you can each see the other\'s network address. Only play with people you know.'));
  const me = sq.members.find((m) => m.you), code = spaced(sq.code);
  const online=live==='live', guest=solo && !me.leader && memberInvite(sq.code);
  const url=online && (me.leader ? link : guest?.url);
  const temporary=me.leader ? temporaryInvite(sq.code) : guest?.temporary;
  function share(label,value,shown,kind) {
    const field=h('input', {type:'text',readOnly:true,value:shown || '',disabled:!value,
      'aria-label':kind==='link'?'Squad invite link':'Squad code',title:shown || '',
      placeholder:online?'Unavailable':'Connecting…',onfocus:()=>field.select(),onclick:()=>field.select()});
    let timer;
    const copy=h('button.sq-copy',{disabled:!value,'aria-live':'polite',onclick:async()=>{
      try {
        await navigator.clipboard.writeText(value);
        copy.textContent=kind==='link'?'Link copied':'Code copied';
      } catch {
        field.focus();field.select();copy.textContent='Copy manually';
      }
      clearTimeout(timer);
      timer=setTimeout(()=>{copy.textContent=label;},2000);
    }},label);
    return h('div.share-'+kind,{},field,copy);
  }
  const help=!online ? live==='taken'?'This invite is in use. Close the other host or reset the link.'
      : live==='failed'?'Could not reach the squad service. Leave and start the squad again.':'Connecting…'
    : !url ? 'Invite link unavailable. Share the eight-character code.'
    : temporary ? 'Temporary invite · This link lasts until the host reloads or closes the squad.'
    : 'Share either with trusted friends. The link stays the same when the host uses the same character and browser.';
  const scav = sq.role === 'scav';
  const kit = m => {
    if (!scav) return h('span', {}, `${rankOf(m.level)} · Lv ${m.level}${m.gun ? `, ${itemDef(m.gun).name}` : ''}${m.revive ? ', can revive' : ''}${m.plan?.warnings?.length?' · ⚠ '+m.plan.warnings.join(' · '):''}`);
    const el = h('span.sq-wait'), lent = m.card?.gear?.find(g=>g.mods);
    el.tick = () => {
      const wait = Math.ceil((m.coatAt - now()) / 1000);
      el.textContent = rankOf(m.level)+' · Lv ' + m.level + (wait>0 && !m.raid ? ' · ' + clock(wait) : ' · Borrowed kit')+(lent && !m.raid ? ' · '+itemDef(lent.id).name : '');
    };
    el.tick();
    return el;
  };
  return h('div.squad', {}, h('div.lab', {}, 'Squad', h('span', {}, `${sq.members.length} of ${sq.most}`)),
    h('div.sq-roles',{},['pmc','scav'].map(role=>h('button',{
      disabled:!me.leader || sq.members.some(m=>m.raid), 'aria-pressed':String((sq.role || 'pmc')===role),
      onclick:()=>act('role',{role})},role==='scav'?'Weasels':ownSides()))),
    scav && h('p.hint',{},'Each player gets a borrowed kit and keeps their own haul. '+ownSide()+' gear stays home.'),
    squadCheck(sq.members,(m,flags) => h(`div.sq-who${m.here ? '' : '.away'}`, {}, dot(m.n), h('b', {}, m.name, m.you && h('small', {}, ' (you)')), kit(m),
      h(`em${m.ready || m.leader ? '.yes' : ''}`, {}, !m.here ? 'Lost connection' : m.raid ? 'In a raid' : m.leader ? 'Leads' : m.ready ? 'Ready' : 'Not ready'),
      befriend?.(m),
      me.leader && !m.you && h('button.small', { title: `Take ${m.name} out of the squad`, onclick: () => act('out', { n: m.n }) }, 'Remove'),
      flags.length>0&&h('small.attention',{},flags.join(' · ')))),
    h('div.sq-share', {},
      h('div.sq-choices',{},
        share('Copy invite link',url,url,'link'),
        share('Copy code',online && sq.code,online && code,'code')),
      h('div.sq-share-note',{},h('p.hint',{},help),
        solo && me.leader && sq.members.length===1 && ((url && !temporary) || live==='taken') &&
          h('button.small',{onclick:()=>modal(h('div',{},h('h3',{},'Replace this invite?'),
            h('p',{},'The old link and code will stop working. Share the new link with friends you trust.'),
            h('button.go',{onclick:()=>{close();act('make',{replace:true});}},'Replace link')))},'Reset link'))),
    solo && sq.members.length>1 && !sq.going && !sq.members.some(m=>m.raid || !m.here) &&
      (sq.update ? h('p.hint',{},sq.update.stage==='check'?'Checking saves and update…':'Reloading squad…') : sq.refresh ? h('div.sq-update',{},
        h('p.hint',{},sq.refresh==='now'?'Refreshing…':('Refresh together · '+sq.members.filter(m=>m.agreed).length+'/'+sq.members.length+' agreed. Everybody will reload and rejoin.')),
        !me.agreed && h('button.go',{onclick:()=>{consentRefresh(sq.code);act('agree');}},'Refresh together'),
        sq.refresh!=='now' && h('button.small',{onclick:()=>{consentRefresh(null);act('decline');}},me.agreed?'Cancel refresh':'Decline'))
        : me.leader && h('div.sq-update-actions',{},
          h('button.small.sq-refresh',{onclick:()=>{consentRefresh(sq.code);act('refresh');}},'Refresh squad'),
          h('button.small.sq-force',{onclick:()=>modal(h('div',{},
            h('h3',{},'Reload the whole squad?'),
            h('p',{},'Everyone’s game will reload without a vote. Ready status resets. Players automatically try to rejoin the same lobby.'),
            h('p.hint',{},'If anyone is away, still playing or unable to save, the update will stop.'),
            h('button.go',{onclick:()=>{close();act('forceUpdate');}},'Reload everyone'),
            h('button',{onclick:close},'Cancel')))},'Force update'))),
    compose && sq.members.some(m => !m.you && m.here && !m.raid) &&
      h('button.small.team-write', {onclick:()=>compose()}, 'Send team mail'),
    sq.late && h('button.go', { onclick: () => late(sq.late) }, `Go in after them, ${mapDef(sq.late).name}`),
    h('p.hint', {}, me.leader ? 'You pick the place and say when. ' : `${sq.members[0].name} picks the place and says when. `, sq.members.length > 1 && `With ${sq.members.length} of you there will be ${sq.members.length - 1} more ${sq.members.length > 2 ? 'Vipers' : 'Viper'} than it says. They will be better equipped, shoot straighter, and the boss is in more often.`),
    !scav && sq.members.length > 1 && !sq.members.some((m) => m.revive) && h('p.hint.warn', {}, 'Nobody has anything to revive a friend with, so whoever falls is dead. Ridgeway sells the Kick Start and a defibrillator.'),
    h('button.small', { onclick: () => (solo && me.leader && sq.members.some((m) => !m.you) ? modal(h('div', {}, h('h3', {}, 'End the squad?'), h('p', {}, sq.members.some((m) => !m.you && m.raid) ? 'Somebody is still in a raid. It ends for them too, and they keep what they went in with.' : 'Everybody goes back to their own game.'), h('button.go', { onclick: () => { close(); act('leave'); } }, 'End it'))) : act('leave')) }, solo && me.leader ? 'End the squad' : 'Leave the squad'));
}
/** What the big button does while you are in one. */
export function squadGo(sq, { act, shut, now = Date.now }) {
  const me = sq.members.find((m) => m.you), waiting = sq.members.filter((m) => !m.leader && (!m.ready || !m.here || m.raid));
  if (sq.role === 'scav') {
    const sub = h('span');
    const btn = h('button.start.sq-wait', { onclick: () => me.leader ? act('go') : act('ready',{on:!me.ready}) },
      h('b',{},me.leader ? 'Deploy as Weasels' : me.ready ? 'Cancel ready' : 'Ready as a Weasel'), sub);
    btn.tick = () => {
      const wait = Math.ceil((me.coatAt - now()) / 1000);
      const blocked = shut || wait>0 || (me.leader && waiting.length>0);
      btn.disabled = blocked && (me.leader || !me.ready);
      sub.textContent = shut ? 'Weasel route locked' : wait>0 ? 'New kit in '+clock(wait) :
        me.leader && waiting.length ? 'Waiting for '+waiting.map(m=>m.name).join(' and ') :
        mapDef(sq.map).name+' · '+(me.leader?'Squad ready':'With '+sq.members[0].name);
    };
    btn.tick();
    return btn;
  }
  if (me.leader) return h('button.start', { disabled: shut || waiting.length > 0, onclick: () => act('go') }, h('b', {}, 'Go in together'), h('span', {}, sq.members.length < 2 ? 'Nobody else is here yet' : waiting.length ? `Waiting for ${waiting.map((m) => m.name).join(' and ')}` : 'Everybody is ready'));
  return h('button.start', { disabled: shut, onclick: () => act('ready', { on: !me.ready }) }, h('b', {}, me.ready ? 'Not ready after all' : 'Ready'), h('span', {}, me.ready ? `Waiting for ${sq.members[0].name}` : `${mapDef(sq.map).name}, with ${sq.members[0].name}`));
}
/** A number, or a code made of `signs`, by finger, controller, keyboard or pasted in. `enter(code, say, gone)` resolves to what is wrong with it, or nothing. `say(text, big)` while it is at it, and `gone()` is true once the box has been closed. */
export function keypad({ modal, title, hint, enter, signs, rest = () => 0 }) {
  const says=h('p.hint',{'aria-live':'polite'},hint);
  const manual=signs && h('input.sq-manual',{type:'text',placeholder:'Paste link or code',
    autocomplete:'off',autocapitalize:'characters',spellcheck:false,autocorrect:'off',
    'aria-label':'Squad invite link or eight-character code',enterKeyHint:'go'});
  const shows=manual || h('b.sq-typed');
  let n='', busy=false;
  function display(big) {
    if(manual){manual.value=n; manual.readOnly=busy;}
    else shows.textContent=big || spaced(n);
  }
  const held = () => {
    const seconds=rest();
    busy=!!seconds;
    display();
    if(seconds) {
      says.textContent=restSays(seconds);
      setTimeout(()=>{if(box.isConnected){says.textContent=hint;held();}},500);
    }
  };
  async function setCode(value,invite){
    if(busy || !box.isConnected)return;
    n=value;
    says.textContent=hint;
    display();
    if(n.length!==LONG)return;
    busy=true;
    display();
    manual?.blur();
    says.textContent='Finding them';
    try {
      const err=await enter(n,(t,big)=>{says.textContent=t;if(big)display(big);},()=>!box.isConnected,invite);
      if(!err || !box.isConnected)return;
      ui('bad');
      says.textContent=err;
    } catch {
      says.textContent='Connection failed. Try again.';
    }
    n='';
    held();
  }
  const put=d=>{if(!busy){ui('click');setCode(d===null?n.slice(0,-1):(n+d).slice(0,LONG));}};
  const back = h('button.sq-back', { 'aria-label':'Backspace', onclick: () => put(null) }, '⌫');
  const is = k => (signs || '0123456789').includes(k);
  const key = k => h('button', {disabled:!is(k), onclick:()=>{ if (is(k)) put(k); }}, k);
  // Keep the familiar positions of I, O, L, 0 and 1. They never appear in squad codes.
  const keys = signs ? h('div.sq-keys.abc', {},
    ['1234567890','QWERTYUIOP','ASDFGHJKL','ZXCVBNM'].map((row,i) =>
      h('div.sq-row', {}, [...row].map(key), i === 3 && back)))
    : h('div.sq-keys', {}, [...'123456789'].map(key), h('span'), key('0'), back);
  function pasteCode(text){
    if(busy || !box.isConnected)return;
    if(signs && /#squad=|:\/\//i.test(text)) {
      const invite=parseInvite(text);
      if(invite) setCode(invite.code,invite);
      else {display();says.textContent='Invalid squad link. Ask for a fresh invite.';manual?.select();}
      return;
    }
    const code=signs ? pastedSquadCode(text) : text.trim().replace(/[\s-]/g,'');
    if(code?.length===LONG && [...code].every(is)){
      setCode(code);
      return;
    }
    display();
    says.textContent=signs?'Paste one squad link or eight-character code.':'Paste the eight digits.';
    manual?.select();
  }
  if(manual)manual.oninput=e=>{
    if(e.isComposing)return;
    const text=manual.value;
    const typed=text.toUpperCase().replace(/[\s-]/g,'');
    if(e.inputType==='insertFromPaste' || typed.length>=LONG || ![...typed].every(is))pasteCode(text);
    else setCode(typed);
  };
  const paste=signs && h('button.sq-paste',{onclick:async()=>{
    if(busy)return;
    // Focus within the user gesture. Mobile browsers can deny readText and
    // also refuse to show the keyboard after an asynchronous permission check.
    manual.focus();
    manual.select();
    const before=n;
    let text;
    try {text=await navigator.clipboard.readText();}catch {}
    if(!box.isConnected || busy || n!==before)return;
    if(text)pasteCode(text);
    else says.textContent='Use Ctrl+V, ⌘V or press and hold the code field to paste.';
  }},'Paste');
  const box=h('div.sq-pad',{tabindex:0,onpaste:e=>{
    const text=e.clipboardData?.getData('text/plain') || e.clipboardData?.getData('text');
    if(!text)return; // Allow the native input fallback.
    e.preventDefault();
    pasteCode(text);
  },onkeydown:e=>{
    if(e.target===manual || e.ctrlKey || e.metaKey || e.altKey)return;
    const k=e.key.toUpperCase();
    if(k.length===1 && is(k)){e.preventDefault();e.stopPropagation();put(k);}
    else if(e.key==='Backspace'){e.preventDefault();put(null);}
  }},h('h3',{},title),signs?h('div.sq-readout',{},shows,paste):shows,keys,says);
  modal(box);
  held();
  if(manual && !window.matchMedia?.('(pointer: coarse)')?.matches)manual.focus();
  else box.focus();
}

/** In a raid: who, how they are, how far and which way. */
export function squadList(mates, me, basement) {
  const height=z=>z===basement?-1:z;
  return mates.map((m) => {
    const d = Math.hypot(m.x - me.x, m.y - me.y), help = m.how === 3 ? `${m.left}s ` : '', way = Math.atan2(m.y - me.y, m.x - me.x) * 57.3 + 90;
    return h(`div${m.how === 3 ? '.down' : m.how ? '.gone' : ''}`, {}, dot(m.n), h('b', {}, m.name, m.hired && !m.how && (m.hired.hold || m.hired.quiet) && h('small', {}, ' ' + (m.hired.hold ? m.hired.quiet ? 'stays, quiet' : 'stays' : 'holds fire'))), m.how === 1 || m.how === 2 ? h('span', {}, m.how === 2 ? 'Dead' : 'Got out') : h('span', {}, h('u', { style: `transform:rotate(${Math.round(way)}deg)` }, '↑'), ` ${help}${Math.round(d)} m${m.z !== me.z ? (height(m.z) > height(me.z) ? ' up' : ' down') : ''}`),
      h('i.sq-bar', {}, h('u', { style: `width:${m.how === 2 ? 0 : Math.round(m.health * 100)}%;background:${colourOf(m.n)}` })));
  });
}
/** At the edge of the screen, towards something that is off it. */
function arrow(g, x, y, W, H, e, alpha) {
  const cx = W / 2, cy = H / 2, dx = x - cx, dy = y - cy, k = Math.min((cx - e) / Math.abs(dx || 1), (cy - e) / Math.abs(dy || 1)); g.translate(cx + dx * k, cy + dy * k); g.rotate(Math.atan2(dy, dx)); g.globalAlpha = alpha;
  g.beginPath(); g.moveTo(11, 0); g.lineTo(-7, 8); g.lineTo(-3, 0); g.lineTo(-7, -8); g.fill();
}
/** Where somebody is pointing, in their colour. A diamond for a place; red and barred for somebody who is not a friend. */
function pointAt(g, s, m) {
  const height = z => z === s.map.basement ? -1 : z;
  const age = (s.now - m.at) / 1000; if (age > SQUAD.MARK_TIME) return;
  const W = s.view.w, H = s.view.h, e = 34, [x, y] = s.view.project(m.x, m.y, m.z, 0.05), fade = Math.min(1, (SQUAD.MARK_TIME - age) * 1.5), pop = 1 + Math.max(0, 0.25 - age) * 5;
  g.save(); g.fillStyle = g.strokeStyle = colourOf(m.n); g.lineWidth = 2.5; g.textAlign = 'center'; g.font = '600 11px var(--mono, Consolas), monospace';
  if (x > e && y > e && x < W - e && y < H - e) {
    const far = Math.round(Math.hypot(m.x - s.me.x, m.y - s.me.y)), top = y - 20; g.globalAlpha = fade;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x, top + 9); g.stroke(); g.save(); g.translate(x, top); g.scale(pop, pop);
    g.beginPath(); g.moveTo(0, -9); g.lineTo(9, 0); g.lineTo(0, 9); g.lineTo(-9, 0); g.closePath(); if (m.foe) { g.fillStyle = '#ff5a48'; g.fill(); } g.stroke(); if (m.foe) { g.fillStyle = '#fff'; g.fillRect(-1.2, -5, 2.4, 6); g.fillRect(-1.2, 2.5, 2.4, 2.4); } g.restore();
    g.fillText(`${far} m${gridEnabled()?' · '+gridName(m.x,m.y):''}${height(m.z) > height(s.me.z) ? ' up' : height(m.z) < height(s.me.z) ? ' down' : ''}`, x, top - 14);
  } else {
    if (m.foe) g.fillStyle = '#ff5a48';
    g.save();arrow(g, x, y, W, H, e, fade);g.restore();
    if(gridEnabled()){
      const dx=x-W/2,dy=y-H/2,k=Math.min((W/2-e)/Math.abs(dx||1),(H/2-e)/Math.abs(dy||1));
      g.globalAlpha=fade;g.fillText(gridName(m.x,m.y),W/2+dx*k,H/2+dy*k-16);
    }
  }
  g.restore();
}

/** On the world: a ring on the ground, faint if there is a wall in the way, or an arrow at the edge of the screen. */
export function squadRings(g, s) {
  for (const m of s.marks || []) pointAt(g, s, m);
  for (const m of s.mates) {
    if (m.how === 1 || m.how === 2) continue;
    const o = s.others.find((q) => q.id === m.id), at = o || m, [x, y] = s.view.project(at.x, at.y, at.z, 0.03), W = s.view.w, H = s.view.h, e = 26, down = m.how === 3, beat = down ? 0.5 + 0.5 * Math.sin(s.now / 160) : 0;
    g.save(); g.strokeStyle = g.fillStyle = down ? '#ff6a55' : colourOf(m.n);
    if (x > e && y > e && x < W - e && y < H - e) {
      const [x1] = s.view.project(at.x + 0.55, at.y, at.z, 0.03), r = Math.max(9, Math.abs(x1 - x)) * (1 + beat * 0.35); g.globalAlpha = o ? 0.9 : 0.4; g.lineWidth = 2; if (!o) g.setLineDash([4, 4]);
      g.beginPath(); g.ellipse(x, y, r, r * 0.72, 0, 0, 7); g.stroke();
      if (down) { g.globalAlpha = 1; g.setLineDash([]); g.lineWidth = 3; g.beginPath(); g.moveTo(x - 6, y - r - 12); g.lineTo(x + 6, y - r - 12); g.moveTo(x, y - r - 18); g.lineTo(x, y - r - 6); g.stroke(); }
    } else arrow(g, x, y, W, H, e, 0.85);
    g.restore();
  }
}

/** The bar along the bottom while you see through somebody else's eyes. */
export const watchBar = (who, { next, leave }) => h('div.watchbar', {}, h('span', {}, 'Watching ', dot(who.n), h('b', {}, who.name)), h('button', { onclick: next }, 'Next'), h('button.go', { onclick: leave }, 'Back to the Bivouac'));
