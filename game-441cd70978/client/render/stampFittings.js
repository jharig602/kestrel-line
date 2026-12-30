import {mill} from './surveyFittings.js';

export const stampSupply={
  'fit-foundry-barrel-kit':foundry,
  'fit-crown-brake':crown,
  'fit-crossbar-grip':crossbar,
  'fit-herringbone-wrap':herringbone
};
const ink=0x13181d,black=0x22292c,iron=0x39454c,slate=0x485963;
const steel=0x68767c,satin=0x99a7ac,bronze=0xab8653;

// Foundry. A turned blue steel jacket with eight raised splines tapering
// into the shoulder before a stepped nose and a heat-tinted ring.
function foundry(t,L,c,a){
  const {turn}=mill(t);
  turn([[0,7.58],[.58,9.04,iron],[2.09,9.04,black],[2.94,10,steel],[3.69,10,slate],
    [4.36,9.67,ink],[5.32,10,iron],[5.98,9.67,ink],[6.95,10,iron],[8.31,10,slate],
    [9.19,9.12,iron],[10.44,9.12,a],[11.22,8.22,ink],[15.12,8.22,steel],
    [16.16,7.69,iron],[52.47,7.69,black],[53.19,8.97,slate],[56.72,8.97,iron],
    [57.51,8.16,steel],[58.92,8.16,ink],[59.68,9.21,steel],[61.76,9.21,iron],
    [62.17,9.26,bronze],[63.41,9.26,0x6f5b4a],[63.99,9.17,steel],
    [66.37,9.17,slate],[67,8.17,steel],[67,5.57,black],[66.48,4.84,satin],
    [62.56,4.84,ink]],{n:12});
  for(let i=0;i<8;i++){
    const theta=i*Math.PI/4;
    const ridge=(x,r)=>{
      const pt=(u,v)=>[x,v*Math.sin(theta+u),v*Math.cos(theta+u)];
      return [pt(-.289,7.19),pt(-.154,r),pt(.154,r),pt(.289,7.19)];
    };
    const rows=[ridge(15.33,7.57),ridge(17.44,9.2),ridge(50.43,9.2),ridge(52.72,7.58)];
    for(let j=0;j<3;j++)for(let k=0;k<3;k++){
      const u=rows[j],v=rows[j+1];
      t.face([u[k],v[k],v[k+1],u[k+1]],j===1?k===1?slate:iron:steel,'satin');
    }
  }
}

// Crown. A short green scalloped collar with open vents on both sides.
function crown(t,L,c,a){
  const {turn}=mill(t);
  turn([[0,8.43],[.74,10.47,steel],[2.41,10.47,black],[3.41,13,steel],
    [7.43,13,iron],[8.41,11.78,slate],[9.28,11.78,a],[10.31,12.64,c],
    [13.64,12.64,c],[14.17,11.94,steel],[14.17,6.61,iron],
    [32.19,6.61,ink],[32.19,11.93,iron],[33.37,12.72,steel],
    [36.46,12.72,c],[37.24,12.38,black],[39,10.39,steel],
    [39,5.81,slate],[38.16,5.23,satin],[32.87,5.23,ink]],{n:16});
  for(const s of [-1,1]){
    t.box(23.04,s*9.21,0,19.42,5.71,13.41,c,1.42,'satin');
    t.box(23.27,s*11.52,0,14.39,1.52,5.71,0x52633e,.66);
    for(const x of [19.19,25.44]){
      t.tape(x+1.71,-9.81,x-1.71,9.46,s*8.53,2.74,5.68,iron,'satin');
      t.tape(x+1.64,-8.54,x-1.57,8.73,s*11.39,1.49,.31,steel,'satin');
    }
  }
}

