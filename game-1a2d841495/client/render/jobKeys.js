import {equipmentTools} from './equipment.js';

// Model and pack art are cut from the same outlines, in mm. A bow is a
// pierced plate with actual inner walls. No mask or backing fills the eye.
const designs={
  'key-job-bank':bank,'key-job-cellar':cellar,'key-job-chalet':chalet,
  'key-job-darkroom':darkroom,'key-job-filter':filter,'key-job-paymaster':paymaster,
  'key-job-plates':plates,'key-job-porter':porter,'key-job-records':records,
  'key-job-survey':survey,'proof-masterkey':master
};
const cache=new Map();
const brass=0xc28c43,bright=0xf1c275,bronze=0x936031,iron=0x46535a,
  steel=0x86969c,nickel=0xc3cbc7,silver=0xe9e7db,ink=0x222c34,
  patina=0x38716a,claret=0x9f2d35,ivory=0xf9e7bb;
const oval=(x,y,w,h,p=2,n=20)=>Array.from({length:n},(_,i)=>{
  const u=i*2*Math.PI/n,c=Math.cos(u),s=Math.sin(u);
  const r=.5*(Math.abs(c)**p+Math.abs(s)**p)**(-1/p);
  return [x+w*c*r,y+h*s*r];
});
function cut(x,y,w,h,r=.7){
  const l=x-w/2,t=y+h/2,b=t-h,u=l+w;
  return [[l+r,b],[u-r,b],[u,b+r],[u,t-r],[u-r,t],[l+r,t],[l,t-r],[l,b+r]];
}
const span=p=>[0,1].map(i=>[Math.min(...p.map(v=>v[i])),Math.max(...p.map(v=>v[i]))]);
const level=(p,z)=>p.map(([x,y])=>[x,y,z]);
function craft(){
  const {faces,face,join,panel}=equipmentTools(),layers=[];
  function layer(path,c,treatment='metal',hole=null){
    layers.push({path,c,treatment,hole});
  }
  function plate(points,z,d,c,b=.23,material='satin'){
    panel(points,z,d,c,b,material);
    layer(points,c,material==='satin'?'metal':material);
  }
  function box(x,y,z,w,h,d,c,r=.55,m='satin'){
    const k=Math.min(r,w*.4,h*.4);
    if(d<.4){
      // Flush inlays only expose their top face.
      const mark=cut(x,y,w,h,k);
      face(level(mark,z+d*.5),c,m);layer(mark,c,'metal');return;
    }
    plate(cut(x,y,w,h,k),z,d,c,Math.min(d*.37,k*.48),m);
  }
  function line(x,y,u,v,z,w,c){
    const f=.5*w/Math.hypot(u-x,v-y),a=(y-v)*f,b=(u-x)*f;
    const p=[[x-a,y-b],[u-a,v-b],[u+a,v+b],[x+a,y+b]];
    // Paint, inlay and scribed details have no separate free-standing walls.
    face(level(p,z),c,'satin');layer(p,c,'mark');
  }
  function stud(x,y,z,r,c){
    plate(oval(x,y,2*r,2*r,2,10),z,.54,c,.19);
  }
  // The radial subdivisions land on the actual silhouette vertices, including
  // the corners of the near-square bows. Keep round piercings on the same rays.
  function bow(points,x,y,rx,ry,depth,c,edge,b=.54,mat='satin'){
    const outer=[],eye=[],tau=Math.PI*2;
    const angle=([u,v])=>Math.atan2((v-y)/ry,(u-x)/rx);
    for(const [i,p] of points.entries()){
      const q=points[(i+1)%points.length],a=angle(p),arc=(angle(q)-a+tau)%tau;
      const count=Math.ceil(arc/.41);
      for(let j=0;j<count;j++){
        const dir=a+arc*j/count,dx=rx*Math.cos(dir),dy=ry*Math.sin(dir);
        const u=q[0]-p[0],v=q[1]-p[1],t=((p[0]-x)*v-(p[1]-y)*u)/(dx*v-dy*u);
        outer.push([x+dx*t,y+dy*t]);eye.push([x+dx,y+dy]);
      }
    }
    const lip=depth*.5,ring=(a,r,z)=>a.map(([u,v])=>{
      const k=r/Math.hypot(u-x,v-y);return [u+(u-x)*k,v+(v-y)*k,z];
    });
    const bottom=level(outer,-lip),top=level(outer,lip-b),ridge=ring(outer,-b,lip);
    const cutout=level(eye,-lip),inner=level(eye,lip-b),bead=ring(eye,b,lip);
    join(bottom,top,c,mat);join(top,ridge,edge,'satin',true);join(ridge,bead,c,mat);
    join(bead,inner,edge,'satin',true);join(inner,cutout,c,mat);join(cutout,bottom,c,mat);
    layer(outer,edge,'metal',eye);
    layer(ridge,c,mat==='satin'?'metal':mat,bead);
  }
  // Turned barrels have separate collars and rolled lips. Worn steel on the
  // contact bands contrasts with untouched brass between them.
  function turned(rows){
    let prev,x0,r0;
    for(const [x,r,c=brass] of rows){
      const row=Array.from({length:12},(_,i)=>[x,r*Math.sin(i*Math.PI/6),r*Math.cos(i*Math.PI/6)]);
      if(!prev)face(row,c,'satin');
      else{
        const from=faces.length;
        join(row,prev,c,'satin');
        if(r===r0)for(let i=from;i<faces.length;i++)faces[i].round=[0,0,r];
        if(x>x0)layer([[x0,-r0],[x,-r],[x,r],[x0,r0]],c,'turned');
      }
      prev=row;x0=x;r0=r;
    }
    face(prev.slice().reverse(),iron,'satin');
  }
  // A flat blank has continuous side walls and separately rolled cutting edges.
  // Convex strips avoid filling the valleys between the teeth.
  function blade(rows,d,c,rim,y,width,cutColour){
    // Five surface strips form a continuous recessed keyway. Cap them
    // separately to keep even a narrow tip free of concave polygons.
    function cap(loop,flip){
      for(let i=1;i<8;i++){
        const p=loop[i],q=loop[i+1],quad=[[p[0],p[1],-d/2],p,q,[q[0],q[1],-d/2]];
        face(flip?quad.reverse():quad,rim,'satin');
      }
    }
    let prev;
    const groove=[],lip=[];
    for(const [x,b,t] of rows){
      const h=d/2,k=.34,a=Math.max(b+.49,y-width*.5),u=Math.min(t-.49,y+width*.5);
      const w=Math.min(.26,(u-a)*.22);
      const loop=[[x,b,-h],[x,b,h-k],[x,b+k,h],[x,a,h],[x,a+w,h-.39],
        [x,u-w,h-.39],[x,u,h],[x,t-k,h],[x,t,h-k],[x,t,-h]];
      if(!prev)cap(loop,false);
      else{
        for(let j=0;j<loop.length;j++){
          const l=(j+1)%loop.length,edge=j===1||j===5||j===7;
          face([prev[j],loop[j],loop[l],prev[l]],edge?rim:j===4?cutColour:j===3?steel:c,'satin',edge);
        }
      }
      groove.push([x,a]);lip.push([x,u]);prev=loop;
    }
    cap(prev,true);
    layer([...rows.map(([x,y])=>[x,y]),...rows.slice().reverse().map(([x,,y])=>[x,y])],c,'blade');
    layer([...groove,...lip.slice().reverse()],cutColour,'mark');
    layer([...lip,...lip.slice().reverse().map(([x,y])=>[x,y-.33])],rim,'mark');
  }
  // A tiny raised die strike, visible even where a font atlas isn't available.
  function glyph(symbol,x,y,z,w,h,c){
    const paths={
      '217':['00 20 23 03 06 26','31 40 46 36 56','60 80 66'],
      '9':['03 23 20 00 03','23 26 06'],W:['00 16 23 36 40'],M:['06 00 23 40 46'],
      P:['06 00 30 33 03'],R:['06 00 30 33 03','13 36'],II:['00 06','20 26'],
      D:['06 00 20 31 35 26 06'],F:['06 00 30','03 23']
    }[symbol];
    const max=Math.max(...paths.flatMap(p=>p.split(' ').map(s=>+s[0])));
    for(const path of paths){
      let last;
      for(const s of path.split(' ')){
        const pt=[x+w*(s[0]/max-.5),y+h*(.5-s[1]/6)];
        if(last)line(...last,...pt,z,h*.126,c);
        last=pt;
      }
    }
  }
  return {faces,layers,bow,box,plate,line,stud,turned,blade,glyph};
}

