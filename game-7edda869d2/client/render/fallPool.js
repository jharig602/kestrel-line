// One shared, softly edged stain. Its visibility, storey, stair offset and
// despawn all follow the corpse root. No mark is attached to a live casualty.
import { THREE as T } from './surface.js';

const seconds = 7;
const outline = new T.BufferGeometry(), points = [], colours = [], triangles = [];
const segments=40;
for(const [r,tint,alpha] of [[.01,0x210f0e,.95],[.63,0x3b100e,.91],[.93,0x601916,.76],[1,0x491813,0]]){
  const colour=new T.Color(tint);
  for(let i=0;i<segments;i++){
    const a=i*2*Math.PI/segments;
    const k=r*(.95+.065*Math.sin(3*a)+.086*Math.cos(5*a)+.048*Math.sin(9*a)+.027*Math.sin(17*a));
    const j=points.length/3, next=j+(i===segments-1?1-segments:1);
    points.push(k*Math.cos(a),0,k*Math.sin(a));
    colours.push(colour.r,colour.g,colour.b,alpha);
    if(j>=segments)triangles.push(j-segments,next-segments,j,j,next-segments,next);
  }
}
outline.setAttribute('position',new T.Float32BufferAttribute(points,3));
outline.setAttribute('color',new T.Float32BufferAttribute(colours,4));
outline.setIndex(triangles);
const stain=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,
  depthTest:true,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});

export function fallPool(p,dt){
  const a=p.at;
  if(a?.alive!==false || !a.fallPlan || p.fall<.64)return;
  const plan=a.fallPlan;
  if(!p.pool){
    p.pool=new T.Mesh(outline,stain);
    p.pool.name='Settled stain';
    p.pool.userData.age=a.settled?seconds:0;
    p.root.add(p.pool);
  }
  const m=p.pool;
  const age=m.userData.age=Math.min(seconds,m.userData.age+Math.max(0,dt));
  const eased=Math.sqrt(age/seconds);
  const span=(.13+.87*eased)*(plan.constrained?.63:1);
  const angle=plan.angle-a.aim, cos=Math.cos(angle), sin=Math.sin(angle);
  const along=plan.shift+.31-.1*plan.compact, across=(plan.lateral||0)-plan.side*.075;
  const sx=p.root.scale.x,sy=p.root.scale.y,grade=Math.tan(plan.slope||0);
  m.position.set((cos*along-sin*across)/sx,(.014+along*grade)/sy,(sin*along+cos*across)/sx);
  m.rotation.set(0,-angle,Math.atan(grade*sx/sy),'YXZ');
  m.scale.set(.64*span/sx,1,.43*span/sx);
}
