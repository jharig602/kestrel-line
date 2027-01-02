import {practiceYard,firingPoint} from '../../shared/world/practiceYard.js';
import {targetPoint} from '../../shared/camp.js';
import {makeRng} from '../../shared/core/rng.js';

const snow='#dbe8ec', steel='#3d4950', rust='#9c5333', gold='#ffae36', sides=[-1,1];

// Register directly to the simulation. The back of the range opens into the
// camp, so recess its windbreak and put the south supply stack off the path.
export function yardPieces(level){
  return practiceYard(level).cover.map(({x,y,width:w,height:d,kind})=>{
    let [u,z]=targetPoint(x+w/2-firingPoint.x,y+d/2-firingPoint.y);
    if(kind==='w' && x<firingPoint.x)return {x:-8.21,z:z-1.5,w,d:d-3,kind};
    if(kind==='o' && x<firingPoint.x && y>firingPoint.y)u=2.92;
    if(kind==='o' && x<firingPoint.x && y<firingPoint.y)z-=.42;
    return {x:u,z,w,d,kind};
  });
}

export function rangeCover({box,bar,round,lit,shine,tube},level){
  const rng=makeRng(771);
  for(const {x,z,w,d,kind} of yardPieces(level)){
    if(kind==='n'||kind==='t')continue; // terrain and Wild handle the tree line
    if(kind==='o'){
      if(z>-20 && x<5){
        for(let j=0;j<5;j++){
          const u=x+(j%3-1)*.727,v=z+(j>2?.39:-.35);
          tube(u,-.46,v,.334,.94,j%2?rust:'#597273');
          for(const h of [-.4,-.15,.19,.434])tube(u,h,v,.349,.044,steel);
          tube(u,.48,v,.328,.036,'#bcc7c6');
          tube(u+.16,.516,v,.049,.025,steel);
        }
        continue;
      }
      // Two skids of banded pine cases, stencilled ends and a patch of powder.
      for(const s of sides){
        const u=x+s*.733, top=s<0?.31:.18;
        for(const a of sides)box(u+a*.46,-.46,z,.134,.12,1.89,steel);
        box(u,-.34,z,1.39,top+.34,1.79,s>0?'#806449':'#5b644d');
        for(let j=0;j<6;j++)box(u,top,z+(j-2.5)*.296,1.41,.056,.286,rng.pick(['#ac865a','#806041','#9f784c']));
        for(const a of sides){
          box(u+a*.45,-.34,z,.073,top+.409,1.81,steel);
          box(u,top+.061,z+a*.72,1.42,.048,.115,'#bea073');
        }
        box(u,top-.26,z+.905,.32,.16,.019,'#ece0bd');
        for(let j=0;j<3;j++){
          const spread=rng.range(.24,.51);
          round(u+rng.range(-.19,.19),top+.071,z-.51+j*.34,spread,.048,.35,snow,rng.range(-.43,.43));
        }
      }
    }else if(kind==='w'){
      const back=d>3, height=back?2.56:1.67;
      for(let j=0;j<d;j++){
        const v=z-d/2+j+.5;
        box(x,-.46,v,back?.25:.88,height,.984,j%2?'#926043':'#704832');
        for(const s of sides)box(x+s*(back?.11:.42),-.46,v-.43,.11,height+.07,.11,steel);
        if(!back)bar([x+.46,-.38,v-.36],[x+.46,height-.51,v+.37],.084,'#c29667');
        if(back){
          // Braces terminate on the support posts.
          box(x+.27,-.46,v,.29,.11,.16,steel);
          bar([x+.34,-.39,v],[x+.12,.54,v],.076,steel);
        }
      }
      box(x,height-.45,z,back?.38:1,.08,d,steel);
      box(x,height-.36,z,back?.37:.98,.066,d,snow);
      if(back){
        for(const v of [z-2.45,z+2.45]){
          box(x+.25,1.05,v,.41,.39,.79,steel);
          lit(x+.47,1.15,v,.061,.2,.65,'#fff1bd');
          shine(x+.55,1.2,v,1.6);
        }
      }else{
        for(const s of sides)box(x+s*.395,1.3,z,.095,.056,d,gold);
      }
    }else if(kind==='s'){
      box(x,-.46,z,w-.09,1.49,d-.09,'#547580');
      for(const s of sides){
        for(let j=0;j<10;j++){
          box(x+s*.96,-.45,z-.9+j*.2,.075,1.47,.092,'#74939a');
          box(x-.9+j*.2,-.45,z+s*.96,.092,1.47,.075,'#73919a');
        }
        for(const y of [-.4,.92])box(x,y,z+s*.945,2,.095,.12,rust);
        box(x+s*.92,1.03,z,.13,.11,d,steel);
      }
      box(x,1.038,z,1.71,.079,1.92,snow);
      box(x,.37,z+1,.5,.3,.025,gold);
      for(const s of sides)box(x+s*.12,.4,z+1.02,.07,.24,.02,steel);
    }else if(kind==='b'){
      box(x,-.46,z,w-.045,1.89,d-.045,'#8c7767');
      for(let j=0;j<10;j++){
        const count=j%2?5:4;
        for(let i=0;i<count;i++){
          const a=Math.max(0,i*.5-j%2*.25),b=Math.min(w,(i+1)*.5-j%2*.25);
          box(x-w/2+(a+b)/2,-.46+j*.19,z,b-a-.025,.169,d,rng.pick(['#994c35','#823e2e','#af6346','#753827']));
        }
      }
      box(x,1.44,z,w+.07,.15,d+.07,'#706964');
      box(x,1.59,z,w+.04,.08,d+.04,snow);
    }else if(kind==='#'){
      // Panel joints, exposed tie rods and a replaceable timber impact liner.
      for(let j=0;j<d;j++){
        const v=z-d/2+j+.5;
        box(x,-.46,v,w,2.98,.982,rng.pick(['#908e88','#858583','#797e80']));
        for(const h of [.26,1.54])box(x-.514,h,v,.05,.089,.089,steel);
        box(x,2.53,v,w+.11,.108,.997,snow);
        if(j%3===0)box(x-.47,-.46,v,.27,3.08,.19,steel);
        box(x-.54,2.16,v,.132,.17,.93,j%2?gold:steel);
      }
      for(let j=0;j<9;j++)box(x-.68,-.46+j*.22,z,.19,.208,d,j%2?'#543a30':'#67483a');
      for(const s of sides)for(let j=0;j<6;j++){
        const v=z+s*(d/2+.31+j*.414);
        round(x,-.55,v,1.4,rng.range(.71,1.71),1.31,snow);
      }
    }
  }
}

