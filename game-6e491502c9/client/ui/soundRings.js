import { SOUND, EARS } from '../../shared/tuning.js';
import { NOISE } from '../../shared/sim/sound.js';

// The camera tilts and leads the cursor but never turns. The already imprecise
// sound relative to the listener is reliable even behind the camera, where
// projecting a distant point can flip it to the wrong side of the screen.
const FAR = 30, SECTOR = Math.PI / 4;

function addShot(groups, dx, dy, age, strength) {
  const angle = Math.atan2(dy, dx);
  const sector = Math.round(angle / SECTOR) & 7;
  // Keep one expanding wave through a burst. Server hearing scatter can
  // straddle a sector boundary, so accept nearby reports on either side.
  for (const mark of groups) {
    if (mark.sector !== sector && Math.cos(mark.angle - angle) < .94) continue;
    mark.age = Math.min(age, mark.age);
    mark.start = Math.max(age, mark.start);
    mark.strength = Math.max(strength, mark.strength);
    return;
  }
  groups.push({ sector, angle, age, start:age, strength });
}

function drawRing(g, {w,h}, mark, touch) {
  // Fixed HUD positions give a broad compass direction and no range or aim point.
  const t = mark.sector * SECTOR, size = Math.min(w,h);
  const scale = Math.min(68, size * .078);
  // Stay inside the sticks and above the grenade control on short screens.
  const reach = touch ? Math.min(.22*w, .44*h) : Math.min(.32*w, .54*h);
  const x = w/2 + Math.cos(t) * reach;
  const low = touch && mark.sector === 2;
  const limit = h - Math.max(50, Math.min(64, .15*h)) - 42 - scale*1.12 - 6;
  const y = low ? Math.max(.62*h, Math.min(.76*h, limit))
                : h/2 + Math.sin(t) * h * (touch ? .21 : .25);
  const radius = scale * (.78 + .34 * (1 - (1 - mark.start) ** 3));
  const stroke = Math.max(2.4, scale * .074);
  g.save();
  g.globalAlpha = (.73 + .25 * mark.strength) * (1 - mark.age ** 1.45) ** 2;
  // Warm rim bordered in ink stays visible on snow and in blacked-out rooms.
  // Empty centre keeps targets and terrain readable.
  g.beginPath();
  g.arc(x, y, radius, 0, 2*Math.PI);
  g.lineWidth = stroke * 3.8; g.strokeStyle = '#ff792638'; g.stroke();
  g.lineWidth = stroke + 2.8; g.strokeStyle = '#24130fbf'; g.stroke();
  g.lineWidth = stroke; g.strokeStyle = '#ff8d52'; g.stroke();
  g.beginPath();
  g.arc(x, y, radius - stroke * 1.65, 0, 2*Math.PI);
  g.lineWidth = 1.4; g.strokeStyle = '#ffdf9ec0'; g.stroke();
  g.restore();
}

export function sounds(g, s, touch = false) {
  const life = SOUND.MARKER_LIFETIME * 1000;
  let groups;
  for (const ev of s.pred.sounds) {
    if (ev.kind === NOISE.CRACK) continue;
    const age = (s.now - ev.bornAt) / life;
    if (age < 0 || age >= 1) continue;
    const shot = ev.kind === NOISE.GUNSHOT;
    const dx = ev.x - s.me.x, dy = ev.y - s.me.y;
    if (shot && dx*dx + dy*dy >= FAR*FAR) {
      addShot(groups ??= [], dx, dy, age, ev.strength);
      continue;
    }
    const [x, y] = s.view.project(ev.x, ev.y, ev.z, 0.2);
    const m = 34;
    if (x < m || y < m || x > s.view.w - m || y > s.view.h - m) {
      if (shot) addShot(groups ??= [], dx, dy, age, ev.strength);
      continue;
    }
    const col = shot ? '255,140,90' : ev.kind === NOISE.VOICE ? '150,200,255' : '236,206,150';
    const a = (1 - age) ** 1.5 * (0.35 + ev.strength * 0.65);
    // Fainter means less certain, and less certain is drawn wider.
    // With dulled hearing it could be anywhere in here, so this part is to scale.
    const r = (9 + age * 26) * (0.7 + (1 - ev.strength) * 1.5) + (ev.ears || 0) * EARS.FUZZ * Math.abs(s.view.project(ev.x + 1, ev.y, ev.z, 0.2)[0] - x);
    g.strokeStyle = `rgba(${col},${a})`; g.lineWidth = shot ? 2.5 : 1.5; g.beginPath(); g.ellipse(x, y, r, r * 0.84, 0, 0, 7); g.stroke();
    if (ev.z !== s.me.z) { g.fillStyle = `rgba(${col},${a})`; g.font = '700 12px Consolas, monospace'; g.fillText((ev.z===s.map.basement ? -1 : ev.z) > (s.me.z===s.map.basement ? -1 : s.me.z) ? '▲' : '▼', x, y + 4); }
  }
  if (groups) for (const mark of groups) drawRing(g, s.view, mark, touch);
}