// Deposit box 217. Nickel double-cut blank, black enamel and a brass cartouche.
function bank({bow,blade,line,box,glyph}){
  blade([[18,-6,6],[27,-6,6],[28,-4,4],[32,-4,4],[34,-1.9,4],[36,-4,3.6],
    [39,-4,1.3],[41,-4,4],[44,-2,4],[47,-4,4],[49,-4,1.6],[51,-3,4],[54,-3,4],[57,-.9,1.6]],2.6,steel,silver,.2,1.28,iron);
  bow(cut(12,0,24,20,3.85),5.1,0,2.41,4.3,4.45,nickel,silver);
  box(15.73,0,2.41,13.91,12.2,.82,brass,1.4);
  box(15.73,0,2.89,12.41,10.92,.27,ink,1,'polymer');
  glyph('217',15.67,.11,3.18,9.6,5.1,ivory);
  for(const y of [-7.32,7.32])line(8,y,20,y,2.3,.42,steel);
  line(2.9,-6.4,5.2,-7.1,2.34,.39,silver);
}

// Cellar. Cast ellipse, wine-red ferrule and a dark, stepped ward.
function cellar({bow,box,turned,line}){
  box(67,-6,0,13,8.8,4.15,bronze,1.13);
  for(const [x,h] of [[62.8,6.32],[68.5,3.42],[72.25,5.37]])box(x,-9.24-h*.5,0,2.8,h,3.8,brass,.56);
  turned([[22,3.1],[27,4.2,brass],[28.2,5.1,bright],[30.4,5.1,bronze],[31,4.2],
    [37,4.2,claret],[38,5,bright],[39.4,5,brass],[40.4,3.31,bronze],
    [57.8,3.31,brass],[58.6,4.16,bright],[60.4,4.16,bronze],[61,3.6],[75,3.6,brass],[76,2.74,bright]]);
  bow(oval(13.6,0,27.2,31.5),12.7,0,8.94,10.94,6,0xb18343,bright,1.17);
  line(7,-12.62,11,-13.68,3.05,.57,patina);line(11,-13.68,13,-13.72,3.06,.41,bronze);
  line(62.11,-7.48,70.61,-7.48,2.12,.71,bright);
}

