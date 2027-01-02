import {h} from './dom.js';
import {stepFacts} from './stepFacts.js';
import {MAREN} from '../../shared/data/quests.js';
import {trader} from '../../shared/data/traders.js';

let closeCurrent;
export function stepInfo(q,g,p,inv){
  const button=h('button.small.step-toggle',{type:'button','aria-expanded':'false',onclick:toggle},'More info');
  const root=h('div.step-help',{},button);
  function close(){
    root.replaceChildren(button);
    button.setAttribute('aria-expanded','false');
    closeCurrent=null;
  }
  function toggle(){
    const opened=closeCurrent===close;
    closeCurrent?.();
    if(opened)return;
    closeCurrent=close;
    button.setAttribute('aria-expanded','true');
    const f=stepFacts(q,g,p,inv);
    const panel=h('div.step-info');
    function add(title,content,...extra){
      if(content)panel.append(h('div',{},h('strong',{},title),content,...extra));
    }
    const chart=h('div.step-chart');
    if(f.site?.spot)import('./journal.js').then(m=>{if(panel.isConnected)m.showSite(chart,f.site);});
    add('Where',f.place,f.site?.spot&&chart);
    if(f.kind){
      const canvas=h('canvas',{width:200,height:150});
      add('What to look for',canvas,f.how);
      import('./stepPicture.js').then(m=>{if(panel.isConnected)m.paintExample(canvas,f.kind);});
    }else if(!f.site?.spot&&f.how)add('What to look for',f.how);
    if(f.need){
      const img=f.item&&h('img',{alt:''});
      if(img)import('./icons.js').then(m=>{if(panel.isConnected)img.src=m.icon(f.item);});
      add('What you need',img||f.need,img&&f.need);
    }
    if(f.sources.length)add('Where it turns up',f.sources.map(s=>h('div',{},s.text)));
    add('When it counts',f.when);
    if(f.tip)add('Good to know · '+(q.side==='scav'?MAREN:trader(q.from)).name,f.tip);
    root.append(panel);
  }
  return root;
}
