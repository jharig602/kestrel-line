import { counter } from './trades.js';
import { venue } from './venues.js';
import { auditorium, cinemaSeats } from './aurora.js';
import { districts } from './finish.js';
import { boundary, verge } from './horizon.js';
import { shoreline } from './perimeter.js';
import { fitting } from './fittings.js';
import { thawed } from '../../shared/world/day.js';
import { container } from './containers.js';
/**
 * A map, built.
 *
 * Reads the same compiled floors the simulation runs on, so what is drawn solid IS solid.
 * Walls are cut at head height and there are no roofs: the camera looks into every room,
 * and the fog - not the architecture - is what keeps secrets.
 */

import { THREE, U, FLOOR_H, WALL_H, Builder, surface, matte, matrixAt, sectorMeshes, readyMaterials } from './surface.js';
import { LAYER } from './materials.js';
import { paintFloor, fenceTexture, detailTexture, cloudTexture } from './paint.js';
import { landmark, MARK_LIGHT } from './marks.js';
import { buildings, roof } from './roofs.js';
import { dress, crate, drums, table } from './rooms.js';
import { Wild, undergrowth, drifts, banked, roll } from './wild.js';
import { MAT, isSolid, isOpaque } from '../../shared/sim/materials.js';
import { DECK } from '../../shared/sim/deck.js';
import { lineOfSight } from '../../shared/sim/grid.js';
import { surfaceAt, SURFACES, zoneAt } from '../../shared/world/floors.js';
import { makeRng } from '../../shared/core/rng.js';

const WALLS = [MAT.CONCRETE, MAT.BRICK, MAT.ROCK, MAT.SHEET, MAT.PLYWOOD];
const LAMP_PX = 5;
const WALL_LAYER = { [MAT.CONCRETE]: LAYER.concrete, [MAT.BRICK]: LAYER.brick, [MAT.ROCK]: LAYER.cliff, [MAT.SHEET]: LAYER.sheet, [MAT.PLYWOOD]: LAYER.plywood };
let shared = null;

const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };

/** How each time of day looks. */
export const MOOD = {
  dusk: { sky: 0x97bce2, ground: 0x605970, fill: 0.49, hemi: 1.08, sun: 0xffcca0, sunI: 1.53, from: [-23, 14, 11], back: 0x1a212c, lamp: 0.95, torch: 0.42, snow: 1, haze: [0.36, 0.40, 0.50, 0.95] },
  night: { sky: 0x83a2ce, ground: 0x4d5062, fill: 0.71, hemi: 0.84, sun: 0xbccbea, sunI: 1.7, from: [18, 18, 8], back: 0x0d131d, lamp: 1.18, torch: 0.55, snow: 1, haze: [0.18, 0.22, 0.31, 1.0] },
  dark: { sky: 0x5f6f86, ground: 0x3a3632, fill: 0.4, hemi: 0.5, sun: 0x8fa4c8, sunI: 0.22, from: [6, 26, 8], back: 0x050608, lamp: 1, torch: 1.05, snow: 0, haze: [0.075, 0.075, 0.08, 0.4] },
};

/** `exits` are the ways out that are yours this raid: only those are lit and painted. */
export function buildLevel(map, exits = map.extracts) {
  readyMaterials();
  shared ||= { fence: fenceTexture(), detail: detailTexture(), cloud: cloudTexture() };
  U.uCloud.value = shared.cloud;
  U.uDetail.value = shared.detail;
  U.uSize.value.set(map.w, map.h);

  const root = new THREE.Group();
  const disposables = [];
  const bare = thawed(map);
  U.uTerrain.value = bare ? (['quarry','freight'].includes(map.id) ? 2 : 1) : 0;
  const level = { bare, map, root, floors: [], lanterns: [], mood: MOOD[map.light] || MOOD.dusk };

  map.floors.forEach((f, z) => {
    const lanterns = placeLanterns(map, z, exits);
    const lamp = { value: bakeLight(map, z, lanterns, level.mood) };
    const dim = { value: 1 };
    const opts = { lamp, dim };
    const group = new THREE.Group();
    const edge = new THREE.Group();          // railings: visible from below even when the floor is not
    group.position.y = edge.position.y = z * FLOOR_H;
    root.add(group, edge);
    disposables.push(lamp.value);

    const mesh = (b, mat, { cast = true, receive = true, into = group } = {}) => {
      if (b.empty) return null;
      const m = new THREE.Mesh(b.build(), mat);
      m.castShadow = cast; m.receiveShadow = receive;
      m.matrixAutoUpdate = false;
      into.add(m);
      disposables.push(m.geometry, mat);
      return m;
    };
    const skin = (o = {}, s = {}) => surface(matte(o), { ...opts, ...s });

    const tex = paintFloor(map, z, exits), ground = groundMaps(map, z);
    disposables.push(tex, ground.base.value, ground.snow.value);
    mesh(deckGeometry(map, z), skin({ map: tex }, { ground, glint: !bare && z === 0 && map.light !== 'dark' }), { cast: z > 0 });

    for (const id of WALLS) {
      const [faces, caps, tops] = wallGeometry(map, z, id);
      mesh(tops, skin({}, { layer: LAYER.sheet }));
      mesh(faces, skin({}, { layer: WALL_LAYER[id] }));
      mesh(caps, skin({}, !bare && id === MAT.ROCK && map.light !== 'dark' ? { glint: true } : { grime: true }));
    }
    const props = new Builder(), glass = new Builder(), fence = new Builder(), rails = new Builder(), snow = new Builder(), wild = new Wild(bare), outdoors = !f.basement && map.light !== 'dark';
    furnish(map, z, { props, glass, fence, wild });
    if (map.id==='checkpoint' && z===0) auditorium(props,mesh,skin,disposables);
    drifts(map, z, snow, bare ? (['quarry','freight'].includes(map.id)?'#98644a':'#788153') : outdoors ? '#cbd7e3' : '#5a5f69', wild);
    if (z === 0) {
      const land = new Builder(); beyondTheMap(map, land, wild); shoreline(map,land,wild,props,hash);
      boundary(map,props,land,mesh,skin,disposables,hash);
      mesh(land, skin({}, { glint: !bare && outdoors }), { cast: false });
      if (outdoors) { undergrowth(map, wild); if (!bare) banked(map, snow); }
    }
    const sectors=(b,mat)=>{
      for(const g of sectorMeshes(b)){
        const part=new THREE.Mesh(g,mat);
        part.castShadow=part.receiveShadow=true;
        part.matrixAutoUpdate=false;
        group.add(part);
        disposables.push(g);
      }
      disposables.push(mat);
    };
    if(!snow.empty) sectors(snow,skin({}, {glint:!bare && outdoors,bank:bare}));
    wild.build(group, opts, disposables);
    for (const l of lanterns) lantern(props, l);
    if(!props.empty) sectors(props,skin({}, {grime:true}));
    if (outdoors) { const roof = new THREE.Mesh(roofGeometry(map, z), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide })); roof.castShadow = true; group.add(roof); disposables.push(roof.geometry, roof.material); }
    mesh(glass, skin({ transparent: true, opacity: 0.3, depthWrite: false }), { cast: false });
    mesh(fence, skin({ map: shared.fence, transparent: true, alphaTest: 0.35, side: THREE.DoubleSide }), { cast: false });
    const glowing = halos(lanterns); group.add(glowing); disposables.push(glowing.geometry);
    if (z > 0 && !f.basement) { railings(map, z, rails); mesh(rails, skin({}, { grime: true }), { into: edge }); }

    level.floors.push({ chartPaint:tex.image, group, edge, dim, lamp, lanterns });
    level.lanterns.push(...lanterns);
  });

  // Roofs. One shutter each: 1 is on, 0 is lifted off because you are under it.
  const plan = map.light === 'dark' ? { list: [], which: null } : buildings(map); level.vents = [];
  const roofs = plan.list.map((q) => {
    const { skin, bits, vents, steel } = roof(map, q, plan.which), lid = { value: 1 }, lamp = level.floors[0].lamp, group = new THREE.Group();
    level.vents.push(...vents.map((v) => [...v, lid]));
    for (const [b, o] of [[skin, { roof: steel ? 2 : 1 }], [bits, { grime: true, roof: 3 }]]) { const m = new THREE.Mesh(b.build(), surface(matte(), { lamp, lid, ...o })); m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; group.add(m); disposables.push(m.geometry, m.material); }
    root.add(group); return { id: q.id, lid, group };
  });
  /** Lift the roof you are under, and put the others back. */
  let below=false;
  level.shelter = (x, y, dt) => {
    if (below) return true;
    const under = plan.which ? plan.which[Math.floor(y) * map.w + Math.floor(x)] : 0;
    for (const r of roofs) { const to = r.id === under ? 0 : 1; r.lid.value += Math.max(-dt * 4, Math.min(dt * 4, to - r.lid.value)); r.group.visible = r.lid.value > 0.01; }
    for (const f of level.floors) f.edge.visible = under > 0;
    return map.light === 'dark' || under > 0;
  };

  // Whatever is past the edge of the map is more of the same.
  const beyond = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshBasicMaterial({ color: level.mood.back }));
  beyond.rotation.x = -Math.PI / 2; beyond.position.set(map.w / 2, -0.4, map.h / 2);
  root.add(beyond);
  disposables.push(beyond.geometry, beyond.material);

  /** Show what somebody standing on floor z should see. */
  level.standOn = (z) => {
    below = map.floors[z].basement;
    level.mood = below ? MOOD.dark : MOOD[map.light] || MOOD.dusk;
    beyond.material.color.set(level.mood.back);
    for (const r of roofs) r.group.visible = !below && r.lid.value > .01;
    level.floors.forEach((f,k)=>{
      f.group.visible = below ? k===z : k<=z;
      f.dim.value = k<z ? .62 : 1;
      f.edge.visible = false;
    });
  };
  level.dispose = () => { for (const d of disposables) d.dispose(); };
  level.standOn(0);
  return level;
}