// West Chalet. Rosewood escutcheon and an ivory inlaid W on the diamond.
function chalet({bow,box,turned,plate,line,glyph}){
  box(50,-6.24,0,10.4,8.85,3.94,brass,.93);
  box(46.41,-10.46,0,3.43,5.6,3.54,bright,.63);
  box(53.47,-10.1,0,2.87,4.18,3.67,bronze,.55);
  turned([[23,4.3],[29,4.3,bronze],[30,5.43,brass],[32,5.43,bright],[33,3.7],
    [34,3.7,bronze],[35.3,2.63,brass],[56.8,2.63],[58,2,bright]]);
  const frame=[[0,-3],[12,-14],[17,-14],[28,-4.1],[28,4.1],[17,14],[12,14],[0,3]];
  bow(frame,5.82,0,2.73,2.65,4.22,brass,bright,.61);
  plate([[9,-6.8],[14,-11.4],[24.8,-3.1],[24.8,3.1],[14,11.4],[9,6.8]],2.41,1.47,0x7b3c24,.34,'wood');
  for(let i=0;i<4;i++)line(11,-4.92+i*.51,17+i*.68,-6+i*.81,3.19,.21,0xb37145);
  glyph('W',16.31,1.3,3.35,8.77,7.31,ivory);
}

// Photographer’s spare. Black cap with sprocket marks and a safelight stripe.
function darkroom({bow,blade,box,glyph}){
  blade([[15,-5.5,6],[24,-5.5,6],[25,-5,4],[29,-5,4],[31,-2.3,4],[33,-4.8,4],
    [36,-4.8,4],[38,-1,4],[40,-3.6,4],[42,-3.6,4],[44,-1.84,4],[45,-5,4],[49,-5,4],[53,-.7,1.4]],2.19,nickel,silver,1.17,1.97,iron);
  bow(oval(10.4,0,20.8,26.5,4.5,24),5.16,0,2.28,4.29,6.9,0x33343c,iron,.96,'rubber');
  box(14.37,0,3.52,8.73,18.21,.86,0xb42e27,1.21,'polymer');
  for(const s of [-1,1])for(const x of [5,9,13,17])box(x,s*10.14,3.51,2.05,1.36,.35,nickel,.21);
  glyph('D',14.22,.08,4.05,4.24,7.61,ivory);
}

