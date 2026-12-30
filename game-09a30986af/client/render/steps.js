import {Color} from '../../node_modules/three/build/three.module.js';
import {flightAt,along,landing,COUNT,RUN,STEP,GOING,RISE} from '../../shared/world/flights.js';

const amber='#ffc664', aqua='#79ddd5', enamel='#17232a';
const sides=[-1,1], colors=new Map();
function tint(c){
  if(!colors.has(c))colors.set(c,new Color(c).toArray());
  return colors.get(c);
}

// The upper deck has a real three-cell opening. Its lower flight is
// already visible except at the basement, rendered in a separate scene.
export function stairFlight(b,map,z,x,y,up) {
  const flight=flightAt(map,x+.5,y+.5,z);
  if(!flight)return;
  const zone=!map.floors[z].basement&&map.zones?.find(q=>!q.z&&x>q.x0&&x<q.x1&&y>q.y0&&y<q.y1);
  const hotel=map.id==='resort'&&zone?.id==='hotel';
  const office=map.id==='checkpoint'&&['print','flats'].includes(zone?.id);
  const stone=hotel?'#c7ae87':office?'#828d88':'#59646a',trim=hotel?'#deab57':office?'#b99459':'#efb33e';
  const iron=hotel?'#57342a':'#25323a',runner=hotel?'#892032':'#3b6367';
  const {dx,dy,x:X,y:Y}=flight;
  const start=-RUN/2,end=RUN/2,theta=Math.atan2(-dy,dx);
  const base=up?0:-RISE;
  const point=(u,h,v)=>[X+dx*u-dy*v,h+base,Y+dy*u+dx*v];
  const block=(u,h,v,a,t,d,c,finish)=>{
    const first=b.uv.length;
    b.box(...point(u,h,v),a,t,d,c,theta,.16);
    b.finish(first,finish??(c===stone?hotel?19:office?16:26:c===trim?5:27));
  };
  // Thin inlays share the prop batch. Each sloped arm or strip needs
  // only one top face instead of a row of overlapping solid boxes.
  const inlay=(u,h,v,w,d,c,finish=2,skew=0)=>{
    const a=u-w/2,r=u+w/2,l=v-d/2,t=v+d/2,s=skew/2,f=4*finish;
    b.quad(point(a+s,h,t),point(r+s,h,t),point(r-s,h,l),point(a-s,h,l),
      [0,1,0],[[f,0],[f+1,0],[f+1,1],[f,1]],tint(c));
  };
  const rail=(u,h,v,a,t,d,r,c,round=false)=>{
    const first=b.uv.length,profile=b.profile;
    if(round)b.profile=[5]; // Builder's eight-sided pipe section.
    b.limb(point(u,h,v),point(a,t,d),r,c);
    b.profile=profile;
    b.finish(first,c===trim?5:27);
  };

  // Match the landing lamps. Both sets of arrows lead onto the flight,
  // including turns where adjacent runs have opposite travel directions.
  const entry=landing(flight,z),u=along(flight,entry.x,entry.y);
  const h=up?0:RISE,sign=up?1:-1,accent=up?amber:aqua;
  block(u,h+.002,0,.788,.007,.818,iron);
  inlay(u,h+.011,0,.737,.764,enamel,7);
  for(const s of sides){
    inlay(u,h+.013,s*.354,.685,.032,accent);
    for(const centre of [-.062,.17]){
      inlay(u+sign*centre,h+.014,s*.135,.116,.27,accent,2,-s*sign*.198);
    }
    for(const end of sides)inlay(u+end*.368,h+.012,s*.381,.027,.027,trim,5);
  }
  const dest=up?flight.hi:flight.lo;
  if(dest===map.basement){
    // A continuous sill denotes the level below the first floor.
    inlay(u-sign*.296,h+.014,0,.048,.36,aqua);
  }else{
    for(let i=0;i<=dest;i++)inlay(u-sign*.296,h+.014,(i-dest*.5)*.122,.073,.063,'#f6e7ba');
  }

  if(up||flight.lo===map.basement) {
    const nose=hotel?trim:'#b9c0bb';
    for(let i=0;i<COUNT;i++) {
      const u=start+(i+.5)*GOING,h=(i+1)*STEP,front=u-GOING*.5;
      const edge=i===0?amber:i===COUNT-1?aqua:trim;
      block(u+.0025,h-STEP,0,GOING-.007,STEP-.033,.89,iron);
      block(u+.0025,h-.033,0,GOING-.007,.033,.95,stone);
      block(front+.016,h-.061,0,.026,.063,.94,nose,5);
      if(hotel||office){
        // The textile turns down the riser. Two narrow woven borders
        // run to the brass retaining lip on the edge of each tread.
        block(u,h,0,GOING-.003,.01,.65,runner,4);
        block(front+.009,h-STEP,0,.018,STEP+.006,.65,runner,4);
        for(const s of sides)inlay(u,h+.013,s*.28,GOING-.006,.027,trim,4);
        inlay(front+.019,h+.014,0,.023,.65,nose,5);
      }else{
        inlay(u+.006,h+.005,0,.151,.656,'#262f32',7);
        for(const d of [-.041,.004,.049])inlay(u+d,h+.008,0,.013,.612,'#596164',7);
        for(const s of sides)inlay(u,h+.005,s*.396,.196,.088,edge);
      }
      // Flush end plates, with a bright leading line at the two entries.
      if(!i||i===COUNT-1)inlay(front+.027,h+.017,0,.047,.88,edge);
      for(const s of sides){
        inlay(u+.066,h+.008,s*.398,.042,.043,iron,7);
        inlay(u+.066,h+.011,s*.398,.024,.023,nose,5);
      }
    }
    for(const side of [-.436,.436]){
      rail(start+.05,.045,side,end-.05,RISE-.14,side,.072,iron);
      block(end-.103,0,side,.098,RISE-.11,.098,iron);
      block(end-.103,.012,side,.132,.16,.12,stone);
      block(end-.103,RISE-.3,side,.12,.129,.114,trim);
      for(const i of [0,3,6,9,COUNT-1]){
        const u=start+(i+.5)*GOING,h=(i+1)*STEP;
        block(u,h-.076,side,.055,.756,.055,iron);
        block(u,h+.54,side,.068,.088,.068,i===0?amber:i===COUNT-1?aqua:trim,5);
        block(u,h+.009,side,.093,.061,.09,iron);
      }
      const low=start+.5*GOING,high=end-.5*GOING;
      rail(low,STEP+.34,side,high,RISE+.34,side,.029,iron);
      rail(low,STEP+.68,side,high,RISE+.68,side,.064,trim,true);
    }
  }
  if(!up){
    // The high end remains clear across the full width of the flight.
    // Reflective collars pick out the mouth of a descending stairwell.
    for(const side of [-.46,.46]){
      for(const u of [start+.05,0,end-.05]){
        block(u,RISE,side,.064,.77,.064,iron);
        block(u,RISE+.005,side,.091,.072,.078,iron);
        if(u>0)block(u,RISE+.56,side,.076,.142,.076,aqua,2);
      }
      block(0,RISE+.35,side,RUN-.045,.044,.045,iron);
      rail(start+.033,RISE+.76,side,end-.033,RISE+.76,side,.061,trim,true);
    }
    block(start+.05,RISE+.35,0,.05,.044,.955,iron);
    rail(start+.05,RISE+.76,-.46,start+.05,RISE+.76,.46,.061,trim,true);
  }
}
