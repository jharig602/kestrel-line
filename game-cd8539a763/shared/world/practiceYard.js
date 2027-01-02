// Metres from the north-west corner. Both the drill simulation and camp
// use the same cover footprints, firing point and staggered target rows.
export const firingPoint={x:8.5,y:14.5};
export const targetRows=[[10,[-5,0,5]],[25,[-7,2.5,7]],[50,[-2.5,4,7.5]]];
export function practiceYard(level){
  const w=level ? 65 : 40, h=29, cover=[];
  const rect=(x,y,width,height,kind)=>cover.push({x,y,width,height,kind});
  for(const y of [2,25]) {
    rect(2,y,w-4,2,'n');
    for(let x=3;x<w-2;x+=5) rect(x,y,1,1,'t');
  }
  for(const x of [6,22,w-6]) for(const y of [6,21]) rect(x,y,3,2,'o');
  for(const y of [9,18]) rect(10,y,1,2,'w');
  for(const y of [10,17]) rect(26,y,2,2,'s');
  if(level) for(const y of [7,19]) rect(44,y,2,3,'b');
  rect(w-3,5,1,19,'#');
  rect(2,9,1,11,'w');
  return {w,h,cover};
}
