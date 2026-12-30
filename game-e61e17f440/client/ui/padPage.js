/** The controller page: what is plugged in, what is being pressed, and which button does what. */
import { h } from './dom.js';
import { cap, capOf } from './padGlyph.js';
import { JOBS, MENU, NAMES, jobsOf, bind, resetPad, buttonName, padName, styleOf, setting, setSetting, isSteamPad } from '../padmap.js';
import { connectSteamPad, steamPadSupported } from '../steampad.js';
import { onDeck } from '../deck.js';
import { strengths } from '../aimAssist.js';

const MENU_SAYS = [['press', 'Click. Hold it and move to drag'], ['back', 'Back'], ['quick', 'Send something across'], ['turn', 'What else can be done, or turn what you are dragging'], ['next', 'Next page, or take all'], ['partNext', 'Next part of the page, or the next open box'], ['partPrev', 'Part before'], ['prev', 'Page before']];
const NAME = { auto: 'By controller', xbox: 'Xbox', playstation: 'PlayStation', steam: 'Steam', nintendo: 'Switch' };

const FACES = { xbox: ['A', 'B', 'X', 'Y'], playstation: ['✕', '○', '□', '△'], steam: ['A', 'L1', 'L4', '•••'], nintendo: ['B', 'A', 'ZL', '+'] };

export function padPage({ pad, help, setHelp, done }) {
  const screen = h('div.modal.padpage'), card = h('div.card'); let note = '', waiting = null, timer = 0;
  const gp = () => pad.last() || pad.list()[0]?.gp || null;
  const names = (job) => jobsOf(gp())[job].filter((b) => b < 17 || isSteamPad(gp()) || b === 17 && /054c|dualsense|dualshock/i.test(gp()?.id || '')).map((b) => capOf(gp(), b)).flatMap((c, i) => (i ? [' or ', c] : [c]));
  const caps = (job) => { const all = names(job); return all.length ? all : [capOf(gp(), jobsOf(gp())[job][0])]; };
  const pressed = h('b.pad-now');
  const pick = (text, k, list, say) => h('label.pad-pick', {}, text, h('button.small', { onclick: () => { setSetting(k, list[(list.indexOf(setting(k)) + 1) % list.length]); draw(); } }, say(setting(k))));
  function draw() {
    const g = gp(), at = card.scrollTop;
    card.replaceChildren(h('h3', {}, 'Controller'),
      h('p.pad-who', {}, g ? padName(g) : 'Nothing connected. Plug one in, or pair it with Bluetooth, and press a button on it.', ' ', pressed),
      onDeck ? !g && h('div.pad-steam.deck', {}, h('p', {}, 'On a Steam Deck the browser only sees the controls if Steam started it:'), h('ol', {},
        ['In Desktop Mode, right-click Chrome in the start menu and choose Add to Steam.', 'Still there, open Konsole and enter this once:', 'In Steam, open Chrome\'s controller settings and choose Gamepad With Mouse Trackpad.', 'Start Chrome from Steam, open this page and press A.']
          .map((t, i) => h('li', {}, t, i === 1 && h('code', {}, 'flatpak override --user --filesystem=/run/udev:ro com.google.Chrome'))))) : steamPadSupported() && h('div.pad-steam', {}, h('button.small', { onclick: async () => { const r = await connectSteamPad(); note = { connected: 'Connected. Press a button on it.', refused: 'Nothing was picked.', busy: 'Something else is using it. Close Steam and try again.', unsupported: 'This browser cannot do that. Chrome and Edge can.' }[r]; draw(); } }, 'Connect a Steam Controller'),
        h('span', {}, note || 'Only a Steam Controller needs this, and only once. Use the mouse: the browser asks which one.')),
      h('div.pad-cols', {}, h('div', {}, h('div.lab', {}, 'In a raid'), h('p.hint', {}, 'Left stick walks: gently is quiet. Right stick aims. So does a mouse, or the right pad of a Steam Deck.'),
        JOBS.map((j) => h(`button.pad-row${waiting === j.id ? '.waiting' : ''}`, { disabled: !g, title: 'Change it', onclick: () => ask(j.id) }, h('span', {}, j.label), h('span.pad-caps', {}, waiting === j.id ? h('kbd', {}, 'Press one') : caps(j.id))))),
      h('div', {}, h('div.lab', {}, 'On a menu'), h('p.hint', {}, 'Left stick moves the pointer, D-pad jumps, right stick scrolls.'),
        MENU_SAYS.map(([k, t]) => h('div.pad-says', {}, h('span', {}, t), capOf(g, MENU[k][0]))),
        h('div.lab', {}, 'How it feels'),
        h('label.pad-pick', {}, 'Aim assist', h('button.small', { onclick: () => { const l = Object.keys(strengths); setHelp(l[(l.indexOf(help()) + 1) % l.length]); draw(); } }, help())),
        pick('Look where you walk', 'face', [true, false], (v) => (v ? 'On' : 'Off')), pick('Shake', 'rumble', [true, false], (v) => (v ? 'On' : 'Off')),
        h('div.lab', {}, 'Button icons'),
        h('div.pad-styles', { role: 'group', 'aria-label': 'Button icons' }, NAMES.map((n) => h(`button.small${setting('names') === n ? '.on' : ''}`, { 'aria-pressed': setting('names') === n, onclick: () => { setSetting('names', n); draw(); } }, NAME[n],
          h('span.pad-caps', {}, (n === 'auto' ? [0, 1, 2, 3].map((i) => capOf(g, i)) : FACES[n].map((b) => cap(b, n))))))),
        h('p.hint', {}, 'Steam shows every controller to the game as an Xbox one. If yours is not, pick it here.'),
        h('button.small', { disabled: !g, onclick: () => { resetPad(g); draw(); } }, 'Put the buttons back'))),
      h('button.x', { onclick: shut }, 'Close'));
    card.scrollTop = at;
  }
  function ask(job) {
    waiting = job; draw();
    pad.capture((by, button) => { waiting = null; if (by && button < 12 || by && button > 11 && button !== 16) bind(by, job, button); draw(); });
  }
  const esc = (e) => { if (e.code === 'Escape' && !document.querySelector('.menu')) { e.stopImmediatePropagation(); e.preventDefault(); shut(); } };
  window.addEventListener('keydown', esc, true);
  function shut() { clearInterval(timer); window.removeEventListener('keydown', esc, true); screen.remove(); done?.(); }
  timer = setInterval(() => { const g = gp(), t = g ? styleOf(g) + pad.down().join() : ''; if (pressed.dataset.says !== t) { pressed.dataset.says = t; pressed.replaceChildren(...(g ? pad.down().map((b) => capOf(g, b)) : [])); } if (g !== draw.gp) { draw.gp = g; draw(); } }, 80);
  draw.gp = gp(); draw(); screen.append(card); return screen;
}
