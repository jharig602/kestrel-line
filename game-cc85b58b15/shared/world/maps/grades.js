// Heights are metres at deck vertices. Project the same triangulated surface
// for feet, shadows, vegetation and the approach camera.
export function heightAt(map,x,y){
 const grid=map?.land?.heights;
 if(!grid)return 0;
 const w=map.w+1;
 x=Math.min(map.w-.00001,Math.max(0,x));y=Math.min(map.h-.00001,Math.max(0,y));
 const X=x|0,Y=y|0,k=Y*w+X,u=x-X,v=y-Y;
 return u+v<=1?grid[k]*(1-u-v)+grid[k+1]*u+grid[k+w]*v:
  grid[k+w+1]*(u+v-1)+grid[k+1]*(1-v)+grid[k+w]*(1-u);
}
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
export function grades(def,rooms,plan){
 const {id,w,h,land}=def;
 if(id==='tunnels')return;
 const W=w+1,field=land.heights=new Float32Array(W*(h+1)),pinned=new Uint8Array(field.length);
 const raw=(x,y)=>{
  const hills=Math.sin(x*.073+y*.026)*Math.cos(y*.064);
  switch(id){
   case 'checkpoint':return (1-smooth((x-72)/24))*(.55+hills*.44+1.5*smooth((65-y)/28));
   case 'garrison':return smooth((Math.abs(y-68)-56)/14)*(1.6+hills)+smooth((Math.abs(x-100)-80)/18)*(1.2+hills*.6);
   case 'freight':return smooth((y-91)/45)*(.97+.44*hills);
   case 'mill':return smooth((Math.abs(x-91)-23)/38)*(2.4+.77*hills);
   case 'blackpine':return 12*smooth((88-y)/68)+smooth((Math.abs(x-80)-18)/62)*smooth((113-y)/50)*(4+hills*2)+smooth((x-141)/58)*4;
   case 'resort':return 5.8*smooth((86-y)/41)+2.4*smooth((30-y)/25)+1.85*smooth((Math.abs(x-100)-50)/40)-4.6*smooth((y-112)/31);
   case 'quarry':return 5*smooth((54-y)/26)+2.4*smooth((Math.abs(x-102)-55)/40);
   case 'relay':return 15*smooth((153-y)/118)+4*smooth((x-142)/51)*smooth((74-y)/52)+1.3*hills;
  }
 };
 const floor=(x,y)=>y*W+x;
 for(let y=0;y<=h;y++)for(let x=0;x<=w;x++)field[floor(x,y)]=raw(x,y);
 const pads=rooms.map(q=>[q.x0-1,q.y0-1,q.x1+2,q.y1+2]);
 if(id==='resort')pads.push([59,15,138,51],[43,88,77,109]);
 if(id==='blackpine')pads.push([49,22,61,35]);
 if(def.basement)pads.push([plan.under[0],plan.under[1],plan.under[0]+16*plan.cellar.split(' ').length,plan.under[1]+18]);
 for(const a of def.marks)pads.push([a.x,a.y,a.x+a.w,a.y+a.h]);
 const shared={
  garrison:[[22,16,178,120,0]],checkpoint:[[94,0,240,144,0]],freight:[[0,0,256,92,0]],mill:[[56,0,120,138,0]],
  blackpine:[[0,72,55,82,0],[54,88,147,160,0]],resort:[[43,88,77,109,0],[59,15,138,51,6]],
  quarry:[[53,48,151,115,0]],relay:[[74,37,145,68,12]]
 }[id];
 const each=(pad,fn)=>{
  const [x,y,X,Y]=pad;
  for(let v=y;v<=Y;v++)for(let u=x;u<=X;u++)fn(floor(u,v));
 };
 // Merge intersecting foundation pads before solving the grades between them.
 let groups=pads.map(a=>[a]);
 for(let i=0;i<groups.length;i++)for(let j=i+1;j<groups.length;j++){
  if(groups[i].some(a=>groups[j].some(b=>a[0]<=b[2]&&a[1]<=b[3]&&b[0]<=a[2]&&b[1]<=a[3]))){
   groups[i].push(...groups.splice(j,1)[0]);j=i;
  }
 }
 const flat=(pad,v)=>each(pad,k=>{field[k]=v;pinned[k]=1});
 for(const group of groups){
  let n=0,sum=0;for(const pad of group)each(pad,k=>{n++;sum+=field[k]});
  const fixed=shared.find(b=>group.some(a=>a[0]<=b[2]&&a[1]<=b[3]&&b[0]<=a[2]&&b[1]<=a[3]));
  for(const pad of group)flat(pad,fixed?fixed[4]:sum/n);
 }
 for(const pad of shared)flat(pad,pad[4]);
 for(let i=0;i<58;i++)for(let y=1;y<h;y++)for(let x=1;x<w;x++){
  const k=floor(x,y);
  if(!pinned[k])field[k]=(field[k+1]+field[k-1]+field[k-W]+field[k+W])*.25;
 }
 // Bound the grade at the junctions between separately surveyed pads.
 for(let pass=0;pass<14;pass++){
  for(const s of [1,-1])for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
   const k=floor(s===1?i:w-i,s===1?j:h-j);
   if(i)field[k]=Math.min(field[k],field[k-s]+.31);
   if(j)field[k]=Math.min(field[k],field[k-s*W]+.31);
  }
  for(const group of groups){
   let min=Infinity;for(const pad of group)each(pad,k=>min=Math.min(min,field[k]));
   for(const pad of group)flat(pad,min);
  }
 }
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)land.relief[y*w+x]=Math.round(field[floor(x,y)]*10);
}
