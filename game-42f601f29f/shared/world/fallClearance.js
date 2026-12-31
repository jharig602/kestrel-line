import {clamp,wrapAngle} from '../core/mathx.js';
import {makeRng} from '../core/rng.js';
import {STANCE} from '../sim/actor.js';
import {DECK,isStair} from '../sim/deck.js';
import {MAT,isSolid} from '../sim/materials.js';
import {flights,along,across,RISE,RUN} from './flights.js';
import {heightAt} from './maps/grades.js';

// A visual offset only. Never move the search position, query other actors
// or infer a source from a shot that did not supply a direction.
function preferred(id,{aim=0,vx=0,vy=0,stance,seed,dir,part}){
  const rng=makeRng(seed??id);
  const prone=stance===STANCE.PRONE,low=stance===STANCE.CROUCH;
  const lateral=Number.isFinite(dir)?Math.sin(aim-dir):0;
  const side=Math.abs(lateral)>.26?Math.sign(lateral):rng.chance(.5)?1:-1;
  if(prone)return {angle:wrapAngle(aim),side,shift:0,compact:.10};
  const speed=Math.hypot(vx,vy);
  const roll=aim+side*Math.PI/2+rng.range(-.31,.31);
  // Running carries the centre of mass through a stumble. At rest the
  // shoulders roll away from the hit, with less travel from a crouch.
  // Front and rear contacts bias the stagger without launching the body.
  const check=Number.isFinite(dir) ? .48*Math.cos(aim-dir) : 0;
  const x=Math.cos(roll)+vx*.52-check*Math.cos(aim);
  const y=Math.sin(roll)+vy*.52-check*Math.sin(aim);
  const angle=Math.atan2(y,x);
  const shift=low ? .075 : Math.min(.42,.11+.072*speed);
  const compact=low ? .51 : /Thigh|Calf|Foot/.test(part) ? .32 : rng.range(.03,.16);
  return {angle,side,shift,compact};
}

// Collect nearby solids once per fall. Use the live wall grid, including
// cut wall profiles, closed shutter panels, furniture and round trunks.
// Include longitudinal carry and the lateral correction in an aisle.
const REACH=1.8;
function nearby(f,x,y,stairs){
  const {w,h,deck,walls}=f,blocks=[];
  // A centimetre of tolerance keeps rounded network coordinates clear.
  function box(x0,y0,x1,y1,r=0){
    const dx=(x0+x1)*.5-x,dy=(y0+y1)*.5-y;
    const a=(x1-x0)*.5,b=(y1-y0)*.5;
    if(Math.max(0,Math.abs(dx)-a)**2+Math.max(0,Math.abs(dy)-b)**2<=(REACH+r)**2)
      blocks.push({dx,dy,a:a+.012,b:b+.012,r:r ? r+.012 : 0});
  }
  for(let v=Math.floor(y-REACH);v<=y+REACH;v++)for(let u=Math.floor(x-REACH);u<=x+REACH;u++){
    const i=v*w+u;
    if(u<0||v<0||u>=w||v>=h||deck[i]===DECK.NONE||isStair(deck[i])||stairs?.has(i)){
      box(u,v,u+1,v+1);continue;
    }
    const mat=walls.cells[i];
    if(!isSolid(mat))continue;
    if(mat===MAT.TREE&&walls.trunkRadius){
      box(u+.5,v+.5,u+.5,v+.5,walls.trunkRadius);
    }else if(walls.parts?.[i]){
      for(const p of walls.parts[i])box(p.x0,p.y0,p.x1,p.y1);
    }else box(u,v,u+1,v+1);
  }
  return blocks;
}

// Signed overlap of an oriented body section with the obstacle. Test all
// four separating axes so even a thin angled door cannot fall between probes.
function overlap(b,c,s,lo,hi,width,offset=0){
  const half=(hi-lo)*.5,mid=(hi+lo)*.5;
  const d=Math.abs(b.dx*c+b.dy*s-mid)-half;
  const l=Math.abs(b.dy*c-b.dx*s-offset)-width;
  if(b.r)return Math.max(0,b.r-Math.hypot(Math.max(d,0),Math.max(l,0)));
  const u=Math.abs(c),v=Math.abs(s);
  return Math.max(0,Math.min(
    b.a*u+b.b*v-d,b.a*v+b.b*u-l,
    b.a+u*half+v*width-Math.abs(b.dx-c*mid+s*offset),
    b.b+v*half+u*width-Math.abs(b.dy-s*mid-c*offset)));
}

