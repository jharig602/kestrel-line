// Candidate cores for #153. First lower run centre, rising vector,
// then signed side of the parallel run. Each flight occupies three
// metres. The next two metres at each turn remain free of rail ends.
const cores={
 checkpoint:{print:[[11,36,1,0,-1],[25,48,1,0,1]],flats:[[24,13,1,0,1],[33,19,1,0,-1]]},
 freight:{bridge:[[198,18,1,0,-1],[205,23,1,0,1]]},
 mill:{mill:[[44,15,1,0,1],[69,37,1,0,1]]},
 quarry:{screen:[[119,17,1,0,-1],[132,27,0,-1,-1]],winch:[[155,17,1,0,1],[170,31,1,0,-1]]},
 relay:{broadcast:[[83,44,1,0,1],[116,61,1,0,1]]}
};
export function returnStairs(def,floors,upper){
 const runs=def.land.returnRuns={};
 for(const [id,pair] of Object.entries(cores[def.id]||{})){
  const q=def.zones.find(z=>z.id===id),height=upper[id].length;
  // Replace only this building's paired above-ground markers. Leave
  // cellar entries, footbridges and independent galleries alone.
  for(let lo=0;lo<height;lo++){
   let count=0;
   for(let y=q.y0+1;y<q.y1;y++)for(let x=q.x0+1;x<q.x1;x++){
    if(floors[lo][y][x]!=='>'||floors[lo+1][y][x]!=='<')continue;
    floors[lo][y][x]=floors[lo+1][y][x]='.';
    count++;
   }
   if(count!==2)throw Error('Review changed stair cores at '+id);
  }
  for(const [x,y,dx,dy,side] of pair)for(let z=0;z<height;z++){
   const sign=z%2?-1:1,X=x-(z%2)*side*dy,Y=y+(z%2)*side*dx;
   for(const floor of [z,z+1])for(let i=-1;i<=1;i++)
    if(floors[floor][Y+i*dy][X+i*dx]!=='.')throw Error('Occupied stair at '+id);
   floors[z][Y][X]='>';floors[z+1][Y][X]='<';
   runs[z+':'+(X+Y*def.w)]={dx:sign*dx,dy:sign*dy,core:id};
  }
 }
}
