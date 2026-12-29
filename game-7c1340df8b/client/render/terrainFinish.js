// Bake the surface colours into the repeating material
// array once, so shaded terrain needs no additional sampler or draw pass.
// All sheets start loading at module import. If the first view beats the
// decoder, finish the same texture after decode without rebuilding scenes.
function sheet(file){
  if(!globalThis.Image?.prototype?.decode||typeof document==='undefined')return;
  const image=new Image();
  image.src=file;
  return image;
}
const ground=sheet(new URL('../art/terrain.webp',import.meta.url).href);
const outdoors=sheet(new URL('../art/outdoors.webp',import.meta.url).href);
const workshop=sheet(new URL('../art/workshop.webp',import.meta.url).href);
export function finishArray(data,S,refresh){
  // No shared destination between the new layers and the other asynchronous
  // sheets. Rock, foliage and steel details have independent height channels.
  const apply=(image,recipes)=>{
    if(!image)return;
    if(image.complete&&image.naturalWidth===1024)bake(data,S,image,recipes);
    else image.decode().then(()=>{
      if(image.naturalWidth!==1024||image.naturalHeight!==1024)return;
      bake(data,S,image,recipes);refresh();
    }).catch(()=>{}); // Keep the procedural layer offline.
  };
  apply(outdoors,[
    [10,0,0,.89,119,1.24,1.15], [0,1,1,.94,194,1.1,1.04],
    [12,1,0,1,82,1.10,1.05], [13,0,1,1,123,1.12,.84],
    [14,0,0,1,119,1.10,1.10],
  ]);
  apply(ground,[[11,0,0,.8,91,1,.5],[5,1,0,.68,107,1.02,.81]]);
  apply(workshop,[
    [6,0,0,.78,138,1.06,.62], [2,1,0,.82,143,1.18,.53],
    [1,0,1,.87,83,1.08,.74], [8,1,1,.84,153,1.15,.42],
    [4,1,1,.46,153,.94,.24], [9,1,0,.54,143,.96,.39],
  ]);
}
function bake(data,S,image,recipes) {
  const tile=document.createElement('canvas');
  tile.width=tile.height=S;
  const ctx=tile.getContext('2d',{willReadFrequently:true});
  if(!ctx)return;
  // Tile edges blend back into the mathematically periodic undercoat.
  const edge = Float32Array.from({length:S},(_,i)=>{
    const x=Math.min(1,Math.min(i,S-1-i)/28);
    return x*x*(3-2*x);
  });
  for (const [layer,col,row,strength,mid,contrast,relief] of recipes) {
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
