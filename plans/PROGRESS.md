# KESTREL LINE - Progress

Per-milestone status, recorded baselines, and the verification log.

| Area | State |
|---|---|
| Netcode, vision, sound, ballistics, body parts, armour (M1 to M3) | **done** |
| Floors: stairs, portals, seeing, hearing and shooting between storeys | **done** |
| 3D renderer, synthesised sound, HUD, inventory, menus | **done** |
| Items, loot, healing, exits, stash, saved profiles | **done** |
| Scavengers, contractor squads, guards, three bosses | **done** |
| Handlers, repair, insurance, flea market, 16 jobs, Bivouac, skills | **done** |
| Maps | Checkpoint, Freight Yard, Hotel, Summit Relay, Tunnels: **done** |
| Balance | first pass, simulated; needs people |

The M1 to M3 sections below are history: their "known gaps" have since been closed.

---

## v2.69 recovery on gpt/v269

The owner supplied Claude’s handoff at `7d42edb`. The first recovery commit `8b517bb` also includes `art/v268-live-map-perimeter` at `3828dfa`. Follow issue [#129](https://github.com/jharig602/kestrel-line/issues/129), especially comments [8292810410](https://github.com/jharig602/kestrel-line/issues/129#issuecomment-8292810410), [8293448980](https://github.com/jharig602/kestrel-line/issues/129#issuecomment-8293448980) and [8295022064](https://github.com/jharig602/kestrel-line/issues/129#issuecomment-8295022064).

### Verification

**Jobs 1 through 10 are implemented and passed automated QA on this branch.** All 556 test scripts passed under Node 24 on the final four-metre setting at [502f486](https://github.com/jharig602/kestrel-line/commit/502f4867f5dda6099552ecf35bf4106eb0df0851). This includes a fresh rendering and collision comparison across all 11 maps, both indoor-map fixes and all three Ride On host cases. The asset register accounts for 1,703 files. Existing HOLD entries still require commercial review. Collision measurements include the final mall lawn and west entrance at `6a165a6`. The live survey, border and approach checks now distinguish enclosed Tram Depot and Tunnels from the nine outdoor districts. The seasonal map shows local snow and moisture on exposed surfaces. Roads, buildings and vegetation extend beyond the playable area. Signed mine and sniper crossings remain lethal.

A fresh local game in WebKit offered Hawk and Viper, accepted Hawk after closing and reopening the chooser and displayed all 11 map buttons within their container at 1280 × 760, 844 × 390 and 390 × 844.

### Work by job

1. **Tracks.** Visible prints and blood fade with time. Snow and wind cover or scour outdoor tracks while sheltered traces fade normally. Rail bed snow reacts to the same weather. Enemies already in pursuit now read prints within four metres. Matched Blackpine runs used day 20, good gear, level 16 and 48 raids per setting. Extractions were 29 with tracking off, 23 at six metres, 31 at four metres and 19 at two metres. The four-metre run was 4.17 percentage points above the disabled baseline. These small runs do not establish a consistent trend.
2. **Lantern Arcades.** The level 8 district has three floors, 38 rooms, 95 containers, six starts, five exits and seven quests. The Floorwalker patrols all three floors with four guards. Boss frequency matches Summit Relay at 90%. The final collision build yielded 18 extractions in 48 simulated raids (37.5%, target about 40%) using `node tools/playtest.mjs 48 mall --kit good --level 16`. There were no deaths in the first minute. Thirty deaths comprised 13 to contractors, five to scavengers, eight to guards and four to the boss.
3. **Train 217.** The train appeared in 1,230 of 10,000 Freight Yard seeds. The whistle announces a free stop lasting 90 seconds. Two baggage cases attract competitors. The stationary cars provide cover.
4. **Ride On.** Going home is the default. Contractors can continue to a common unlocked stop. Weasels can travel home. The same host runs both raids with the host tab open. Automated tests covered the host riding on, going home or staying behind, plus reconnects, stored transfers, equipment, medical state, companions, extraction credit, insurance and per-leg records. The tram links the Depot, Kestrel Crossing and Lantern Arcades. Extra stops award 20%, 40% and 60% more XP. Eligible crates and ammunition boxes with space have a 15%, 27.75% and 38.59% chance of an extra premium roll. Both bonuses stop growing at three extra stops.
5. **Blackouts.** Guards switch on fitted lamps in affected circuits. Partners use normal routes to regroup beyond 3.5 m, checking every 1.2 seconds outside combat. Existing beam detection applies.
6. **Trophy wall.** Extracting a boss’s own gun or a weapon won back from a rival fills its slot in the Bivouac. Older saves start with an empty wall.
7. **Treatment.** The HUD identifies a missing supply using the same priorities as the heal action.
8. **Gun support.** Stationary aiming within 0.82 m of a sill or low obstacle reduces spread 22% and limits turning to 2.4 radians per second for players and AI.
9. **Fire bottles.** Vessel sells them at tier four for 14,800 mk. The three-metre fire lasts 12 seconds outside, 15 indoors, five in heavy rain and six in heavy snow. It uses incendiary damage, light and AI avoidance.
10. **Visual details.** Fallen poses, spreading blood, Motorman and Floorwalker faces, depot cars, workshop grates, signs, wires and survey images are on the branch.

This is a development branch. The owner has not authorized a production release.

## Earlier v2.69 handoff notes from Claude

- **Tram Depot** (`tram`, level 2, 12 minutes, the owner approved the plan): `shared/world/maps/tramDepot.js`, models in `client/render/tramDepot.js`, `test/tramDepot.mjs`. Two to four Vipers or Hawks, 3 to 7 Weasels, the Motorman (`motorman`) in about 45 % of raids. Six quests, four of them one story (Tram Seventeen). Good gear gets out in 65 % of 48 simulated raids, starting gear at level 2 in 83 % of 36. Overhead picture: `tools/recon.js` with the floor open.
- `pace(map)` in tuning.js: the strongbox and a late Weasel's start are for a 25-minute raid and are scaled on a shorter map. `FINDS.ON` has fewer gun safes and big finds for it.
- **Weather comes in systems** (the owner: "make sure weather fluctuates like real life"): `systems` in `shared/world/year.js`. High cloud, steady rain or snow, a mild grey spell, a cold front, then wind, showers and cold air, and quiet days. The same system crosses every map, the mountains first (`BEHIND`). Yearly shares are about what they were; weather lasts 11 hours instead of 5.6, and two maps agree on dry or wet 76 % of the time instead of 54 %. Wind rises round a front (`stirAt`), clear days are warmer and clear nights colder.
- Fixed: since the day went to two real hours, a passing shower could be cut off in an instant (about 250 times a game year on every map). `passage` in weather.js.
- Fixed: two found papers could say the same thing word for word. The bag no longer covers the death screen. Long names fit on the loading screen.
- **One more stop** (Ty's idea, the owner said yes): `server/oneMore.js`, numbers in `STOP`. In 30 % of raids the radio offers the first who nears an open exit: stay near it 90 seconds and a lorry pays what you found once more (8,000 to 45,000 mk on easy maps, up to 110,000 on the hardest). Everybody hears it and two teams come.
- An event in the first minute in 35 % of raids (`STAY.EARLY`).
- **Tracks** (Ty's idea): `server/tracks.js`, numbers in `TRACKS`, `test/tracks.mjs`. Prints in snow, deeper under load, none on roads; blood as before, both fading, faster when it snows. Enemies already hunting somebody read prints from 6 m if deep enough; crouching with a light pack leaves nothing to read. Players get the marks they can see (`game.tracks`, `view.tracks`); drawing them is still to do. Survival in snow not measured yet: `KESTREL_DAY=20 node tools/playtest.mjs …`.
- From here the building is Graphics' (the owner, 2027-01-01): jobs on issue 129.

## v2.68 - Hawksgate (LIVE 2027-01-01, main `2e0f344`, folder `game-0c90e62e65`)

- Graphics' four patches are in: Hawksgate, faction emblem and clothing, grenade pictures, sounds. The app icon is all three animals (the user's choice).
- **Directions under every quest step** (the user asked): `shared/data/directions.js`, drawn by `goalNote` in `client/ui/journal.js`. Where items turn up is measured: `tools/whereFound.mjs 200 --write` after a change to maps, loot or quests. `test/directions.mjs` reads every step. About 45 letters are clearer, and those that gave another time than the step are right.
- A floor is written `Floor 4`, not `F4`: Ty took it for a square on the map.
- **Hawksgate** (`garrison`, level 6, after Redwater): 8 to 10 Vipers, the Provost (`provost`) and 6 guards in Command Hall or the Officers' Mess, 25 minutes, eight quests (`gates(...)` in districtJobs.js), five supply rooms, courier stops. Their boss piece of music, own gun and the Hawks themselves are not in yet.
- **The Hawks** (the owner asked for a third side): `shared/data/hawks.js`. Every contractor team is one side or the other, whole teams, by `RAID.HAWKS` (a fifth of them at the Crossing, all at Hawksgate). To the rules they are contractors: `actor.hawk`, `actor.wear` from `hawkLook(face)`, `hawk` on kills, tags, deaths and the log. A new game asks Viper or Hawk once (`client/ui/sideChoice.js`, op `side`, `profile.faction` and `profile.sided`); a save that has been in a raid stays Viper. Words for the player's own side come from `client/ui/mySide.js`.
- **Papers** (the owner asked): a document picked up in a raid has true news of it: Weasels or a team and their guns, the boss and where, or a box worth opening, with a line of the story of that map. `server/papers.js`, texts in `shared/data/paperTrail.js`, kept on the item as `intel`. The squad is told and the place is on the map, for `PAPERS.LASTS` seconds if it is about people. 5 to 11 papers a raid. Never about a player, a hire or a rival.
- **Headphones** (the owner asked): `shared/items/headsets.js`. Seven, each with its share of hearing loss stopped, its own numbers for quiet sounds and gunfire, direction, and a tone for the loudspeaker. Before, all of them only made sounds clearer. Same rule for AI.
- **Cleaning in a raid**: any gun carried, from the menu of the gun or of the kit (`cleanField` with `uid`). It was only a button in the bag for the gun in hand.
- Graphics' quest sounds (`59e83fda`) and inventory and menu sounds (`4387e221`) are in.
- Measured, good gear, 48 raids each: Redwater 52 %, Hawksgate 44 %, Relay 42 %.
- Graphics' Hawksgate fixes (`4e7a7625`) are in. The five `pass-garrison-...` keys and the bell had no model, which would have stopped the picture; they have one.
- Dispatch radios at Hawksgate hang by measured quiet rooms (24 raids, `tools/flow.mjs`).
- `test/imports.mjs`: every name brought in from one of our files must be given out by it. A wrong one stopped the page from starting, and no test saw it.
- GordyT's idea (a HUD for smart glasses in tiers) is not in. Suggested to the owner instead: eyewear in the game that shows more.
- Weasels are W in the map's task counter and its key (it still said R, for Roughneck), and a dog tag's engraving is V or W.

## v2.67 - Item search (LIVE 2027-01-01, main `99c5b82`, folder `game-42fbc69412`)

- **Anybody in a squad can share a route** (the owner asked; it was the leader only). On the planning map everybody has `Share route`, and whatever the others share is a button with their number and name. `planRoute` takes `{stops, best}`, each `team` entry has `route`; `sharedRoute` is still the leader's, for a game from before this.
- **Best order** puts the stops you chose in the shortest walking order (`shared/world/tour.js`: on foot, stairs and walls counted, a quest's exit last). You do not know your start while planning, so at the start of the raid it is done once more from where you stand (`fromHere()`), only for a route in best order. Moving or adding a stop by hand ends that. `test/tour.mjs`.
- **Dog Tag Case** (the owner asked): `case-tags`, one square, holds 100 tags, 24,000 mk at Vessel from level 1, stays in the stash like the other boxes. Tidy up puts tags there first. A Weasel's tag shows W and its level (it was S). The picture is drawn in `client/ui/icons.js`; Graphics may make a proper one.
- **Kit settings in the menu** (the owner asked): how much Kit up packs and Unpack leaves was only to be found inside the Unpack window. `kitSettings()` in `client/ui/dump.js` has it by itself, with the same controls (`rulesForm()`). The deploy page has a row Kit up / Unpack / Kit settings, the stash has Kit settings beside Kit up, and Find knows it.
- **Item search at the Intelligence Office** (the owner asked: pay to find one thing in one raid). Supply desk, Workshop. `server/trace.js` decides every box beforehand out of the same tables with its own dice (`c.planned`), so what there is does not change; the thing is not reserved, and the row says when it is gone. I: common things, an area. II: rarer things, the building. III: anything, the box itself with a star on its name. IV: two a raid. V: the map where it turns up most (`shared/data/sightings.js`, written by `tools/sightings.mjs 300 --write`: run it again when maps or loot tables change). The squad sees it too. The price is a fee by rarity and 8% of the worth; 75% comes back if it is not out there, all of it if cancelled. Vipers only. This makes rare things easier to find for money.
- **Throwing something for a job counts** (the owner's report: smoke at the Lightning Scar). The host looked the thing up by an item number that the page never sent, so none of the four throwing steps (Lightning Scar, Forecast Office, the clinic's upper floor, Dry Tarn) had ever been counted. It now goes by the kind thrown, and counts if you stand in the place or if it lands there. Each player throws their own.
- **A reload can be stopped** (the owner asked): the reload key again, at least 0.3 s after it began, so that two quick taps are still one reload. `BTN.STOP`, decided in `client/reloadInput.js` and obeyed in `stepWeapon`, so prediction and host agree. Nothing has changed hands: the magazine and its rounds stay, and shells already in stay in. The phone's Reload button says Stop meanwhile, and the ammo panel says how.
- Seen in a browser: item search ordered and told in the raid (1500x860, 2560x720, 860x412; the desk on an upright phone), kit settings on all of them, routes shared between two people, a reload stopped and then finished. The route box on the planning map had the height of the page header; it has its own now.

## v2.66 - Keys back (LIVE 2027-01-01, main `c99ec3e`, folder `game-cc85b58b15`)

- **E eats and drinks, F searches** (the owner changed their mind after v2.65, which had them the other way round). H is still for wounds only. In the Bivouac both keys use what you stand at.

## v2.65 - Changed your mind (LIVE 2027-01-01, main `713b319`, folder `game-9917d9a995`)

- **F eats and drinks** (the owner asked). H is for wounds only on the keys; search and take is E. A controller and a phone still have one button for both. On the wire: `heal` with `food` or `wounds`.
- **A grenade can be put away**: right click or Esc while G is held, B on a controller, the thumb back on the button on a phone. It says so under the landing mark. Esc no longer opens the menu at the same time.
- **Grenade sounds and boots from Graphics** (`5f0f3356`, `b9de526f`): every throwable is heard leaving the hand and landing, by surface; bots do not react to these sounds. Their tests are `throwAudio.mjs` and `issueFootwear.mjs` here.
- **Roughnecks are Weasels now** (the owner asked, 2027-01-01), in every text, comment and test. The ids stay as they were: `scav`, `rn-…`, `l-scav-tags`.
- Simulated, good gear, level 16. Alone on four maps, 120 raids each: out 57% in v2.64, 61% now, within chance. Three companions, the boss always in, 252 raids each: killed 32% in v2.63, 25% in v2.64, 25% now. The owner knows and said to leave it: they will say if it is too hard. Suspects, untested: the boss guns, the second look before shooting (`firstGlimpse`, it slows companions too), waiting at a corner.
- **Drones come back** (the owner asked). `Land` leaves it on the ground where it is, for whoever gets there first; within 2 m it goes straight into the bag, also with E when it is parked. A flat battery brings it down instead of losing it. What is left in the battery stays with the item (`drained`, in seconds) and is charged between raids (`charge()` in `server/drones.js`). The same for the Sill Camera. A blast still uses it up. Economy: a drone was 5,200 to 14,000 mk a flight and is now bought once.
- **How enemies notice, search, call and loot** (four branches from Graphics, `eb28595e`, `104af17a`, `b4cb2f3e`, `d8c118cb`, the owner said yes): a hit gives them a direction and not the shooter's place; a squad hears of you half a second later and only roughly where; corners they have checked are left alone for a while; they wear, loot and work only what they can reach, and work on a job takes time; they leave by really standing in the exit. Habits by face: careful, covering, moving.
  Kept as it was: **no truce while a player is near, seen or not** (`playerBy()`), which the branch had narrowed to a player they had noticed.

## v2.64 - Thirteen guns (LIVE 2027-01-01, main `f8762c1`, folder `game-4b101825bb`)

- **Every boss carries a gun of their own** (`BOSS` in `server/loot.js`), rarity 4, sold by nobody and in no crate: Night Mail, Low Tide, High Water, Old Growth, Fool's Gold, Call Sign, Room Service, Lockdown; The Registrar keeps The Final Stamp. Each gives something up for what it does.
- **Five for everybody**: Tern Burst, Hornet Auto, Moth .300, Saddler .357, Boulder LMG. Vessel sells them from level 2 to 4; Vipers, guards and a few Roughnecks have them.
- New rules on a gun: `burst`/`burstRest` (a pull started is finished by itself; a stoppage, a reload, running or an empty magazine ends it), `hush` (silencer built in; another one does not add up), `pierce`. A tube gun with `shellTime` has no magazine item. Fire mode on the wire: 0, 1, 2.
- Bots fire one burst a decision, and wait as long after it as after an automatic one (0.8 of that made Echo harder). They know a hushed gun has no flash.
- Six branches from Graphics (enemy brass, close inspection, holds, portraits, faces and hair, eyes and skin).
- Simulated, good gear, level 16, three companions, the boss always in. All seven maps, 98 raids each: boss killed 35% -> 30%, which is within chance. Echo at Millrace was really harder (30% -> 20% over some 600 fights), until the pause above: 28% in v2.63, 29% now, 120 raids each.
  Everyday raids alone on four maps, 96 each: out 54% in v2.63, 51% with the guns, 53% with the guns and the senses below.
- **What bots notice** (`graphics/v264-ai-perception` `fc1a6b95`, reviewed and measured here): a laser or lamp counts only where they can see it, from behind they sense nobody beyond 1.5 m (was 4.5), a glimpse makes them look that way and not shoot, and a squad no longer picks a new route every second. Your own sight is unchanged. `test/aiPerception.mjs`.
- **Companions are shared out** (the owner asked): in a squad everybody brings one in turn, the leader first, so two players bring one each. Whoever has nobody leaves the seat to the next. Each still follows whoever brought them (`crewPlan()`).
- **Painkillers without the bag** (the owner asked): J, the heal button held on a controller, a Pills button on a phone while you carry some. `{op:'heal', pain:true}` takes the strip that is nearly used up (`painkillers()` in `shared/items/inventory.js`) and refuses while the last one has over 15 s left. A tag says so while a limb holds you back. On a phone the button looks for the nearest gap (`gap()` in `client/ui/controlLayout.js`), so a saved layout is never pushed aside. `test/painkillers.mjs`.
- `test/newGuns.mjs`. The looks are stand-ins until the models of Graphics arrive.

## v2.63 - Squads of four (LIVE 2026-12-31, `99c6f1d`, folder `game-81b71195fc`)

- **Companions make it four of you** (the owner's wish): `CREW.WITH` 3, 2, 1 for one, two and three players, nobody with four or more. Before: 2, 1, none. The Bunk Room sleeps three from level 3 (`CREW.SEATS`). In a squad the leader's come first, then the others' (`crewPlan()` in `server/squads.js`); two of one name only if nobody else can come. Roughnecks: one at rep 0, all from +1.
  No more enemies for it. Four maps, good gear, level 16, 48 raids each, who got out: alone 79% -> 75% (chance), two players 68% -> 77%, three players 67% -> 69%. So a pair has it a little easier.
- **The Bivouac no longer flickers when you use something** (the owner saw it): every new save from the server, and every change in the squad, built the whole page again: blank for a few frames, then the picture and the people once more. `bivouac()` now hands back a page with `root.refresh(save, squad, record, gunsmith)`; `client/ui/menu.js` calls it while the save, the squad and the seat are the same. Something built: the old picture stays until the new one is there. New things on that page must be written in `tally()`, `marks()` or `select()`, or they stay old.
  `other` in the table of `tools/playtest.mjs` is a simulated player still in there when the time ran out, not friendly fire.

## v2.62 - Three-way fights (LIVE 2026-12-31, main `758bc63`, folder `game-8144a2a074`)

- **Three-way fights everywhere** (`quarrel()` in `server/ai/brain.js`): no truce between enemies while a player is within `RAID.THREE_WAY` metres. It was only a boss's people and whoever walked in on them. The owner: "we just got ganged up on from viper and roughnecks even though they were fighting eachother".
  Both rules, 4 maps, good gear, level 16. Alone, 64 raids each: harm they do each other near you 205 -> 435 a raid, hits on you 8.6 -> 5.8, out 55% -> 58%. Three together, 192 each: at peace while both are after you 2.0 -> 0.4 s a raid, harm to each other 287 -> 642, out 56% -> 56%.
  So fairer, NOT easier. With the boss in the raid three got out less often (54% -> 43%), without him more often (59% -> 74%): the split is small numbers, watch it.
- **Kit up from the boxes** (`client/ui/kitUp.js`, the owner: "kit up doesnt grab from boxes"): it did open boxes, but never took ears, eyes, face, hands or feet, empty spare magazines, or rounds other than exactly what the gun was loaded with. `test/kitUp.mjs` dresses from a loose stash and from boxes and wants the same kit.
- Graphics `a20e5ab`: teammates' brass and pistols locked back, seen by their squad.

## v2.61 - Sharper and smoother (LIVE 2026-12-31, main `01840b8`, folder `game-1a2d841495`)

- **Smart upscaling** (`client/render/temporal.js`, `temporalInputs.js`): Settings > Display > 3D resolution, four Smart modes, off unless chosen. Every frame is drawn small and a hair to the side, and gathered into one of full size that follows the camera and every body.
  Against a picture of four times the pixels, 1920x1080, RX 7800 XT: Smart Quality beats FSR 1 Quality by about 1 dB in forest, night and rain (0.5 dB less in the very frame of a shot), Smart Performance beats FSR 1 Performance by 0.3 to 1 dB, Smart Full resolution is the best there is short of supersampling. Time about the same as FSR 1 at the same size.
  Found by looking: rain vanished (thin quick things now have the layer `QUICK`, tag anything new of that kind with `quick()`), the flash of a shot blurred people (the old picture is now relit instead of dropped), specks behind a running leg. Without the four looks per pixel it is up to 2.8 dB worse and half a millisecond quicker, so they stay.
- **Install as an app** straight from the browser (`client/installApp.js`, `client/app/`): own window and icon, no download and so no Windows warning (the owner asked to be rid of it). Settings > Controls where the browser offers it. The Windows app stays: it keeps a host at full speed behind other windows.
- Graphics `f144b6b`: slide, bolt and pump move with the sound and the brass on all 71 guns, revolvers keep their cases until opened, pistols lock back when empty (`client/ejection.js`, `test/firingCycle.mjs`). Client only.

## v2.60 - Bags in bags (LIVE 2026-12-31, main `bc8bfea`, folder `game-5e0bc1a053`)

- Smart upscaling is not in it: branch `claude/upscale`, for v2.61.

- **Tidy up**: an item goes in its own box first, then its section, then Overflow (the owner asked). A trunk that takes anything is nobody's own box, the salvage crate only that of salvage.
- **Bags in bags** (the owner asked): a bag with things in it goes into another bag, a box that takes bags, or somebody's pack in a raid. `NEST` = 5 deep, never into itself (`nestError` in `shared/items/inventory.js`), everything in there weighs what it weighs. A bag in a bag is squeezed to its own footprint (`squeezed`): the owner asked for something cooler than weight against a million bags, and without it 42 slots became about 240. `nested()` walks a grid all the way down; use it instead of looking at `e.item.pack` one level in. Any number of windows open at once, Close all from three up.
- Graphics `54e8bc35`: the four rifles' muzzles meet every attachment, own brass, smoke and bolt sounds.
- **No topping up the magazine in the gun** (the owner asked): in a raid loose rounds only go into a magazine that is out of the gun (`seatedShut` in `shared/items/magazines.js`). Hold reload fills the spares, never the seated one; "Take magazine out" is in the item's menu. Tubes and cylinders load as before, the bench at home too. Enemies and hires follow it: one with a single magazine takes it out first (`test/seatedMagazine.mjs`).
- Graphics `f4a1888`: reload animations and handling sounds on one clock for all 71 guns, seen by squadmates too (`client/reloadMotion.js`, `test/reloadSync.mjs`). Reload times unchanged.
- Graphics `bb035c95`: the other 67 guns: attachment gaps closed, sounds told apart, brass by caliber.
- **Squad plan**: a floor button carries a dot in the colour of whoever drew on that floor. A line on Floor 2 looked like no line at all from Ground (a player's report; six other ways to lose a drawing were tried with two browsers and all worked).
- **The quest line reaches the building** (the owner's report): a stop or a target on another floor broke both the dashed route of the squad plan and the walking line of the raid map. Both are drawn all the way now, other floors faint, with "4 ↑ Floor 2" where a stop is elsewhere (`board.elsewhere`). A place whose middle is solid is marked where you can stand, on the plan too (Cable Bypass was inside the rock). `test/planLine.mjs`.
- **Move gear to stash leaves on what is worn** (the owner's report): Keep kit named helmet, armor and backpack, so ears, eyes, face, hands and feet, which came later, were packed away. It now keeps every slot but the guns (`keepForKit`).
- **Thirst, hunger and bleeding no longer cut off what the hands are doing** (the owner's screenshot, 0 % water): any lost health counted as being hit, so with no water nothing could be taken from a box at all, nor crafted, sent, switched or stabilised. `p.blows` counts only what strikes: `tally()` in `server/raid.js`.
- **What is in the bag counts**: Used for, the find button of a job and the workshop only counted the stash. Crafting takes from the backpack once the stash is short (never pockets or rig).

## v2.59 - Rivals and long rifles (LIVE 2026-12-31, main `8b6b3ad`, folder `game-5d0dec4296`)

- 80 raids before and after (checkpoint, quarry, good kit): 45 % and 53 % out, no difference that can be told from chance.

- **First raid on a fresh driver.** `view.prepare` built the graphics programs nearly one after another and only those in the first picture. Now all of the floor's, two people and the sight mask go to the driver at once (4 at a time on a touch device).
  Crossing, cold, RX 7800 XT at 1920x1080: loading 23.5 to 14.6 s, freeze on arriving 5.2 to 0.25 s, 12 programs built too late to 2 small ones. A second load of a map in one sitting: 0.2 s for this step.
- Every surface program is 243,000 characters long and the ground's alone takes 5.3 s. Making that shorter is the next gain, and Graphics' to do.

- **First steps** (`client/ui/firstSteps.js`, `test/firstSteps.mjs`): one line at a time on what to press, for the first three raids on any map, gone once done, urgent ones first. Kept per device (`kestrel.firstSteps`), Settings > Controls switches it. On the very first raid at the Crossing `waybill.js` still shows the way, and only what it does not say is added.

- **Problem reports** (`client/faults.js`): errors are kept on the device, stripped of names, addresses and numbers that could be a login. Settings > Controls > Copy problem report. Sent by nobody but the player.
- **The app keeps the save as a file** (`client/appSide.js`, app 0.1.2 `preload.js` and `saves.js`): `saves/ID.json` in the app's folder, where Steam Cloud can fetch it. A file further along than this window is offered, never put back unasked. The 25 achievements are passed on as `KL_` + id in capitals to a `steam.js` that does not exist yet. Tried with the packed app: written, offered on a second empty folder, restored. The app with it goes out together with v2.59.
- `test/walks.mjs` failed about once in 50: it put a friend in a raid without telling the raid whose side they were on, so the hired hand shot them. Real joins do tell it.
- **Bivouac, from Graphics**: walks to gym and range, timed sets and a tub soak (`5ddda4f`), and others in the squad see each other train (`7b818f95`). Client, shared and server go out together.
- **Rivals** (`server/rivals.js`, `shared/data/rivals.js`, `RIVAL` in tuning): a Viper who killed you and got away can be back in a later raid, in the seat of an ordinary follower, with what they took. Vipers only. The bounty is new money.
- **A gun's history** (`shared/data/gunStory.js`): kills, longest shot, raids and stops, on the item. It changes nothing about the gun.
- **Class on every gun** (`className` in `shared/data/training.js`), the same one missions count.
- **Four sniper rifles** (`client/render/longArms.js`, mine): Curlew 7.62, Thistle .300 Win Mag, Skua S10 7.62 semi-automatic, Gannet .50 BMG, and rounds 762-match, 300wm-match, 300wm-ap, 50bmg-ball, 50bmg-ap.
  Vipers carry a sniper rifle in 4.0 % of kits (1.2 % before), guards in 4.6 % (3.1 % before), Roughnecks never. Nobody but players has a .50.
- **Friends from the squad**: whoever is in your squad stands in the Friends box with Add friend. The squad now says whether it has our card (`carded`), so it is sent again after the host starts over; news that comes behind an open window is drawn once that closes.
- **Direct3D 12**: the crossing test is in the app's folder, `native/READ ME.md`. The picture survives it, the delay is about two frames.

## v2.58 - friends, reloads and walking to the range (LIVE 2026-12-31, main `a440276`, folder `game-cbbc27d73d`)

- **Friends** (`client/friendLines.js`, `friendDesk.js`, `ui/friendsBox.js`): each save has a PeerJS address (`friend-` + 16 signs) and an ECDSA key, kept under `kestrel.friends.<id>` and NOT under `kestrel.save.`, so it never goes along to a host. It does
  move with a save copy. Both have to say yes. A line stays open between friends who are both in the game. Two who ring at once keep the line of the lower address. The same save open twice: the second says so and rings nobody.
  Tried with two real browsers over the public service: asked 1.7 s, agreed 0.5 s, invited 0.5 s, in the squad 0.8 s.
- **One more raid**: `closest(p, side, board, last)` picks up to three things, RESULT carries it as `next`. Squads and dead Roughnecks see no button.
- **Lasers and lamps**: `shared/sim/beams.js`, three settings on L. A gun nobody touched behaves as before.
- **Starts**: six bare slabs became logs, pipes and boulders. All starts on all eight maps photographed.
- From Graphics: parking, boot contact, sun shafts, surface wear, falls, grunts, weapon audio and brass, trained reloads, packing (`634f201`), one Bivouac (`910d85d`), FSR 1 (`90bd236`).
- The Bivouac compiles without blocking and paints in 12 ms slices. The live v2.57 had the same 3 s pause.
- 180 raids each on Crossing, Hotel and Freight, good kit, level 16: 58 % out on v2.57, 55 % now, which is within chance (67/53, 53/53, 55/58). 200 people on eight maps, none hidden. Vipers and Roughnecks as easy to spot as before.
- Supersampling (`02bf357`) on an RX 7800 XT, Crossing at 1920x1080: off 11.3, 1.25x 13.4, 1.5x 15.3, 2x 20.6 ms. A headless browser slows timers of a hidden page to one a second: pass
  `--disable-background-timer-throttling` or the measurement looks like a freeze.
- The menu and the Bivouac share one song (the user's wish). `MUSIC.md` lists where all songs come from: the user's own, on a paid Suno plan.
- The Windows app is in `Desktop/Claude/kestrel-app` (Electron, opens the live page, `kestrel-line://squad=` and `friend=` links). `node tools/pack.mjs` builds it.
- Not checked: phone and Steam Deck speed, the sounds by ear, the walkable range with a squad, a phone as host.

## v2.57 - clouds, rain and runoff (LIVE 2026-12-30, main `4f986a0`, folder `game-42f601f29f`)

- From Graphics, looks only: U `1eed4fd` (cloud shade and reflections), V `656ec68` (rain impacts), W `0241b3f` (worn kit), X `17c308e` (roof runoff). No clashes.
- 200 people on eight maps, none hidden; 20 places: a little easier to spot (Vipers 18.4 and 18.7, Roughnecks 19.3 and 19.7).
- Measured on the desktop card at 1920x1080: Crossing 7.2 ms on v2.51, 7.6 on v2.56, 7.8 now. First compile with a cold driver, no warm-up: 16.8, 19.7 and 20.2 s. Graphics has been asked to
  bring that down before anything else. Phone and Steam Deck are not measured.
- Y to AB (parking, boot contact, sun shafts, surface wear) wait for the next version.

## v2.56 - wind, weather and worn walls (LIVE 2026-12-30, main `9be8daf`, folder `game-c79c363a87`)

- From Graphics, looks only: Q `6b72abe` (walls tint the floor), R `50eea9f` (road edges), S `49b8498` (wind), T `77d68da` (worn outside walls). No clashes.
- 200 people on eight maps, none hidden; 20 places: as easy to spot (Vipers 18.5 and 18.4, Roughnecks 19.2 and 19.3). New satellite pictures.

## v2.55 - nobody hidden behind a container (LIVE 2026-12-30, main `af6a8f3`, folder `game-75b87627de`)

- A wider scan found people who were in plain sight and not drawn at all: in the lanes between the containers of the Freight Yard. Only you had a shape there, since v1.74. `opens` in `surface()`
  and `over()` in apertures.js now cut whatever stands above their chest, as wide as a body. 2,517 people on eight maps with the first, wider cut, and 524 with the final one: none hidden.
- From Graphics, looks only: M `0b99675` (Quarry rim), N `63528ce` (tree colours), O `5b4c511` (feet), P `1bd0749` (vehicle paint). No clashes. 20 places: people as easy to spot.
- Next, v2.56: Graphics' Q to T.

## v2.54 - rock, water and the things people left behind (LIVE 2026-12-30, main `610a585`, folder `game-f2d93d93ff`)

- From Graphics, looks only: I `01bc80f` (reflections), J `94a2e9c` (rock and shorelines), K `6f7cd0c` (shade under wheels and props), L `dd6570a` (small things in rooms). No clashes.
- At the Quarry trees were mirrored alone in the middle of the pool, about as big as a person: only the bridge is mirrored there now (`sunken` in bankReflection.js).
- Checked against v2.53: 150 people on six maps, none hidden; 20 places, people as easy to spot. New satellite pictures.
- Asked of Graphics: the turf at the Quarry's rim still ends in square steps.

## v2.53 - daylight indoors, and warmer gunfire (LIVE 2026-12-30, main `a47b49d`, folder `game-eee644724c`)

- From Graphics, looks only: E `6c4b1cc` (blood, sparks, trails, fog), F `f633f46` (daylight in rooms), G `055aa04` (water, snow edges, bridge decks), H `4b00731` (road markings at the Crossing). No clashes.
- Their thin warm trails nearly vanished on sunlit snow (step across the trail 32 to 15 on Millrace's bridge), and the end towards the shooter went first. They now also dim what is behind them: `tracerMaterial()`.
- Checked against v2.52: 150 people on six maps, none hidden; 20 places, people as easy to spot (Vipers 18.6, Roughnecks 19.2, both before and after); shapes and radio places the same.
- Next, v2.54: Graphics' I to L, then new satellite pictures.

## v2.52 - better rain, and trees that hide (LIVE 2026-12-30, main `9850d1a`, folder `game-66917f123d`)

- Graphics' audit packages A to D, the firing line side by side, Crossing rail snow, and hires that spread out behind you and keep up.
- A repeat of the hidden-people scan (975 people, six maps): none under a crown, roof or dome. Before: 9 places in 7 maps, and most of the room under the Relay dome.
- Low boughs hide people (`test/boughs.mjs`, 784 places). Raising a gun does not give somebody away, a laser or a lamp does (the user's decision).
  Survival, good kit, level 16, rule off then on: 800 raids on four wooded maps 47% and 43%; Blackpine with the boss always in, 240 raids each, 35% and 31%. Both within luck, perhaps a little harder.
  A first count of 200 gave Blackpine with the boss 40% and 24%: about a hundred raids each, and it did not come back.
- Spotting people, mean colour distance over 20 places: Vipers 19.5 to 18.8, Roughnecks 20.0 to 19.5. Wet tarmac 30.0 to 15.2 (dry tarmac in autumn 17.5).

## v2.51 - Walk around the Bivouac (LIVE 2026-12-30, main `e74d515`, folder `game-a4a22607d9`)

Graphics' walkable camp (`dd38010`: `client/ui/campWalk.js`, `campPath.js`, `client/render/campWalkers.js`, `shared/camp.js`, `campWalk()` in `server/squads.js`) and downed crawl (`a65891f`).
The camp's walk hung the page in 83 of 400 simulated walks: a step budget taken down by subtraction can leave 5e-324 for ever. `follow()` never subtracts to nothing, and `test/campWalk.mjs` walks every pair a frame at a time.
Checked with two real browsers on the real server: seeing each other in camp, stove, range and back, a squad launch in the middle of practice, and down, crawl, F, up in a raid.
Names show over people in the camp only, never in a raid. No difficulty, loot or save change.

## v2.50 - Gun smoke, and gunfire you can read (LIVE 2026-12-30, main `05d56f4`, folder `game-cbaab9cc8f`)

Graphics' three follow-ups: realism from the camera's height (`b3ab5a9`: conifers, planted footwork, room wear, wall light), gun smoke (`a0720ad`, `client/render/powder.js`: looks only, never hides anybody from bots)
and gunfire audio (`c39ac95`). The audio adds an optional seventh value to a gunshot row, away / across / toward, for a report the player already hears; old clients ignore it. A crack is now heard only for a real passage that no wall stops (`server/shotPass.js`).
People are as easy to spot: colour difference from the ground, six people, five places, summer / autumn / winter / night: Vipers 23.0 -> 23.0, Roughnecks 25.1 -> 24.6.
No difficulty or loot change. v2.48 -> v2.49 over 280 raids: Millrace 54 -> 58, Quarry 46 -> 42, within luck. All satellite pictures retaken.
Next: `a65891f` (downed crawl) needs a two-client crawl and revive check.

## 2026-12-30: every room made over, and clear roads (v2.49, LIVE 2026-12-30: main e92bf3a, folder game-09a30986af)

- Nine trees out of the Crossing's roads, the Hunting Stand off the Hotel road (`beside` in plans.js), no roadside prop on a track. 21 squares changed, nothing else moved. `test/clearRoads.mjs`.
- Graphics' Pass 15 (`649f9bb`) is in. The user gave room makeovers to Graphics (#153), one map per branch. All eight are in (Freight `48163f7`, Crossing `2794f51`, Millrace `a9b15ea`, Blackpine `fe2de83`, Hotel `9f1a6d4`, Quarry `25d683f`, Relay `f34c19c`, Tunnels `a52a97d`), room lighting (`dc98a80`) and a visual sweep (`2a08c76`, looks only).
- Taken as they came, the rooms made a gold mine: furniture on the Freight Yard went from about 90,000 to 255,000. `FURNITURE.FULL` is how many pieces on a map may be as full as before; with more of them, each is emptier. Machinery is not searchable.
- New fittings had shut a square off on the ship's bridge. `openPockets(map)` moves a loose box into such a gap. `test/longRaids.mjs` finds them.
- `SPECIALTIES` moved to `draws.js`: those rooms always keep an ordinary box. The last ordinary box of a kind on a map is never made into a gun safe (the Tunnels had one cabinet).
- Exact counts of fittings are gone from `workFixtures`, `quarters`, `lodgings` and `venueBenches`: they check that no design is gone from every map. `pursuit` takes 400 goes when 126 come out close: 44% found on this version, 41% on v2.48.
- All satellite pictures retaken.
- Survival with good gear, v2.48 then v2.49, 120 raids each: Tunnels 13/15, Relay 19/26, Quarry 42/34, Hotel 35/42, Blackpine 40/40, Millrace 56/47, Freight 63/63. No clear change.
- Known, older than this: past the map's edge the ground stays green in winter. With Graphics.

## 2026-12-30: the Engine Shed, and radios (v2.48, LIVE 2026-12-30: main 23ef210, folder game-d8ecb12a9d)

The user: "yes open up the engine shed, then place the radios", mostly in the quiet places "to warm up a cold spot on a map", but not only there.
- Engine Shed on the Freight Yard: three train doors at each end, tracks through, no dividing wall across the middle. All its numbers are in `shed` in `harbor.js`. Freight survival 68% before, 65% after (96 raids each, good gear): no real change.
- 96 dispatch radios, twelve a map, at least half in the rooms fewest people walked into on v2.47 (`COLD` in `draws.js`). Transmitting for six seconds is the middle of an Activity Relay, instead of a box.
- 60 personal request sites stay in the room their clue names.
- Graphics: real models for the gun safe, pistol case, big finds, stash safes and second shelf, and art pass 14. Interface: #163.
- The shooting range had no HUD in v2.46 and v2.47: a loop over `map.furniture`, which the range does not have. Mine. `test/range.mjs` guards it.

## 2026-12-30: twice as many keepsakes (v2.47, LIVE 2026-12-30: main 9bd7b16, folder game-06c08764e2)

The user: double the streamer items, make the new ones rarer, fit all of them in the cabinet, and no more help against repeats ("Fully random").
- 18 made-up shows at the end of `STREAMERS`, a second job after The Guest Shelf, Guest Cabinet 10x8. Wrapped presents as stand-ins; Graphics has the list (issue 129).
- Packed as v2.47 together with Interface's #162 (objectives HUD, shared routes) and Graphics' Scavenging glow, both confirmed by the user. The glow is fainter than before below about level 8.
- v2.46 did not change survival: Blackpine 48 before and 46 after, Hotel 51 and 54, 120 raids each with good gear.
- `lacking()` and `lacks` are gone. Filling the first shelf takes about 84 keepsakes found instead of about 22.

## 2026-12-30: crafting, guns to find, big finds (v2.46, LIVE 2026-12-30: main c6ccc90, folder game-7cddc9a1e9)

All asked for by the user on 2026-12-30. Bundled with the two entries below as one release.
- Crafting: 32 of 77 recipes gave less than their parts were worth; now none of 143 does (median 1.5 times). New group "Hideout parts" makes what stations and jobs ask for from common finds,
  "Rare builds" uses the heavy finds. Takes 5 minutes to 4 hours. Stopping gives the parts back.
- Crafting skill: a point a minute, 30 x level x level. 4% faster a level; levels 2, 4 and 6 open 18, 7 and 6 recipes, 113 need none.
- Gun safes (3 to 4 a map) and pistol cases (5 to 6): long guns to be found in boxes went from about 2.7 to 5.0 a raid, pistols from 2.2 to 5.8.
- Big finds: 1.25 a raid on easy maps to 1.94 on the Tunnels. The very rare ones about 1 raid in 17 to 1 in 7. All 14 have stand-in models; Graphics has been asked for real ones.
- Gun Safe and Armor Locker in the stash, 80 to 360 squares by level.
- The seven items Graphics found no use for: mug, candle holder, beeswax, razor, flare and signal flare are in recipes now. The Roughneck Tag is still open.

## 2026-12-30: furniture opens, and reasons to go to quiet places (v2.46, LIVE 2026-12-30: main c6ccc90, folder game-7cddc9a1e9)

The user: "racks and bookshelves and stuff like that to be searchable", "remove the random loot that's in the corners", "if we find areas where people don't go, we try to give them reasons to go there and see how it affects the game".
- `furnish` and `unbox` in `shared/world/furniture.js`; `server/furnishings.js` for what is in plain pieces (1 to 9 % on top of what a map was worth). 246 corner boxes are furniture now; 93 stand on in furnished places where nothing fits, 147 where there is only machinery.
  The first go let loot move between buildings: East Chalet went from 6 boxes to 13 and the small places emptied. A third at the most may leave now, none from a quiet place.
- `shared/world/draws.js`, eight jobs, seven supply routes, the supply report, events three times likelier at the star place, a prize in 3 of 10 boxes at the four stars that had nothing special.
- 384 raids before and after, 48 a map. Quiet places 0.46 to 0.54 squads a raid (Crossing 0.24 to 0.42), star places 1.37 to 1.44 (Customs Hall 0.92 to 1.19). That run was before loot was kept in its building; Blackpine, Hotel and Mill were run again after it.
  Getting out, 96 raids each: Blackpine 57 % before, 54 % after; Hotel 55, 47; Mill 62, 60: within what 96 raids can tell. No difficulty number was changed.
- `enemyLobs`, `enemyAi`, `equals` take larger samples: old and new were the same over 56 to 288 seeds and the small ones were luck.
- Jobs that say "search a container here" count furniture, so they are easier.
- Interface's #161 is in (squad objectives on the lobby and pre-raid maps, floors on the satellite view); its eight floor pictures were taken again without the corner boxes.

## 2026-12-30: heat maps and teammates in the raid log (v2.46, LIVE 2026-12-30: main c6ccc90, folder game-7cddc9a1e9)

The user: "make it so the read history can grab the generated heat map and then also export information about my teammates".
- `server/walks.js` notes a place every three seconds for you, your squad and your hires, and where they fought and fell. It goes in the raid's line as `way`, `spots` and `mates`. Somebody who left first is told how the others did once they are done (`together()`).
- `shared/data/trail.js` packs a way into about two letters a place. Raids older than the newest forty keep every fifth place of your own and lose the others' ways, not what they did.
- Records: "Where you go", heat over the map's picture (everyone, you, teammates; walking, fights; save as a picture). A raid's summary has a table of teammates and everybody's way through it.
- The file and the copy call them Teammate 1 and Hired 1 (`passOn()`). On your own screen they have their names.
- `test/walks.mjs`. 346 of 346 pass; the old suites fail in the same places as v2.45.

**Map flow.** `tools/playtest.mjs --flow DIR`, `tools/flow.mjs`, `tools/flowmap.mjs`: 384 raids, 48 a map. The report with the suggestions is `../kestrel-map-flow.html`. NOTHING ON THE MAPS HAS BEEN CHANGED: the user wants suggestions first. In about 20 of the raids the player stand-in sat in one place for minutes. All those places reach every exit, so it is the stand-in.

## v2.45: real art and quicker hands (branch `claude/together`, LIVE 2026-12-30: main e8c0843, folder game-f9d2452bc2)

#159 (UI and raid interaction), #160 (stash sections: `shared/items/sections.js`, `logistics.sections`) and Graphics' `art/v244-equipment-bivouac` (new guns, ammo, night vision, clothes, 62 Bivouac upgrades), all asked for by the user.
Mine: `stepReach()` in `server/raid.js`, `ACTION.CATCH_UP`. Pressing use while walking up to something was refused because the page is ahead of the server. A door frame never gets in the way at that distance (tried on every place on the Crossing).
Browser crashes in headless Edge at one address in msedge.dll, in all its processes at once, are Edge's own: the game went through the same steps 11 times without.

## v2.44: more to do out there (branch `claude/together`, LIVE 2026-12-30: main 7cb4f16, folder game-498377ce1e)

Merged from the others: PRs #151, #152, #154 to #158 (maps, interiors, menus), and `art/assay-wasp-finch-weather` (models, changing weather, snow that lies between raids: `client/worldSurface.js`, `server/weatherHistory.js`).
Bad weather hides people from enemies as well as on the screen: `server/ai/murk.js`, `MURK`, and the forecast now in `shared/world/weather.js`. Built here since v2.43:
- **Longer raids** (the user wants about 15 minutes in a squad): 25 minutes everywhere; four events instead of two (`server/incidents.js`); a strongbox on a time lock everybody hears, leads to hidden
  stashes, a job for every Roughneck (`server/stay.js`, `STAY`); Roughnecks come in 4.5 to 7 minutes late (`raid.late`). A day is two real hours, a year 30 real days (`DAY_RATE`, `EPOCH`).
- **Limbs.** Every borrowed coat has a chance of a limb kit and painkillers, sure from Good up (`SCAVENGER.MEND`, `PILLS`). Enemies mend a destroyed limb, standing still, only when it is quiet and nobody
  near is fighting, and drop it at a noise close by; painkillers when it is not (`mendLimb`, `BOT.LIMB`, `test/limbs.mjs`).
- **The two arms differ** (`BODY_SIDES`, `test/hands.mjs`): right is trigger, stock and draw; left is magazines and holding a long gun steady. A pistol needs only the right. `feltAs()` says it in the injury list.
- **Down with a pistol** (Ty's idea, through the user): it comes out after 2.5 s and can be fired and loaded, badly (`FLOOR`, `server/ai/floor.js`, `test/floor.mjs`). Whoever does is fair game for 8 s;
  whoever does not is left alone as before. Hires and enemies the same: about two in three downed contractors who have a pistol use it, never in the first seconds, and most of it misses.
- **Hired teammates gear up** (asked for, for both roles): better armour, helmet or gun, a pistol, rounds and dressings, off what you have looked at and left, or after it has lain there 30 s (`server/ai/gearing.js`,
  `HIRE.GEAR`, `test/gearing.mjs`). You are told what they took. What they found is on them if they fall; what the Bunk Room issued never is (`bot.issued`). It is theirs for that raid only.
  Found on the way: enemies put on ANY armour they came across, worse than their own too (the class was read from the wrong table), and left their magazines in the old vest. Both mended.
- **Missions about how you fight** (the user: "they should target action"): first shot, unseen, from above, close, with a gun taken in the same raid. Those that only asked for minutes or for not shooting are
  gone (`manner()` in raid.js says how somebody was stopped; `test/howKilled.mjs`). **Guns never touched** (`server/strange.js`, `STRANGE`, `test/strangeGuns.mjs`): a personal daily and weekly job, and
  money for the first person stopped with each gun. 4 daily and 5 weekly now.
- **You come in at least 45 m from any Viper or guard** where the map allows it (`RAID.SPAWN_FAR`); before, the nearest could be 27. `RAID.THREAT` set again on seven maps for that. Good gear, solo, 60 raids each:
  Crossing 72, Freight 63 (120 raids), Mill 50, Blackpine 42, Hotel 43, Quarry 50, Relay 32, Tunnels 30 (give or take 6).
- Ambushes, drops, convoys and uplinks at busy places (`busySite`); a hunted event (`server/hunters.js`); boss and event music (`server/lairs.js`, `client/score.js`, `tools/song.mjs`).

## v2.41 (live, main `6b4d6a6`): what happened, and nobody makes peace round a boss

(v2.40 is the Graphics chat's.)

**A page that says what happened** (asked for by the user: "a better death screen to explain what happened", helpful, not "on the side of cheating"). First tab after somebody is killed:
who it was and what they looked like, gun, ammunition and armour; who hit you, how often, from where; what your armour stopped; what was in your gun and bag; the last minute line by line; and
**the last 30 seconds to play back** on the map, as it was on your own screen. How many were with them is "at least", only the ones you saw, with a picture. Names are "???" until you have
been through their pockets, where the tag is. While one of your squad is still in there it leaves out where somebody you never saw was, and who is still up.
`server/story.js`, `client/ui/ending.js`, `client/ending.css`, `STORY` in tuning. It goes with the result (about 12 KB) and is never saved. `test/deathStory.mjs`, `test/pages.mjs`.
The raid log has `from`: damage by kind of enemy, so a boss fight can be read out of an exported log.

**Guards and whoever walks in on them do not make peace while a player is there** (`RAID.THREE_WAY`, `playerBy()` and `quarrel()` in brain.js; 0 turns it off). The user and two friends were
swarmed at the Registrar. Enemies fighting each other give up after 2.5 to 6 s and leave each other alone for 40 to 90, but never do that with a player, so everybody ended up shooting at the squad.
60 raids each way, three people in the user's gear, boss always in: harm they do each other a raid 40 -> 220; at peace while both are near 54% -> 24%; boss killed 66% -> 64%, all lost 38% -> 38%.
So it is a fairer mess and NOT an easier boss. Whole raids with and without it came out the same (77 % against 79 %).
Piercing rounds did not help (57% against 75%): ammunition was not what went wrong. `tools/playtest.mjs --boss 1` measures all this; `test/threeWay.mjs`.

**Things in Mail can go straight onto you** (asked for by the user): "Equip" when it has an empty place to go, "Carry" when it goes in a bag. `carry` in `settleMail()`, tried on a copy
first, so a stack that only half fits stays whole in Mail. `test/mail.mjs`, `test/pages.mjs`. The user has given moving the Roughneck Corner beside the coat rack to ChatGPT.

---

## v2.39 (live, main `2bdf764`): a supply report that can be finished

**"Search the restocked containers" could never be done** (the user and a squad tried Print Works several times). Two places in every raid are named on the task list with the
label "Supply report", and up to three boxes in each hold something extra. Nothing counted them: the task was a tip that looked like a task, and stayed there after every box was open.
Now `server/supplies.js` counts a restocked box when somebody searches it, for the whole squad, says "1 of 2 restocked boxes searched", and takes the task off the list when the last one is
done. New: 150 XP for each of the squad then (`SUPPLY_REPORT`), as for getting the lights back on. A box that a stranger emptied first still counts when you search it.
Which boxes they are is not told, only how many. What is in them has not changed. `test/supplies.mjs` finishes 48 places on all eight maps.

**The squad sees everybody's next Roughneck** in the line-up, where it said "Kit assigned at deployment" (the user asked). `tell()` in `server/squads.js` puts `coatShown(p)`
through the same public card as a Viper's kit: worn gear, face, weight and whether they can revive, never the pockets. The Team page names the gun. `test/squads.mjs` checks
that what the squad was shown is what each of them arrives in. Seen in a browser with three players, 1400x800 and 850x390.

**Looting waits its turn instead of being refused** (the user: "it says you are busy so you cant loot anymore", maybe at "a special container", maybe one "already looked in"). Found: nothing in the server
sticks for good in honest play (over 5,000 random rounds), but a great deal was refused. A box could not be opened while guns were being changed; every "take" was refused during a reload, a bandage or
stacking rounds; the courier's relay box said "Hands busy" with another box open or when pressed twice, and never opened afterwards; and a box looked in before opened at once while the search or the
transmission at another went on, so everything in it was refused. Now `later()` and `takeWaiting()` in raid.js keep the request and do it when the hands are free. The relay box opens by itself.
A stoppage, putting a gun away and coming back after a lost line can no longer leave anything half done. The exact raid the user saw was not reproduced, so ask again after this is live.

**Medicine is poured together** (asked for): drop one on another, or "Combine with the other" in its menu. Never by itself, because a bought one takes the raid stamp off.
**The Bivouac also builds from what the Viper carries** (`partsFound()`, `usePart()`), the stash first. **A paid exit counts the money on you**, wallets too, and the account.
**The "1" on the Bivouac tab** was a Roughneck upgrade that was ready; the page only said so by the colour of one tab. It has a button and a number now, and is the first card of the
station list, which used to say "Ready 0" beside the 1.
`test/busyHands.mjs` holds all of it.

## v2.38 (live, main `8fc74bc`): the next borrowed kit

**The Roughneck's kit is settled after the last Roughneck raid and can be looked at before going** (the user asked). `server/coat.js`: `nextCoat(p)` works it out from
`p.created` and `p.sides.scav.raids`, so nothing is saved and neither reloading, cancelling nor a Viper raid rolls another. A level or the coat rack counts at once and may
change it. The face is part of it, so the coat in the portrait is the one worn. The page gets `p.coat` (`coatShown()`); the raid gets its own, with new item numbers.
"See your next Roughneck kit" on the deploy page (`client/ui/nextCoat.js`, over `inspectKit.js`), and the loading screen lists it. `test/nextCoat.mjs`.
How good a kit is has not changed.

## v2.37 (live, main `043a08b`): into the open bag

**Shift-click goes into the bag or case that is open** (Ty's idea, with a picture of the stash). At home and in a raid: `openFor()` in `client/ui/inv.js`, the one on
top that has room. Full, it says so and nothing moves; in a raid an item is never dropped because the open bag would not have it. What is in the open one comes out as before.
Handlers and the Exchange keep what their page says a shift-click does (`fills: false`).
**Keep the mouse in the window** (the user asked, several monitors): Settings, Controls, off by default. `client/mouseLock.js`, held only while `outThere()` in main.js.
Losing it unasked is Esc: the browser swallows that key. Headless browsers refuse pointer lock (WrongDocumentError), so the browser's yes was stood in for: not yet
tried with a real mouse and two screens. `test/shiftPack.mjs`, `test/mouseLock.mjs`.

## v2.36 (live, main `00a3591`): a corner for the Roughnecks

**Roughneck Corner** (the user asked for it, first on Discord and then in chat). A tab in the Bivouac dock beside Skills with five upgrades of three
levels, only for Roughneck raids: Scrounger (searching up to 20% faster), Deep Pockets (8 to 15 pockets in the borrowed coat), Street Legs (running tires
you up to 20% less), Patch Job (common medicine up to 30% faster) and Known Face (Maren pays up to 50% of the worth, from 40%). Numbers in
`SCAVENGER.CORNER`, the list in `shared/data/projects.js`. It makes Roughneck raids a little easier, and that was said openly. Vipers get nothing from it.
**Parts a few at a time** (Ty's idea). Every station and every upgrade in the corner takes parts as they are found: `addParts()` in economy.js,
kept in `profile.parts`. The money is due when it is built. What is handed in no longer counts as wanted, and stays there.
**The start page puts itself right.** Ty saw "Failed to fetch dynamically imported module": the browser had kept a page whose version folder is gone
(only five are kept). `index.html` now fetches the page past the browser's memory, and loads the new version once.
A gun handed in or used for crafting is the least valuable one first.

`test/corner.mjs`, `test/startPage.mjs`; the random pressers hand in parts too. `test/suites/fuzz.js` counted neither money in wallets nor mixed magazines
and called them lost: fixed. Known: 25 of the older files in `test/suites/` fail the same way on v2.35 as here. They describe the game as it was
before the redesign and are not part of the release check, which is every `test/*.mjs`.

## v2.35 (live, main `aba82bd`): take stock

- The user asked for a better pause menu in a raid (over Discord, then yes in chat). `client/ui/raidMenu.js`, facts in `client/ui/pauseFacts.js`, looks in `client/pause.css`.
- It shows time left, health and injuries, exits, quests on this map and the squad, all from what the page knows already (`pauseInfo` in main.js), four times a second. What is redrawn holds no buttons.
- Map, Journal, Bag, Controls and Settings from one place. M and Tab work while it is open. Esc and back go one step at a time, and Esc is for the menu first, even while something is being done.
- "You are being hit" for five seconds after a hit (`game.hitAt`). Giving up still takes two different buttons and now lists what is lost, insured and safe.
- Lesson: `replaceChildren(false)` writes the word "false" in a real browser. The pretend one in `test/pauseMenu.mjs` does now too.

## v2.33 (live 2026-12-29, 6ef23c7): in your hands

- Asked for by a friend of the user on a PS5 controller, then by the user: "optimize the entire controller experience".
- **Take all** (`takeAll` in server/raid.js, R1), the pointer goes from item to item (`client/ui/lootLead.js`), and up to four open boxes (`lids` in client/ui/inv.js).
- **Controller on every page**: `client/padPlaces.js` (where a page starts, its parts, what is on top) and `client/padpointer.js`. Before: the pointer stayed over nothing after changing page, Handlers took up to 63 presses to cross, back did not close the map before a raid, a drop-down went one step at a time, hints said Esc.
- A trigger held while the bag closes does not fire. A nudged mouse no longer moves the controller pointer.
- Tests: takeAll, lootLead, padPages (a small stand-in page), and names now finds a name in a text that is nowhere else in its file. That one had stopped every box from opening, and no test saw it, only the browser did.
- Lesson: a hidden browser pane draws once a second, so short presses are missed. Show the pane before testing a controller.

## v2.30 (live 2026-12-29, 67d9db0): with you

- **Hired teammates really do run now.** The user said it twice. The v2.17 test ran an empty map, where they always kept up. In a live raid they stayed to finish every fight: over 10 m behind 18 to 58% of the time on six maps, now 11 to 22%. `calledAway` and `legs` in server/ai/hires.js. `test/hiresRun.mjs` now also runs with people in the raid and jogs sideways. Lesson: measure a teammate with enemies about.
- **Button icons** for Xbox, PlayStation, Steam and Switch: `client/ui/padGlyph.js`, `styleOf` in client/padmap.js, chosen under Controller settings.
- **Handlers remember grid or list** (`kestrel.shelf`), grid to start with.
- Interface draft #140 and Graphics v2.29 are in.
- Snapshots by snap.sh need the `debug` folder or test/modules.mjs fails.

## Fights that fizzle: v2.28, live (2026-12-29)

- User: "work on the longer fights". Viper fights on Checkpoint, Freight, Mill and Hotel, good gear, alone: 53 s on average, half over 36 to 47 s, 38% over a minute.
- **How they end** (120 raids): 72% by parting, 17% you die, 12% all of them down. A third part with nobody lost, half of those within 6 s.
- `onTheHeels` in pursuit.js, `HUNT.WARM`, `HUNT.CAREFUL`: they run to where you were seen last and go carefully for the last 9 m. Fights over within 15 s: 35% to about 25% (289 and 269 fights). Half last over 44 to 46 s. The average has hardly moved (54 s), nor has survival (58 to 62%, within chance).
- Sneaking off without blood or noise: found 25 of 84, against 35 of 84 before.
- **Tried, about 100 raids each, and left out:** the whole team falling back when one dies (shorter, 39 s, and easier: they lose you), the same over 5 to 12 m, hunting sooner, one look from a corner instead of two, shorter looks, trailing for longer, much more covering fire.
- 62% of downed Vipers are got up again already. What is left that would make fights longer is how many of them there are and how much each can take. Both are the user's to decide.
- `playtest.mjs --set` takes names inside names: `BOT.STAND.LOOKS=1`.
- The user's Quarry raid on v2.26: out alone, five Vipers in the two minutes from 1:12 to 3:09. One tick of 63 ms in it: not reproduced in 90,000 ticks there, none over 20 ms.

## Stabilising, slow loaders (v2.28, live)

- Stabilising a downed teammate takes anything that stops a bleed, cheapest kind first (`dressing` in server/mates.js). A kit pays BLEED_COST points.
- A squad raid waits SQUAD.GO_MOST (5 min) for everybody to load, not 2. Somebody silent for SQUAD.GO (2 min) is still dropped, and the message names who did not make it.

## Slower levels, v2.25 (2026-12-29)

- The user, on being told the new quests add 66,500 XP: "maybe we ramp up exp required for leveling?" Level 5 is as before; 10 costs 13% more in all, 16 28%, 20 36%, 30 50%.
- The user chose to squish: nobody's XP is touched, so levels past 5 come down (10 to 9, 16 to 14, 20 to 17, 30 to 24 or 25). A message in the mail says so once. Somebody who had only just reached level 6, 7 or 9 may have Quarry, Relay or Tunnels shut for up to about 2,400 XP; the user knows.
- Enemies are matched to your level, so they come down with it.
- `levelXp`, `XP_CURVE` in shared/data/traders.js, the change-over in server/profiles.js.
- Also in v2.25: GPT Interface's draft #134 at `c52d18b`, handlers, Line Exchange and home Gunsmith (client/ui/tradeDesk.js, tradeValues.js, client/trade.css). Display only; prices come from `askPrice`, as on the server.
- v2.21 to v2.23 have entries in the release's HANDOFF.md.

## One story leads to another: quests, Dump and Kit Up v2.21 (2026-12-29)

- The user: too many "reach somewhere and get out alive"; wants fetching, keys, planting, ambushes both ways, supply drops, daily and weekly missions, more story arcs, "more multiple part ones".
- 151 jobs: 21 main story, 99 in 16 arcs, 31 side. `shared/data/fieldwork.js` (goals, FINDS, KEYS, new jobs), `arcs.js`, `missions.js`, `server/errands.js`. Saves bind to quest ids and goal positions: goals were replaced in place, never reordered.
- `server/errands.js`, not `fieldwork.js`: `server/fieldWork.js` is a different file, and Windows does not tell the two names apart.
- **A call for help brought up to ten people.** It stops at about one team now (three, counting whoever follows the first). A call from upstairs or underground is heard at ground level. `/tmp/amb.mjs`-style check: stand still 150 s after the call and count who comes within 22 m.
- New jobs add about 66,500 XP, so levels come faster. Not compensated for anywhere.
- Out alive, good gear, 80 raids a map: 69, 54, 50, 41, 50, 36, 32, 15. The Hotel at 2.3 is first measured here; no map moved by more than chance.
- The user: Freight, Mill and Blackpine up a little, the Hotel down. Forgiveness 4, 3.9, 3.4, 2.2: 60 (read off 3.8 to 4.4), 59, 52, 44%. **One 160-raid sample can be 8 points out:** Freight gave 61 at 3.9 and 51 at 3.8. Fit a line through every setting tried.
- Cleaning kits have points like the Armourer Roll (`points` in registry.js). Only the Tourniquet has one use; Cinder Clot 2 and Harbor Clamp 6, checked.
- **Dump and Kit Up** went by a list of ids, so everything added since was dumped. `SUPPLIES` in shared/items/dump.js goes by what an item does; test/dump.mjs fails if a medical item or food has no kind. `kitNeeds` is what Kit Up fetches. Settings are per device (`kestrel.dump.1`), and old ones load.

## Reasons to be there: quests, levels, ranges, bosses, v2.18 (2026-12-29)

- The user: "ai should go towards quests they would be doing at that level", leave with a full bag; contractors evened out, "around your level", mixed squads; then "it should be ranges", their own numbers, Quarry and Relay swapped.
- `server/ai/orders.js`, `server/ai/rooms.js`, `RAID.THREAT` ranges, `LEVELS`, `along()` in sections.js.
- Out alive, a bot that takes loot, with the new bosses: good gear 45%, starting kit 27, late 49, one hire 58. By map with good gear: 69, 55, 64, 42, 35, 38, 39, 15 (80 raids each, about 11 points either way), on raids the numbers were not set on.
- After v2.18 the user found Relay, Quarry and Millrace too easy: 3.5, 2.35 and 1.35, and the Hotel up to 2.3. 160 raids each: Mill 54%, Hotel 44, Quarry 32, Relay 29. Sent to gameplay for v2.19 on issue #129. **80 raids are not enough to set a map by:** Relay came out at 39 and 21% on neighbouring values.
- **Tried and undone:** leaving as soon as a job is done emptied the map by a third. Comparing followers with `leader.step` put them 30 m in front.
- **A median can hide it:** `test/ambushed.mjs` failed on 99 s with the same 58% shooting back as live. It counts the share now.
- The user: "make bosses more dangerous", "add more guards", hired teammates "need to sprint when you sprint". `RAID.GUARDS`, `RAID.UNFORGIVING`, `keepsUp`, test/bossGuards.mjs, test/hiresRun.mjs.
- **Running out of breath, not deciding late,** was most of why hired teammates fell behind: they carry more than you. They share your breath while they follow.
- Audit of v2.14 is in the release's HANDOFF.md. A trigger pull during a pickup was lost: test/lootTrigger.mjs.
- `playtest.mjs --set RAID.THREAT={...}` takes JSON: write 0.9, not .9.

## Anatomical aiming balanced, and work at a stop, v2.11 (2026-12-29)

- GPT's #112 gives everybody 18 body shapes. The user: no immunity, no rerolling, balance by behaviour; then "i dont want it too easy", "keep optimizing the ai so that they act like real contractors", "and real scavs".
- `server/ai/marks.js`, `server/ai/halts.js`, `HANDS` steadier. Fixed: a crash in `pin` with `seen` null (live since v2.03), ricochet height.
- Same seeds, v2.08 to v2.11: good gear 55 to 45%, starting kit 35 to 36%, late 67 to 59%, one hire 75 to 67%. The user chose the harder of the two settings; Checkpoint 95 to 72 was named to them.
- **Tried and undone:** `HANDS.aim` 0.028 (69% out, too easy), 0.018 (57% on v2.03's yardstick). Lowering `BOT_WILD` did nothing. Holding fire while the gun swings, under fire too: ambushed contractors took 5.6 s to answer.
- **My mistake, caught by `test/squadThreat.mjs`:** a sed for `UNDER:` also hit `SOUNDER:` and gave contractors 14% better kit. Match whole words in tuning.js.
- **Measuring:** 14 or even 42 staged getaways are not enough (24% and 48% from the same code; 168 say 35%). Pin `startMinute` and `startDay`.
- The user's own log, 17 raids: 11 of 12 out as a contractor, all ten with gear from level 4, most at the Checkpoint with 300,000 to 500,000 on them. They say their gear is too good for the area.

## Teamwork and the hunt, was v2.05 on this side, goes out with v2.11 (2026-12-28)

- User: "They should communicate with their team", "They should cover fire and make sure to split up", then "they should search tactically but if you sneak away and they dont have a blood trail or noise to follow you can get away", a team that is hurt and low "may just choose to back off", and "they should hunt like normal players": anybody they fight, not only players.
- `server/ai/pursuit.js`: one hunt at a time for a team, one team for a person. Clues are the last place, noise, and blood (`raid.blood`, kept for everybody). `test/pursuit.mjs`: quiet 3 of 14 found, bleeding 11, noisy 14, a spent team lets go 8 of 14 and finds nobody.
- **Tried and undone:** hunting players only (the user said no). **Fixed on the way:** with teammates after different people the hunt was made anew all the time, 180 a raid. Now 13 over the whole map.
- Fight length is unchanged, about 50 s on average. Making both sides miss far more gave 60 s and 81% survival.
- Survival alone with good gear: 65% against 62% (128 raids each way, noise).

## Clean gunfire: branch claude/gun-audio, v2.03 candidate (2026-12-28)

- The user: "firing a bunch of a gun sounded like it was breaking the game audio". Three second echoes added up at 16 shots a second. Measured offline, fixed in audio.js and raidMix.js.
- test/masher.mjs and test/moneyLoops.mjs.

## Fire and wedged doors: branch claude/with-supplies, v1.100 (2026-12-28)

- ChatGPT's v1.94 to v1.98 merged in. `server/ai/hazards.js`, `shutOut` in brain.js, grenades thrown by effect.
- Found by trying them in small scenes: decoys already worked, fire was mostly fine, wedged doors were not. A way round that brushes the same door is no way round: they give up on a door that stops them twice.

## Raids that answer to your squad: branch claude/squad-fights, v1.99 candidate (2026-12-28)

- `raid.crew`, `SQUAD.GEAR / BOSS / ALLOWANCE`. Two people used to get out 75% of the time and three 83%, against about 57% alone. Now 66 and 72. No extra enemies: that still needs the user's yes.
- Saves: 3,000 broken on purpose, about 70 would not open. The magazine seated in a gun was never checked. `test/damaged.mjs` breaks 2,500 every run.

## Scavengers dig in: branch claude/smooth-ai, v1.97 candidate (2026-12-28)

- The user: "scavs should react a little closer to contractors just less grouped up, less tactical with a small chance to run away, they get overpowered because they have worse gear". `BOT.LOCAL`, `BOT.RUNS`.
- Found by watching 64 raids for people changing their mind too often: every gunshot in earshot made them drop the magazine they were filling and begin again. Also: out of cover the moment they got there, and followers stopping at each step.
- Rounds scavengers fire, same 48 raids: 210 to 350. Killed while running away: 19% to 4%.

## Longer fights: branch claude/long-fights, v1.93 candidate (2026-12-28)

- The user: "i want gun fights against contractors to last a few minutes not 8 seconds", then "it seems to be more of the scavs are dumb than the contractors".
- What sets the length is how many of them there are, not how tough: one man 6 s, two 17 s, three 32 s, four or more 72 s. 40% of fights were against one. Hence `RAID.TEAM`.
- Then how long each can be seen. Nearly all hits land while they run to cover, so cover is picked by the open ground on the way there.
- Tougher armour was tried (16 a class) and taken out: it hardly lengthened anything, and armour-piercing no longer got through a class 4 vest.
- Median over the usual maps now 24 to 47 s, a quarter over 55 to 89. "A few minutes" is still rare.
- Scavengers: 40% of the time in view they had their backs to you, and 29% died without firing. Now 15% and 11%.
- A jog, for everybody: "you should be able to somewhat jog just not sprint". test/jog.mjs.

## The Bunk Room: branch claude/crew, v1.89 candidate (2026-12-28)

- The user: "can we add the ai teammates and stuff you have done into the game?" Station `crew` in STATIONS, rules in shared/data/crew.js, numbers in
  `CREW` (shared/tuning.js), saved as `p.crew = [{ name, face, out, stay? }]`, made good by server/crewList.js on every load. An old save starts with an empty list.
- They join in `deploy` before the first tick, only for a contractor, and never in an open raid. With two players it is the leader's first who comes.
- Whoever is dead when you finish misses `CREW.AWAY[Sick Bay level]` raids. A raid counts from `CREW.COUNTS` seconds. Never less than one.
- Their guns, armour and helmet are not on the body: the Bunk Room would otherwise be a free gun shop. Pockets are, and nothing in them counts as found in raid.
- Orders: T, Y, the bag, Stay/Follow on glass, D-pad right on a controller when no friend is along.
- test/modules.mjs is new: a doubled name in client/main.js passed all 126 tests and the page did not start.
- Solo raids are unchanged by this. Reviving enemies: 216 raids on three maps, 46% out against 51% on v1.83, which is within chance.
- v1.85 (graphics: new Kestrel Crossing and Freight Yard, stairs you walk) came in underneath. On those two maps, 48 raids each, usual gear: alone 83 and 69% out,
  with two hires 100 and 77%. Hires get home 90 and 69%.
- Found by trying many spots instead of one: a helper under fire shot back through whoever lay there (squadInTheWay ignored the downed), and a hire told to
  hold fire only noticed you shooting if somebody was in front of them that very second. test/crewStairs.mjs covers floors and falling on a flight.
- v1.86 and v1.87 (graphics: all eight maps rebuilt) came in underneath, and THREAT was measured again for them.
- The user met a man with an empty gun who "just walked away as i killed him". Reproduced: 14 of 23 contractors walked or strafed in plain view with nothing to fire.
  Cover dashes were off because they were meant to shoot on the way. Now `getAway`: 2 of 25. Everybody carries more rounds and medicine, some locals come in twos and threes.
- NEXT, asked 2026-12-28: "i want gun fights against contractors to last a few minutes not 8 seconds".
- Seen on screen at 1100x700 and 760x525. Not tried on a real controller or phone, nor with a real second player.

## Getting each other up, hires, squads: branch claude/squads, shipped with the Bunk Room (2026-12-28)

- The user: "yes work on all of that", while the maps are redone. Everything here works on any map. No screens, no save fields.
- `server/ai/aid.js`: enemies go down instead of dying when one of theirs is within 30 m and one of the two has a Kick Start. A quarter of
  contractors carry one, 15% of guards, 3% of locals. Once each, 45 s, 6 s to do it, used up. A hit stops it. They can be finished off.
  The kill counts when they are dead.
- **No harder overall.** Alone, usual gear, 72 raids a map, out alive before and after: Checkpoint 83 to 90%, Mill 69 to 68, Hotel 67 to 56,
  Relay 37 to 46, Tunnels 37 to 36, all 59 to 59. One map moves by 8 or so by chance alone. Somebody gets up about every other raid.
- `server/ai/hires.js`: the head for hires. `hire(raid, player, { level })` in server/raid.js puts one in; nothing in the game calls it yet.
  `raidAsk { op:'order', do:'follow'|'hold'|'quiet', on, id }`. They are rows in the snapshot's list of mates like friends, and `help` works on them.
  `p.hires` at the end says who got home. Enemies aim at them as they do at a player (`mercy`). Their kills are nobody's XP and no quest's.
- Two hires, each with a Kick Start, 36 raids a map against alone on the same raids: Checkpoint 86 to 97%, Mill 75 to 75, Hotel 61 to 78, Relay 39 to 56, Tunnels 36 to 50.
  They get home 82, 58, 72, 53, 39% of the time. At first enemies aimed at them more sharply than at you and 17% got home on Mill.
- `tools/playtest.mjs --squad 5 --hires 2`: friends who stay together and get each other up. Share of people out, 45 people a map, one, three, five:
  Checkpoint 86, 87, 89; Mill 75, 91, 91; Hotel 61, 78, 69; Relay 39, 67, 69; Tunnels 36, 20, 62. Only 9 to 15 raids each, so rough.
- `tools/check-maps.mjs`: finds one way in, blocked, stuck, long stretches in the open, starts in view of guards.
- **Not tried on a screen.** Two failures in test/suites/bots.js are older than this.

## Wake up, v1.83

The owner: "the ai don't seem like they sprint right now, when you start shooting them they seem clueless". Both true, found with `test/ambushed.mjs`: on the Checkpoint half the contractors had not found whoever was shooting at them after 7 seconds.

- MERCY and THREAT slowed noticing even while you were firing at them. It now stops for `BOT.STUNG` seconds towards where the rounds come from. **Raising mercy must never make anybody ignore gunfire.**
- Sprinting was decided by how many steps of the path were left, and shortcuts eat the steps. Now by metres (`BOT.RUN_OVER`).
- Aiming down sights while moving to cover slowed them to a crawl. Only once they are there.
- Shot at by somebody unseen: locals run flat out, `BOT.BACK_OFF` of contractors go backwards shooting. Hiding or camping in the open side of a place no longer counts as cover.

## A test player that plays like a person

`tools/playtest.mjs` plays whole raids: box to box, cover when shot at, leaning out to fire, wounds dressed out of sight, then an exit. It uses the enemies' head in a player's seat.
Against a real player's six contractor raids on Checkpoint and Freight (83% out, 3 kills, 37% hit, 8.1 min, 14 boxes) it got 86% out, 4.3 kills, 31% hit, 9 min, 14 boxes in good gear.

Out alive, 24 raids a map, v1.71 then v1.73:

| map (level) | good gear | starting gear |
|---|---|---|
| Checkpoint (1) | 71, 71 | 42, 46 |
| Freight (3) | 88, 71 | 54, 46 |
| Mill (3) | 67, 63 | 58, 33 |
| Blackpine (4) | 88, 46 | 46, 21 |
| Resort (5) | 83, 75 | 58, 25 |
| Quarry (6) | 79, 58 | 46, 33 |
| Relay (7) | 83, 58 | 46, 42 |
| Tunnels (9) | 67, 58 | 21, 13 |
| all | 78, 63 | 46, 32 |

The owner's rule, 2026-12-27: late maps with starting gear should be really low. Do not level the maps out for a starting kit.

### Harder ground, v1.77

The owner: "each map should get more difficult", bosses may "appear more often not more bosses", and a starting kit should be down to small numbers by the Tunnels, because a geared and levelled character is much stronger by then.
Set with the last THREAT number (times MERCY) and the boss chance only. Aim, levels, gear and head counts are as they were. Out alive, 60 raids a map on fresh seeds (one result is good to about 6 points either way):

| map (level) | starting kit | usual kit, level 8 | late kit, level 12 with skills |
|---|---|---|---|
| Checkpoint (1) | 62 | 92 | |
| Freight (3) | 55 | 68 | |
| Mill (3) | 57 | 75 | |
| Blackpine (4) | 50 | 75 | |
| Resort (5) | 43 | 65 | 77 |
| Quarry (6) | 35 | 42 | 47 |
| Relay (7) | 27 | 45 | 52 |
| Tunnels (9) | 12 | 35 | 37 |

## Bags, boxes and bodies (v1.5) - 2026-12-26, branch `claude/systems`

Asked for by the user. `item.pack` is the inside of a backpack nobody wears, or of a stash box (`type: 'case'`); `inv.bag` is still the one on your back.
Grids are named `pack:<uid>`, and `loot:<slot>` on a body (`layOut`). `locate().root` says where a thing is in the end. Only `gridsIn()` knows how to
go through them all: use it, `everyItem` or `countIn`, never `grid.items` alone. A packed bag goes in no other bag. `RAID.FRISK` is the order and the
seconds; `known` on a body is how far each player got, and the rest is not sent. ChatGPT's v1.4 (raid population) is merged in.

## Keepsakes, richer safes and a wrong id - 2026-12-26, branch `claude/systems`

`2d57410` went out with a mistake: a new treasure used the id `l-seal`, which was already the Lead Freight Seal that "Customs Stamp" asks for. The
new one is `l-crest` now and the freight seal is back. Also fixed: "Hand over" never got its answer, because the goal's number replaced the request's.

Eighteen keepsakes and a last scavenger job. Safes, one per map and locked, average about 340,000 (were 175,000 at danger 2), hardly ever under 40,000.
Keepsakes: 35% of safes, 35% of bosses, 0.8% of other boxes times danger, 1.2% of bodies.

## As you were, money, and two stations - 2026-12-26, branch `claude/systems`

All asked for by the user. You start with exactly the health, food and water you had, dead or alive; a part at 0 starts at 1.
Going straight back in after a typical death (chest at 1, everything else 60%), simulated, 150 raids a map, share that got out:

| Checkpoint | Freight | Hotel | Relay | Tunnels |
|---|---|---|---|---|
| 31% (whole: 38%) | 50% (56%) | 23% (31%) | 23% (37%) | 34% (49%) |

Waiting: a chest at 1 is out of danger in about 10 minutes, 5 with Sick Bay 2. Ridgeway puts it all right at once for about 3,250.

Banknotes, wallet, key ring, Coat Rack (3 levels), Ethereum Miner (3 levels: a coin in 24, 16 or 10 hours, holds 2, 3 or 4), five new treasures.
An average box is worth a little more than before, nearly all of it from the rare finds: most boxes are as they were.

## Raid log and Stats page - 2026-12-25, branch `claude/systems`

The user finds the current version hard and asked for numbers to tune it by. Difficulty has NOT been touched since
they said so: wait for an export (`node tools/raids.mjs <file> --each`), then change `RAID.MERCY`, `LOCALS_*` or
`SQUADS_IN`. `rules` was `0a1a` when the log was added.

## Who is about, and when - 2026-12-25, branch `claude/systems`

The user: few scavengers at the start and more towards the end; contractors all at the start and only fewer after
that, by death or by leaving; and everybody loots. Averages over 8 whole raids per map:

| Share of the raid gone | Locals | Contractors |
|---|---|---|
| start | 4 | 3 to 6 |
| half | 10 | 1 to 2 |
| 95% | 14 | about none |

Before this, contractors kept arriving all raid. Without `breakOff()` they were all dead by a quarter of the
way through, having found each other in the first two minutes. About two in five now get out alive. Bots go through roughly
half the boxes on a map by the end, so what is left late is thinner.

`tools/balance.mjs`, published version then this one: Checkpoint 79% to 71% out, Hotel 53% to 47% (300 raids
each), Freight 44% to 53%, Relay 32% to 39%, Tunnels 40% to 35%. Crowding is unchanged within noise. The tool
only plays the first few minutes, so the busier end of a raid needs a person's opinion.

## Bots, saves and speed - 2026-12-25, branch `claude/systems`

Built on Codex's winter release (GitHub main `8751aaf`). `node tools/balance.mjs`, the same clumsy player
before and after. "Came" is how many people reached or went looking for a player who fires, kills somebody
and then stands still for a minute.

| Map | Got out | Came | Came, worst tenth of raids | Raids |
|---|---|---|---|---|
| Customs Checkpoint | 53% to 79% | 3.7 to 2.8 | 7 to 6 | 240 / 400 |
| Kestrelhorn Hotel | 33% to 53% | 4.5 to 3.0 | 9 to 6 | 240 / 200 |
| Freight Yard | 28% to 38% | 2.8 to 2.0 | 5 to 5 | 60 / 120 |
| Summit Relay | 13% to 31% | 2.8 to 2.2 | 7 to 4 | 60 / 120 |
| Tunnel Complex | 27% to 43% | 3.9 to 1.9 | 7 to 4 | 60 / 120 |

A 20-minute Relay raid: 93 people held in memory became 18; a late tick went from 0.17 to 0.07 ms.

Bugs fixed:
- A damaged save became a brand new character. An unknown item, or a save older than a field, crashed the login.
- Taking the same thing in and out of a box counted as finding it again, every time.
- Insurance on an open raid was lost if the server stopped in the next 90 seconds.
- Money from a flea sale while you were away was never written down.
- "Somewhere near here" usually found nowhere, so bots seldom took cover and squads bunched up.
- Dead bots were stepped, and kept, until the raid ended.
- Any hole in the floor between two people let them see each other, however far off it was, and roofs did
  not count at all. Standing upstairs at the Checkpoint for 36 minutes drew 181 rounds from downstairs; now 12.
- A round could go down a hole but never up one, so nobody upstairs could be hit from below.

Still failing on purpose, for Codex: five new guns sound the same as an old one (`synth.js`), and nine
landmarks are used on more than one map (`maps.js`).

## The full game - 2026-12-25

### Difficulty, measured

240 simulated raids per map with a clumsy scripted player: 0.35s reactions, wobbling aim, starting
kit, walking straight at an exit. It never uses cover, so a person should do better.

| Map | Got out | Kills per raid | Dead within 15s |
|---|---|---|---|
| Customs Checkpoint | 40% | 2.8 | 1% |
| Kestrelhorn Hotel | 42% | 1.6 | 2% |
| Tunnel Complex | 35% | 1.5 | 2% |

With the clearer spawns but `RAID.MERCY` at 1 everywhere, the same player got out of the Checkpoint 18%
of the time and died within 15 seconds in 22% of raids (60 raids, so rougher numbers).

### Bugs found by playing it

- You could leave 22 seconds after arriving, by an exit next to your spawn.
- Bots stood 12m from where you arrived.
- A closed exit was still painted green on the ground.
- The flea form offered to list things the server would always refuse.
- Giving up said you had bled to death.

### Third round of play feedback

- Fog now stops at walls both ways and round corners. Stairs work from anywhere beside them on one tap
  (checked live: up, down, held, released).
- Graphics: real materials, contact shade, roofs that keep the sun out, film exposure. 2.4 to 4.9 ms a
  frame at 633x796 on this machine; `view.keepUp()` lowers sharpness on slower ones.
- Sound: ten separate guns, five kinds of place, no voices. Measured with `debug/ears.js`, never heard:
  0.7 s after a carbine shot, a hall is 24 dB down and a tunnel only 15.
  **Ask the user how it sounds.**

### Seen working in a browser

Drag and drop, kit up, insure, searching, looting a body, bleeding then dressing it and healing,
death, extraction and giving up, rejoining a raid after a reload, two windows in one raid, flea buying
and listing, repair, all three maps, stairs. Prediction error under 0.1cm with no corrections.
**Not checked: how it sounds.** Nobody has listened to it yet.

---

## M1 - Foundation and netcode

**Goal: two browser tabs, on one authoritative server, seeing each other move.** Done.

### What landed

- Node process serving HTTP and WebSocket on **port 7787**. One command to start, one address for
  a LAN player.
- The `shared/` boundary, enforced by a source scan rather than by discipline.
- Fixed 30Hz sim, 15Hz snapshots, one accumulator clock for every raid on the process.
- Tile grid with DDA raycasting and circle collision. Materials whose solidity, opacity and
  stopping power are independent - so glass, chain fence and plywood already behave differently
  from each other and from concrete, three milestones before anything shoots.
- Movement with acceleration, stance, and a directional speed penalty (backpedalling is 62% of
  forward). Sprint requires moving roughly where you are looking.
- Client-side prediction with rewind-and-replay reconciliation; remote actors interpolated, never
  extrapolated.
- `sanitiseCommand()` as a single trust boundary.
- Customs Checkpoint greybox, 72x44m, authored as ASCII, with six spawn groups and five extracts.
- 369 headless checks, and `window.DBG` for what only exists with a live socket.

### Recorded baselines

Movement's fingerprint. These move whenever acceleration, friction, the directional factors, the
stance model or the collision resolver change. A drift is a prompt to confirm the change was
intended, then re-record here - not automatically a failure.

| Baseline | Value | Tolerance |
|---|---|---|
| sprint metres per tick | 0.1733 | 0.0005 |
| speed after one tick of input | 0.8667 m/s | 0.002 |
| ticks to reach walk speed | 3 | 0 |
| ticks to stop from walk | 3 | 0 |
| backpedal speed | 1.612 m/s | 0.002 |
| determinism script end x | 7.9914 | 0.0005 |
| determinism script end y | 7.3399 | 0.0005 |

### Verification log

Run with two browser tabs against one server, both driven through the real input path
(`DBG.hold()` dispatches keyboard events; nothing pokes the actor directly).

- **Prediction:** worst error **0.06 cm**, **zero** reconciles over normal play. The reconcile
  epsilon is 0.8cm and the wire quantum is 0.1cm, so there is a comfortable margin between
  "quantisation" and "disagreement".
- **Reconciliation fires:** `DBG.desync()` teleported the client 7.2m. The server dragged it back
  within one snapshot, exactly one reconcile recorded.
- **Two clients:** player one at (60.50, 11.50), player two reported it at (60.5, 11.5) from the
  other side of the map. Reverse direction identical.
- **Movement propagates:** player two walked east at 3.12m over 1.2s - 2.6 m/s, exactly
  `SPEED_WALK` - and player one observed it live and interpolated.
- **Collision is real, and shared:** the northward walk stopped dead against the warehouse racking;
  the southward walk stopped against the customs-hall window. Both correct on both clients.
- **Bandwidth:** ~110 bytes per snapshot with two actors; roughly 1 KiB/s up, 2 KiB/s down.
- `DBG.validate()` clean on both clients throughout.

### Bugs found and fixed during M1

1. **The impound spawn was centred inside a snowbank.** Found by the map reachability suite - but
   only after the suite itself was fixed: its flood fill marked tiles as visited *before* testing
   whether they were walkable, so every wall adjacent to open ground read as reached and the
   unreachable spawn passed. A test that cannot fail is worse than no test.
2. **The Smuggler Cut extract was inside a snowbank** too. Same suite, once it worked.
3. **The command clock was on `requestAnimationFrame`.** Discovered because the Browser pane
   refuses to composite, so rAF never fired and the client sent nothing. That is a testing
   annoyance; the real bug it exposed is that alt-tabbing mid-raid would have gone silent, and the
   server repeats a silent player's last command - so you would keep sprinting into a wall, in a
   game you can be killed in while you are not looking. Commands now run on `setInterval`, and
   going hidden clears held input so you come to a stop.
4. **The client never learned its own latency.** The server measured RTT from its heartbeat and
   kept it to itself; the HUD showed 0ms permanently. It now rides along on the snapshot.
5. **The first snapshot was counted as a prediction failure.** The client joins knowing its actor
   id but not its position, so the first correction is the whole distance to spawn - tens of
   metres. That is the absence of a prediction, not a bad one, and it was poisoning the worst-error
   statistic that says whether the netcode is healthy.
6. **The camera showed the void past the map edge**, filling a third of a tall viewport with
   nothing. Now clamped, and centred on any axis where the map is smaller than the viewport.

### Known gaps, deliberately left for later milestones

- **The interest set is `null`** - every client is told about every actor. There is no vision model
  to filter on until M2, and a client-side fog over a server that sends everything is decoration.
  This is the single most important thing M2 closes.
- **No lag compensation.** Remotes are drawn ~107ms in the past. That debt gets paid at M3, when
  the server rewinds the world to what the shooter actually saw before resolving a hit.
- No bots, no items, no health, no shooting, no persistence. Raids never end except on the timer,
  and extraction zones are drawn but do nothing.
- Command batches are not yet redundant - one dropped packet costs one tick of input. Cheap to fix
  at M2 by resending the last few unacknowledged commands in every packet.

---

## M2 - Vision, sound, and interest management

**Goal: the fog is a property of the protocol, not of the renderer.** Done.

### What landed

- **`shared/sim/vision.js`** - the cone (about 100 degrees, 46m) plus a 4.5m all-round awareness
  radius, both blocked by geometry. Two perception levels that mean different things: `SEEN` (you
  are looking at them) and `AWARE` (you know somebody is there). Prone and crouched bodies are
  harder to pick out, so going flat is real concealment.
- **Interest-managed snapshots.** Every packet is built against a vision query. An actor you
  cannot perceive is not flagged hidden and not sent stale - it is absent. `interest.js` asserts
  the hidden position does not appear anywhere in the serialised bytes.
- **`shared/sim/sound.js`** - footsteps emitted per metre travelled, loudness by stance and gait
  (a sprint carries 26m, a crouch 8m), attenuated by material on the path, and **fuzzed per
  listener on the server** so hearing gives a direction and a rough distance rather than a map pin.
- **Fog rendering** - visibility polygons that throw real shadows through doorways, terrain dimmed
  rather than hidden, sound markers whose ring size grows as confidence falls.
- **Command redundancy** - each packet repeats the last three commands, so one dropped packet no
  longer costs a visible stutter. The server drops duplicates by sequence rather than renumbering.
- **`test/suites/server.js`** - server integration against the real raid with a fake socket.

### Bugs found and fixed during M2

1. **Sound attenuation counted opaque TILES instead of metres of material.** A ray meeting a wall
   square-on enters one tile of it; the same ray at a shallow angle clips three or four tiles of
   the *same* wall, so it was charged `0.55^3` where `0.55` was correct. The effect was that
   somebody sprinting five metres away, through one sheet of metal, was completely silent. Every
   unit test missed it because they were all written with axis-aligned geometry - it took a live
   two-player session to surface, and three "correct" out-of-range results before the geometry was
   unambiguous enough to prove it. Now measured as path length through solid material, which is
   both right and physically principled. `sound.js` has a regression test that uses angles.
2. **A zero-sized canvas killed the whole client.** The canvas measures 0x0 before layout, or in a
   hidden panel - and a zero-sized canvas passed to `drawImage` *throws* rather than drawing
   nothing, taking the render loop down and leaving a dead black page. Now clamped to 1px, and the
   canvas box is re-synced every frame rather than only on the window `resize` event, which does
   not fire when a panel changes size.
3. **Remote actors ghosted for a second after breaking line of sight.** With fog, dropping out of
   snapshots is the normal case, and holding the last known position painted a contact exactly
   where the player no longer was. `VIEW.REMOTE_HOLD_TICKS` now rides out one dropped snapshot and
   nothing more.
4. **`DBG.net` was both a property and a method**, so the shorthand property was silently
   overwritten by the function and the connection object was unreachable. It is `DBG.link` now.

### Recorded baselines

| Baseline | Value | Tolerance |
|---|---|---|
| sprint-to-crouch loudness ratio | 3.25 | 0.01 |
| wall attenuation per metre of material | 0.55 | 0.001 |
| sprint audible radius | 26 m | 0.001 |
| crouch audible radius | 8 m | 0.001 |

### Verification log

- **573 headless checks pass**, including a server-integration suite that runs the real raid.
- **Fog A/B, live, two clients:** standing inside the guard post with a wall between, the other
  player was reported as **0 contacts** - not hidden, absent. Stepping out into the open at 9.3m,
  they appeared, marked `seen`. Turning to face away removed them again; turning back restored
  them. All server-enforced.
- **Sound through a wall** is proven by `server.js`: A never sees B through the customs hall wall
  and hears them throughout.
- **Client sound handling** verified live by feeding a server-shaped frame through the real socket
  handler: three markers stored, decoded and drawn, with ring size scaling inversely with
  confidence.
- `DBG.validate()` clean throughout, including its new wallhack assertion - every actor the server
  sent must be one this client could independently confirm it can perceive.

### A note on testing two clients

A browser tab that is not the one currently being driven has its timers throttled to about 1Hz, so
the "other" player produces roughly a fifth of the commands it should and barely moves. That makes
a fully automated live two-client *sound* test impractical - the noise source will not run. It is
why `test/suites/server.js` exists. To check sound by hand, open two real windows side by side so
both stay foregrounded.

### Known gaps, deliberately left for later milestones

- **Still no lag compensation.** Remotes are drawn about 107ms in the past. M3 pays that debt by
  rewinding the world to what the shooter actually saw.
- **Footsteps do not vary by surface.** Snow should be louder than concrete, but the map format has
  no floor layer - only wall materials - so this waits for the map rework at M8.
- Vision is not yet modulated by aiming down sights or suppression; the hooks are named in
  `DESIGN.md` but nothing calls them until there are weapons.
- No bots, items, health or shooting. Extraction zones are drawn and still do nothing.

---

## M3 - Ballistics, body parts, and armour

**Goal: the fog gets teeth, and every death has a legible cause.** Done.

### What landed

- **Real projectiles.** Stepped, not hitscan: travel time, drag, and penetration spent per metre of
  material. A rifle round covers 29m in one tick, so every tick ray-marches the whole segment
  rather than sampling it. **Plywood is cover from being seen and not from being shot**; concrete
  stops everything; a pistol round dies inside the plywood.
- **Seven health pools** with blackouts, bleeds and fractures. Head or thorax at zero kills;
  everything else blacks out, never heals in-raid, and spills 45% of further damage into the
  thorax - so shooting a blacked limb is not a dead end.
- **Armour that is about coverage, not class.** Each plate declares which body parts it protects.
  Penetration is certain at the extremes and a roll in a narrow band, so deaths stay learnable
  without every exchange resolving identically. Resistance falls with the square root of
  durability, which makes "repair now or later" a real question.
- **Hit location is rolled** from a stance-weighted table. A top-down view cannot express aiming at
  a head, so armour coverage decides how much damage you take rather than the shooter twitch.
  Going prone genuinely takes your legs out of the firing line and puts your head into it.
- **Lag compensation.** The debt M1 and M2 deferred. The server rewinds other actors into a short
  position history and fast-forwards the round through it, so a shot resolves against where the
  target was when the trigger was pulled. Computed server-side from measured ping, never claimed by
  the client, and capped at 10 ticks.
- **Weapons**: five of them, with rate of fire, magazines, reloads, semi/auto trigger discipline,
  and a spread model where movement, stance, hip-fire, recoil, wear and a wounded arm all widen the
  same cone. You cannot fire mid-sprint.
- **Gunshots are the loudest thing in the game** - a rifle report carries 175m against a sprint 26m.
  This is where the M2 sound system earns its keep: firing tells most of the map where you are.
- Client: tracers, impact puffs in the material own colour, blood, hit markers that distinguish a
  connection from a blocked one, a damage vignette, and the seven-pool body figure.

### Bugs found and fixed during M3

1. **Recoil decayed faster than sustained fire accumulated it.** A carbine gained 0.20 rad/s of
   bloom while shedding 0.50 rad/s, so holding the trigger never widened the cone at all and
   spraying was free. Linear decay cannot be both slow enough to let a burst bloom and fast enough
   to recover between bursts - recovery is now gated behind `RECOIL.RECOVER_DELAY`, so a burst
   accumulates monotonically and then settles in a few tenths of a second. Found by the weapon
   suite, which is exactly the kind of thing playtesting would have registered only as "automatic
   fire feels a bit too good".
2. Four ballistics tests were written against a four-row map, so long rays hit the far wall and the
   suite was measuring two walls while claiming to measure one. Test bugs, but the same class of
   mistake as the M2 sound bug - geometry assumed rather than checked.

### Recorded baselines

| Baseline | Value | Tolerance |
|---|---|---|
| total health pool | 440 | 0 |
| seconds to bleed out from a full thorax | 35.42 | 1 |
| 5.45 metres per tick | 29.33 | 0.001 |
| 5.45 speed after ~100m | 718.55 m/s | 12 |
| class 5 resistance, fresh | 50 | 0.01 |
| class 5 resistance, half worn | 35.36 | 0.01 |
| carbine rounds per second | 10 | 1 |
| carbine aimed spread | 9 mrad | 0.5 |
| carbine hip spread | 39 mrad | 0.5 |

### Verification log

- **919 headless checks pass**, including ballistics, health, damage, weapon, lag compensation and
  combat-event integration.
- **Live, in the browser:** three rounds fired through the real input path; client and server
  magazines agreed exactly (20 to 17 on both); tracers and impacts arrived as events and drew.
- **Lag compensation proven both ways:** a shot from a 140ms connection connects with where the
  target was, and a target that has been gone longer than the window is NOT hittable - the cap
  works.
- **Combat events respect the fog:** a tracer from a shooter you cannot see is never sent, and the
  per-actor payload was asserted to be exactly 8 fields, so nobody is ever sent another player
  health or ammunition.
- **You are always told about damage to your own body**, even shot in the back by someone you never
  saw. That is pillar 3 made testable.

### Known gaps, deliberately left for later milestones

- **No healing.** Bleeds and fractures accumulate with no way to treat them, because medical items
  are M4. A raid is currently a one-way trip health-wise.
- **No death consequences.** You get a "YOU ARE DOWN" screen and nothing else - no loot drop, no
  respawn, no losing your kit. That is the raid loop at M5.
- **No bots**, so a solo raid is an empty map. M6.
- Kit is issued at random from four fixed loadouts, as scaffolding until the stash exists at M5.
- Ricochet is specced and tuned but not yet wired into the projectile step.
- Weapon jamming is specced in `conditionOf` but only affects spread so far.

---

## After first play (2026-12-25)

What the user asked for after playing, and what was done:

- **Telling people apart**: clothes, not labels. Seeded faces, kits and names; no repeats in a raid.
- **Eighteen body parts**, each with its own odds and its own cost.
- **Landmarks** at every way in, named on arrival and on the paper map.
- **Introductions**: two handlers to begin with. Two jobs for either brings Marchetti, two for him the
  Cousin, two for the Cousin Halvard.
- **The picture**: real conifers and birches with snow on the boughs, undergrowth, sculpted drifts,
  a ridge for a rim, ground fog, blowing snow, cloud shadow, a colour grade. 1.3 to 2 ms a frame here.
- **Difficulty** checked by a scripted player, 240 raids a map: gets out of about 40% at the checkpoint,
  38% at the Hotel, 34% in the tunnels. Much the same as before all this.

## Second play (2026-12-25)

- **"They come at you like a swarm."** Measured: in the minute after a first kill 10 people came on
  average, 16 at worst. Now 2 to 4. The scripted player gets out of the checkpoint 53% of the time, the
  Hotel 33%, the tunnels 30%.
- **"Sound needs to be more like gunshots and less cartoony."** All rebuilt from pressure waves and noise.
  Measured, not listened to: only the user can say whether it sounds right.

- **"You shouldn't be able to see around the corner."** Anything behind a wall used to be only dimmed, so
  rooms could be read from the street. Now it is nearly black, with exact edges at doors and corners. You
  could also search a locker through a wall; that is fixed too.
- **"The graphics still need a big overhaul."** Second pass: people sculpted in one skin on real joints
  (walk, run, crouch, crawl, fall); snowy roofs that open where you can see in; needles on the trees;
  furnished rooms, better crates and drums; footprints, chimney smoke. About 4 to 7 ms a frame here at
  1440x860, up from 2.4 to 4.9.
- **"Right click on ammo and top up."** Right-click a stack you carry, or the same thing in the stash.
  Mixing in rounds that were not found in raid loses the tick.

## Decisions taken

- **Movement speeds stand as they are.** Walk 2.6 m/s, sprint 5.2, crouch 1.3, 0.1s to top speed.
  The recorded baselines above are therefore load-bearing now rather than provisional: a drift in
  them is a regression to explain, not a number to re-record casually.
- **Fog of war is a cone plus a short all-round awareness radius.** Spec in `DESIGN.md`. Both
  enforced server-side in the interest set, not drawn client-side.

## Open questions for the next session

1. **Map scale.** The Checkpoint is 72x44m and crosses in about 20 seconds at a walk. Bigger maps
   mean longer, tenser approaches and more dead time. Which way? Worth answering before M8 builds
   the other four maps.
2. **Does the fog feel right?** The cone is ~100 degrees and 46m, the awareness radius 4.5m, and
   unlit terrain sits at 68% darkness so you can still read the map. All three are single numbers
   in `shared/tuning.js` and all three change the game a lot.
3. **Is the checkpoint too dense?** Chasing the sound bug showed how much geometry it has: sound
   dies fast and sight lines are short almost everywhere. That may be exactly right for a
   claustrophobic map, or it may make the whole game feel small - easier to judge now that the fog
   is in.
4. **Does the shooting feel right?** Specifically: do rounds land where you expect, does armour
   feel like it is doing something, and is the hit-location roll acceptable given you cannot aim at
   a head? That last one is the biggest open design risk in the game.
5. **Is it too hard, or too easy?** `RAID.MERCY`, one number per map.
6. **Camera distance and darkness** on the night map.

## Being shot from off the screen (2026-12-25)

The user thought bots could see further than they could. They could: contractors spotted a player at 34 m, and the picture shows 17 / 14 / 23.
Whole raids by a simulated player who takes no cover, 240 per map, before -> after (checkpoint, freight, hotel, relay, tunnels):
- got out: 16 -> 20%, 30 -> 45%, 15 -> 15%, 21 -> 25%, 9 -> 13%
- rounds fired at them from further than the picture shows (before: 150 raids): 15 -> 6%, 32 -> 12%, 13 -> 6%, 26 -> 12%, 2 -> 5%

Also fixed: a bot swapping gear at a box narrower than its old gear looped for ever and froze the raid. It was in the published version.

## Stats by side, near misses, and saves from every version (2026-12-25)

ChatGPT's releases 240c533 to 53bee61 are merged in. Stats page: Combined, Contractor and Scavenger, plus a table of all three.
- Facing a wall while idle: guards about 20 -> 5%, bosses about the same, scavengers 24 -> 11%.
- Whole raids, 200 per map, before -> after: got out 22 -> 24, 44 -> 50, 13 -> 19, 31 -> 28, 8 -> 16% (checkpoint, freight, hotel, relay, tunnels).
- Server: 0.06 ms a tick on average, 0.8 ms at 99.9%, budget 33 ms. Heap flat over a raid. Client: 25 map loads leave no geometry or textures behind.
- Saves written by 14 published versions all open with nothing missing.

Known and left for ChatGPT: five gun sounds, `client/practice.js` importing `server/`, R fitting an emptier magazine.

## The first log from a real player (2026-12-26)

Five raids on a phone, level 6. Out once. Four deaths, all to contractors, all from 5 m or nearer; 9 of 21 shots hit. First hurt after 13 s in one,
dead 5 s after the first hit without firing in another. Lifetime 7 out of 24. Small, but the simulator says the same: half of all
deaths at Checkpoint, Hotel and Tunnels are from 5 m or nearer.
So: wider aim and slower bursts up close, and contractors keep away from where you came in for 90 s.
- Out, 180-200 raids per map, before -> after (checkpoint, freight, hotel, relay, tunnels): 24 -> 38, 50 -> 60, 19 -> 37, 28 -> 42, 16 -> 26%.
- Dead within two minutes, 160 raids: checkpoint 43 -> 31%, hotel 54 -> 33%, tunnels 58 -> 51%.
- A local could be kept hiding for ever by noise near them. Now half a minute, then they move.

## Tunnels: the Warden stays in his hall (2026-12-26)

The Warden is there in about half of all raids. With him 5% got out, without him 53%. Guards kept within 7 m of a post by a door, so they spent 24% of
their time in the Spine. Now they keep to their room (1%), at the Hotel and Checkpoint too, and can be heard on the radio.
- Tunnels with a player who keeps out of guarded rooms, 210 raids, before -> after: out 28 -> 54%; in Warden raids 11 -> 48%, dead within two minutes 57 -> 20%.
- Hotel, the same: 31 -> 35%; in boss raids 14 -> 24%.
- All maps, --avoid, 150 raids: 41 / 63 / 37 / 43 / 51% (checkpoint, freight, hotel, relay, tunnels). Tunnels may now be kind for level 5. Wait for real raids.

## Adrenaline, hunger and thirst (2026-12-26)

Asked for by the user. See CLAUDE.md for the rules. New: Water Canteen, Rye Rusks, Tinned Peaches (Ridgeway sells them); stew, cocoa, coffee and
brandy can now be eaten; brandy steadies the hands, coffee does the opposite. Heart rate, food and water are on the HUD.
- Simulated raids, 90 on each of five maps, average share that got out: before 48%; hands only 38%; with enemies affected too 48%; no hand effects 50%.
- Hunger and thirst made no measurable difference there. Water lasts about 15 minutes, so they are about staying late.
- `tools/fullraid.mjs --set STRAIN.SLOW=0` tries other numbers without editing anything.
- Raid log rows gained fumbles, ate, food, water. The difficulty letters now cover STRAIN and NEEDS.
- Dulled hearing after gunfire, asked for in the same breath: softer sound, wider and less exact noise circles, clear again in about 45 seconds.
  With everything in, 44% got out, against 48% before: inside the noise of 450 raids. The simulated player does not use its ears, so for a real one it is a little harder than that.
- Smoothness is recorded in every raid. The first thing it caught: the picture stopped for 33 to 67 ms, on a fast PC, each time a person
  appeared or changed guns. Bodies are now made on a second thread: 4 ms, and the same bodies to the last number. Not measured on a phone yet.

## Contractor and scavenger, separately (2026-12-26)

Asked for by the user. Separate levels, jobs and records; shared stash, money, Bivouac and totals. Rules in CLAUDE.md. Save version 3.
- Old saves: the contractor keeps everything. The scavenger gets the xp, record and one reputation per escape that the raid log can prove.
- Twelve scavenger jobs from Maren, 1 to 6 in level. Six grades of borrowed kit, average value 36, 42, 50, 61, 68, 73 thousand.
- Wait for a coat: 8 minutes, half a minute less per reputation, never under 3. Reputation: +1 for getting out after two minutes, -1 per scavenger killed.
- Changes to balance: the contractor's skills no longer help a scavenger, and scavenger raids no longer give the contractor xp or skills.

## Wounds come home, and thinner loot (2026-12-26)

Asked for by the user. Health, food and water carry over and mend by themselves: 20 / 13 / 8 minutes for wounds by Sick Bay, 25 / 15 / 8 for food and water
by the new Stove. Five levels of kit, three limb repairs, and you cannot move during a repair. Ridgeway fixes everything for money but trains no First Aid.
- Then the user settled what dying does: you start with what you had, and what was at 0 starts at 1.
- Loot, 24,000 boxes: 2.63 -> 2.13 things a box, value 18% down. One box in ten is empty. Safes are untouched.
- 90 raids per map, --avoid: 40 / 59 / 32 / 38 / 46% out. Always started well and fed, so what it costs to go back out hurt is not measured.
- Entering a raid stopped the picture for about 1.1 s. Now about 0.5 s, on a fast PC: the graphics programs are built beforehand and kept.
- A loading screen, asked for by the user: health, gear, tasks, skills, level and the map, with a star where a task is. Seven seconds, or a key or a tap once it is ready. The raid starts after it.

## Scrolling the stash, old raids, and a tester that presses everything (2026-12-26)

- Asked for by the user: the stash was hard to scroll. A finger landing on an item always took hold of it, dragging to the edge did nothing with a mouse,
  and there were two scrollbars side by side. Not tried on a real phone, only with made-up finger events.
- `test/suites/fuzz.js`: thousands of random requests at home and in raids. 80 long runs found nothing lost, copied or broken.
- The raid log rewrote every raid twice, every raid. At about 1,900 characters a raid the browser would have been full after 1,000 to 1,500.
- Entering a raid built 1 to 5 graphics programs in its first moments, one of them again every raid for ever. Now none. Things taken off the floor are freed.
- Contractors whose whole round lay where you came in stood still for up to 90 seconds. Now they move about where they are. Sending them on another
  round was tried first and left out: the hotel went from 35% to 31% getting out. As it is, 900 raids: hotel 33%, tunnels 44%, against 35% and 46%: chance.
- Watched 130,000 bot-seconds for people stuck or pacing: none.

## What a scavenger brings home (2026-12-26)

- Asked for by the user: after a scavenger raid you say what to keep, and the rest is sold. Maren, who gives the scavenger jobs, buys it at 40% of its worth.
  A handler who likes a thing pays 54 to 66%, one who does not 30%. Maren has no shop of their own yet.
- Before this, whatever did not fit in the stash was simply gone. Now it waits, through closing the page and through more raids.

## Loading by hand, and a menu that stays (2026-12-26)

- Asked for by the user. Rounds go into a magazine one after another, 0.22 s each in a raid and 0.09 s at home. Being hit, firing or reloading stops it.
  In a raid this used to be instant, so it is a little harder than it was: about 4.5 s for 20 rounds. Unloading is still at once. Measured since: see below.
- The item menu used to close at every click. The bag in a raid was cut off at the top on a small window and lost its place at every change.
- Full screen: P, a button in the top bar and one in the pause menus (`client/ui/full.js`). A tap of Esc still pauses where the browser allows it (Chrome, Edge); holding it leaves.

## Copies of the save, steadier enemies (2026-12-26, later)

- Bivouac, You: save a copy of everything, or use one, here or on another machine. The browser is also asked not to throw saves away.
- Enemies at the edge of sight lost and found you up to six times a second and began the fight again each time: 46 cases in 1.5 million enemy seconds, now 3.
- Enemies shot with no cover within 9 m did nothing: 22 cases, now 2. They look further, or get down and watch that way.
- Difficulty the same: 43% out before, 44% after, 300 raids on each of five maps.
- `fullraid --load` gives the simulated player real magazines. Loading by hand costs nothing that shows (25 and 21% out with instant loading, 27 and 23% with it).
  Running out does: with endless rounds it is 46 and 58%. That player never picks ammunition up, so a person should do better.
- Open: closing the page in a raid gives back the kit you went in with, as it always has, so that a crash costs nobody their things. It is also a way out of dying.

## Money you can see, fussier handlers, marks on what you need (2026-12-26, later still)

- Asked for by the user. Money is on the top bar on phones too, opens a list when pressed, and is in the bag in a raid.
- US dollars, euros and Dogecoin turn up in place of 30% of banknotes, for the same worth. Bitcoin (480,000) is among the very rare things, which
  makes those worth about 7% more on average.
- Handlers refuse what is not their business. Dragging onto one sells; every item shows what the open handler pays. Until now the place that sold
  things was the stash itself, so tidying it on that page sold what you moved.
- Marks for an active job (orange !) and the next Bivouac upgrades (blue house): bag, boxes, ground, stash, handlers, flea.
- `test/names.mjs` now also finds something called that was never imported. The bag in a raid came up empty from that, before release.
- Two tests that failed by chance were fixed: `sides.js` (a late arrival shot the player) and one in `bots.js` that rested on one random place.

## Bodies are news (2026-12-26, last)

- Enemies walked past the dead as if they were not there, about 50 times a raid. Now they stop, get down and look about, once for each body, and the
  next small noise is worth a look. Whoever was near when it happened knows already. `findBody()` in `server/ai/brain.js`, `RAID.BODY_SEEN`, `BODY_STOP`.
- One wound in 25 was dressed in sight of where the shot came from. They get out of sight first now, if there is anywhere.
- Difficulty: 47% out against 44% before, 300 raids on each of five maps. Within chance.
- A mistake of mine that was live in `baef3fe`: the marks on needed things shared a style name with the line on the result screen that says what happened,
  and squashed it. `test/styles.mjs` finds that kind of thing now.
- The simulation takes about 0.05 ms of the 16.7 ms there is for each step on this machine. Slow-downs are in the drawing, if anywhere.

## Finished jobs out of the way (2026-12-26)

- Asked for by the user. The Tasks page shows what is left to do; what is finished has its own button. A job waiting to be reported stays in the first list.
- The map in a raid lists only what is left on that map. The server now sends the counts with "Task updated" (`jobs`, `reached`): before, the list was
  as old as the start of the raid. A place that has been reached says so until you are out, as it only counts then. `leftHere()` in `shared/data/quests.js`.

## The stash fits, and somebody presses every button (2026-12-26)

- Asked for by the user, on a folding phone: on Handlers the stash was cut off at the tenth column. It gets the width it needs now, and the other two
  columns share the rest. Held upright, Stash, Handlers and Flea all cut one off too; the squares are sized to fit, and again when the screen turns.
- `test/pages.mjs`: the real menu against the real server, no browser. About 60,000 presses over many seeds found nothing that throws.
- Killed by your own grenade, the page after the raid said "another player". It says whose grenade it was now, and so do the raid log and Stats. Your own
  grenade no longer counts as somebody hunting you.

## A controller, and maps that get harder (2026-12-26)

- Asked for by the user. PS5, Xbox and Steam Controllers, in a raid, the range and on every menu. See CLAUDE.md. Tried only with pretend ones here: the
  user has the real things. Full screen from a controller depends on the browser.
- Asked for by the user: fewer locals and not in groups. By the fifteenth minute there were 11 to 14, and 56 to 78% of them had another within ten metres.
  Now 7 to 8, and 14 to 30% (55% on the small Checkpoint). One arrives at a time, and they choose rounds and boxes nobody else is near.
- Asked for by the user: maps harder by contractors, boss and guards, and the number shown. It was about 3, 3, 5, 5, 5. Now exactly 3, 4, 5, 6 and 7, on
  the map cards, the loading page and the map in a raid, with the boss and how often. The Relay has three guards by its safe.
- Out alive, 300 raids each, before then after: Checkpoint 45, 59. Freight Yard 59, 55. Hotel 41, 47. Relay 40, 46 (900 raids). Tunnels 48, 38. All 47, about 49.
  With six rifles the Relay alone was at 28%, so they shoot a little worse there (the last number in `RAID.THREAT`).
- A test that emptied a raid left the bots' minds running, so about one run in fifty somebody shot the tester. Three checks in `bots.js` rested on a dozen
  fights; they use twice as many now. Old code and new gave the same over 120.

## Friends (2026-12-26)

- Asked for by the user, by a friend's number and not a rented server for now. Squads of up to four on both servers, and browser to browser on the web page.
- Tried here with two browsers on one computer, through the real service: joining, a raid together, buying things while visiting, going home, a line cut in a
  raid (back in the same body in about 3 s), the host closing the page (home in 0.2 s), and the host going silent (home in 22 s). Logins and saves came through all of it.
- **Not tried:** two different homes, a phone on mobile data, more than two people, and a host with a slow upload. Some networks may not let two browsers meet.

## Clothes, a save across devices, and ChatGPT's routes (2026-12-26)

- Asked for by the user: clothes as permanent unlocks, and somebody who sells them. 8 pieces to buy and 8 colours, 38,000 to 480,000 mk, levels 2 to 11. All small
  things: at most 15%. Pockets go from 8 to 18. That makes the game a little easier for whoever can pay.
- Asked for by the user: a save in more than one browser. Sent with a number, tried here between two browsers.
- Handlers' goods were squeezed to nothing in a window under about 850 px. Fixed.
- Put together with ChatGPT's `26d96a1`: maps open by a job each and a level, by `routeAccess()`. Squads go by the same rule, for every member.
  Levels 12, 20 and 30 take 20,000, 50,000 and 98,000 experience. The user had about 5,700 after 24 raids. The user asked for
  them lower: 1, 3, 5, 7 and 9 now (1,300, 4,000, 7,700 and 12,200 experience), and the jobs that belong to each map with them.

## Letting people in (2026-12-26)

- The user tried a squad between two devices and it connected, then asked for it to be secure. Now: eight figures instead of five, the leader lets each person in, and the check number on both screens.
- Tried here between two browsers through the real service: yes, no, giving up, a yes after half a minute, removed and asking again, a line cut in a raid (back in 2 s, unasked),
  a stranger knocking in a raid (waits on the pause screen), and sending a save.
- What it does not do: two people who are in can still see each other's network address, and whoever hosts runs the raid, so they could cheat. That needs the rented server.

## Six together (2026-12-26)

- Asked for by the user: five or six at once. Squads go to six, and each person after the first still brings one more contractor, so six meet five more.
- Asked for by the user in general, chosen here: down and not dead, getting each other up, dressing each other's wounds, marks, watching, and the screen kept on.
  **That makes a squad easier than it was.** Playing alone is exactly as before.
- Six fighting on each map: 0.2 ms a tick on average and 7 at worst, of 33. About 8 kB a second to each, 16 at worst, so 40 to 80 up for whoever hosts.
- Tried here with two browsers on one computer, as phone and as computer, each hosting: marks, down, up, dead, watching, and home when nobody was left.
- **Not tried:** more than two real people, two homes, and real phones since this change. Keeping the screen on was refused by the browser used here, so it is untested.

## How hard it is for a squad (2026-12-26)

- `tools/fullraid.mjs --crew 4` sends an automated squad in: together, going for each other's attackers, getting each other up. Alone it measures exactly what it did before.
- Out alive, Checkpoint and Relay together, 36 to 90 raids each: alone 44%, two 61%, four 77%, six 85%. **Squads have it much easier**, and nothing was made harder for it: that is the user's to decide.
  With `SQUAD.MORE` at 2 it was 71% for four and 75% for six.
- An automated squad that did not mind its friends lost two thirds of its people to them. Hence the ring on the crosshair.
- Fixed: a friend on the ground held enemy fire off whoever knelt behind them (about 6% fewer shots). New: contractors watch whoever they have put down for 8 to 16 s. No difference to who gets out.
- Six people pressing everything at random, 5 raids of up to 100 s: nobody down and dead, stuck, ended twice, or sent somebody else's login.

## Reviving costs something, the Steam Deck, and ChatGPT's bigger maps (2026-12-26)

- Asked for by the user: an item to revive friends with. The Kick Start (6,500 mk, one use, 6 s, back at 25%, Ridgeway level 1) and the Field Defibrillator (34,000 mk, five uses, 4 s, 45%, level 2).
  Nobody carrying one means no going down at all. Before this it was free. Out alive with one Kick Start each, Checkpoint and Relay, on the old maps: two 61%, four 78%, six 84%, so about as before.
- Asked for by the user: controllers on a Steam Deck. Tried here at its screen size with a pretend pad and a mouse together. **Not tried on a real one.** The setup steps come from articles of 2022.
- A friend on a slow line falls no further behind than about a second and a half at 3.5 kB a second; it was 13 s and growing. Tried with pretend lines only.
- The Stats page tells raids alone from raids in a squad: down, lifts, killed by a friend.
- Put together with ChatGPT's `f22d9a5`: every map about twice the ground, basements on four, a new free exit each. Same number of enemies. **That makes them easier and richer.**
  Out alive alone, 48 raids each, before and after: Checkpoint 48 to 58%, Freight 54 to 67, Hotel 48 to 58, Relay 31 to 38, Tunnels 21 to 19. Boxes searched up by a third and more. Nothing was changed for it.
- Bots took a hotel basement to be two floors from the street. Fixed.

## Enemies overhauled, v1.67 (2026-12-27)

- Asked for by the user: cover and return fire, locals who run or fetch a friend, the same rules for enemies as for players (food, water, medicine, rounds), looting, and then harder.
- Their own log said why: 7 of 8 raids out, 72 and 23 damage taken in the last two long ones, most kills inside 8 m.
- Found on the way: they waited two seconds between bursts, ducked when nobody was shooting, and forgot whoever had not shot back. One contractor against somebody standing still
  fired 3 to 6 rounds in 40 s.
- **Harder on purpose.** `MERCY` 4.4/5.4/4.2 to 2.8/3.9/3.2. The scripted player out alive, before and after, 60 raids each at the end: Checkpoint 55 to 48%, Freight 57 to 43, Mill 45 to 25,
  Blackpine 32 to 25, Quarry 28 to 17, Hotel 62 to 40, Relay 50 to 43, Tunnels 38 to 52. Dead within 15 s of arriving: 0 before, 0 to 3% now. The number of people who come for you is much as it was (1.7 to 2.0).
- Whole raids with nobody playing: boxes opened after ten minutes 17% (as before), at the end about 40% (was 28). Same number of bodies.
- An automated squad on Checkpoint, only 24 raids each: alone 29 to 25%, two 60 to 38, three 79 to 65.
- `tools/build-web.mjs` ships everything under client/ (ChatGPT's music is there), and index.html loads their signal.css.
- ChatGPT's v1.11 to v1.66 taken in without a conflict.

## One rule for everybody, v1.73

- The user: "aim and difficulties should be equal", "skill and gear is what should carry a contractor", skills "affect
  contractors and scavengars alike", and fights "closer but not 50/50".
- `HANDS` in server/ai/brain.js is the same for locals, guards and contractors. `RAID.MERCY` is 3 on every map (was 2.8 to 4.5
  with the THREAT factor). Bosses keep their own numbers.
- A level is the map's level plus 0 to 9, for everybody. It gives the skills a player would have (`trainingOf`) and steadier hands
  (`BOT.STEADIER`). Contractors also get better gear for it (`BOT.GEAR`). Before, their level was only text on the tag.
- One on one, starting kit, competent script that never leans: contractors win about 41% (Checkpoint), 33, 36, 44, 42, 48 (Tunnels), locals
  3 to 11. Before: about 30 and 5.
- **Whole raids are much harder for the clumsy script: about 20% out alive against 34** (40 each on 8 maps; Mill and Quarry 5%, Checkpoint 48).
  If it is too much, `RAID.MERCY` is the number to raise, the same for every map.
- `RAID.CLOSE_WILD` 1.6 to 2.4, so that a fight at 4 m lasts as long as before: half last 5.1 s (5.0 in v1.71), under 2 s 7% (12).
- Checked by `test/equals.mjs`.

## Guns go where they point, v1.71

- The kick of a round was added before that round's direction was rolled, for every gun but the .338s. The Rampart hit a
  person at 20 m 20% of the time on a careful first shot. Now `preKick` is used for all guns and the ring on the screen is true.
- `RECOIL.FELT` .75 of the built-up kick counts, and a sight steadies kick and walking as well (`SIGHTS_STEADY` .7). Before,
  the Survey Scope took a Marker Carbine's burst at 20 m from 30% to 33%; now 53% to 70%.
- The same for enemies, at the user's wish. At 12 m they hit somebody in the open as often as before (40%): their own aim
  (`SKILL.aim`) is what limits them. Duels: contractors win 32% against 28, scavengers 5 against 3. Whole raids 34% out alive against
  32 (40 each on 8 maps, inside the noise), dead in the first 15 s 3% against 1.
- Shotguns put about twice as many pellets on somebody at 10 m, for both sides.
- Checked by `test/aim.mjs`.

## Grenades and leaning, v1.70 (2026-12-27)

- Asked for by the user in general: "keep working on ai improvements". Chosen here: things players could do and enemies could not.
- Contractors and guards may have a frag, a smoke or a flash (about half, and two in five); every boss has a frag and a smoke. Few locals do. What is not thrown can be looted.
- Contractors, guards and bosses lean round corners. 6 to 12% of the time they are shooting at somebody.
- **Fixed:** a player leaning round a corner was all but safe: 2% of rounds hit, against 40% in the open. Enemies shot at the feet, behind the wall. Now 4 to 13%, depending on the angle.
- **Somewhat harder.** The scripted player, who never leans, dodges a grenade or takes cover, against v1.68: Checkpoint 56 to 40% out alive, Mill 32 to 25 (100 raids each), all eight maps 37 to 31 (30 each).
- Server time about a tenth more.
- Put on top of ChatGPT's v1.68 and v1.69 (field operations, raid graphics, country beyond the edge) without a conflict. A jammed gun taken off a dead player would never have fired again for an enemy. Fixed.
  Enemies do not feel its cold and blood loss. Its blizzard blinds both sides alike.
