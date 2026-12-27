import { fieldModel, partModel } from './fieldModels.js';

// Small orthographic turntable. Rasterize only when the view changes. The
// live raid keeps its WebGL context and doesn't need another render pass.
export function raster(faces,w,h,yaw=.14,pitch=.26,studio=false) {
  const pixels=new Uint8ClampedArray(w*h*4), depth=new Float32Array(w*h);
  depth.fill(-Infinity);
  const sy=Math.sin(yaw),cy=Math.cos(yaw),sp=Math.sin(pitch),cp=Math.cos(pitch);
  let left=Infinity, right=-Infinity, top=Infinity, bottom=-Infinity;
  const projected=faces.map(({pts})=>pts.map(([x,y,z])=>{
    const u=cy*x-sy*z, back=sy*x+cy*z, v=sp*back-cp*y;
    left=Math.min(left,u);right=Math.max(right,u);
    top=Math.min(top,v);bottom=Math.max(bottom,v);
    return [u,v,cp*back+sp*y,x,y];
  }));
  const scale=.94*Math.min(w/(right-left),h/(bottom-top));
  for(let f=0;f<faces.length;f++) {
    const a=projected[f], {color,grain}=faces[f];
    for(const p of a) {
      p[0]=(p[0]-(left+right)/2)*scale+w/2;
      p[1]=(p[1]-(top+bottom)/2)*scale+h/2;
      p[2]*=scale;
    }
    const [X,Y,Z]=a[0];
    for(let i=2;i<a.length;i++) {
      const b=a[i-1], c=a[i];
      const u=b[0]-X,v=b[1]-Y,d=b[2]-Z, s=c[0]-X,t=c[1]-Y,r=c[2]-Z;
      const det=u*t-s*v;
      if(Math.abs(det)<.0001) continue;
      const nx=(v*r-t*d)/det,ny=(s*d-u*r)/det,nz=1/Math.hypot(nx,ny,1);
      const key=Math.max(0,(.58-.38*nx-.72*ny)*nz);
      const light=.46+key*.92+.13*(1-nz);
      const cool=Math.max(0,(-.65*nx+.32*ny+.50)*nz);
      const gloss=(grain?12:92)*Math.pow(Math.max(0,(.83-.18*nx-.52*ny)*nz),18);
      // Two softboxes and a warm side reflector. Cast edges read against
      // matte stock panels without recolouring the actual item.
      const strip=studio&&!grain?Math.pow(Math.max(0,(.956-.12*nx+.266*ny)*nz),42):0;
      const warm=studio?Math.pow(Math.max(0,(.62+.755*nx-.19*ny)*nz),9):0;
      const x0=Math.max(0,Math.floor(Math.min(X,b[0],c[0]))),x1=Math.min(w-1,Math.ceil(Math.max(X,b[0],c[0])));
      const y0=Math.max(0,Math.floor(Math.min(Y,b[1],c[1]))),y1=Math.min(h-1,Math.ceil(Math.max(Y,b[1],c[1])));
      for(let y=y0;y<=y1;y++) for(let x=x0;x<=x1;x++) {
        const l=((x-X)*t-(y-Y)*s)/det, m=((y-Y)*u-(x-X)*v)/det;
        if(l<0||m<0||l+m>1) continue;
        const z=Z+l*d+m*r, at=y*w+x;
        if(z<depth[at]) continue;
        depth[at]=z;
        const tx=a[0][3]*(1-l-m)+b[3]*l+c[3]*m, ty=a[0][4]*(1-l-m)+b[4]*l+c[4]*m;
        const hash=Math.imul(Math.floor(tx*1.7),47583)^Math.imul(Math.floor(ty*2.2),15433);
        const fleck=((hash^(hash>>>7))&15)-7;
        const vein=ty*.94+Math.sin(tx*.058)*2+tx*.076;
        // Longer, uneven grain and fine tool marks follow the part as it turns.
        const wear=grain ? Math.sin(vein)*11+Math.sin(vein*2.34)*6+
          Math.sin(vein*.42+Math.sin(tx*.023))*9 : ((ty*1.8 & 3)===0 ? -4:1);
        const worn=grain?0:fleck===8?12:0;
        const band=1-Math.abs(2*(y/h)-1);
        const reflection=grain ? 0 : Math.max(0,1-Math.abs((x/w)*.61+y/h-.72)*5);
        const sheen=gloss+fleck*.78+wear+worn+cool*9+(grain?4:8)*band+reflection*reflection*17;
        if(studio){
          const metal=!grain,glint=metal?strip*(12+Math.pow(band,3)*26):0;
          const streak=metal?Math.sin(ty*7.3+Math.sin(tx*.06))*.9:0;
          const ripple=ty+.18*tx+Math.sin(tx*.063+ty*.16)*1.2+Math.sin(tx*.016-ty*.1)*3;
          const walnut=metal?0:Math.sin(ripple*2.1)*5+Math.sin(ripple*.83)*6+Math.sin(ty*4+.14*tx)*3;
          const satin=.65*sheen+glint+streak+walnut+(faces[f].edge&&metal?key*21:0);
          const exposure=light*(.82+.17*band+.08*Math.sin(x/w*10))*(grain?1.03:1);
          pixels[at*4]=(color>>16)*exposure+satin+warm*75+key*7;
          pixels[at*4+1]=((color>>8)&255)*exposure+satin+warm*39+cool*4;
          pixels[at*4+2]=(color&255)*exposure+satin+warm*12+cool*11+strip*11;
          pixels[at*4+3]=255;
          continue;
        }
        pixels[at*4]=(color>>16)*light+sheen+key*6;
        pixels[at*4+1]=((color>>8)&255)*light+sheen;
        pixels[at*4+2]=(color&255)*light+sheen+(1-key)*10+reflection*6;
        pixels[at*4+3]=255;
      }
    }
  }
  // Use the existing depth buffer for brushed edge light, contact shade and
  // a dark lower edge. Work in screen pixels, even when the gun is turned.
  const radius=Math.max(1,Math.round(scale*1.5)), down=radius*w;
  for(let y=radius;y<h-radius;y++) for(let x=radius;x<w-radius;x++){
    const i=y*w+x,z=depth[i]; if(z===-Infinity) continue;
    const a=depth[i-down],b=depth[i-radius],c=depth[i+down],d=depth[i+radius];
    const lip=Math.max(0,Math.min(1,(z-Math.min(a,b))/Math.max(1,scale*6)));
    const occluded=Math.max(0,Math.min(1,(Math.max(a,b)-z)/Math.max(1,scale*5)));
    const light=1-.33*occluded-(c===-Infinity||d===-Infinity ? .19 : 0);
    const line=(c===-Infinity || d===-Infinity) ? 0 : Math.max(0,Math.min(1,(z-Math.min(c,d))/Math.max(1,scale*8)));
    for(let ch=0;ch<3;ch++) pixels[i*4+ch]=pixels[i*4+ch]*light+lip*(ch===2?59:52)+line*(ch===2?20:9);
  }
  if(studio){
    // Screen-space contact shadows around the rail, fasteners and furniture.
    const gap=Math.max(2,Math.ceil(scale*3.4));
    for(let y=gap;y<h-gap;y++)for(let x=gap;x<w-gap;x++){
      const i=y*w+x,z=depth[i];if(!Number.isFinite(z))continue;
      let shade=0;
      for(const step of [-gap*w,gap*w,-gap,gap]){
        shade+=Math.max(0,Math.min(1,(depth[i+step]-z)/(5*scale)));
      }
      const tint=1-.115*shade;
      for(let c=0;c<3;c++)pixels[i*4+c]*=tint;
    }
  }
  return pixels;
}

