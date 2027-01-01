import { h } from './dom.js';

const key = 'kestrel.layout.1';
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const defaults = () => ({ size: 100, opacity: 100, mirror: false, points: {} });
export function readLayout(raw) {
  const layout = defaults();
  try {
    const data = JSON.parse(raw);
    if (Number.isFinite(data?.size)) layout.size = clamp(data.size, 80, 120);
    if (Number.isFinite(data?.opacity)) layout.opacity = clamp(data.opacity, 45, 100);
    layout.mirror = data?.mirror === true;
    for (const [id, pair] of Object.entries(data?.points || {})) {
      if (/^tc-[a-z]+$/.test(id) && Array.isArray(pair) && pair.length === 2 && pair.every(Number.isFinite))
        layout.points[id] = pair.map(n => clamp(n, 0, 1));
    }
  } catch { /* Fall back to the standard controls if the preference was damaged. */ }
  return layout;
}

const nameOf = el => el.classList[0];
const center = r => [r.left + r.width / 2, r.top + r.height / 2];

// Painkillers came after people had arranged their controls. They take the nearest gap, and never push a saved layout aside.
function gap(x, y, b, bounds, placed) {
  const free = (px, py) => px >= bounds.left + b.width / 2 && px <= bounds.right - b.width / 2 && py >= bounds.top + bounds.height * .45 && py <= bounds.bottom - b.height / 2
    && placed.every((q) => Math.abs(q.x - px) >= (q.w + b.width) / 2 + 2 || Math.abs(q.y - py) >= (q.h + b.height) / 2 + 2);
  if (free(x, y)) return [x, y];
  for (let r = 6; r < bounds.width; r += 6) for (let i = 0; i < 24; i++) {
    const px = x + Math.cos(i * Math.PI / 12) * r, py = y - Math.sin(i * Math.PI / 12) * r;
    if (free(px, py)) return [px, py];
  }
  return [x, y];
}

// Measure the standard CSS layout at this screen size. Store only moved controls,
// relative to the safe area, so untouched groups keep their spacing after rotation.
function position(panel, layout) {
  const bounds = panel.getBoundingClientRect();
  if (!bounds.width || !bounds.height) return false;
  // The one that looks for a gap comes last, when the others have their places.
  const loose = (el) => nameOf(el) === 'tc-pills' && !layout.points['tc-pills'];
  const buttons = Array.from(panel.querySelectorAll('button')).sort((a, b) => loose(a) - loose(b));
  // Buttons that come and go are measured as if they were there.
  const coming = [...panel.querySelectorAll('.tc-use, .tc-point, .tc-pills')], hidden = coming.map(el => el.hidden);
  for (const el of coming) el.hidden = false;
  panel.style.opacity = layout.opacity / 100;
  panel.style.setProperty('--stick-scale', layout.size / 100);
  for (const el of buttons) el.style.translate = '';
  const boxes = buttons.map(el => el.getBoundingClientRect());
  const placed = [];
  let conflict = false;
  buttons.forEach((el, i) => {
    const b = boxes[i], [cx, cy] = center(b), point = layout.points[nameOf(el)];
    let x = point ? bounds.left + point[0] * bounds.width : cx;
    let y = point ? bounds.top + point[1] * bounds.height : cy;
    if (layout.mirror) x = bounds.right - (x - bounds.left);
    x = clamp(x, bounds.left + b.width / 2, bounds.right - b.width / 2);
    y = clamp(y, bounds.top + 56 + b.height / 2, bounds.bottom - b.height / 2);
    if (loose(el)) [x, y] = gap(x, y, b, bounds, placed);
    el.style.translate = (x - cx) + 'px ' + (y - cy) + 'px';
    el.classList.remove('collision');
    for (const q of placed) {
      if (Math.abs(q.x - x) < (q.w + b.width) / 2 - 3 && Math.abs(q.y - y) < (q.h + b.height) / 2 - 3) {
        q.el.classList.add('collision'); el.classList.add('collision'); conflict = true;
      }
    }
    placed.push({ el, x, y, w: b.width, h: b.height });
  });
  coming.forEach((el, i) => { el.hidden = hidden[i]; });
  return conflict;
}

