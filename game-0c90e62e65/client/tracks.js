// What the host says is on the ground in front of you (server/tracks.js). The renderer draws the list: {x,y,z,dir,kind:'step'|'blood',deep,fade}, fade from 0, fresh, to 1, gone.
const MOST = 400;
export function readTracks(list, m, now) {
  ageTracks(list,now);
  for (const t of list) t.rate = (t.fixed||m.fill) / 1000;
  for (const [kind, x, y, z, dir, deep, fade, fixed] of m.tracks) list.push({ x, y, z, dir, kind: kind ? 'blood' : 'step', deep, fade, fixed, rate: (fixed||m.fill) / 1000, at: now });
  if (list.length > MOST) list.splice(0, list.length - MOST);
  return list;
}
export function ageTracks(list, now) {
  for (let i = list.length - 1; i >= 0; i--) { const t = list[i]; t.fade += (now - t.at) * t.rate; t.at = now; if (t.fade >= 1) list.splice(i, 1); }
  return list;
}