// ---------------------------------------------------------------------------
// Light
// ---------------------------------------------------------------------------

/** Lanterns stand on the floor against walls, one per few metres of room. Some are dead. */
function placeLanterns(map, z, exits) {
  const f = map.floors[z], rng = makeRng(map.w * 31 + map.h * 7 + z), out = [];
  const open = (x, y) => x > 0 && y > 0 && x < f.w && y < f.h && !isSolid(f.walls.cells[y * f.w + x]);
  const add = (x, y, colour, r, power, mount) => out.push({ x, y, z, colour, r, power, ...mount });

  // Pair sodium lamps with cooler service lights. Change only the existing
  // fixtures' colour, so the baked light atlas and placement stay the same.
  const bulbs = {
    checkpoint:[[1,.57,.24],[.43,.86,1]], freight:[[1,.45,.15],[.69,.86,1]],
    mill:[[1,.67,.32],[.37,1,.84]], blackpine:[[1,.64,.32],[.8,1,.78]],
    resort:[[1,.64,.36],[1,.81,.57]], relay:[[.48,.78,1],[1,.36,.16]],
    quarry:[[1,.52,.18],[.48,.91,.94]], tunnels:[[.4,.81,1],[1,.37,.14]]
  }[map.id];
  for (const m of map.marks) {
    if ((m.z || 0) !== z) continue;
    const [colour, r, power, up] = MARK_LIGHT[m.kind];
    // The glow comes from the side you can see, in front of the thing and not inside it.
    out.push({ x: m.x + m.w / 2, y: m.y + m.h + 0.3, z, colour, r, power, up, mark: true });
  }
  for (const q of map.zones) {
    if ((q.z || 0) !== z || !q.surface || !q.name) continue;
    const outdoors = q.surface === 'road' && map.light !== 'dark';
    const step = outdoors ? 13 : 7;
    for (let y = q.y0 + 1; y <= q.y1; y += step) for (let x = q.x0 + 1; x <= q.x1; x += step) {
      if (rng.chance(0.16)) continue;
      let best = null, score = -1;
      for (let k = 0; k < 26; k++) {
        const tx = rng.int(x, Math.min(q.x1, x + step - 1)), ty = rng.int(y, Math.min(q.y1, y + step - 1));
        if (!open(tx, ty) || f.deck[ty * f.w + tx] !== DECK.SOLID) continue;
        const walls = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => !open(tx + a, ty + b));
        const s = (walls.length === 1 || walls.length === 2 ? 2 : 0) + rng.next();
        if (s > score && !out.some((o) => Math.hypot(o.x - tx, o.y - ty) < 4)) { score = s; best = [tx, ty, walls[0]]; }
      }
      if (!best) continue;
      const [ox, oy] = best[2] || [0, 0];
      // Alternate warm work lights with colder fluorescent pools without adding lights.
      const industrial = q.surface === 'metal' || f.basement || map.light === 'dark';
      const accent = hash(best[0],best[1]) < .27;
      const colour = (!accent && venue(map,q)?.lamp) || (bulbs && (outdoors || industrial || q.openAir) ? bulbs[Number(accent)]
        : industrial ? (accent ? [1,.46,.19] : [.49,.79,1])
        : q.surface==='tile' && !accent ? [.72,.94,1] : [1,.61,.29]);
      const wall = WALLS.includes(f.walls.cells[(best[1]+oy)*f.w+best[0]+ox]);
      const mount = wall && (ox || oy) ? { bracket:[ox,oy], up:1.66 } : null;
      add(best[0] + 0.5 + ox * 0.32, best[1] + 0.5 + oy * 0.32, colour, outdoors ? 9.5 : 8, rng.range(0.7, 1), mount);
    }
  }
  if (map.id === 'checkpoint' && z === 0) {
    // Recess the loose lamps into sconces, leaving the cinema aisles clear.
    for (let i=out.length-1;i>=0;i--){
      const p=out[i];
      if(p.x>147&&p.x<163&&p.y>29&&p.y<44)out.splice(i,1);
    }
    for(const x of [147.25,162.75])for(const y of [31,41])
      add(x,y,[1,.32,.15],6,.75,{bracket:[x<155?-1:1,0],up:1.66});
    add(155,29.4,[.44,.78,1],9,.65,{mark:true,up:.44});
    for (const [x,y] of [[63.4,35.6],[54.5,40.4],[42.5,17.5],[29.5,12.5]]) {
      if (open(Math.floor(x), Math.floor(y))) out.push({x,y,z,colour:[1,.51,.17],r:7,power:1.18,up:2.25,service:true});
    }
  }
  // Mark both ends of a basement stair even where there is no room light.
  if (map.basement!=null && (z===0 || f.basement)) {
    for (let i=0;i<f.deck.length;i++) if (f.deck[i]===(z===0?DECK.STAIR_DOWN:DECK.STAIR_UP)) {
      add(i%f.w+.5, Math.floor(i/f.w)+.5, [.35,.82,.77], 4, .84);
    }
  }
  for (const e of exits) if (e.z === z) add(e.x, e.y, e.require ? [1, 0.62, 0.2] : [0.32, 1, 0.55], 6, 0.8, {exit:e});
  return out;
}

