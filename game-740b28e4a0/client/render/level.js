import {streetLife} from './streetLife.js';
import { express } from './express.js';
import {gateLight} from './hawksgate.js';
import {approach,atEntrance} from './outlands.js';
import {roadSurface} from './roadLayout.js';
import { returnLight } from './wallLight.js';
import {traceProps} from './leftBehind.js';
import {exitFurniture} from './exitFurniture.js';
import {roadBed,crossingBallast} from './laneWear.js';
import { personalSites, buildPersonal } from './personalSites.js';
import { dispatchRadio } from './dispatchRadio.js';
import { relayStations } from '../../shared/world/dispatchRelays.js';
import {coverModel} from './arrivalCover.js';
import {materialSteps} from './materials.js';
import {fitDeposit} from './roofDeposits.js';
import {industrial} from './construction.js';
import {deskVariant} from './workshopProps.js';
import {trafficPlan} from './trafficPlan.js';
import {boards} from './districtDetails.js';
import {refit,furniture,monument,containerSkins} from './specimen.js';
import {gateAssembly} from './dockNine.js';
import {cargo,bridgeTop,seatFreightStock} from './railPort.js';
import {horizon} from './valley.js';
import {lanternDetail} from './lantern.js';
import {vehicle,signage,dockSignage,streetFurniture,crossingCanopies} from './crossingKit.js';
import {inGallery,galleryDeck,galleryRails} from './gallery.js';
import {equipment,lanternRink,exitBoard} from './outdoors.js';
import {lift} from './grade.js';
import {heightAt} from '../../shared/world/maps/grades.js';
import {bakeReturn} from './colourReturn.js';
import {snowShoulders} from './roadSnow.js';
import {structures,scarTree} from './works.js';
import {treeAt} from '../../shared/world/boughs.js';
import {sections,elevation} from './architecture.js';
import { spotlights,spotlightHead,poolMap } from './spotlights.js';
import { hardware, wireLights, updateControls } from './controls.js';

import {bankField} from './bankReflection.js';
import {containerStyles} from './containerStyles.js';
import {outerProps} from "./expedition.js";
import { bandAt } from '../../shared/world/border.js';
import { flights } from '../../shared/world/flights.js';
import { stairFlight } from './steps.js';
import { roomData, equipmentPaint } from './roomDay.js';
import { finishCode } from './interiors.js';
import { counter } from './trades.js';
import { venue } from './venues.js';
import { auditorium, cinemaSeats } from './aurora.js';
import { districts } from './finish.js';
import { boundary, dangerRim } from './horizon.js';
import { country, hasRiver, ridge } from './country.js';
import { shoreline, inPit, roundQuarryDeck } from './perimeter.js';
import { staticContacts } from './staticContacts.js';
import { fitting } from './fittings.js';
import {hotelFixture,hotelThresholds} from './hotelFinish.js';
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
import { wireFinish } from './wireFinish.js';
import { detailWindow, paintFloor, fenceTexture, detailTexture, cloudTexture } from './paint.js';
import { landmark, MARK_LIGHT } from './marks.js';
import { tramHall, depotFloor } from './tramDepot.js';
import { buildings, roof } from './roofs.js';
import { ventStains } from './roofRunoff.js';
import { dress, crate, drums, table } from './rooms.js';
import { Wild, undergrowth, drifts, banked } from './wild.js';
import { MAT, isSolid, isOpaque } from '../../shared/sim/materials.js';
import { DECK } from '../../shared/sim/deck.js';
import { lineOfSight } from '../../shared/sim/grid.js';
import { indoors, surfaceAt, SURFACES, zoneAt } from '../../shared/world/floors.js';
import { mapFixtures, buildFixture } from './mapFixtures.js';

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
export function buildLevel(map, exits = map.extracts, mobile = false) {
  const steps=levelSteps(map,exits,mobile);
  let step;
  do { step=steps.next(); } while(!step.done);
  return step.value;
}

