import { basin } from './basin.js';
// Authored in tile coordinates. Swept strips form actual routes, including
// negative space between the piers, the switchbacks and the two mine shafts.
// Old landmarks, stairs and quest triggers keep their world coordinates.
const sites = {
  checkpoint: {
    size:[168,156], rim:'f', surface:'road', name:'Bonded Bypass', center:[47,141],
    runs:[
      [6,[11,117],[31,137],[52,144],[84,123],[107,117]],
      [5,[46,117],[46,142]], [4,[117,117],[134,130],[154,117]]
    ],
    cover:[[30,133,'oooo'],[42,137,'bb'],[54,141,'ooo'],[70,129,'ooo'],[132,127,'oo']],
    caches:[[33,140,'T'],[45,144,'F'],[50,141,'C'],[69,135,'L'],[137,129,'A']]
  },
  freight: {
    size:[396,128], rim:'f', surface:'metal', name:'Breakbulk Pier', center:[382,64],
    runs:[
      [5,[346,36],[366,36],[366,64],[346,64]],[6,[366,64],[388,64]],
      [4,[346,93],[359,93],[359,109],[383,109]],[4,[346,109],[359,109]],
      [3,[351,64],[351,93]]
    ],
    cover:[[357,34,'ssss'],[363,47,'oo'],[367,56,'oo'],[373,66,'ssssss'],[357,99,'oo'],[369,107,'ooo']],
    caches:[[361,37,'T'],[364,51,'C'],[386,61,'A'],[388,66,'L'],[357,95,'M'],[383,111,'C']]
  },
  blackpine: {
    size:[204,204],rim:'f',surface:'snow',name:'Heron Bend',center:[190,102],
    runs:[
      [3,[15,91],[22,64],[37,36],[63,21],[84,13],[103,11],[129,16],[151,27],[170,45],[183,67],[190,89],[190,102],[185,124],[175,147],[158,165],[134,182],[105,189],[77,185],[53,175],[32,155],[19,133],[12,109],[15,91]],
      [3,[63,21],[69,30]],[3,[129,16],[118,30]],
      [3,[183,67],[165,77]],[3,[190,102],[184,116]],
      [3,[158,165],[154,146],[143,142]],[3,[105,189],[99,169]],[3,[32,155],[32,158]]
    ],
    cover:[],caches:[[58,22,'T'],[100,13,'C'],[192,98,'M'],[163,164,'A'],[79,183,'L']]
  },
  resort: {
    size:[184,186],rim:'R',surface:'snow',name:'Sun Bowl',center:[119,169],
    runs:[
      [6,[44,143],[58,155],[83,155],[101,168],[126,172],[152,159],[160,143]],
      [9,[98,143],[107,161],[122,172]], [4,[137,143],[135,166]],
      [4,[14,143],[25,152],[52,151]]
    ],
    cover:[[50,152,'nnn'],[72,153,'tt'],[106,155,'nnnn'],[113,168,'oooo'],[129,173,'t'],[148,157,'nnn']],
    caches:[[26,153,'T'],[69,158,'M'],[104,159,'L'],[120,175,'C'],[151,161,'F']]
  },
  relay: {
    size:[204,240],rim:'R',surface:'snow',name:'Knife Ridge',center:[57,227],
    runs:[
      [5,[12,187],[22,205],[53,230],[79,217],[109,187]],
      [4,[43,187],[34,201],[64,216],[92,205]],
      [4,[114,187],[133,202],[150,199],[158,187]],
      [4,[73,187],[85,211]]
    ],
    cover:[[22,202,'nnn'],[41,206,'nn'],[49,228,'oo'],[66,221,'nn'],[84,206,'nn'],[135,200,'oo']],
    caches:[[24,208,'A'],[53,233,'C'],[59,226,'F'],[61,215,'M'],[88,209,'T'],[148,199,'L']]
  },
  tunnels: {
    size:[235,128],rim:'R',surface:'rock',name:'Floodgate Six',center:[219,74],
    runs:[
      [3,[178,22],[197,22],[197,46],[182,46]],
      [3,[197,33],[216,14],[224,14],[224,40],[211,53],[211,73]],
      [7,[210,73],[224,73]], [3,[179,74],[204,74]],
      [3,[222,77],[222,103],[207,113],[178,113]],
      [3,[197,74],[197,99],[211,110]]
    ],
    cover:[[195,35,'oo'],[214,70,'###'],[220,76,'###'],[223,90,'o'],[194,114,'oo']],
    caches:[[196,25,'C'],[225,17,'T'],[213,76,'F'],[226,73,'A'],[195,98,'L'],[219,104,'M']]
  }
};

