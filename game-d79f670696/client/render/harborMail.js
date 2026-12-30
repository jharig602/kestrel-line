// Dead Letter Office beside the tracks. The return slots and lockable
// drawers use the solid piers. The end windows still turn the corners.
import {box,envelope,sides,slope} from './blackpineJoinery.js';
import {faces,frost,can,disk,iron,cream,tin} from './depotFabric.js';
import {board,hip,light} from './basinDetails.js';

const wine='#8a2c26',plum='#542f2d',brick='#a66140',brass='#c99752',slate='#445965';
function mailboxes(f,u,cols){
  const {trim}=f;
  trim(u,.258,.127,cols*.522+.14,1.463,.178,plum);
  for(let j=0;j<cols;j++)for(let k=0;k<3;k++){
    const U=u+.522*(j-(cols-1)/2),H=.333+k*.441;
    trim(U,H,.249,.498,.414,.094,wine);
    trim(U-.024,H+.27,.313,.378,.064,.05,iron);
    trim(U-.071,H+.092,.311,.216,.094,.043,brass);
    trim(U+.136,H+.1,.32,.097,.077,.071,tin);
  }
  trim(u,1.694,.181,cols*.522+.213,.102,.428,brass);
}
export function harborMail(map,p){
  const a=envelope(p.q),{x,z,d,model}=a,h=4.393,F=z+d/2,{bits}=model;
  faces(map,p,a,h,brick,wine,cream,f=>{
    const {front,L,trim,bays}=f;
    trim(0,2.047,.156,L,.166,.331,cream);
    trim(0,4.081,.182,L+.149,.248,.391,plum);
    for(const {u,width,door,glass} of bays){
      if(door)continue;
      if(glass){
        trim(u,1.894,.166,width+.516,.143,.308,cream);
        continue;
      }
      for(const k of sides)for(let j=0;j<5;j++){
        const size=j%2?.227:.352;
        trim(u+k*(width-size)/2,.201+.341*j,.118,size,.314,.192,'#bf9673');
      }
    }
    if(front){
      mailboxes(f,-5.5,2);
      mailboxes(f,4.5,5);
      // Framed envelope emblems on either side of the building name.
      for(const k of sides){
        const X=x+k*5.661;
        f.trim(k*5.661,2.584,.209,2.551,1.361,.216,plum);
        f.trim(k*5.661,2.69,.336,2.342,1.149,.166,cream);
        for(const s of sides)for(const v of sides)
          bits.limb([X,3.168,F+.439],[X+s*1.14,3.269+v*.529,F+.439],.063,wine);
        disk(bits,X,3.145,F+.496,.334,.079,wine);
      }
    }else for(let j=0;j<5;j++)light(model,f,L*((j+.5)/5-.5),2.579,L/5-.479,1.273,3,2,plum,'#544f4b');
  });
  board(a,'DEAD LETTER OFFICE',2.973,.517,8.177,.862,wine);
  slope(bits,x+.5,2.464,F+.758,4.957,.182,1.628,-.184,slate);
  frost(model,x+.5,2.561,F+.758,4.939,1.616,.135,-.184);
  box(bits,x+.5,2.149,F+1.552,5.109,.227,.153,wine);
  for(let j=-7;j<=7;j++)box(bits,x+.5+j*.329,2.18,F+1.649,.141,.105,.073,brass);
  const H=hip(a,h,.447,slate,plum);
  // Long glazed sorting gallery with a double-pitched cap.
  box(bits,x,H-.906,z,6.522,1.227,2.933,plum);
  box(bits,x,H+.232,z,6.783,.186,3.197,cream);
  box(model.panes,x,H+.387,z,6.37,1.088,2.79,'#64818a');
  for(const k of sides){
    for(let j=-4;j<=4;j++)box(bits,x+j*.798,H+.331,z+k*1.436,.103,1.182,.134,cream);
    for(let j=-2;j<=2;j++)box(bits,x+k*3.187,H+.331,z+j*.698,.124,1.154,.092,cream);
    box(bits,x,H+1.024,z+k*1.433,6.598,.072,.151,cream);
    box(bits,x+k*3.207,H+1.019,z,.143,.074,2.974,cream);
    slope(bits,x,H+1.76,z+k*.867,7.091,.177,1.769,-k*.379,wine);
    frost(model,x,H+1.85,z+k*.867,7.077,1.755,.195,-k*.379);
    for(let j=-4;j<=4;j++)
      slope(bits,x+j*.741,H+1.844,z+k*.867,.084,.098,1.774,-k*.379,plum);
    for(let i=0;i<7;i++)
      box(bits,x+k*3.182,H+1.401+i*.095,z,.174,.112,3.318-i*.49,plum);
    const X=x+k*5.156;
    box(bits,X,H-2.042,z-.723,1.252,2.412,1.008,brick);
    box(bits,X,H+.24,z-.723,1.521,.187,1.238,cream);
    frost(model,X,H+.426,z-.723,1.513,1.228,.146);
    can(bits,X,H+.808,z-.723,.691,.851,wine);
    can(bits,X,H+1.191,z-.723,.817,.175,plum);
    can(bits,X,H+1.276,z-.723,.641,.031,iron);
    model.vents.push([X,H+1.328,z-.723]);
  }
  box(bits,x,H+2.06,z,7.219,.165,.187,plum);
  return model;
}
