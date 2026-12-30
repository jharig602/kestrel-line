/**
 * Makes bodies on a second thread. Sculpting one takes 50 ms on a fast computer and several times that on a
 * phone, and it used to happen in the middle of a picture, every time somebody came into view.
 *
 * In: { key, look, me }. Out: { key, ...what shape() returned }. people.js is the other end.
 */
import { shape } from './people.js';

self.onmessage = ({ data }) => {
  const s = shape(data.look, data.me);
  self.postMessage({ key: data.key, ...s }, Object.values(s.arrays).map((a) => a.buffer));
};
