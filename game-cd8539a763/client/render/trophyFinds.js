// Inventory and ground models share the same points. Y runs up the plaque.
// Cross-sections run from the back to the front of a relief.
const tau=Math.PI*2;
const loop=(n,f)=>Array.from({length:n},(_,i)=>f(tau*i/n,i));
const ellipse=(x,y,z,w,h,n=12)=>loop(n,a=>[x+w*Math.cos(a),y+h*Math.sin(a),z]);

export function stag({join,face,poly,line,disc,box,sides}){
  const walnut=0x46241a,hide=0x845236,honey=0xc39558,bone=0xf2dfb7;
  // Oiled walnut shield, raised reveal, engraved brass inventory tab.
  const shield=[[-22,0],[-24,-25],[-18,-39],[0,-51],[18,-39],[24,-25],[22,0],[0,6]];
  for(const [k,c,z] of [[1,0x25120f,-10],[.96,honey,-8],[.935,walnut,-6],[.85,0x783e24,-5]])
    poly(shield.map(([x,y])=>[k*x,-23+k*(y+23)]),c,z,5,1);
  for(const s of sides)for(let j=0;j<4;j++)
    line(s*(13+j*2),-11-j,s*(15+j),-37+j,.43,walnut,-2,.3);
  box(0,-42,15,4,honey,-.7,2,.6,'satin');
  for(const s of sides)disc(6*s,-42,.7,walnut,.4,.5,6);
  for(let j=0;j<3;j++)line(-3,-41.3-j*.7,3-j,-41.3-j*.7,.3,walnut,.45,.3);
  // Transverse ellipses give the ruff, temples, cheeks and throat a real profile.
  function form(rows,n=12){
    let old;
    for(const [x,y,z,w,d,c] of rows){
      const ring=loop(n,a=>[x+w*Math.cos(a),y,z-d*Math.sin(a)]);
      if(old)join(old,ring,c,'cloth');
      else face(ring.slice().reverse(),c,'cloth');
      old=ring;
    }
    face(old,hide,'cloth');
  }
  form([[0,-40,4,6,6,walnut],[0,-36,6,13,9,0x44281b],[0,-26,7,17,12,0x56321c],
    [0,-16,9,14,12,0x6b4021],[0,-8,11,11,11,hide],[0,2,13,9,9,0x785135]]);
  form([[0,-25,30,4,4,0xe7c698],[0,-22,31,7,6,0xe1c495],[0,-17,28,7,8,0xa7784d],
    [0,-9,23,9,10,hide],[0,-3,19,13,11,0x8f5a2d],[0,3,18,13,11,0x986038],
    [0,9,16,10,8,hide],[0,12,15,6,5,0x6b4022]],16);
  // Antler sections stay perpendicular to the sweep in the display plane.
  // Slightly different crowns, seven points per side including the beam.
  function beam(s,rows,n=6){
    let old;
    for(const [i,[x,y,z,r,c]] of rows.entries()){
      const [a,b]=rows[Math.max(0,i-1)],[u,v]=rows[Math.min(i+1,rows.length-1)];
      const theta=Math.atan2(v-b,s*(u-a));
      const next=loop(n,t=>[s*x-r*Math.sin(theta)*Math.cos(t),y+r*Math.cos(theta)*Math.cos(t),z+r*Math.sin(t)]);
      if(old)join(old,next,c,'polymer');
      else face(next.slice().reverse(),c);
      old=next;
    }
    face(old,bone);
  }
  for(const s of sides){
    const asym=s>0?1:-1;
    beam(s,[[6,8,16,3.1,walnut],[8,12,16,3.8,0x673c22],[9,13,16,3.4,0xcda370],
      [15,17,15,2.9,0x895c37],[24,21,13,2.65,0xac7849],[31,28,11,2.4,0xc29866],
      [36,36,10,2.1,0xd4ab74],[38,44+asym,11,1.5,0xe8c595],
      [36,51+asym,13,.96,bone],[31,56+asym,14,.26,bone]],8);
    for(const [x,y,z,dx,dy,dz] of [[10,14,17,-7,15,9],[16,17,16,-2,22,3],[23,21,14,-1,22,4],
      [29,26,12,1,25,-4],[32,30,11,15,5,-2],[36,37,11,11,11,6]]){
      beam(s,[[x,y,z,2,0x895a38],[x+dx*.4+1,y+dy*.23,z+dz*.24,1.8,0xc19560],
        [x+dx*.76+1.5,y+dy*.64,z+dz*.65,1.2,0xe2bf8e],
        [x+dx,y+dy+asym,z+dz,.19,bone]]);
    }
    // Ears with inset pinnae and pale edge hair.
    const ear=(k,c,z)=>poly([[10,3],[16,9],[30,11],[25,4],[18,0],[12,-1]].map(([x,y])=>[s*(19+(x-19)*k),5+(y-5)*k]),c,z,2,.45);
    ear(1,0x523124,17);ear(.86,0xc19160,18);ear(.66,0x573126,19);
    for(let i=0;i<5;i++)line(s*(13+i),2+i*.42,s*(16+i*1.4),3+i*.88,.6,0xeed3ae,20,.38);
    for(let i=0;i<9;i++){
      const x=8+i*.87,y=-17-(i%3)*2.1;
      const z=18-i*.76;
      face([[s*x,y,z],[s*(x-.4),y-9-(i%4),z-1],[s*(x+2.1),y-3,z-1]],i%2?0x8b5532:0x64402d,'cloth');
    }
    // Dark lids, warm glass iris and a single bright catchlight.
    const eye=(x,y,w,h,z,c)=>face(ellipse(s*x,y,z,w,h,12),c,'glass');
    eye(8.25,-1,3.5,2.65,28.7,0x603619);
    eye(8.25,-1.7,3.15,1.8,29.1,0xc09a70);
    eye(8.25,-1,3.15,1.75,29.45,0x1d120e);
    eye(8.25,-.82,1.74,1.53,29.65,0x703d19);
    eye(8,-.86,1.3,1.15,29.8,0x120e0c);
    eye(7.5,-.1,.49,.48,30.1,0xfff9de);
    line(s*6,2,s*11,3.3,1.37,0xb8834c,28.8,1);
    line(s*5,-6,s*4.3,-14,1.35,0xc78c51,33,1);
    face(ellipse(s*3.6,-20,37.4,3.3,3.1),0xe9c99c,'cloth');
    for(let j=0;j<3;j++)disc(s*(3.4+j),-21+.5*(j%2),.26,walnut,37.7,.3,5);
  }
  // Irregular light-tipped guard hairs break up the dark bib below the jaw.
  for(let j=0;j<39;j++){
    const x=(j%13-6)*1.7+Math.sin(j),y=-23-4*Math.floor(j/13)+Math.cos(j*7);
    const h=3+2*Math.cos(j*.67),z=20-.032*x*x;
    face([[x,y,z],[x*.92,y-h,z-.5],[x+.86,y+.4,z-.1]],j%3===1?0x805338:0x634229,'cloth');
  }
  for(let i=0;i<16;i++){
    const x=i*.7-5;
    face([[x,3,29.35],[x+.64,3.3,29.28],[x*.75,5+2*Math.sin(i),28.1]],i%3?0x87552f:0xba8447,'cloth');
  }
  const nose=ellipse(0,-18.3,38,5.6,3.1);
  const tip=ellipse(0,-18.1,40.2,4.1,2.2);
  join(nose,tip,0x282221,'rubber');face(tip,0x302827,'rubber');
  for(const s of sides)face(ellipse(2.6*s,-18.3,40.4,1.14,.87,8),0x100e0e);
  line(-2,-16.7,1,-16.5,.47,0xc7b59e,40.35,.2);
  line(-4,-22,4,-22,.64,0x463026,37.5,.3);
}