/** What each tile is made of, and how much snow is on it. Under snow it is the frozen ground. */
function groundMaps(map, z) {
  const f = map.floors[z], n = f.w * f.h, base = new Uint8Array(n), snow = new Uint8Array(n);
  for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) {
    const i = y * f.w + x, s = SURFACES[f.surface[i]];
    let k = s;
    if (s === 'snow') { snow[i] = 255; k = 'rock'; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) { const q = f.surface[(y + dy) * f.w + x + dx]; if (x + dx >= 0 && x + dx < f.w && SURFACES[q] === 'road') k = 'road'; } }
    // It drifts in along the edges of the road, against anything standing there.
    else if (s === 'road' && map.light !== 'dark') snow[i] = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => { const m = f.walls.cells[(y + dy) * f.w + x + dx]; return m && m !== MAT.VOID && m !== MAT.FENCE; }) ? 105 : 40;
    base[i] = LAYER[k];
  }
  const tex = (d, filter) => { const t = new THREE.DataTexture(d, f.w, f.h, THREE.RedFormat); t.magFilter = t.minFilter = filter; t.needsUpdate = true; return { value: t }; };
  return { base: tex(base, THREE.NearestFilter), snow: tex(snow, THREE.LinearFilter) };
}

/** Nobody sees a roof, but the sun does: indoors, daylight comes in by the windows and the doors. */
function roofGeometry(map, z) {
  const f = map.floors[z], b = new Builder(), y0 = WALL_H + 0.02, white = [1, 1, 1], uv = [[0, 0], [0, 0], [0, 0], [0, 0]];
  const under = (x, y) => x < f.w && !f.openAir?.[y*f.w+x] && !['snow', 'road', 'rock'].includes(SURFACES[f.surface[y * f.w + x]]);
  for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) {
    if (!under(x, y)) continue;
    let x1 = x; while (under(x1 + 1, y)) x1++;
    b.quad([x, y0, y + 1], [x1 + 1, y0, y + 1], [x1 + 1, y0, y], [x, y0, y], [0, 1, 0], uv, white); x = x1;
  }
  return b.build();
}

/** Light per hand's width, with walls in the way. Alpha marks indoors, which stops snow. */
function bakeLight(map, z, lanterns, mood) {
  const f = map.floors[z], P = Math.min(LAMP_PX, Math.floor(840 / Math.max(f.w, f.h))), W = f.w * P, H = f.h * P;
  const acc = new Float32Array(W * H * 3);
  const g = f.walls;
  for (const l of lanterns) {
    const x0 = Math.max(0, Math.floor((l.x - l.r) * P)), x1 = Math.min(W - 1, Math.ceil((l.x + l.r) * P));
    const y0 = Math.max(0, Math.floor((l.y - l.r) * P)), y1 = Math.min(H - 1, Math.ceil((l.y + l.r) * P));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const wx = (x + 0.5) / P, wy = (y + 0.5) / P, d = Math.hypot(wx - l.x, wy - l.y);
      if (d >= l.r || isOpaque(g.cells[Math.floor(wy) * f.w + Math.floor(wx)])) continue;
      if (!lineOfSight(g, l.x, l.y, wx, wy)) continue;
      const front = l.bracket ? ((l.x-wx)*l.bracket[0]+(l.y-wy)*l.bracket[1])/Math.max(.12,d) : 0;
      const fan = l.bracket ? .66+.61*Math.max(0,front) : 1;
      const k = fan * (1 - d / l.r) ** 2 * l.power * mood.lamp / (0.55 + d * 0.16), i = (y * W + x) * 3;
      acc[i] += l.colour[0] * k; acc[i + 1] += l.colour[1] * k; acc[i + 2] += l.colour[2] * k;
    }
  }
  // Bleed two samples into the walls, so a lit room has lit walls.
  for (let pass = 0; pass < 2; pass++) {
    const src = acc.slice();
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      if (!isOpaque(g.cells[Math.floor(y / P) * f.w + Math.floor(x / P)])) continue;
      for (let c = 0; c < 3; c++) { const i = (y * W + x) * 3 + c; acc[i] = Math.max(src[i], src[i - 3], src[i + 3], src[i - W * 3], src[i + W * 3]); }
    }
  }
  const data = new Uint8Array(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, s = surfaceAt(map, (x + 0.5) / P, (y + 0.5) / P, z);
    for (let c = 0; c < 3; c++) data[i * 4 + c] = Math.min(255, acc[i * 3 + c] * 200);
    data[i * 4 + 3] = f.openAir?.[Math.floor(y/P)*f.w+Math.floor(x/P)] || s === 'snow' || s === 'road' || s === 'rock' ? 0 : 255;
  }
  const t = new THREE.DataTexture(data, W, H, THREE.RGBAFormat);
  t.magFilter = t.minFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}

/** The air around a flame. One draw per floor, however many there are. One material for ever: a new one is a new program, built in the first moments of a raid. */
let haloMat = null;
function halos(lanterns) {
  const at = [], tint = [], g = new THREE.BufferGeometry();
  for (const l of lanterns) { const exit = l.exit; at.push(exit ? l.x + exit.radius*.68 : l.x, exit ? .76 : l.up || .24, exit ? l.y - exit.radius*.61 : l.y); tint.push(l.colour[0], l.colour[1], l.colour[2], exit ? 1.1 : (l.mark ? 2.6 : 1.9) * l.power); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); g.setAttribute('tint', new THREE.Float32BufferAttribute(tint, 4));
  const m = new THREE.Points(g, haloMat ||= new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: U.uTime, uScale: U.uScale, uVis: U.uVis, uSize: U.uSize },
    vertexShader: 'attribute vec4 tint; uniform float uTime,uScale; uniform vec2 uSize; uniform sampler2D uVis; varying vec3 vC; void main(){ vec4 w=modelMatrix*vec4(position,1.); vec2 v=texture2D(uVis,w.xz/uSize).rg; vC=tint.rgb*v.g*(.10+.34*v.r)*(.9+.1*sin(uTime*9.+w.x*3.)*sin(uTime*5.3+w.z)); vec4 p=viewMatrix*w; p.z+=.6; gl_Position=projectionMatrix*p; gl_PointSize=tint.a*uScale/-p.z; }',
    fragmentShader: 'varying vec3 vC; void main(){ float d=length(gl_PointCoord-.5)*2.; float a=max(0.,1.-d); gl_FragColor=vec4(vC*(a*a*.86+pow(a,7.)*1.6+.32*a*max(0.,1.-abs(gl_PointCoord.y-.5)*36.)),1.); }',
  }));
  m.renderOrder = 3; m.frustumCulled = false;
  return m;
}