export function contours(def) {
  const site=sites[def.id], {size:[w,h],rim,surface,name,center:[cx,cy],runs}=site;
  const old=def.floors[0], H=old.length,W=old[0].length;
  const tiles=Array.from({length:h},(_,y)=>[...(old[y]||'').padEnd(w,'!')]);
  const mine=def.id==='tunnels';
  if(def.id==='blackpine')return basin(def,site);
  inset(def,tiles,W,H);
  if (def.id==='resort') tiles[9][9]='R'; // close the one-tile notch above the pine
  for (const [radius,...line] of runs) {
    for(let j=1;j<line.length;j++){
      const [x0,y0]=line[j-1], [x1,y1]=line[j], steps=Math.ceil(Math.hypot(x1-x0,y1-y0)*2);
      for(let k=0;k<=steps;k++){
        const x=x0+(x1-x0)*k/steps, y=y0+(y1-y0)*k/steps;
        for(let v=Math.ceil(y-radius);v<=y+radius;v++)for(let u=Math.ceil(x-radius);u<=x+radius;u++){
          if((u-x)**2+(v-y)**2>radius*radius)continue;
          if((u>=W-1 || v>=H-1 || mine && tiles[v][u]==='R'))tiles[v][u]='.';
        }
      }
    }
  }
  // Remove the far bedrock, leaving a solid collar around every gallery.
  if(mine)for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    if(tiles[y][x]!=='R')continue;
    let deep=true;
    for(let v=Math.max(0,y-2);v<=Math.min(H-1,y+2);v++)
      for(let u=Math.max(0,x-2);u<=Math.min(W-1,x+2);u++)if(!'R!'.includes(tiles[v][u]))deep=false;
    if(deep)tiles[y][x]='!';
  }
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    if(tiles[y][x]!=='!')continue;
    if([-1,0,1].some(dy=>[-1,0,1].some(dx=>tiles[y+dy]?.[x+dx]==='.'))) tiles[y][x]=rim;
  }
  const set=(x,y,ch)=>{
    if(tiles[y][x]!=='.')throw Error(def.id+' blocked site '+[x,y]);
    tiles[y][x]=ch;
  };
  for(const [x,y,row] of site.cover) [...row].forEach((ch,i)=>set(x+i,y,ch));
  for(const p of site.caches)set(...p);
  def.floors=def.floors.map((rows,z)=>z===0?tiles.map(r=>r.join('')):
    Array.from({length:h},(_,y)=>(rows[y]||'').padEnd(w,'~')));
  def.zones.push({id:def.id+'-spur',name,x0:cx-4,x1:cx+4,y0:cy-3,y1:cy+3,z:0,surface,openAir:!mine});
  const area=tiles.reduce((n,row)=>n+row.filter(c=>c!=='!').length,0);
  def.contour={runs,W,H,area};
  return def;
}
// Inset the original road grid up to (but never through) the nearest
// structure, objective, exit or spawn. Each profile is distance along
// an edge and the depth of the cut. Leave a lane around protected sites.
const cuts = {
  checkpoint:{n:[[0,3],[36,0],[51,6],[69,0],[87,1],[119,6],[141,16],[164,3]],w:[[0,1],[37,0],[51,5],[90,0],[118,6]],e:[[0,8],[23,0],[60,2],[79,0],[99,5],[117,2]]},
  freight:{
    n:[[0,11],[17,2],[48,0],[72,7],[106,0],[133,9],[142,19],[156,22],[176,2],[204,5],[231,0],[253,3],[270,20],[286,0],[306,7],[319,2],[344,5],[347,1]],
    w:[[0,10],[20,0],[96,0],[107,3],[127,14]],
    s:[[0,24],[27,17],[39,13],[70,16],[96,18],[127,15],[137,31],[147,48],[162,51],[174,18],[198,13],[214,25],[238,32],[249,34],[269,38],[279,34],[291,0],[310,8],[330,0],[347,4]]
  },
  resort:{n:[[0,21],[23,4],[34,0],[67,3],[84,5],[100,0],[144,3],[174,2],[184,9]],w:[[0,15],[23,0],[48,4],[62,0],[76,9],[91,0],[106,5],[126,13],[143,2]],e:[[0,7],[19,0],[39,5],[51,13],[76,0],[90,2],[108,7],[136,0],[143,2]]},
  relay:{n:[[0,8],[32,2],[49,0],[72,1],[113,6],[141,17],[164,5],[182,7],[204,19]],w:[[0,6],[26,13],[34,0],[56,5],[78,16],[103,2],[119,10],[138,0],[155,7],[187,3]],e:[[0,13],[21,0],[46,17],[77,0],[92,4],[121,0],[129,6],[148,18],[171,8],[188,17]]}
};
function inset(def,a,W,H){
  const fixed=[...def.extracts,...def.spawns,...def.posts,...def.marks.map(m=>({...m,x:m.x+m.w/2,y:m.y+m.h/2,radius:Math.hypot(m.w,m.h)/2}))];
  for(const [side,line] of Object.entries(cuts[def.id]||{})){
    const along=side==='n'||side==='s';
    const xy=(i,d)=>[along?i:side==='e'?W-1-d:d,along?side==='s'?H-1-d:d:i];
    const depth=Array.from({length:along?W:H},(_,i)=>{
      const j=line.findIndex(([p])=>p>i);
      if(j<1)return 0;
      const [u,l]=line[j-1], [v,r]=line[j];
      const goal=Math.round(l+(r-l)*(i-u)/(v-u));
      for(let d=0;d<goal+3;d++){
        const [x,y]=xy(i,d);
        if((d && !'.t!'.includes(a[y][x]))||fixed.some(p=>Math.hypot(p.x-x-.5,p.y-y-.5)<(p.radius||1)+1))return Math.max(0,d-3);
      }
      return goal;
    });
    for(let i=1;i<depth.length;i++)depth[i]=Math.min(depth[i],depth[i-1]+1);
    for(let i=depth.length-2;i>=0;i--)depth[i]=Math.min(depth[i],depth[i+1]+1);
    for(let i=0;i<depth.length;i++)for(let d=0;d<depth[i];d++){
      const [x,y]=xy(i,d);a[y][x]='!';
    }
  }
}
