import {makeRng} from '../../shared/core/rng.js';
import {MAT} from '../../shared/sim/materials.js';
import {DECK} from '../../shared/sim/deck.js';
import {fixtures} from '../../shared/world/controls.js';
import {indoors} from '../../shared/world/floors.js';
import {THREE} from './surface.js';

// Small still lifes anchored to a fitting. Use only permanent room data:
// nothing moves when a door closes or a player takes an item.
const kinds={
  jacket:['bunk','bed','sofa','ward','waiting','chair','lockers','berth','ski'],
  forms:['desk','screen','chart','writing','sorting','scale','radio','guestDesk','timetable','interview'],
  carton:['rack','parts','stock','books','mess','counter','stove','meal','tools'],
  belt:['machine','roller','cables','loom','valves','breakers','console','wheel','mould']
};
const scenes=new Map(Object.entries(kinds).flatMap(([name,items])=>items.map(i=>[i,name])));
const plans=new WeakMap();
export function roomTraces(level,z){
  const map=level.baseMap||level, floor=map.floors[z];
  if(!map.land?.entries||!floor||!map.fittings)return [];
  if(plans.has(floor))return plans.get(floor);
  const spots=[],blocked=new Set(),uses=new Map(),{w,deck,walls}=floor;
  const rooms=new Map(map.zones.filter(q=>(q.z||0)===z&&!q.openAir&&q.name).map(q=>[q.id,q]));
  for(const door of fixtures(map).doors)if(door.z===z)
    for(const i of door.gap)for(const offset of [0,1,-1,w,-w])blocked.add(i+offset);
  for(const p of [...map.containers,...map.extracts,...map.posts,...map.spawns]){
    if((p.z||0)===z)blocked.add(Math.floor(p.x)+w*Math.floor(p.y));
  }
  for(const f of map.fittings)if((f.z||0)===z){
    for(let y=f.y;y<f.y+f.h;y++)for(let x=f.x;x<f.x+f.w;x++)blocked.add(y*w+x);
  }
  for(const f of map.fittings){
    if((f.z||0)!==z)continue;
    const q=rooms.get(f.venue), kind=f.model||f.kind;
    const scene=f.venue==='print'&&kind==='machine'?'forms':scenes.get(kind);
    if(!q||!scene||f.venue==='cinema')continue;
    const n=uses.get(q)||0;
    if(n>=((q.x1-q.x0)*(q.y1-q.y0)>180?2:1))continue;
    const seed=Math.imul(7307+f.x,73856093)^Math.imul(f.y+1,19349663)^map.w^(z<<16);
    const r=makeRng(seed).next;
    if(r()>(n?.28:.53))continue;
    const vertical=f.h>f.w, index=Math.floor(r()*Math.max(f.w,f.h));
    const side=r()<.7?1:-1;
    for(const s of [side,-side]){
      const x=f.x+(vertical?(s>0?-1:f.w):index),y=f.y+(vertical?index:(s>0?f.h:-1));
      const i=y*w+x;
      if(x<=q.x0||y<=q.y0||x>=q.x1||y>=q.y1||blocked.has(i)||
         walls.cells[i]!==MAT.OPEN||deck[i]!==DECK.SOLID||!indoors(floor,x,y,w))continue;
      if([1,-1,w,-w].some(k=>deck[i+k]===DECK.STAIR_UP||deck[i+k]===DECK.STAIR_DOWN))continue;
      const angle=(vertical?Math.PI/2:0)+(s<0?Math.PI:0)+(r()-.5)*.43;
      spots.push({x:x+.5,y:y+.5,angle,scene,seed});
      uses.set(q,n+1);
      for(let j=-2;j<=2;j++)for(let k=-2;k<=2;k++)blocked.add(i+j*w+k);
      break;
    }
  }
  plans.set(floor,spots);
  return spots;
}

// These marks follow the existing lit floor texture. The scoured arc
// behind a thrown drive belt and the bleed from wet ink are persistent.
export function traceWear(g,map,z){
  for(const {x,y,angle,scene,seed} of roomTraces(map,z)){
    const r=makeRng(seed).next;
    g.save();g.translate(x,y);g.rotate(angle);
    const halo=g.createRadialGradient(0,0,.08,0,0,.46);
    const stain=scene==='forms'?'#1a2933':scene==='belt'?'#3c2111':'#231b14';
    halo.addColorStop(0,stain+'9c');halo.addColorStop(.65,stain+'58');halo.addColorStop(1,stain+'00');
    g.fillStyle=halo;g.fillRect(-.46,-.46,.92,.92);
    if(scene==='belt'){
      for(let j=0;j<4;j++){
        g.beginPath();g.arc(0,-.04,.32+r()*.09,j*1.38,j*1.38+.7);
        g.strokeStyle=j%2?'#c7834970':'#40200fa0';g.lineWidth=.035;g.stroke();
      }
    }
    for(let j=0;j<14;j++){
      g.save();g.translate((r()-.5)*.68,(r()-.5)*.7);g.rotate(r()*6.28);
      g.fillStyle=scene==='carton'?'#b38548bd':scene==='forms'&&j%3?'#b6ad9698':stain+'98';
      g.fillRect(-.032,-.015,.04+r()*.072,.025+r()*.05);g.restore();
    }
    g.restore();
  }
}

