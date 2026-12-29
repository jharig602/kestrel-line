// Surfaces of revolution, indexed by the same art units as the other
// fittings. The mesh is entirely local until the existing mount transform.
export const surveyFittings={
  'mod-can':baffleCan,'mod-brake':slottedBrake,'mod-scope':surveyScope,
  'mod-midnight':midnightSilencer,'mod-port':portWindow
};
const ink=0x12171a, black=0x212528, blue=0x37424a, steel=0x586164;
const rim=0x767c7a, warm=0x8b734e, ivory=0xc7c4ae;
const tau=Math.PI*2;
export function mill({faces,studio,floor}){
  const sides=floor?8:studio?16:12;
  // Consecutive stations form a bevel, taper, lip or cylindrical wall.
  // Reversing the axial direction rolls the surface onto the inner rim.
  function turn(sections,{axis=0,x=0,y=0,z=0,n=sides,ends=ink,lenses}={}){
    const at=(d,u,v)=>axis===0?[d,y+u,z+v]:axis===1?[x+v,d,z+u]:[x+u,y+v,d];
    let last,radius;
    const cap=(pts,i)=>{
      const lens=lenses?.[i];
      faces.push(lens?{pts,color:lens[0],material:'glass',lens:[y,z,lens[1]]}:{pts,color:ends});
    };
    for(const [d,r,color=steel,material='satin'] of sections){
      const row=Array.from({length:n},(_,j)=>at(d,r*Math.sin(j*tau/n),r*Math.cos(j*tau/n)));
      if(!last){if(ends!==false)cap(row,0)}
      else{
        const round=axis===0&&radius===r?[y,z,r]:undefined;
        for(let i=0;i<n;i++){
          const k=(i+1)%n;
          faces.push({pts:[last[i],row[i],row[k],last[k]],color,material,round});
        }
      }
      last=row;radius=r;
    }
    if(ends!==false)cap(last.slice().reverse(),1);
  }
  return {turn,sides};
}

// Baffle Can. Satin steel mount, knurled locking sleeve and a long matte
// shroud ending in a recessed, warm-discoloured cap.
function baffleCan(t){
  const {turn}=mill(t);
  const shell=0x394040;
  turn([[-.12,7.3],[.42,11.95,blue],[1.55,13.2,steel],[5.3,13.2,black],
    [6.4,15,rim],[7.7,15,black],[8.6,14.28,steel],[20,14.28,blue],
    [21,14.35,steel],[23,14.35,ink],[24.2,14.7,rim],
    [25,14.7,warm],[26,14.1,blue],[77.6,14.1,shell,'polymer'],
    [79,14.7,steel],[84.6,14.7,black],[86.8,14.25,steel],[88.2,12.9,blue],
    [90.21,11.8,0x6d6354],[90.21,7.1,steel],[89.4,6.25,black],[86,6.25,ink]]);
  if(t.studio){
    // Rolled ribs are individual highlights in the inspection lights.
    for(let j=0;j<16;j++){
      const angle=tau*j/16;
      const arc=(x,a,r)=>[x,r*Math.sin(angle+a),r*Math.cos(angle+a)];
      const rib=x=>[arc(x,-.085,14.1),arc(x,-.041,14.98),arc(x,.041,14.98),arc(x,.085,14.1)];
      const a=rib(9.3),b=rib(19.1);
      for(let j=0;j<3;j++)t.faces.push({pts:[a[j],b[j],b[j+1],a[j+1]],color:j===1?steel:blue});
    }
    for(const x of [2.5,4.15,80.5,82.4])t.tube(x,0,.73,x<6?13.44:14.87,ink);
    for(const side of [-1,1]){
      t.box(33,-1.47,18.2,3.8,.44,0x242c2d,side*14.05);
      t.box(34,-.65,5,1.9,.32,steel,side*14.18);
      for(let i=0;i<6;i++)t.box(40.5+i*1.6,-.54,.77,1.55,.36,rim,side*14.17);
    }
  }
}