export function* levelSteps(map, exits = map.extracts, mobile = false) {
  if(!U.uMat.value)yield* materialSteps();
  readyMaterials();
  shared ||= { fence: wireFinish(fenceTexture()), detail: detailTexture(), cloud: cloudTexture() };
  U.uCloud.value = shared.cloud;
  U.uDetail.value = shared.detail;
  U.uSize.value.set(map.w, map.h);
  U.uWindow.value.set(0,0,map.w,map.h);

  const root = new THREE.Group();
  const disposables = [], canopies = [];
  const bare = thawed(map);
  U.uRegionID.value=['','checkpoint','freight','mill','blackpine','resort','quarry','relay','tunnels','garrison','tram','mall'].indexOf(map.id);
  U.uTerrain.value = bare ? (['quarry','freight'].includes(map.id) ? 2 : 1) : 0;
  const level = { bare, map, root, personal:new Map(), floors: [], lanterns: [], mood: MOOD[map.light] || MOOD.dusk };

  const lines=detailWindow(level.floors,mobile);
  level.centreLines=lines.centre;
  disposables.push(lines.tex);
  let complete=false;
  try {
    for(const [z,f] of map.floors.entries()){
      yield 'Lighting floor '+(z+1);
      const lanterns = placeLanterns(map, z, exits);
      const spots=z?[]:spotlights(map);
      lanterns.push(...spots);
      lanterns.push(...mapFixtures(map,z,lanterns));
      wireLights(map,z,lanterns);
      const lamp = { value: bakeLight(map, z, lanterns, level.mood) };
      const dim = { value: 1 };
      const opts = { lamp, dim };
      if(!z && map.light!=='dark' && hasRiver(map.id))opts.banks={value:null};
      const group = new THREE.Group();
      const edge = new THREE.Group();          // railings follow the gallery supporting them
      group.position.y = edge.position.y = z * FLOOR_H;
      root.add(group, edge);
      disposables.push(lamp.value);

      const mesh = (b, mat, { cast = true, receive = true, into = group } = {}) => {
        if (b.empty) return null;
        lift(map,b);
        if(map.land && b.i.length>48000){
          for(const geo of sectorMeshes(b,48)){
            const part=new THREE.Mesh(geo,mat);part.castShadow=cast;part.receiveShadow=receive;
            part.matrixAutoUpdate=false;into.add(part);disposables.push(geo);
          }
          disposables.push(mat);
          return null;
        }
        const m = new THREE.Mesh(b.build(), mat);
        m.castShadow = cast; m.receiveShadow = receive;
        m.matrixAutoUpdate = false;
        into.add(m);
        disposables.push(m.geometry, mat);
        return m;
      };
      const skin = (o = {}, s = {}) => surface(matte(o), { ...opts, ...s });

      yield 'Laying floors';
      const tex = paintFloor(map, z, exits), ground = groundMaps(map, z);
      const tile=ground.base.value, room=roomData(map,z,tile.image.data);
      tile.format=THREE.RGBAFormat;
      tile.image.data=room.data;
      const refreshDoors=changed=>{ if(room.update(changed))tile.needsUpdate=true; };
      // One extra single-channel atlas on outdoor ground only. Every lamp
      // shares the sunset uniform, even in districts with dozens of fixtures.
      if(spots.length){
        const pool=poolMap(map,spots);
        const lit=new THREE.DataTexture(pool.data,pool.width,pool.height,THREE.RedFormat);
        lit.minFilter=lit.magFilter=THREE.LinearFilter;
        lit.needsUpdate=true;disposables.push(lit);
        ground.pool={value:lit};
        level.refreshSpots=()=>{pool.refresh();lit.needsUpdate=true;};
      }
      ground.lines={value:lines.tex};
      ground.region={value:lines.region};
      ground.storey={value:z};
      snowShoulders(map,z,ground.snow.value);
      bakeReturn(map,z,ground.snow.value);
      disposables.push(tex, ground.base.value, ground.snow.value);
      const deck=deckGeometry(map,z), finish=skin({map:tex},{ground,glint:!bare&&!z&&map.light!=='dark'});
      if(deck.roadJoin)finish.defines.ROAD_JOIN=1;
      mesh(deck,finish,{cast:z>0});

      for (const id of WALLS) {
        yield 'Building walls';
        const [faces, caps, tops] = wallGeometry(map, z, id);
        mesh(tops, skin({}, { layer: LAYER.sheet }));
        mesh(faces, skin({}, { layer: WALL_LAYER[id] }));
        mesh(caps, skin({}, !bare && id === MAT.ROCK && map.light !== 'dark' ? { glint: true } : { grime: true }));
      }
      const props = new Builder(), glass = new Builder(), fence = new Builder(), rails = new Builder(), snow = new Builder(), wild = new Wild(bare), outdoors = !f.basement && map.light !== 'dark';
      wild.valley=['checkpoint','freight'].includes(map.id);
      wild.garrison=map.id==='garrison';
      if(!z&&map.id==='freight'){
        gateAssembly(mesh,skin,level);
        const top=new Builder();bridgeTop(top);
        level.bridgeTop=mesh(top,skin({},{grime:true,roof:6}));level.bridgeTop.visible=false;
        // Only the dock number stays fixed. The building signs lift with their roofs.
        dockSignage(props,mesh,skin,disposables,[
          ['DRY DOCK   9',202,15.89,39.94,10.6,1.53,'#252f30'],
        ]);
      }
      if(!z&&boards[map.id])signage(props,mesh,skin,disposables,boards[map.id]);
      const contacts=staticContacts(f,tex.image.width);
      yield* furnish(map, z, { props, glass, fence, wild, contacts });
      contacts.paint(tex.image);
      if(map.land?.entries){
        for(const site of personalSites(map).values())if(site.box.z===z){
          const part=buildPersonal(props,site);
          level.personal.set(site.box.id,mesh(part,skin({}, {grime:true})));
        }
        for(const r of relayStations(map).values())if(r.z===z)dispatchRadio(props,r);
      }
      if(!z)for(const q of map.land?.cover||[])coverModel(props,q);
      if(!z)level.rail=express(map,props,mesh,skin,group,disposables);
      if(map.id==='mall'){
        lanternDetail(props,z);
        if(!z)signage(props,mesh,skin,disposables,[['LANTERN   ARCADES',110,.12,31.65,13,1.2,'#294c49'],['ARCADE  HALT',110,.09,15.8,8,.82,'#324444']],false);
      }
      if(z&&map.land?.trams)depotFloor(props,map,z);
      if(!z&&map.land?.trams){
        tramHall(props,map);
        signage(props,mesh,skin,disposables,map.land.trams.map(t=>['TRAM  '+t.n,t.x+t.w/2,.14,t.y+t.h+.16,2.3,.42,'#5e2a25']),false);
      }
      if(map.id==='blackpine'&&z===1&&map.land?.entries){
        const bearing=kind=>{
          const q=map.marks.find(m=>m.kind===kind);
          const dir=Math.atan2(q.x+q.w/2-55.5,28.5-q.y-q.h/2);
          return String(Math.round(dir*180/Math.PI+360)%360).padStart(3,'0')+'°';
        };
        signage(props,mesh,skin,disposables,[
          [bearing('windfall')+'   WINDTHROW     /     '+bearing('hide')+'   DEER BLIND',55.5,1.03,24.94,5.6,.68,'#304535']
        ]);
      }
      if(!z&&map.id==='tunnels'&&map.land?.entries)signage(props,mesh,skin,disposables,[
        ['M 04   /   LOWER DRIFT',163,2.01,50.96,3.72,.65,'#21544e']
      ]);
      yield 'Assembling streets';
      if(!z&&map.id==='checkpoint'){
        auditorium(props,mesh,skin,disposables);
        exitBoard(props,mesh,skin,disposables);
        signage(props,mesh,skin,disposables);
        for(const {b,covers,signs} of crossingCanopies()){
          const lid={value:1}, canopy=new THREE.Group();
          group.add(canopy);
          const mount=(part,mat,options)=>mesh(part,mat,{...options,into:canopy});
          const finish=o=>skin(o,{grime:true,roof:6,lid});
          if(signs)signage(b,mount,finish,disposables,signs);
          mount(b,finish());
          canopies.push({covers,lid,group:canopy});
        }
      }
      if(!z&&map.id==='resort')lanternRink(props);
      if(!z){
        yield 'Building structures';
        const span=structures(map);
        if(opts.banks){
          opts.banks.value=bankField(map,lift(map,span));
          disposables.push(opts.banks.value);
        }
        if(!span.empty)mesh(span,skin({},{grime:true,roof:6}));
      }
      if(map.id!=='freight')drifts(map, z, snow, bare ? (['quarry','freight'].includes(map.id)?'#98644a':'#788153') : outdoors ? '#cbd7e3' : '#5a5f69', wild);
      const sectors=(b,mat,cast=true)=>{
        // Open surfaces such as a snow crest have no back wall. Include
        // their lit face in the light's depth pass as well.
        if(cast)mat.shadowSide=THREE.DoubleSide;
        for(const g of sectorMeshes(lift(map,b))){
          const part=new THREE.Mesh(g,mat);
          part.castShadow=cast; part.receiveShadow=true;
          part.matrixAutoUpdate=false;
          group.add(part);
          disposables.push(g);
        }
        disposables.push(mat);
      };
      if (z === 0) {
        yield 'Shaping terrain';
        const land = new Builder();
        const {sheet:terrain,afloat,shorelineWater}=country(map,wild,hash,land);
        yield 'Preparing ground cover';
        const terrainSkin=skin({}, { country: !outdoors?3:hasRiver(map.id,map.land)?2:1, glint:!bare&&outdoors });
        if(terrain.approach)terrainSkin.defines.APPROACH=1;
        sectors(terrain,terrainSkin,false);
        if(map.id==='checkpoint'){
          const distant=new Builder();horizon(distant,wild,land);
          const valleySkin=skin();
          valleySkin.defines.EXTERIOR=1;
          sectors(distant,valleySkin);
        }
        yield 'Preparing shoreline';
        shoreline(map,land,wild,props,hash,shorelineWater);
        boundary(map,props,land,mesh,skin,disposables,hash,afloat);
        if(!land.empty){
          const surround=skin({}, {grime:true});
          if(outdoors)surround.defines.EXTERIOR=1;
          sectors(land,surround);
        }
        if (outdoors) {
          undergrowth(map,wild);
          for(const [key,bed] of wild.beds){
            if(!['grass','juniper','thicket'].includes(bed.kind))continue;
            bed.at=bed.at.filter(([m])=>!atEntrance(map,m.elements[12],m.elements[14]));
            if(!bed.at.length)wild.beds.delete(key);
          }
          if(!bare)banked(map,snow);
        }
      }
      if(!snow.empty){
        const cover=skin({}, {glint:!bare && outdoors,bank:bare});
        if(!bare&&outdoors)cover.defines.POWDER=1;
        sectors(snow,cover);
      }
      if(map.land?.heights)for(const bed of wild.beds.values())for(const [m] of bed.at){
        const e=m.elements;e[13]+=heightAt(map,e[12],e[14]);
      }
      yield 'Planting the landscape';
      wild.build(group, opts, disposables);
      yield 'Fitting doors and fixtures';
      const moving=hardware(map,z,props,group,skin,disposables);
      if(!z)level.street=streetLife(map,props,group,skin,moving,disposables,mobile);
      for(const m of moving)m.mesh.position.y+=heightAt(map,m.mesh.position.x,m.mesh.position.z);
      // Separate powered glass from opaque housings. One shared draw per
      // floor. UV.x is the photocell flag, UV.y is the per-circuit supply.
      const lenses = new Builder();
      for (const l of lanterns) {
        if (!l.fixture) { lantern(props, l, map.id); continue; }
        const start=lenses.uv.length/2;
        buildFixture(props,l,lenses);
        l.lensStart=start;
        l.lensEnd=lenses.uv.length/2;
        for(let i=start;i<l.lensEnd;i++){
          lenses.uv[2*i]=Number(!!l.exterior);
          lenses.uv[2*i+1]=1;
        }
      }
      let lampGlass;
      if (!lenses.empty) {
        const geo=lift(map,lenses).build(), mat=skin();
        mat.defines.FIXTURE_GLASS=1;
        const part=new THREE.Mesh(geo,mat);
        part.matrixAutoUpdate=false;
        group.add(part);
        disposables.push(geo,mat);
        lampGlass=geo.attributes.uv;
      }
      yield 'Fitting equipment';
      if(!props.empty) sectors(props,skin({}, {grime:true,opens:true}));
      if (outdoors) { const roof = new THREE.Mesh(roofGeometry(map, z), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide })); roof.castShadow = true; group.add(roof); disposables.push(roof.geometry, roof.material); }
      if (!glass.empty) {
        const glazing=skin({ transparent: true, opacity: 0.3, depthWrite: false });
        glazing.defines.WINDOW_GLASS=1;
        mesh(glass, glazing, { cast: false });
      }
      mesh(fence, skin({ map: shared.fence, transparent: true, alphaTest: 0.35, side: THREE.DoubleSide }));
      const glowing = halos(lanterns.map(l=>({...l,up:(l.up||0)+heightAt(map,l.x,l.y)}))); group.add(glowing); disposables.push(glowing.geometry);
      if (z > 0 && !f.basement) { railings(map, z, rails); mesh(rails, skin({}, { grime: true }), { into: edge }); }

      level.floors.push({ refreshDoors, hardware:moving, animating:new Set(), mood:level.mood, glowing, lampGlass, chartPaint:tex.image, group, edge, dim, lamp, lanterns });
      level.lanterns.push(...lanterns);
    }

    level.controls=(dt,me)=>{updateControls(level,dt,bakeLight);level.street?.(dt,me);};

    // Roofs. One shutter each: 1 is on, 0 is lifted off because you are under it.
    const plan = map.light === 'dark' ? { list: [], which: null } : buildings(map); level.vents = [];
    const roofs=[],roofSound=new Uint8Array(map.w*map.h);
    let storey=0;
    for(const q of sections(map,plan)){
      yield 'Fitting roofs';
      const { skin, bits, vents, steel, facade, panes, sign, deposit } = elevation(map,q,roof(map, q, plan.which)), lid = { value: 1 }, lamp = level.floors[0].lamp, group = new THREE.Group();
      if(sign){
        // Shop names lift with their parent. A passing actor can still open
        // the cutaway through the sign and its mounting board.
        const mount=(panel,material)=>{
          const m=new THREE.Mesh(lift(map,panel).build(),material);
          m.castShadow=m.receiveShadow=true;
          m.matrixAutoUpdate=false;group.add(m);disposables.push(m.geometry,material);
        };
        signage(bits,mount,o=>surface(matte(o),{lamp,lid,roof:3,grime:true}),disposables,[sign]);
      }
      ventStains(skin,vents);
      level.vents.push(...vents.map(([x,h,y]) => [x,h+heightAt(map,x,y),y,lid]));
      for (const [b, o] of [[skin, { roof: steel ? 2 : 1 }], [bits, { grime: true, roof: 3 }], [facade,{grime:true,roof:facade?.plated ? 3 : 4}], [panes,{grime:true,roof:5}]]) { if(!b||b.empty)continue;
        const dry=b.i.length;
        if(b.frozen)for(const index of b.frozen)b.i.push(index);
        // Roof facades use the light of the occupied storey behind the pane.
        const storey=o.roof===5 ? q.count-1 : 0;
        const m = new THREE.Mesh(lift(map,b).build(), surface(matte(), { lamp:level.floors[storey]?.lamp||lamp, lid, ...o }));
        if(b.frozen)(level.frozenRoofs??=[]).push({geo:m.geometry,dry,ranges:b.iceRanges});
        m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; group.add(m); disposables.push(m.geometry, m.material); }
      if(deposit){
        const material=surface(matte(),{lamp,lid,roof:3,grime:true});
        const {mesh,settle}=fitDeposit(map,deposit,material);
        group.add(mesh);
        disposables.push(mesh.geometry,material);
        (level.roofDeposits??=[]).push(settle);
      }
      for(const i of q.tiles)roofSound[i]=steel?2:1;
      root.add(group); roofs.push({ id: q.id, lid, group });
    }
    roofs.push(...canopies);
    // The offline survey can isolate one deck without changing raid visibility.
    level.surveyFloor = z => {
      if(level.bridgeTop)level.bridgeTop.visible=z===null;
      for(const r of roofs)r.group.visible=z===null;
      level.floors.forEach((f,i)=>{
        f.group.visible=i===(z??0)||(z===null&&i===1&&map.id==='tunnels');
        f.edge.visible=i===z||(z===null&&i===1&&map.id==='tunnels');
        f.glowing.visible=false;
      });
    };
    /** Lift the roof you are under, and put the others back. */
    let below=false;
    level.shelter = (x, y, dt) => {
      level.roofSound=null;
      if (below) return true;
      const under = plan.which && x>=0 && y>=0 && x<map.w && y<map.h ? plan.which[Math.floor(y) * map.w + Math.floor(x)] : 0;
      if(under){
        const i=Math.floor(y)*map.w+Math.floor(x),above=map.floors[storey+1];
        level.roofSound=above&&!above.basement&&above.deck[i]===DECK.SOLID?'storey':
          roofSound[i]===2?'steel':'shelter';
      }
      // Open-sided roofs follow the viewed actor without making the street indoors.
      for (const r of roofs) {
        const overhead = r.covers ? r.covers(x, y) : r.id === under;
        if(overhead&&r.covers&&!under)level.roofSound='canopy';
        const to = overhead ? 0 : 1;
        r.lid.value += Math.max(-dt * 4, Math.min(dt * 4, to - r.lid.value));
        r.group.visible = r.lid.value > 0.01;
      }
      for (const f of level.floors) f.edge.visible = (under > 0 || map.light==='dark'||map.id==='blackpine') && f.group.visible;
      return map.light === 'dark' || under > 0;
    };

    // Basement cutaway only. Outdoor views have a continuous textured surface.
    const beyond = new THREE.Mesh(new THREE.PlaneGeometry(map.w+200, map.h+200), new THREE.MeshBasicMaterial({ color: level.mood.back }));
    beyond.rotation.x = -Math.PI / 2; beyond.position.set(map.w / 2, -0.4, map.h / 2);
    root.add(beyond);
    disposables.push(beyond.geometry, beyond.material);

    /** Show what somebody standing on floor z should see. */
    level.standOn = (z) => {
      if(level.bridgeTop)level.bridgeTop.visible=false;
      storey=z;
      below = map.floors[z].basement;
      level.mood = below ? MOOD.dark : MOOD[map.light] || MOOD.dusk;
      beyond.visible = !!below;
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
    complete=true;
    return level;
  } finally {
    if(!complete)for(const d of disposables)d.dispose();
  }
}

