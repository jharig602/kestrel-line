// Work in the original survey coordinates, before Millrace turns north.
// Only the excavation, mill channel and quay are actual water in this grid.
// Everything else marked "!" used to be outside the playable map.
export function reclaim(base,rows,land){
  const {W,H,w,h}=land,{id,contour}=base;
  const apron=new Uint8Array(w*h);
  for(let y=1;y<H;y++)for(let x=1;x<W;x++){
    const c=rows[y][x];
    if(c==='!'){
      const pit=id==='quarry'&&x>60&&x<142&&y>50&&y<114;
      const stream=id==='mill'&&Math.abs(x-104-9*Math.sin(y*.052)-3*Math.sin(y*.107))<12;
      const dock=id==='freight'&&x>=348&&y>27&&y<111&&x<384;
      if(pit||stream||dock)continue;
    }else if(c==='f'){
      // Retain gangways, guard yards, the belt crossing and lock rails.
      const keep={
        checkpoint:x>=7&&x<=90&&(y===42||y===43||y===74),
        freight:x>=294&&x<=332&&y>=11&&y<=112,
        mill:[31,37,72,84,117,123].includes(y)&&x>72&&x<136,
        quarry:(y===79||y===85)&&x>=67&&x<=134,
        blackpine:x===143&&y>=57&&y<=63,
        resort:true,relay:x>=24&&x<=79&&y<=59
      };
      if(keep[id])continue;
    }else{
      const edge=x===contour.W-1||y===contour.H-1;
      const oldWall=edge&&((id==='checkpoint'&&c==='b')||(id==='freight'&&c==='#'));
      const collar=c==='R'&&(id==='relay'||id==='resort')&&
        (x===W-1||y===H-1||y>=contour.H-1||x===contour.W-1||
          [-1,0,1].some(d=>base.floors[0][y+d]?.slice(x-1,x+2).includes('!')));
      if(!oldWall&&!collar)continue;
    }
    apron[y*w+x]=1;
    rows[y][x]='.';
  }
  return apron;
}

// Cut a succession of overlapping discs along a smooth interpolating curve.
// The low-frequency width changes are independent of the prop placement seed.
export function watercourse(points,r,land,rows,apron){
  const {w,h,W,H}=land;
  const path=[];
  let distance=0;
  for(let k=1;k<points.length;k++){
    const a=points[k-2]||points[0],b=points[k-1],c=points[k],d=points[k+1]||c;
    const n=Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1]));
    for(let j=k===1?0:1;j<=n;j++){
      const t=j/n;
      const coord=i=>b[i]+.5*t*(c[i]-a[i]+t*(2*a[i]-5*b[i]+4*c[i]-d[i]+t*(3*(b[i]-c[i])+d[i]-a[i])));
      const x=coord(0),y=coord(1);
      if(j%4===0||j===n)path.push([x,y]);
      const width=r*(1+.13*Math.sin(distance*.094)+.062*Math.cos(distance*.221));
      distance++;
      for(let v=Math.max(1,Math.ceil(y-width));v<=Math.min(y+width,h-2);v++){
        const dx=Math.sqrt(Math.max(0,width*width-(v-y)**2));
        for(let u=Math.max(1,Math.ceil(x-dx));u<=Math.min(x+dx,w-2);u++){
          if(u>=W||v>=H||apron[v*w+u])rows[v][u]='!';
        }
      }
    }
  }
  land.lines.push({kind:'water',points:path,r});
}

// Roads split a stream into reaches. Fill any isolated slivers and one-cell
// puddles left by those cuts, without moving a road, stash or structure.
export function finishBanks(a,w,h){
  const seen=new Uint8Array(w*h);
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
    const i=y*w+x;
    if(a[y][x]!=='!'||seen[i])continue;
    const pool=[i];
    seen[i]=1;
    for(const p of pool)for(const j of [p-w,p+w,p-1,p+1]){
      if(!seen[j]&&a[Math.floor(j/w)]?.[j%w]==='!'){
        seen[j]=1;pool.push(j);
      }
    }
    if(pool.length<90)for(const j of pool)a[Math.floor(j/w)][j%w]='.';
  }
}
