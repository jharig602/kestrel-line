// A length of standing seam sheet, including the rolled locks. Positions
// are absolute so seams match the steel swatch even across a change of pitch.
export function roofing(model,x,span,z0,z1,h0,h1,tint){
  const {skin}=model,rise=(h1-h0)/(z1-z0);
  model.steel=true;
  const edges=[x-span];
  for(let i=Math.ceil((x-span+.065)/.79);i*.79<x+span-.065;i++)edges.push(i*.79);
  edges.push(x+span);
  const uv=(u,v)=>[Math.max(0,Math.min(3,span-Math.abs(u-x),v-z0,z1-v)),0];
  const p=(u,v,t)=>[u,h0+rise*(v-z0)+t,v];
  const section=(l,r,left,right,colour)=>{
    const dx=(right-left)/(r-l),s=Math.hypot(dx,1,rise);
    const normal=[-dx/s,1/s,-rise/s];
    const n=Math.max(2,Math.ceil((z1-z0)/2.25));
    for(let j=0;j<n;j++){
      const a=z0+j*(z1-z0)/n,b=z0+(j+1)*(z1-z0)/n;
      skin.quad(p(l,b,left),p(r,b,right),p(r,a,right),p(l,a,left),
        normal,[uv(l,b),uv(r,b),uv(r,a),uv(l,a)],colour);
    }
  };
  for(let i=1;i<edges.length;i++){
    const c=tint.map(n=>n*(.982+.064*Math.cos(i*12.09+x)));
    const lock=c.map(n=>n*1.18),a=edges[i-1],b=edges[i];
    section(a+.019,b-.019,0,0,c);
    section(a,a+.019,.045,0,lock);
    section(b-.019,b,0,.045,lock);
  }
}
