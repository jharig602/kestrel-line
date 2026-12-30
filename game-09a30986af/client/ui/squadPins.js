import {colourOf} from './squad.js';

// Cluster in screen space only. Manual zoom separates nearby jobs again.
// Keep the row order fixed so repeated taps cycle through the same choices.
export function squadPins(tasks,z,screen,target){
  const groups=[];
  for(const t of tasks){
    if(!t.at||(t.at.z||0)!==z)continue;
    const p=screen(t.at);
    let group=groups.find(q=>Math.hypot(q.p.x-p.x,q.p.y-p.y)<20);
    if(!group){group={p,rows:[]};groups.push(group);}
    group.rows.push(t);
  }
  return groups.map(({p,rows})=>{
    const selected=rows.find(t=>t.at===target);
    const same=(a,b)=>a.at.x===b.at.x&&a.at.y===b.at.y;
    const stops=rows.filter((t,i)=>rows.findIndex(q=>same(t,q))===i);
    const visible=selected?rows.filter(t=>same(t,selected)):rows;
    const players=new Set(visible.flatMap(t=>t.owners.map(o=>o.i)));
    return {cluster:!selected&&stops.length>1?stops.length:0,p:selected?screen(selected.at):p,task:selected||rows.find(t=>t.story)||rows[0],
      rows,players:[...players].sort((a,b)=>a-b)};
  });
}

// Find room around the diamond before placing lower priority labels.
export function playerBadges(g,{p,players},small,w,h,busy,selected){
  const step=small?15:18,cols=Math.min(players.length,3),rows=Math.ceil(players.length/cols);
  const width=cols*step,height=rows*step,gap=selected?23:14;
  const right=p.x+gap,left=p.x-gap-width,top=p.y-height/2,center=p.x-width/2;
  const options=[[right,top],[left,top],[center,p.y+gap],[center,p.y-gap-height]];
  const cost=([x,y])=>{
    const cover=busy.filter(([l,t,r,b])=>x<r&&x+width>l&&y<b&&y+height>t).length;
    return cover+(x<1||x+width>w-1||y<1||y+height>h-1?1000:0);
  };
  const [x,y]=options.sort((a,b)=>cost(a)-cost(b))[0];
  g.save();g.textAlign='center';g.textBaseline='middle';
  g.font='bold '+(small?11:12)+'px Arial,sans-serif';
  players.forEach((n,i)=>{
    const cx=x+(i%cols+.5)*step,cy=y+(Math.floor(i/cols)+.5)*step;
    g.beginPath();g.arc(cx,cy,step/2,0,2*Math.PI);
    g.fillStyle=colourOf(n);g.fill();g.strokeStyle='#08141f';g.lineWidth=2;g.stroke();
    g.fillStyle='#07131c';g.fillText(String(n+1),cx,cy+.5);
  });
  g.restore();
  return {x:x+width/2,y:y+height/2,w:width,h:height};
}
