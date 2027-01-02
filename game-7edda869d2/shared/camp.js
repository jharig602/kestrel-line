// Lodge coordinates in metres (x east, y south). Use one footprint for all
// upgrade levels so a newly installed bench never traps another squad member.
// The shared firing line and the visible target stands use the same metres.
export const lineX=-3.25, lineY=-30.5;
export const targetPoint=(distance,offset)=>[lineX+distance,lineY+offset];
export const stops = {
  gym:[-7.05,-2], water:[-4.35,-2.36], stove:[-1.68,-2.21], pantry:[-2.95,-1.08],
  radio:[1.31,-2.23], intel:[3.9,-2.16], miner:[2.7,-1.04],
  infirmary:[-10.27,3.43], crew:[-7.08,3.43], rack:[-10.25,5.38], corner:[-7.24,5.46],
  bench:[7.57,-2.04], press:[10.39,-2.04], recycler:[7.38,1.24], armory:[10.54,1.24],
  sewing:[7.52,5.83], shelves:[10.38,5.83], arcade:[-4.29,6.22],
  tub:[-8.8,-9.16], coach:[-5.02,-9.68], range:[lineX,lineY], build:[-.46,3.99]
};
export const spawn = seat => {
  const i=((seat||1)-1)%6;
  return {x:[0,-1.3,1.3,-2.6,2.6,0][i],y:i===5?6.71:5.25,aim:-Math.PI/2};
};

// Bounds include boot clearance. Keep the 1.3 m rear door, the workshop
// aisle and the bridge to the firing mat open even at level V.
const blocks = [
  [-6.16,-4.5,-5.56,-1.72],[-6.1,-.91,-5.62,2.83],[-6.16,4.08,-5.56,5.51],[-6.16,6.43,-5.56,8],
  [-12,-.45,-7.36,.08],[-8.94,-.24,-8.42,2.61],
  [-12,4,-10.68,4.47],[-9.86,4,-7.38,4.47],[-6.57,4,-5.86,4.47],
  [-11.7,-4.35,-7.67,-.88],[-11.7,.06,-9.2,2.96],[-8.52,.37,-7.11,3.08],
  [-11.75,5.9,-8.93,7.7],[-8.38,6.14,-6.29,7.7],
  [-5.9,-.16,-3.44,.36],[-2.47,-.16,1.48,.36],[2.6,-.16,5.86,.36],[-.48,-4.5,.08,.1],
  [-5.68,-4.4,-.32,-2.61],[.02,-4.4,5.8,-2.61],
  [-5.24,-1.88,-3.56,-.69],[2.99,-1.98,5.7,-.1],
  [-1.39,1.5,1.79,3.51],[1.62,2.05,2.5,3.14],[.16,3.39,1.25,4.38],
  [-5.15,4.19,-3.44,5.95],[-4.11,6.39,-1.27,7.7],[1.36,6.39,4.21,7.7],
  [5.6,-4.6,6.12,1.02],[5.6,2.02,6.12,5],[5.6,5.95,6.12,8],
  [5.86,2.3,8.46,2.82],[9.51,2.3,12,2.82],
  [6.09,-4.46,11.93,-2.53],[6.09,-1.32,8.63,.83],[9.22,-1.32,11.88,.83],
  [6.09,3.14,8.54,5.47],[9.29,3.14,11.84,5.47],
  [-11.63,-13.7,-7.36,-9.31],[-5.71,-12.42,-4.29,-10.27]
];
export function walkable(x,y){
  if(!Number.isFinite(x)||!Number.isFinite(y))return false;
  const floor=Math.abs(x)<=11.54 && y>=-4.05 && y<=7.35;
  const door=x>=-7.32 && x<=-6.44 && y>=-5.6 && y<=-3.96;
  const deck=x>=-11.48 && x<=-6.24 && y>=-13.61 && y<=-5.13;
  // Opening beside the tub leads directly to the safe side of the range.
  const gate=x>=-7.33 && x<=-6.24 && y>=-14.9 && y<=-13.5;
  const bridge=x>=-6.81 && x<=-3.3 && y>=-7.5 && y<=-6.15;
  const apron=x>=-5.43 && x<=-.5 && y>=-14.9 && y<=-6.15;
  const landing=x>=-7.5 && x<=-.5 && y>=-15.68 && y<=-14;
  // Rear gate through columns 4 and 5, between the windbreak and the supply stack.
  const passage=x>=lineX-4.2 && x<=lineX-2.8 && y>=lineY+6 && y<=-15;
  const lane=x>=lineX-5.1 && x<=lineX+.5 && Math.abs(y-lineY)<=6.1;
  // A second approach passes outside the lodge, clear of the hot side.
  const entry=Math.abs(x)<=.67 && y>=7.28 && y<=10.6;
  const front=x>=-16 && x<=1.5 && y>=9.35 && y<=12;
  const west=x>=-16 && x<=-13.25 && y>=-17.9 && y<=12;
  const rear=x>=-16 && x<=-5.7 && y>=-15.66 && y<=-14.55;
  return (floor||door||deck||gate||bridge||apron||landing||passage||lane||entry||front||west||rear) && !blocks.some(([l,t,r,b])=>x>=l&&x<=r&&y>=t&&y<=b);
}
export const onMat=(x,y)=>x>=lineX-1.45 && x<=lineX+.5 && Math.abs(y-lineY)<=5.2;
export const rangeSpot=i=>[lineX,lineY+[.875,-.875,2.625,-2.625,4.375,-4.375][i%6]];

// Substep even a slow frame. Axis separation lets a shoulder slide along a wall.
export function moveCamp(p,dx,dy){
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/.065));
  for(let i=0;i<n;i++){
    if(walkable(p.x+dx/n,p.y))p.x+=dx/n;
    if(walkable(p.x,p.y+dy/n))p.y+=dy/n;
  }
}
