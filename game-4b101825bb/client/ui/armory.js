import { engraving, etch, boltFace } from '../render/engraving.js';
import { inspectionRings } from '../render/inspectionRings.js';
import { ITEMS } from '../../shared/items/registry.js';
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
    const text=stamp && studio && scale*stamp.height>=8 ? engraving(stamp) : null;
    const bolt=studio && scale>2 && boltFace(faces[f]);
    const glass=material==='glass', check=material==='check';
    const matte=check||material==='polymer'||material==='rubber'||material==='cloth';
    const wood=grain||material==='wood';
    const gloss=wood?.24:material==='rubber'?.09:matte?.19:material==='satin'?1.12:.86;
    const red=color>>16,green=(color>>8)&255,blue=color&255;
    const grey=.26*red+.6*green+.14*blue;
    const saturation=glass?1:wood?.78:matte?.71:.74;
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
          const dy=ty-round[0],dz=tz-round[1],radius=Math.sqrt(dy*dy+dz*dz+1e-9);
          const dx=(round[3]||0)*radius,back=sy*dx+cy*dz;
          const flip=(back*cp+dy*sp<0?-1:1)/Math.sqrt(radius*radius+dx*dx);
          Xn=(cy*dx-sy*dz)*flip;Yn=(sp*back-cp*dy)*flip;Zn=(cp*back+sp*dy)*flip;
        }
        const up=Math.max(0,.59*Zn-.35*Xn-.72*Yn);
        const rim=Math.max(0,.48*Zn+.63*Xn-.58*Yn);
        const band=Math.max(0,1-Math.abs(x/w*.68+y/h-.71)*2.6);
        const sweep=Math.max(0,1-3.3*Math.abs(Yn+.33+.11*Xn+.10*(x/w-.5)));
        const strip=sweep*sweep*(.36+.64*band);
        const glint=Math.max(0,1-6*Math.abs(Yn-.32+.18*Xn));
        // Avalanche the low bits. The old two-axis XOR formed visible squares
        // on magnified faces. Anchor the brushed finish to three model axes.
        const U=tx+.57*tz,V=ty+.38*tz;
        let hash=Math.imul(Math.floor(U*8),0x7feb352d)^Math.imul(Math.floor(V*8),0x846ca68b);
        hash=Math.imul(hash^(hash>>>16),0x45d9f3b);
        const fleck=((hash^(hash>>>16))&255)/255-.5;
        const grainAxis=ty+.26*tz+.045*tx;
        const vein=wood?grainAxis+Math.sin(tx*.034+grainAxis*.13)*1.42+
          Math.sin(.083*tx+.26*grainAxis)*.55+Math.sin(.015*tx+grainAxis*.5)*.49:0;
        const grainLight=wood?Math.sin(vein*.53+Math.sin(tx*.032))*9+
          Math.sin(vein*2.2)*4-13*(.5+.5*Math.sin(vein*4.7))**8:0;
        const stipple=check?Math.cos((ty+tx)*2.24)*Math.cos((ty-tx)*2.24)*17:0;
        const brush=Math.sin(V*26.3+U*.062)*Math.sin(V*7.4+U*.13);
        const patch=Math.sin(U*.33+V*.2)*Math.cos(V*.29-U*.13);
        const tool=matte||wood?0:brush*Math.min(5,scale*.65)+patch*1.9;
        const exposure=(.28+.74*up+.16*rim+.125*band)*(matte?.9:wood?.93:.88);
        // The long softbox runs over the receiver. A narrower card catches
        // polished edges and rolls across the barrel as it turns.
        const rake=Math.max(0,1-4.2*Math.abs(Yn+.11+.35*Xn+.23*(x/w-.5)));
        const softbox=Math.max(0,1-2.8*Math.abs(Yn+.21+.21*Xn+.48*(y/h-.5)+.36*(x/w-.5)));
        const grazing=1-Math.min(1,Zn);
        const reflect=gloss*(strip*72+glint*glint*30+rim*rim*rim*14+
          softbox*softbox*(10+23*band)+rake*rake*(12+17*band)+grazing*grazing*32);
        const scuff=glass||wood||!edge?0:Math.max(0,patch+brush*.16+fleck*.51-.29)*52*up;
        const value=grainLight+stipple+tool+fleck*(matte?14:9)+reflect+
          (edge?up*11+rim*6:0)+scuff+patch*(matte?3:1);
        let r0=R*exposure+value+up*5+rim*6+(wood?6:0);
        let g0=G*exposure+value+up*4+reflect*.046;
        let b0=B*exposure+value+(1-up)*6+reflect*.14;
        if(bolt){
          const da=(tx-bolt.x)/bolt.r,db=(ty-bolt.y)/bolt.r;
          const rim=Math.sqrt(da*da+db*db);
          const cut=Math.max(Math.abs(db),.866*Math.abs(da)+.5*Math.abs(db));
          const inner=cut<.39?.24:cut<.48?.56+.68*(da+db):1;
          const sheen=rim>.79?-(db+.52*da)*36:0;
          r0=r0*inner+sheen;g0=g0*inner+sheen;b0=b0*inner+sheen;
        }
        if(text){
          const {u,v,width,height,side}=stamp;
          const a=side===1?(tx-u)/width:1-(tx-u)/width,b=1-(ty-v)/height;
          const pix=9/(scale*height),lit=etch(text,a,b,pix);
          const groove=etch(text,a,b+.088,pix);
          const mark=lit*126-groove*19;
          r0+=mark;g0+=mark*.98;b0+=mark*.89;
        }else if(stamp){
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
          const line=v+.19*u+.22*sy+.14*sp+.12*radius*radius;
          const sky=Math.max(0,Math.min(1,.5+6*line));
          const ring=Math.max(0,1-16*Math.abs(radius-.84));
          const fall=Math.max(0,1-radius*radius);
          const window=Math.max(0,1-8*Math.abs(line-.36))*Math.max(0,1-1.36*Math.abs(u+.28));
          const flare=Math.max(0,1-10*Math.hypot(u+.35+.28*sy,v-.45));
          const ghost=Math.max(0,1-7*Math.hypot(u-.24-.23*sy,v+.32));
          const k=(.16+.43*sky)*(.18+.82*fall);
          const shine=flare*flare*178+window*82;
          r0=R*k+shine+7+ghost*35+ring*26;g0=G*k+shine+22*sky*fall+ring*16;
          b0=B*k+shine+43*sky*fall+ring*34+ghost*31;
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
    // Compare opposed samples so a slanted plane never shadows itself.
    // The shorter radius seats pins and seams, the longer seats the optics.
    const near=Math.max(1,Math.min(6,Math.round(scale*.72)));
    const far=Math.max(3,Math.min(20,Math.round(scale*3.8)));
    for(const gap of [near,far]){
      const vertical=gap*w,diagonal=Math.ceil(gap*.71),u=diagonal*(w+1),v=diagonal*(w-1);
      for(let y=gap;y<h-gap;y++)for(let x=gap;x<w-gap;x++){
        const i=y*w+x,z=depth[i];if(z===-Infinity)continue;
        const k=1-.096*(cavity(depth,i,z,gap,gap)+cavity(depth,i,z,vertical,gap)+
          cavity(depth,i,z,u,gap)+cavity(depth,i,z,v,gap));
        pixels[i*4]*=k;pixels[i*4+1]*=k;pixels[i*4+2]*=k;
      }
    }
  }
  return pixels;
}

function cavity(depth,i,z,stride,gap){
  const a=depth[i-stride]-z,b=depth[i+stride]-z;
  if(a===-Infinity||b===-Infinity)return 0;
  return Math.min(1,Math.max(0,(a+b)/gap-.13)*.86);
}

export function drawModel(canvas,faces,yaw,pitch,studio=false) {
  const {width:w,height:h}=canvas;
  canvas.getContext('2d').putImageData(new ImageData(raster(faces,w,h,yaw,pitch,studio),w,h),0,0);
}

export function modelKey(item) {
  return [item.id,item.magazine===null?'out':item.magazine?.id || '',...Object.values(item.mods||{}).filter(Boolean).map(m=>m.id).sort()].join('/');
}

export function previewGun(item,studio=false) {
  const canvas=document.createElement('canvas'), part=ITEMS[item.id]?.type==='mod';
  const raw=part ? partModel(item.id,true) : fieldModel(item,false,false,true);
  const faces=inspectionRings(raw,part);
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
    drawModel(canvas,drag?raw:faces,yaw,pitch,!drag);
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
  canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>{if(drag?.id===e.pointerId){drag=null;change(yaw,pitch);}};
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
