import { entryAt, gridsIn, locate, stackable } from '../shared/items/inventory.js';

// Short, dry sounds for the item in hand. No raid noise events or room sends.
export function itemCue(d, equip = false) {
  if (!d) return 'move';
  if (equip) return d.type === 'weapon' ? 'slingGun' : 'buckle';
  switch (d.type) {
    case 'weapon': return d.sidearm ? 'pistol' : 'longGun';
    case 'ammo': return 'rounds';
    case 'magazine': return 'magazine';
    case 'grenade': return 'canister';
    case 'case': return d.id === 'case-tags' ? 'tagCase' : 'shell';
    case 'helmet': return 'shell';
    case 'mod': case 'utility': case 'drone': return 'hardware';
    case 'wallet': case 'cash': case 'money': case 'doc': return 'paper';
    case 'key': case 'keyring': return 'keys';
    case 'backpack': case 'wearable': case 'body': return 'cloth';
    case 'med': return 'wrapper';
    case 'loot':
      if (d.eat) return d.eat.food > 0 ? 'wrapper' : 'bottle';
      if (d.tag === 'doc') return 'paper';
      if (d.tag === 'medical') return 'wrapper';
      if (d.tag === 'tool' || d.tag === 'electronics') return 'hardware';
      if (d.tag === 'tags') return 'keys';
  }
  return d.kg >= 1 ? 'weight' : 'move';
}

export function lidCue(d, open) {
  if (d?.type === 'backpack') return open ? 'unzip' : 'zip';
  if (d?.type === 'wallet') return open ? 'unfold' : 'fold';
  if (d?.type === 'keyring') return 'keys';
  return open ? 'unclasp' : 'clasp';
}

// Keep timed field actions on the simulation clock. Only a direct rearrangement
// of personal gear gets a sound from the server's move acknowledgement.
export function directMove(at, to, d, ctx) {
  if (!at || !to?.c || at.root === 'loot' || to.c.startsWith('loot')) return;
  if (to.c.startsWith('pack:') && locate(ctx, to.c.slice(5))?.root === 'loot') return;
  if (to.uid && locate(ctx, to.uid)?.root === 'loot') return;
  if (d.type === 'backpack' && to.c === 'equip' && ctx.inv.equip.backpack) return;
  if (at.entry && d.type === 'ammo' && Number.isInteger(to.x) && Number.isInteger(to.y)) {
    for (const [name,grid] of gridsIn(ctx)) {
      if (name !== to.c) continue;
      const target = entryAt(grid,to.x,to.y);
      if (target && stackable(at.item,target.item)) return;
      break;
    }
  }
  return itemCue(d, to.c === 'equip');
}

const receipts = {
  buy:'purchase', buyBack:'purchase', clothes:'tailor', sell:'sale', sellBest:'sale',
  sellMail:'sale', exchange:'exchange', coins:'exchange', fleaList:'list', insure:'policy',
  repair:'repair', craft:'craft', upgrade:'upgrade', sort:'sort', dump:'sort',
  insert:'seatMag', eject:'releaseMag', applyKit:'kit', applyBuild:'assemble',
  saveBuild:'file', stashSections:'file', teamMail:'send', reclaim:'parcel',
  intel:'map', trace:'trace', untrace:'exchange', pinRecipe:'toggle',
  crewStay:'toggle', wear:'buckle', combineSupplies:'sort', surplus:'sale', shipment:'purchase',
  recycle:'assemble', startBatch:'craft', queueRecipe:'list', unqueue:'fold', wish:'file'
};
export function receiptCue(op, args = {}, hint, d, wasLocked) {
  if (op === 'move' || op === 'quick') return itemCue(d, args.to?.c === 'equip');
  if (op === 'squadTrade') return args.do === 'confirm' ? 'file' : 'move';
  if (op === 'saveKit') return args.erase ? 'fold' : 'file';
  if (op === 'fleaBuy') return hint === 'cash' ? 'purchase' : 'parcel';
  if (op === 'collect' || op === 'haul' || op === 'fitMail') return args.action === 'sell' ? 'sale' : 'parcel';
  if (op === 'lockItem') return wasLocked ? 'unlock' : 'lock';
  return Object.hasOwn(receipts, op) ? receipts[op] : undefined;
}

const pages = {stash:'drawer', tasks:'unfold', stats:'unfold', traders:'counter', flea:'counter', deploy:'map', bivouac:'gate'};
export const pageCue = tab => Object.hasOwn(pages,tab) ? pages[tab] : 'click';