export function drawModel(canvas,faces,yaw,pitch,studio=false) {
  const {width:w,height:h}=canvas;
  canvas.getContext('2d').putImageData(new ImageData(raster(faces,w,h,yaw,pitch,studio),w,h),0,0);
}

export function modelKey(item) {
  return [item.id,item.magazine===null?'out':item.magazine?.id || '',...Object.values(item.mods||{}).filter(Boolean).map(m=>m.id).sort()].join('/');
}

export function previewGun(item,studio=false) {
  const canvas=document.createElement('canvas'), part=item.id.startsWith('mod-');
  const faces=part ? partModel(item.id,studio) : fieldModel(item,false,false,studio);
  canvas.width=850;canvas.height=364;
  canvas.tabIndex=0; canvas.setAttribute('aria-label','Rotate weapon with drag or arrow keys. Double click to reset.');
  const start=part ? .62 : studio ? .38 : .19;
  const wide=studio && !part && !/^(pistol|revolver|shotgun-(stub|twin))/.test(item.id) && innerWidth>innerHeight && innerHeight<470;
  let yaw=start,pitch=.32,drag=null,frame=0;
  function paint() {
    frame=0;
    if(studio){
      // Reduce the work while dragging, then resolve a supersampled still.
      const w=drag?640:innerWidth<900?1016:1660;
      if(canvas.width!==w){canvas.width=w;canvas.height=Math.round(w*(wide?.315:.44));}
    }
    drawModel(canvas,faces,yaw,pitch,studio);
  }
  function change(y,p) {
    yaw=y; pitch=Math.min(1.45,Math.max(-1.45,p));
    if(!frame) frame=requestAnimationFrame(paint);
  }
  canvas.onpointerdown=e=>{
    if(drag || e.button!==0) return;
    drag={x:e.clientX,y:e.clientY,yaw,pitch,id:e.pointerId};
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove=e=>{
    if(e.pointerId!==drag?.id) return;
    change(drag.yaw+(e.clientX-drag.x)*5/canvas.clientWidth,drag.pitch+(e.clientY-drag.y)*3/canvas.clientWidth);
  };
  canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>{if(drag?.id===e.pointerId){drag=null;if(studio)change(yaw,pitch);}};
  canvas.orientation=()=>[yaw,pitch];
  canvas.matchView=other=>{
    const [y,p]=other.orientation();
    if(y!==yaw || p!==pitch)change(y,p);
  };
  canvas.setView=view=>{
    if(view==='side')change(0,0);
    else if(view==='flip')change(yaw+Math.PI,pitch);
    else change(start,.32);
  };
  canvas.ondblclick=()=>canvas.setView('reset');
  canvas.onkeydown=e=>{
    const delta={ArrowLeft:[-.15,0],ArrowRight:[.15,0],ArrowUp:[0,-.15],ArrowDown:[0,.15]}[e.key];
    if(delta) { e.preventDefault(); change(yaw+delta[0],pitch+delta[1]); }
  };
  paint();
  return canvas;
}
