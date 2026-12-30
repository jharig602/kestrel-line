import { drawThumbnail } from './thumbnail.js';
import { studioLight } from '../render/itemFinish.js';

self.onmessage=({data:{id,item,def,width,height}})=>{
  try{
    const canvas=new OffscreenCanvas(width,height);
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    if(!drawThumbnail(canvas,id,item,def))return self.postMessage(null);
    studioLight(canvas,def.type);
    const pixels=ctx.getImageData(0,0,width,height);
    self.postMessage(pixels,[pixels.data.buffer]);
  }catch{self.postMessage(null);}
};
