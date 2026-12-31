// Two rows of former mill cottages joined through the original open
// passage. The central party stack serves four clay chimney pots.
import {box,slope,sides,envelope} from './blackpineJoinery.js';
import {faces,can,cream,iron,frost} from './depotFabric.js';
import {wedge,lintel,millRidge} from './millJoinery.js';
import {light} from './basinDetails.js';
const fir='#345147',blue='#5e7871',plum='#71392c',grout='#b59a76',brick='#8d4634',grey='#5b5352';
function dormer(model,x,y,z,s){
  const {bits,panes}=model;
  const X=x+s*4.472;
  box(bits,X-s*.877,y-.413,z,2.106,1.684,2.511,plum);
  box(panes,X+s*.207,y+.113,z,.107,.978,2.108,'#506775');
  for(let j=-2;j<=2;j++)box(bits,X+s*.296,y+.062,z+.523*j,.105,1.094,.09,cream);
  box(bits,X+s*.301,y+.556,z,.152,.073,2.168,cream);
  box(bits,X+s*.231,y-.008,z,.283,.132,2.347,fir);
  for(const k of sides){
    wedge(bits,X-s*.877,y+1.173,z+k*.626,2.105,1.251,y+1.634,0,-.457*k,blue);
    slope(bits,X-s*.956,y+1.626,z+k*.788,2.777,.137,1.586,-k*.457,grey);
    frost(model,X-s*.956,y+1.695,z+k*.788,2.77,1.582,.127,-k*.457);
    bits.limb([X+s*.405,y+1.94,z],[X+s*.405,y+1.223,z+k*1.566],.161,cream);
  }
}
export function millCottages(map,p){
  const a=envelope(p.q),{model,x,z,d}=a,{bits}=model,h=3.09,F=z+d/2;
  faces(map,p,a,h,'#b28861',fir,grout,f=>{
    const {trim,bays,L,turn}=f;
    lintel(f);
    for(const {u,width,door,glass} of bays){
      if(door||glass)continue;
      for(let i=0;i<7;i++)trim(u,.221+i*.236,.081,width-.019,.221,.092,u<0?cream:'#adbfad');
      for(const s of sides)trim(u+s*(width/2-.085),.17,.13,.146,1.741,.118,fir);
      for(const k of sides){
        const neighbour=bays.find(b=>Math.abs(b.u-u-k*(b.width+width)/2)<.009);
        if(!neighbour?.glass)continue;
        const X=u+k*(width/2-.323),c=u<0?plum:blue;
        trim(X,.711,.161,.478,1.157,.135,c);
        for(let j=0;j<6;j++)trim(X,.782+j*.178,.246,.41,.061,.069,grout);
      }
    }
    trim(0,2.259,.087,L,.146,.187,fir);
    trim(0,2.804,.092,L,.148,.218,cream);
    if(!turn){
      light(model,f,0,3.737,2.261,1.614,4,3,cream,'#5b7379');
      for(const k of sides){
        trim(k*1.367,3.608,.139,.407,1.808,.14,plum);
        for(let j=0;j<7;j++)trim(k*1.367,3.691+j*.231,.235,.311,.083,.08,grout);
      }
    }
  });
  slope(bits,x+1,2.613,F+.696,3.819,.126,1.522,-.26,plum);
  frost(model,x+1,2.676,F+.696,3.813,1.516,.14,-.26);
  box(bits,x+1,2.312,F+1.445,3.913,.187,.106,cream);
  for(const k of sides)bits.limb([x+1+1.642*k,1.966,F+.128],[x+1+1.642*k,2.397,F+1.347],.095,fir);
  const H=millRidge(a,h,.574,'#77534a',fir,'#c5ae8a');
  for(const s of sides)for(const k of sides)dormer(model,x,h+.844,z+3.419*k,s);
  box(bits,x,H-.709,z,1.894,1.126,1.606,iron);
  for(let j=0;j<7;j++)box(bits,x,H+.337+.176*j,z,1.724,.18,1.392,j%2?brick:plum);
  box(bits,x,H+1.543,z,1.921,.203,1.633,grout);
  frost(model,x,H+1.743,z,1.914,1.627,.196);
  for(const s of sides)for(const k of sides){
    const X=x+s*.421,Z=z+k*.37;
    can(bits,X,H+2.013,Z,.412,.609,brick);
    can(bits,X,H+2.323,Z,.57,.123,plum);
    can(bits,X,H+2.395,Z,.353,.053,iron);
    if(k===s)model.vents.push([X,H+2.488,Z]);
  }
  return model;
}
