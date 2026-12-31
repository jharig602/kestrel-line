import {THREE as T,matrixAt} from './surface.js';

// Local site coordinates. equipment() applies the map's turn and mirror
// together to the castings, tie-downs, supports and plumbing.
const ram=new T.CylinderGeometry(.5,.5,1,12);
const collar=new T.CylinderGeometry(.5,.5,1,12,1,true);
const bolt=new T.CylinderGeometry(.5,.5,1,6);
const pivot=ram.clone().rotateX(Math.PI/2);
const plate=new T.BoxGeometry(1,1,1);
const up=new T.Vector3(0,1,0),hose=new T.CylinderGeometry(.5,.5,1,6,1,true);
const pair=[-1,1],iron='#374149',black='#1b2429',silver='#b1b6ad',
  gold='#db952d',yellow='#efb842',red='#ad452b',chalk='#e4dec0';

export function quarryWorks(b,f,w,h){
  const seed=Math.floor(Math.abs(f.x*37+f.y*17));
  const add=(geo,x,y,z,width,height,depth,c,finish=5)=>{
    const first=b.uv.length;
    b.add(geo,matrixAt(x,y,z,width,height,depth),c,.27);
    b.finish(first,finish);
  };
  const box=(x,y,z,width,height,depth,c,finish=5,a=0)=>{
    const first=b.uv.length;
    b.box(x,y,z,width,height,depth,c,a,.28);
    b.finish(first,finish);
  };
  // Only the exposed plane is needed for stencils and edge wear.
  function mark(x,y,z,width,depth,colour,side=0,lean=0,tag=2){
    const start=b.uv.length;
    const at=(i,j)=>[x+((side||1)*i*width+j*lean)/2,y+(side?j*depth/2:0),z-(side?0:j*depth/2)];
    b.quad(at(-1,-1),at(1,-1),at(1,1),at(-1,1),side?[0,0,side]:[0,1,0],
      [[0,0],[1,0],[1,1],[0,1]],new T.Color(colour).toArray());
    b.finish(start,tag);
  }
  if(f.kind==='blocks'){
    // Quarry sleepers stacked three high. The middle layer has darker
    // wet ends and each slab bears a pair of recessed lifting sockets.
    const stones=['#a19b86','#988d7c','#a7aaa3','#878987','#b7ac96'];
    for(let i=0;i<3;i++)for(let j=-1;j<=1;j++){
      const x=j*w*.307;
      box(x,i*.264,0,w*.301,.251,h-.124,stones[(seed+2*i+j+1)%5],16,.015*j);
      if(i===0)continue;
      for(const s of pair){
        const z=s*(h/2-.055);
        mark(x,i*.264+.114,z,w*.159,.036,'#635d51',s,0,16);
        mark(x-.066,i*.264+.161,z,.135,.023,chalk,s,.018);
      }
    }
    for(const s of pair){
      const x=s*w*.275;
      // Two bright bands pass over worn edge guards. Ratchets sit at
      // opposite ends so either approach has a readable face.
      box(x,.794,0,.081,.031,h-.09,gold,2);
      mark(x-.016,.827,-.08,.013,h-.32,yellow);
      for(const t of pair){
        const z=t*(h/2-.06);
        add(plate,x,.391,z,.079,.782,.026,gold,2);
        add(plate,x,.759,t*(h/2-.113),.168,.067,.13,iron);
        add(plate,x,.751,t*(h/2-.055),.066,.112,.019,black,7);
        const u=t*h*.288;
        mark(s*w*.072,.781,u,.07,.093,'#5d5346',0,0,16);
        mark(s*w*.072,.783,u,.037,.052,black,0,0,7);
      }
      const z=h*.135*s;
      add(plate,x,.804,z,.136,.049,.178,iron);
      mark(x,.830,z,.084,.125,silver,0,0,5);
      mark(x,.832,z+.017,.059,.029,black,0,0,7);
      for(let j=0;j<3;j++)mark(x+s*.13,.781,h*(.18-.047*j),.048,.071,
        j===seed%3?red:chalk,0,.024);
      // Timber strips run beneath the stack, tucked into each seam.
      for(const y of [.2575,.5215])add(plate,0,y,h*.32*s,w*.904,.013,.106,'#735036',6);
    }
    mark(0,.782,0,.233,.33,'#554e40');
    mark(0,.784,0,.211,.31,chalk);
    mark(0,.786,-.086,.174,.071,red);
    for(let i=0;i<4;i++)mark(-.012,.787,-.023+i*.04,i===2?.079:.144,.018,iron);
    return;
  }

  // Paired tunnel roof jacks. The retained stroke difference is part of
  // the original silhouette. Both pistons now run into a bolted platen.
  for(const s of pair){
    const x=.477*s,top=.952+s*.152;
    box(x,0,0,.691,.077,.611,gold,2);
    for(const u of pair)for(const v of pair){
      add(bolt,x+.267*u,.092,.223*v,.077,.039,.077,silver);
      mark(x+.28*u,top+.117,v*.179,.065,.046,iron,0,0,5);
    }
    add(ram,x,.324,0,.441,.501,.441,iron,27);
    add(ram,x,.122,0,.492,.089,.492,'#596267',27);
    add(ram,x,.558,0,.468,.104,.468,red,2);
    add(ram,x,.608,0,.372,.057,.372,black,7);
    add(ram,x,(top+.611)/2,0,.182,top-.599,.182,silver);
    add(ram,x,top-.013,0,.344,.083,.344,iron,27);
    for(const y of [.195,.464])add(collar,x,y,0,.456,.033,.456,silver);
    box(x,top,0,.698,.112,.538,gold,2);
    add(plate,x,top+.105,0,.439,.016,.439,iron);
    mark(x,top+.115,0,.403,.401,black,0,0,7);
    for(let j=-2;j<=2;j++)mark(x+j*.073,top+.117,0,.032,.36,'#797669',0,.052,5);
    for(const v of pair){
      mark(x,top+.052,.27*v,.401,.061,black,v);
      for(let j=-2;j<=2;j++)mark(x+.072*j,top+.052,.271*v,.033,.059,yellow,v,.027);
    }
    // Pump connection and pressure dial on the outward side.
    const u=x+s*.188;
    add(plate,u,.327,.141,.143,.168,.128,'#5d7072');
    add(pivot,u,.376,.202,.147,.147,.056,black,7);
    add(pivot,u,.376,.233,.112,.112,.013,chalk);
    mark(u,.387,.241,.012,.063,red,1,(seed%3-1)*.043);
    add(bolt,u,.236,.148,.094,.087,.094,gold,2);
  }
  const path=[[-.318,.361,.12],[-.208,.36,.195],[-.133,.147,.228],
    [0,.068,.249],[.139,.114,.227],[.221,.368,.189],[.318,.38,.137]];
  for(let i=1;i<path.length;i++){
    const a=new T.Vector3(...path[i-1]),d=new T.Vector3(...path[i]).sub(a);
    const transform=new T.Matrix4().compose(a.addScaledVector(d,.5),
      new T.Quaternion().setFromUnitVectors(up,d.clone().normalize()),new T.Vector3(.051,d.length()+.014,.051));
    const first=b.uv.length;
    b.add(hose,transform,black,.24);b.finish(first,7);
  }
}