// Stores. Hexagonal overmould, hazard chevrons and a ribbed drive collar.
function filter({bow,box,blade,line,glyph}){
  blade([[19,-6.71,6.71],[37,-6.71,6.71],[39,-5,5],[43,-5,5],[45,-5,2.54],
    [48,-3.2,5],[51,-5,5],[54,-5,1.8],[56,-5,2.7],[58,-2.4,5],[63,-5,5],[66,-5,2],[69,-4.8,5],[72,-4.8,5],[76,-1.7,1.6]],3.1,steel,nickel,0,1.94,ink);
  for(const x of [31.5,34.6,37.7])box(x,0,0,2.4,15.1,5.7,iron,.91);
  bow([[0,-6.1],[9,-15],[23,-15],[30,-7.4],[30,7.4],[23,15],[9,15],[0,6.1]],6.83,0,3.31,4.86,8.76,0x176c73,0x529792,.91,'rubber');
  const yellow=0xf5bd3d;
  for(const s of [-1,1])for(const x of [22,25.4])line(x+2.28,0,x-.8,s*8.65,4.55,1.85,yellow);
  glyph('F',16,.55,4.52,5.32,9.63,ivory);
  line(10.21,-12.46,15.64,-12.46,4.46,.73,0x519e9c);
}

// Wage office. Small burnished coin insert, contrasting relief and wash marks.
function paymaster({bow,plate,blade,line,glyph}){
  blade([[17,-4.81,4.81],[26,-4.81,4.81],[27,-3.6,3.2],[29,-3.6,3.2],[32,-.84,3.2],
    [33,-2,3.2],[35,-1.07,3.2],[37,-3.6,3.2],[40,-3.6,3.2],[42,-1.69,3.2],[45,-3.6,3.2],[49,-3.6,3.2],[52,-.1,1.96]],2.25,nickel,silver,1.15,1.09,steel);
  bow(oval(12,0,24,22),5.1,0,2.38,3.66,3.87,nickel,silver,.63);
  plate(oval(15,.18,13.71,14.5,2,16),2.02,.86,bronze,.32);
  plate(oval(15,.18,11.93,12.71,2,16),2.52,.51,bright,.17);
  glyph('P',15.46,.04,2.87,4.7,7.47,bronze);
  line(5.6,-5.9,9,-7.1,1.99,.48,steel);line(7,-5.61,9,-6.32,2.05,.27,silver);
}

// Plate Archive drawer nine. Cold blued plate, copper rivets and paired cuts.
function plates({bow,box,stud,blade,line,glyph}){
  blade([[20,-7,7],[28,-7,7],[29,-5,5],[33,-5,5],[35,-2.1,2.1],[37,-5,5],
    [41,-5,5],[43,-2.1,2.1],[45,-5,5],[49,-5,5],[52,-1.66,1.66],[54,-4,4],[58,-4,4],[61,-2,2]],2.84,nickel,silver,0,1.56,iron);
  bow(cut(12,0,24,24,2.73),5.71,5.6,3,2.98,4.69,steel,silver,.76);
  box(15.28,-1.26,2.67,11.64,15.41,1.11,0x2b5680,.9,'polymer');
  glyph('9',15.4,-1.02,3.34,5.09,9.37,ivory);
  for(const x of [11.7,19])stud(x,8.52,2.59,1.34,0xbc7440);
  for(let j=0;j<3;j++)line(3.61,-3.17-2.2*j,7,-1.7-2.2*j,2.4,.92,nickel);
}

