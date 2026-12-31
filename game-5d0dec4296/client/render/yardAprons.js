import {hasRoomDetails} from '../../shared/world/maps/roomPlans.js';
// Surface covers over buried cables from the hall disconnects to the
// racks on the south approach, and a short jumper in the van bay.
export const relayFeeds=[
 {side:'north',path:[[98.5,65.14],[98.5,70],[99.5,71],[99.5,79.5],[99,80.08]]},
 {side:'west',path:[[108.5,65.14],[108.5,79.9],[109.6,81],[111.08,81]]},
 {side:'west',van:true,path:[[150.18,45.63],[147.08,45.63],[147.08,44]]}
];
// Small local surfaces baked into the ground, so they follow terrain,
// snow and foot traffic and don't introduce invisible collision.
export function yardAprons(g,id){
 if(!hasRoomDetails(id))return;
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
 const stroke=(c,w,...points)=>{
   g.beginPath();g.moveTo(...points[0]);
   for(const q of points.slice(1))g.lineTo(...q);
   g.lineWidth=w;g.strokeStyle=c;g.stroke();
 };
 const pad=(x,y,w,h,c)=>{
   rect(x,y,w,h,c);
   for(let i=2;i<w;i+=2)rect(x+i,y,.053,h,'#29242179');
   for(let j=2;j<h;j+=2)rect(x,y+j,w,.053,'#29242179');
 };
 g.save();
 if(id==='quarry'){
   // Full turning circle behind the Skip Siding extraction apron.
   for(const [r,c] of [[6.61,'#6b58494a'],[6.07,'#74695b99'],[5.57,'#81776ba6']]){
     g.beginPath();g.arc(9.5,82.5,r,0,2*Math.PI);g.fillStyle=c;g.fill();
   }
   for(const r of [3.87,4.24,5.08]){
     g.beginPath();g.arc(9.5,82.5,r,.37,5.81);
     g.strokeStyle='#30261d5e';g.lineWidth=.21;g.stroke();
   }
   pad(63,109,6,4.7,'#a49885cc');
   for(let j=0;j<11;j++)stroke('#fac26ed0',.23,[63.2+.5*j,113.11],[63.56+.5*j,113.6]);
   // Spilled rock from the feed crossing, clear of the pedestrian door.
   stroke('#64433364',2.2,[147.5,39.5],[157.5,35]);
   for(let i=0;i<104;i++){
     const t=(i+.5)/104;
     rect(147.5+t*10,39.5-4.5*t+.93*Math.sin(i*11),.12+.06*Math.cos(i),.11,i%3?'#2f231d7d':'#cb9d679e');
   }
 }
 if(id==='blackpine'){
   // One stretch of packed ground shared by both meadow trucks.
   const pullOff=[[109,68],[114,66.8],[121,65.6],[128,64.6],[136,63]];
   g.lineCap='round';g.lineJoin='round';
   for(const [w,c] of [[6.45,'#59452c38'],[5.4,'#a9916961'],[4.58,'#8065466e']])stroke(c,w,...pullOff);
   for(const s of [-1,1]){
     stroke('#49342854',.33,...pullOff.map(([x,y])=>[x,y+s*.78]));
     stroke('#573a2854',.28,[118,70+s*.67],[121,67+s*.67],[126,65+s*.67]);
   }
   // Bark and bucking scars beside the two log piles at Canoe Hire.
   for(let i=0;i<86;i++){
     const x=78.8+i*.15,y=102+.83*Math.sin(i*2.37)+.71*Math.cos(i*1.23);
     stroke(i%3?'#5a403286':'#efbd8281',.085,[x,y],[x+.13+.14*Math.cos(i),y+.09*Math.sin(i)]);
   }
 }
 if(id==='resort'){
   pad(93,45,12,4.91,'#968371be');
   rect(98.12,45,2.72,5.18,'#74302be8');
   for(const x of [98.29,100.59])rect(x,45,.082,5.18,'#dfbf78');
   for(let j=0;j<3;j++)rect(98.12,49.57+j*.19,2.72,.065,'#d0ac6d');
   // Reach the open south gate along the cleared path from the west.
   g.lineCap='round';g.lineJoin='round';
   const route=[[41.8,102],[42.1,105.3],[44.6,108.7],[57.2,109.2],[60.5,108.45],[60.5,106.79]];
   stroke('#4d65834c',2.75,...route);
   stroke('#98b3bf9a',2.33,...route);
   rect(59.11,106.25,2.78,3.38,'#293e4d');
   for(let i=0;i<12;i++)rect(59.18,106.35+i*.27,2.64,.121,'#48616a');
   for(const x of [59.2,61.69])rect(x,106.37,.109,3.17,'#ebb15a');
 }
 if(id==='relay'){
   // Frame the van in a marked service bay with a hatched
   // battery apron. Leave the lane edge on the north side open.
   pad(146,40.82,8,5.91,'#69747ad4');
   stroke('#ecddaee2',.145,[149.82,41],[149.82,46.35],[152.42,46.35],[152.42,41]);
   for(let j=0;j<5;j++)stroke('#ecad4bbb',.177,[146.14+j*.58,46.4],[147.04+j*.58,45.5]);
   for(const {path} of relayFeeds){
     stroke('#1b252de0',.48,...path);
     stroke('#72838ada',.34,...path);
     stroke('#394749eb',.084,...path);
     for(const [x,y] of path.slice(1,-1)){
       rect(x-.33,y-.33,.66,.66,'#22313d');
       rect(x-.24,y-.24,.48,.48,'#92999a');
       rect(x-.19,y-.12,.38,.1,'#edac50');
     }
   }
   // Connect the two real doors across the telescope court. The east
   // spur runs south of the snowdrift before meeting the perimeter road.
   g.lineJoin='round';
   for(const path of [[[167.8,35.7],[196,35.7],[204,37.3],[207.8,37.3]],
     [[190.98,33],[190.98,35.55],[192.97,36.38],[192.97,38]]]){
     stroke('#566577a6',2.1,...path);
     stroke('#b6c3c4b5',1.82,...path);
   }
   for(let x=169;x<=196;x++)if(x<189||x>194)rect(x,34.8,.074,1.8,'#4f616aa0');
 }
 g.restore();
}
