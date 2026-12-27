import { h } from './dom.js';
import { toggled, setToggle } from '../movement.js';

export function movementPanel(onChange) {
  const devices = ['keyboard', 'touch', 'controller'];
  const info = h('p');
  const update = () => {
    info.textContent = toggled('touch','sprint')
      ? 'Touch sprint · Push Move to the rim to start running. Ease inward and push out again to walk. Release to stop.'
      : 'Touch sprint · Hold Move at the rim to run. Ease inward to walk.';
  };
  update();
  const mode = (device, action) => {
    const b = h('button', {type:'button', onclick:()=>{
      setToggle(device,action,!toggled(device,action));
      onChange?.(); draw(); update();
    }});
    function draw() {
      const on = toggled(device,action);
      b.textContent = on ? 'Toggle' : 'Hold';
      b.setAttribute('aria-label', device+' '+action+' · '+b.textContent);
      b.setAttribute('aria-pressed', String(on));
    }
    draw();
    return b;
  };
  return h('section.move-prefs',{},h('h3',{},'Movement'),
    h('div.move-modes',{},h('span'),['Keyboard','Touch','Controller'].map(d=>h('small',{},d)),
      ['Crouch','Prone','Sprint'].map(name=>[h('b',{},name),devices.map(device=>mode(device,name.toLowerCase()))])),
    info, h('p',{},'Hold keeps the action on while pressed. Toggle switches it on or off with a tap.'));
}
