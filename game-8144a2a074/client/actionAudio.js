import { RAID, SOUND } from '../shared/tuning.js';
import { footstepLoudness, strideFor } from '../shared/sim/sound.js';
import { itemDef } from '../shared/items/registry.js';
import { STANCE } from '../shared/sim/actor.js';
import { actionPose } from '../shared/sim/gestures.js';
import { reloadCues } from './combatCues.js';

// Fractions of the visible progress bar. No timers survive a cancel, a
// change in work speed, or a switch between raid and spectator.
const phases = {
  search: ['cloth', .28,'rummage', .63,'shuffle', .86,'cloth'],
  transfer: ['take'], backpack: ['open', .68,'gear'],
  operate: ['lever'], plant: ['gear', .44,'tool', .76,'latch'],
  craft: ['take', .29,'tool', .61,'shuffle', .81,'tool'],
  clean: ['latch', .27,'brush', .55,'brush', .82,'bolt'],
  switch: ['sling', .64,'draw'], insert: ['mag', .65,'seat'],
  eat: ['packet', .34,'bite', .72,'bite'], drink: ['cap', .31,'sip', .72,'sip'],
  dress: ['packet', .26,'tear', .54,'cloth', .81,'wrap'],
  wrap: ['tear', .26,'wrap', .54,'cloth', .81,'wrap'],
  tighten: ['cloth', .32,'pull', .73,'latch'],
  splint: ['gear', .33,'wrap', .73,'pull'],
  stitch: ['packet', .28,'pull', .52,'pull', .76,'pull'],
  pills: ['cap', .36,'pills', .78,'cap'],
  stim: ['cap', .43,'plunger', .84,'tick'],
  revive: ['packet', .4,'plunger', .74,'cloth'],
  defib: ['open', .26,'gear', .58,'charge', .86,'lever']
};

export function workCues(play, ownReload) {
  const insert=ownReload && reloadCues(ownReload);
  let key, cursor, last = -Infinity;
  return (a, now, w) => {
    if (insert) {
      if (a?.kind==='insert' && a.motion==='reload' && w && a.until>now && a.time>0) {
        if (key!==a.uid) { insert(null); key=a.uid; }
        const left=(a.until-now)/1000;
        insert({...w,reloading:left},false,actionPose(a,left));
        return;
      }
      insert(null);
    }
    if (!a || a.until <= now || !(a.time > 0)) { key = null; return; }
    const id = [a.kind,a.uid,a.motion,a.op,a.part].join('/');
    const elapsed = Math.max(0, a.time - (a.until-now)/1000);
    if (id !== key) { key = id; cursor = -1; last = -Infinity; }
    let index, cue;
    if (a.kind === 'pack' && a.each > 0) {
      if(a.rack && elapsed<a.rack){
        if(elapsed<.4*a.rack)return;
        index=0;cue='bolt';
      }else{
        index=Math.floor((elapsed-(a.rack||0))/a.each)+(a.rack?1:0);
        cue=a.op==='unload'?'eject':'round';
      }
    } else {
      // Relay has its own dispatch sound. Don't play the search gesture over it.
      const row = phases[a.kind === 'eat' && a.motion === 'drink' ? 'drink' : a.kind]
        || (['heal','stabilize','lift'].includes(a.kind) && (phases[a.motion] || phases.dress));
      if (!row) return;
      index = 0;
      const progress=elapsed/a.time;
      while (progress >= row[index+1]) index += 2;
      cue = row[index];
    }
    if (index <= cursor) return;
    cursor = index; // discard missed beats instead of playing a burst on tab resume
    if (now-last >= 95) { play(cue); last = now; }
  };
}

export function gunCues(own,play) {
  const reload = reloadCues(own.reload);
  let held=false, jam=0, id, shouldered=false;
  return (w, firing, shells, ads=false, pose) => {
    if (!w || id !== w.id) { jam=0; held=false; shouldered=false; id=w?.id; reload(null); }
    if (!w) return;
    if (w.jam >= 9 && (jam < 9 || (firing && !held))) play('jam');
    else if (w.jam > 0 && w.jam < 9 && (!jam || jam >= 9)) play('mag');
    else if (!w.jam && jam > 0 && jam < 9) play('bolt');
    else if (w.dryFire ?? (firing && !held && !w.mag && !w.reloading && !w.justFired && !w.jam)) own.dry();
    jam=w.jam || 0; held=firing;
    if(ads!==shouldered && !firing && !w.jam && !w.reloading && w.mods){
      const {grip,stock,optic}=w.mods;
      if(grip || stock || optic) play(ads?'shoulder':'lower',{
        grip:grip && itemDef(grip.id), stock:stock && itemDef(stock.id), optic:optic && itemDef(optic.id)
      });
    }
    shouldered=ads;
    reload(w,shells,pose);
  };
}

export function fieldCues(play) {
  let stance, down, stage=0;
  return (me,fallen,seconds) => {
    if (!me) { stance=down=undefined; stage=0; return; }
    if (stance !== undefined) {
      if (fallen && !down) play('fall');
      else if (stance !== me.stance) play(me.stance===STANCE.PRONE ? 'prone' : 'cloth');
    }
    stance=me.stance; down=fallen;
    const next = seconds >= RAID.EXTRACT_SECONDS-1 ? 2 : seconds>0 ? 1 : 0;
    if (next > stage) play(next===1 ? 'radio' : 'beep');
    stage=next;
  };
}

// Accumulate travel, not requested input. Pressing into a wall, a network
// correction or a floor change must never turn into walking in place.
export function travelCues(step) {
  let x,y,z,metres=0;
  return (me,buttons,down) => {
    if (!me) { x=y=z=undefined; metres=0; return; }
    const distance = z===me.z ? Math.hypot(me.x-x,me.y-y) : Infinity;
    x=me.x; y=me.y; z=me.z;
    if (!(distance<1.6)) { metres=0; return; }
    if (distance<.0001 || Math.hypot(me.vx,me.vy)<.05) return;
    const crawl=down || me.stance===STANCE.PRONE;
    const length=strideFor(crawl?STANCE.PRONE:me.stance)*(me.sprinting?1:.5);
    metres+=distance;
    if (metres<length) return;
    metres%=length;
    const level=crawl ? .095 : .7*(footstepLoudness(me,{buttons})/SOUND.LOUD_SPRINT)**1.4;
    step(me,level,crawl);
  };
}

export function campStride(a,me,audible,step) {
  const d=Math.hypot(a.x-a.lastX,a.y-a.lastY);
  a.lastX=a.x; a.lastY=a.y;
  if (!audible || !(d<.6)) { a.strideMetres=0; return; }
  a.strideMetres+=d;
  if (a.strideMetres<.92) return;
  a.strideMetres-=.92;
  const far=Math.hypot(a.x-me.x,a.y-me.y);
  if (far<12) step(a.y>=-4.7?'wood':'gravel',a===me?.19:.13*(1-far/12),null,{pan:(a.x-me.x)/8});
}
