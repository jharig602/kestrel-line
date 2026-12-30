import { h } from './dom.js';

// Four columns, two rows. Every portrait sits beside a visible name.
const seats = ['vessel','ridgeway','marchetti','cousin','halvard','odile','maren','letter'];
export function portrait(id) {
  const i=seats.indexOf(id);
  if(i<0) return null;
  return h('i.contact-art',{'aria-hidden':'true',style:'--col:'+(i%4)+';--row:'+Math.floor(i/4)});
}
