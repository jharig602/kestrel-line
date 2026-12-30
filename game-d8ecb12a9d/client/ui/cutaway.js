// North-up slices share one small, transparent image per district. Use deck
// boundaries rather than room rectangles so courtyards and streets stay open.
import {extent,terrainChart} from './terrainChart.js';
import {pixelsPerMetre,plate,hasRecon} from './recon.js';

export function slices(map){
  let w=0,h=0;
  const levels=map.floors.map((f,z)=>{
    if(!z)return null;
    const box=extent(f),top=h;
    w=Math.max(w,box.w);h+=box.h;
    return {...box,top};
  });
  return {levels,w,h,file:'long/'+map.id+'-levels.webp'};
}

export function outline(f){
  const {w,h,deck}=f,mask=new Path2D(),rim=new Path2D();
  for(let y=0;y<h;y++){
    let start=-1;
    for(let x=0;x<w;x++){
      const i=y*w+x;
      if(!deck[i])continue;
      if(start<0){start=x;rim.moveTo(x,y);rim.lineTo(x,y+1);}
      if(!deck[i-w]){rim.moveTo(x,y);rim.lineTo(x+1,y);}
      if(!deck[i+w]){rim.moveTo(x,y+1);rim.lineTo(x+1,y+1);}
      if(x===w-1||!deck[i+1]){
        rim.moveTo(x+1,y);rim.lineTo(x+1,y+1);
        mask.rect(start,y,x-start+1,1);start=-1;
      }
    }
  }
  return {mask,rim};
}

// Use a local static-deck rendering until the photo is ready or when offline.
// No squad, loot or AI state is included in either layer.
export function cutaway(map,z,decal){
  if(!z)return null;
  const spec=slices(map),box=spec.levels[z],photo=hasRecon(map)?plate(spec):null;
  const {rim}=outline(map.floors[z]),basement=z===map.basement;
  let fallback;
  return {
    photo,
    draw(g,{dx,dy,k}){
      const {x,y,w,h,top}=box,P=pixelsPerMetre;
      g.save();g.translate(dx,dy);g.scale(k,k);
      g.fillStyle='#06172566';g.fillRect(-16,-16,map.w+32,map.h+32);
      if(photo?.canvas){
        fallback=null;
        g.drawImage(photo.canvas,0,top*P,w*P,h*P,x,y,w,h);
      }
      else{
        fallback??=terrainChart(map,z,decal);
        g.drawImage(fallback.canvas,x,y,w,h);
      }
      g.lineCap='round';g.lineWidth=4/k;g.strokeStyle='#071a24';g.stroke(rim);
      g.lineWidth=2/k;g.strokeStyle=basement?'#ffc372':'#81ffe1';g.stroke(rim);
      g.restore();
    }
  };
}
