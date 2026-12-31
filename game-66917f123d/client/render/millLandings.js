// Two touching bridge leaves share one masonry seat, one lifting tower
// and one wheel on each side. Both leaves still own their own stay cables.
export function millSeat(spans,span,side){
 const [lo,hi,y]=span,end=side>0?hi:lo;
 const neighbor=spans.some(other=>other!==span&&other[2]===y&&other[side>0?0:1]===end);
 if(neighbor)return {x:end,shared:true,duplicate:side<0};
 // The western end of Upper Lock abuts a brick wall. Keep the first
 // three metres free for the northbound turn alongside the mill.
 const offset=lo===74&&y===18&&side<0?4.96:1.42;
 return {x:end-side*offset,shared:false,duplicate:false};
}
const cream='#ead8ab',ochre='#efa82f',iron='#383936',red='#993729',post='#244862';
const sides=[-1,1];
function walk(b,x,z,w,d,north){
 const count=Math.ceil((north?d:w)/.69),unit=(north?d:w)/count;
 b.box(x,.01,z,w,.024,d,iron);
 for(let i=0;i<count;i++){
  const u=(i+.5-count/2)*unit;
  b.box(x+(north?0:u),.034,z+(north?u:0),north?w:unit-.022,.016,north?unit-.022:d,
    ['#8d8271','#938976','#857964','#827b6c'][i%4]);
 }
 for(const s of sides){
  const dx=north?w/2-.13:0,dz=north?0:d/2-.13;
  b.box(x+s*dx,.051,z+s*dz,north?.073:w,.011,north?d:.073,cream);
 }
}
function arrow(b,x,z,dx,dz,col){
 b.box(x,.065,z,dx?.85:.106,.013,dx?.106:.85,col);
 for(const s of sides){
  b.limb([x+.46*dx,.072,z+.46*dz],[x+s*dz*.37,.072,z+s*dx*.37],.092,col,.023);
 }
}
export function millLandings(b,m){
 // The return is on the dry side of the mill, clear of its north wall.
 walk(b,75.53,15.04,2.18,8.82,true);
 walk(b,72.94,9.73,7.36,1.8,false);
 arrow(b,75.53,17.92,0,-1,ochre);
 arrow(b,75.53,13.77,0,-1,cream);
 arrow(b,74.28,9.73,-1,0,cream);
 // Follow the existing service lane from the foot trail. Turn before
 // the trees on the south side and finish at the double door, not a wall.
 walk(b,139.85,114.55,2.25,19.8,true);
 walk(b,146.92,125.52,16.39,2.14,false);
 for(const z of [108,115,122])arrow(b,139.85,z,0,1,cream);
 for(const x of [143,148])arrow(b,x,125.52,1,0,cream);
 b.box(153,.055,124.57,2.22,.036,.97,post);
 for(let i=0;i<4;i++)b.box(153,.093,124.25+.19*i,1.84,.011,.059,cream);
 // The entrance's timetable uses the same sign atlas as other district
 // lettering. Keep the frame to the left of the opening and below the eave.
 for(const s of sides)b.box(148.52+1.71*s,.17,124.28,.09,1.95,.106,post);
 b.box(148.52,2.08,124.31,3.68,.12,.4,red);
 b.box(148.52,.56,124.33,3.58,.103,.32,post);
 // A marked drop-off apron and torn wrapping explain the isolated load.
 const load=m.fittings.find(f=>f.kind==='reels'&&f.x===37&&f.y===74);
 if(!load)return;
 const x=load.x+load.w/2,z=load.y+load.h/2;
 b.box(x,.011,z,3.76,.032,4.41,'#706a5e');
 for(const s of sides){
  b.box(x+s*1.72,.046,z,.103,.015,4.19,ochre);
  for(let i=-2;i<=2;i++)b.box(x+.64*i,.046,z+s*1.98,.26,.018,.36,ochre,-.46);
 }
 for(let i=0;i<5;i++)b.box(x,.048,z+.61*(i-2),2.27,.054,.45,i%2?'#947145':'#ab8959');
 b.box(x+.97,.065,z-.34,.86,.012,.58,cream,-.33);
 b.box(x+1.34,.085,z-.3,.27,.018,.49,'#d5bd97',-.57);
 b.box(x+.87,.109,z-.47,.11,.013,.51,red,-.33);
}
