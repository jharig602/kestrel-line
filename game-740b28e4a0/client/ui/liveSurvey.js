import {sampleBand} from '../../shared/world/stormBand.js';
// Work from the registered, actor-free overhead. Never sample the raid framebuffer.
// The raid renderer has already combined the calendar and the host's deposits.
import {roadSurface} from '../render/roadLayout.js';

const clamp=x=>Math.max(0,Math.min(1,x));
const step=(x,n)=>Math.round(clamp(x||0)*n)/n;
export function surveyWeather(map,view){
  const c=view?.climate;
  if(!c||map.light==='dark'||map.id==='tunnels'||map.id==='practice')return null;
  const sky=view.weather;
  const snow=step(c.snow,48),wet=step(c.moisture,16),green=step(c.green,16);
  const leaf=step(c.leaf,16),bloom=step(c.bloom,8);
  const mist=step(Math.max(sky?.fog||0,sky?.snow||0),8);
  const band=sky?.band;
  return {snow,wet,green,leaf,bloom,mist,band,key:[snow,wet,green,leaf,bloom,mist,band?Math.floor(band.slot/3):''].join('/'),
    label:[c.season,sky?.name,c.temperature].filter(Boolean).join(' · ')};
}

// Precompute the features that stay fixed as the weather changes. Use the same
// pavement mask as the world, including diversions around renovated buildings.
export function surveyField(map,chart,pixels,w,h){
  const floor=map.floors[0],surface=roadSurface(map,0);
  const field=new Uint8ClampedArray(w*h*4);
  for(let j=0,i=0;j<h;j++){
    const y=chart.y+(j+.5)*chart.h/h;
    for(let k=0;k<w;k++,i+=4){
      const x=chart.x+(k+.5)*chart.w/w;
      const cell=x>=0&&x<map.w&&y>=0&&y<map.h?(y|0)*map.w+(x|0):-1;
      const r=pixels[i],g=pixels[i+1],b=pixels[i+2];
      // Preserve river mouths, channels and the port. Bridges have real decks.
      if(!pixels[i+3] ||
        ((cell<0||!floor.deck[cell])&&g>r*1.28&&b>r*1.35))continue;
      const light=.29*r+.59*g+.12*b;
      const foliage=clamp((g-b-4)/27)*clamp((g-r+14)/23);
      const grass=cell>=0&&floor.openAir[cell]&&!surface[cell]&&r>b&&g>b;
      const lane=cell>=0&&surface[cell]===1&&floor.openAir[cell];
      const plant=Math.max(foliage,grass?.67:0);
      // Wind-scoured hollows and shaded crowns emerge first in a thaw.
      const noise=Math.sin(.86*x+.51*y)+.6*Math.sin(1.44*y-.19*x);
      const grain=((Math.imul(k,1597334677)^Math.imul(j,3812015801))>>>24)/255;
      field[i]=light;
      field[i+1]=255*plant;
      field[i+2]=255*(lane?.39+.52*plant:.93)*clamp((light-9)/54);
      field[i+3]=128+38*noise+57*(grain-.5)+(113-light)*.36;
    }
  }
  return field;
}