// Slotted Brake. Three pairs of actual openings between machined collars.
// Each upper and lower web has its own outer wall, inner wall and cut edges.
function slottedBrake(t){
  const {turn,sides}=mill(t);
  const iron=0x515b5e;
  turn([[-.12,6],[.45,9.7,blue],[1.5,t.studio?11.32:11.45,steel],[5,t.studio?11.32:11.45,iron],
    [6,9.55,blue],[7.25,9.55,ink],[8.35,10.45,steel],[10,10.45,iron]]);
  const section=(x,r,a)=>[x,r*Math.sin(a),r*Math.cos(a)];
  const face=(a,b,c,d,color)=>t.faces.push({pts:[a,b,c,d],color,material:'satin'});
  const count=sides/4;
  for(const sign of [0,Math.PI]){
    const rim=(x,r)=>Array.from({length:count+1},(_,i)=>section(x,r,sign+Math.PI*(.25+.5*i/count)));
    const a=rim(9.25,10.45), b=rim(32,10.45), c=rim(9.25,7.9),d=rim(32,7.9);
    for(let j=0;j<count;j++){
      face(a[j],b[j],b[j+1],a[j+1],iron);
      face(c[j+1],d[j+1],d[j],c[j],black);
    }
    face(a[0],c[0],d[0],b[0],steel);
    face(a[count],b[count],d[count],c[count],blue);
  }
  // An open centre bore stays visible through the side cut-outs.
  for(const x of [15.3,23.4]){
    turn([[x,5.4],[x,9.8,blue],[x+.52,10.63,rim],
      [x+2.27,10.63,iron],[x+2.78,9.8,steel],[x+2.78,5.4,black]]);
  }
  turn([[31.6,8.2],[31.6,10.6,blue],[34.8,10.6,iron],
    [36.21,9.18,rim],[36.21,6.65,iron],[35.56,5.8,black],[31.65,5.8,ink]]);
  if(t.studio){
    for(const x of [1.88,3.25,4.62])t.tube(x,0,.33,11.45,0x424c4d);
    for(const z of [-10.18,10.18])t.box(1.55,-2,3.25,4,2,blue,z);
  }
}

