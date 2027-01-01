// Berth dimensions are shared by the ship, caisson, collision and gangways.
export const dock={x:202,left:184,right:220,gate:9,end:68,walks:[29,45],posts:[14,37,63]};
// The Engine Shed (asked for by the user: big open doors where the trains go in). Rails, engines, doors, arches and the walking
// grid all take their places from these bay centres. A door is DOOR squares wide, and LANE squares down the middle stay clear.
export const shed={bays:[198,214,230],x0:190,x1:237,y0:103,y1:128,door:6,lane:4,
 walls:[205,222],runs:[[104,106],[109,111],[119,121],[124,127]],
 rigs:[105,110,119,124].flatMap(y=>[192,202,206,219,223,233].map(x=>[x,y]))};
export const portPlan={
 rooms:[
 ['bond',17,37,38,15],['sorting',59,38,13,13],['diesel',5,27,10,16],
 ['auction',102,16,29,11],['netaid',134,12,15,15],['net',103,32,10,11],
 ['pilot',162,32,12,14],['tackle',162,51,11,11],
 ['bridge',194,15,16,12],['hold',194,31,16,12],['engine',194,47,16,11],
 ['parts',228,14,21,15],['boatyard',243,34,10,18],
 ['parcels',39,57,15,10],['dockers',78,58,16,10],
 ['foundry',9,102,46,28],['distillery',5,55,12,10],
 ['dispatch',78,108,32,17],['luggage',114,109,11,13],['union',148,109,22,13],
 ['clinic',134,131,17,11],['switchman',126,95,14,10],['depot',190,103,48,26]],
 yards:[['switches',4,73,248,18],['interchange',83,75,96,12],['dock',177,10,49,59],['quay',4,12,69,24]],
 sea:[[0,0,256,11],[83,11,76,43],[184,9,36,59]],
 piers:[[93,11,61,20],[101,28,14,17],[116,29,5,26],[151,22,3,33],[151,37,8,4],
 [194,15,16,43],...[28,44].map(y=>[184,y,36,3]),[194,27,16,1],[194,43,16,1]],
 lines:[['road',3,[1,70],[61,71],[73,65],[77,53],[77,20],[86,15],[99,15]],
 ['road',3,[67,150],[65,131],[66,100],[69,84],[74,63],[105,60],[126,63],[152,63],[158,57],[158,48]],
 ['road',2,[176,14],[177,60],[181,71],[226,71],[225,14]],
 ['road',3,[1,145],[54,145],[68,142],[108,146],[169,146],[181,140],[181,112],[176,98],[149,98]],
 ['road',2,[69,99],[97,98],[120,102],[130,111],[129,144]],['road',2,[132,125],[178,126]],
 ['road',2,[245,97],[246,137],[252,143]],
 ...[74,79,84,89].map((y,i)=>['rail',1,[1,y-8],[37,y-2],[58,y],[116,y],[155,y+1],[194,y-2],[224,y-1],[255,y+4]])],
 marks:{shunter:[91,78],flatbed:[26,53],punchclock:[99,126],bobbin:[20,133],gantry:[28,12],fuelrack:[11,46],anchor:[229,57],capstan:[171,21]},
 props:[],targets:'sorting bridge auction dockers parts net pilot parcels tackle diesel distillery netaid bond boatyard',
 cellar:'ticket pedestrian switchgear waiting cold',under:[86,107],guard:'dispatch',haunts:'dispatch bridge',
 gates:[[4,72],[251,88],[159,146],[145,29],[59,135],[247,11]],
 spawns:[[5,18],[12,140],[247,146],[251,58],[61,107],[108,30]]
};
export function portGrid({a,rect,safe,surface,floors,zone,doors}){
 rect(1,11,254,54,(x,y,i)=>{if(a[y][x]==='.'&&!safe[i]&&!surface[i])surface[i]=1});
 rect(184,129,55,22,(x,y,i)=>surface[i]=1);
 rect(184,92,55,11,(x,y,i)=>surface[i]=1);
 rect(5,130,50,10,(x,y,i)=>surface[i]=1);
 rect(71,126,37,15,(x,y,i)=>surface[i]=1);
 rect(151,127,26,16,(x,y,i)=>surface[i]=1);
 rect(178,9,48,60,(x,y,i)=>safe[i]=1);
 for(const z of dock.posts)for(const x of [181,223])rect(x-1,z-1,3,3,(i,j,t)=>a[j][i]='v');
 for(const x of [182,220])rect(x,9,2,3,(i,j,t)=>a[j][i]='v');
 // Replace the blind doors at bow and stern with offset bulkhead doors.
 for(const [k,y] of [['bridge',26],['engine',47]]){
   for(let i=199;i<205;i++)a[y][i]='b';
   for(const x of [197,205]){a[y][x]=a[y][x+1]='.';doors.push({x,y,k})}
 }
 // Three through tracks. Solid ends beside each door, no glass behind an open leaf, and a wall under each valley of the roof.
 for(const y of [shed.y0,shed.y1]){
   for(let i=shed.x0;i<=shed.x1;i++)a[y][i]='b';
   for(const x of shed.bays)for(let i=x-shed.door/2;i<x+shed.door/2;i++)a[y][i]='.';
 }
 for(let j=shed.y0+1;j<shed.y1;j++)a[j][212]='.';
 for(const x of shed.walls)for(const [from,to] of shed.runs)for(let j=from;j<=to;j++)a[j][x]='b';
 for(let i=doors.length-1;i>=0;i--)if(doors[i].k==='depot'&&[shed.y0,shed.y1].includes(doors[i].y))doors.splice(i,1);
 for(const x of shed.bays){
   for(const y of [shed.y0,shed.y1])doors.push({x:x-1,y,k:'depot'});
   rect(x-shed.lane/2,98,shed.lane,34,(i,j,t)=>safe[t]=1);
 }
 for(let i=doors.length-1;i>=0;i--)if(doors[i].x===202&&[26,47].includes(doors[i].y))doors.splice(i,1);
 for(const y of [27,43]){
  for(let j=y;j<y+4;j++)for(let x=194;x<210;x++)floors[1][j][x]=x===194||x===209?'f':'.';
  zone('ship-walk-'+y,194,y,16,4,1,'metal',true,'Weather Deck');
  for(const j of [y-1,y+4])for(const x of [197,198,205,206])floors[1][j][x]='.';
 }
 // Four paired stair flights carry the pedestrian bridge over live tracks.
 rect(141,62,5,46,(x,y,i)=>safe[i]=1);
 for(const [z,y,n] of [[1,62,11],[2,67,35],[1,96,11]]){
   rect(142,y,3,n,(i,j)=>floors[z][j][i]='.');
   zone('catwalk-'+y,142,y,3,n,z,'metal',true,'Rail Footbridge');
 }
 for(const [z,y] of [[0,64],[1,69],[1,99],[0,104]]){
   floors[z][y][143]='>';floors[z+1][y][143]='<';
 }
 for(const y of [71,96])for(const x of [141,145])a[y][x]='v';
}
export function shipping(a,safe,surface,fittings,rect,w){
 function put(kind,x,y,W,H,more={}){
   let ok=true;
   rect(x,y,W,H,(i,j,t)=>{if(safe[t]||a[j][i]!=='.')ok=false});
   if(!ok)return;
   rect(x,y,W,H,(i,j,t)=>{a[j][i]=more.low?'o':'v';safe[t]=1});
   fittings.push({x,y,w:W,h:H,z:0,kind,...more});
 }
 for(let j=0;j<3;j++)for(let i=0;i<5;i++)put('iso',17+i*11,20+j*5,9,3,{stack:1+(j*3+i*7)%3});
 for(const x of [8,14,44,50,65])put('iso',x,12,3,7,{stack:1+x%2});
 for(const [x,y,n,k] of [[16,76,4,'hopper'],[104,73,3,'wagon'],[72,83,4,'flat'],[161,83,3,'tanker'],[197,76,3,'wagon']]){
   for(let i=0;i<n;i++){
    const X=x+i*10,Y=x<50?Math.min(78,Math.round(70+(X+4)*.165)):x===161?Math.round(83.5-(X-161)*.076):x===104?73: x===197?76:83;
    put(k,X,Y,9,3);
   }
 }
 for(const x of shed.bays)put('loco',x-2,132,4,10);
 put('bones',228,35,10,20);
 put('quayCrane',57,12,6,3);
 for(let j=0;j<2;j++)for(let i=0;i<3;i++)put('coal',2+i*6,48+5*j,5,4);
 for(const x of [9,15,29,39,47])put('wheels',x,132,4,3);
 for(const [x,y,W,H,kind] of [[37,53,3,10,'semi'],[56,27,3,10,'semi'],[65,54,3,7,'van'],[79,48,3,10,'semi'],[104,12,7,3,'van'],[122,11,7,3,'van'],[161,14,3,10,'semi'],[167,16,3,6,'van'],[243,61,7,3,'van'],[49,93,10,3,'semi'],[69,115,3,6,'van'],[200,98,10,3,'semi'],[168,130,3,7,'van']])put(kind,x,y,W,H,{motor:true,rev:x%2});
 for(const x of [156,160,164,172,115,119,95,84,188,240])for(const y of [130,137])put('saloon',x,y,2,4,{motor:true,rev:x%3,low:true});
}
