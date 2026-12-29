// Translation is local to each bay. Move lights, handles and plumbing
// with the supporting equipment and leave all raid positions untouched.
export function offset(tools,dx,dy,dz){
 const at=fn=>(x,y,z,...args)=>fn(x+dx,y+dy,z+dz,...args);
 const p=([x,y,z])=>[x+dx,y+dy,z+dz];
 return {box:at(tools.box),round:at(tools.round),tube:at(tools.tube),
  lit:at(tools.lit),shine:at(tools.shine),bar:(a,b,...args)=>tools.bar(p(a),p(b),...args)};
}