// Moving contacts need a continuous surface between impacts. Bake a short
// mono buffer on first use, so individual zipper teeth don't allocate nodes.
function slideBuffer(ac, kind) {
  const drawer = kind === 'drawer', open = kind === 'unzip';
  const seconds = drawer ? .37 : open ? .34 : .29;
  const b = ac.createBuffer(1,Math.ceil(ac.sampleRate * seconds),ac.sampleRate);
  const data = b.getChannelData(0), tau = 2*Math.PI;
  const step = tau/ac.sampleRate;
  const bass = drawer ? 145 : 800, treble = drawer ? 740 : 5400;
  let low=0, high=0, phase=0, roll=0, seed=343;
  for (let i=0;i<data.length;i++) {
    const u=i/data.length, travel=Math.sin(Math.PI*u);
    const speed=drawer ? .43+.55*travel : .38+.36*travel+.59*(open ? 1-u : u);
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const noise=seed/2147483648-1;
    low += (noise-low)*(1-Math.exp(-step*bass*speed));
    high += (noise-high)*(1-Math.exp(-step*treble*speed));
    phase += (drawer ? 14 : 126)*speed/ac.sampleRate;
    roll += step*(drawer ? 156 : 1040)*speed;
    const teeth = Math.exp(-6*(phase%1));
    const grain = drawer ? .55+.24*teeth : .11+.49*teeth;
    const resonance = drawer ? .034+.018*teeth : .118*teeth;
    data[i] = travel**.65 * ((high-low)*grain + Math.sin(roll)*resonance);
  }
  return b;
}

