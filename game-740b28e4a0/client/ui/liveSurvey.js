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
  return {snow,wet,green,leaf,bloom,mist,key:[snow,wet,green,leaf,bloom,mist].join('/'),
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

export function tintSurvey(field,out,{snow,wet,green,leaf,bloom,mist}){
  for(let i=0;i<field.length;i+=4){
    const l=field[i],plant=field[i+1]/255,exposure=field[i+2]/255;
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
      tintSurvey(field,image.data,weather);
      ctx.putImageData(image,0,0);
      key=weather.key;
    }
    return canvas;
  };
  layers.set(map,render);
  return render;
}
