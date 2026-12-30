import {originalLevels,expansion} from './shelterExpansion.js';
import {outdoorKit} from './shelterOutdoor.js';
import {workshopKit} from './shelterWorkshop.js';
import {livingKit} from './shelterLiving.js';
import {utilities} from './shelterUtilities.js';
// Equipment is built in the same order as the station work orders.
const iron='#282e33', steel='#929997', gold='#d49845', timber='#946640',
  canvas='#67745b', ink='#10191e', linen='#e4d6b9', pair=[-1,1];

import {offset} from './shelterPlan.js';
export function stations(tools,orders) {
  // Several original props use exact level checks. Keep those props in place
  // and dress the higher work orders separately in the same geometry batch.
  const levels=originalLevels(orders);
  utilities(tools,levels);
  livingKit(tools,levels);
  workshopKit(tools,levels);
  outdoorKit(tools,levels);
  expansion(tools,orders);
  briefing(offset(tools,0,0,2.12));
}
function briefing({box,bar,tube,lit,round,shine}) {
  function desk(x,z,w,d,h=.81) {

    for(const a of pair) for(const b of pair) {
      const u=x+a*(w/2-.13),v=z+b*(d/2-.12);
      box(u,0,v,.11,h,.11,iron);box(u,.07,v,.15,.08,.15,steel);
    }
    box(x,h-.17,z,w-.14,.1,d-.14,'#62452c');
    for(let j=-2;j<=2;j++)box(x,h-.07,z+j*d/5,w,.069,d/5-.006,j%2?timber:'#a57448',0,.15);
  }
  function lamp(x,y,z) {
    tube(x,y,z,.125,.055,iron);tube(x,y+.05,z,.048,.22,'#f3af54');
    lit(x,y+.06,z,.13,.19,.13);tube(x,y+.26,z,.11,.048,iron);shine(x,y+.15,z,.84);
  }
  // Command table, folded survey sheets, compass, route pins and field notes.
  box(.18,.01,.51,4.48,.026,3.35,'#733c2b');
  for(const a of pair){
    for(const b of [.1,.18,.31]) {
      box(.18,.04,.51+a*(1.66-b),4.48-2*b,.008,.036,b>.2?'#d1935e':'#c2a075');
      box(.18+a*(2.24-b),.04,.51,.036,.008,3.35-2*b,'#c2a075');
    }
    for(let j=-5;j<=5;j++)box(.18+j*.29,.044,.51+a*1.22,.096,.012,.096,'#e0a05d',.78);
  }
  desk(.2,.4,2.7,1.48);
  box(.08,.814,.44,1.75,.012,1.02,'#d7c090',.1);
  for(let j=0;j<5;j++)box(-.45+.24*j,.828,.42,.012,.004,.84,'#ac9875',.1);
  for(let j=0;j<4;j++)box(.07,.83,.12+j*.19,1.55,.004,.014,'#938268',.1);
  const way=[[-.55,.69],[-.36,.33],[.12,.55],[.51,.28],[.77,.39]];
  for(const [i,[x,z]] of way.entries()) {
    if(i)bar([way[i-1][0],.85,way[i-1][1]],[x,.85,z],.029,'#9a3023');
    tube(x,.849,z,.039,.041,'#b23223');
  }
  box(1.23,.82,.865,.4,.09,.416,'#294341',-.15);
  tube(-.92,.81,.73,.103,.15,steel);tube(-.92,.96,.73,.088,.009,'#48332a');
  lamp(1.18,.82,-.06);
  for(const [x,z] of [[.7,1.74],[1.96,.46]]){
    tube(x,.04,z,.11,.44,iron);tube(x,.45,z,.31,.106,'#80502f');
  }
}
