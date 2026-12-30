// Preferences belong to this device. Unset actions keep their original behaviour.
const key = 'kestrel.movement.1';
const defaults = {
  keyboard: { crouch:false, prone:false, sprint:false },
  touch: { crouch:true, prone:true, sprint:false },
  controller: { crouch:true, prone:true, sprint:true },
};
let saved = {};
try { saved = JSON.parse(localStorage.getItem(key)) || {}; } catch {}
export function toggled(device, action) {
  const mode = saved[device]?.[action];
  return typeof mode === 'boolean' ? mode : defaults[device][action];
}
export function setToggle(device, action, value) {
  saved = {...saved, [device]: {...saved[device], [action]:value}};
  try { localStorage.setItem(key, JSON.stringify(saved)); } catch {}
}
