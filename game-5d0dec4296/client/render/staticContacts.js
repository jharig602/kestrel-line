// Collect little contact shadows in floor space after parking, scaling and
// rotating the real models, before terrain lift. Do not infer footprints from
// grid reservations: a workbench has four feet, a trailer has several axles.
const block=96;
const support=new Set([
  'lorry','bus','coach','ambulance','flatbed',
  'sedan','saloon','van','semi','pickup','tow','wreck','forklift','hoist',
  'desk','bunk','meal','pew','rack','screen','machine','ward','skiRack',
  'pallet','drums','tyres','refuse','skip','cart','bagsCart','reels','spools',
  'jacks','battery','mixer','compactor','diesel','trolley','drill','spare'
]);
export function staticContacts(f,width){
  const scale=width/f.w,height=Math.round(f.h*scale);
  const across=Math.ceil(width/block),tiles=new Map();
  const reach=Math.max(1.5,scale*.275),kernel=[];
  for(let v=-Math.floor(reach);v<=reach;v++)for(let u=-Math.floor(reach);u<=reach;u++){
    const r=(u*u+v*v)/(reach*reach);
    if(r<1)kernel.push([u,v,(1-r)**3]);
  }
  const shifts=kernel.map(([u,v])=>v*block+u);
  const weights=kernel.map(([, ,k])=>k);
  function stamp(x,y,strength){
    if(x<0||y<0||x>=width||y>=height)return;
    const key=Math.floor(y/block)*across+Math.floor(x/block);
    const dx=x%block,dy=y%block,centre=dy*block+dx;
    // The strongest support wins. Adjacent triangles, paired tyres and
    // coincident boxes never multiply the darkness.
    let local=tiles.get(key);
    if(!local)tiles.set(key,local=new Uint8Array(block*block));
    if(local[centre]>=strength)return;
    if(Math.min(dx,dy,block-1-dx,block-1-dy)>=reach){
      for(let j=0;j<shifts.length;j++){
        const k=centre+shifts[j];
        local[k]=Math.max(local[k],weights[j]*strength);
      }
      return;
    }
    for(const [u,v,k] of kernel){
      const a=x+u,b=y+v;
      if(a<0||b<0||a>=width||b>=height)continue;
      const id=Math.floor(b/block)*across+Math.floor(a/block);
      let tile=tiles.get(id);
      if(!tile)tiles.set(id,tile=new Uint8Array(block*block));
      const i=b%block*block+a%block;
      tile[i]=Math.max(tile[i],k*strength);
    }
  }
  function collect({p,i},start,kind){
    if(kind&&!support.has(kind))return;
    // Only underside edges within eleven centimetres of the ground. This
    // omits the chassis, shelves and table tops, even on elevated floors.
    for(let t=i.length-3;t>=0&&3*i[t]>=start;t-=3){
      const a=3*i[t],b=3*i[t+1],c=3*i[t+2];
      if(p[a+1]>.11&&p[b+1]>.11&&p[c+1]>.11)continue;
      edge(a,b);edge(b,c);edge(c,a);
    }
    function edge(a,b){
      const h=p[a+1],k=p[b+1];
      if(h>.11||k>.11||h<-.065||k<-.065)return;
      const x=p[a]*scale,y=p[a+2]*scale;
      const dx=p[b]*scale-x,dy=p[b+2]*scale-y;
      const steps=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
      for(let j=0;j<=steps;j++){
        const t=j/steps, gap=Math.max(0,h+(k-h)*t);
        stamp(Math.floor(x+dx*t),Math.floor(y+dy*t),Math.round(103*(1-gap/.12)));
      }
    }
  }
  function paint(canvas){
    if(!tiles.size)return;
    // Draw sparse patches only once, into the existing sRGB marks canvas.
    // Rain, snow and light then act on the same marks as other ground wear.
    const patch=(canvas.ownerDocument||document).createElement('canvas');
    patch.width=patch.height=block;
    // The floor atlas is CPU-backed. Match it to avoid a GPU readback
    // for every small contact patch when WebGL is also busy.
    const g=canvas.getContext('2d'),src=patch.getContext('2d',{willReadFrequently:true});
    const image=src.createImageData(block,block);
    g.save();g.setTransform(1,0,0,1,0,0);
    g.globalAlpha=1;g.globalCompositeOperation='source-over';
    for(let i=0;i<image.data.length;i+=4){
      image.data[i]=13;image.data[i+1]=17;image.data[i+2]=21;
    }
    for(const [key,mask] of tiles){
      for(let i=0;i<mask.length;i++)image.data[i*4+3]=mask[i];
      src.putImageData(image,0,0);
      g.drawImage(patch,(key%across)*block,Math.floor(key/across)*block);
    }
    g.restore();
    tiles.clear();
  }
  return {collect,paint};
}
