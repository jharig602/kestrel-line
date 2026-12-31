// Small inspection caps and union nuts are hex stock. Use six actual
// flats and reserve the round castings for gauges, wheels and vessels.
import {THREE,matrixAt} from './surface.js';
const upright=new THREE.CylinderGeometry(.5,.5,1,6);
const front=upright.clone().rotateX(Math.PI/2);
export const bolt=(b,x,y,z,d,t,c)=>b.add(front,matrixAt(x,y,z,d,d,t),c);
export const union=(b,x,y,z,d,t,c)=>b.add(upright,matrixAt(x,y,z,d,t,d),c);
