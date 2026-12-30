import { entryAt } from '../../shared/items/inventory.js';
// Dress only the search panel. The inventory still owns the real item,
// drag target, queue number and Take action. Empty fittings never get UIDs.
const metal='<linearGradient id="m" x2=".25" y2="1"><stop stop-color="#976333"/><stop offset=".24" stop-color="#ffdf90"/><stop offset=".52" stop-color="#b17c3c"/><stop offset=".83" stop-color="#f4c270"/><stop offset="1" stop-color="#694122"/></linearGradient>';
const dial='<radialGradient id="d"><stop stop-color="#fff7d5"/><stop offset=".76" stop-color="#d1c5a1"/><stop offset="1" stop-color="#928368"/></radialGradient>';
const wood='<linearGradient id="w" x2="0" y2="1"><stop stop-color="#975034"/><stop offset=".4" stop-color="#673623"/><stop offset="1" stop-color="#391a13"/></linearGradient>';
const velvet='<radialGradient id="v"><stop stop-color="#853444"/><stop offset="1" stop-color="#3d111d"/></radialGradient>';
const uri=body=>'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs>'+metal+dial+wood+velvet+'</defs>'+body+'</svg>');
const clockFace=uri(`
 <circle cx="50" cy="51" r="46" fill="#2b221e" stroke="#16191a" stroke-width="3"/>
 <circle cx="50" cy="50" r="43" fill="url(#d)" stroke="url(#m)" stroke-width="5"/>
 <circle cx="50" cy="50" r="37" fill="none" stroke="#4b3726" stroke-dasharray="1.3 2.575"/>
 ${Array.from({length:12},(_,i)=>'<path d="M50 12v7" transform="rotate('+i*30+' 50 50)" stroke="#302520" stroke-width="3"/>').join('')}
 <g text-anchor="middle" font-family="serif" font-size="13" font-weight="bold" fill="#302520"><text x="50" y="30">12</text><text x="75" y="55">3</text><text x="50" y="80">6</text><text x="25" y="55">9</text></g>
 <path d="M52 47L50 54 30 42 39 41Z" fill="#38271b"/>
 <circle cx="50" cy="50" r="6" fill="url(#m)" stroke="#241a13" stroke-width="2"/>
 <circle cx="50" cy="50" r="2" fill="#221b17"/>
 <path d="M13 35Q32 1 66 13" fill="none" stroke="#fff6cd" opacity=".52" stroke-width="2"/>`);
const hand=uri(`<g transform="rotate(6 50 50)" stroke-linejoin="round">
 <path d="M47 61L47 31 44 24 50 10 57 24 53 31 53 61Z" fill="#19394a" stroke="#18202c" stroke-width="2"/>
 <path d="M50 54L50 34 49 24 50 16" fill="none" stroke="#f5bb58" stroke-width="2.6"/>
 <circle cx="50" cy="64" r="6" fill="none" stroke="#173242" stroke-width="4"/>
 <circle cx="50" cy="50" r="6" fill="#14354a" stroke="#ad7228" stroke-width="2"/>
 <circle cx="50" cy="50" r="2.8" fill="#f4c576"/></g>`);
const stand=uri(`<path d="M6 67L25 44H83L95 66V85L83 93H13L6 87Z" fill="url(#w)" stroke="#140e0b" stroke-width="3"/>
 <path d="M9 67L26 48H81L92 67 79 74H21Z" fill="#90482b" stroke="url(#m)" stroke-width="2"/>
 <path d="M26 76H75V87H26Z" fill="url(#m)"/><path d="M35 81H66" stroke="#6c4022" stroke-width="2"/>
 <ellipse cx="57" cy="61" rx="20" ry="7" fill="#462419"/>
 <path d="M41 61L44 46H61L65 61Q53 68 41 61" fill="url(#m)"/>
 <ellipse cx="52.5" cy="46" rx="9" ry="4.5" fill="#201917" stroke="#f1bc62" stroke-width="2"/>
 <path d="M13 64L20 56H34L31 65Z" fill="#203847" stroke="#ba9365"/>`);
const pen=uri(`<g transform="rotate(30 53 49)">
 <path d="M48 1H58L60 7V37L55 51H51L46 37V7Z" fill="#19222e" stroke="#100e0d" stroke-width="2"/>
 <path d="M47 6H59M47 29H59" stroke="#ffcf68" stroke-width="4"/>
 <path d="M50 8V27" stroke="#fff0aa" stroke-width="2.6"/>
 <path d="M48 37H58L53 51Z" fill="url(#m)"/></g>`);
const caseBase=uri(`<rect x="6" y="5" width="88" height="90" rx="14" fill="#180e0c" stroke="#120e0f" stroke-width="3"/>
 <rect x="9" y="7" width="82" height="82" rx="11" fill="url(#v)" stroke="url(#m)" stroke-width="4"/>
 <rect x="16" y="15" width="68" height="67" rx="8" fill="none" stroke="#d78377" opacity=".66" stroke-width="2" stroke-dasharray="3 3"/>
 <path d="M27 52Q49 46 73 52" fill="none" stroke="#2c0e16" stroke-width="5"/>
 <rect x="41" y="84" width="18" height="10" rx="2" fill="url(#m)"/>`);
const cases=['l-ring','l-pendant','l-brooch','l-watch'];
const mounts=new Map([['proof-clockhand',{base:clockFace,art:hand,name:'Station clock'}],
 ['l-pen',{base:stand,art:pen,name:'Pen stand'}],...cases.map(id=>[id,{base:caseBase,name:'Lined case'}])]);
export const findMount=id=>mounts.get(id);
export function mountLayer(src){
 return 'url("'+src+'") center/contain no-repeat';
}

// Retain holders only until this search closes. Never inspect a hidden
// inventory, infer a quest from its location, or attach a case to a bag.
export function showFinds(grid,body,seen,cell){
 const present=new Set();
 for(const {item,x,y} of grid.items){
  const design=findMount(item.id);
  if(!design)continue;
  const tile=Array.from(body.children).find(el=>el._inventoryUid===item.uid);
  const pic=tile?.querySelector('.pic');
  if(!pic)continue;
  const image=pic.style.backgroundImage;
  pic.style.background=design.art?mountLayer(design.art)+','+mountLayer(design.base)
    :image+' center/76% 76% no-repeat,'+mountLayer(design.base);
  tile.dataset.mount=design.name;
  present.add(item.uid);
  seen.set(item.uid,{design,x,y});
 }
 for(const [uid,{design,x,y}] of seen){
  if(present.has(uid))continue;
  if(x>=grid.w||y>=grid.h||entryAt(grid,x,y)){seen.delete(uid);continue}
  const ghost=body.ownerDocument.createElement('span');
  ghost.setAttribute('aria-hidden','true');
  ghost.style.cssText='position:absolute;pointer-events:none;opacity:.44;filter:saturate(.45);left:'+x*cell+'px;top:'+y*cell+'px;width:'+cell+'px;height:'+cell+'px;background:'+mountLayer(design.base);
  body.prepend(ghost);
 }
}