// Sideboard drawer II. Two oval eyes surrounding a red enamel bridge.
function porter({bow,box,turned,plate,glyph}){
  box(46.82,-6,0,12.25,8.32,3.4,brass,.64);
  for(const x of [42.51,50.81])box(x,-11,0,3.44,6.21,3.12,bright,.48);
  turned([[18.44,2.14],[20.48,2.71,bronze],[22.13,4.26,bronze],[24,4.26,brass],[25.22,2.56,bright],
    [27.04,2.56,bronze],[28.32,3.47,bright],[29.34,3.47,bronze],[30,2.67],[54.2,2.67],[55,1.9,bright]]);
  for(const s of [-1,1])bow(oval(9,s*7.29,18,14.2,2,16),6.8,s*7.56,3.97,4.06,3.7,brass,bright,.67);
  plate(oval(16.12,0,12.92,16,2,16),0,5.26,bright,.75);
  plate(oval(16.12,0,10.5,12.94,2,16),2.65,1.3,claret,.45,'polymer');
  glyph('II',16.12,0,3.41,3.38,7.1,ivory);
}

// A forged iron key weathered in the steam house. Flattened shank and
// verdigris traces confined to the copper keeper and the inset at the bow.
function records({bow,box,plate,line,glyph,stud}){
  box(41,0,0,44.65,7.63,5.74,iron,1.11);
  line(29,1.95,61,1.95,2.98,.83,steel);
  line(33,-1.79,51,-1.79,2.97,.56,ink);
  box(56,-5.84,0,10.49,8.91,4.9,0x687377,.54);
  box(53,-12,0,4.46,7.26,4.31,iron,.43);
  box(60.76,-10.49,0,4.26,3.12,4.26,steel,.39);
  for(const x of [27.21,31.1])box(x,0,0,3.18,11.87,7.44,x<28?patina:bronze,.75);
  bow(cut(10.65,0,21.3,22.36,6.34),8.73,0,5.86,6.57,5.17,iron,steel,.8);
  plate(oval(20.91,.08,12.19,16.3,2,16),0,6.25,0xb36d38,.73);
  glyph('R',20.8,.75,3.2,5.13,7.43,ink);stud(21,-5,3.36,1,patina);
  line(3.91,-6.22,6.48,-8.71,2.64,.71,patina);
  line(6.28,-8.55,9.42,-8.46,2.69,.94,steel);
}

// Survey chest. Orange painted keystone with a white survey point.
function survey({bow,line,blade,stud,plate}){
  blade([[18,-6.4,6],[32,-6.4,6],[33,-4.33,4.47],[39,-4.33,4.47],[42,-1,4.47],
    [45,-4.33,4.47],[47,-4.33,4.47],[49,-2.52,4.47],[52,-4.33,4.47],[54,-4.33,4.47],
    [56,-.38,4.47],[60,-3.94,4.47],[63,-3.94,4.47],[66,-1.45,4.47],[69,-4.23,4.47],[73,-1,2.6]],2.58,steel,silver,1.37,2.02,iron);
  bow([[0,-12],[4,-16],[11,-16],[29,-7],[29,7],[11,16],[4,16],[0,12]],6.04,0,3.31,7.7,5.69,0xd25d24,bright,.79,'polymer');
  for(const s of [-1,1])line(10.4,0,21,s*6.44,2.95,1.47,ivory);
  line(21,-6.91,21,6.91,2.95,1.41,ivory);
  plate([[14.53,0],[19.21,-2.17],[19.21,2.17]],2.94,.51,iron,.31);
  stud(24.99,0,2.99,1.41,steel);
  for(let j=0;j<5;j++)line(2.94+1.63*j,11.61,2.94+1.63*j,9.71+(j%2),2.87,.61,bronze);
}

// Master. Three cast lobes, an enamel hotel seal and two independent wards.
function master({bow,box,turned,plate,line,stud,glyph}){
  for(const [x,h] of [[78,8.31],[86.51,6.43],[94.56,9.36]])box(x,-10.32-h*.5,0,5.01,h,5.28,brass,.67);
  box(86,-8.26,0,22.93,8.51,5.74,bright,1.04);
  line(76,-8.41,96,-8.41,2.96,.84,bronze);
  box(89,7.73,0,11.71,10.71,4.98,brass,.79);
  box(92.31,13.6,0,4.81,7.8,4.56,bright,.61);
  turned([[29,3.57],[33.72,3.8],[36,5.72],[38.21,7.34,bright],[41.12,7.34,brass],
    [43,5.34,bronze],[47,5.34,claret],[48,6.2,bright],[49.7,6.2,brass],
    [51.43,4.61,bronze],[67,4.61,brass],[68.8,5.83,bright],[70.2,5.83,bronze],
    [71,4.61,bright],[97.5,4.61,brass],[99.27,3.51,bright]]);
  bow(oval(10.23,0,20.46,23.35),8.4,0,4.85,6.17,6.73,brass,bright,1.06);
  for(const s of [-1,1])bow(oval(20.77,s*14.1,22,18.4),20.43,s*14.71,6.16,5.18,5.88,brass,bright,1);
  plate(oval(25.3,0,22.8,18.67),0,8.24,bright,1.24);
  plate(oval(25.3,0,18.47,15.27),4.22,1.7,0x7d2034,.45,'polymer');
  glyph('M',25.22,-.11,5.16,9.16,8.16,bright);
  for(const x of [18.16,32.35])stud(x,0,5.13,1.23,ivory);
}