// Project each side of a narrow passage onto the line through the hips.
// When both sides bind, share the remaining room between the knees and
// the pack. This also handles an anchor against one side of a doorway.
function passage(blocks,c,s){
  let left=2,right=2;
  for(const b of blocks){
    const along=Math.abs(b.dx*c+b.dy*s)-Math.abs(c)*b.a-Math.abs(s)*b.b-b.r;
    if(along>.15)continue;
    const cross=b.dy*c-b.dx*s;
    const gap=Math.abs(cross)-Math.abs(c)*b.b-Math.abs(s)*b.a-b.r;
    if(gap<0)continue;
    if(cross<0)left=Math.min(left,gap);
    else right=Math.min(right,gap);
  }
  return {left,right};
}

function fit(want,blocks){
  let best=want,score=Infinity;
  const shifts=[want.shift,0,.26,-.2,.50,-.40];
  const folds=[want.compact,.70,1],sides=[want.side,-want.side];
  // Try the requested pose first, then headings in world space so that
  // straight corridors can always take an exactly parallel body.
  for(let i=-1;i<24;i++){
    const angle=i<0?want.angle:wrapAngle(i*Math.PI/12);
    const c=Math.cos(angle),s=Math.sin(angle);
    const turn=1-Math.cos(angle-want.angle);
    if(turn>=score)continue;
    const {left,right}=passage(blocks,c,s);
    for(const compact of folds)for(const side of sides){
      const front=.55+.07*compact,back=.42-.005*compact;
      const min=(side>0?front:back)-left,max=right-(side>0?back:front);
      const centre=clamp(min>max?(min+max)*.5:clamp(0,min,max),-.24,.24);
      const bias=turn+(side===want.side?0:.28)+.93*(compact-want.compact)**2;
      if(bias>=score)continue;
      for(let pass=0;pass<(centre?2:1);pass++)for(const shift of shifts){
        const lateral=pass?0:centre;
        let cost=bias+2*lateral*lateral+1.93*(shift-want.shift)**2;
        if(cost>=score)continue;
        const head=shift+1.02-.09*compact,heel=shift-1.1+.40*compact;
        for(const b of blocks){
          // Protect the head and spine first. In a one metre aisle a loose
          // elbow can touch the wall even when the whole torso fits.
          cost+=150*overlap(b,c,s,heel,head,.26,lateral);
          if(cost>=score)break;
          // In a side roll the tucked knees and gun project forward
          // (angle - side * PI/2), the pack projects behind the shoulder.
          cost+=24*overlap(b,c,s,heel,shift,.32,lateral)
               +18*overlap(b,c,s,shift-.69,shift+.09,.39,lateral-side*.17)
               +23*overlap(b,c,s,shift+.09,shift+.64,(.44+back)*.5,lateral-side*(.44-back)*.5)
               +18*overlap(b,c,s,shift+.36,head,(front+.22)*.5,lateral-side*(front-.22)*.5);
          if(cost>=score)break;
        }
        if(cost===0)return want;
        if(cost<score){score=cost;best={angle,side,shift,compact,lateral};}
      }
    }
  }
  return best;
}

/** Once at collapse or on first sight. All distances in metres relative to the
 * unchanged actor position. Positive angle turns +X toward +Y on the map.
 * Shift runs toward the head and lateral runs at right angles to shift. */
export function planFall(map,{id,x,y,z=0},cue={}){
  const want={...preferred(id,cue),lateral:0,constrained:false},f=map.floors[z];
  if(!f)return {...want,slope:0};
  const stairs=flights(map).cells[z],flight=stairs?.get(Math.floor(y)*f.w+Math.floor(x));
  if(flight){
    // Stay between the rails. Bias the folded body back onto its flight
    // when the anchor lies on the first or last tread.
    const shift=clamp(-along(flight,x,y),-.4,.50);
    const lateral=clamp(.1*want.side-across(flight,x,y),-.24,.24);
    return {angle:Math.atan2(flight.dy,flight.dx),side:want.side,compact:1,shift,lateral,
      slope:Math.atan2(RISE,RUN),constrained:true};
  }
  const blocks=nearby(f,x,y,stairs);
  const plan=blocks.length?fit(want,blocks):want;
  const dx=.68*Math.cos(plan.angle),dy=.68*Math.sin(plan.angle);
  const rise=z===0?heightAt(map,x+dx,y+dy)-heightAt(map,x-dx,y-dy):0;
  const constrained=plan!==want||blocks.some(b=>
    Math.hypot(Math.max(0,Math.abs(b.dx)-b.a),Math.max(0,Math.abs(b.dy)-b.b))<1.12+b.r);
  return {...plan,slope:Math.atan2(rise,1.36),constrained};
}