// Pressed steel with a rolled edge, a dark ball seat and a hinged carry bail.
export function baseplate({face,join,line,disc,box,hoop,lathe,sides}){
  const olive=0x626d4b,field=0x46523b,deep=0x2c372a,edge=0x899071;
  const black=0x192124,iron=0x414949,steel=0x929b98,bright=0xc4c7ba,ochre=0xedb853;
  const shape=[[-32,-35],[-10,-43],[10,-43],[32,-35],[43,-15],[43,9],[32,26],
    [15,38],[-15,38],[-32,26],[-43,9],[-43,-15]];
  const lip=(k,z)=>shape.map(([x,y])=>[x*k,y*k,z]);
  let prev=lip(.97,-6);
  face(prev.slice().reverse(),deep);
  for(const [k,z,c] of [[1,-4,iron],[1,0,field],[.986,1.5,steel],[.965,1.9,edge],
    [.916,1.9,olive],[.88,.15,deep],[.84,.3,field],[.78,1,olive]]){
    const next=lip(k,z);join(prev,next,c,'satin');prev=next;
  }
  face(prev,field,'satin');
  // Steel webs run out into the four flats. Broader at the casting.
  for(const s of sides){
    for(const [x,y] of [[30,-25],[31,15],[10,29]]){
      const v=y+3,h=Math.hypot(x,v),a=x/h,b=v/h;
      const section=(t,r,z)=>[[-r,1],[-r*.63,z-.36],[-r*.39,z],[r*.39,z],[r*.63,z-.36],[r,1]]
        .map(([u,w])=>[s*(t*a-u*b),t*b+u*a-3,w]);
      const inner=section(10,5.8,10),outer=section(h,2.8,3);
      if(s<0){inner.reverse();outer.reverse();}
      join(inner,outer,olive,'satin');face(outer,edge,'satin');
      line(s*(a*17),b*17-3,s*(a*h),b*h-3,.93,edge,3.15,1);
    }
    for(const [x,y] of [[35,-6],[17,23],[16,-29]]){
      disc(s*x,y,2.8,deep,1,1.6,10);disc(s*x,y,2.1,iron,2,1.6,8);
      disc(s*x,y,1.46,steel,3,1.2,6);
    }
    // Reinforced edges of the hand slots and two transport pins.
    box(s*33,1,7.2,10,deep,1.3,1.6,2);
    box(s*33,1,4.8,8,black,2.2,1,1.8);
    box(s*14,34,7,12,iron,2.5,6,1.3);
    box(s*14,36,5,7,olive,5.7,2,1.2);
    disc(s*14,36,1.7,steel,7,2,8);
    line(s*14,36,s*14,45,3.4,steel,4,3.4);
    line(s*14,45,s*11,48,3.5,steel,4,3.4);
    // Dented bare-metal creases in the rim.
    for(let i=0;i<9;i++){
      const x=s*(13+i*1.92),y=(-42+i*.7)*.95;
      line(x,y,x+s*(i%3+.3),y+.7,.56,i%2?steel:0x965f39,2,.28);
    }
  }
  line(-11,48,11,48,3.6,steel,4,3.4);
  box(0,48,19,4.3,black,4,4.2,1,'rubber');
  for(let i=-4;i<=4;i++)box(i*1.94,48,.68,4.45,iron,4,4.4,.2);
  // Recessed cup with scuffed machined bevel and split locking collar.
  lathe(0,-3,[[1,18,deep],[3,18,deep],[4,17,edge],[5,15,olive],[10,13,field],
    [11,12.7,steel],[12,11.8,bright],[12,9.1,steel],[11,8,iron],[9,7.6,black],
    [6,6,0x0b1214],[5,4,0x2d3534],[4,2,black]],24);
  hoop(0,-3,16.4,.72,4.5,1,iron,24);
  for(const s of sides){
    box(s*12,-4,5,8,field,9,7,1);
    disc(s*12,-4,1.74,black,12.7,1.3,8);
    disc(s*12,-4,1.04,steel,13.5,.8,6);
  }
  box(0,-18,8,7,iron,8,6,1);
  line(0,-18,11,-22,3.5,steel,10,3);
  line(10,-21.6,20,-24.6,4.6,ochre,10,4);
  disc(0,-18,2.13,bright,11.7,2.2,8);
  box(0,-31,21,8,0x313b30,1.6,2,.5);
  for(let i=0;i<8;i++)box(i*2-7,-31,1.13,i%3?3:5,0xe2d3a1,2.8,.4,0);
  for(const s of sides)line(0,28,s*4,22,1.9,ochre,2,.65);
  line(0,20,0,27,1.6,ochre,2,.65);
}
