// A cached studio pass for painted and modeled items. The light follows
// contours, rather than drawing the same reflection across the entire slot.
export function studioLight(canvas, type) {
  const ctx=canvas.getContext('2d'), w=canvas.width,h=canvas.height;
  if (!ctx.getImageData || !ctx.putImageData) return;
  const image=ctx.getImageData(0,0,w,h), p=image.data;
  const bright=new Uint8Array(w*h);
  const steel=['ammo','magazine','grenade','key','mod','weapon','drone','helmet'].includes(type);
  const cloth=['backpack','body','wallet'].includes(type);
  for(let i=0,j=0;i<p.length;i+=4,j++) bright[j]=(p[i]*3+p[i+1]*6+p[i+2])/10;
  for(let y=1;y<h-1;y++) for(let x=1;x<w-1;x++) {
    const i=y*w+x,j=i*4;
    if(p[j+3]<135)continue;
    const l=bright[i];
    const detail=l-.25*(bright[i-1]+bright[i+1]+bright[i-w]+bright[i+w]);
    const edge=Math.max(0,p[j+3]-Math.min(p[j-1],p[j-w*4+3]))/255;
    const bounce=Math.max(0,p[j+3]-Math.min(p[j+7],p[j+w*4+3]))/255;
    const u=x/w,v=y/h;
    const rake=Math.max(0,1-Math.abs(u*.73+v-.61)*6);
    const spec=steel?rake*rake*(7+l*.067):0;
    // Alternating warp and weft for soft gear. A broad cool reflection
    // opposes the warm key, with a narrow lip on stamped metal.
    const thread=cloth?((x+y*2)%5===0?7:-1):0;
    const rim=Math.max(0,1-Math.abs(u-v*.48-.56)*4);
    const glint=rim*(steel?16:6)*(.4+l/255);
    const top=Math.max(0,(bright[i+w]-bright[i-w])*.12);
    const lift=.49*detail+(steel?47:33)*edge+spec+thread+(l-96)*.092+top;
    const light=1.085-.14*v-.13*bounce;
    p[j]=p[j]*light+lift+edge*9+spec*.19;
    p[j+1]=p[j+1]*light+lift+bounce*7+glint*.55;
    p[j+2]=p[j+2]*light+lift+bounce*25+glint;
  }
  ctx.putImageData(image,0,0);
}
