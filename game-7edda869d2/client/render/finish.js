import {traceWear} from './leftBehind.js';
import {interiorFloor} from './interiorFloor.js';
import {makeRng} from '../../shared/core/rng.js';
import {clipRoads} from './roadLayout.js';
// Fine detail is baked once into the existing terrain textures. No extra
// render targets, image downloads or per-frame geometry for mobile devices.
export const districts = {
  checkpoint:['#35616b','#dbbc75','CP'], freight:['#894730','#f0bc54','FY'],
  garrison:['#5b2f35','#e2d3a8','HG'], mill:['#33625e','#dcad68','ML'], blackpine:['#48543b','#d8c395','BP'],
  resort:['#6b3437','#ddbc80','KH'], relay:['#465975','#b6d8d9','SR'],
  tunnels:['#45494c','#e39b46','TC'], quarry:['#7e4128','#e5bd7a','RQ']
};
export function finishFloor(g,map,z,P,wall,at,open,random) {
  const [ink,trim,code]=districts[map.id]||districts.checkpoint;
  const f=map.floors[z], r=random;
  g.save();g.scale(P,P);
  const rect=(color,x,y,w,h)=>{g.fillStyle=color;g.fillRect(x,y,w,h);};
  const frame=(color,t,x,y,w,h)=>{g.lineWidth=t;g.strokeStyle=color;g.strokeRect(x,y,w,h);};
  // Scattered grit along solid edges.
  for(let y=1;y<f.h-1;y++) for(let x=1;x<f.w-1;x++) {
    if(wall(x,y)!==open)continue;
    const north=wall(x,y-1)!==open,west=wall(x-1,y)!==open;
    const south=wall(x,y+1)!==open,east=wall(x+1,y)!==open;
    if(!(north||west||south||east))continue;
    for(const edge of [0,1,2,3]) {
      if(!(edge===0?north:edge===1?east:edge===2?south:west))continue;
      g.save();g.translate(x+.5,y+.5);g.rotate(edge*Math.PI/2);
      if(r()<.21)for(let j=0;j<6;j++)rect(j%2?'#27272366':'#baa58054',r()-.5,r()*.43-.46,.04+r()*.11,.09);
      g.restore();
    }
  }
  interiorFloor(g,map,z,wall,at,open);
  // Runners, terrazzo mosaics and numbered loading bays follow room bounds.
  // Only paint the interior of an uninterrupted patch of finished floor.
  for(const q of map.zones) {
    if((q.z||0)!==z || q.openAir || !q.name) continue;
    const cx=Math.floor((q.x0+q.x1+1)/2),cy=Math.floor((q.y0+q.y1+1)/2);
    const surface=at(cx,cy);
    if(!['wood','tile','metal'].includes(surface))continue;
    const w=Math.min(4,Math.floor((q.x1-q.x0-2)*.5)),h=Math.min(3,Math.floor((q.y1-q.y0-2)*.5));
    if(w<2||h<2)continue;
    let free=true;
    for(let i=-w;i<w;i++)for(let j=-h;j<h;j++)if(at(cx+i,cy+j)!==surface || wall(cx+i,cy+j)!==open)free=false;
    if(!free)continue;
    g.save();g.translate(cx,cy);
    if(surface==='wood') {
      if(h>w)g.rotate(Math.PI/2);
      const u=Math.max(w,h)-.36,v=Math.min(w,h)*.53;
      rect('#0a101888',-u+.07,-v+.12,u*2,v*2);
      rect(ink+'e0',-u,-v,u*2,v*2);
      frame(trim+'df',.09,-u+.12,-v+.12,2*u-.24,2*v-.24);
      frame('#241d21ae',.14,-u+.27,-v+.27,2*u-.54,2*v-.54);
      for(let i=-1;i<=1;i++) {
        g.save();g.translate(i*u*.51,0);g.rotate(Math.PI*.25);
        const d=i?.48:.7;
        frame(trim+'c9',.1,-d/2,-d/2,d,d);rect('#211d24af',-.12,-.12,.24,.24);g.restore();
      }
      for(let i=-v;i<v;i+=.14)for(const sign of [-1,1])rect(trim+'aa',sign*u,i,.16*sign,.06);
    } else if(surface==='tile') {
      const radius=Math.min(1.8,h*.75,w*.75);
      for(let i=0;i<16;i++){
        g.rotate(Math.PI/8);
        rect(i%2?ink+'ac':trim+'9a',radius*.83,-.13,radius*.16,.26);
        if(i%4===0)rect(ink+'bc',.23,-.10,radius*.53,.2);
      }
      g.fillStyle=ink+'c0';g.font='bold .55px sans-serif';g.textAlign='center';g.fillText(code,0,.16);
    } else {
      frame(trim+'a9',.11,-w+.3,-h+.3,w*2-.6,h*2-.6);
      for(const s of [-1,1]) {
        rect('#121b23aa',-w+.3,s*(h-.48)-.16,w*2-.6,.32);
        g.save();g.translate(0,s*(h-.48));g.transform(1,0,.74,1,0,0);
        for(let i=-w+.48;i<w-.58;i+=.44)rect(trim+'cc',i,-.16,.2,.32);
        g.restore();
      }
      g.fillStyle='#ddd1ac8f';g.font='bold 1.1px monospace';g.textAlign='center';
      g.fillText(code+' '+String((cx*17+cy)%99).padStart(2,'0'),0,.35);
    }
    for(let i=0;i<55;i++)rect(i%2?'#0d141b29':'#b5a48421',r()*2*w-w,r()*2*h-h,.15+r()*.5,.08);
    g.restore();
  }
  traceWear(g,map,z);
  g.restore();
}

