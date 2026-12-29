// Deterministic liveries keep the survey, scenic camera and raid in agreement.
export const fleet=['bus','truck','snowcat','car','wagon'];
export function livery(type,x,y){
 if(type==='snowcat')return '#d58025';
 if(type==='bus')return '#367981';
 if(type==='wagon')return ['#894c36','#536953','#73645b'][x%3];
 return ['#964633','#517080','#687352','#9a805b','#487477','#c5bfa5'][(x*7+y)%6];
}
export function trimFor(id,wall){
 return wall==='w'?'#845435':({checkpoint:'#b45f2d',freight:'#2d7787',mill:'#996038',blackpine:'#59705b',quarry:'#c28634',resort:'#9e4937',relay:'#bf5338'})[id]||'#7f8b7b';
}
