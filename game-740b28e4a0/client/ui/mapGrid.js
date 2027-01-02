import { GRID_METRES, columnName } from '../../shared/world/mapGrid.js';
export function gridEnabled() {
  try { return JSON.parse(localStorage.getItem('kestrel.display'))?.grid !== false; }
  catch { return true; }
}

// Draw in screen coordinates so the weight and text size do not grow with zoom.
// The world origin stays unchanged even in the satellite margin or a floor cutaway.
export function drawGrid(g, map, { k, dx, dy }, w, h, fontSize = 11) {
  if (!gridEnabled() || !(k > 0)) return;
  const left = Math.max(0, dx), top = Math.max(0, dy);
  const right = Math.min(w, dx + map.w*k), bottom = Math.min(h, dy + map.h*k);
  if (left >= right || top >= bottom) return;
  const step=GRID_METRES*k;
  const x0=Math.max(0,Math.floor((left-dx)/step)), x1=Math.ceil((right-dx)/step);
  const y0=Math.max(0,Math.floor((top-dy)/step)), y1=Math.ceil((bottom-dy)/step);
  g.save();g.beginPath();g.rect(left,top,right-left,bottom-top);g.clip();
  g.beginPath();
  for(let i=x0;i<=x1;i++){const x=dx+i*step;g.moveTo(x,top);g.lineTo(x,bottom);}
  for(let i=y0;i<=y1;i++){const y=dy+i*step;g.moveTo(left,y);g.lineTo(right,y);}
  // Narrow dark keyline keeps the grid visible on snow, concrete and ice.
  g.strokeStyle='#07171f58';g.lineWidth=2.3;g.stroke();
  g.strokeStyle='#e1f5f56b';g.lineWidth=.9;g.stroke();
  g.font=`600 ${fontSize}px system-ui`;g.textAlign='center';g.textBaseline='middle';
  const label=(s,x,y)=>{
    const width=g.measureText(s).width+6;
    g.fillStyle='#07151cce';g.fillRect(x-width/2,y-fontSize/2-2,width,fontSize+4);
    g.fillStyle='#e5f5ed';g.fillText(s,x,y);
  };
  const skip=Math.max(1,Math.ceil((fontSize*2.3)/step));
  for(let i=x0;i<x1;i++)if(i%skip===0){
    const a=Math.max(left,dx+i*step),b=Math.min(right,dx+(i+1)*step);
    if(b-a>=fontSize*1.5)label(columnName(i),(a+b)/2,top+fontSize/2+3);
  }
  for(let i=y0;i<y1;i++)if(i%skip===0){
    const a=Math.max(top,dy+i*step),b=Math.min(bottom,dy+(i+1)*step);
    if(b-a>=fontSize+3){
      const y=Math.max((a+b)/2,top+fontSize*1.5+8);
      if(y+fontSize/2<=b)label(String(i+1),left+fontSize+3,y);
    }
  }
  g.restore();
}
