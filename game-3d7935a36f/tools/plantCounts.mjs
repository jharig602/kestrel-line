// Run in an isolated browser page served from the repository. No raid ticks,
// WebGL draws or character profile are needed. Count complete map instances,
// including distant silhouettes, before frustum or shelter culling.
import {buildLevel} from '../client/render/level.js';
import {loadMap,mapIds} from '../shared/world/maps/index.js';
import {Wild} from '../client/render/wild.js';
export function plantCounts(){
  const result={},build=Wild.prototype.build;
  try{
    for(const id of mapIds()){
      const counts=result[id]={};
      Wild.prototype.build=function(...args){
        for(const {kind,at} of this.beds.values())counts[kind]=(counts[kind]||0)+at.length;
        return build.apply(this,args);
      };
      const level=buildLevel(loadMap(id));
      level.dispose();
    }
  }finally{Wild.prototype.build=build}
  return result;
}