export function createMenuAudio({ place, play, hiss, tone }) {
  const surfaces = new Map();
  let context, last, previous = -1;
  return (ac, kind) => {
    if (!ac || ac.state !== 'running') return;
    if (context !== ac) surfaces.clear();
    const t = ac.currentTime;
    // Dragging stacks quickly and controller repeats shouldn't turn into a buzz.
    const repeatDelay = kind === 'bad' ? .18 : .052;
    if (context === ac && last === kind && t >= previous && t - previous < repeatDelay) return;
    const rapid = context === ac && t >= previous && t - previous < .08;
    context = ac; previous = t; last = kind;
    const p = place(0, rapid ? .19 : .31, 7700, 0);
    const slide = () => {
      if (!surfaces.has(kind)) surfaces.set(kind,slideBuffer(ac,kind));
      const src=ac.createBufferSource();
      src.buffer=surfaces.get(kind);
      src.connect(p);
      src.start(t);
    };
    const hit = (key, at, g, rate = 1) => play(key,p,{at,g,rate,wobble:.022});
    const rub = (at,dur,f,f2,g,a=.009,q=.88) => hiss(t+at,dur,{type:'bandpass',f,f2,g,a,q},p);
    const body = (at,f,g,d=.1) => tone(t+at,d,f,f*.69,g,p);
    const tick = (at=0,g=.46,rate=1.18) => hit('tick',at,g,rate);
    const seat = (at,g=.5,rate=1) => hit('mag',at,g,rate);
    const pad = (at,g=.52,rate=1) => hit('thud',at,g,rate);
    const paper = (at,level=1) => {
      rub(at,.139,2950,1190,.43*level,.023);
      rub(at+.044,.096,1410,3650,.27*level,.014);
    };
    const snap = (at,rate=1) => {
      tick(at,.43,rate*1.2); seat(at+.038,.58,rate); body(at+.039,385*rate,.115);
    };
    const brass = (at,f,g) => {
      tick(at,.35,1.36); tone(t+at,.133,f,f*.992,g,p); tone(t+at,.072,2.43*f,2.42*f,g*.44,p);
    };
    switch (kind) {
      case 'click': tick(0,.37,1.34); body(.001,495,.102,.056); break;
      case 'toggle': snap(0,1.38); break;
      case 'bad': pad(0,.54,1.32); body(0,230,.19); pad(.084,.49,.96); body(.084,149,.22,.16); break;
      case 'drawer':
        slide(); pad(.014,.32,1.17); pad(.32,.64,.88); body(.324,142,.19,.17);
        tick(.352,.24,.82); break;
      case 'gate': hit('bolt',0,.34,.76); rub(.02,.19,880,285,.45); pad(.124,.48,.8); break;
      case 'map': paper(0); rub(.058,.183,1280,585,.35,.023); pad(.136,.41,1.36); break;
      case 'counter': pad(0,.47,1.38); paper(.017,.65); tick(.095,.35,.85); break;
      case 'paper': paper(0); break;
      case 'unfold': paper(0); paper(.092,.74); tick(.17,.29,1.06); break;
      case 'fold': rub(0,.14,2200,620,.47); pad(.091,.43,1.36); break;
      case 'unzip': case 'zip': {
        const open = kind === 'unzip';
        slide();
        rub(0,.3,open?3100:910,open?870:3450,.27,.05,1.5);
        tick(open ? .307 : .265,.39,open ? .84 : 1.18);
        break;
      }
      case 'unclasp': case 'unlock': snap(0,1.19); hit('bolt',.11,.37,1.24); break;
      case 'clasp': case 'lock': pad(0,.41,1.15); snap(.034,.94); break;
      case 'slingGun': rub(0,.202,520,1610,.52,.02); seat(.082,.45,.86); snap(.14,.92); break;
      case 'buckle': rub(0,.164,570,1840,.52,.022); snap(.091,1.05); break;
      case 'kit': rub(0,.23,1920,570,.52,.022); pad(.11,.58,.82); snap(.193); break;
      case 'longGun': case 'pistol': {
        const rate = kind === 'pistol' ? 1.29 : .86;
        rub(0,.18,960,320,.37,.019); pad(.036,.64,rate); body(.038,164*rate,.16,.13); seat(.045,.59,rate);
        hit('bolt',.128,.28,rate*1.23); break;
      }
      case 'hardware': seat(0,.58,1.26); tick(.028,.41,.95); body(.003,680,.068); break;
      case 'magazine':
        rub(0,.121,910,3200,.36,.013); seat(.048,.68,.94); tick(.092,.32,1.14);
        body(.05,312,.14); break;
      case 'rounds':
        brass(0,1390,.098); brass(.032,1680,.066); brass(.076,1320,.052);
        tick(.095,.31,1.54); tick(.143,.21,1.4); break;
      case 'tagCase':
        pad(0,.46,1.17); snap(.014,1.05); brass(.079,1850,.043); break;
      case 'keys':
        brass(0,2460,.071); brass(.056,1810,.092); brass(.132,2340,.049);
        tone(t+.055,.33,2820,2816,.055,p); tone(t+.083,.24,3112,3110,.051,p); break;
      case 'canister': pad(0,.56,1.09); body(.005,462,.14); tick(.041,.37,1.39); break;
      case 'shell': pad(0,.63,1.19); body(.003,274,.17,.16); seat(.014,.32,.82); break;
      case 'cloth':
        rub(0,.245,1400,385,.46,.029); rub(.045,.21,720,1620,.33,.055);
        pad(.073,.35,1.18); rub(.124,.157,1850,740,.25,.022); break;
      case 'wrapper': rub(0,.105,3620,1410,.41,.011); rub(.051,.087,1800,4300,.32); break;
      case 'bottle': pad(0,.53,1.2); body(.003,635,.083); rub(.026,.18,520,1180,.36,.02,3); break;
      case 'weight': pad(0,.73,.9); rub(.01,.13,970,340,.42); break;
      case 'move': rub(0,.108,1640,690,.42); pad(.035,.32,1.44); break;
      case 'sort': rub(0,.154,1570,550,.4); seat(.03,.33,1.19); pad(.088,.45); snap(.14,1.2); break;
      case 'seatMag': seat(0,.58,.92); hit('bolt',.071,.5,1.11); pad(.075,.48); break;
      case 'releaseMag': tick(0,.62); rub(.012,.142,1700,680,.28); seat(.091,.45,.88); break;
      case 'assemble': snap(0,.9); hit('bolt',.135,.51); tick(.207,.37); break;
      case 'craft': hit('hard',0,.22,1.36); hit('bolt',.081,.44); tick(.163,.52,1.08); break;
      case 'repair': for(let i=0;i<4;i++) hit('bolt',.042*i,.29,1.35-i*.09); rub(.018,.21,3300,810,.28,.028); snap(.22); break;
      case 'upgrade': seat(0,.55,.76); hit('hard',.086,.23,1.05); pad(.189,.79,.84); brass(.2,813,.12); break;
      case 'tailor': rub(0,.218,720,2110,.5,.03); tick(.093,.44); snap(.173,1.23); break;
      case 'purchase': paper(0); paper(.083,.81); seat(.198,.46,.97); pad(.202,.56,1.2); tick(.245,.39); break;
      case 'sale': tick(0,.38,.94); paper(.018,.69); brass(.129,1250,.084); brass(.191,1650,.074); break;
      case 'exchange': paper(0,.76); brass(.067,1410,.08); brass(.121,1750,.075); brass(.18,1195,.066); break;
      case 'trace':
        paper(0,.75); tick(.107,.43); tick(.158,.34,1.36);
        rub(.18,.142,2550,1150,.25,.023); seat(.246,.51,1.06); break;
      case 'list': case 'file': paper(0,.75); snap(.089,1.17); break;
      case 'policy': paper(0); pad(.164,.74,.87); body(.164,170,.19,.14); tick(.2); break;
      case 'parcel': rub(0,.17,2620,680,.55,.018); pad(.101,.69,.81); seat(.12,.39,.88); break;
      case 'send': paper(0); rub(.072,.208,1020,2580,.31,.032); snap(.194,.95); break;
    }
  };
}
