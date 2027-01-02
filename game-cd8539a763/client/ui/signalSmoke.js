// Density and self-shadow are shared by all dyes and light levels. One
// small texture per variant is cached on demand, never read back per frame.
const N=128, sprites=new Map();
const pigments={
  ruby:[[68,19,33],[183,37,49],[255,152,130]],
  sapphire:[[17,33,69],[42,91,184],[150,208,252]],
  ochre:[[68,39,22],[196,123,28],[253,216,137]],
  smoke:[[48,57,66],[131,141,145],[227,226,216]]
};
const sat=x=>Math.min(1,Math.max(0,x));
const ease=x=>x*x*(3-2*x);
const mix=(a,b,t)=>a+(b-a)*t;
let density;
function billow(){
  const field=new Float32Array(N*N);
  let seed=9013;
  for(let step=32;step>=2;step/=2){
    const stride=N/step+1,grid=new Float32Array(stride*stride);
    for(let i=0;i<grid.length;i++)grid[i]=(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296-.5;
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){
      const k=Math.floor(y/step)*stride+Math.floor(x/step),u=ease(x%step/step),v=ease(y%step/step);
      field[y*N+x]+=Math.pow(step/32,.72)*mix(mix(grid[k],grid[k+1],u),mix(grid[k+stride],grid[k+stride+1],u),v);
    }
  }
  for(let i=0;i<field.length;i++){
    const x=(i%N-63.5)/64,y=((i>>7)-63.5)/64;
    field[i]=sat(1-x*x-y*y+field[i]*.63)*sat((1-x*x-y*y)*4);
  }
  return field;
}
function sprite(kind,light){
  const key=kind+light;
  if(sprites.has(key))return sprites.get(key);
  density??=billow();
  const c=document.createElement('canvas');c.width=c.height=N;
  const ctx=c.getContext('2d'),img=ctx.createImageData(N,N);
  const ramp=pigments[kind]||pigments.smoke;
  for(let i=0;i<density.length;i++){
    const d=density[i], y=(i>>7)/N;
    const slope=d-(density[i-N*5-2]||0);
    const value=sat(.38+.79*(.56-y)+.18*d+slope*.94);
    const j=value<.5?0:1;
    for(let k=0;k<3;k++){
      const dye=mix(ramp[j][k],ramp[j+1][k],2*value-j);
      img.data[4*i+k]=dye*[.33,.68,1][light]+(2-light)*[3,6,10][k];
    }
    img.data[4*i+3]=255*ease(sat(d*1.36));
  }
  ctx.putImageData(img,0,0);sprites.set(key,c);return c;
}
export function signalSmoke(g,kind,t,radius,light){
  if(radius<=0)return;
  const puff=sprite(kind,light),offset=({ruby:1.1,ochre:-.8,sapphire:2.4})[kind]||0;
  g.scale(1,.86);
  // Dense base, then rolling lobes from the ground toward the crown.
  g.drawImage(puff,-radius,-radius,2*radius,2*radius);
  for(let i=0;i<14;i++){
    const phase=i*2.4+t*.094+offset,r=radius*.67*Math.sqrt((14-i)/14);
    const x=r*Math.cos(phase),y=r*Math.sin(phase)-radius*(.065+.068*Math.sin(i+t*.71));
    const size=radius*(.54+.106*Math.sin(i+t*.83));
    g.save();g.translate(x,y);g.rotate(Math.sin(i*17+t*.33)*.64);
    if(i%2)g.scale(-1,1);
    g.drawImage(puff,-size,-size,size*2,size*2);
    g.restore();
  }
}
