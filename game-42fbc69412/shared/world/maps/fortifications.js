// Shared survey for the masonry, gate lamps, road arches and upper patrol route.
// Each rectangle starts on a tile boundary, never inside the through lanes.
export const gates=[
  [100.5,17,false,'MERIDIAN'],[100.5,119,false,'LEVY'],
  [27,68.5,true,'TRAVERSE'],[174,68.5,true,'DATUM']
];
export const ramparts=[
  [26,16,70,2],[105,16,70,2],[26,118,70,2],[105,118,70,2],
  [26,18,2,46],[26,73,2,45],[173,18,2,46],[173,73,2,45]
];
export const bastions=[[24,14],[172,14],[24,116],[172,116]];
export function fortifications(def,floors,rect,safe,zone){
 const [ground,walk]=floors;
 function stone(x,y,w,d){
  rect(x,y,w,d,(i,j,t)=>{
   if(ground[j][i]!=='.' && ground[j][i]!=='#')throw Error('Occupied rampart '+i+','+j);
   ground[j][i]='#';safe[t]=1;
  });
 }
 for(const r of ramparts)stone(...r);
 for(const [x,y] of bastions)stone(x,y,4,4);
 for(const [x,y,turn] of gates)for(const s of [-1,1])
  stone(x-2+(turn?0:s*6.5),y-2+(turn?s*6.5:0),4,4);
 // A stone gallery spanning the western arch. Stair landings extend
 // into the town, so the masonry at street level remains continuous.
 rect(25,38,5,61,(x,y,t)=>{
  walk[y][x]=x===25||x===29||y===38||y===98?'f':'.';
  safe[t]=1;
 });
 for(const y of [43,93]){
  rect(28,y-2,6,5,(i,j,t)=>{
   safe[t]=1;walk[j][i]=j===y-2||j===y+2||i===33?'f':'.';
  });
  ground[y][31]='>';walk[y][31]='<';
 }
 walk[58][26]='T';walk[79][28]='C';
 zone('rampart',25,38,9,61,1,'rock',true);
}
