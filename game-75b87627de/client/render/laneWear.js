// The simulation records metal under trains and rock along the mine access
// trail. Only the renderer's upload buffer gets the finer paint substrate.
// The actual rails and sleepers are already modelled above the ballast.
export function roadBed(map,z,base,layer){
  if(z||!map.land?.lines)return;
  const {openAir,w}=map.floors[z];
  if(!openAir)return;
  if(map.id==='freight'){
    for(const {kind,points} of map.land.lines)if(kind==='rail'){
      for(let j=1;j<points.length;j++){
        const [x,y]=points[j-1],[u,v]=points[j];
        // The port's four through tracks run west to east. Follow the
        // steel centreline, including the overlap at each survey joint.
        for(let a=x;a<=u;a++){
          const b=y+(v-y)*(a-x)/(u-x||1);
          for(let k=Math.ceil(b-1.55);k<=Math.floor(b+1.55);k++){
            const i=k*w+a;
            if(openAir[i]&&base[i]===layer.metal)base[i]=layer.road;
          }
        }
      }
    }
  }else if(map.id==='quarry'){
    // The service trail ends at the north edge of the rim road. Its
    // round end previously punched through both lanes of the haul route.
    for(let y=35;y<=42;y++)for(let x=100;x<=104;x++){
      const i=y*w+x;
      if(openAir[i]&&base[i]===layer.rock)base[i]=layer.road;
    }
  }
}

// Once per floor texture, in metres. Keep the chart and moving detail
// window free of extra work. Use local seeds so entrances and pickups
// retain exactly the same decoration from one bake to the next.
export function laneWear(g,lines,id){
  const winter=id==='resort'||id==='relay';
  g.save();g.setLineDash([]);g.lineCap='round';
  for(const {kind,points,r,neck} of lines){
    const rail=kind==='rail'&&id==='freight';
    if(!rail&&kind!=='road')continue;
    for(let j=1;j<points.length;j++){
      const [x,y]=points[j-1],[u,v]=points[j],n=Math.hypot(u-x,v-y);
      if(n<(rail?1:17))continue;
      let seed=Math.imul(x+3,78539)^Math.imul(y+9,53239)^Math.imul(j,2683);
      const roll=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
      g.save();g.translate(x,y);g.rotate(Math.atan2(v-y,u-x));
      if(rail){
        // Tamped stone falls away beyond the timber. Vary the loose toe
        // down each side without drawing a second set of ties.
        for(const side of [-1,1]){
          for(let a=0;a<n;a+=.35+roll()*.4){
            const b=side*(1.35+roll()*.72);
            g.fillStyle=roll()<.5?'#47352783':'#b8a8907c';
            g.fillRect(a,b,.14+.41*roll(),side*(.09+.19*roll()));
            g.fillStyle='#18181288';
            g.fillRect(a+.08,b+.12*side,.13,.068);
          }
        }
      }else{
        // Keep repairs back from junction returns and narrow single-lane
        // necks. A weathered saw cut, bitumen edge and wheel streaks
        // distinguish the replacement mat from the original asphalt.
        for(let a=7+roll()*6;a<n-8;a+=11+roll()*16){
          if(neck&&Math.hypot(neck[0]-x-a*(u-x)/n,neck[1]-y-a*(v-y)/n)<neck[4]+4)continue;
          const sign=roll()<.5?-1:1,d=Math.min(2.8+roll()*4.6,n-5-a);
          const inner=sign*(.26+roll()*.37),outer=sign*(r-.41);
          g.beginPath();g.moveTo(a,inner);g.lineTo(a+d,inner+.08);
          g.lineTo(a+d-.16,outer);g.lineTo(a+.07,outer);g.closePath();
          g.fillStyle=winter?'#26364a39':roll()<.68?'#10192148':'#c3b6a92c';g.fill();
          g.strokeStyle='#15171974';g.lineWidth=.066;g.stroke();
          g.lineWidth=.16;g.strokeStyle=winter?'#d9e8ef8e':'#bcaa8b5f';
          g.beginPath();g.moveTo(a+.16,outer);g.lineTo(a+d-.32,outer);g.stroke();
          for(const tyre of [-1,1]){
            const h=sign*r*.5+tyre*.72*Math.min(r/3,1);
            g.strokeStyle='#13161733';g.lineWidth=.36;
            g.beginPath();g.moveTo(a-.7,h);g.lineTo(a+d+.7,h+.085);g.stroke();
          }
        }
      }
      g.restore();
    }
  }
  g.restore();
}

// The northern siding is tagged as metal for footsteps. It is exposed
// ballast, not a diamond-plate indoor floor. Follow the survey in metres
// before the linear snow texture is uploaded, including under the cars.
export function crossingBallast(map,z,base,snow,layer){
  if(z || map.id!=='checkpoint')return;
  const {w,h}=map.floors[0];
  for(const {kind,points} of map.land?.lines||[]){
    if(kind!=='rail')continue;
    for(let j=1;j<points.length;j++){
      const [x,y]=points[j-1],[u,v]=points[j],slope=(v-y)/(u-x);
      if(!(u>x))continue;
      for(let col=Math.max(0,x);col<Math.min(w,u);col++){
        const mid=y+(col-x)*slope;
        for(let row=Math.max(0,Math.ceil(mid-3.1));row<=Math.min(h-1,mid+3.1);row++){
          const i=row*w+col;
          if(base[i]!==layer.metal && base[i]!==layer.road && base[i]!==layer.rock)continue;
          const d=Math.abs(row-mid)/Math.hypot(1,slope);
          const t=Math.min(1,Math.max(0,(d-.86)/2.18));
          // Beyond the sleepers, fade back to the surrounding yard.
          const edge=Math.min(1,Math.max(0,(d-2.05)/1.05));
          const cover=32+158*t*t*(3-2*t);
          snow[i]=Math.round(cover+(Math.max(snow[i],72)-cover)*edge);
          if(base[i]===layer.metal)base[i]=layer.road;
        }
      }
    }
  }
}