function lantern(b, l) {
  if (l.mark) return;
  if (l.bracket) {
    const [dx,dy] = l.bracket, x=l.x, y=l.y;
    const bar = (h,len,height,depth,col,offset=0) =>
      b.box(x+dx*offset,h,y+dy*offset,dx?depth:len,height,dx?len:depth,col,0,.12);
    bar(0,.044,1.55,.05,'#35373a',.155);
    bar(1.49,.66,.29,.09,'#262e35',.113);
    bar(1.55,.54,.19,.16,l.colour[0]<.85?'#d2f8ff':'#ffcd83');
    bar(1.74,.71,.05,.31,'#495059');
    bar(1.54,.64,.034,.20,'#343c42');
    return;
  }
  if (l.service) {
    b.box(l.x, 0, l.y, .065, 2.35, .065, '#444852');
    b.box(l.x, 2.33, l.y, .52, .08, .25, '#3b3e3c');
    b.box(l.x, 2.22, l.y, .44, .11, .21, '#ffca7b');
    return;
  }
  if (l.exit) {
    // Low roadside fixtures keep the approach open. They never serve as cover.
    const {kind,radius,require:q}=l.exit;
    const signal = q?.fee?'#7dd6ff':q?.after?'#ffd276':'#7affbf';
    const steel='#39434a', stripe='#e9aa43';
    for(const side of [-1,1]) {
      const x=l.x+side*radius*.68, y=l.y-radius*.61;
      b.box(x,0,y,.35,.11,.34,steel);
      b.box(x,.11,y,.13,.55,.13,'#22292a');
      b.box(x,.28,y,.145,.13,.145,stripe);
      b.box(x,.6,y,.23,.21,.23,signal,0,0);
      b.box(x,.81,y,.26,.04,.26,steel);
      if(kind==='gate') {
        for(let j=0;j<4;j++) b.box(x,.18+j*.29,y+.44,.11,.29,.11,j%2?'#e5ded1':'#ae4725');
      } else if(kind==='rail') {
        b.box(l.x+side*.68,.016,l.y,.085,.06,2*radius,'#aea898');
      } else if(kind==='lift') {
        b.box(x,.02,y,.085,1.64,.085,steel);
        b.box(x,1.62,y,.26,.13,.22,stripe);
      } else if(kind==='trail') {
        b.box(x,.89,y,.54,.24,.06,'#81572e',side*.2);
        b.box(x,.94,y+.04,.3,.08,.03,signal);
      } else if(kind==='dock') {
        b.box(x,.03,y+.4,.26,.31,.25,steel);
        b.box(x,.34,y+.4,.44,.1,.3,stripe);
      }
    }
    if(kind==='rail'||kind==='lift'||kind==='dock') {
      for(let i=-4;i<=4;i++) b.box(l.x,.006,l.y+i*radius*.21,1.86,.025,.26,kind==='lift'?'#464e51':'#655344');
    }
    if(kind==='lift') b.box(l.x,1.68,l.y-radius*.61,radius*1.5,.13,.14,steel);
    return;
  }
  b.box(l.x, 0, l.y, 0.24, 0.07, 0.24, '#22262b');
  b.box(l.x, 0.07, l.y, 0.16, 0.24, 0.16, l.colour[2] > 0.8 ? '#e8f6ff' : '#ffd9a0', 0, 0);
  b.box(l.x, 0.31, l.y, 0.22, 0.05, 0.22, '#22262b');
}

// ---------------------------------------------------------------------------
// Structure
// ---------------------------------------------------------------------------

export function deckGeometry(map, z) {
  const f = map.floors[z], b = new Builder(), white = [1, 1, 1], dark = [0.32, 0.33, 0.36];
  if (z === 0 && !map.contour) {
    b.quad([0, 0, f.h], [f.w, 0, f.h], [f.w, 0, 0], [0, 0, 0], [0, 1, 0], [[0, 0], [1, 0], [1, 1], [0, 1]], white);
    return b;
  }
  const solid = (x, y) => x >= 0 && y >= 0 && x < f.w && y < f.h && f.deck[y * f.w + x] !== DECK.NONE;
  for (let y = 0; y < f.h; y++) {
    for (let x = 0; x < f.w; x++) {
      if (!solid(x, y)) continue;
      let x1 = x; while (solid(x1 + 1, y)) x1++;
      b.quad([x, 0, y + 1], [x1 + 1, 0, y + 1], [x1 + 1, 0, y], [x, 0, y], [0, 1, 0], [[x / f.w, 1 - (y + 1) / f.h], [(x1 + 1) / f.w, 1 - (y + 1) / f.h], [(x1 + 1) / f.w, 1 - y / f.h], [x / f.w, 1 - y / f.h]], white);
      for (let k = x; k <= x1; k++) {
        if (!solid(k, y + 1)) b.quad([k, -0.35, y + 1], [k + 1, -0.35, y + 1], [k + 1, 0, y + 1], [k, 0, y + 1], [0, 0, 1], [[0, 0], [0, 0], [0, 0], [0, 0]], dark);
      }
      x = x1;
    }
  }
  return b;
}

