// Above-ground programmes for the reviewed concepts. Each item after street
// level is a real play space, with two stair cores and its own search points.
// Further districts can use this builder before their furniture pass.
export const upperRooms = {
  garrison: { dorm:[['Second Landing','bunk'],['Top Bunks','bunk']], union:[['Map Room','desk'],['Gallery','bunk']], registry:[['Staff Floor','desk'],['Cipher Room','screen']], comms:[['Switch Floor','screen'],['Mast Room','screen']], bank:[['Ledger Floor','desk']], stores:[['Kit Loft','rack']], print:[['Drawing Office','desk']], tavern:[['Rooms','bunk']] },
  checkpoint: {
    print: [['Typesetting','desk'],['Bindery','machine'],['Print Archive','rack']],
    flats: [['Courtyard Apartments','bunk'],['Tenants’ Loft','bunk']],
  },
  freight: {
    bridge: [['Crew Quarters','bunk'],['Wheelhouse','screen']],
    hold: [['Cargo Deck','rack']],
    engine: [['Engine Control','machine']],
    dispatch: [['Train Orders','desk']],
    switchman: [['Signal Cabin','screen']],
  },
  tunnels: {
    winding: [['Hoist Controls','screen']],
    'pump-hall': [['Pressure Gauges','screen']],
    turbines: [['Rotor Gallery','machine']],
  },
  relay: {
    broadcast: [['Transmitter Gallery','machine'],['Monitoring Room','screen'],['On Air Studio','screen']],
    dorm: [['Crew Bunks','bunk']],
    weather: [['Forecast Office','desk']],
    array: [['Tracking Control','screen']],
  },
  quarry: {
    assay: [['Core Archive','rack']],
    office: [['Shift Records','desk']],
    screen: [['Sorting Gallery','machine'],['Screen Controls','screen']],
    winch: [['Drive Floor','machine'],['Winch Gallery','rack'],['Hoist Controls','screen']],
  },
  resort: {
    'chalet-n': [['North Loft','bunk']],
    'chalet-e': [['East Loft','bunk']],
    'chalet-w': [['West Loft','bunk']],
    lift: [['Lift Platform','ski']],
  },
  blackpine: {
    ranger: [['Ranger Map Room','desk']],
    bunk: [['Crew Dormitory','bunk']],
    seed: [['Germination Lab','plant']],
  },
  mill: {
    mill: [['Roller Gallery','machine'],['Finishing Room','rack'],['Mill Records','desk']],
    clinic: [['Recovery Ward','ward']],
    bakehouse: [['Baker’s Rooms','bunk']],
    payroll: [['Paymaster’s Office','desk']],
  },
};


export function buildRotorGallery([ground,deck]){
  const cx=158,cy=42;
  for(let dy=-21;dy<=21;dy++)for(let dx=-21;dx<=21;dx++){
    const r=Math.hypot(dx,dy),cross=Math.min(Math.abs(dx),Math.abs(dy));
    if(r>21||r>6&&r<15&&cross>2)continue;
    const rim=r>20||(r<16&&r>5&&cross>=2);
    deck[cy+dy][cx+dx]=rim?'f':'.';
  }
  for(const sign of [-1,1]){
    const x=cx+sign*18;
    if(ground[cy][x]!=='.')throw Error('Rotor stairs obstructed');
    ground[cy][x]='>';deck[cy][x]='<';
    deck[cy+sign*18][cx]=sign<0?'T':'C';
    for(const side of [-1,1]){
      for(const [a,b] of [[5,18],[12,13],[18,5],[4,1],[10,1]]){
        const u=cx+a*side,v=cy+b*sign;
        deck[v][u]=a===12?'s':'o';
        if(a!==4&&a!==10)deck[cy+a*side][cx+b*sign]='o';
      }
    }
  }
}

// Keep the original solid timber base, but replace the closed lookout prop
// above it with a walkable platform. Leave the centre free of obstacles.
export function buildTowerDeck(def,[ground,deck]) {
  const tower=def.marks.find(m=>m.kind==='tower');
  const cx=tower.x+1,cy=tower.y+1;
  for(let dy=-4;dy<=4;dy++)for(let dx=-3;dx<=3;dx++){
    const x=cx+dx,y=cy+dy;
    if(deck[y][x]!=='~')throw Error('Fire Tower overlaps a room');
    const edge=Math.abs(dx)===3||Math.abs(dy)===4;
    deck[y][x]=edge?'f':'.';
  }
  for(const y of [cy-3,cy+3]){
    if(ground[y][cx]!=='.')throw Error('Fire Tower approach blocked');
    ground[y][cx]='>';deck[y][cx]='<';
  }
  def.zones.push({id:'tower-deck',name:'Fire Tower Deck',z:1,
    x0:cx-3,y0:cy-4,x1:cx+3,y1:cy+4,surface:'wood',openAir:true});
}
