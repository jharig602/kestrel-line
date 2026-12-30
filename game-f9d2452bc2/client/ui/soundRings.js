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

// One third of a circle, centered on the listener. The entire arc indicates
// a sector. Nothing is drawn at the shooter's projected position.
function drawArc(g, x, y, radius, mark) {
  const angle = mark.sector * SECTOR, half = Math.PI / 3;
  const r = radius * (.89 + .11 * (1 - (1 - mark.start) ** 3));
  const stroke = Math.max(3, Math.min(6, r * .025));
  g.save();
  g.globalAlpha = (.73 + .25 * mark.strength) * (1 - mark.age ** 1.45) ** 2;
  g.lineCap = 'round';
  g.beginPath();
  g.arc(x, y, r, angle - half, angle + half);
  g.lineWidth = stroke * 3.4; g.strokeStyle = '#ff792636'; g.stroke();
  g.lineWidth = stroke + 3; g.strokeStyle = '#24130fda'; g.stroke();
  g.lineWidth = stroke; g.strokeStyle = '#ff914d'; g.stroke();
  g.lineWidth = 1.25; g.strokeStyle = '#ffe3a9'; g.stroke();
  g.restore();
}

function distantShots(g, s, groups, touch) {
  const { w,h } = s.view, { x,y,z } = s.me;
  const [px,py] = s.view.project(x,y,z,.9);
  // Keep the arc on screen as the aiming camera leads the player. Leave
  // room for the timer, touch controls and quick slots on short displays.
  const size = Math.min(w,h);
  const radius = size * (touch ? .215 : .30);
  const margin = radius + Math.min(12, size * .03);
  const cx = Math.max(margin, Math.min(w-margin, px));
  const cy = Math.max(margin, Math.min(h-margin, py));
  for (const mark of groups) drawArc(g, cx, cy, radius, mark);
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
    let [x, y] = s.view.project(ev.x, ev.y, ev.z, 0.2);
    const { w,h } = s.view, m = 34;
    if (!shot && (x < m || y < m || x > w - m || y > h - m)) continue;
    const col = shot ? '255,140,90' : ev.kind === NOISE.VOICE ? '150,200,255' : '236,206,150';
    const a = (1 - age) ** 1.5 * (0.35 + ev.strength * 0.65);
    // Fainter means less certain, and less certain is drawn wider.
    // With dulled hearing it could be anywhere in here, so this part is to scale.
    let r = (9 + age * 26) * (0.7 + (1 - ev.strength) * 1.5) + (ev.ears || 0) * EARS.FUZZ * Math.abs(s.view.project(ev.x + 1, ev.y, ev.z, 0.2)[0] - x);
    if (shot) {
      // Close reports stay round even just outside the camera. Intersect
      // the bearing with the safe frame rather than snapping to a corner.
      r = Math.min(r, Math.min(w,h) * .085, 46);
      const pad = r + 5;
      if (x < pad || y < pad || x > w - pad || y > h - pad) {
        const k = Math.min((w/2-pad)/Math.abs(dx), (h/2-pad)/Math.abs(dy));
        if (!Number.isFinite(k)) continue;
        x = w/2 + dx*k;
        y = h/2 + dy*k;
      }
    }
    g.strokeStyle = `rgba(${col},${a})`;
    g.lineWidth = shot ? 2.5 : 1.5;
    g.beginPath();
    if (shot) g.arc(x, y, r, 0, 2*Math.PI);
    else g.ellipse(x, y, r, r * .84, 0, 0, 7);
    g.stroke();
    if (ev.z !== s.me.z) { g.fillStyle = `rgba(${col},${a})`; g.font = '700 12px Consolas, monospace'; g.fillText((ev.z===s.map.basement ? -1 : ev.z) > (s.me.z===s.map.basement ? -1 : s.me.z) ? '▲' : '▼', x, y + 4); }
  }
  if (groups) distantShots(g, s, groups, touch);
}
