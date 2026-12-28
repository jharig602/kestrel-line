// Four albedos in one download. Bake them into the repeating material
// array once, so shaded terrain needs no additional sampler or draw pass.
let sheet;
if (globalThis.Image?.prototype?.decode && typeof document !== 'undefined') {
  sheet = new Image();
  sheet.src = new URL('../art/terrain.webp', import.meta.url).href;
  sheet.decode().catch(() => { sheet = null; });
}

export function finishArray(data,S) {
  const image=sheet;
  sheet=null;
  if (!image?.complete || image.naturalWidth!==1024 || image.naturalHeight!==1024) return;
  const tile=document.createElement('canvas');
  tile.width=tile.height=S;
  const ctx=tile.getContext('2d',{willReadFrequently:true});
  if(!ctx)return;
  // Tile edges blend back into the mathematically periodic undercoat.
  const edge = Float32Array.from({length:S},(_,i)=>{
    const x=Math.min(1,Math.min(i,S-1-i)/28);
    return x*x*(3-2*x);
  });
  for (const [layer,col,row,strength,mid,contrast,relief] of [
    [11,0,0,.8,91,1,.5], // moss, needles and fallen leaves
    [5,1,0,.68,107,1.02,.81], // scree
    [1,0,1,.65,117,1.13,.71], // exposed aggregate
    [8,1,1,.64,139,1.24,.41] // worn zinc
  ]) {
    ctx.drawImage(image,col*512+6,row*512+6,500,500,0,0,S,S);
    const p=ctx.getImageData(0,0,S,S).data;
    for(let y=0;y<S;y++) for(let x=0;x<S;x++){
      const i=(x+y*S)*4, j=i+layer*S*S*4, weight=strength*edge[x]*edge[y];
      const l=(p[i]+2*p[i+1]+p[i+2])*.25;
      for(let c=0;c<3;c++) {
        const v=data[j+c];
        data[j+c]=v+weight*((l-mid)*contrast+(p[i+c]-l)*.92);
      }
      data[j+3]+=weight*(l-mid)*relief;
    }
  }
  tile.width=tile.height=1;
}
