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
    return [u,v,cp*back+sp*y,x,y,z];
  }));
  const scale=.94*Math.min(w/(right-left),h/(bottom-top));
  // Front-to-back order rejects hidden layers before material sampling.
  // Original index breaks ties between coplanar markings deterministically.
  const order=projected.map((a,f)=>({f,z:a.reduce((sum,p)=>sum+p[2],0)/a.length}));
  order.sort((a,b)=>b.z-a.z||a.f-b.f);
  for(const {f} of order) {
    const a=projected[f], {color,grain,material,round,edge,stamp}=faces[f];
    const glass=material==='glass', check=material==='check',matte=check||material==='polymer';
    const gloss=grain?.14:matte?.24:material==='satin'?1.16:1;
    const red=color>>16,green=(color>>8)&255,blue=color&255;
    const grey=.26*red+.6*green+.14*blue;
    const saturation=glass?1:grain?.96:matte?.88:.89;
    const R=grey+(red-grey)*saturation,G=grey+(green-grey)*saturation,B=grey+(blue-grey)*saturation;
    const lens=glass&&!round?faces[f].lens:null;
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
      if(det>-.0001) continue;
      const nx=(v*r-t*d)/det,ny=(s*d-u*r)/det,nz=1/Math.hypot(nx,ny,1);
      // Retain a continuous normal across the facets of a turned tube.
      const fx=nx*nz,fy=ny*nz;
      const x0=Math.max(0,Math.floor(Math.min(X,b[0],c[0]))),x1=Math.min(w-1,Math.ceil(Math.max(X,b[0],c[0])));
      const y0=Math.max(0,Math.floor(Math.min(Y,b[1],c[1]))),y1=Math.min(h-1,Math.ceil(Math.max(Y,b[1],c[1])));
      for(let y=y0;y<=y1;y++) for(let x=x0;x<=x1;x++) {
        const l=((x-X)*t-(y-Y)*s)/det, m=((y-Y)*u-(x-X)*v)/det;
        if(l<0||m<0||l+m>1) continue;
        const z=Z+l*d+m*r, at=y*w+x;
        if(z<depth[at]) continue;
        depth[at]=z;
        const tx=a[0][3]*(1-l-m)+b[3]*l+c[3]*m, ty=a[0][4]*(1-l-m)+b[4]*l+c[4]*m;
        const tz=a[0][5]*(1-l-m)+b[5]*l+c[5]*m;
        let Xn=fx,Yn=fy,Zn=nz;
        if(round){
          const dy=(ty-round[0])/round[2],dz=(tz-round[1])/round[2];
          const flip=dz*cy*cp+dy*sp<0?-1:1;
          Xn=-sy*dz*flip;Yn=(sp*cy*dz-cp*dy)*flip;Zn=(cp*cy*dz+sp*dy)*flip;
        }
        const up=Math.max(0,.59*Zn-.35*Xn-.72*Yn);
        const rim=Math.max(0,.48*Zn+.63*Xn-.58*Yn);
        const band=Math.max(0,1-Math.abs(x/w*.68+y/h-.71)*2.6);
        const sweep=Math.max(0,1-3.3*Math.abs(Yn+.33+.11*Xn+.10*(x/w-.5)));
        const strip=sweep*sweep*(.36+.64*band);
        const glint=Math.max(0,1-6*Math.abs(Yn-.32+.18*Xn));
        const hash=Math.imul(Math.floor(tx*2+tz*.86),47583)^Math.imul(Math.floor(ty*2.4+tz*1.63),15433);
        const fleck=((hash^(hash>>>7))&15)-7;
        const vein=grain?ty+.16*tz+.035*tx+Math.sin(tx*.041+ty*.04)*1.27:0;
        const grainLight=grain?Math.sin(vein*.71+Math.sin(tx*.035))*10+Math.sin(vein*2.1+Math.sin(tx*.022))*5+
          Math.sin(vein*4+Math.sin(tx*.094))*2:0;
        const stipple=check?Math.cos((ty+tx)*2.24)*Math.cos((ty-tx)*2.24)*15:0;
        const tool=matte||grain?0:Math.sin(ty*4.95+tz*2.11+tx*.023)*1.6;
        const exposure=(.39+.67*up+.18*rim+.125*band)*(matte?.95:grain?1.01:.94);
        // A cool skylight and a warm strip bounce on opposing edges.
        // Their position follows the turntable, grain stays in model space.
        const rake=Math.max(0,1-3.9*Math.abs(Yn+.11+.35*Xn+.19*(x/w-.5)));
        const reflect=gloss*(strip*54+glint*glint*24+rim*rim*rim*13+band*band*9+
          rake*rake*(9+18*band));
        // Blued receivers and stamped rims show interrupted wear, never
        // a continuous bright outline. Use part coordinates in every view.
        const scuff=glass||grain?0:edge&&fleck>4?18*up:0;
        const mottling=studio?Math.sin(tx*.43+tz*.23)*Math.cos(ty*.28+tx*.06):0;
        let value=grainLight+stipple+tool+fleck*(matte?1.02:.66)+reflect+
          (edge?up*13+rim*6:0)+scuff+mottling*(matte?4:2);
        let r0=R*exposure+value+up*5+rim*8+(grain?6:0);
        let g0=G*exposure+value+up*4+reflect*.035;
        let b0=B*exposure+value+(1-up)*6+reflect*.17;
        if(stamp){
          const {u,v,width,height,side,letters}=stamp;
          const sx=Math.floor((side===1?tx-u:u+width-tx)/width*letters.length/5);
          const sy=Math.floor((v+height-ty)*5/height);
          const ink=letters[25*Math.floor(sx/5)+5*sy+sx%5];
          if(ink){
            const value=Math.min(1,scale*height/6);
            r0+=value*124;g0+=value*122;b0+=value*104;
          }
        }
        if(lens){
          // A coated objective reflects a moving horizon under a dark rim.
          const u=(tz-lens[1])/lens[2],v=(ty-lens[0])/lens[2];
          const radius=Math.sqrt(u*u+v*v);
          const line=v+.29*u+.17*sy+.11*sp;
          const sky=Math.max(0,Math.min(1,.52+3*line));
          const edge=Math.max(0,1-3.7*Math.abs(radius-.89));
          const flare=Math.max(0,1-6*Math.hypot(u+.31+.28*sy,v-.39));
          const k=(.39+.53*sky+.32*edge)*(1-.5*radius);
          const shine=flare*flare*209+Math.max(0,1-Math.abs(line-.27)*6)*47;
          r0=R*k+shine+7;g0=G*k+shine+19*sky;b0=B*k+shine+51*sky+15*edge;
        }
        pixels[at*4]=r0;pixels[at*4+1]=g0;pixels[at*4+2]=b0;
        pixels[at*4+3]=255;
      }
    }
  }
  // Use the existing depth buffer for brushed edge light, contact shade and
  // a dark lower edge. Work in screen pixels, even when the gun is turned.
  const radius=Math.max(1,Math.round(scale*.58)), down=radius*w;
  for(let y=radius;y<h-radius;y++) for(let x=radius;x<w-radius;x++){
    const i=y*w+x,z=depth[i]; if(z===-Infinity) continue;
    const a=depth[i-down],b=depth[i-radius],c=depth[i+down],d=depth[i+radius];
    const lip=Math.max(0,Math.min(1,(z-Math.min(a,b))/Math.max(1,scale*6)));
    const occluded=Math.max(0,Math.min(1,(Math.max(a,b)-z)/Math.max(1,scale*5)));
    const light=1-.33*occluded-(c===-Infinity||d===-Infinity ? .19 : 0);
    const line=(c===-Infinity || d===-Infinity) ? 0 : Math.max(0,Math.min(1,(z-Math.min(c,d))/Math.max(1,scale*8)));
    for(let ch=0;ch<3;ch++) pixels[i*4+ch]=pixels[i*4+ch]*light+lip*(ch===2?27:24)+line*(ch===2?8:5);
  }
  if(studio){
    // Screen-space contact shadows around the rail, fasteners and furniture.
    const gap=Math.max(2,Math.ceil(scale*3.4));
    const taps=[-gap*w,gap*w,-gap,gap];
    for(let y=gap;y<h-gap;y++)for(let x=gap;x<w-gap;x++){
      const i=y*w+x,z=depth[i];if(!Number.isFinite(z))continue;
      let shade=0;
      for(const step of taps){
        shade+=Math.max(0,Math.min(1,(depth[i+step]-z)/(5*scale)));
      }
      const tint=1-.103*shade;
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
