// Matched to the 2x1, 3x1 and 3x2 furniture slots. Local heights are
// centre-bottom. Keep rare site-specific machines on their own builders.
import {THREE as T,matrixAt} from './surface.js';
import {design} from './districts.js';
const post=new T.CylinderGeometry(.5,.5,1,14);
const drum=post.clone().rotateX(Math.PI/2),soft=new T.SphereGeometry(.5,10,6);
const sides=[-1,1],steel='#879392',cream='#efe6c9',oak='#955632',ink='#1e272e',brass='#d7a552',
  red='#b53d24',lime='#83f9ba',blue='#365a66',ochre='#df952d',black='#131b21';
// A draped surface is shared across bunks. Each has a different turned
// corner or a rolled-back foot, with no separate mesh per instance.
function blanket(seed){
  const mesh=new T.PlaneGeometry(1,1,17,11).rotateX(-Math.PI/2);
  const v=mesh.attributes.position;
  for(let i=0;i<v.count;i++){
    const u=v.getX(i)+.5,t=v.getZ(i)*2;
    const down=Math.max(0,Math.abs(t)-.76)/.24;
    const tuck=Math.sin(u*18+seed+t*2.1);
    const ridge=.027*Math.sin(u*28+seed+t)*Math.cos(3*t)+.018*tuck;
    const loose=seed%2?.15*Math.max(0,-t)*(1-u):.04*Math.sin(9*t)*(1-u);
    v.setXYZ(i,-.461+1.31*u+loose,.585+ridge-.153*down*down+.04*(1-u),.43*t+.012*tuck);
  }
  mesh.computeVertexNormals();return mesh;
}
const bedding=Array.from({length:4},(_,j)=>blanket(j));
const sizes={desk:2,machine:3,screen:2,rack:3,bunk:2};
export const deskVariant=(f,index)=>(7*f.x+3*f.y+index*5+Math.floor(f.x/4))%6;
export function workshop(b,f,map,index){
  const {kind,w,h}=f;
  if(w!==sizes[kind]||h!==(kind==='machine'?2:1))return false;
  const {style:s,tone}=design(map,f.venue)||{tone:blue,style:'utility'};
  const X=f.x+w/2,Z=f.y+h/2,k=deskVariant(f,index);
  const tag=(mat,build)=>{const u=b.uv.length;build();b.finish(u,mat)};
  const box=(x,y,z,a,t,d,c,mat=42,r=0)=>tag(mat,()=>b.box(X+x,y,Z+z,a,t,d,c,r,.19));
  const add=(g,x,y,z,a,t,d,c,mat=5)=>tag(mat,()=>b.add(g,matrixAt(X+x,y,Z+z,a,t,d),c,.17));
  const rod=(x,y,z,a,t,d,r,c,mat=5)=>tag(mat,()=>b.limb([X+x,y,Z+z],[X+a,t,Z+d],r,c));
  function knob(x,y,z,r,c){add(drum,x,y,z,r,r,.04,c)}
  function feet(y,a,d,c){
    for(const u of sides)for(const v of sides)box(u*a,0,v*d,.061,y,.06,c,5);
  }
  if(kind==='desk'){
    const hotel=s==='hotel',archive=s==='archive'||s==='postal',frame=hotel?'#673623':tone;
    const pad=hotel?'#234c42':s==='chart'||s==='assay'?cream:blue;
    for(const u of sides){
      box(u*.687,.015,0,.457,.675,.763,frame,hotel?51:42);
      box(u*.687,0,0,.413,.056,.717,ink,5);
      for(let i=0;i<3;i++){
        box(u*.687,.083+i*.199,.384,.421,.18,.032,hotel?oak:frame,hotel?51:42);
        box(u*.687,.178+i*.199,.415,.205,.032,.032,brass,5);
      }
    }
    box(0,.304,-.341,1.35,.364,.048,frame,51);
    box(0,.681,0,1.932,.083,.904,hotel?oak:'#885137',51);
    box(0,.737,.451,1.896,.016,.013,brass,5);
    // A chair tucked between the drawer units. Occupied bays have a
    // writing pad, a typewriter or uneven bundles of archived documents.
    const shift=(k-2.5)*.017;
    for(const side of sides){
      for(const leg of sides)box(shift+side*.157,0,.205+leg*.161,.037,.438,.037,oak,51);
      box(shift+side*.157,.361,.41,.042,.514,.044,oak,51);
    }
    box(shift,.42,.213,.39,.079,.41,oak,51);
    box(shift,.818,.409,.406,.095,.053,oak,51);
    for(let i=-1;i<=1;i++)box(shift+i*.069,.508,.409,.024,.307,.02,oak,51);
    if(k===1||k===4){
      box(.01,.765,.035,.652,.081,.537,ink,50);
      box(.01,.845,-.059,.567,.169,.315,black,54);
      box(.013,.889,-.161,.419,.229,.018,cream,40);
      for(let i=0;i<4;i++)box(0,.853,.109+.048*i,.486-i*.049,.022,.029,steel,5);
    }else if(k===3){
      for(let j=0;j<4;j++)box(.05*Math.sin(j),.764+.036*j,.04,.463,.035,.489,j===3?oak:cream,40,.073*j);
      box(-.314,.765,.086,.098,.205,.11,brass,5);
    }else{
    box(0,.766,.06,.888,.015,.565,pad,24);
    for(const side of sides){
      box(side*.154,.784,.125,.289,.033,.385,cream,40,side*.058);
      for(let i=0;i<5;i++)box(side*.154,.818,.039+i*.042,.186,.004,.007,'#635544',40,side*.058);
    }
    box(.37,.788,.14,.022,.017,.313,brass,5,.28);
    }
    if(!['hotel','upstairs'].includes(f.venue)){
    if(archive||s==='chart'||s==='rail'){
      for(let i=0;i<6;i++){
        const n=.294+.037*((k+i)%3);
        box(-.831+i*.073,.765,-.194,.069,n,.35,[red,blue,oak][(i+k)%3],40);
        box(-.831+i*.073,.833,-.014,.041,.109,.009,cream,40);
      }
    }else{
      add(post,-.627,.789,-.207,.211,.05,.211,brass);
      rod(-.627,.785,-.207,-.627,1.087,-.207,.035,brass);
      rod(-.627,1.084,-.207,-.474,1.152,-.154,.028,brass);
      add(soft,-.476,1.153,-.154,.425,.193,.214,hotel?'#196345':tone,42);
      box(-.476,1.104,-.154,.36,.031,.207,k===2?cream:'#ffc36b',45);
    }
    for(let i=0;i<3;i++)box(.664,.765+.052*i,-.192,.336,.051,.371,[red,cream,tone][(i+k)%3],40,.08*i);
    }
    if(!f.venue){
    add(post,.698,.837,.208,.139,.142,.139,cream,42);
    add(post,.698,.909,.208,.116,.007,.116,'#40211b',24);
    rod(.754,.886,.208,.803,.845,.208,.025,cream);
    rod(.803,.845,.208,.747,.801,.208,.025,cream);
    }
  }else if(kind==='machine'){
    const paper=['paper','linen','press'].includes(s),grind=['saw','crusher','rail','conveyor','tools','service'].includes(s);
    const hot=s==='furnace'||s==='copper',drive=['power','pump','hydraulic','engine'].includes(s);
    const paint=hot?'#ae4827':paper?'#327370':drive?'#416781':tone;
    box(0,.014,0,2.837,.21,1.835,ink,5);
    box(0,.222,0,2.714,.207,1.701,paint,50);
    for(const side of sides){
      box(side*1.17,.42,-.089,.299,.857,1.537,paint,50);
      box(side*1.17,1.263,-.089,.346,.055,1.607,steel,50);
      box(side*1.17,.516,.688,.227,.193,.031,ochre,29);
    }
    if(paper||grind||s==='winch'||s==='ropes'){
      const roll=s==='winch'||s==='ropes';
      for(const u of sides){
        const x=.493*u,d=grind?.67:.828;
        add(drum,x,.914,-.049,d,d,1.356,paper?(s==='linen'?'#b99578':cream):roll?'#825530':steel,paper?40:5);
        for(const side of sides){
          add(drum,x,.914,side*.692-.049,d+.052,d+.052,.054,paint);
          knob(x,.914,side*.736-.049,.349,black);
          knob(x,.914,side*.771-.049,.207,brass);
        }
        if(!paper)for(let j=-4;j<=4;j++)add(drum,x,.914,j*.146,d+.066,d+.066,.044,j%2?steel:ink,5);
      }
      if(paper&&k!==3&&k!==5){
        box(0,1.327,-.052,1.01,.014,1.282,s==='linen'?'#c2ae97':cream,40);
        // A travelling web, guide axle and two registration stripes.
        for(const side of sides){
          box(0,1.342,side*.494,.998,.008,.016,red,40);
          box(-.143,1.218,side*.751,.156,.312,.076,paint);
        }
        add(drum,-.143,1.421,0,.155,.155,1.539,steel,5);
        for(let j=-2;j<=2;j++)box(k%2?.285:.181,1.344,j*.146,.326,.006,.071,ink,40);
      }
      for(const side of sides)for(let j=-3;j<=3;j++)
        box(side*1.17,1.319,j*.079,.211,.012,.039,ink,33);
      if(grind)for(let i=-2;i<=2;i++)box(0,1.284,i*.273,1.864,.079,.169,s==='saw'?oak:steel,s==='saw'?6:5);
      box(0,.501,.834,2.449,.157,.085,ochre,29);
    }else{
      for(const side of sides){
        const x=.484*side;
        add(post,x,.891,-.134,.811,.951,.811,paint,42);
        for(const y of [.527,1.219,1.376])add(post,x,y,-.134,.855,.079,.855,steel);
        add(post,x,1.454,-.134,.33,.105,.33,ink);
        rod(x,1.46,-.134,x,1.593,.42,.117,hot?brass:steel);
        rod(x,1.591,.42,x,.479,.516,.122,hot?brass:steel);
        if(hot){
          box(x,.674,.263,.502,.395,.173,ink,5);
          for(let i=-2;i<=2;i++)box(x,.844+i*.059,.36,.396,.027,.026,'#ff9132',45);
        }
        if(drive)for(let i=-2;i<=2;i++)box(x,1.201+i*.059,-.54,.45,.028,.052,black,33);
      }
      rod(-.52,1.562,.416,.52,1.562,.416,.101,brass);
      box(0,.457,.673,1.917,.357,.212,paint);
      for(const x of [-.62,0,.62]){
        knob(x,.658,.786,.264,black);knob(x,.658,.82,.215,cream);
        rod(x,.628,.843,x+.068*Math.sin(k+x),.722,.843,.018,red);
      }
    }
    box(1.173,.756,.714,.364,.488,.218,ink,54);
    if(k%2)box(1.162,1.336,.352,.309,.086,.631,black,54);
    if(k===3||k===4)box(-1.165,1.336,-.24,.27,.054,.448,cream,40,.09);
    for(let j=-1;j<=1;j++)knob(1.172,.997+.117*j,.842,.085,[red,ochre,lime][j+1]);
  }else if(kind==='screen'){
    feet(.638,.85,.347,ink);
    box(0,.152,-.26,1.701,.442,.117,tone,33);
    box(0,.601,0,1.913,.095,.874,steel,5);
    box(0,.693,.232,1.794,.071,.379,ink,54);
    for(const u of sides){
      const x=.445*u;
      box(x,.693,-.179,.866,.604,.486,tone,50);
      box(x,.756,.078,.787,.469,.04,black,44);
      if(k%3!==0)box(x,1.298,-.165,.736,.032,.36,ink,54);
      if(s==='sound'&&u<0&&k!==4){
        for(const v of sides){
          knob(x+.18*v,1.036,.117,.326,steel);
          knob(x+.18*v,1.036,.14,.135,black);
          knob(x+.18*v,1.036,.165,.061,brass);
        }
        rod(x-.238,.903,.138,x,.799,.138,.022,brass);
        rod(x,.799,.138,x+.233,.903,.138,.022,brass);
      }else{
        const radar=['weather','radar','stars'].includes(s),lit=u>0?lime:'#ffbd5e';
        box(x-.06,.792,.108,.563,.351,.049,radar?'#103342':'#10332f',43);
        if(radar){
          knob(x-.06,.966,.151,.322,'#24706a');
          rod(x-.06,.963,.179,x+.048,1.055,.179,.015,lime);
        }else{
          const signal=i=>.957+.104*Math.sin(i*1.01+k)*Math.cos(i*.36);
          for(let j=0;j<12;j++)rod(x-.318+.043*j,signal(j),.14,x-.275+.043*j,signal(j+1),.14,.016,lit,45);
        }
        for(let j=-1;j<=1;j++)knob(x+.303,.978+.139*j,.138,.088,j?steel:red);
      }
      for(let i=-3;i<=3;i++){
        box(x+.108*i,.766,.248,.024,.012,.262,steel,5);
        box(x+.108*i,.779,.225+.079*Math.sin(i+k+u),.073,.043,.047,i===3?red:cream);
      }
      if(s==='radio')rod(x+.285,1.278,-.302,x+.336,1.576,-.294,.021,steel);
    }
  }else if(kind==='rack'){
    const linen=s==='linen'||s==='camp',books=['archive','tapes','chart','radio'].includes(s);
    feet(1.549,1.39,.399,steel);
    rod(-1.352,.14,-.432,1.352,1.473,-.432,.035,steel);
    rod(1.352,.14,-.43,-1.352,1.473,-.43,.035,ink);
    for(let i=0;i<3;i++){
      const y=.092+.482*i;
      box(0,y,0,2.86,.067,.786,steel,5);
      box(0,y,.4,2.87,.065,.033,i===0?ochre:tone);
      const n=books?10:4;
      for(let j=0;j<n;j++){
        const x=((j+.5)/n-.5)*2.64,v=(j*5+k+i*3)%7;
        if((i===2&&v<2)||(i===1&&v===0&&k%2))continue;
        if(linen){
          for(let l=0;l<2;l++)add(soft,x,y+.162+.142*l,0,.644,.209,.722,[cream,'#a69788',tone][(v+l)%3],53);
        }else{
          const a=2.52/n,t=.272+.024*v;
          box(x,y+.068,0,a,t,.635,(books?[red,tone,blue,oak]:['#ac7347','#d3a66e','#89664b',tone])[v%4],books?40:52);
          if(!books)box(x-.139,y+.068,0,.059,t+.012,.651,ink,39);
          box(x+.073,y+.154,.324,books?.06:.193,.111,.014,cream,40);
        }
      }
    }
  }else{
    const cabin=['hearth','rug','den','pelt','suite'].includes(s),rail=cabin?oak:steel;
    feet(.682,.902,.394,rail);
    for(const u of sides){
      box(.905*u,.551,0,.067,.132,.864,rail,cabin?6:5);
      box(0,.252,.389*u,1.839,.096,.063,rail,cabin?6:5);
      for(let i=-2;i<=2;i++)box(.899*u,.302,.146*i,.046,.273,.036,rail,cabin?6:5);
    }
    box(0,.301,0,1.748,.232,.775,'#d1c9ad',41);
    add(soft,-.606,.565,0,.524,.211,.702,cream,41);
    const quilt=cabin?['#913930','#325468','#a56e3d'][k%3]:s==='rescue'?'#e47734':'#566044';
    add(bedding[k%4],0,0,0,1,1,1,quilt,53);
    if(k%2){
      add(drum,.681,.689,0,.238,.238,.667,tone,53);
      for(const u of sides)add(drum,.681,.689,u*.207,.251,.251,.04,ink,39);
    }else if(k===2){
      box(.565,.631,-.012,.363,.133,.639,'#a4855d',53,.134);
    }
    box(.36,.015,.139,.697,.224,.548,'#655039',24);
    for(const x of [.16,.56])box(x,.019,.141,.059,.225,.564,ink,39);
  }
  return true;
}
