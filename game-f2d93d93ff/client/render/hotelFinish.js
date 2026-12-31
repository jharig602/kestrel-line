// Hotel fit-out. Furniture substitutions use the existing reserved cells,
// never the space between them. Ground accents sit flush below shoe level.
import {THREE,matrixAt} from './surface.js';
import {roomModel} from './roomModels.js';
const sides=[-1,1],oak='#77472c',maple='#ae7a4e',brass='#d3a154',cloth='#ede5ce',wine='#873632';
const green='#255950',blue='#416984',steel='#a1a6a2',iron='#34383c',ink='#20292b';
const disc=new THREE.CylinderGeometry(.5,.5,1,10);
function cylinder(b,x,y,z,d,h,c){
 b.add(disc,matrixAt(x,y+h*.5,z,d,h,d),c);
}
function luggage(b,x,y,z,c){
 b.box(x,y,z,.68,.29,.44,c);
 for(const s of sides){
   b.box(x+.214*s,y+.011,z,.049,.286,.45,oak);
   b.box(x+.214*s,y+.12,z+.228,.066,.068,.017,brass);
 }
 b.box(x,y+.29,z,.216,.046,.052,iron);
}
function cart(b,x,z){
 // Brass trolley and the second stack waiting to be loaded.
 for(const s of sides){
   for(const t of sides)cylinder(b,x+.764*s,0,z+.31*t,.135,.19,iron);
   b.box(x+.83*s,.235,z,.065,.907,.07,brass);
   b.limb([x+.83*s,1.14,z],[x+.65*s,1.333,z],.072,brass);
 }
 b.box(x,1.307,z,1.33,.067,.071,brass);
 b.box(x,.175,z,1.906,.098,.896,brass);
 b.box(x,.272,z,1.847,.064,.87,wine);
 for(const s of sides)luggage(b,x+s*.37,.336,z,s===1?green:oak);
 luggage(b,x+.2,.631,z,blue);
 for(const s of sides){
   const p=x+2.54+s*.47;
   b.box(p,0,z,.926,.218,.786,oak);
   luggage(b,p,.218,z,s>0?wine:maple);
   if(s<0)luggage(b,p-.045,.515,z-.049,green);
 }
}
function chairs(b,x,z){
 // These two lounge chairs turn back towards the sofa across the aisle.
 for(const s of sides){
   const X=x+s*.48;
   for(const a of sides)for(const c of sides)b.box(X+a*.3,0,z+c*.29,.061,.251,.061,oak);
   b.box(X,.232,z,.861,.26,.836,green);
   b.box(X,.47,z-.057,.661,.106,.587,'#598374');
   for(const t of sides)b.box(X+t*.375,.426,z,.115,.23,.799,green);
   b.box(X,.436,z+.323,.838,.49,.161,green);
   b.box(X,.797,z+.407,.697,.047,.024,brass);
 }
}
function dining(b,f){
 const x=f.x+1.5,z=f.y+1,clearing=f.x===81&&f.y===28;
 const couple=(f.x+f.y)%3===0&&!clearing;
 for(const s of sides)for(const t of sides)b.box(x+s*1.139,0,z+t*.346,.082,.74,.082,oak);
 b.box(x,.71,z,2.755,.106,1.02,maple);
 b.box(x,.816,z,2.77,.035,1.04,cloth);
 b.box(x,.851,z,2.74,.016,.186,couple?wine:green);
 for(const u of couple?[-.67,.67]:[-.96,0,.96])for(const s of sides){
   const X=x+u;
   // One seat on each side for two, six around a family table.
   if(couple&&u*s>0)continue;
   b.box(X,.075,z+s*.765,.515,.371,.403,oak);
   b.box(X,.439,z+s*.77,.539,.094,.401,wine);
   b.box(X,.49,z+s*.922,.535,.383,.067,oak);
   if(clearing&&u*s<=0)continue;
   cylinder(b,X,.851,z+s*.288,.316,.029,cloth);
   cylinder(b,X,.881,z+s*.288,.22,.012,couple?brass:steel);
   b.box(X-.246,.851,z+s*.28,.103,.034,.283,couple?green:wine);
   b.box(X+.214,.851,z+s*.289,.03,.021,.244,steel);
   cylinder(b,X+.292,.851,z+s*.18,.085,.116,blue);
 }
 if(clearing){
   b.box(x,.869,z,.757,.051,.53,iron);
   for(let i=0;i<4;i++)cylinder(b,x-.154,.92+i*.049,z,.307,.049,cloth);
   cylinder(b,x+.161,.92,z,.145,.151,green);
 }else{
   cylinder(b,x,.869,z,.134,.19,green);
   cylinder(b,x,1.059,z,.067,.133,green);
   cylinder(b,x,1.191,z,.076,.047,brass);
 }
}
function kitchenBench(b,f){
 const x=f.x+2,z=f.y+.5;
 b.box(x,0,z,3.82,.18,.78,iron);
 b.box(x,.18,z,3.883,.711,.849,green);
 b.box(x,.89,z,3.962,.073,.937,steel);
 for(let i=0;i<4;i++){
   const X=f.x+i+.5;
   b.box(X,.223,z+.429,.922,.587,.033,blue);
   b.box(X,.717,z+.459,.371,.048,.048,steel);
   if(f.y===26){
     // Copper saucepans and a hot pass near the ovens.
     cylinder(b,X,.963,z,.53,.046,iron);
     cylinder(b,X,1.009,z,.416,.24,i%2?wine:maple);
     cylinder(b,X,1.249,z,.454,.044,steel);
     cylinder(b,X,1.293,z,.105,.061,ink);
     b.box(X+.29,1.187,z,.296,.065,.07,iron);
   }else{
     b.box(X,.963,z,.834,.059,.67,i%2?cloth:maple);
     for(let j=0;j<3;j++)cylinder(b,X-.161+j*.154,1.022,z+.112*Math.sin(i+j),.156,.125,i%2?green:wine);
     b.box(X-.02,1.022,z-.217,.456,.017,.084,steel);
     b.box(X+.261,1.022,z-.217,.185,.033,.074,ink);
   }
 }
}
function privacy(b,f){
 const x=f.x+f.w/2,z=f.y+.922;
 // Pull a folded shade over part of the tub, inside its occupied rim.
 for(const s of sides)b.box(x+s*(f.w/2-.093),.605,z,.038,1.228,.041,brass);
 b.box(x,1.811,z,f.w-.086,.051,.048,brass);
 const width=(f.w-.23)/12;
 for(let i=0;i<9;i++){
   const X=f.x+.113+width*(i+.5),Z=z+(i%2?.019:-.019);
   b.box(X,.637,Z,width+.01,1.154,.046,i%2?'#85aaa1':'#507e79');
   b.box(X,.797,Z+.029,width,.052,.015,cloth);
   b.box(X,1.773,Z,width*.19,.085,.046,steel);
 }
}
function bedroom(b,f){
 const x=f.x,z=f.y+1;
 if(f.w===3){
   b.box(x+.098,1.02,z,.121,.448,1.914,oak);
   for(let i=-2;i<=2;i++)b.box(x+.18,.768,z+i*.358,.077,.611,.325,green);
   b.box(x+.113,1.463,z,.163,.064,1.959,brass);
 }else if((f.y===24&&(f.x===65||f.x===88))||(f.y===39&&(f.x===76||f.x===99))){
   const X=x+1.388;
   if(f.y===24)luggage(b,X,.64,z+.11,f.x===65?wine:blue);
   else for(let i=0;i<3;i++)b.box(X,.641+.079*i,z-.072*i,.434,.079,.511,i===1?green:cloth);
 }
}