// Only road vehicles and the two rubber-tyred lift trucks in sites.js.
// The motor flag also selects tank, pump, tower and railcar models.
const tyreVehicles=new Set(['pickup','sedan','saloon','wreck','tow','semi','van','forklift','hoist']);
const legacyScuffs=new Set(['pickup','saloon','wreck','tow','forklift','mixer','excavator']);

// Tyre scuffs are fixed wear. Object shadows come from the light.
export function tyreMarks(g,map,z,P,random){
  g.save();g.scale(P,P);if(!z)clipRoads(g,map);
  for(const f of map.fittings||[]){
    if((f.z||0)!==z)continue;
    // Each old pair consumed 36 opacities and nine reserve draws.
    // Keep the stream aligned, even when suppressing a spurious pair.
    const legacy=f.motor||legacyScuffs.has(f.kind);
    if(!tyreVehicles.has(f.kind)){
      if(legacy)for(let i=0;i<45;i++)random();
      continue;
    }
    const next=legacy?random:makeRng(f.x*65537+f.y*197+z).next;
    const l=Math.max(f.w,f.h),w=Math.min(f.w,f.h);
    g.save();g.translate(f.x+f.w/2,f.y+f.h/2);
    if(f.h>f.w)g.rotate(Math.PI/2);
    if(f.rev)g.rotate(Math.PI);
    // A pair of intermittent tracks, feathered where the tyres lifted.
    for(const side of [-1,1]){
      const v=side*(w*.5-.17);
      for(let j=0;j<18;j++){
        const u=-l*.34-.18*j;
        const y=v+Math.sin(j*.13)*.11;
        g.fillStyle=j%2?'#181a1dc4':'#2f2d28c4';
        g.globalAlpha=(1-j/19)*(.25+.32*next());
        g.fillRect(u,y-.111,.167,.218);
        g.fillRect(u,y-.148,.061,.268);
      }
      g.globalAlpha=1;
    }
    // Keep the next vehicle’s tyre marks stable across art revisions.
    for(let i=0;i<9;i++)next();
    g.restore();
  }
  g.restore();
}