export function tintSurvey(field,out,{snow,wet,green,leaf,bloom,mist,band},chart,width,height){
  const rows=band&&chart&&band.rows.map(r=>{
    const c=r.climate,d=r.deposits;
    return {snow:1-(1-c.snow)*(1-d.powder)**2,wet:Math.max(c.moisture,d.water),mist:Math.max(r.fog,r.snow)};
  });
  let row=0;
  for(let i=0;i<field.length;i+=4){
    const l=field[i],plant=field[i+1]/255,exposure=field[i+2]/255;
    if(rows){
      const x=(i/4)%width;
      if(!x)row=band.origin-(chart.x+.28*(chart.y+(Math.floor(i/4/width)+.5)*chart.h/height))*band.scale;
      const at=Math.min(rows.length-1,Math.max(0,row-(x+.5)*chart.w/width*band.scale));
      const k=Math.min(rows.length-2,Math.floor(at)),f=at-k,a=rows[k],b=rows[k+1];
      wet=a.wet+(b.wet-a.wet)*f;
      snow=a.snow+(b.snow-a.snow)*f;
      mist=a.mist+(b.mist-a.mist)*f;
    }
    if(!exposure){out[i+3]=0;continue;}
    const drift=field[i+3]/255;
    const frost=exposure*clamp(2.2*snow-1.15*drift)*(1-plant*(.17+.22*drift));
    const gold=leaf*clamp(.34+drift);
    const growth=plant*(.22+.3*(1-green)+.29*gold+.11*bloom);
    const rain=wet*(.23-.11*plant);
    const veil=.12*mist;
    const air=veil*(1-frost),damp=rain*(1-frost-air);
    const tint=growth*(1-frost-air-damp);
    const alpha=frost+air+damp+tint;
    out[i+3]=255*alpha;
    if(!out[i+3])continue;
    const white=frost*(114+.60*l+21*drift),shade=tint*(.32+l/195);
    out[i]=(white+air*183+damp*12+shade*(136-55*green+90*gold+35*bloom))/alpha;
    out[i+1]=(white*1.048+air*201+damp*34+shade*(106+47*green-19*gold+29*bloom))/alpha;
    out[i+2]=(white*1.10+air*214+damp*53+shade*(71-23*gold))/alpha;
  }
}

// Keep only the latest base image. A photo arriving after the offline chart
// replaces its mask. Neither camera movements nor marker updates read pixels.
const layers=new WeakMap();
export function liveSurvey(map){
  if(layers.has(map))return layers.get(map);
  let source,canvas,ctx,field,image,key;
  const render=(chart,weather)=>{
    if(!weather||!chart.canvas)return null;
    if(source!==chart.canvas){
      const scale=Math.min(2,Math.sqrt(210000/(chart.w*chart.h)));
      canvas=document.createElement('canvas');
      const w=canvas.width=Math.round(chart.w*scale),h=canvas.height=Math.round(chart.h*scale);
      ctx=canvas.getContext('2d',{willReadFrequently:true});
      ctx.drawImage(chart.canvas,0,0,w,h);
      image=ctx.getImageData(0,0,w,h);
      field=surveyField(map,chart,image.data,w,h);
      source=chart.canvas;key=null;
    }
    if(key!==weather.key){
      tintSurvey(field,image.data,weather,chart,canvas.width,canvas.height);
      ctx.putImageData(image,0,0);
      key=weather.key;
    }
    return canvas;
  };
  layers.set(map,render);
  return render;
}

// Front positions use the same oblique strip as the raid. Keep the wash
// behind marker text, routes, party members and exit hit targets.
export function drawStorm(g,cam,map,band){
  if(!band)return;
  const {dx,dy,k}=cam,span=map.w+.28*map.h;
  const length=k*span/(1+.28*.28);
  const fill=g.createLinearGradient(dx,dy,dx+length,dy+.28*length);
  const edges=[];
  let last=0;
  for(let j=0;j<=96;j++){
    const p=j/96;
    const {rain,snow,freezingRain}=sampleBand(band,p*map.w,p*map.h);
    const amount=rain+snow;
    const tint=freezingRain>.12?'175,163,252':snow>rain?'207,234,248':'70,153,206';
    fill.addColorStop(p,'rgba('+tint+','+(.26*amount)+')');
    if(j&&((last<.18)!==(amount<.18)))edges.push(span*(j-1+(.18-last)/(amount-last))/96);
    last=amount;
  }
  g.save();g.beginPath();g.rect(dx,dy,map.w*k,map.h*k);g.clip();
  g.fillStyle=fill;g.fillRect(dx,dy,map.w*k,map.h*k);
  g.setLineDash([5,6]);g.strokeStyle='#b1e2f9bb';g.lineWidth=1.5;
  for(const x of edges){
    g.beginPath();g.moveTo(dx+k*x,dy);
    g.lineTo(dx+k*(x-.28*map.h),dy+k*map.h);g.stroke();
  }
  g.restore();
}
