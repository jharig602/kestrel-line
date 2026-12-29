// Most placement rectangles are only one or two metres wide. A filtered
// channel provides a soft footprint without adding transparent shadow quads.
export function deckShade(map,z,cover){
  const f=map.floors[z],data=new Uint8Array(cover.length*2);
  for(let i=0;i<cover.length;i++)data[i*2]=cover[i];
  function patch(x,y,w,h,strength){
    const l=Math.max(0,Math.floor(x)),r=Math.min(f.w,Math.ceil(x+w));
    const a=Math.max(0,Math.floor(y)),d=Math.min(f.h,Math.ceil(y+h));
    for(let j=a;j<d;j++)for(let i=l;i<r;i++){
      const idx=(j*f.w+i)*2+1;
      const edge=Math.min(i+.5-x,x+w-i-.5,j+.5-y,y+h-j-.5);
      data[idx]=Math.max(data[idx],Math.round(strength*Math.min(1,Math.max(0,.46+edge))));
    }
  }
  for(const item of map.fittings||[])if((item.z||0)===z)
    patch(item.x,item.y,item.w,item.h,item.kind==='snowdrift'?18:item.roadside||item.motor?214:137);
  for(const item of map.marks||[])if((item.z||0)===z)
    patch(item.x,item.y,item.w,item.h,195);
  return data;
}