/** The country carries on past the edge: you are in a cutting, not on a tray. */
function beyondTheMap(map, land, wild) {
  const out = map.light !== 'dark', R = 26, S = 2, col = new THREE.Color(thawed(map) ? '#68674a' : out ? '#b9c7d6' : '#101216');
  const inside = (x, y) => x > -0.5 && y > -0.5 && x < map.w + 0.5 && y < map.h + 0.5;
  const water=map.contour && ['mill','blackpine','quarry','freight'].includes(map.id);
  const coast=(x,y)=>Math.max(-x,-y,x-map.w,y-map.h)-6-roll(x*.32,y*.32)*3.5;
  const high = (x, y) => {
    if (!out) return 2.08;
    if(verge(map,x,y)) return -.26;
    if(map.contour && y<0 && (map.id==='resort'||map.id==='relay'))return Math.min(2.5,-y*.32)+roll(x*.4,y*.31)*.49;
    const d = Math.max(-x, -y, x - map.w, y - map.h, 0);
    // Meet the low shoreline at the first ring of vertices. A high lip here
    // leaves a gap between the water and the distant bank at oblique angles.
    if (map.contour && d <= 1) return -0.26;
    if (water) return -.26+Math.min(y>map.h?1.26:4.5,Math.max(0,coast(x,y))*(.28+.1*roll(x,y)));
    if (map.id==='checkpoint')return -.26+Math.min(y>map.h?1.2:4.6,d*d*.018)*(1+.2*roll(x,y));
    // The south side is between you and the camera, so everything there lies low.
    if (y > map.h) return 0.95 + roll(x * 0.5, y * 0.5) * 0.3;
    if (d < 1.5) return 1.9;                               // tucked under the rim
    return 2.5 + roll(x * 0.45, y * 0.45) * 0.55 + Math.min(3, d * 0.13);
  };
  for (let y = -R; y < map.h + R; y += S) for (let x = -R; x < map.w + R; x += S) {
    if (inside(x + S / 2, y + S / 2)) continue;
    const base = land.p.length / 3;
    for (const [a, b] of [[x, y + S], [x + S, y + S], [x + S, y], [x, y]]) {
      // Lit from the slope at each corner, so the hills roll instead of being folded paper.
      const nx = high(a - 1, b) - high(a + 1, b), nz = high(a, b - 1) - high(a, b + 1), l = Math.hypot(nx, 2, nz), v = 0.94 + roll(a * 0.7, b * 0.7) * 0.07;
      land.p.push(a, high(a, b), b); land.n.push(nx / l, 2 / l, nz / l); const mix=water&&!verge(map,a,b)?Math.max(0,Math.min(1,1-coast(a,b)*.66)):0;
      const shade=v*(1+.13*roll(a*1.4,b*1.4));
      land.c.push((col.r*(1-mix)+.024*mix)*shade,(col.g*(1-mix)+.106*mix)*shade,(col.b*(1-mix)+.138*mix)*shade);
      land.uv.push(0, 0);
    }
    land.i.push(base, base + 1, base + 2, base, base + 2, base + 3);
    if (!out) continue;
    // Not on the south lip, where they would stand between you and the camera.
    const near = y >= map.h - 2 && y <= map.h + 5, wood = 0.34 + roll(x * 0.2, y * 0.2) * 0.24, tx = x + 0.4 + hash(x, y) * 1.2, ty = y + 0.4 + hash(y, x) * 1.2, k = hash(x + 77, y + 77);
    if(verge(map,tx,ty)||((map.id==='resort'||map.id==='relay') && ty<0 && ty>-7)) continue;
    if(water && coast(tx,ty)<.45){
      if(k<.46 && coast(tx,ty)<-1.4)land.box(tx,-.252,ty,.27+k,.009,.034,'#45666f');
      continue;
    }
    if (!near && k < wood) wild.tree(tx, ty, high(tx, ty) - 0.15, true);
    else if (k < wood + 0.22) wild.add(['juniper', 'thicket', 'grass', 'stone'][Math.floor(hash(x + 3, y + 8) * 4)], tx, ty, high(tx, ty) - 0.05, { size: 1 + k * 0.6 });
  }
}

/** The rim is one broken ridge, not a row of blocks: its height belongs to corners, not tiles. */
function ridge(map, x, y) {
  const south = y >= map.h - 2;
  return (south ? 0.85 : 2.35) + roll(x * 0.9, y * 1.1) * (south ? 0.22 : 0.5) + hash(x, y) * (south ? 0.25 : 0.75);
}

function heightOf(map, z, x, y) {
  const f = map.floors[z];
  if (x < 0 || y < 0 || x >= f.w || y >= f.h) return 1.2;
  const m = f.walls.cells[y * f.w + x];
  if (m === MAT.ROCK) return map.light === 'dark' ? 2.1 : y >= f.h - 2 ? 0.8 + hash(x, y) * 0.5 : 2.0 + hash(x, y) * 1.5;
  return WALLS.includes(m) ? WALL_H : 0;
}

const COPING = { [MAT.CONCRETE]: '#8995a0', [MAT.BRICK]: '#906858', [MAT.SHEET]: '#678298', [MAT.PLYWOOD]: '#927451' };