// The rear rail ends above the projecting lip of the heavy cases.
function crossbar(t,L,c,a){
  const {box,tape,panel,stud}=t;
  box(15.5,4.18,0,31,2.64,21.34,steel,.91,'satin');
  box(16.99,.33,0,27.32,8.83,23.67,black,1.92);
  box(17.11,-4.15,0,23.21,6.17,22.73,a,1.83);
  panel([[10.61,-5.17],[13.88,-44.81],[29.81,-44.17],[26.82,-4.41]],0,18.97,iron,1.3,'satin');
  panel([[12.19,-9.91],[15.03,-39.13],[28.28,-39.86],[25.78,-8.71]],0,20.63,a,1.17,'rubber');
  for(let j=0;j<5;j++){
    const x=11.28+j*.51,y=-12.67-j*5.34;
    tape(x,y,x+15.39,y-1.47,0,3.24,21.16,black,'rubber');
    tape(x+.89,y-.94,x+13.18,y-2.13,0,.94,21.46,slate,'rubber');
  }
  box(20,-46.91,0,39,11.18,24,a,3.07,'rubber');
  box(20.23,-45.41,0,34.87,3.74,23.92,c,1.39);
  box(20.81,-43.71,11.82,26.51,1.96,1.24,c,.74);
  for(const x of [8.77,24.16]){
    stud(x,.17,11.83,3.54,steel);
    box(x,.17,14.34,4.78,.89,.32,ink);
  }
}

// Herringbone. Russet cloth over a sloped sleeve with two steel fasteners.
function herringbone(t,L,c,a){
  const {box,panel,tape,stud}=t;
  box(34,4.3,0,68,2.4,21.41,steel,.82,'satin');
  box(35.69,.08,0,64.03,8.46,23.21,a,1.52,'satin');
  box(35.19,-3.63,0,62.25,4.96,22.98,ink,1.28);
  panel([[4.59,-5.41],[8.99,-16.55],[16.4,-20],[58.67,-20],[66.24,-13.27],[66.24,-4.11]],
    0,21.38,0x753925,1.32,'cloth');
  for(let i=0;i<7;i++){
    const x=12.15+7.17*i;
    tape(x,-6.07,x+3.33,-12.74,0,4.39,22.43,c,'cloth');
    tape(x+3.31,-12.16,x-.22,-17.98,0,3.65,22.52,0x91442b,'cloth');
    tape(x+1.74,-6.66,x+4.43,-12.29,0,.79,22.66,0xd18357,'cloth');
  }
  box(35.53,-2.76,0,57.87,1.69,24,black,.64,'rubber');
  box(36.92,.66,0,30.81,1.53,23.56,slate,.41);
  for(const x of [10.64,58.76]){
    stud(x,.72,11.83,3.57,iron);
    box(x,.72,14.33,4.92,.89,.34,satin);
  }
}

// Ember uses the host tools so its lens centre scales with pistol mounts.
export function emberLaser(t){
  const {turn}=mill(t),{box,stud}=t;
  const red=0xc74b33;
  turn([[0,3.67],[.73,4.18,black,'rubber'],[4.14,4.18,ink,'rubber'],[4.91,4.17,steel],
    [6.62,4.17,iron],[7.73,7.72,slate],[22.62,7.72,iron],[24.43,8.58,steel],
    [26.65,8.58,black],[28.17,10,slate],[31.18,10,iron],[32.43,9.41,steel],
    [34.21,9.41,red],[35.52,9.89,black],[40.98,9.89,black],
    [42.73,8.86,steel],[42.73,7.86,ink],[41.86,7.29,steel],
    [40.21,7.29,ink]],{n:12,lenses:{1:[0xfa3823,7.29]}});
  box(3.49,3.19,21.28,7.63,16.22,iron);
  box(5.63,9.61,16.41,3.39,19.51,black);
  box(9.37,12.34,8.18,.65,14.62,steel);
  box(4.77,-4.56,17.69,9.37,17.96,black);
  box(9.61,-2.53,12.94,5.27,20.21,red);
  stud(8.19,.36,11.66,3.86,steel);
  box(6.39,-.12,3.61,.94,23.6,ink);
  if(t.studio){
    for(let i=0;i<3;i++)box(14.1+2.52*i,-1.54,1.27,3.35,20.72,0x933223);
  }
}
