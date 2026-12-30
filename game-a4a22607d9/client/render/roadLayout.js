import {hasRoomDetails} from '../../shared/world/maps/roomPlans.js';
// The shared survey also places collision, vegetation and spawn cover.
// Keep visual corrections in the renderer, including its two road textures.
const layouts=new WeakMap();
function reroute(id,line){
  if(!hasRoomDetails(id))return [line];
  const {points,kind}=line;
  const [[x,y]]=points;
  const via=(points,r=line.r)=>({...line,points,r});
  // District diversions use the first survey knot, not the array index.
  if(id==='freight'&&kind==='road'&&x===67&&y===150){
    // Stop at two loading aprons. There isn't a vehicle passage through
    // Dockers' Hall, and the narrow south side is a live rail corridor.
    return [via(points.slice(0,5)),via([[99,61],...points.slice(5)])];
  }
  if(id==='checkpoint'){
    if(kind!=='road')return [line];
    // Keep the camera-side edge clear of the shop and cinema walls.
    if(x===3&&y===28)return [via([[3,28],[17,28],[17,11],[24,3],[44,2],[58,2],[58,20],[55,29],[55,38]]),
      via([[66,52],[67,64],[60,72]])];
    if(x===36&&y===42)return [via([[36,42],[52,44]]),via([[77,51],[77,37],[77,25],[76,21],[83,20],[94,21]])];
    // Dogleg west of the tree and keep clear of the sedan at the corner.
    if(x===8&&y===74)return [via([[6,73],[3,78],[2.6,81],[4,89],[5,93],...points.slice(3,7)]),
      via([[79,109],[81,106],[85,88],[72,76]])];
    if(x===53&&y===45)return [via([...points.slice(0,6),[71,102],[79,107]]),
      via([[70,117],...points.slice(7)])];
    if(x===131&&y===3)return [via([[130,3],[129,25],[111,34],[109,45],...points.slice(3)])];
    // Weigh the traffic along the north wall of the station instead of
    // painting over its desks. Leave the southern apron for foot traffic.
    if(x===120&&y===30)return [via([[120,30],[155,32],[187,33],[215,37],[232,39],
      [235,64],[221,85],[207,90],[174,90],[156,92],[131,92],[124,98],[116,103]])];
    if(x===127&&y===110)return [via([[126,107],[145,106]]),
      via([[157,102],[167,100],...points.slice(3)])];
  }
  if(id==='blackpine'){
    if(kind!=='trail')return [line];
    // Approach Ranger House along the south fence, then thread between
    // its east wall and the rock outcrop below the tower.
    if(x===5&&y===65)return [via([[5,65],[39,65],[39,43],[47,42],[46.8,35],
      [48,27],[54,19],...points.slice(4)],2)];
    // Saw Hall and the kilns share a yard. Terminate the two sets of
    // tracks at its edges rather than drawing through the kiln banks.
    if(x===193&&y===15)return [via([[196,15],[197,21],[197,28]],1.6),
      via([[197,62],[197,48],[197,39]],1.6)];
    // The bypass joins the southbound track below the fallen logs.
    // No second U-turn is needed in the same patch of gravel.
    if(x===37&&y===65)return [via([...points.slice(0,-2),[197,62],[214,70],[215,77]])];
    if(x===217&&y===72)return [via([[215,77],[202,76],[180,81],...points.slice(2,-1),[215,77]])];
  }
  if(id==='quarry'){
    if(kind!=='road')return [line];
    if(x===154&&y===82){
      // Pass between the Test Pit and the canteen, east of the stored
      // core samples. Keep the old mixer hardstand as a dead-end spur.
      return [via([[154,82],[196,82],[196,145],[36,145],[36,135],[30,127],[31,117],[31,110],[41,110]]),
        via([[31,110],[17,112],[12,113]],2)];
    }
    if(x===7&&y===82){
      // Dual use of the 3 m pinch between the gantry and stacked pipes.
      return [{...via([[7,82],[41,82],[53,48],[64,39],[75,39],...points.slice(4,9),
        [73,115],[64,114],[55,110],[41,100],[41,82]]),neck:[64,114,1.4,4,12]}];
    }
  }
  if(id==='relay'){
    if(kind==='road'&&x===139&&y===73){
      // Snowplough bypass north of the granite spawn shield. Taper as
      // the road passes between the battery bank and the granite.
      return [{...via([...points.slice(0,3),[210,15],[209,5],[201,4],
        [200.9,10],[187,10],...points.slice(4)]),neck:[201,6,1.45,3,9]}];
    }
  }
  if(id==='resort'){
    if(kind==='trail'&&x===41&&y===43)return [via([[41,45],[43,49],[56,52],[73,56]])];
    if(kind==='road'&&x===98&&y===139)return [via([...points.slice(0,-1),[115,91],[98,92]])];
    if(kind==='road'&&x===127&&y===70){
      // The stand is active quest scenery. The drive passes on its south
      // side and narrows briefly between the blind and the parked sled.
      return [{...via([[127,70],[137,84],[143,91],[148,91],[158,91],[173,93],[188,95]]),
        neck:[146,91,1.38,4,11]}];
    }
  }
  return [line];
}
export function roadLayout(map){
  const {land}=map;
  if(!layouts.has(land))layouts.set(land,land.lines.flatMap(line=>reroute(map.id,line)));
  return layouts.get(land);
}

