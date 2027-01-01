// Small physical details are shared by the inventory and the relief on the
// floor. All marks live in the original icon texture, including the hardware.
import { magazineBands } from '../ui/lootArt.js';

export function markings(g, d, w, h) {
  const ammo=d.type==='ammo' && /^(38-|45-|50-|10mm-|762x25-|556-|57-|20g-|338-|68-)/.test(d.id);
  if (!(ammo || d.serial || d.label || d.type==='magazine' || d.tag==='tags')) return;
  g.save();
  g.filter='none';
  g.shadowColor='transparent';
  g.scale(w/100,h/100);
  if (d.type==='magazine') magazine(g,d);
  else if (ammo) {
    const [calibre,load]=d.id.split('-');
    const stamp={'38':'.38','45':'.45','50':'.50','10mm':'10mm','762x25':'×25','556':'5.56','57':'5.7','20g':'20ga','338':'.338','300wm':'.300','50bmg':'.50','68':'6.8'}[calibre];
    g.fillStyle=['ball','lead','match','buck'].includes(load)?'#f5ca7b':'#83d6e2';
    g.fillRect(12,32,76,31);
    g.fillStyle='#141e26';g.font='bold 25px monospace';
    g.textAlign='center';g.fillText(stamp,50,56,72);
  } else if (d.tag==='tags') {
    g.globalCompositeOperation='source-atop';
    const local=d.id==='l-scav-tags';
    if(local) {g.fillStyle='rgba(164,89,24,.53)';g.fillRect(0,0,100,100);}
    g.translate(42,64);g.rotate(.45);
    g.fillStyle=local?'#492b17':'#293c49';g.fillRect(-15,-14,30,28);
    g.fillStyle=local?'#ffd091':'#cbe6eb';g.font='bold 24px monospace';
    g.textAlign='center';g.fillText(local?'W':'V',0,8);
  } else {
    const text=d.label || 'EV '+String(d.serial).padStart(2,'0');
    const label=d.serial?'#ffc166':d.eat?.water>30?'#8fe1d1':'#f2dab0';
    // Keep the centre visible, especially on narrow tools. The strip at the
    // bottom uses the same type size for food and workshop supplies.
    const width=Math.max(43,12+text.length*12);
    g.translate(49,76);g.rotate(-.075);
    g.fillStyle='#080f17';g.fillRect(-width/2-2,-14,width+4,30);
    g.fillStyle=label;g.fillRect(-width/2,-13,width,26);
    g.fillStyle='#18242b';g.fillRect(-width/2+2,-11,width-4,22);
    g.fillStyle=label;g.font='900 19px monospace';g.textAlign='center';
    g.fillText(text,0,7,width-8);
  }
  g.restore();
}

function magazine(g,d) {
  const band=magazineBands[d.gunId] || '#acbecc';
  g.save();
  g.globalCompositeOperation='source-atop';
  // Tape follows the shell angle. Leave one bright stripe for identification.
  g.translate(50,54);g.rotate(-.105);
  g.fillStyle='#131d25b8';g.fillRect(-50,-5,100,17);
  g.fillStyle=band;g.fillRect(-50,-4,100,12);
  g.fillStyle='#fffbdf96';g.fillRect(-50,-4,100,1.8);
  if(d.extended || d.reserve) {
    g.fillStyle=d.reserve?'#97f3ed':'#ffac35';
    g.fillRect(-50,d.reserve?-21:14,100,8);
  }
  const light=g.createLinearGradient(-31,0,31,0);
  for(const [t,c] of [[0,'#0712208f'],[.29,'#fff6d94d'],[.52,'#fff3c800'],[1,'#0107179e']])light.addColorStop(t,c);
  g.fillStyle=light;g.fillRect(-60,-54,120,110);
  g.restore();
  if(!d.drum) return;
  g.translate(50,61);
  const circle=(r,c)=>{
    g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.fillStyle=c;g.fill();
  };
  const steel=g.createLinearGradient(-16,-31,16,31);
  for(const [t,c] of [[0,'#d9e3df'],[.22,'#5a7287'],[.57,'#263442'],[1,'#101921']])steel.addColorStop(t,c);
  circle(36,'#0b1015');circle(34,steel);circle(30,'#111d29');circle(28,'#39495a');
  for(let i=0;i<12;i++){
    g.rotate(Math.PI/6);
    g.fillStyle='#162230';g.fillRect(-3,16,6,11);
    g.fillStyle='#99a69f';g.fillRect(-2,22,3,4);
  }
  circle(18,steel);circle(14,'#141c23');circle(11,band);circle(6,'#15202b');circle(3,steel);
}