// ---------------------------------------------------------------------------
// Light
// ---------------------------------------------------------------------------

/** Authored signals, desk lamps, vehicle lights and emergency markers. */
export function placeLanterns(map, z, exits) {
  const f = map.floors[z], out = [];
  const open = (x, y) => x > 0 && y > 0 && x < f.w && y < f.h && !isSolid(f.walls.cells[y * f.w + x]);
  const add = (x, y, colour, r, power, mount) => out.push({ x, y, z, colour, r, power, ...mount });

  if(!z&&map.id==='garrison')gateLight(add);
  // Pair sodium lamps with cooler service lights. Change only the existing
  // fixtures' colour, so the baked light atlas and placement stay the same.
  if(!z && map.id==='tunnels')for(let i=0;i<16;i++){
    const a=i*Math.PI/8;
    add(158.5+18*Math.cos(a),42.5+18*Math.sin(a),i%2?[.12,.79,.92]:[1,.56,.18],8,1.16,{mark:true,up:2.7});
  }
  if (!z && map.id==='checkpoint') for(const [x,y] of [[141,67],[169,67],[197,67]])
    out.push({x,y,z,colour:[1,.84,.57],r:6,power:.94,up:2.9,mark:true});
  for (const m of map.marks) {
    if ((m.z || 0) !== z) continue;
    const [colour, r, power, up] = MARK_LIGHT[m.kind];
    // This point lights the approach in the baked night atlas. It sits
    // outside the footprint, so it cannot double as a visible lamp.
    const vehicleLight=['lorry','coach','ambulance','gateLorry','fieldWard','surveyCoach'].includes(m.kind);
    out.push({ x: m.x + m.w / 2, y: m.y + m.h + 0.3, z, colour, r, power, up, vehicleLight, shaded: !vehicleLight, mark: true });
  }
  if(!z&&map.id==='checkpoint'){
    for(const x of [45.4,60.6])for(const y of [16,23,25])add(x,y,[1,.27,.13],4.6,.75,{mark:true,up:1.56});
    add(53,14.8,[.5,.69,1],7.6,1.17,{mark:true,up:1.76});
  }
  if(!z&&map.id==='resort')for(const x of [47,74])for(const y of [91,106])add(x,y,[.72,.86,1],14,1.7,{mark:true,up:5.6});
  // Only desks with a working lamp contribute a small baked pool.
  // Keep them out of the halo pass and out of game sight calculations.
  if(map.id==='resort'&&z<=1){
    if(!z)for(let x=69;x<84;x+=6){
      if(open(x,19))add(x+.5,19.41,[1,.555,.223],2.46,.94,{mark:true,up:1.44,shaded:true});
    }
    const order=new Map();
    for(const item of map.fittings)if(item.z===z){
      const index=order.get(item.venue)||0;
      order.set(item.venue,index+1);
      if(item.kind!=='desk'||!['hotel','upstairs'].includes(item.venue))continue;
      if(item.model){
        if(item.model==='guestDesk')add(item.x+item.w-.32,item.y+.32,[1,.68,.35],2.35,.62,{mark:true,up:1.36,shaded:true});
        continue;
      }
      if(deskVariant(item,index)===2)continue;
      add(item.x+.53,item.y+.35,[1,.68,.35],2.35,.62,{mark:true,up:1.08,shaded:true});
    }
  }
  // Inset guide lights at the walk-on end of each return flight.
  if(map.land?.returnRuns)for(const run of flights(map).list){
    if(!map.land.returnRuns[run.lo+':'+run.mid]||(z!==run.lo&&z!==run.hi))continue;
    const up=z===run.lo,u=up?-1.65:1.65;
    add(run.x+u*run.dx,run.y+u*run.dy,up?[1,.63,.25]:[.34,.84,.8],2.1,.5,{mark:true,up:.19,shaded:true});
  }
  // Mark both ends of a basement stair even where there is no room light.
  if (map.basement!=null && (z===0 || f.basement)) {
    for (let i=0;i<f.deck.length;i++) if (f.deck[i]===(z===0?DECK.STAIR_DOWN:DECK.STAIR_UP)) {
      add(i%f.w+.5, Math.floor(i/f.w)+.5, [.35,.82,.77], 4, .84, {emergency:true});
    }
  }
  for (const e of exits) if (e.z === z) add(e.x, e.y, e.require ? [1, 0.62, 0.2] : [0.32, 1, 0.55], 6, 0.8, {exit:e});
  return out;
}

