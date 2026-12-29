// Local games award display pieces only. No money, XP or inventory changes.
export const games = [
  {id:'precision', name:'Deadeye', rule:'Score 40 points in 10 shots. Aim for the centre.', goal:40, max:100, prize:'Brass cup'},
  {id:'lights', name:'Switchback', rule:'Hit 6 lit plates in 20 seconds. First shot starts the clock.', goal:6, max:600, prize:'Range pennants'},
  {id:'drive', name:'Night Shift', rule:'Collect 5 crates. Dodge barricades with 3 lives.', goal:5, max:24, prize:'Neon mountain sign'}
];
export const visiblePrize = (p,id) => {
  const game=games.find(g=>g.id===id);
  return !!game && p.pastimes?.[id]?.best>=game.goal && !p.pastimes[id].hidden;
};
export function records(data) {
  const out={};
  for(const {id,max} of games) {
    const entry=data?.[id];
    if(Number.isInteger(entry?.best) && entry.best>=0 && entry.best<=max)
      out[id]={best:entry.best,hidden:entry.hidden===true};
  }
  return out;
}
export function gameRecord(p,{id,score,hidden}) {
  const game=games.find(g=>g.id===id);
  if(!game) return 'Unknown game';
  const previous=p.pastimes[id];
  if(typeof hidden==='boolean') {
    if(!(previous?.best>=game.goal)) return 'Win this decoration first';
    previous.hidden=hidden;
  } else {
    if(!Number.isInteger(score)||score<0||score>game.max) return 'Invalid score';
    if(!previous || score>previous.best) p.pastimes[id]={best:score,hidden:previous?.hidden || false};
  }
  return null;
}