export function controlLayout(controls, game) {
  let current = readLayout(globalThis.localStorage?.getItem(key));
  let editor = null;
  function apply() {
    if (controls.hidden || !controls.querySelectorAll) return;
    // A saved layout from a different aspect ratio must never trap the Menu button.
    if (position(controls, current)) position(controls, { ...defaults(), opacity: current.opacity, mirror: current.mirror });
  }
  function close() {
    editor?.remove(); editor = null;
  }
  function open() {
    if (editor) return;
    let draft = readLayout(JSON.stringify(current)), drag = null;
    // Clones have no raid handlers. Editing never issues movement or fire commands.
    const preview = controls.cloneNode(true);
    preview.hidden = false;
    for (const b of preview.querySelectorAll('button')) {
      b.hidden = b.disabled = false;
      b.classList.remove('needs-ammo', 'held', 'firing');
      b.removeAttribute('aria-pressed');
    }
    preview.querySelector('.tc-use').textContent = 'Search';
    const message = h('div.layout-note', { role: 'status' });
    const save = h('button.layout-save', { onclick: () => {
      if (drag || save.disabled) return;
      current = draft;
      try { localStorage.setItem(key, JSON.stringify(draft)); }
      catch { message.textContent = 'Storage unavailable. Settings apply to this session.'; apply(); return; }
      close(); apply();
    } }, 'Save');
    const sliders = {};
    const slider = (prop, text, min, max) => {
      const value = h('span');
      const input = h('input', { type: 'range', min, max, step: 5, 'aria-label': text,
        oninput: () => { draft[prop] = Number(input.value); refresh(); } });
      sliders[prop] = { input, value };
      return h('label', {}, text, value, input);
    };
    const mirror = h('button', { onclick: () => { draft.mirror = !draft.mirror; refresh(); } }, 'Mirror');
    const reset = h('button', { onclick: () => { draft = defaults(); refresh(); } }, 'Reset');
    const bar = h('div.layout-bar', {}, h('strong', {}, 'Controls'), slider('size', 'Sticks', 80, 120),
      slider('opacity', 'Opacity', 45, 100), mirror, reset, h('button', { onclick: close }, 'Cancel'), save);
    function refresh() {
      for (const [prop, s] of Object.entries(sliders)) {
        s.value.textContent = draft[prop] + '%'; s.input.value = draft[prop];
      }
      mirror.setAttribute('aria-pressed', String(draft.mirror));
      save.disabled = position(preview, draft);
      message.textContent = save.disabled ? 'Move the red controls apart' :
        game.mode === 'raid' ? 'Drag controls to move them · Raid still running' : 'Drag any control to move it';
    }
    preview.onpointerdown = e => {
      const b = e.target.closest('button');
      if (!b || drag || e.button !== 0) return;
      e.preventDefault(); b.setPointerCapture(e.pointerId);
      const [x, y] = center(b.getBoundingClientRect());
      drag = { id: e.pointerId, b, dx: x - e.clientX, dy: y - e.clientY };
      b.classList.add('moving');
    };
    preview.onpointermove = e => {
      if (drag?.id !== e.pointerId) return;
      const area = preview.getBoundingClientRect();
      const x = (e.clientX + drag.dx - area.left) / area.width;
      const y = (e.clientY + drag.dy - area.top) / area.height;
      draft.points[nameOf(drag.b)] = [clamp(draft.mirror ? 1 - x : x, 0, 1), clamp(y, 0, 1)];
      refresh();
    };
    preview.onpointerup = preview.onpointercancel = preview.onlostpointercapture = e => {
      if (drag?.id !== e.pointerId) return;
      drag.b.classList.remove('moving'); drag = null;
    };
    editor = h('div.layout-editor', { role: 'dialog', 'aria-label': 'Customize controls', 'aria-modal': 'true' },
      bar, message, preview, h('div.layout-rotate', {}, 'Turn sideways to edit your controls'));
    document.body.append(editor);
    refresh();
    editor.refresh = refresh;
  }
  window.addEventListener('resize', () => { apply(); editor?.refresh(); });
  window.addEventListener('keydown', e => {
    if (!editor) return;
    if (e.code === 'Escape') close();
    e.stopImmediatePropagation();
  }, true);
  return { open, close, apply };
}
