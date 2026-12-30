import {heightAt} from '../../shared/world/maps/grades.js';
// Work on unbatched world-space vertices once, before assigning culling bounds.
export function lift(map,b){
 if(!map.land?.heights||b.raised)return b;
 const {p}=b;
 for(let i=0;i<p.length;i+=3)p[i+1]+=heightAt(map,p[i],p[i+2]);
 b.raised=true;return b;
}
