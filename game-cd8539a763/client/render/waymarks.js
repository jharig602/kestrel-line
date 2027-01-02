import { gates } from '../../shared/world/maps/fortifications.js';
import { districts } from './finish.js';
import { makeRng } from '../../shared/core/rng.js';

// Centre, width, length, heading in quarter turns, stencil. These are
// paint on existing roads. They don't change cover, routes or visibility.
const sites = {
  mall:[[50,22,7,20,1,'ARCADES'],[148,22,7,20,1,'GOODS'],[64,135,8,15,1,'TRAM']],
  // Use the arch order for the brass tallies, moving each sign in from the wall.
  garrison:gates.map(([x,y,cross,name])=>cross
    ?[x+(x<100?9.5:-9.5),y,7,13,x<100?1:-1,name]
    :[x,y+(y<68?9:-9),7,13,y<68?2:0,name]),
  checkpoint:[[36,29,9,16,0,'STOP'],[36,54,9,16,0,'SCALES'],[138,56,7,30,0,'BORDER']],
  freight:[[59,34,10,23,1,'FREIGHT'],[84,34,10,21,1,'DIESEL'],[38,89,8,16,1,'SIDINGS']],
  mill:[[88,78,9,17,1,'TOLL'],[116,78,9,17,-1,'TOLL'],[51,79,8,16,1,'MARKET']],
  resort:[[39,42.5,7,14,0,'HOTEL'],[63,46,7,9,0,'SKI'],[41,77,5,16,1,'SPA']],
  quarry:[[96,46,8,28,1,'HAUL'],[94,119,8,28,-1,'SLOW'],[51,82,8,21,0,'BELT 9'],[150,82,8,21,2,'BELT 9']],
  relay:[[51.5,14,8,18,2,'RELAY'],[51.5,65,8,21,0,'RELAY'],[51,92,7,16,0,'RIDGE']],
  tunnels:[[22,23,3.8,17,1,'01'],[43,23,3.8,17,1,'02'],[65,23,3.8,17,1,'03']],
  blackpine:[[144,85,15,14,0,''],[37,112,11,10,1,'']]
};

export function waymarks(g,map,P,wall,at,open,bounds) {
  const forest=map.id==='blackpine';
  const r=makeRng(map.w*31+map.h).next;
  const [ink,trim]=districts[map.id] || districts.checkpoint;
  const bone='#ffefd4b0', stripe=trim+'cf', tar='#161a23c4';
  const rect=(c,x,y,w,h)=>{ g.fillStyle=c; g.fillRect(x,y,w,h); };
  for (const [index,[u,v,w,h,yaw,text]] of (sites[map.id] || []).entries()) {
    const rotated=map.id==='mill'&&map.land;
    const [x,y,turn]=rotated?[v,map.h-u,yaw-1]:[u,v,yaw];
    // Clip at gaps, walls and surface transitions, even if a district changes.
    const rx=(turn%2?h:w)/2, ry=(turn%2?w:h)/2;
    if(bounds && (x+rx<bounds[0] || y+ry<bounds[1] || x-rx>bounds[2] || y-ry>bounds[3]))continue;
    // Local variation must match in the full map and the moving detail window.
    const wear=map.id==='garrison' ? makeRng(731+index*419).next : r;
    g.save();g.scale(P,P);
    g.beginPath();
    for(let j=Math.floor(y-ry);j<y+ry;j++) for(let i=Math.floor(x-rx);i<x+rx;i++)
      if(wall(i,j)===open && at(i,j)===(forest?'snow':'road')) g.rect(i,j,1,1);
    g.clip();g.translate(x,y);g.rotate(turn*Math.PI/2);
    g.beginPath();g.rect(-w/2,-h/2,w,h);g.clip();
    if(forest) {
      // Sawdust, old skids and growth rings left by the logging crews.
      for(let i=0;i<9;i++){
        g.save();g.translate((r()-.5)*w,(r()-.5)*h);g.rotate(r()-.5);
        for(let j=0;j<46;j++)rect(j%3?'#74432572':'#d4a161bb',r()*2-1,r()*3-1.5,.07,.08+r()*.34);
        for(let j=4;j>=0;j--){
          g.beginPath();g.arc(0,0,.09+j*.062,0,Math.PI*2);
          g.fillStyle=j%2?'#ca9767':'#774527';g.fill();
        }
        g.restore();
      }
      g.restore();continue;
    }
    const large=w>6, hotel=map.id==='resort';
    for(const side of [-1,1]) {
      const u=side*(w/2-.3);
      rect(tar,u-.16,-h/2,.32,h);
      rect(stripe,u-.09,-h/2,.18,h);
      for(let v=-h/2+.4;v<h/2;v+=1.1)rect(bone,u-side*.33,v,.11,.63);
      // Recessed iron drains.
      for(const v of [-h*.31,h*.27]){
        const a=u-side*.7;
        rect('#8a9195b8',a-.26,v-.88,.52,1.76);
        rect('#121924',a-.2,v-.82,.4,1.64);
        for(let i=0;i<9;i++)rect('#637183',a-.19,v-.71+i*.17,.38,.065);
      }
      rect('#1516183f',side*w*.19-.2,-h/2,.41,h);
    }
    if(map.id==='garrison'){
      // The same tally as the raised brass bars on each gate. Faded paint
      // and an old stop line avoid creating an artificial glowing HUD marker.
      rect('#3436388c',-w*.39,-1.32,w*.78,2.58);
      rect(stripe,-w*.38,-1.32,w*.76,.085);
      for(let i=0;i<=index;i++)rect(stripe,(i-index/2)*.44-.115,-3.38,.23,1.32);
      for(const s of [-1,1])for(let i=0;i<3;i++) {
        g.save();g.translate(s*(w*.34-.44*i),2.53);g.rotate(.42*s);
        rect(stripe,-.099,-.36,.198,.94);g.restore();
      }
    } else if(large && !hotel) {
      for(let j=0;j<10;j++)rect(bone,(j-5)*(w-1.6)/10+.09,-3.95,(w-1.6)/16,1.72);
      rect(tar,-w/2+.6,-2,w-1.2,.82);
      for(let u=-w/2+.6;u<w/2-1.1;u+=.77) {
        g.save();g.translate(u,-1.95);g.rotate(-.49);
        rect(stripe,0,0,.34,.76);g.restore();
      }
    } else {
      rect(ink+'d6',-w*.39,-1.6,w*.78,3.2);
      for(const v of [-1.5,1.4])rect(stripe,-w*.39,v,w*.78,.1);
    }
    rect(bone,-w*.38,1.59,w*.76,.18);
    g.font='900 32px sans-serif';g.textAlign='center';
    g.save();g.scale(.069,.075);g.fillStyle=bone;g.fillText(text,0,11,w*9.1);g.restore();
    // Scuff the paint in the wheel tracks, independent of the gameplay RNG.
    for(let i=0;i<220;i++)rect(i%4?'#3840486b':'#92826b66',(wear()-.5)*w,wear()*6-4,.045+wear()*.24,.05+wear()*.16);
    g.restore();
  }
}
