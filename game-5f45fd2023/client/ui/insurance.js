import { h } from './dom.js';

// The profile lists individual policies. A bag or gun never confers its status on its contents.
export function isInsured(profile, item) {
  return item?.uid != null && !!profile?.insured?.includes(item.uid);
}

export function insuranceMark() {
  return h('i.insurance-mark', {
    role: 'img', 'aria-label': 'Insured', title: 'Insured until lost · Marchetti'
  });
}