// Survey Scope. Flared objective bell and ocular, two separate saddle
// rings, calibrated adjustment drums and glass recessed behind the rims.
function surveyScope(t){
  const {turn,sides}=mill(t);
  const {box,panel,stud,studio}=t;
  const rear=studio?-75.04:-73.3;
  const carbon=0x282e31, shell=0x384046;
  turn([[rear+2.35,10.7],[rear+.23,10.7,ink],[rear,11.75,black],
    [rear,13.15,blue],[rear+1.4,13.8,steel],[-62.8,13.8,black,'rubber'],
    [-61.6,12.8,steel],[-54.8,12.8,carbon],[-49,10.65,blue],
    [-46,10.65,black],[-42.7,12.7,blue],[-34.4,12.7,carbon],
    [-33,10.9,steel],[-30,9.25,blue],[31,9.25,shell],
    [38.7,10.8,carbon],[55,16.38,shell],[59,16.38,blue],[59.8,16.8,steel],
    [62,16.8,black],[62.8,17,blue],[71.9,17,carbon],[74.73,16.1,steel],
    [74.73,14.3,ink],[71.5,14.3,black],[70.65,13.8,blue]],
    {y:24,lenses:[[0x306387,11.3],[0x277678,14.6]]});
  panel([[-31,0],[31,0],[31,4],[28,6],[-28,6],[-31,4]],21,blue);
  box(-27,-.4,54,2.6,24,black);box(-26,2,52,1.45,25,steel);
  for(const x of [-19,19]){
    panel([[x-6,4],[x+6,4],[x+4,18],[x-4,18]],17,carbon);
    turn([[x-4.8,11.7],[x-4.2,12.4,steel],[x+4.2,12.4,black],
      [x+4.8,11.7,blue]],{y:24});
    box(x-4.4,23.25,8.8,2.6,27,blue);
    stud(x,4.4,13.45,2.7,steel);stud(x,4.4,13.75,1.4,ink);
    if(studio){
      box(x-3.8,24,7.6,.7,27.2,ink);
      box(x-1,4.18,2,.43,27.75,ivory);
    }
  }
  const n=studio?sides:8;
  turn([[29,9.15],[34,9.15,blue],[34.7,8,steel],[36.6,8,ink],
    [37.3,9.45,steel],[42,9.45,carbon],[studio?42.94:43,8.3,blue]],{axis:1,n,ends:blue});
  turn([[-15,5.3],[-14,6.7,blue],[-9.1,6.7,black],[9.2,7.45,carbon],
    [10.7,7.8,steel],[15.2,7.8,carbon],[16.2,6.9,steel]],{axis:2,y:24,n,ends:carbon});
  box(-3,23.6,6,.8,.64,rim,16.35);
  if(studio){
    for(const x of [-70,-67.7,-65.4])t.tube(x,24,.96,14,blue);
    for(const x of [-41.2,-39,-36.8])t.tube(x,24,.94,12.92,steel);
    t.tube(57.55,24,1.06,16.53,warm);
    t.tube(-53.87,24,.71,12.76,steel);
    for(let i=0;i<16;i++){
      const a=i*tau/16;
      const u=Math.cos(a),v=Math.sin(a);
      const p=(r,h)=>[u*r-v*h,43,v*r+u*h];
      t.faces.push({pts:[p(i%4?7.1:5.2,-.23),p(i%4?7.1:5.2,.23),p(8.5,.23),p(8.5,-.23)],color:ivory});
    }
    for(let i=0;i<12;i++){
      const a=i*tau/12, u=Math.cos(a),v=Math.sin(a);
      const p=(r,h)=>[u*r-v*h,24+v*r+u*h,16.23];
      t.faces.push({pts:[p(5.1,-.19),p(6.45,-.19),p(6.45,.19),p(5.1,.19)],color:i===3?warm:rim});
    }
    for(const side of [-1,1]){
      box(-42,21.8,2.1,3,.76,ivory,side*12.52);
      box(-37.7,22.2,.91,2.2,.72,rim,side*12.54);
      box(2,25.6,1,1,.55,ivory,side*9.2);
    }
  }
}

// Midnight. A heat-darkened crown, dull indigo shroud and a band of
// milled flats. The bore is recessed inside the original pickup span.
function midnightSilencer(t){
  const {turn}=mill(t);
  const navy=0x2d3342, heat=0x625960, soot=0x242730, cool=0x586377;
  turn([[-.12,7.21],[.79,10.06,steel],[3.11,11.92,black],[5.43,12.2,blue],
    [6.27,14.88,rim],[7.41,15.6,black],[18.32,15.6,navy],
    [19.14,16,cool],[20.71,16,blue],[21.27,15.08,ink],
    [23.21,15.08,steel],[24.11,15.47,cool],[25.21,15.47,black],
    [26.46,14.91,soot],[83.65,14.91,navy,'polymer'],
    [85.43,15.19,steel],[87.24,15.19,black],[88.12,15.55,cool],
    [96.41,15.55,soot],[98.11,14.79,heat],[100.63,14.76,blue],
    [102.41,13.13,steel],[104.21,12.64,heat],[104.21,8.17,black],
    [102.42,7.46,ink],[101.83,7.46,0x705f54],[100.45,5.51,black],[96.45,5.51,ink]]);
  // Wrap the longitudinal ribs around the actual cross section.
  const flute=(a,x0,x1,r,h,w,c)=>{
    const arc=(x,f,r)=>[x,r*Math.sin(a+f),r*Math.cos(a+f)];
    const edge=x=>[arc(x,-w,r),arc(x,-w*.55,r+h),arc(x,w*.55,r+h),arc(x,w,r)];
    const u=edge(x0),v=edge(x1);
    for(let j=0;j<3;j++)t.faces.push({pts:[u[j],v[j],v[j+1],u[j+1]],color:j===1?c:soot});
  };
  for(let i=0;i<10;i++)flute(tau*i/10,31.75,79.64,14.6,.92,.154,0x3d4351);
  if(t.studio){
    for(let i=0;i<24;i++)flute(tau*i/24,8.19,17.22,15.29,.7,.076,steel);
    for(const x of [89.21,92.43,95.62])t.tube(x,0,.81,15.71,cool);
    for(const side of [-1,1]){
      t.box(39.42,-2.01,27.53,4.02,.8,black,side*15.36);
      for(let i=0;i<7;i++)t.box(42.37+i*3.11,-.77,i%3?.72:1.82,1.59,.22,steel,side*15.79);
    }
  }
}