function design(id){
  if(!Object.hasOwn(designs,id))return null;
  if(!cache.has(id)){
    const t=craft();designs[id](t);
    cache.set(id,{faces:t.faces,layers:t.layers});
  }
  return cache.get(id);
}
export function jobKeyModel(id){return design(id)?.faces??null;}

const colour=(v,lift=1,flash=0)=>'#'+[16,8,0].map(k=>
  Math.max(0,Math.min(255,Math.round(((v>>k)&255)*lift+flash))).toString(16).padStart(2,'0')).join('');
// Material reflections for the flat pack icon. The native mesh is lit entirely
// by the scene and uses the same alloy, paint and enamel colours as this view.
function drawLayer(g,{path,hole,c,treatment:t}){
  const poly=p=>{
    g.moveTo(p[0][0],p[0][1]);
    for(let i=1;i<p.length;i++)g.lineTo(p[i][0],p[i][1]);
    g.closePath();
  };
  g.beginPath();poly(path);if(hole)poly(hole);
  if(t==='mark'){g.fillStyle=colour(c);g.fill();return;}
  const [[l,r],[b,h]]=span(path);
  const round=t==='turned'||t==='blade',matte=t==='rubber'||t==='polymer'||t==='wood';
  const grad=g.createLinearGradient(l,h,round?l:l+.59*(r-l),b);
  const stops=matte?[[0,.69],[.21,1.08,8],[.5,1],[1,.7]]:round?
    [[0,.58],[.19,1.01],[.31,1.22,29],[.47,1.04],[.71,.66],[.84,.89],[1,.53]]:
    [[0,.65],[.18,1.08],[.35,1.15,21],[.5,1],[.73,.68],[.93,1.14],[1,.71]];
  for(const [a,k,e] of stops)grad.addColorStop(a,colour(c,k,e));
  g.fillStyle=grad;g.fill('evenodd');
  if(t==='turned')return;
  g.strokeStyle=colour(c,.49);g.lineWidth=.39;g.stroke();
}
export function jobKeyArt(g,d,w,h){
  const model=design(d.id);if(!model)return false;
  const a=d.serial?-.57:.7,cs=Math.cos(a),sn=Math.sin(a);
  const corners=model.layers.flatMap(({path})=>path.map(([x,y])=>[x*cs+y*sn,x*sn-y*cs]));
  const [[l,r],[b,t]]=span(corners),size=Math.min(w*.93/(r-l),h*(d.serial?.60:.93)/(t-b));
  g.save();g.lineJoin='round';g.lineCap='round';
  g.translate(w*.5-size*(l+r)*.5,h*(d.serial?.346:.5)-size*(b+t)*.5);
  g.rotate(a);g.scale(size,-size);
  for(const layer of model.layers)drawLayer(g,layer);
  g.restore();
  // Same EV tab and serial threshold as evidenceArt. Never substitute a
  // drawer number for an evidence serial on an unnumbered fieldwork key.
  if(d.serial){
    g.save();g.scale(w/100,h/100);
    const box=(x,y,u,v,r,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,u,v,r);g.fill();};
    box(28,68,67,27,5,'#0d151d');box(30,69,63,23,4,d.serial>=20?'#ffa669':'#ffd07c');
    box(32,70,58,2,0,'#ffebbb');g.fillStyle='#141b25';
    g.beginPath();g.arc(36,81,3,0,Math.PI*2);g.fill();
    g.font='900 17px monospace';g.textAlign='center';g.textBaseline='alphabetic';
    g.fillText('EV '+String(d.serial).padStart(2,'0'),65,87,50);g.restore();
  }
  return true;
}
