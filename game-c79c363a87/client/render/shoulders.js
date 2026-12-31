// All marks here go into the existing static floor atlas, in metres. The
// caller clips room footprints and paints lane markings above these layers.
import {makeRng} from '../../shared/core/rng.js';
import {SURFACES} from '../../shared/world/floors.js';
import {DECK} from '../../shared/sim/deck.js';
import {roadSurface} from './roadLayout.js';

function stain(g,x,y,r,colour){
  const wash=g.createRadialGradient(x,y,0,x,y,r);
  wash.addColorStop(0,colour);
  wash.addColorStop(.52,colour.slice(0,7)+'59');
  wash.addColorStop(1,colour.slice(0,7)+'00');
  g.fillStyle=wash;
  g.fillRect(x-r,y-r,2*r,2*r);
}

// Rasterise the loose edge once at the exact floor atlas resolution.
// No scaling on the second pass. Every crop includes two transparent
// pixels on all sides, even at the largest radius.
function shoulderStamps(ppm){
  const random=makeRng(5391).next;
  const sheet=document.createElement('canvas'),count=24;
  const cell=(Math.ceil(ppm*1.36)+2)*2;
  sheet.width=cell*8;sheet.height=cell*6;
  const ink=sheet.getContext('2d');
  const variants=[];
  for(let i=0;i<2*count;i++){
    const turf=i>=count;
    const u=(i%8+.5)*cell,v=(Math.floor(i/8)+.5)*cell;
    const r=.44+((i%count+random())/count)**2*.92;
    ink.setTransform(ppm,0,0,ppm,u,v);
    stain(ink,0,0,r,turf&&i%4===0?'#716538b8':'#85694fbd');
    for(let k=0;k<8;k++){
      const x=r*(random()-.5),y=r*(random()-.5);
      const size=.046+.13*random()**2;
      ink.fillStyle='#302b2591';ink.fillRect(x,y+.045,size,size*.61);
      ink.fillStyle=k%3?'#b0997bb4':turf?'#777440cc':'#61594dcc';
      ink.fillRect(x,y,size,size*.59);
    }
    const pad=Math.ceil(r*ppm)+2;
    variants.push([u-pad,v-pad,pad]);
  }
  return (g,x,y,turf,roll)=>{
    const [u,v,pad]=variants[(turf?count:0)+Math.floor(roll*count)];
    const d=2*pad;
    g.drawImage(sheet,u,v,d,d,(Math.round(x*ppm)-pad)/ppm,
      (Math.round(y*ppm)-pad)/ppm,d/ppm,d/ppm);
  };
}

export function quarryShoulders(g,map){
  const {w,h,deck,openAir}=map.floors[0],ground=roadSurface(map,0);
  const material=i=>deck[i]===DECK.NONE?null:SURFACES[ground[i]];
  const exposed=(s,i)=>s==='snow'||s==='road'||s==='rock'||(s==='tile'&&openAir?.[i]);
  const random=makeRng(74159).next;
  const stamp=shoulderStamps(Math.max(1,Math.round(g.canvas.width/w)));
  g.save();g.translate(-.5,-.5);
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
    const i=x+y*w,a=material(i);
    if(!exposed(a,i))continue;
    for(const step of [1,w]){
      const b=material(i+step);
      if(a===b||!exposed(b,i+step))continue;
      // Carry fines across each join in broken, overlapping drifts. A
      // wider spill sits on the downhill shoulder in intermittent pockets.
      const dx=step===1?1:0,dy=1-dx;
      const t=random()-.5,d=.33*(random()-.5);
      const u=x+.5+dx*(.5+d)+dy*t,v=y+.5+dy*(.5+d)+dx*t;
      stamp(g,u,v,a==='snow'||b==='snow',random());
    }
  }
  g.restore();
}

export function wheelWear(g,line,path){
  const {kind,points,r}=line;
  const trail=kind==='trail';
  if(!trail&&kind!=='road')return;
  g.save();g.lineCap='round';
  // Irregular burnish across the full bend. The track offsets use the
  // same centre knots and changing radius as the traffic paint.
  g.setLineDash([8.5,1.3,3.7,.41,17.4,.59]);
  for(const side of [-1,1])for(const offset of trail?[0]:[-.78,.78]){
    const lane=path(trail?0:side*.5,trail?side*.71:offset,true);
    g.strokeStyle=trail?'#56371947':'#11151b46';g.lineWidth=trail?.49:.54;g.stroke(lane);
    g.strokeStyle=trail?'#be996655':'#0b101632';g.lineWidth=trail?.21:.24;g.stroke(lane);
  }
  g.setLineDash([]);
  const random=makeRng(Math.floor(1117+points[0][0]*871+points[0][1]*13)).next;
  for(let j=1;j<points.length;j++){
    const [x,y]=points[j-1],[u,v]=points[j];
    const len=Math.hypot(u-x,v-y);
    if(len<13)continue;
    g.save();g.translate(x,y);g.rotate(Math.atan2(v-y,u-x));
    for(let a=6+random()*3;a<len-5;a+=6+9*random()){
      const side=random()<.5?-1:1;
      if(trail){
        stain(g,a,side*(r-.45),.61+random()*1.2,'#806040a8');
      }else{
        const b=side*r*.5;
        if(random()<.4){
          // A narrow milled repair across the wheel track. Fray the
          // seal at the edges so the cut does not read as lane paint.
          const length=1.65+random()*2.1,width=.53+.29*random();
          g.save();g.translate(a,b);g.rotate(.21*(random()-.5));
          g.fillStyle='#1c2228a1';g.fillRect(-length*.5,-width*.5,length,width);
          for(let k=0;k<23;k++){
            g.fillStyle=k%3?'#16161984':'#8e837869';
            g.fillRect((random()-.5)*length,(k%2?-.5:.5)*width-.045,.06+random()*.23,.093);
          }
          g.restore();
        }
        stain(g,a,b,.61+random()*.43,'#17191bc6');
        for(let j=0;j<8;j++){
          const dx=random()**2*1.83;
          g.fillStyle=j%2?'#10151aa2':'#34231da0';g.beginPath();
          g.ellipse(a+dx,b+.31*(random()-.5),.05+.27*random()/(1+dx),.03+.09*random(),0,0,Math.PI*2);g.fill();
        }
      }
    }
    g.restore();
  }
  g.restore();
}