// Cut out whole ground-floor footprints, including open door cells. In
// particular, a metal floor in a mine is not evidence of an open gallery.
// Nested hotel rooms must not punch holes back into the exclusion.
const footprints=new WeakMap();
export function clipRoads(g,map){
  if(!map.zones||!map.w||!map.h||!hasRoomDetails(map.id))return;
  if(!footprints.has(map.zones)){
    const rooms=map.zones.filter(q=>!q.z&&!q.openAir);
    footprints.set(map.zones,rooms.filter((q,i)=>!rooms.some((b,j)=>
      b.x0<=q.x0&&b.y0<=q.y0&&b.x1>=q.x1&&b.y1>=q.y1&&
      (j<i||b.x0<q.x0||b.y0<q.y0||b.x1>q.x1||b.y1>q.y1))));
  }
  g.beginPath();g.rect(-2,-2,map.w+4,map.h+4);
  for(const q of footprints.get(map.zones))g.rect(q.x0,q.y0,q.x1+1-q.x0,q.y1+1-q.y0);
  g.clip('evenodd');
}

// Round the bends once. The asphalt, edge paint and wheel tracks share
// these coordinates even at a change in lane width.
export function roadKnots({points,r,from=r,join=-1,kind,neck}){
 const knots=[];
 const radius=kind==='road'?8:kind==='gallery'?1.6:3;
 const add=(x,y,w)=>{
   if(neck){
     const [u,v,half,flat,reach]=neck;
     const t=Math.min(1,Math.max(0,(Math.hypot(x-u,y-v)-flat)/(reach-flat)));
     w=half+(w-half)*t*t*(3-2*t);
   }
   knots.push([x,y,w]);
 };
 add(...points[0],from);
 for(let i=1;i<points.length-1;i++){
   const [x,y]=points[i],a=points[i-1],b=points[i+1];
   const weight=p=>Math.min(.43,radius/Math.max(.01,Math.hypot(p[0]-x,p[1]-y)));
   for(let j=0;j<=12;j++){
     const t=j/12,u=(1-t)**2*weight(a),v=t*t*weight(b);
     add(x+u*(a[0]-x)+v*(b[0]-x),y+u*(a[1]-y)+v*(b[1]-y),
         i===join?from+(r-from)*t:i<join?from:r);
   }
 }
 add(...points.at(-1),r);
 return knots;
}

// Repaint only a diverted section of the asphalt mask. district.js also
// uses the survey to seed props: do not alter its grid or snow/deck data.
function pave(mask,w,h,points,r,surface){
  for(let j=1;j<points.length;j++){
    const [x,y,r0=r]=points[j-1],[u,v,r1=r]=points[j],dx=u-x,dy=v-y;
    const n=Math.max(1,Math.ceil(Math.hypot(dx,dy)*2));
    for(let i=0;i<=n;i++){
      const a=x+dx*i/n,b=y+dy*i/n,R=r0+(r1-r0)*i/n+(points[j].length>2?.27:0);
      for(let yy=Math.max(1,Math.ceil(b-R));yy<=Math.min(h-2,b+R);yy++){
        for(let xx=Math.max(1,Math.ceil(a-R));xx<=Math.min(w-2,a+R);xx++){
          const index=xx+w*yy;
          if(mask[index]<=1&&(xx-a)**2+(yy-b)**2<=R*R)mask[index]=surface;
        }
      }
    }
  }
}
const sections={
  resort:[[98,85,125,99],[134,82,195,103]],
  relay:[[4,139,17,151],[181,1,215,20]],
  quarry:[[4,106,44,151],[43,99,83,119],[52,34,80,52]],checkpoint:[[1,76,10,93],[106,29,119,50]]};
const masks=new WeakMap();
export function roadSurface(map,z){
  const {surface,w,h}=map.floors[z];
  if(z||!map.land?.lines||!sections[map.id])return surface;
  if(!masks.has(surface)){
    const routes=roadLayout(map);
    const changed=map.land.lines.filter(l=>l.kind==='road'&&!routes.includes(l));
    if(!changed.length)return surface;
    const mask=surface.slice();
    for(const line of changed)pave(mask,w,h,line.points,line.r+.73,0);
    for(const line of routes)if(line.kind==='road'){
      pave(mask,w,h,roadKnots(line),line.r+.27,1);
    }
    // Keep unrelated parking courts and the rink's own ice boundary.
    const result=surface.slice();
    for(const [x,y,right,bottom] of sections[map.id]){
      for(let j=y;j<bottom;j++)result.set(mask.subarray(j*w+x,j*w+right),j*w+x);
    }
    masks.set(surface,result);
  }
  return masks.get(surface);
}