function wallGeometry(map, z, id) {
  const outdoors = !map.floors[z].basement && map.light !== 'dark';
  const f = map.floors[z], faces = new Builder(), caps = new Builder(), tops = new Builder();
  // A steel wall with no room on either side of it is a shipping container, and those have lids.
  const lidded = (x, y) => { if (id !== MAT.SHEET || z || !outdoors) return false; for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) if (!['snow', 'road', 'rock'].includes(surfaceAt(map, x + 0.5 + a, y + 0.5 + b, z))) return false; return true; };
  const tint = (h, k) => { const v = 0.5 + 0.5 * h; return [v * k, v * k, v * k]; };
  const c = new THREE.Color();
  const [enamel,brass] = districts[map.id] || districts.checkpoint;
  const capOf = (x, y) => {
    // A wall is cut through, not finished off: the cut is dark, so rooms are what you look at.
    c.set(id === MAT.ROCK ? (thawed(map) ? '#766e61' : outdoors ? '#c3cfdc' : '#0d0f12') : { [MAT.CONCRETE]: '#23262b', [MAT.BRICK]: '#2a2220', [MAT.SHEET]: '#20262c', [MAT.PLYWOOD]: '#2b241c' }[id]);
    const v = id === MAT.ROCK && outdoors ? 1 : 0.95 + hash(y, x) * 0.05;
    return [c.r * v, c.g * v, c.b * v];
  };
  for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) {
    if (f.walls.cells[y * f.w + x] !== id) continue;
    if (outdoors && id === MAT.ROCK) { crag(map, z, x, y, faces, caps, capOf(x, y)); continue; }
    const h = heightOf(map, z, x, y), cap = capOf(x, y);
    const lid = lidded(x, y);
    let paint;
    if(lid){
      // Follow connected steel back to its origin so neighbouring panels
      // on a freight box keep a continuous coat, including at corners.
      const sheet=(u,v)=>u>=0&&v>=0&&f.walls.cells[v*f.w+u]===MAT.SHEET;
      let u=x,v=y;
      while(sheet(u-1,v))u--;
      while(sheet(u,v-1))v--;
      paint=[[.32,.92,.97],[1.84,.39,.18],[.41,.65,1.1],[1.7,.89,.24]][(u*3+v*7)%4];
      if(x===u && y===v){
        caps.box(x+.41,h+.028,y+.42,.54,.033,.38,'#363c38');
        for(let i=0;i<5;i++)caps.box(x+.247+i*.081,h+.062,y+.418,.043,.013,i===1?.15:.238,'#d3c9a3');
      }
    }
    (lid ? tops : caps).quad([x, h, y + 1], [x + 1, h, y + 1], [x + 1, h, y], [x, h, y], [0, 1, 0], [[0, 0], [1, 0], [1, 1], [0, 1]], lid ? paint : cap);
    const built = id !== MAT.ROCK, lip = COPING[id];
    const side = (nx, ny, a, b, u0, k) => {
      const low = heightOf(map, z, x + nx, y + ny);
      if (low >= h - 0.01) return;
      if (built) {
        // A coping along every edge, so a wall reads as a wall and not as a grey slab.
        caps.box(x + 0.5 + nx * 0.47, h - 0.05, y + 0.5 + ny * 0.47, nx ? 0.13 : 1.02, 0.09, nx ? 1.02 : 0.13, lip, 0, 0);
        if(lid){
          const trim=(t,y0,width,depth,height,c)=>caps.box(x+.5+nx*.494+ny*t,y0,y+.5+ny*.494+nx*t,nx?depth:width,height,nx?width:depth,c);
          for(const sign of [-1,1])trim(sign*.453,h+.032,.095,.16,.057,'#cca052');
          if(ny===1) {
            trim(0,.04,.99,.11,.136,'#444242');
            trim(.32,.19,.052,.098,h-.3,'#9a9178');
            trim(.21,.81,.239,.133,.064,'#c7be9e');
          }
        }
        // Recessed service joints, end posts and flashing. All static pieces
        // are batched with the wall. Keep the opening and sight lines clear.
        const lead = u0 + (nx ? x : y);
        if (low<.05 && h>1.25 && lead%4===0) {
          const faceX=x+.5+nx*.51, faceY=y+.5+ny*.51;
          const post=(bottom,len,width,depth,color)=>caps.box(faceX,bottom,faceY,nx?depth:width,len,nx?width:depth,color,0,0);
          const width=id===MAT.BRICK?.24:id===MAT.SHEET?.095:.155;
          post(.02,h-.03,width,.11,id===MAT.BRICK?'#69483c':id===MAT.PLYWOOD?'#574231':'#38434b');
          post(.03,.27,width+.07,.15,'#272e34');
          post(h-.34,.29,width+.065,.147,enamel);
          post(h-.19,.055,width+.07,.16,brass);
          post(h+.002,.032,width+.062,.18,'#77838b');
        }
        const under = z === 0 && outdoors ? surfaceAt(map, x + 0.5 + nx, y + 0.5 + ny, z) : '';
        // Service downpipes and weathered intake grilles on long exterior runs.
        if ((under==='snow'||under==='road') && low<.05 && h>1.5 && lead%4===2) {
          const panel=(along,up,depth,width,height,tint)=>{
            const px=x+.5+nx*(.5+depth/2)+ny*along,py=y+.5+ny*(.5+depth/2)+nx*along;
            caps.box(px,up,py,nx?depth:width,height,nx?width:depth,tint);
          };
          const detail=hash(x+16,y-12);
          if(detail<.32) {
            panel(-.26,.12,.11,.092,h-.17,'#475258');
            for(const v of [.24,h-.52])panel(-.26,v,.134,.142,.059,'#9b8d74');
            panel(-.26,.051,.176,.139,.141,'#343c41');
          } else if(detail>.69) {
            panel(0,.96,.058,.73,.44,'#222b30');
            for(let i=0;i<4;i++)panel(0,1+i*.102,.082,.68,.041,'#7b8988');
            panel(0,1.4,.13,.78,.047,brass);
          }
        }
        // Short uneven snow caps on exposed masonry, batched with existing trim.
        if (!thawed(map) && (under === 'snow' || under === 'road') && hash(x+ny,y+nx) > .42) {
          const len = .33 + .63 * hash(x+19,y+7);
          caps.box(x+.5+nx*.42,h+.009,y+.5+ny*.42,nx ? .21 : len,.038,nx?len:.21,'#a2bbd0',0,0);
        }
        if (!thawed(map) && (under === 'snow' || under === 'road') && ny > 0) for (let k = 0; k < 5; k++) {
          const q = hash(x * 5 + k, y + 13); if (q < 0.45) continue;
          const len = 0.08 + (q - 0.45) * 0.55; caps.box(x + (k + 0.5) / 5, h - 0.05 - len, y + 1.035, 0.035, len, 0.035, '#d6e8f5', 0.78, -0.2);
        }
      }
      const p = (q, yy) => [q[0], yy, q[1]];
      faces.quad(p(a, low), p(b, low), p(b, h), p(a, h), [nx, 0, ny], [[u0 / 2, low / 2], [(u0 + 1) / 2, low / 2], [(u0 + 1) / 2, h / 2], [u0 / 2, h / 2]], lid?paint.map(t=>t*.36):tint(low ? 0.6 : 0.1, k), lid?paint:tint(1, k));
    };
    side(0, 1, [x, y + 1], [x + 1, y + 1], x, 1);
    side(0, -1, [x + 1, y], [x, y], -x, 1);
    side(1, 0, [x + 1, y + 1], [x + 1, y], -y, 0.92);
    side(-1, 0, [x, y], [x, y + 1], y, 0.92);
  }
  return [faces, caps, tops];
}

/** One tile of the rim: snow on top, following the ridge, and bare rock wherever it drops away. */
function crag(map, z, x, y, faces, caps, cap) {
  const h = (a, b) => ridge(map, a, b), rock = (a, b) => { const f = map.floors[z]; return a < 0 || b < 0 || a >= f.w || b >= f.h || f.walls.cells[b * f.w + a] === MAT.ROCK; };
  const base = caps.p.length / 3;
  for (const [a, b] of [[x, y + 1], [x + 1, y + 1], [x + 1, y], [x, y]]) {
    const nx = (h(a - 1, b) - h(a + 1, b)) * 0.5, nz = (h(a, b - 1) - h(a, b + 1)) * 0.5, l = Math.hypot(nx, 1, nz);
    caps.p.push(a, h(a, b), b); caps.n.push(nx / l, 1 / l, nz / l); caps.c.push(...cap); caps.uv.push(0, 0);
  }
  caps.i.push(base, base + 1, base + 2, base, base + 2, base + 3);
  for (const [nx, ny, a, b, k] of [[0, 1, [x, y + 1], [x + 1, y + 1], 1], [0, -1, [x + 1, y], [x, y], 1], [1, 0, [x + 1, y + 1], [x + 1, y], 0.9], [-1, 0, [x, y], [x, y + 1], 0.9]]) {
    if (rock(x + nx, y + ny)) continue;
    // Two bands, the lower one stepping out, so the face has a ledge that catches the light.
    const out = (q, d) => [q[0] + nx * d, q[1] + ny * d], u = nx ? y : x, ha = h(...a), hb = h(...b), step = (q) => 0.03 + Math.max(0, hash(q[0] + 9, q[1] + 2) - 0.55) * 0.62, m = (q) => 0.3 + hash(q[0] + 3, q[1] + 8) * 0.42;
    const A = out(a, step(a)), B = out(b, step(b)), ya = ha * m(a), yb = hb * m(b);
    faces.quad([A[0], 0, A[1]], [B[0], 0, B[1]], [B[0], yb, B[1]], [A[0], ya, A[1]], [nx, 0.15, ny], [[u / 2, 0], [(u + 1) / 2, 0], [(u + 1) / 2, yb / 2], [u / 2, ya / 2]], [0.5 * k, 0.5 * k, 0.52 * k], [0.95 * k, 0.95 * k, k]);
    caps.quad([A[0], ya, A[1]], [B[0], yb, B[1]], [b[0], yb + 0.05, b[1]], [a[0], ya + 0.05, a[1]], [nx * 0.3, 1, ny * 0.3], [[0, 0], [0, 0], [0, 0], [0, 0]], cap);
    faces.quad([a[0], ya, a[1]], [b[0], yb, b[1]], [b[0], hb, b[1]], [a[0], ha, a[1]], [nx, 0, ny], [[u / 2, ya / 2], [(u + 1) / 2, yb / 2], [(u + 1) / 2, hb / 2], [u / 2, ha / 2]], [0.7 * k, 0.7 * k, 0.74 * k], [1.05 * k, 1.05 * k, 1.1 * k]);
  }
}

