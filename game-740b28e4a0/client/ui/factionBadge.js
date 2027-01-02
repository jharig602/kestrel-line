import {h} from './dom.js';
// Reduced embroidered profiles. Keep the gaps between jaws, bill and
// throat wide enough to survive the crew strip at phone resolution.
const art={
  Hawk:['#91a8ba','M8 35Q21 9 43 16Q56 18 57 34L50 30L40 30L44 34Q34 34 28 49L18 50L24 40L13 44L21 33Z','M28 21L45 22L40 27Z M16 34L30 27L24 33Z','M46 22Q56 25 56 33L51 29L44 29Z'],
  Viper:['#a0a264','M13 47Q8 25 21 18L42 14L55 21L48 30L24 29Q25 42 46 40L52 44L35 50Z','M32 20L44 21L40 25Z M12 36L21 28L17 36Z','M44 28L50 27L44 39Z M32 28L36 28L34 36Z'],
  Weasel:['#c47a47','M9 46L14 32L19 25C11 11 28 9 30 19L38 18L48 25L56 28L52 35L38 39L33 51L16 51Z','M34 25L42 24L40 29Z M51 27L57 28L54 32Z M19 20Q22 14 26 21Z','M20 50Q27 31 51 33L44 39Q34 40 33 51Z']
};
export function factionBadge(name,size=38){
  const c=h('canvas',{width:128,height:128,title:name,role:'img','aria-label':name,style:'flex:none;width:'+size+'px;height:'+size+'px'});
  const g=c.getContext('2d');
  if(!g||typeof Path2D==='undefined')return c;
  g.scale(2,2);g.beginPath();g.arc(32,32,30,0,Math.PI*2);
  g.fillStyle='#0c1720';g.fill();g.strokeStyle='#c99c62';g.lineWidth=2;g.stroke();
  const [dye,cut,eye,beak]=art[name];
  for(const [shade,path] of [[dye,cut],['#09131d',eye],['#f0dbb4',beak]]){
    g.fillStyle=shade;g.fill(new Path2D(path));
  }
  return c;
}
