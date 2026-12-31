// The 128 px fence mask has two diagonals every 16 px. Shade the strands
// once before upload, retaining the original antialiased alpha at every texel.
export function wireFinish(texture) {
  const canvas=texture.image;
  const g=canvas.getContext('2d');
  const pixels=g.getImageData(0,0,canvas.width,canvas.height);
  const {data,width,height}=pixels;
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const i=4*(y*width+x);
    if(!data[i+3])continue;

    // Alternate the overpass at each knuckle. A narrow shadow on the
    // lower strand and an offset highlight give the wire its round section.
    const a=Math.round((x-y)/16), b=Math.round((x+y+1)/16);
    const u=x-y-16*a, v=x+y+1-16*b;
    const first=((a+b)&1)===1;
    const over=first ? u : v;
    const upper=Math.abs(over)<=2;
    const side=upper===first ? u : -v;
    const shadow=upper ? 0 : Math.max(0,6-Math.abs(over))*14;
    const zinc=side===1 ? 200 : side===0 ? 177 : side===-1 ? 134 : 110;

    // Oxide catches where the wires rub. Wrap the contact pattern at
    // both tile edges, including the strand shared by adjacent panels.
    const contact=((a*3+b*5+a*b)&7)===1;
    const rust=contact ? Math.max(0,1-(Math.abs(u)+Math.abs(v))*.13) : 0;
    const value=zinc-shadow;
    data[i]=value-10+26*rust;
    data[i+1]=value+1-58*rust;
    data[i+2]=value+10-106*rust;
  }
  g.putImageData(pixels,0,0);
  return texture;
}
