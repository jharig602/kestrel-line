// A cached studio pass for painted and modeled items. The light follows
// contours, rather than drawing the same reflection across the entire slot.
export function studioLight(canvas, type) {
  const ctx=canvas.getContext('2d'), w=canvas.width,h=canvas.height;
  if (!ctx.getImageData || !ctx.putImageData) return;
  const image=ctx.getImageData(0,0,w,h), p=image.data;
  const bright=new Uint8Array(w*h);
  const steel=['ammo','magazine','grenade','key','utility','mod','weapon','drone','helmet'].includes(type);
  const cloth=['backpack','body','wallet','wearable','med'].includes(type);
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
    // Subtle broken fibres in dyed fabric. Scattered machining marks
    // are confined to the lit bevels of hard goods.
    const hash=Math.imul(x,374761393)^Math.imul(y,668265263);
    const grit=((hash^(hash>>>11))&255)/255-.5;
    const thread=cloth?((x+y*2)%5===0?5:-1)+grit*9:grit*(steel?7:5);
    const wear=steel&&grit>.43?Math.min(18,Math.abs(detail)*.56):0;
    const rim=Math.max(0,1-Math.abs(u-v*.48-.56)*4);
    const glint=rim*(steel?16:6)*(.4+l/255);
    const top=Math.max(0,(bright[i+w]-bright[i-w])*.12);
    // Sample a wider bevel than a single texel. Light the upper-left side
    // of a fold and give the opposite side a cool bounce from the ground.
    const radius=Math.min(5,Math.max(2,Math.round(Math.min(w,h)/37)));
    const offset=radius*(w+1);
    const inside=(x>=radius&&x<w-radius&&y>=radius&&y<h-radius);
    const a=inside?bright[i-offset]:l,b=inside?bright[i+offset]:l;
    const form=Math.min(28,Math.max(-30,(b-a)*.22));
    const broadEdge=inside?(255-p[j-offset*4+3])/255:0;
    const rollLight=(.45-u*.45+.33-v*.68)*.23;
    const lift=form+broadEdge*(cloth?23:42)+.43*detail+(steel?47:33)*edge+spec+thread+wear+(l-96)*.064+top;
    // Compress the brightest enamel instead of clipping lettering.
    const shoulder=Math.max(0,(l+lift-198)/86);
    const light=1.052-.12*v-.19*bounce+rollLight-.09*shoulder;
    p[j]=p[j]*light+lift+edge*14+spec*.31+Math.max(0.,rollLight)*37;
    p[j+1]=p[j+1]*light+lift+bounce*7+glint*.55;
    p[j+2]=p[j+2]*light+lift+bounce*32+glint+Math.max(0.,-rollLight)*58;
  }
  ctx.putImageData(image,0,0);
}
