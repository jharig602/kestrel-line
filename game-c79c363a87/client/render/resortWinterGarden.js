// Three linked glass spans. Crown vents open towards the leeward side
// and the paired valleys drain into the ironwork at each end.
import {THREE} from './surface.js';
import {box,envelope,sides,slope} from './blackpineJoinery.js';
import {faces,iron,tin,gutters,frost} from './depotFabric.js';
import {lintel,wedge} from './millJoinery.js';
import {light} from './basinDetails.js';
import {depositGrid} from './roofDeposits.js';

const fir='#285548',sage='#668577',glass='#537c80',plinth='#988571',trim='#c1c4ac';
function gardenSpan({x,w,model},z,h,R,n){
  const {bits,skin,facade,panes}=model,S=w/2+.32,H=h+1.659;
  const pitch=(H-h)/R,r=Math.hypot(1,pitch);
  const swatches=['#597373','#4b686d','#536c70'].map(c=>new THREE.Color(c).toArray());
  for(const k of sides){
    const Z=z+k*R,gradient=-k*pitch;
    wedge(facade,x+k*w/2,h-.129,z+k*R/2,.156,R,h+.769,0,gradient,sage);
    wedge(facade,x-k*w/2,h-.129,z+k*R/2,.156,R,h+.769,0,gradient,sage);
    for(let j=0;j<16;j++){
      const X=x-S+j*S/8,U=X+S/8;
      const P=(u,t)=>[u,H-t*1.659,z+t*k*R];
      const a=k>0?1:0,b=1-a;
      skin.quad(P(X,a),P(U,a),P(U,b),P(X,b),[0,1/r,k*pitch/r],
        [[R*a,0],[R*a,0],[R*b,0],[R*b,0]],swatches[(j+n+1)%3]);
      slope(panes,(X+U)/2,(h+H)/2+.033,z+k*R/2,U-X-.086,.054,R-.079,gradient,
        j%5===0?'#627d83':glass);
      slope(bits,X,(h+H)/2+.074,z+k*R/2,.081,.113,R,gradient,fir);
      if(k<0&&(j+n+1)%5===0){
        // The ridge is the hinge. A small stay supports each lifted sash.
        const Xc=(X+U)/2;
        slope(panes,Xc,H-.087,z-.73,1.742,.071,1.466,.209,'#789597');
        box(bits,Xc,H-.255,z-1.459,1.828,.092,.085,trim);
        for(const s of sides){
          const Y=Xc+s*.856;
          slope(bits,Y,H-.083,z-.73,.084,.081,1.482,.209,fir);
          box(bits,Y,H-.684,z-1.44,.057,.449,.063,iron);
        }
        frost(model,Xc,H-.042,z-.73,1.74,1.457,.081,.209);
      }
    }
    slope(bits,x+S,(h+H)/2+.074,z+k*R/2,.086,.118,R,gradient,fir);
    box(bits,x,(h+H)/2+.076,z+k*R/2,2*S,.077,.079,tin);
  }
  box(bits,x,H+.023,z,2*S+.087,.201,.215,fir);
  box(bits,x,h-.038,z-R,2*S+.104,.159,.196,iron);
  depositGrid(model,30,10,false,(u,v)=>{
    const X=S*(2*u-1),Z=R*(2*v-1);
    return {base:[x+X,H-.003-pitch*Math.abs(Z),z+Z],depth:.131+.031*Math.sin(X+Z)+.11*Math.abs(Z/R)};
  });
}
export function resortWinterGarden(map,p){
  const a=envelope(p.q),{model,x,z,w,d}=a,h=3.857,S=w/2+.32,R=d/2+.336;
  faces(map,p,a,h,plinth,fir,sage,f=>{
    const {L,front,bays,trim:post}=f;
    if(front)lintel(f);
    for(const {u,width,glass,door} of bays)if(!glass&&!door){
      if(width>=2)for(const k of sides)post(u+k*(width/2-.157),.043,.098,.134,2.143,.193,fir);
      post(u,.042,.064,width-.027,.624,.143,'#9c664b');
      // Lower masonry remains visually solid. Train an espalier against
      // each broad section instead of making a false window at eye height.
      if(width>2){
        for(const t of [.893,1.321,1.749])post(u,t,.124,width-.381,.057,.075,fir);
        for(const k of sides)f.beam([u,.637,.144],[u+k*(width/2-.322),1.83,.144],.083,sage);
        if(front){
          post(u,.528,.221,width-.647,.236,.433,'#a45038');
          post(u,.743,.219,width-.526,.071,.474,'#cd815c');
          for(let j=-1;j<=1;j++){
            const U=u+j*(width-.95)/3;
            for(const k of sides)
              f.beam([U,.802,.266],[U+.251*k,1.169+.152*Math.cos(u+j*k),.321],.143,k<0?fir:sage);
          }
        }
      }
    }
    light(model,f,0,2.396,L-.552,1.158,Math.round(L/1.32),2,fir,glass);
    post(0,3.578,.143,L+.416,.147,.212,trim);
  });
  for(const n of [-1,0,1])gardenSpan(a,z+n*R*2/3,h,R/3,n);
  gutters(a,S,R,h,fir);
  return model;
}