/** What each tile is made of, and how much snow is on it. Under snow it is the frozen ground. */
export function groundCells(map,z) {
  const f = map.floors[z], surface = roadSurface(map,z), n = f.w * f.h, base = new Uint8Array(n), snow = new Uint8Array(n);
  for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) {
    const i = y * f.w + x, s = SURFACES[surface[i]];
    let k = s;
    if (s === 'snow') { snow[i] = 255; k = 'rock'; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) { const q = surface[(y + dy) * f.w + x + dx]; if (x + dx >= 0 && x + dx < f.w && SURFACES[q] === 'road') k = 'road'; } }
    // Thin breaks in the paving collect grit and weeds. Keep full
    // coverage for broad verges and untouched snow beyond the lane.
    if(s==='snow' && k==='road'){
      const road=i=>surface[i]===LAYER.road;
      const gap=(x>0&&x+1<f.w&&road(i-1)&&road(i+1))||(road(i-f.w)&&road(i+f.w));
      snow[i]=gap?99:223;
    }
    // It drifts in along the edges of the road, against anything standing there.
    else if (s === 'road' && map.light !== 'dark') snow[i] = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => { const m = f.walls.cells[(y + dy) * f.w + x + dx]; return m && m !== MAT.VOID && m !== MAT.FENCE; }) ? 105 : 40;
    base[i] = finishCode(map,z,x,y,LAYER[k]);
  }
  if(!z&&map.land?.entries)for(let i=0;i<n;i++){
    if(surface[i]===0&&(f.openAir[i]||!f.deck[i])&&atEntrance(map,i%f.w+.5,Math.floor(i/f.w)+.5)){
      base[i]=LAYER.road;snow[i]=40;
    }
  }
  return {base,snow};
}
function groundMaps(map,z) {
  const f=map.floors[z],{base,snow}=groundCells(map,z);
  roadBed(map,z,base,LAYER);
  crossingBallast(map,z,base,snow,LAYER);
  const tex = (d, filter, format=THREE.RedFormat) => { const t = new THREE.DataTexture(d, f.w, f.h, format); t.magFilter = t.minFilter = filter; t.needsUpdate = true; return { value: t }; };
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
  return lift(map,b).build();
}

