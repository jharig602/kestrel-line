import {roles} from '../../shared/world/fixtureNames.js';
// Stable art names, independent of the collision slot and room label.
// Locations with the same function can explicitly select the same asset.
// A new purpose must be named before it can enter the inventory.
export function fixtureRole(map,f){
  if(!f.venue||!roles[f.kind])return null;
  const key=map+'/'+f.venue,name=roles[f.kind][key];
  if(!name)throw Error('Unnamed '+f.kind+' asset at '+key);
  return name;
}

// Model recipes follow the room's function. The same room can have both
// equipment and a writing station. Their art IDs remain independent.
export function roleDesign(map,f){
  const name=roles[f.kind]?.[map+'/'+f.venue];
  if(!name)return;
  let salt=17;
  for(const c of name)salt=(salt*31+c.charCodeAt(0))>>>0;
  return {name,salt};
}