// Port Window. The hood is a short, rounded rectangular arch. A coated
// window, two clamp screws and lateral controls stay clear of the rail.
function portWindow(t){
  const {box,panel,stud,faces,studio}=t;
  const sage=0x4e645f, dark=0x293331, jade=0x17766d;
  panel([[-14,.72],[-12.64,-.4],[20.43,-.4],[22,1.1],[22,4.42],[18.88,6.06],[-11.25,5.59],[-14,3.46]],23.13,black);
  box(-12.88,1.38,33.42,2.43,23.78,blue);
  box(-10.86,5.18,26.31,2.13,22.44,sage);
  for(const x of [-8.83,14.82]){
    stud(x,2.95,12.54,2.74,dark);
    stud(x,2.95,13.15,2.02,rim);stud(x,2.95,13.8,1.23,ink);
  }
  // Outer and inner rings are joined on both faces and through the hood.
  const ring=(x,d,h)=>Array.from({length:studio?24:12},(_,i)=>{
    const a=i*tau/(studio?24:12);
    const arc=n=>Math.sign(n)*Math.sqrt(Math.abs(n));
    return [x,16+h*arc(Math.sin(a)),d*arc(Math.cos(a))];
  });
  const rings=[[-2,9.21,9.15],[-2,11.79,11.73],[-.07,12.93,13],
    [7.31,12.93,13],[8.8,11.84,12],[8.8,9.21,9.15],[-2,9.21,9.15]];
  const shades=[ink,dark,steel,sage,blue,black,ink];
  let last;
  rings.forEach(([x,d,h],k)=>{
    const r=ring(x,d,h);
    if(last)for(let i=0;i<r.length;i++){
      const j=(i+1)%r.length;
      faces.push({pts:[last[i],r[i],r[j],last[j]],color:shades[k],material:'satin'});
    }
    last=r;
  });
  for(const [x,sign] of [[3.34,-1],[4.28,1]]){
    const points=ring(x,9.31,9.21);
    faces.push({pts:sign>0?points.reverse():points,color:sign>0?jade:0x164e50,material:'glass',lens:[16,0,9.15]});
  }
  panel([[-10.16,4.74],[11.33,4.74],[10.23,8.12],[6.28,8.97],[-2,8.93]],25.93,dark);
  box(11.36,5.64,7.71,2.47,13.12,steel);
  box(13.43,7.73,3.41,1.26,7.21,0xb46039);
  // Independent adjustment caps leave the glass unobstructed.
  const {turn}=mill(t);
  for(const sign of [-1,1]){
    const lip=[[11.77,3.32],[13.16,3.32,black],[13.5,2.55,rim]];
    turn(sign>0?lip:lip.reverse().map(([z,r,c])=>[-z,r,c]),{axis:2,x:2.93,y:15.22,ends:steel});
    box(2.56,13.53,.66,3.43,.31,ink,sign*13.51);
  }
  if(studio){
    for(const sign of [-1,1])for(let j=0;j<5;j++)box(1.27+j*1.13,22.34,.58,2.58,1.65,dark,sign*11.94);
    for(const x of [-8.83,14.82])box(x-.26,1.35,.54,3.33,27.34,black);
    box(-10.34,4.03,26.73,.67,23.5,steel);
  }
}
