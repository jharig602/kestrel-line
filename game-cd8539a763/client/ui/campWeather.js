import {rangeSky} from '../rangeWeather.js';
import {campAir} from '../audio.js';
import {firingPoint} from '../../shared/world/practiceYard.js';
import {lineX,lineY} from '../../shared/camp.js';

// Draw into the viewport, never a second copy of the large terrain plate.
// Clip to the projected grounds and cut out the lodge including its north wall.
export function campWeather(wrap,project,clock){
  const plane=document.createElement('canvas');
  plane.className='camp-precip';
  plane.setAttribute('aria-hidden','true');
  wrap.append(plane);
  const g=plane.getContext('2d');
  const quiet=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const owner={};
  let next=0,sky,drift=0,then=0;
  const reset=()=>{
    if(then)campAir(owner,null);
    then=next=0;
    plane.hidden=true;
  };
  function draw(t,me,left,top,scale,w,h,canvas){
    if(!w||!h||t<next)return;
    const mobile=w<900;
    next=t+(mobile?50:33);
    const dt=then?Math.min(.1,(t-then)/1000):0;
    then=t;
    const x=me.x-lineX+firingPoint.x,y=me.y-lineY+firingPoint.y;
    sky=rangeSky(clock(),{x,y});
    const inside=Math.abs(me.x)<12 && me.y>=-4.7 && me.y<7.8;
    campAir(owner,sky,inside);
    const {snow,rain,fog,wind,flash}=sky;
    plane.hidden=!g||snow+rain+fog+flash<.045;
    if(plane.hidden)return;
    const width=Math.round(w),height=Math.round(h);
    if(plane.width!==width||plane.height!==height){plane.width=width;plane.height=height;}
    g.clearRect(0,0,width,height);
    g.save();
    g.beginPath();g.rect(left,top,canvas.width*scale,canvas.height*scale);
    for(const p of [[-12.2,-4.7,2.64],[12.2,-4.7,2.64],[12.2,7.85,0],[-12.2,7.85,0]]){
      const [u,v]=project(...p);
      if(p[0]===-12.2&&p[1]<0)g.moveTo(left+scale*u,top+scale*v);
      else g.lineTo(left+scale*u,top+scale*v);
    }
    g.closePath();g.clip('evenodd');
    g.fillStyle='rgba(193,211,222,'+Math.min(.42,fog*.34+snow*.09)+')';
    g.fillRect(0,0,w,h);
    if(!quiet&&flash>0){
      g.fillStyle='rgba(229,237,255,'+Math.min(.24,flash*.24)+')';
      g.fillRect(0,0,w,h);
    }
    drift+=dt*wind*7;
    const wrapAt=(v,n)=>v-n*Math.floor(v/n);
    for(const wet of [false,true]){
      const n=Math.min(mobile?185:510,w*h*.00055)*(wet?rain:snow);
      g.beginPath();
      for(let i=0;i<n;i++){
        const a=.66+.34*Math.sin(i*3.17),fall=(wet?.94:.11)*a;
        const u=wrapAt(i*152.7+left+drift*a+(wet?0:Math.sin(t*.002+i)*7),w);
        const v=wrapAt(i*65.39+top+t*fall,h);
        if(wet){g.moveTo(u,v);g.lineTo(u+wind*.12,v+14*a);}
        else{g.moveTo(u+1.65*a,v);g.arc(u,v,1.65*a,0,Math.PI*2);}
      }
      if(wet){g.strokeStyle='#c7e8ff69';g.stroke();}
      else{g.fillStyle='#f2faffc4';g.fill();}
    }
    g.restore();
  }
  return {draw,reset};
}
