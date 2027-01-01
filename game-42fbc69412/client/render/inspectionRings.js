// Subdivide actual turned sections, including taper shoulders and end caps.
// A panel, interrupted vent or hex nut must retain its original profile.
// Only the inspection canvas needs the extra samples.
const same=(a,b)=>a.every((v,i)=>Math.abs(v-b[i])<1e-5);
// Some stacked optics trim the top of the main tube to seat the second
// sight. Reconstruct the centre from its widest chord and lower arc.
// Leave the cut edges linear so the two sights still meet.
function clipped(row){
  const n=row.length;
  if(n%4||row.some(p=>p[0]!==row[0][0]))return;
  const y=(row[0][2]+row[n/2][2])/2, r=Math.abs(row[0][2]-y),x=row[0][1];
  if(r<.1)return;
  const sign=Math.sign(row[0][2]-y)*Math.sign(row[1][1]-x);
  let intact=0;
  for(let i=0;i<n;i++){
    const t=i*2*Math.PI/n;
    const h=x+Math.sign(row[1][1]-x)*r*Math.sin(t);
    if(Math.abs(row[i][2]-y-(row[0][2]-y)*Math.cos(t))>1.e-4||row[i][1]>h+.0001)return;
    if(Math.abs(row[i][1]-h)<.0001)intact++;
    else if(h<=x)return;
  }
  if(intact>=n*.67 && sign)return {ax:0,u:1,v:2,x,y,r,trim:true};
}
function circle(row){
  const n=row.length;
  if(n<12)return;
  const ax=[0,1,2].find(k=>row.every(p=>Math.abs(p[k]-row[0][k])<1e-5));
  if(ax==null)return;
  const u=(ax+1)%3,v=(ax+2)%3;
  let x=0,y=0;
  for(const p of row){x+=p[u];y+=p[v];}
  x/=n;y/=n;
  const r=Math.hypot(row[0][u]-x,row[0][v]-y);
  if(r<.1)return;
  const chord=2*r*Math.sin(Math.PI/n);
  for(let i=0;i<n;i++){
    const p=row[i],q=row[(i+1)%n];
    if(Math.abs(Math.hypot(p[u]-x,p[v]-y)-r)>.0001||
       Math.abs(Math.hypot(p[u]-q[u],p[v]-q[v])-chord)>.0001)return clipped(row);
  }
  return {ax,u,v,x,y,r};
}
function arc(row,{u,v,x,y,r,trim},steps){
  const out=[];
  for(let i=0;i<row.length;i++){
    const a=row[i],b=row[(i+1)%row.length];
    const cut=trim && (Math.hypot(a[u]-x,a[v]-y)<r-.0001 || Math.hypot(b[u]-x,b[v]-y)<r-.0001);
    out.push(a);
    for(let j=1;j<steps;j++){
      const p=a.slice(),dx=a[u]-x+(b[u]-a[u])*j/steps,dy=a[v]-y+(b[v]-a[v])*j/steps;
      const k=cut?1:r/Math.hypot(dx,dy);
      p[u]=x+dx*k;p[v]=y+dy*k;out.push(p);
    }
  }
  return out;
}
export function inspectionRings(faces,isolated){
  const out=[],samples=isolated?64:32;
  for(let i=0;i<faces.length;i++){
    const f=faces[i],p=f.pts;
    if(p.length>=12 && p.length<samples){
      const c=circle(p);
      if(c){out.push({...f,pts:arc(p,c,Math.ceil(samples/p.length))});continue;}
    }
    if(p.length!==4||!faces[i+1]||faces[i+1].pts.length!==4){out.push(f);continue;}
    // Both kit builders emit adjacent quads, with opposite choices of first edge.
    const next=faces[i+1].pts;
    const reverse=same(p[1],next[0])&&same(p[2],next[3]);
    if(!reverse&&!(same(p[3],next[0])&&same(p[2],next[1]))){out.push(f);continue;}
    const a=[],b=[];
    let closed=false;
    for(let j=i;j<faces.length&&j<i+64;j++){
      const q=faces[j].pts;
      if(q.length!==4)break;
      const u=q[reverse?1:3],v=q[2];
      a.push(q[0]);b.push(q[reverse?3:1]);
      if(same(u,a[0])&&same(v,b[0])){closed=true;break;}
      const n=faces[j+1]?.pts;
      if(n?.length!==4||!same(u,n[0])||!same(v,n[reverse?3:1]))break;
    }
    const ca=closed&&circle(a),cb=ca&&circle(b);
    if(!cb||ca.ax!==cb.ax||a.length>=samples){out.push(f);continue;}
    const count=Math.ceil(samples/a.length),left=arc(a,ca,count),right=arc(b,cb,count);
    for(let j=0;j<left.length;j++){
      const k=(j+1)%left.length;
      const pts=reverse?[left[j],left[k],right[k],right[j]]:[left[j],right[j],right[k],left[k]];
      const old=faces[i+Math.floor(j/count)];
      // Analytical slope for the taper between two coaxial sections.
      const axial=right[j][0]-left[j][0];
      const taper=ca.ax===0 && cb.ax===0 && !ca.trim && !cb.trim &&
        Math.abs(axial)>.0001 && Math.abs(ca.x-cb.x)+Math.abs(ca.y-cb.y)<.0001;
      out.push(taper?{...old,pts,round:[ca.x,ca.y,ca.r,(ca.r-cb.r)/axial]}:{...old,pts});
    }
    i+=a.length-1;
  }
  return out;
}