/** Light per hand's width, with walls in the way. Alpha marks indoors, which stops snow. */
export function bakeLight(map, z, lanterns, mood, texture=null, dirty=null) {
  const f = map.floors[z], P = Math.min(LAMP_PX, Math.max(1, Math.floor((z ? 1024 : 1840) / Math.max(f.w, f.h))));
  // Two extra samples of context on either side of the two-pass wall bleed.
  let X=0,Y=0,W=f.w*P,H=f.h*P;
  if (dirty) {
    X=Math.max(0,Math.floor(Math.min(...dirty.map(l=>l.x-l.r))*P)-4);
    Y=Math.max(0,Math.floor(Math.min(...dirty.map(l=>l.y-l.r))*P)-4);
    W=Math.min(W,Math.ceil(Math.max(...dirty.map(l=>l.x+l.r))*P)+4)-X;
    H=Math.min(H,Math.ceil(Math.max(...dirty.map(l=>l.y+l.r))*P)+4)-Y;
  }
  const acc = new Float32Array(W * H * 3);
  const g = f.walls;
  const cover=(u,v)=>g.cells[Math.floor(v)*f.w+Math.floor(u)]===MAT.LOW;
  for (const l of lanterns) {
    if (l.off||l.spot) continue;
    returnLight(g,l,l.power*mood.lamp,acc,P,X,Y,W,H);
    const x0 = Math.max(0, Math.floor((l.x - l.r) * P - X)), x1 = Math.min(W - 1, Math.ceil((l.x + l.r) * P - X));
    const y0 = Math.max(0, Math.floor((l.y - l.r) * P - Y)), y1 = Math.min(H - 1, Math.ceil((l.y + l.r) * P - Y));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const wx = (X + x + 0.5) / P, wy = (Y + y + 0.5) / P, d = Math.hypot(wx - l.x, wy - l.y);
      if (d >= l.r || isOpaque(g.cells[Math.floor(wy) * f.w + Math.floor(wx)])) continue;
      if (!lineOfSight(g, l.x, l.y, wx, wy)) continue;
      const front = l.bracket ? ((l.x-wx)*l.bracket[0]+(l.y-wy)*l.bracket[1])/Math.max(.12,d) : 0;
      const fan = l.bracket ? .66+.61*Math.max(0,front) : 1;
      // A high street head throws a wide asymmetric oval down the lane.
      // Lower wall packs have a shorter forward lobe and a dim return.
      let flux=fan*(1-d/l.r)**2/(.55+d*.16);
      if(l.fixture) {
        const street=l.kind==='street', h=Math.max(1,l.up);
        const along=(wx-l.x)*(l.dx||0)+(wy-l.y)*(l.dy||0);
        const drop=Math.max(0,1-(d/l.r)**4);
        const cone=street ? 1+.56*along/(h+d) : l.bracket ? .52+.74*Math.max(0,front) : 1;
        // Centre the interior pool just ahead of the bracket. Wall
        // occlusion and the original cutoff still bound its footprint.
        const lateral=(wx-l.x)*(l.dy||0)-(wy-l.y)*(l.dx||0);
        const distance2=street ? d*d-.54*along*along : l.spread
          ? (along-l.throw)**2+lateral*lateral*l.spread : d*d;
        flux=cone*drop*drop / (1+distance2/(h*h*1.45))**1.5;
      }
      // Contact shade behind low cover. A knee-high object casts a
      // short shadow across the floor without blocking sight or AI.
      if(l.fixture&&d>.65&&l.up<2.4){
        const span=Math.min(.74,d*.27)/d;
        const sx=(l.x-wx)*span, sy=(l.y-wy)*span;
        if(!cover(wx,wy)){
          if(cover(wx+sx,wy+sy))flux*=.79;
          if(cover(wx+sx*.5,wy+sy*.5))flux*=.81;
        }
      }
      const k=flux*l.power*mood.lamp, i = (y * W + x) * 3;
      acc[i] += l.colour[0] * k; acc[i + 1] += l.colour[1] * k; acc[i + 2] += l.colour[2] * k;
    }
  }
  // Bleed two samples into the walls, so a lit room has lit walls.
  for (let pass = 0; pass < 2; pass++) {
    const src = acc.slice();
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      if (!isOpaque(g.cells[Math.floor((Y+y) / P) * f.w + Math.floor((X+x) / P)])) continue;
      for (let c = 0; c < 3; c++) { const i = (y * W + x) * 3 + c; acc[i] = Math.max(src[i], src[i - 3], src[i + 3], src[i - W * 3], src[i + W * 3]); }
    }
  }
  if (texture) {
    const {data,width,height}=texture.image;
    for (let y=Y?2:0; y<H-(Y+H<height?2:0); y++) for (let x=X?2:0; x<W-(X+W<width?2:0); x++) {
      const dst=((Y+y)*width+X+x)*4;
      for (let c=0;c<3;c++) data[dst+c]=Math.min(255,acc[(y*W+x)*3+c]*200);
    }
    texture.needsUpdate=true;
    return texture;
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
  // Preserve one slot per record so shaded desks cannot displace circuit indices.
  const at = [], tint = [], g = new THREE.BufferGeometry();
  for (const l of lanterns) { const exit = l.exit; at.push(exit ? l.x + exit.radius*.68 : l.x, exit ? .76 : l.up || .24, exit ? l.y - exit.radius*.61 : l.y); tint.push(l.colour[0], l.colour[1], l.colour[2], l.shaded ? 0 : exit ? 1.1 : l.fixture ? (l.kind==='street'?2.85:1.68)*Math.sqrt(l.power) : (l.mark ? 2.6 : 1.9) * l.power); }
  g.setAttribute('timed',new THREE.Float32BufferAttribute(lanterns.map(l=>l.spot||l.exterior?1:l.vehicleLight?.97:0),1));
  g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); g.setAttribute('tint', new THREE.Float32BufferAttribute(tint, 4));
  const m = new THREE.Points(g, haloMat ||= new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uStorm:U.uStorm,uTime: U.uTime, uScale: U.uScale, uVis: U.uVis, uWindow: U.uWindow },
    vertexShader: 'attribute float timed; uniform vec4 uStorm; attribute vec4 tint; uniform float uTime,uScale; uniform vec4 uWindow; uniform sampler2D uVis; varying vec3 vC; void main(){ vec4 w=modelMatrix*vec4(position,1.); vec2 v=texture2D(uVis,(w.xz-uWindow.xy)/uWindow.zw).rg; vC=step(.001,tint.a)*mix(1.,uStorm.w,timed)*tint.rgb*v.g*(.10+.34*v.r)*(1.-.035*(1.-timed)*(1.-sin(uTime*9.+w.x*3.)*sin(uTime*5.3+w.z))); vec4 p=viewMatrix*w; p.z+=.6; gl_Position=projectionMatrix*p; gl_PointSize=tint.a*uScale/-p.z; }',
    fragmentShader: 'varying vec3 vC; void main(){ float d=length(gl_PointCoord-.5)*2.; float a=max(0.,1.-d); gl_FragColor=vec4(vC*(a*a*.86+pow(a,7.)*1.6+.32*a*max(0.,1.-abs(gl_PointCoord.y-.5)*36.)),1.); }',
  }));
  m.renderOrder = 3; m.frustumCulled = false;
  return m;
}

