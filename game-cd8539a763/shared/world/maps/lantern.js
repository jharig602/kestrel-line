// Approved survey, issue 129 comment 8292541636. All dimensions in metres.
// Ground and upper rooms are relative to the NW corner. The cellar starts
// 42 m farther south. The outermost metre of the site is the perimeter.
const floors = [
  [
    ['store','Department Store',0,0,40,38,'rack','wood','LCLCF'],
    ['toys','Toy Shop',40,0,28,28,'rack','wood','CLC'],
    ['north','North Arcade',68,0,16,28], ['foyer','Cinema Foyer',84,0,28,28,'desk','tile','FLF'],
    ['market','Food Market',112,0,40,38,'rack','tile','CCMC'],
    ['cafe','Café',40,28,14,10,'meal','wood','CC'], ['flowers','Flowers',98,28,14,10,'plant','tile','TC'],
    ['west','West Arcade',0,38,54,12],['garden','Winter Garden',54,28,44,32],['east','East Arcade',98,38,54,12],
    ['tailor','Tailor',40,50,14,10,'desk','wood','LC'],['radios','Radio Shop',98,50,14,10,'screen','tile','TC'],
    ['furniture','Furniture Hall',0,50,40,38,'home','wood','LCML'],
    ['sports','Winter Sports',40,60,28,28,'ski','wood','LAA'],
    ['south','South Arcade',68,60,16,28],
    ['chemist','Chemist',84,60,14,28,'ward','tile','MMM'],['jeweller','Jeweller',98,60,14,28,'desk','wood','FSF'],
    ['goods','Goods Hall',112,50,40,38,'rack','metal','TACL'],
  ],[
    ['fashion','Fashion Floor',0,0,40,38,'rack','wood','LCL'],
    ['cinema','The Lantern Cinema',68,0,44,26,'pew','wood','CFL'],
    ['foodcourt','Food Court',112,0,40,38,'meal','tile','CMC'],
    ['toyworks','Toy Workshop',0,50,40,38,'rack','wood','CTF'],
    ['games','Arcade Games',40,62,28,26,'screen','tile','TC'],
    ['bank','Bank',84,62,28,26,'desk','wood','FSF'],
    ['security','Security Office',112,50,40,38,'screen','metal','AFLA'],
  ],[
    ['shelter','Night Shelter',0,0,40,34,'bunk','wood','LMC'],
    ['iceplant','Ice Plant',40,0,44,34,'machine','metal','TAT'],
    ['vault','Bank Vault',84,0,28,34,'rack','metal','SSF'],
    ['cellar','Goods Cellar',112,0,40,34,'rack','metal','CLT'],
    ['service','Service Tunnel',0,34,152,12,null,'metal'],
  ],
];
const grounds=[
  ['halt','Arcade Halt',78,12,64,4,null,'road'],
  ['carpark','Car Park',2,40,16,78,null,'road'],
  ['fuel','Petrol Station',4,131,20,13,'rack','tile','TC'],
  ['loop','Tram Loop',84,130,52,14,null,'road'],
  ['glasshouse','Glasshouse',168,126,34,18,'plant','tile','TC'],
  ['yard','Goods Yard',192,40,22,44,null,'road'],
  ['plough','Plough Shed',194,92,20,22,'machine','metal','TC'],
];
// Opening centre, wall direction, width (default three metres).
const doors=[
  [[0,16,'v'],[40,12,'v'],[68,10,'v'],[68,22,'v'],[76,0,'h',4],[84,10,'v'],[84,22,'v'],[112,14,'v'],[152,18,'v'],
   [20,38],[32,38],[47,38],[76,28,undefined,4],[105,38],[120,38],[132,38],
   [0,44,'v',4],[54,44,'v'],[98,44,'v'],[152,44,'v',4],
   [20,50],[32,50],[47,50],[76,60,undefined,4],[105,50],[122,50],[140,50],
   [47,60],[105,60],[40,74,'v'],[68,68,'v'],[68,80,'v'],[84,70,'v'],[98,80,'v'],[112,70,'v'],
   [152,60,'v',4],[152,78,'v'],[20,88],[54,88],[76,88,undefined,4]],
  [[20,38],[90,26],[132,38],[20,50],[132,50],[68,75,'v'],[84,75,'v']],
  [[40,17,'v'],[20,34],[62,34],[98,34],[132,34]],
];
export function lantern(meta) {
  const w=220,h=150,N=w*h, grid=['.','~','~'].map(c=>Array.from({length:h},()=>Array(w).fill(c)));
  const land={w,h,W:w,H:h,lines:[],blocks:[],props:[],rooms:[],trees:[],spans:[],coverCells:new Uint8Array(N),cover:[],towns:[],roads:[],rail:[],brush:[],hides:[],fields:[],sites:[],pantry:[],localRuns:[],returnRuns:{},hub:meta.name,surface:new Uint8Array(N),relief:new Int16Array(N),entries:[]};
  // Two runoff hollows in the lawns between the parking bays and shops.
  // The building, stairs, roads, station and cargo docks stay on one datum.
  land.heights=new Float32Array((w+1)*(h+1));
  for(const cy of [58,97])for(let j=cy-5;j<=cy+5;j++)for(let i=20;i<=30;i++){
    const r=Math.min(1,Math.hypot(i-25.5,j-cy-.5)/4.5);
    land.heights[j*(w+1)+i]=-.23*(1+Math.cos(Math.PI*r));
    land.relief[j*w+i]=Math.round(10*land.heights[j*(w+1)+i]);
  }
  const zones=[],fittings=[],keep=grid.map(()=>new Set()),marks=[],posts=[];
  function rect(x,y,W,H,fn){for(let j=y;j<y+H;j++)for(let i=x;i<x+W;i++)fn(i,j)}
  function reserve(x,y,z,r=2){rect(x-r,y-r,r*2+1,r*2+1,(i,j)=>keep[z].add(j*w+i))}
  function walls(x,y,W,H,z,mat='b'){
    rect(x,y,W+1,H+1,(i,j)=>{grid[z][j][i]=i===x||i===x+W||j===y||j===y+H?mat:'.'});
  }
  walls(0,0,w-1,h-1,0,'!');
  for(const [kind,r,a,b] of [['rail',1.5,[1,8.5],[219,8.5]],['road',4,[1,22],[219,22]],['road',9,[9,18],[9,130]],['road',7,[1,135],[219,135]]]){
    land.lines.push({kind,r,points:[a,b]});
    rect(1,1,w-2,h-2,(x,y)=>{if(x>=a[0]-r&&x<=b[0]+r&&y>=a[1]-r&&y<=b[1]+r)land.surface[y*w+x]=kind==='rail'?4:1});
  }
  function zone(row,z,dx,dy,openAir=false){
    const [id,name,left,top,W,H,furnish,surface='tile',stock]=row,x=left+dx,y=top+dy;
    if(!openAir)walls(x,y,W,H,z,id==='glasshouse'?'g':'b');
    if(!z&&!openAir)rect(x,y,W+1,H+1,(i,j)=>land.surface[j*w+i]=0);
    zones.push({id,name,x0:x,y0:y,x1:x+W,y1:y+H,z,furnish,surface,stock,openAir});
  }
  for(const row of grounds)zone(row,0,0,0,!row[6]);
  zone(['gallery','Lantern Gallery',0,0,152,88],1,34,32);
  for(const [z,rooms] of floors.entries())for(const row of rooms)zone(row,z,34,z===2?74:32);
  // Bound the named gallery objective to its west arm instead of the
  // void above the rink. The contiguous deck still goes all the way round.
  const gallery=zones.find(q=>q.id==='gallery');
  Object.assign(gallery,{x0:74,x1:87,y0:32,y1:93});
  rect(88,60,44,32,(x,y)=>grid[1][y][x]='~');
  const room=id=>zones.find(q=>q.id===id);
  // Display windows and glass sidelights along the two shopping streets.
  for(const y of [70,82])for(const x of [38,45,57,69,76,135,143,149,160,169,180])
    for(let i=0;i<3;i++)grid[0][y][x+i]='g';
  for(let x=39;x<69;x++)if(x<60)grid[0][32][x]='g';
  for(let x=37;x<73;x++)grid[0][33][x]='o';
  rect(107,73,6,6,(x,y)=>grid[0][y][x]='o');
  for(const y of [38,47,56,65,86,94,103,112])for(const x of [34,186])for(let j=0;j<3;j++)grid[0][y+j][x]='g';
  function cut(x,y,z,way='h',width=3){
    for(let d=-1;d<width-1;d++){
      const i=x+(way==='h'?d:0),j=y+(way==='v'?d:0);
      grid[z][j][i]='.';reserve(i,j,z,1);
    }
    for(const q of zones)if(q.z===z&&!q.openAir&&x>=q.x0&&x<=q.x1&&y>=q.y0&&y<=q.y1&&(x===q.x0||x===q.x1||y===q.y0||y===q.y1))
      land.entries.push({x,y,z,k:q.id});
  }
  for(const [z,row] of doors.entries())for(const [x,y,way,width] of row)cut(x+34,y+(z===2?74:32),z,way,width);
  for(const [x,y,way] of [[13,131],[24,138,'v'],[177,126],[192,144],[194,102,'v'],[204,92]])cut(x,y,0,way);
  for(const [x,y,z] of [[96,42,1],[128,48,1],[52,91,1],[170,93,1],[48,101,2],[178,102,2]]){
    grid[0][y][x]=z===1?'>':'<';grid[z][y][x]=z===1?'<':'>';
    for(const f of [0,z])reserve(x,y,f,4);
  }
  const extracts=meta.gates.map(g=>{
    const [x,y,z=0]={coach:[4,30],ring:[8,124],forest:[213,121],loop:[146,137],service:[38,114,2]}[g.id];
    reserve(x,y,z,3);return {...g,x:x+.5,y:y+.5,z,approach:g.name};
  });
  const beacons=[
    ['shunter','arcadeClock','Arcade Halt Clock',72,14,1],
    ['bus','coachBoard','Coach Timetable',25,28,3],
    ['lorry','dockScales','Parcel Scales',199,43,2],
    ['tram','fareBox','Tram Ticket Machine',82,126,1],
  ];
  for(const [id,kind,name,x,y,W] of beacons){
    rect(x,y,W,1,(i,j)=>grid[0][j][i]='v');
    marks.push({id,kind,name,x,y,w:W,h:1,z:0,mat:11});
  }
  const spawns=[[88,3,'West Signal','shunter'],[4,15,'Coach Lay-by','bus'],[162,3,'East Signal','shunter'],[213,36,'Goods Approach','lorry'],[110,146,'Tram Stop','tram'],[41,146,'Petrol Road','bus']].map(([x,y,name,mark],i)=>{
    reserve(x,y,0,3);return {id:'mall-'+i,name,mark,x:x+.5,y:y+.5,z:0,radius:1.5,featured:i===0};
  });
  for(const [x,y] of [[53,51],[50,48],[56,48],[50,54],[56,54]]){posts.push({role:posts.length?'guard':'boss',...(!posts.length?{id:'floorwalker'}:{}),x:x+.5,y:y+.5,z:0});reserve(x,y,0,1)}
  function clear(x,y,W,H,z){
    let ok=true;rect(x,y,W,H,(i,j)=>{if(grid[z][j]?.[i]!=='.'||keep[z].has(j*w+i))ok=false});return ok;
  }
  function fit(venue,kind,x,y,W,H,z=0){
    if(!clear(x,y,W,H,z))return false;
    rect(x,y,W,H,(i,j)=>grid[z][j][i]='o');
    if(venue==='carpark'||venue==='yard'){
      rect(x,y,W,H,(i,j)=>grid[z][j][i]='v');
      fittings.push({kind:venue==='yard'?'semi':(x+y)%3?'sedan':'saloon',motor:true,x,y,w:W,h:H,z,rev:x%2===0});
      return true;
    }
    fittings.push({venue,kind:kind==='home'?'interior':kind,x,y,w:W,h:H,z,...(venue==='furniture'?{model:['sofa','dining','books','bed'][(x+y)%4]}:{})});return true;
  }
  // Search positions are authored before the common furniture / room loot pass.
  for(const q of zones){
    const {x0,y0,x1,y1,z,id}=q;
    if(!z&&['store','toys','market','garden','furniture','goods','sports','yard','glasshouse','fuel'].includes(id))
      land.sites.push({name:q.name,x:(x0+x1)>>1,y:(y0+y1)>>1,type:'shop'});
    for(const [k,ch] of [...(q.stock||'')].entries()){
      const y=k%2?y1-1:y0+1;
      for(let d=2;d<x1-x0;d++){
        const x=k===1||k===2?x1-d:x0+d;
        if(!clear(x,y,1,1,z))continue;
        grid[z][y][x]=ch;reserve(x,y,z,1);
        if(['market','cafe'].includes(id))land.pantry.push([x,y]);
        break;
      }
    }
  }
  for(const q of zones){
    const {id,x0,y0,x1,y1,z,furnish:kind}=q;
    if(!kind||id==='cinema'||id==='shelter')continue;
    const W=['machine','rack','ski'].includes(kind)?3:2,H=kind==='machine'?2:1;
    for(let y=y0+4;y<y1-H-1;y+=H+4)for(let x=x0+3;x<x1-W-1;x+=W+4)
      if(clear(x-1,y-1,W+2,H+2,z))fit(id,kind,x,y,W,H,z);
  }
  // Thirty seats in five banks and thirty cots under the west shops.
  for(let r=0;r<5;r++)for(let c=0;c<6;c++){
    fit('cinema','pew',108+c*4+(c>=3?14:0),39+3*r,1,1,1);
    fit('shelter','bunk',37+c*6,77+r*4,2,1,2);
  }
  for(let x=40;x<185;x+=10)if(x<87||x>133)fit(x<87?'west':'east','pew',x,74+(x/10%2)*4,3,1);
  for(const y of [38,48,56,97,106,115])fit(y<60?'north':'south','pew',y%4?106:113,y,2,1);
  for(let x=44;x<180;x+=12)fit('service','rack',x,111+(x%24?0:5),3,1,2);
  // Five groups of cars. A searchable boot is adjacent to each bank.
  for(let row=0;row<5;row++){
    const y=46+14*row;
    for(const x of [4,10,15])fit('carpark','rack',x,y,2,5);
    grid[0][y+5][10]='T';
  }
  for(const y of [50,59,68]){fit('yard','rack',195,y,14,4);grid[0][y+1][194]='C'}
  // Luggage left at the halt, parcels on the gallery and a few skate bags.
  for(const [x,y,z,ch] of [[80,15,0,'L'],[140,15,0,'C'],[91,63,0,'L'],[128,87,0,'L'],[80,35,1,'C'],[100,84,1,'L'],[140,89,1,'L'],[116,114,2,'T'],[89,43,1,'T'],[40,114,2,'L'],[92,87,0,'C']])
    if(clear(x,y,1,1,z))grid[z][y][x]=ch;
  for(const x of [21,28,190,216])for(const y of [34,46,58,88,103,116])
    if(clear(x-1,y-1,3,3,0))grid[0][y][x]='t';
  for(const x of [168,174,184,192,200])grid[0][126][x]='b';
  const haunts=['store','cinema','security'].map(id=>{const q=room(id);return {...q,street:false,floors:[q.z]}});
  return {...meta,w,h,land,zones,marks,fittings,spawns,extracts,posts,haunts,basement:2,contour:{area:N,runs:[]},floors:grid.map(f=>f.map(r=>r.join('')))};
}