// Bent edges and folds, low enough to step over. All share the existing
// static prop batch and use its lighting, depth, fog and visibility.
export function traceProps(b,map,z){
  const uv=[[0,1],[0,0],[1,0],[1,1]], colour=new THREE.Color();
  const cross=new THREE.Vector3(),edge=new THREE.Vector3(),origin=new THREE.Vector3();
  for(const {x,y,angle,scene,seed} of roomTraces(map,z)){
    const rng=makeRng(seed),cs=Math.cos(angle),sn=Math.sin(angle),flip=rng.pick([-1,1]);
    const pt=([u,v,h])=>[x+cs*u-sn*v,.012+h,y+sn*u+cs*v];
    const face=(a,d,e,f,c,gain=1)=>{
      const p=[a,d,e,f].map(pt);
      cross.fromArray(p[1]).sub(origin.fromArray(p[0]));
      cross.cross(edge.fromArray(p[2]).sub(origin)).normalize();
      if(cross.y<0){p.reverse();cross.negate();}
      const rgb=colour.set(c).multiplyScalar(gain).toArray();
      b.quad(...p,cross.toArray(),uv,rgb);
    };
    const strip=(rows,c)=>{
      for(let j=1;j<rows.length;j++){
        const [a,d]=rows[j-1],[f,e]=rows[j];
        face(a,d,e,f,Array.isArray(c)?c[j-1]:c,rng.range(.81,1.04));
      }
    };
    if(scene==='forms'){
      // Carbon copies still attached to the continuous printer feed.
      const paper=rng.pick(['#cdbf9d','#bdc1b7','#c6b595']);
      const fold=[.006,.058,.012,.091,.023,.035,.001];
      const rows=fold.map((h,j)=>{
        const u=.052*flip*Math.sin(j*.8),v=-.36+j*.118;
        return [[u-.165,v,h],[u+.165,v+.021,h]];
      });
      strip(rows,paper);
      for(let j=1;j<rows.length;j++){
        const [a,d]=rows[j-1],[f,e]=rows[j];
        const p=(u,v)=>[0,1,2].map(k=>(1-v)*(a[k]*(1-u)+d[k]*u)+v*(f[k]*(1-u)+e[k]*u)+(k===2?.003:0));
        face(p(.12,.19),p(.12,.45),p(.82,.45),p(.82,.19),j%3?'#797d74':'#4d6a78');
      }
    }else if(scene==='carton'){
      // A split, flattened carton with one crushed flap and packing tape.
      const kraft=rng.pick(['#97683d','#ac8659','#8c7353']);
      strip([[-.39,.006],[-.23,.095],[.13,.004],[.34,.042],[.39,.005]]
        .map(([u,h])=>[[u,-.225,h],[u,.21,h]]),kraft);
      for(const s of [-1,1]){
        const lip=s>0?.21:-.225;
        face([-.23,lip,.095],[.13,lip,.004],[.15,.34*s,.005],[-.16,.37*s,.017],kraft,.72);
      }
      face([-.21,-.03,.094],[.13,-.03,.011],[.13,.035,.011],[-.21,.035,.094],'#d3af73');
    }else if(scene==='belt'){
      const phase=rng.range(0,6.28);
      const belt=Array.from({length:21},(_,i)=>{
        const a=i*.306+phase,u=Math.cos(a),v=Math.sin(a);
        const point=r=>[u*(r+.055*Math.sin(a*3)),v*r*.83,.008+.024*(1+Math.sin(3*a))];
        return [point(.25),point(.319)];
      });
      strip(belt,'#272627');
      strip(belt.map(([p])=>[p,[p[0]*.94,p[1]*.94,p[2]+.008]]),'#9e7450');
    }else{
      // Empty work coat, one sleeve doubled back and a worn safety band.
      const coat=rng.pick(['#9a5429','#385865','#68634b','#85602f']);
      const hem=rng.pick(['#b9ab72','#ad9f74','#a19366']);
      const widths=[.115,.231,.212,.198,.208,.187];
      const grid=widths.map((w,j)=>Array.from({length:7},(_,i)=>{
        const u=(i-3)/3;
        return [u*w+.032*Math.sin(j)*flip,-.32+j*.126+.018*Math.cos(i*3),
          .006+(1-u*u)*(.033+.049*Math.sin(i*2.4+j*.6)**2)+rng.range(0,.016)];
      }));
      for(let i=0;i<6;i++)strip(grid.map(row=>[row[i],row[i+1]]),[coat,coat,coat,hem,coat]);
      for(const s of [-1,1]){
        const cuff=s===flip?.24:.37,k=s===1?6:0;
        // Stitch the top edge directly to the body so it casts one shadow.
        const shoulder=[s*.321,-.205,.056], elbow=[s*.391,-.022,.045];
        face(grid[0][k],grid[1][k],shoulder,[s*.24,-.29,.026],coat);
        face(grid[1][k],grid[2][k],elbow,shoulder,coat,.79);
        strip([[grid[2][k],elbow],[[s*(cuff-.116),.098,.049],[s*(cuff+.02),.136,.026]],
          [[s*(cuff-.123),.133,.051],[s*cuff,.172,.022]],
          [[s*(cuff-.121),.17,.041],[s*(cuff-.016),.208,.012]]],[coat,hem,coat]);
      }
      face([-.083,-.27,.09],[.021,-.154,.105],[.088,-.284,.097],[0,-.333,.08],'#272f2f');
    }
  }
}