// Flush steel standing plates, boundary stakes and spent casings. No new
// raised obstacles in the walking aisle or across the downrange corridors.
export function firingDeck({box,tube,round},level){
  const rng=makeRng(271),end=level?51:26;
  box(-2.99,-.474,-21.5,1.1,.068,10.54,'#35424a');
  for(let j=0;j<6;j++)box(-2.98,-.404,-25.875+j*1.75,.98,.012,1.719,'#58636a');
  for(let j=0;j<12;j++)for(const x of [-4.99,-4]){
    const z=-27.49+j;
    box(x,-.474,z,.989,.074,.987,rng.pick(['#556369','#495962','#68777b']));
    for(const a of sides)for(const b of sides)tube(x+a*.417,-.4,z+b*.417,.028,.01,'#afbdc1');
    for(const s of sides)box(x,-.401,z+s*.431,.78,.008,.035,'#79878b');
  }
  for(const side of sides){
    for(let x=.55;x<end;x+=2.6){
      const z=-21.5+side*9.62;
      box(x,-.44,z,1.61,.047,.105,'#a55932');
      box(x-.73,-.445,z,.155,.063,.14,'#ffb353');
    }
    // Brush gathered on the cut edges of the range.
    for(let j=0;j<Math.floor(end*1.7);j++){
      const x=rng.range(.3,end),z=-21.5+side*rng.range(9.79,11.23);
      for(let n=0;n<3;n++){
        const s=rng.range(.07,.21);
        round(x+rng.range(-.41,.41),-.456,z+rng.range(-.3,.3),s,s*.75,s*.83,rng.pick(['#8f938e','#a1b1b3','#606c6b']));
      }
    }
  }
  for(let i=0;i<95;i++){
    const x=rng.range(-.25,.71),z=rng.range(-24.99,-18.14);
    box(x,-.444,z,.079,.031,.031,rng.pick(['#d5aa58','#967345','#e2b868']),rng.range(-3,3));
  }
}
