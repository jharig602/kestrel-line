// Alpha marks standing structures in the reflection atlas. The unused red
// channel on bare ground stores rain retention, baked once per map.
export function basinField(map,pixels){
  const {w,h}=map, heights=map.land?.heights, f=map.floors?.[0];
  if(map.id==='tunnels'||map.id==='tram')return;
  const W=w+1, centre=heights && new Float32Array(w*h);
  // The two ground triangles share their NE-SW diagonal (see heightAt).
  if(heights)for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const k=y*W+x;
    centre[y*w+x]=(heights[k+1]+heights[k+W])*.5;
  }

  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=y*w+x, p=i*4;
    if(pixels[p+3]!==0 || f?.walls?.cells[i] || (f?.deck && f.deck[i]!==1))continue;
    // Match the lamp texture's shelter mask, including exposed metal piers.
    const s=f?.surface?.[i];
    if(!f?.openAir?.[i] && s>=2 && s!==5)continue;
    if(!heights){ pixels[p]=140; continue; }

    const k=y*W+x, a=heights[k], b=heights[k+1], c=heights[k+W], d=heights[k+W+1];
    const dx=(b-a+d-c)*.5, dy=(c-a+d-b)*.5;
    let grade2=dx*dx+dy*dy, rise=0;
    // Compare with symmetric rings at one and four metres. A downhill
    // outlet drains a saddle even if high banks raise the average rim.
    const edge=Math.min(x,y,w-1-x,h-1-y);
    for(let r=1;r<=Math.min(edge,4);r*=4){
      const n=i-r*w, t=i+r*w, z=centre[i];
      const l=centre[i-r], e=centre[i+r], u=centre[n], v=centre[t];
      const nw=centre[n-r], ne=centre[n+r], sw=centre[t-r], se=centre[t+r];
      const drop=Math.max(0,z-Math.min(l,e,u,v),(z-Math.min(nw,ne,sw,se))*Math.SQRT1_2)/r;
      grade2=Math.max(grade2,drop*drop);
      rise+=((l+e+u+v+nw+ne+sw+se)*.125-z)/r;
    }
    // Four centimetres of rise shelters a pool. A 6% outflow grade halves
    // retention. Suppress any basin bonus where water can escape downhill.
    let rim=Math.max(-1,Math.min(1,rise/.04));
    if(rim>0)rim*=Math.max(0,1-grade2/.0016);
    const retention=(.55+.45*rim)/(1+grade2/.0036);
    pixels[p]=Math.round(255*retention);
  }
}