// True means this call supplied the complete furniture model.
export function hotelFixture(b,f){
 if(f.venue==='lobby'&&f.kind==='pew'&&f.x===94&&f.y===25)chairs(b,95,25.5);
 else if(f.venue==='hotel'){
   if(f.model==='dining')dining(b,f);
   else if(f.model==='bags')cart(b,f.x+1.14,f.y+.5);
   else if(f.model==='dough'&&((f.y===26&&f.x>=121)||(f.y===39&&f.x===114)))kitchenBench(b,f);
   else if(f.model==='host'){
     roomModel(b,f);
     for(let i=0;i<4;i++)b.box(f.x+2.574,.959+i*.071,f.y+.51,.503,.071,.621,i===1?green:cloth);
   }else if(f.model==='wash'&&f.y===36&&f.x===121){
     roomModel(b,f);
     // The return tray bridges the last sink, clear of its taps.
     const X=f.x+3.48,Z=f.y+.685;
     b.box(X,1.015,Z,.815,.061,.449,iron);
     for(let i=0;i<5;i++)cylinder(b,X-.124,1.076+i*.04,Z,.345,.04,cloth);
     cylinder(b,X+.205,1.076,Z,.144,.148,blue);
   }else return false;
 }else if(f.venue==='upstairs'&&(f.model==='bath'||f.model==='bed')){
   roomModel(b,f);
   if(f.model==='bath')privacy(b,f);
   else bedroom(b,f);
 }else return false;
 return true;
}

