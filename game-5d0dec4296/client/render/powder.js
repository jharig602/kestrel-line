import { lineOfSight } from '../../shared/sim/grid.js';

// Width, forward reach, lifetime and opacity at standard zoom. These are
// art controls. Shot events never change the simulation or the sight grid.
const profiles = {
  pistol:   [.64, .81, .94, .147],
  revolver: [.88, 1.02, 1.22, .166],
  smg:      [.73, .88, 1.14, .132],
  carbine:  [.93, 1.38, 1.43, .151],
  rifle:    [1.05, 1.61, 1.68, .167],
  // The Skua vents through a short brake. The Gannet throws a broad,
  // slower clearing cloud without consuming extra particle slots.
  'rifle-curlew':   [.96, 1.52, 1.48, .148],
  'rifle-skua':     [1.11, 1.43, 1.54, .153],
  'rifle-thistle':  [1.17, 1.83, 1.78, .166],
  'rifle-gannet':   [1.62, 2.23, 2.32, .202],
  heavy:    [1.21, 1.91, 1.86, .172],
  shotgun:  [1.45, 1.34, 1.97, .201],
  belt:     [1.02, 1.52, 1.85, .136],
  distant:  [.91, 1.14, 1.27, .137],
};
export function powderType(def) {
  if (def?.family === 'LMG') return 'belt';
  if (def?.family === 'sniper rifle') {
    return Object.hasOwn(profiles,def.id) ? def.id : 'heavy';
  }
  if (def?.pellets > 1) return 'shotgun';
  const key = def?.id?.split('-')[0];
  return Object.hasOwn(profiles,key) ? key : 'distant';
}

function sheltered(level,z,x,y) {
  const f = level?.map.floors[z];
  if (!f || f.basement || level.map.light === 'dark') return true;
  const img = level.floors?.[z]?.lamp?.value?.image;
  if (!img?.data || x<0 || y<0 || x>=f.w || y>=f.h) return false;
  const i = Math.floor(y*img.height/f.h)*img.width + Math.floor(x*img.width/f.w);
  return img.data[i*4+3] > 127;
}

// One group per discharge. Write into spare space in the existing particle
// draw after impacts and flame, never evict them to make room for haze.
export function makePowder(pos,col,size,mobile) {
  const active=[], limit=mobile?16:32;
  let level, seed=0;
  function reset(next) { level=next; active.length=0; seed=0; }
  function emit(p,dir,z,def,quiet=false,remote=false) {
    if (!Number.isFinite(dir)) return;
    let count=0;
    for (const a of active) {
      if (a.z!==z || a.remote!==remote) continue;
      const d=(p.x-a.x)**2+(p.z-a.y)**2;
      // Shotgun pellets share a network origin on the first tick.
      if (remote && !a.age && d<.0001) return;
      if (d<1.44 && a.age<.85) count++;
    }
    const [width,reach,life,alpha]=profiles[powderType(def)];
    const inside=sheltered(level,z,p.x,p.z);
    if (active.length>=limit) active.shift();
    active.push({x:p.x,h:p.y,y:p.z,z,remote,inside,dx:Math.cos(dir),dy:Math.sin(dir),
      width:width*(quiet?.78:1),reach:reach*(quiet?.49:1),life:life*(inside?1.18:1),
      alpha:alpha*(quiet?.53:1)/(1+.28*count),phase:++seed*2.4,age:0,drift:0});
  }
  function write(n,dt,z,wind,gust,night,visible) {
    for(let i=active.length-1;i>=0;i--) {
      const a=active[i], grid=level?.map.floors[z]?.walls;
      a.age+=dt;
      if(a.z!==z || a.age>=a.life || (a.remote && !visible?.(a.x,a.y))) {
        active.splice(i,1); continue;
      }
      const t=a.age/a.life, push=1-Math.exp(-8*a.age);
      if(!a.inside) a.drift+=dt*wind*(.14+.06*gust)*push;
      const opacity=a.alpha*(1-t)**1.45*(mobile?1.22:1);
      const light=(.855-.29*night)*(a.inside?.87:1);
      for(let j=0;j<(mobile?2:3) && n<size.length;j++) {
        const phase=a.phase+j*2.2, forward=a.reach*push*(1-.39*j);
        const side=a.width*(.13*push+.25*t)*Math.sin(phase+3*t);
        const x=a.x+forward*a.dx-side*a.dy+.963*a.drift;
        const y=a.y+forward*a.dy+side*a.dx+.270*a.drift;
        if(grid && !lineOfSight(grid,a.x,a.y,x,y)) continue;
        if(a.remote && !visible(x,y)) continue;
        pos[3*n]=x;pos[3*n+1]=a.h+a.age*(.41+.17*Math.cos(phase))+.09*push;pos[3*n+2]=y;
        // Negative opacity selects a wispy, turning edge in the point shader.
        col[4*n]=light;col[4*n+1]=phase%6.283;col[4*n+2]=t;
        col[4*n+3]=-opacity*(1-.14*j);
        size[n++]=a.width*(.31+.61*push+1.64*t)*(1-.10*j);
      }
    }
    return n;
  }
  return {reset,emit,write};
}