/** A rail along every drop, except where a wall already stands. */
function railings(map, z, b) {
  const f = map.floors[z];
  const deck = (x, y) => (x < 0 || y < 0 || x >= f.w || y >= f.h ? DECK.NONE : f.deck[y * f.w + x]);
  for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) {
    if (deck(x, y) === DECK.NONE || isSolid(f.walls.cells[y * f.w + x])) continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      if (deck(x + dx, y + dy) !== DECK.NONE) continue;
      const cx = x + 0.5 + dx * 0.48, cy = y + 0.5 + dy * 0.48, w = dx ? 0.06 : 1, d = dx ? 1 : 0.06;
      b.box(cx, 0.86, cy, w, 0.06, d, '#8c97a3', 0, 0); b.box(cx, 0.44, cy, w, 0.04, d, '#6d7783', 0, 0);
      b.box(cx - (dx ? 0 : 0.48), 0, cy - (dx ? 0.48 : 0), 0.06, 0.9, 0.06, '#6d7783', 0, 0);
      b.box(cx, -0.3, cy, dx ? 0.05 : 1, 0.3, dx ? 1 : 0.05, '#3a4048', 0, 0);
    }
  }
}

// ---------------------------------------------------------------------------
// Things standing about
// ---------------------------------------------------------------------------

const DRUM = new THREE.CylinderGeometry(0.5, 0.5, 1, 10);

function furnish(map, z, { props, glass, fence, wild }) {
  const f = map.floors[z];
  const at = (x, y) => (x < 0 || y < 0 || x >= f.w || y >= f.h ? MAT.ROCK : f.walls.cells[y * f.w + x]);
  const boxes = new Map(map.containers.filter((c) => c.z === z).map((c) => [`${Math.floor(c.x)},${Math.floor(c.y)}`, c]));
  const taken = new Set();
  for (const m of map.marks) if ((m.z || 0) === z) { landmark(props, m, !thawed(map)); for (let y = m.y; y < m.y + m.h; y++) for (let x = m.x; x < m.x + m.w; x++) taken.add(y * f.w + x); }
  for(const item of map.fittings||[]) if(item.z===z) {
    if(item.venue==='cinema') cinemaSeats(props,item);
    else fitting(props,item,map.id);
    for(let j=item.y;j<item.y+item.h;j++)for(let i=item.x;i<item.x+item.w;i++)taken.add(j*f.w+i);
  }
  const wallish = (m) => WALLS.includes(m) || m === MAT.GLASS;

  for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) {
    if (taken.has(y * f.w + x)) continue;
    const m = at(x, y), cx = x + 0.5, cy = y + 0.5, r = hash(x, y), r2 = hash(y + 9, x + 3);
    const d = f.deck[y * f.w + x];
    if (d === DECK.STAIR_UP) stairs(props, x, y);
    if (d === DECK.STAIR_DOWN) stairhead(props, x, y);

    const c = boxes.get(`${x},${y}`);
    if (c) { container(props, c, facing(at, x, y)); continue; }

    if (m === MAT.TREE) {
      if (['snow', 'road', 'rock'].includes(surfaceAt(map, cx, cy, z))) wild.tree(cx, cy, 0);
      else pillar(props, cx, cy);
    } else if (m === MAT.GLASS) {
      const across = wallish(at(x - 1, y)) || wallish(at(x + 1, y));
      const base = map.light === 'dark' ? '#3a4048' : '#8d8f94';
      props.box(cx, 0, cy, 1, 0.75, 1, base);
      props.box(cx, WALL_H - 0.12, cy, across ? 1 : 0.24, 0.12, across ? 0.24 : 1, '#3b424b');
      props.box(across ? x + 0.03 : cx, 0.75, across ? cy : y + 0.03, 0.06, WALL_H - 0.75, 0.06, '#3b424b', 0, 0);
      // Recessed transom, stone sill and bronze drip edge.
      const frame=(h,depth,t,c)=>props.box(cx,h,cy,across?1:depth,t,across?depth:1,c,0,.1);
      frame(.74,1.08,.065,'#b1ac9f');
      frame(.805,.16,.035,'#62574a');
      frame(WALL_H-.43,.08,.047,'#354247');
      frame(WALL_H-.17,.29,.05,'#93785a');
      glass.box(cx, 0.75, cy, across ? 1 : 0.05, WALL_H - 0.87, across ? 0.05 : 1, '#a8d8ee', 0, 0);
    } else if (m === MAT.FENCE) {
      props.box(cx,0,cy,.086,2,.086,'#4e5a59');
      props.box(cx,0,cy,.21,.23,.21,'#6d6c5d');
      props.box(cx,1.86,cy,.121,.16,.121,'#b6884c');
      if((x+3*y)%5===0)props.box(cx,1.63,cy,.095,.18,.095,'#daac56');
      for (const [dx, dy] of [[1, 0], [0, 1]]) {
        const n = at(x + dx, y + dy);
        if (!isSolid(n) || n === MAT.TREE || n === MAT.VOID) continue;
        const a = [cx, 0, cy], e = [cx + dx, 0, cy + dy], nrm = [dy, 0, dx], col = [0.8, 0.85, 0.9];
        fence.quad(a, e, [e[0], 1.95, e[2]], [a[0], 1.95, a[2]], nrm, [[0, 0], [1, 0], [1, 2], [0, 2]], col);
        props.limb([cx, 1.95, cy], [cx + dx, 1.95, cy + dy], 0.05, '#77828d');
      }
    } else if (m === MAT.LOW) clutter(props, map, x, y, z, r, r2, at);
  }
  const busy = new Set(taken); for (const c of map.containers) if (c.z === z) busy.add(Math.floor(c.y) * f.w + Math.floor(c.x));
  dress(map, z, props, { busy });
}

/** A steel flight up through the ceiling, with a worn yellow edge on every tread. */
function stairs(b, x, y) {
  const n = 9, top = FLOOR_H - 0.06;
  for (let k = 0; k < n; k++) {
    const h = top * (k + 1) / n, px = x + (k + 0.5) / n;
    b.box(px, h - 0.05, y + 0.5, 1 / n + 0.05, 0.05, 0.8, '#98a2ab', 0, 0); b.box(px - 0.5 / n, h - 0.045, y + 0.5, 0.025, 0.05, 0.8, '#c59a35', 0, 0);
  }
  for (const z of [0.07, 0.93]) {
    b.limb([x, 0.02, y + z], [x + 1, top, y + z], 0.05, '#3a4149', 0.12);
    b.limb([x, 0.85, y + z], [x + 0.62, 0.85 + top * 0.62, y + z], 0.045, '#c59a35');
    for (const k of [0.02, 0.32, 0.6]) b.limb([x + k, top * k, y + z], [x + k, 0.85 + top * k, y + z], 0.04, '#3a4149');
  }
}