function lantern(b, l, mapId) {
  if(l.spot)return spotlightHead(b,l);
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
  if (l.exit && exitFurniture(b,mapId,l.exit))return;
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
      // Protective cage and an inset retroreflective route marker.
      for(const u of [-1,1])for(const v of [-1,1])
        b.box(x+.111*u,.595,y+.111*v,.022,.221,.022,steel);
      b.box(x,.835,y,.185,.043,.185,signal,0,0);
      const lead=l.exit.id.length%3;
      for(let i=0;i<2+lead;i++) b.box(x,.177+i*.058,y+.075,.106,.023,.013,i%2?stripe:signal);
      if(kind==='gate') {
        for(let j=0;j<4;j++) b.box(x,.18+j*.29,y+.44,.11,.29,.11,j%2?'#e5ded1':'#ae4725');
      } else if(kind==='rail') {
        const railX=l.x+side*.68;
        b.box(railX,.016,l.y,.085,.06,2*radius,'#876246');
        b.box(railX,.076,l.y,.063,.012,2*radius,'#cbc8b7');
        for(let j=-4;j<=4;j++){
          b.box(railX,.031,l.y+j*radius*.21,.258,.018,.174,'#393736');
          for(const t of [-1,1])b.box(railX+.091*t,.046,l.y+j*radius*.21,.033,.023,.042,'#8e8165');
        }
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
  const holes=new Set();
  for(const f of flights(map).list)if(f.hi===z)for(const j of [-1,0,1])holes.add(f.mid+f.stride*j);
  if (z === 0 && !map.contour && !holes.size) {
    b.quad([0, 0, f.h], [f.w, 0, f.h], [f.w, 0, 0], [0, 0, 0], [0, 1, 0], [[0, 0], [1, 0], [1, 1], [0, 1]], white);
    return b;
  }
  if(inGallery(map,z,158,42))galleryDeck(b,f);
  const pit = !z && map.id==='quarry' && map.land?.overWater;
  const solid = (x, y) => !(map.id==='freight'&&!z&&(y>=28&&y<31||y>=44&&y<47)&&(x>=184&&x<194||x>=210&&x<220)) && !inGallery(map,z,x,y) && x >= 0 && y >= 0 && x < f.w && y < f.h && f.deck[y * f.w + x] !== DECK.NONE && !holes.has(y*f.w+x) && (z!==0||!map.land?.overWater?.[y*f.w+x]);
  for (let y = 0; y < f.h; y++) {
    for (let x = 0; x < f.w; x++) {
      if (!solid(x, y)) continue;
      let x1 = x; while ((!map.land?.heights||z>0)&&solid(x1 + 1, y)) x1++;
      b.quad([x, 0, y + 1], [x1 + 1, 0, y + 1], [x1 + 1, 0, y], [x, 0, y], [0, 1, 0], [[x / f.w, 1 - (y + 1) / f.h], [(x1 + 1) / f.w, 1 - (y + 1) / f.h], [(x1 + 1) / f.w, 1 - y / f.h], [x / f.w, 1 - y / f.h]], white);
      for (let k = x; k <= x1; k++) {
        if (!solid(k, y + 1) && !(pit && inPit(k,y+1))) b.quad([k, -0.35, y + 1], [k + 1, -0.35, y + 1], [k + 1, 0, y + 1], [k, 0, y + 1], [0, 0, 1], [[0, 0], [0, 0], [0, 0], [0, 0]], dark);
      }
      x = x1;
    }
  }
  if(pit)roundQuarryDeck(map,b);
  // Blend the road mouth over the rounded end of the playable road.
  // The deck has metre-spaced vertices on the contoured outdoor maps.
  if(!z&&map.land?.heights&&map.land.entries&&map.light!=='dark'){
    for(let i=0;i<b.p.length;i+=3){
      const x=b.p[i],y=b.p[i+2],d=Math.min(x,y,map.w-x,map.h-y);
      if(d>=5)continue;
      const edge=approach(map,x,y,null,5);
      if(edge>=.6)continue;
      b.roadJoin??=new Uint8Array(b.p.length/3);
      b.roadJoin[i/3]=Math.round(255*Math.min(1,.6-edge)*Math.min(1,(5-d)/2.5));
    }
  }
  return b;
}

function heightOf(map, z, x, y) {
  const f = map.floors[z];
  if (x < 0 || y < 0 || x >= f.w || y >= f.h) return 1.2;
  if(!z&&map.land?.coverCells?.[y*f.w+x])return 0;
  const m = f.walls.cells[y * f.w + x];
  if (m === MAT.ROCK) return map.light === 'dark' ? 2.1 : y >= f.h - 2 ? 0.8 + hash(x, y) * 0.5 : 2.0 + hash(x, y) * 1.5;
  return WALLS.includes(m) ? WALL_H : 0;
}

const COPING = { [MAT.CONCRETE]: '#8995a0', [MAT.BRICK]: '#906858', [MAT.SHEET]: '#678298', [MAT.PLYWOOD]: '#927451' };

export function wallGeometry(map, z, id) {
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
    if (f.walls.cells[y * f.w + x] !== id || (!z&&map.land?.coverCells?.[y*f.w+x]) || bandAt(f.walls,x,y)) continue;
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
    const cuts=f.walls.parts?.[y*f.w+x];
    for (const {x0,y0,x1,y1} of cuts||[{x0:x,y0:y,x1:x+1,y1:y+1}]) {
      (lid ? tops : caps).quad([x0,h,y1], [x1,h,y1], [x1,h,y0], [x0,h,y0], [0, 1, 0], [[0, 0], [1, 0], [1, 1], [0, 1]], lid ? paint : cap);
      const built = id !== MAT.ROCK, lip = COPING[id];
      const side = (nx, ny, a, b, u0, k) => {
        const edge=nx>0?x1===x+1:nx<0?x0===x:ny>0?y1===y+1:y0===y;
        const low = edge ? heightOf(map,z,x+nx,y+ny) : 0;
        const length=nx?y1-y0:x1-x0;
        const midX=(x0+x1+nx*(x1-x0))/2, midY=(y0+y1+ny*(y1-y0))/2;
        if (low >= h - 0.01) return;
        // Wall stock uses world projection. Carry exposure and the actual
        // fitting in U for the finish pass, keeping V relative to the footing.
        let exposure=0;
        if (built) {
          // A coping along every edge, so a wall reads as a wall and not as a grey slab.
          const trimWidth=cuts?.length ? .045 : .13;
          caps.box(midX-nx*trimWidth*.4,h-.05,midY-ny*trimWidth*.4,
            nx?trimWidth:length,.09,nx?length:trimWidth,lip,0,0);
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
          if (length>.95 && low<.05 && h>1.25 && lead%4===0) {
            const faceX=midX+nx*.01, faceY=midY+ny*.01;
            const post=(bottom,len,width,depth,color)=>caps.box(faceX,bottom,faceY,nx?depth:width,len,nx?width:depth,color,0,0);
            const width=id===MAT.BRICK?.24:id===MAT.SHEET?.095:.155;
            post(.02,h-.03,width,.11,id===MAT.BRICK?'#69483c':id===MAT.PLYWOOD?'#574231':'#38434b');
            post(.03,.27,width+.07,.15,'#272e34');
            post(h-.34,.29,width+.065,.147,enamel);
            post(h-.19,.055,width+.07,.16,brass);
            post(h+.002,.032,width+.062,.18,'#77838b');
          }
          const under = length>.95 && z === 0 && outdoors ? surfaceAt(map, x + 0.5 + nx, y + 0.5 + ny, z) : '';
          if ((under==='snow'||under==='road'||under==='rock') && low<.05 && h>1.5) exposure=1;
          // Service downpipes and weathered intake grilles on long exterior runs.
          if ((under==='snow'||under==='road') && low<.05 && h>1.5 && lead%4===2) {
            const panel=(along,up,depth,width,height,tint)=>{
              const px=midX+nx*depth/2+ny*along,py=midY+ny*depth/2+nx*along;
              caps.box(px,up,py,nx?depth:width,height,nx?width:depth,tint);
            };
            const detail=hash(x+16,y-12);
            if(detail<.32) {
              exposure=2*(nx+ny); // signed offset of the downpipe
              panel(-.26,.12,.11,.092,h-.17,'#475258');
              for(const v of [.24,h-.52])panel(-.26,v,.134,.142,.059,'#9b8d74');
              panel(-.26,.051,.176,.139,.141,'#343c41');
            } else if(detail>.69) {
              exposure=3;
              panel(0,.96,.058,.73,.44,'#222b30');
              for(let i=0;i<4;i++)panel(0,1+i*.102,.082,.68,.041,'#7b8988');
              panel(0,1.4,.13,.78,.047,brass);
            }
          }
          // Short uneven snow caps on exposed masonry, batched with existing trim.
          if (!thawed(map) && (under === 'snow' || under === 'road') && hash(x+ny,y+nx) > .42) {
            const len = .33 + .63 * hash(x+19,y+7);
            caps.box(midX-nx*.08,h+.009,midY-ny*.08,nx ? .21 : len,.038,nx?len:.21,'#a2bbd0',0,0);
          }
          if (!thawed(map) && (under === 'snow' || under === 'road') && ny > 0) for (let k = 0; k < 5; k++) {
            const q = hash(x * 5 + k, y + 13); if (q < 0.45) continue;
            const len = 0.08 + (q - 0.45) * 0.55; caps.box(x + (k + 0.5) / 5, h - 0.05 - len, midY + .035, 0.035, len, 0.035, '#d6e8f5', 0.78, -0.2);
          }
        }
        const p = (q, yy) => [q[0], yy, q[1]];
        faces.quad(p(a, low), p(b, low), p(b, h), p(a, h), [nx, 0, ny], [[exposure, low / 2], [exposure, low / 2], [exposure, h / 2], [exposure, h / 2]], lid?paint.map(t=>t*.36):tint(low ? 0.6 : 0.1, k), lid?paint:tint(1, k));
      };
      side(0,1,[x0,y1],[x1,y1],x,1);
      side(0,-1,[x1,y0],[x0,y0],-x,1);
      side(1,0,[x1,y1],[x1,y0],-y,.92);
      side(-1,0,[x0,y0],[x0,y1],y,.92);
    }
  }
  return [faces, caps, tops];
}