function arrival(b){
 // The directory hugs the wall between the reception and west staircase.
 b.box(97.634,.72,28.2,.084,1.047,1.377,oak);
 b.box(97.691,.789,28.2,.044,.917,1.209,green);
 for(let i=0;i<3;i++){
   const h=.91+.27*i;
   b.box(97.721,h,28.138,.016,.048,.67,cloth);
   for(const s of sides)b.limb([97.72,h+.025,28.618],[97.72,h+.025+s*.08,28.51],.029,brass);
 }
 b.box(99.98,.008,42.897,1.855,.019,2.536,wine);
 for(const s of sides){
   b.box(99.98+s*.795,.027,42.897,.054,.009,2.42,brass);
   for(const x of [86.45,97.51])b.box(x+.57*s,.009,31.94,.169,.016,1.889,brass);
 }
 for(const [x,z,w] of [[125,20.59,5.13],[132.39,22,3.44],[116,38.41,3.18],[123,37.43,2.7],[116,42.45,4.8]]){
   const turn=x>132;
   b.box(x,.006,z,turn?.733:w,.019,turn?w:.733,iron);
   for(let i=-2;i<=2;i++)b.box(x+(turn?i*.123:0),.025,z+(turn?0:i*.123),turn?.037:w-.12,.008,turn?w-.12:.037,'#535d5e');
 }
}
const digits=['','bc','abged','abgcd','fgbc','afgcd','afgecd','abc','abcdefg','abcdfg'];
function roomPlate(b,x,z,sign,n){
 b.box(x,1.19,z,.478,.54,.058,oak);
 b.box(x,1.216,z+sign*.036,.429,.49,.034,brass);
 b.box(x,1.245,z+sign*.061,.38,.435,.025,green);
 for(const [i,key] of [...'abcdefg'].entries()){
   if(!digits[n].includes(key))continue;
   const [u,h,v]=[[0,2],[1,1,1],[1,-1,1],[0,-2],[-1,-1,1],[-1,1,1],[0,0]][i];
   b.box(x+sign*u*.082,1.462+h*.07-(v?.068:.018),z+sign*.081,v?.038:.19,v?.136:.038,.018,cloth);
 }
}
const tileColours=['#bbcfc3','#d6dbcc'].map(c=>new THREE.Color(c).toArray());
const tileUV=[[0,0],[0,1],[1,1],[1,0]];
function tiles(b,x,z,w,d){
 b.box(x,.005,z,w,.009,d,'#87938b');
 for(let i=0;i<w*2;i++)for(let j=0;j<d*2;j++){
   const u=x-w/2+.016+i*.5,v=z-d/2+.016+j*.5;
   b.quad([u,.023,v],[u,.023,v+.468],[u+.468,.023,v+.468],[u+.468,.023,v],
     [0,1,0],tileUV,tileColours[(i+j)%2]);
 }
}
function balcony(b){
 const light=new THREE.Color().setRGB(1.9,1.21,.54);
 for(const [x,w] of [[73.5,1],[100,2],[124.5,1]]){
   b.box(x,.008,45.47,w+.19,.021,1.076,'#554236');
   for(let i=-3;i<=3;i++)b.box(x,.029,45.45+i*.144,w+.08,.008,.09,'#986e47');
   for(let i=0;i<9;i++){
     const X=x+.31*Math.sin(6.82*i);
     b.box(X,.006,46.14+.138*(i%4),.084,.006,.217,i%3?oak:'#675548',.17*Math.sin(i));
   }
   const U=x+w*.5+.44;
   b.box(U,.631,44.728,.239,.486,.106,iron);
   b.box(U,.706,44.828,.168,.284,.114,light);
   for(const h of [.648,.987])b.box(U,h,44.815,.239,.056,.218,brass);
 }
}
export function hotelThresholds(b,map,z){
 if(!map.zones.some(q=>q.id==='hotel'&&q.x0===63))return;
 if(z===0)return arrival(b);
 if(z!==1)return;
 for(const side of sides){
   const z=side>0?30.621:33.379;
   for(const [i,x] of [68,79,90,102,117,128].entries())roomPlate(b,x-.52,z,side,i<4?i+(side>0?1:5):9);
 }
 // A shallow key shelf is recessed into the solid wall on the suite side.
 b.box(115.66,.515,30.279,1.714,.317,.266,oak);
 b.box(115.66,.832,30.23,1.821,.058,.354,maple);
 b.box(115.66,.705,30.127,.337,.047,.048,brass);
 cylinder(b,116.2,.89,30.197,.228,.061,brass);
 b.box(115.269,.89,30.183,.38,.037,.21,cloth);
 for(const f of map.fittings)if(f.venue==='upstairs'&&f.model==='bath'&&f.z===1){
   if(f.w===2)tiles(b,f.x+1,f.y+1,2,2);
   else if(f.y===20)tiles(b,130.5,21.5,7,5);
   else tiles(b,115.5,43,3,2);
 }
 balcony(b);
}