/** The same flight from above: treads going down into the dark, and a rail round three sides. */
function stairhead(b, x, y) {
  for (let k = 0; k < 7; k++) b.box(x + 1 - (k + 0.5) / 7, 0.012, y + 0.5, 0.115, 0.012, 0.8, ['#7c858d', '#666f77', '#50585f', '#3b4248', '#292e33', '#1a1e22', '#0e1013'][k], 0, 0);
  for (const z of [0.05, 0.95]) { b.box(x + 0.5, 0.86, y + z, 1, 0.05, 0.05, '#c59a35', 0, 0); for (const k of [0.04, 0.5, 0.96]) b.box(x + k, 0, y + z, 0.05, 0.88, 0.05, '#3a4149', 0, 0); }
}

/** The same tile indoors: thin enough to see round, solid enough to hide behind. */
function pillar(b, x, y) {
  b.box(x, 0, y, 0.62, 0.12, 0.62, '#4b525b'); b.box(x, 0.12, y, 0.4, WALL_H - 0.2, 0.12, '#9a4f35'); b.box(x, 0.12, y, 0.12, WALL_H - 0.2, 0.4, '#8a4630');
  for (const h of [0.5, 0.75]) b.box(x, h, y, 0.42, 0.1, 0.42, h === 0.5 ? '#d9b13c' : '#23262b', 0, 0);
  b.box(x, WALL_H - 0.1, y, 0.62, 0.1, 0.62, '#59626d');
}

/** Which way a thing against a wall should face: towards the open side. South if it can. */
function facing(at, x, y) {
  for (const [dx, dy, a] of [[0, 1, 0], [1, 0, Math.PI / 2], [-1, 0, -Math.PI / 2], [0, -1, Math.PI]]) if (!isSolid(at(x + dx, y + dy))) return a;
  return 0;
}

function clutter(b, map, x, y, z, r, r2, at) {
  if (counter(b,x,y,venue(map,zoneAt(map,x+.5,y+.5,z)),r)) return;
  const cx = x + 0.5, cy = y + 0.5, s = surfaceAt(map, cx, cy, z);
  if (s === 'wood') {
    table(b, x, y, r, r2, isSolid(at(x + 1, y)) || isSolid(at(x - 1, y)));
  } else if (s === 'tile') {
    b.box(cx, 0, cy, 1, 0.8, 1, '#aeb6ba'); b.box(cx, 0.8, cy, 1.02, 0.05, 1.02, '#d0d6d8');
    for(const h of [.18,.48]) {
      b.box(cx,h,cy+.502,.88,.26,.026,'#637e80');
      b.box(cx,h+.15,cy+.532,.27,.038,.036,'#c3bcaa');
    }
    if(r<=.6){
      b.box(cx-.063,.852,cy,.55,.025,.44,'#33403b',.12);
      b.box(cx-.068,.88,cy,.47,.01,.36,'#e7d5af',.12);
      b.box(cx-.08,.892,cy-.091,.33,.009,.044,'#a6623d',.12);
      b.box(cx+.282,.855,cy+.013,.034,.029,.36,'#ab6d28',-.21);
    }
    if (r > 0.6) b.box(cx, 0.85, cy, 0.4, 0.16, 0.3, '#7d868c', r * 3);
  } else if (r < 0.34) {
    drums(b, cx, cy);
  } else if (r > 0.62 && r2 < 0.75) {
    odds(b, cx, cy, Math.floor(hash(x + 5, y + 2) * 4), r2);
  } else {
    const wide = isSolid(at(x + 1, y)) || isSolid(at(x - 1, y));
    crate(b, cx, cy, r, r2, wide ? 0 : (r - 0.5) * 0.3);
  }
}

/** Chest-high things that are not crates. All fill the tile, because the tile is what stops you. */
function odds(b, x, y, which, r) {
  if (which === 0) {                                       // tyres
    for (const [dx, dy, n] of [[-0.22, -0.2, 4], [0.24, 0.04, 3], [-0.12, 0.28, 2]]) for (let k = 0; k < n; k++) {
      b.add(DRUM, matrixAt(x + dx + (k % 2) * 0.03, 0.1 + k * 0.19, y + dy, 0.54, 0.18, 0.54), k % 2 ? '#23262a' : '#2d3136', 0.3);
      b.add(DRUM, matrixAt(x + dx + (k % 2) * 0.03, 0.195 + k * 0.19, y + dy, 0.26, 0.015, 0.26), '#101215');
    }
  } else if (which === 1) {                                // sandbags
    for (let k = 0; k < 4; k++) for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) b.box(x + (i - 0.5) * 0.48 + (k % 2) * 0.03, k * 0.19, y + (j - 0.5) * 0.46, 0.46, 0.18, 0.42, ['#9b8a63', '#8a7a56', '#a8966e'][(k + i + j * 2) % 3], (hash(x + i, y + k) - 0.5) * 0.2, 0.4);
  } else if (which === 2) {                                // a generator
    b.box(x, 0, y, 0.92, 0.1, 0.8, '#22262b'); b.box(x, 0.1, y, 0.84, 0.56, 0.7, r > 0.4 ? '#c08a2c' : '#4d6b5a'); b.box(x - 0.1, 0.66, y, 0.5, 0.12, 0.5, '#33393f');
    for(const s of [-1,1]){
      b.box(x,.78,y+s*.32,.9,.052,.049,'#525957');
      for(const t of [-1,1])b.box(x+t*.425,.12,y+s*.32,.052,.67,.057,'#343837');
    }
    for(let k=-2;k<=2;k++)b.box(x-.1,.78,y+k*.081,.37,.022,.031,'#797e76');
    b.box(x+.274,.66,y+.126,.14,.031,.124,'#af4a26');
    b.box(x + 0.3, 0.66, y - 0.2, 0.09, 0.42, 0.09, '#5a5f66'); for (let k = 0; k < 4; k++) b.box(x - 0.22 + k * 0.12, 0.24, y + 0.355, 0.07, 0.28, 0.02, '#1b1e22', 0, 0);
  } else {                                                 // something under a tarpaulin
    const c = r > 0.5 ? '#3f6b86' : '#6d7348';
    b.box(x, 0, y, 0.98, 0.5, 0.94, c, 0, 0.5); b.box(x + 0.05, 0.5, y - 0.04, 0.7, 0.3, 0.64, c, 0.12, 0.35);
    for(const k of [-.23,.22]){
      b.box(x+k+.04,.802,y-.04,.057,.024,.68,'#c3a367',.12);
      b.box(x+k+.04,.826,y+.06,.084,.019,.091,'#2d3534',.12);
    }
    b.box(x+.052,.801,y-.09,.204,.019,.17,'#bbac8f',.12);
    for (const k of [-0.28, 0.3]) b.box(x + k, 0.02, y, 0.04, 0.52, 0.98, '#d8cfae', 0, 0);
  }
}