/** One tile of the rim: snow on top, following the ridge, and bare rock wherever it drops away. */
function crag(map, z, x, y, faces, caps, cap) {
  const h = (a, b) => ridge(map, a, b, hash), rock = (a, b) => { const f = map.floors[z]; return a < 0 || b < 0 || a >= f.w || b >= f.h || f.walls.cells[b * f.w + a] === MAT.ROCK; };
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
  if(inGallery(map,z,158,42))galleryRails(b);
  const f = map.floors[z];
  const deck = (x, y) => (x < 0 || y < 0 || x >= f.w || y >= f.h ? DECK.NONE : f.deck[y * f.w + x]);
  for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) {
    if(inGallery(map,z,x,y))continue;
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

const rubble=new THREE.IcosahedronGeometry(1);
function* furnish(map, z, { props, glass, fence, wild, contacts }) {
  const f = map.floors[z];
  const at = (x, y) => (x < 0 || y < 0 || x >= f.w || y >= f.h ? MAT.ROCK : f.walls.cells[y * f.w + x]);
  const gaps = !z ? dangerRim(map) : null;
  const boxes = new Map(map.containers.filter((c) => c.z === z).map((c) => [`${Math.floor(c.x)},${Math.floor(c.y)}`, c]));
  const taken = new Set();
  if(!z && map.land && map.id!=='freight')outerProps(map,props,taken);
  if(!z&&map.id==='freight'){
    for(const x of [141,145])for(const j of [71,96])taken.add(j*f.w+x);
    for(const x of [181,223])for(const j of [14,37,63])for(let a=-1;a<=1;a++)for(let d=-1;d<=1;d++)taken.add((j+a)*f.w+x+d);
    for(const x of [182,183,220,221])for(let j=9;j<12;j++)taken.add(j*f.w+x);
  }
  for (const m of map.marks) if ((m.z || 0) === z) {
    const begin=props.p.length;
    props.profile=monument[m.kind];
    if(!(map.id==='freight'&&['gantry','shunter'].includes(m.kind))&&m.kind!=='paddle'&&!(map.id==='relay'&&m.kind==='dish'))landmark(props, m, !thawed(map));
    refit(props,begin,props.profile);
    contacts.collect(props,begin,m.kind);
    props.profile=null;
    for (let y = m.y; y < m.y + m.h; y++) for (let x = m.x; x < m.x + m.w; x++) taken.add(y * f.w + x);
  }
  if(!z&&map.id==='resort')for(let j=90;j<=106;j++)for(let i=45;i<=75;i++)taken.add(j*map.w+i);
  const order=new Map(),traffic=trafficPlan(map);
  for(const slot of map.fittings||[]) if(slot.z===z) {
    yield 'Furnishing buildings';
    const item=traffic.get(slot)||slot;
    const index=order.get(item.venue)||0;
    order.set(item.venue,index+1);
    const begin=props.p.length;
    props.profile=furniture[item.kind];
    if(item.roadside&&map.id==='checkpoint')streetFurniture(props,item);else if(item.motor)vehicle(props,item);else if(item.roadside)equipment(props,item,map.id);
    else if(map.id==='freight'&&!item.venue) cargo(props,item);
    else if(item.venue==='cinema') cinemaSeats(props,item);
    else if(map.id!=='resort'||!hotelFixture(props,item))fitting(props,item,map.id,index);
    contacts.collect(props,begin,item.kind);
    if(!item.venue&&!item.motor&&!['saloon','pickup','battery','sedan','van','semi','wreck','tow'].includes(item.kind))
      industrial(props,begin,item.kind);
    if(map.id==='freight'&&!item.venue&&!item.motor&&!item.roadside)seatFreightStock(props,begin,item,map);
    refit(props,begin,props.profile);
    if((item.kind==='rack'||item.kind==='machine')&&indoors(f,item.x,item.y,f.w))
      equipmentPaint(props,begin);
    props.profile=null;
    for(let j=item.y;j<item.y+item.h;j++)for(let i=item.x;i<item.x+item.w;i++)taken.add(j*f.w+i);
  }
  if(map.id==='resort')hotelThresholds(props,map,z);
  traceProps(props,map,z);
  const wallish = (m) => WALLS.includes(m) || m === MAT.GLASS;

  for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) {
    if(!x && y%8===0)yield 'Furnishing buildings';
    if (f.walls.cells[y*f.w+x]===MAT.VOID || (!f.walls.cells[y*f.w+x] && f.deck[y*f.w+x]===DECK.SOLID) || taken.has(y * f.w + x)) continue;
    const m = at(x, y), cx = x + 0.5, cy = y + 0.5, r = hash(x, y), r2 = hash(y + 9, x + 3);
    const d = f.deck[y * f.w + x];
    if (d===DECK.STAIR_UP||d===DECK.STAIR_DOWN) stairFlight(props,map,z,x,y,d===DECK.STAIR_UP);

    const c = boxes.get(`${x},${y}`);
    if (c) {
      if(personalSites(map).has(c.id))continue;
      const model=containerStyles(map).get(c.id)?.model||c.kind,begin=props.p.length;
      props.profile=containerSkins[model];
      container(props,c,facing(at,x,y),model);
      refit(props,begin,props.profile);
      contacts.collect(props,begin);
      props.profile=null;
      continue;
    }

    if (m === MAT.TREE) {
      if(map.id==='blackpine' && !z && Math.hypot((cx-104)/1.45,cy-25)<18+3*Math.sin(cx*.42))scarTree(props,cx,cy,r);
      else if (['snow', 'road', 'rock'].includes(surfaceAt(map, cx, cy, z))) {
        if(!z && (map.id==='blackpine'||map.id==='resort')) wild.add(treeAt(map,x,y).kind,cx,cy,0,{size:1.26+.43*r,tall:1.08+.78*r2});
        else wild.tree(cx, cy, 0);
      }
      else pillar(props, cx, cy);
    } else if (m === MAT.GLASS) {
      const parts=f.walls.parts?.[y*f.w+x];
      const p=parts?.[0];
      const across=p ? p.x1-p.x0>p.y1-p.y0 : wallish(at(x-1,y))||wallish(at(x+1,y));
      const depth=p ? Math.min(p.x1-p.x0,p.y1-p.y0) : 1;
      // A corner or divider meeting a glazed cell needs a full return.
      if(parts?.length>1){
        for(const r of parts){
          const w=r.x1-r.x0,d=r.y1-r.y0,u=(r.x1+r.x0)/2,v=(r.y1+r.y0)/2;
          props.box(u,0,v,w,.75,d,'#8d8f94');
          props.box(u,WALL_H-.12,v,w,.12,d,'#3b424b');
          glass.box(u,.75,v,w>d?w:.05,WALL_H-.87,w>d?.05:d,'#a8d8ee',0,0);
        }
        continue;
      }
      if(map.id==='resort'&&z===0&&y===18&&x>=63&&x<=134&&across){
        // Bright inner sash set into a stone reveal. The panes retain the
        // glass pass and its alpha so actors remain visible through them.
        const oak='#754d31',cream='#ead4a7',iron='#383333',front=cy+depth/2-.055;
        props.box(cx,0,cy,1,.5,depth,'#897764');
        props.box(cx,.493,cy,1.055,.077,depth+.1,cream);
        props.box(cx,.571,front,.998,.053,.139,oak);
        for(const s of [-1,1]){
          props.box(cx+s*.452,.55,front,.089,1.345,.142,oak);
          props.box(cx+s*.398,.58,front+.034,.029,1.246,.105,cream);
        }
        props.box(cx,1.795,front,1,.104,.182,oak);
        props.box(cx,.575,front,.042,1.235,.082,iron);
        for(const y0 of [.984,1.403]){
          props.box(cx,y0,front,.815,.059,.097,iron);
          props.box(cx,y0+.042,front+.051,.821,.018,.028,cream);
        }
        glass.box(cx,.6,front-.044,.875,1.22,.028,new THREE.Color().setRGB(.85,1.48,2.18),0,0);
        continue;
      }
      const base = map.light === 'dark' ? '#3a4048' : '#8d8f94';
      props.box(cx,0,cy,across?1:depth,.75,across?depth:1,base);
      props.box(cx, WALL_H - 0.12, cy, across ? 1 : 0.24, 0.12, across ? 0.24 : 1, '#3b424b');
      props.box(across ? x + 0.03 : cx, 0.75, across ? cy : y + 0.03, 0.06, WALL_H - 0.75, 0.06, '#3b424b', 0, 0);
      // Recessed transom, stone sill and bronze drip edge.
      const frame=(h,depth,t,c)=>props.box(cx,h,cy,across?1:depth,t,across?depth:1,c,0,.1);
      frame(.74,depth+.08,.065,'#b1ac9f');
      frame(.805,.16,.035,'#62574a');
      frame(.847,.085,.025,'#151f21');
      frame(WALL_H-.47,.1,.027,'#8f9997');
      frame(WALL_H-.43,.08,.047,'#354247');
      frame(WALL_H-.17,.29,.05,'#93785a');
      glass.box(cx, 0.75, cy, across ? 1 : 0.05, WALL_H - 0.87, across ? 0.05 : 1, '#a8d8ee', 0, 0);
    } else if (m === MAT.FENCE) {
      if(inGallery(map,z,x,y))continue;
      if(gaps?.[x+y*f.w]){
        // Low rubble marks the start of the danger zone.
        const alongX=at(x+1,y)===m||at(x-1,y)===m;
        props.add(rubble,matrixAt(cx,-.10,cy,alongX?.83:.47,.21+.18*r,alongX?.47:.83,.19*r),r<.48?'#635949':'#4f503e',.48);
        if(r2<.36)wild.add('grass',cx,cy,.03,{size:1.31,tall:1.35});
        if((x+y)%5===0){
          props.box(cx,0,cy,.073,.61,.073,'#514535');
          props.box(cx,.60,cy,.079,.12,.079,'#c44926');
          props.box(cx,.72,cy,.08,.038,.08,'#f4deba');
        }
        continue;
      }
      // Soil splash warms the lower wire, with heavier staining on panels
      // that have lost the galvanising on the post collar.
      const wear=r*r, lower=[.76+.11*wear,.75-.28*wear,.72-.4*wear];
      const upper=[.84,.89,.95];
      props.box(cx,0,cy,.086,2,.086,r2<.29?'#4e5a59':'#5a686f');
      props.box(cx,0,cy,.21,.23,.21,'#6d6c5d');
      props.box(cx,.23,cy,.173,.039,.173,'#302f2a');
      props.box(cx,.269,cy,.123,.059,.123,wear>.37?'#855438':'#6f7067');
      props.box(cx,1.86,cy,.121,.16,.121,'#b6884c');
      if((x+3*y)%5===0)props.box(cx,1.63,cy,.095,.18,.095,'#daac56');
      for (const [dx, dy] of [[1, 0], [0, 1]]) {
        const n = at(x + dx, y + dy);
        if (n===MAT.FENCE&&gaps?.[x+dx+(y+dy)*f.w])continue;
        if (!isSolid(n) || n === MAT.TREE || n === MAT.VOID) continue;
        const a = [cx, 0, cy], e = [cx + dx, 0, cy + dy], nrm = [dy, 0, dx];
        fence.quad(a, e, [e[0], 1.95, e[2]], [a[0], 1.95, a[2]], nrm, [[0, 0], [1, 0], [1, 2], [0, 2]], lower, upper);
        props.limb([cx, 1.95, cy], [cx + dx, 1.95, cy + dy], 0.05, '#77828d');
      }
    } else if (m === MAT.LOW) {
      if(!z&&map.id==='mall'&&((x>=107&&x<113&&y>=73&&y<79)||(y===33&&x>=37&&x<73)))continue;
      const start=props.p.length;
      const s=surfaceAt(map,cx,cy,z);
      props.profile=s==='wood'?[26,31,6]:s==='tile'?[22,29,7]:s==='metal'?[17,41,6]:[5,37,9];
      clutter(props,map,x,y,z,r,r2,at);
      refit(props,start,props.profile);props.profile=null;
      contacts.collect(props,start);
    }
  }
  const busy = new Set(taken); for (const c of map.containers) if (c.z === z) busy.add(Math.floor(c.y) * f.w + Math.floor(c.x));
  props.profile=[17,28,4];
  dress(map, z, props, { busy });
  props.profile=null;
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
