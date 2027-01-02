# Kestrel Line asset register

**Commercial review remains open.** HOLD means obtain evidence or replace the material before sale. The source column records the nearest verified source. A project file, a contributor name or a tool credit alone cannot establish commercial rights. Use **unknown** where the record stops. NOTICE means keep the indicated copyright and license with the files.

The file register covers the game used by the root index, including currently enabled map sizes, all packed tiles and procedural assets. Paths start inside that build unless marked `root/`. Source baseline is [v1.83](https://github.com/jharig602/kestrel-line/tree/14b8ca28562898d7d7abbf0718f1728cad6db69a/game-695e93b13b). Older published game folders and Git history remain intact. Treat **all earlier builds as HOLD**. They can contain retired artwork, real names and older music. Package only a separately reviewed current build if a sale is ever approved.

## Before adding or changing material

1. Record the file or group, exact source or receipt reference, creator and any AI tool, what it generated or edited, applicable license, sale permission, and required credits. Never put private receipts, credentials or contact details here. Keep evidence with the owner.
2. Update the component notes for additions inside atlases, sample banks, code and procedural models. Keep the original input rights separate from generated changes. If a license prohibits sale write **no** and **HOLD**. Missing evidence stays **unknown** and **HOLD**.
3. Run `node check-assets.mjs` from the repository root with the full active build. It reports missing files and changed groups. Review the change before recording its new fingerprint. Re-run until all files match. A pass establishes coverage only. No automatic license approval.
4. Recheck all names, likenesses, logos, sound samples and model silhouettes before distribution. Include new assets, removed files and remaining holds in each handoff.

## Redesign additions

| File or folder | Source and content | Creator or AI | License | Sale | Action |
| --- | --- | --- | --- | --- | --- |
| `client/signal.css`, `client/careers.js`, `test/deleteCareer.mjs` | Short screen save dialogs and recovery from invalid case history | OpenAI ChatGPT (Codex), changes only | unknown | unknown | HOLD |
| `client/{careers,recovery,invite,ui/menu,ui/reportArchive}.js`, `client/signal.css`, `test/deleteCareer.mjs` | Confirmed local slot deletion, isolated cleanup, sparse saves and secure case inheritance | OpenAI ChatGPT (Codex), changes only | unknown | unknown | HOLD |
| `client/{careers,solo,main,ui/menu}.js`, `server/{local,session,profiles}.js`, `test/newCareer.mjs` | Pick a side before starting a new local career and persist it on first save | OpenAI ChatGPT (Codex), changes only | unknown | unknown | HOLD |
| `client/ui/{menu,lobby,deployment,squad}.js`, `client/signal.css`, `server/roster.js`, `shared/data/inspection.js`, `test/pages.mjs` | Solo and squad deployment with shared operator preview and role controls | OpenAI ChatGPT (Codex), changes only | unknown | unknown | HOLD |
| `server/ai/brain.js`, `test/raidFootwork.mjs` | Squad spacing, last sighting and reload cover behavior | OpenAI ChatGPT (Codex), changes only | unknown | unknown | HOLD |
| `client/{main,kinds,render/view,ui/hud,ui/ending,ui/menu}.js`, `server/{raid,story}.js`, `test/raidLabels.mjs` | Raid role, name and body search labels | OpenAI ChatGPT (Codex), changes only | unknown | unknown | HOLD |
| `client/ui/{tailor,menu}.js`, `client/signal.css` | Odile uses the equipped operator, preview garments and inspection renderer | OpenAI ChatGPT (Codex), changes only | unknown | unknown | HOLD |
| `client/ui/{thumbnail,recoveredArt}.js`, `test/inventoryPortraits.mjs` | Distinct inventory miniatures from existing pickup geometry and a stamped brass Weasel tag | OpenAI ChatGPT (Codex), changes only | unknown | unknown | HOLD |
| `client/render/{bigFindModels,trophyFinds,supplyModels}.js` | Original sculpted hunt trophy, carved shield, antlers and cast steel baseplate with shared drop geometry | OpenAI ChatGPT (Codex), changes only | unknown | unknown | HOLD |
| `client/ui/{stepFacts,journal,menu}.js`, `client/padPlaces.js`, `shared/data/guideSources.js`, `tools/guideSources.mjs` | Reachable container survey, task filter persistence and controller navigation | OpenAI ChatGPT (Codex), changes only | unknown | unknown | HOLD |
| `client/ui/{bivouac,campWalk,firingLine}.js`, `client/render/{campCourse,targets}.js`, `client/basecamp.css`, `server/training.js`, `shared/sim/lineEffects.js`, `test/campDrills.mjs` | Squad drill selector, projected live targets and replay tests | OpenAI ChatGPT (Codex), changes only | unknown | unknown | HOLD |
| `client/render/{campCourse,prior-level,shelter,shelterOutdoor,shelterSnow,shelterExpansion,shelterYard}.js`, `shared/{camp,sim/practice}.js` | Shared drill course renderer, entrance and connected walking routes | OpenAI ChatGPT (Codex), changes only | unknown | unknown | HOLD |
| `client/ui/{stepInfo,stepFacts,stepPicture,orderPanel,raidAtlas}.js`, `client/render/controls.js`, `test/taskGuide.mjs` | Step guides and miniature views of existing game models | OpenAI ChatGPT (Codex), changes only | unknown | unknown | HOLD |
| `client/ui/{journal,menu}.js`, `client/signal.css` | Task navigation, map counts, trader filters and reviewed batch hand-ins using existing portraits | OpenAI ChatGPT (Codex), changes only | unknown | unknown | HOLD |
| `shared/data/taskBatch.js`, `server/{quests,session}.js`, `test/taskBatch.mjs` | Reviewed delivery allocation and atomic quest settlement | OpenAI ChatGPT (Codex), changes only | unknown | unknown | HOLD |
| `client/{rangeWeather,main,audio}.js`, `client/ui/campWeather.js`, `client/render/view.js` | Local range climate, weather mix and wind-driven precipitation in the walk view. No new samples. | OpenAI ChatGPT (Codex), changes only | unknown | unknown | HOLD |
| `client/ui/{navigation,menu,directory,bivouac,campWalk}.js`, `client/{winter,signal}.css` | Main profile page and walkable station upgrade indicators | OpenAI ChatGPT (Codex), changes only | unknown | unknown | HOLD |
| `shared/world/practiceYard.js`, `client/render/shelter*.js`, `client/ui/{campWalk,firingLine,bivouac}.js` | Shared practice geometry, original range furniture, terrain, light and camp controls. No external media. | OpenAI ChatGPT (Codex), changes only | unknown | unknown | HOLD |
| `client/render/shelter.js`, `client/ui/{bivouac,menuWarm}.js`, `test/menuWarm.mjs` | Background shelter frame, station access and cache checks. Existing geometry and textures. | OpenAI ChatGPT (Codex) | unknown | unknown | HOLD |
| `client/ui/{menuWarm,menu,icons,lootArt,recon,raidAtlas,loading}.js` | Menu scheduling, decoded artwork and delayed offline fallbacks using existing assets | OpenAI ChatGPT (Codex) | unknown | unknown | HOLD |
| `client/signal.css`, `client/ui/menu.js`, `tools/lanternCheck.html` | Landscape route picker spacing and local browser checks. No new media. | OpenAI ChatGPT (Codex) | unknown | unknown | HOLD |
| `client/ui/{mapTasks,menu}.js`, `test/lanternAccess.mjs` | Map unlock guidance and regression checks for contractor and Weasel access. No new media. | OpenAI ChatGPT (Codex) | unknown | unknown | HOLD |
| `client/ui/{liveSurvey,raidAtlas}.js`, `client/signal.css` | Original moving precipitation overlay and local water and snow on the raid map. | OpenAI ChatGPT (Codex), changes only | unknown | unknown | HOLD |
| `shared/world/weather.js`, `client/{weatherAudio,accumulation}.js` | Original storm trajectory, gust timing and listener-relative thunder processing. | OpenAI ChatGPT (Codex), changes only | unknown | unknown | HOLD |
| `shared/world/stormBand.js`, `client/{accumulation,main,render/precipitation,render/fx,render/view}.js`, `server/ai/murk.js` | Original spatial storm sampling, precipitation, weather replay and visibility integration. | OpenAI ChatGPT (Codex), changes only | unknown | unknown | HOLD |
| `shared/world/{year,weather}.js`, `client/{weatherBeds,accumulation,render/precipitation,render/wetWeather,ui/briefing}.js` | Original mixed precipitation and freezing-rain model, material effects, sound and briefing symbols. | OpenAI ChatGPT (Codex), changes only | unknown | unknown | HOLD |
| `client/{weatherBeds,weatherAudio,districtAudio,main,audio,render/level}.js` | Original weather playback, opening and roof response. Weather MP3s inventoried below. | OpenAI ChatGPT (Codex), changes only | unknown | unknown | HOLD |
| `client/{weatherAudio,districtAudio}.js` | Retune procedural rain, wind, roof impacts and nearby district effects for movement clarity. | OpenAI ChatGPT (Codex), changes only | unknown | unknown | HOLD |
| `client/render/{wild,view,surface,stormAir}.js` | Original dogwood sprays and juniper branches, walkable root placement and local leaf movement. | OpenAI ChatGPT (Codex), changes only | unknown | unknown | HOLD |
| `client/{audio,main,score}.js`, `client/ui/settings.js`, `client/winter.css` | Disable location music streams and separate ambient volume. Existing audio assets retained. | OpenAI ChatGPT (Codex), changes only | unknown | unknown | HOLD |
| `client/{railMotion,audio,bootAudio,weatherAudio}.js`, `client/render/express.js`, `client/ui/railDesk.js` | Shared train placement and original spatial rail, boot and storm audio adjustments. | OpenAI ChatGPT (Codex), changes only | unknown | unknown | HOLD |
| `client/render/{level,streetLife,airborne,view,tradeDetails,coldAir,bootSteps,carryMotion,fx,wornFabric}.js`, `client/{streetSites,main,audio,districtAudio,fieldAudio,ejection}.js` | Procedural weather, wildlife, street fittings, character motion, traces and district audio using existing materials and original synthesis. | OpenAI ChatGPT (Codex), changes only | unknown | unknown | HOLD |
| `client/render/{weatherFinish,yearSurface,freshPowder,surface,view}.js`, `client/ui/{smartHud,hud,raidAtlas,mapGrid}.js`, `client/signal.css` | Original wind-driven snow shading, light response, HUD and chart adjustments using existing materials and UI. No added third-party assets. | OpenAI ChatGPT (Codex), changes only | unknown | unknown | HOLD |
| `client/{audio,fieldAudio,raidMix,weatherAudio}.js` | Original gain scheduling, environmental routing, fades on existing recordings. Original recording rights unchanged. | OpenAI ChatGPT (Codex), changes only | unknown | unknown | HOLD |
| `client/render/{tollPost,view,carryMotion,people}.js` | Original procedural verge hardware, fire and animation refinements to existing character rigs. No new external media. | OpenAI ChatGPT (Codex), changes only | unknown | unknown | HOLD |
| `client/ui/{mapGrid,smartHud,tollDesk,raidAtlas,hud}.js`, `client/render/{tollPost,supplyModels,supplyPaint,wearFinish,surface,view}.js`, `client/signal.css`, `shared/items/{smartGlasses,lineSupply}.js`, and related game code/tests | Original 25-metre grid and body search overlay, Weasel road barrier and brazier procedural meshes, three fictional smart glasses models, HUD and lens shading. Uses existing project art, renderer and fonts; no new external media or third-party dependencies. | OpenAI ChatGPT (Codex) for changes | unknown | unknown | HOLD |
| `client/render/express.js`, `client/render/lantern.js`, `client/render/trail.js`, `client/render/tramDepot.js`, `client/ui/*.js`, `client/*.css`, `shared/world/maps/*.js` | Original district and rail models, interiors, weather, character details, supply art, live survey, field and Bivouac interfaces. Existing game materials remain under review. | OpenAI ChatGPT (Codex) and Kestrel Line contributors | unknown | unknown | HOLD |
| `client/ui/liveSurvey.js`, `client/ui/raidAtlas.js` and `client/render/*.js` | Seasonal survey shading over existing aerials, asphalt and markings, roadside vegetation, utility lines and house details drawn in code. No new third-party assets. | OpenAI ChatGPT (Codex) | unknown | unknown | HOLD |
| `client/render, shared/world/maps, client/recon/long/garrison*.webp` | Original procedural Hawksgate landmarks, gate insignia, wall placement and fictional Provost face. Ground and cutaways rendered with tools/recon.js using the existing game assets. Underlying materials remain under review. | OpenAI ChatGPT (Codex) | unknown | unknown | HOLD |
| `client/{menuAudio,audio,main}.js, client/ui/{care,dispatch,dump,gunsmith,inv,locker,menu,settings}.js` | Original procedural menu and inventory feedback using Web Audio, synthesized zipper teeth and drawer surfaces. No new recordings. | OpenAI ChatGPT (Codex) | unknown | unknown | HOLD |
| `client/{questAudio,audio}.js, client/ui/menu.js` | Original procedural paper, pencil, latch and stamp sounds for quest confirmations using existing Web Audio synthesis. No added recordings. | OpenAI ChatGPT (Codex) | unknown | unknown | HOLD |
| `client/{activityAudio,audio,main,foley}.js, client/ui/campWalk.js, server/drones.js, shared/sim/grenades.js` | Original Web Audio motor, water, gym, alarm and ignition effects plus timed event bindings. Some contacts reuse existing game sounds. No new recordings. Prior foley.mp3 provenance remains unresolved. | OpenAI ChatGPT (Codex) for changes | unknown | unknown | HOLD |
| `client/ui/{grenades,grenadeArt,icons,signalSmoke}.js, client/render/{kit15,gear14,instrumentPickups,works15,stores15,yardPickups}.js` | Original Canvas canister art, procedural grenade particles, dyed smoke density textures and dropped-model detail on existing Kestrel Line geometry. No external sprites. | OpenAI ChatGPT (Codex) for changes | unknown | unknown | HOLD |
| `client/app/icon-{192,512}.png, client/render, client/ui, shared/data/clothing.js, server/tailor.js` | Three-animal emblem generated with OpenAI Image for Kestrel Line. Custom Canvas profiles, original uniform details, woven bands and patterns, faction wardrobe and character bindings. Existing gear meshes retained. | OpenAI ChatGPT (Codex) for changes | unknown | unknown | HOLD |
| `shared/world/maps, shared/world, client/render, client/ui/terrainChart.js, server/ai/patrols.js, client/recon/long/garrison.webp` | Hawksgate geometry, walls and gatehouses, civic interiors, lamps, district palette, roads, vegetation, route, collision and sign bindings. Built from the Kestrel Line project and the owner-approved garrison sketch on issue #129. Overhead rendered from this scene with inspectSite at eight pixels per metre. | OpenAI ChatGPT (Codex) for changes | unknown | unknown | HOLD |
| `client/ui/keepsakes.js` and `client/art/loot2.webp` cells 0–6 | Seven original Line radio gifts drawn in Canvas code for this branch and packed into the existing atlas. No outside portraits, logos or reference images. | OpenAI ChatGPT (Codex), Chromium rasterization | unknown | unknown | HOLD |
| `client/ui/menu.js`, `client/ui/raidAtlas.js`, `client/ui/waybill.js`, `client/ui/hud.js`, `client/main.js`, `client/style.css`, `shared/data/quests.js`, `shared/items/streamers.js` | Line 217 field guidance, ticket treatment, dialogue and collectible copy. Existing material separately covered below. | OpenAI ChatGPT (Codex) for this change | unknown | unknown | HOLD |
| `check-assets.mjs` and regression tests | Project-specific inventory checker and gameplay checks | OpenAI ChatGPT (Codex) for this change | unknown | unknown | HOLD |
| `shared/world/evidenceSites.js`, `shared/data/evidence.js`, `server/raid.js`, `client/ui/planner.js`, `client/ui/proof.js`, `client/main.js` | Location-based evidence placement and live directions using project map and container data | OpenAI ChatGPT (Codex) for changes | unknown | unknown | HOLD |
| `shared/data/dispatches.js`, `shared/data/quests.js`, `client/ui/menu.js`, `client/ui/tailor.js`, `client/winter.css` | Original handler conversations and field notes for the quest redesign | OpenAI ChatGPT (Codex) for changes | unknown | unknown | HOLD |
| `tools/*.mjs`, `test/*.mjs`, root quest review | Original route and loot analysis, regression checks, story and challenge planning | OpenAI ChatGPT (Codex) for changes | unknown | unknown | HOLD |
| `client/render/shelterKit.js`, `client/ui/cabin.js`, `client/touch.css`, `client/ui/bivouac.js`, `server/ai/aid.js`, `server/ai/hires.js`, `server/crew.js`, `server/crewList.js`, `shared/data/crew.js`, their tests | Bunk Room furniture built in code, a bunk icon drawn as SVG path, hired teammates and their names, enemies reviving each other. No outside pictures, models or sounds. | Anthropic Claude (Claude Code) | unknown | unknown | HOLD |
| Remaining changed gameplay and text files in this branch | Map display titles, item and market labels, quest instructions and version | OpenAI ChatGPT (Codex) for edits, earlier creators unknown | unknown | unknown | HOLD |

## Priority review

- **Music and performances.** All 20 score recordings, four gun transients, the blast, four pain takes and two breaths need source and commercial records. Check composition, recording, voices, edits and any generator terms independently. HANDOFF records compression in v1.66. The earlier file titled Field Shelter Loop has no verified mapping to a current recording. No authorship assigned from filenames.
- **Artwork and models.** Check input art, generation history, model references and original files, starting with portraits, the cover and the atlas sheets. Both map sizes use recon renders of game scenes. Review the underlying textures and geometry as well. No standalone model files occur in this build.
- **Code.** Original project authorship and rights need documentation. The bundled third-party code and font have separate notices. Keep the [MIT text](https://opensource.org/license/mit) and [OFL text](https://openfontlicense.org/open-font-license-official-text/) with the corresponding files. Oswald may be bundled with the game under the OFL. Keep it under the OFL and do not sell the font by itself. Its internal copyright identifies the Oswald Project Authors. The bundled notice also says Google Inc. Preserve both.
- **Team credits.** The owner will ask Ginger, Muffinmam, GordyT, Jakiepoobear, BuckysBacon, LuBu, Higalig, Alleona, Muck, HonoWondo and BogFather. Permission for each name and associated gift is unknown. HOLD each until verified. Rename only the values in `guestCredits` in `shared/items/streamers.js` and check the matching atlas and fallback artwork separately. Slots 0–6 now represent fictional radio guests. The legacy storage keys never supply the display names.

## Components within files

Each component below inherits its file row unless the additions table gives more specific credits.

| File or folder | Coverage |
| --- | --- |
| `client/art/` and `client/ui/lootArt.js` | The ordered atlas lists assign each of the 25 cells per sheet, including aliases and repurposed evidence art. The remaining sheets cover menus, regions, controls and materials. |
| `client/art/contacts.webp` and `client/ui/portraits.js` | Vessel, Ridgeway, Marchetti, the Cousin, Halvard, Odile, Maren and the letter. Check likenesses separately. |
| `client/recon/`, `client/recon/long/` and `tools/recon.js` | Standard and long overhead views, including storey variants. Rendered from map definitions and client scenes. |
| `client/render/` | Code-built 3D characters, clothing, firearms, fittings, hands, drops, crates, vehicles, furnishings, buildings, environment, props, plants, weather, lighting, shaders, materials, effects, range and shelter. Includes generated textures and geometry. |
| `client/ui/` | Inventory and floor art, individual equipment models, portraits, clothing, medals, inline drawings, maps, HUD, waybills and menu scenes. Includes the embedded SVG constructed in kitGuide.js. |
| `client/audio.js`, `synth.js`, `synthwork.js`, `reports.js`, `combatCues.js`, `raidMix.js`, `acoustics.js` under `client/` | Each weapon profile and suppressed variant, reflections, room and weather beds, gunfire, cracks, handling, reloads, impacts, explosions, footsteps by surface, wounds, voice and radio cues, power, doors, personal cues, quest completion and interface effects. Includes generated fallback sound. |
| `client/score.js` and `client/score/` | Six scene loops and two location recordings each for seven map IDs. Individual recorded files are listed below. |
| `client/*.css`, `client/ui/`, `client/render/` | CSS shapes, SVG, lettering and Canvas text. System requests include Arial, Arial Narrow, Segoe UI, Georgia, Consolas, Times New Roman and generic system, serif, sans and monospace families. Local device fonts only. Supplier, license and redistribution rights unknown. HOLD any plan to ship those font files. |
| `shared/world/`, `shared/items/`, `shared/data/`, `shared/sim/` | Floor layouts, site data, weapon specifications, item descriptions, animation and equipment inputs, handlers, story, faction, quest, clothing and sound definitions. |

## Names for owner review

Screening list only. Brand ownership, affiliation and clearance are unknown. Review the public names, short forms, marks, controller glyphs, imagery and internal identifiers before sale.

| Files | Names and subjects | Action |
| --- | --- | --- |
| `client/padmap.js`, `deck.js`, `steampad.js`, `gamepad.js`, `ui/padPage.js` | Steam, Steam Deck, Steam Input, Steam Controller, Valve, Xbox, Sony, PlayStation, PS4, PS5, DualShock, DualSense, Windows, Linux, Android, Chrome OS, Chrome and controller labels | HOLD for compatibility and mark review |
| `client/solo.js`, `client/peers.js`, `shared/number.js` | Firefox, Discord, PeerJS broker, Google and Cloudflare STUN, Metered relay. External service rights and terms unknown. Browser APIs and remote services are separate from the shipped three.js library. | HOLD for service and brand review |
| `shared/items/registry.js`, `shared/data/money.js`, `client/ui/bivouac.js`, art and currency icons | Bitcoin, Ethereum, Dogecoin, dollar and euro imagery and names | HOLD for mark and symbol review |
| `shared/world/maps/`, `shared/data/`, `client/ui/` | Kestrel Line, Train 217, Kestrel Crossing, Freight Yard, Millrace, Blackpine Timberlands, Kestrelhorn Hotel, Redwater Quarry, Summit Relay, Tunnel Complex, Line Exchange, all handler, gang and boss names and radio guests | HOLD for title, character and resemblance review |
| `shared/items/`, `client/render/`, `client/ui/fieldModels.js`, `client/synth.js` | The project describes the models as fictional. Review Brno in the internal pistol ID, Adler, numbered models, visual resemblance to actual products, model names and all ammunition labels. No manufacturer attribution is inferred. | HOLD for firearm and brand review |

### Weapon register

Includes all current models so that unresolved similarities stay visible. Source is `shared/items/weapons.js`. Calibres are the game's own labels.

| Calibre | Display name and stable ID |
| --- | --- |
| .300 | Rook 18 (`carbine-rook`), Basin AR (`carbine-basin`) |
| .338 | Cirque .338 (`rifle-cirque`), Spire S8 (`rifle-spire`), Ash .338 (`rifle-ash`) |
| .357 | Torch .357 (`revolver-torch`), Bison Seven (`revolver-bison`) |
| .38 Special | Wren 38 (`revolver-wren`), Marshal Six (`revolver-marshal`) |
| .45 ACP | Union .45 (`pistol-union`), Adler 45 (`pistol-adler`), Spur .45 (`smg-spur`) |
| .50 AE | Gilt .50 (`pistol-gilt`) |
| 10mm | Fjord 10 (`pistol-fjord`), Kite 10 (`smg-kite`) |
| 12g | Farm Double (`shotgun-farm`), Drover Repeater (`shotgun-drover`), Bell Twelve (`shotgun-bell`), Cairn Guide (`shotgun-cairn`), Heath Side-by-side (`shotgun-heath`), Freight Marshal (`shotgun-patrol`), Stub Twelve (`shotgun-stub`), Twin Jack (`shotgun-twin`), Boar 12 (`shotgun-boar`) |
| 20g | Alder Twenty (`shotgun-alder`), Weir Eight (`shotgun-weir`) |
| 5.45 | Marker Carbine (`carbine-marker`), Line Carbine (`carbine-line`), Rime Scout (`carbine-rime`), Switchback (`carbine-switch`), Spruce Ranger (`carbine-spruce`), Slate Patrol (`carbine-slate`), Larch Match (`carbine-larch`) |
| 5.56 | Talus AR (`carbine-talus`), Summit AR (`carbine-summit`), Hail 50 (`rifle-hail`) |
| 5.7 | Shrew PDW (`smg-shrew`), Swift 40 (`smg-swift`) |
| 6.8 | Anvil LMG (`rifle-anvil`), Sleet LMG (`rifle-sleet`) |
| 7.62 | Kestrel Pattern Rifle (`rifle-kestrel`), Drift Automatic (`rifle-drift`), The Final Stamp (`rifle-registrar`), Signal Seven (`rifle-signal`), Heron Patrol (`rifle-heron`), Pike Eight (`rifle-pike`), Breakwater (`rifle-breakwater`), Rampart DMR (`rifle-rampart`) |
| 7.62×25 | Zarya 33 (`pistol-zarya`), Jade 54 (`pistol-jade`) |
| 9mm | Vessel Mk3 (`pistol-mk3`), Cutter SMG (`smg-cutter`), Rattle Gun (`smg-rattle`), Pipit Compact (`smg-pipit`), Wasp Nine (`smg-wasp`), Dart Courier (`smg-dart`), Harbour Tug (`smg-tug`), Volna K (`pistol-volna`), Crane 92 (`pistol-crane`), Morava 75 (`pistol-brno`) |

Accessory names from `shared/items/registry.js` and related item definitions include Mantle .300, Finch Palm Rest, Talon 5.56 Comp, Skate Handstop, Willow 20 Choke, Watchtower Glass, Trestle Support, Port Window, Alpine Glass, Ember Vent, Hollow Silencer, Dock Hook, Ridge Palm Grip, Ashwood Stock, Tern Folding Stock, Rose Pointer, Lime Tracker, Platform Flood, Tower Lamp, Bark Palm Rest, Dawn Lamp, Baffle Shroud, Cinder Laser, Fern Laser, Glacier Laser, Lantern Floodlight, Spire Spotlight, Fin Compensator, Dusk Flash Hider, Reed Silencer, Midnight Silencer, Wedge Grip, Hauler Grip, Summit Cheek Rest, Halo Sight, Trail Handstop, Anchor Grip, Ridge Stock, Wire Stock, Ember Laser, Frost Prism, Short Hush, Baffle Can, Slotted Brake, Reflex Sight, Survey Scope. Review ammunition variants including +P, AP, ACP, AE, 12ga and 20ga.

## v1.85 • Crossing and Dock 9

The owner supplied the Kestrel Line map concepts and approved the Customs 03 and Freight Yard 04 designs. OpenAI ChatGPT (Codex) implemented these designs in procedural geometry, canvas paint, shaders and layout code. Commercial permissions remain unknown and on HOLD. No concept plates, viewer controls or external models were imported.

- Crossing uses cordon, cordonArt, crossingKit, linden, lanePaint and valley for the district, landmarks, bridges, vehicles, foliage and distant scenery.
- Freight uses harbor, dockNine, portBuildings and railPort for the dry basin, caisson, freighter, overhead gantry, trawlers, railworks and warehouses.
- The shared district builder, grade field, rendered storeys, flights, terrain chart and related fixtures are part of the same change. Prior environment modules retain the original Kestrel Line source terms. The two new charts use floor data in lieu of the earlier recon photos.

## v1.86 • Cordon Square and the quays

OpenAI ChatGPT (Codex) added original procedural street details and port hardware in client/render/quayside.js, building and rail port fittings, surface weathering, water glints and road paint. These changes use only the project's geometry library and canvas drawing. No new imported assets. The same underlying HOLD and NOTICE entries apply.

## v1.87 • From Millrace to the turbine hall

OpenAI ChatGPT (Codex) built the six additional district scenes using project geometry, procedural shaders and canvas artwork. The new districtDetails.js supplies signage, waterworks, moored boats, lift cables, mast feeds and underground fittings. historicSizes.js retains the pre-redesign survey sizes for regression tests. No new external images, audio or fonts. Existing HOLD and NOTICE entries still apply.

## v1.88 • Insurance shields

| File or folder | Source and content | Creator or AI | License | Sale | Action |
| --- | --- | --- | --- | --- | --- |
| `client/signal.css`, `client/ui/insurance.js` | Original CSS shield and tick drawn with polygons for Marchetti. No external art, font or icon package. | OpenAI ChatGPT (Codex) | unknown | unknown | HOLD |
| `client/main.js`, `client/ui/*.js`, `client/version.js`, `test/insurance.mjs` and root loader | Insurance display wiring and regression checks using the existing project inventory and profile list | OpenAI ChatGPT (Codex) for these changes | unknown | unknown | HOLD |

## v1.90 • Districts and armory

| File or folder | Source and content | Creator or AI | License | Sale | Action |
| --- | --- | --- | --- | --- | --- |
| `client/render/landmarksDetail.js`, `works.js`, `surface.js`, `districtPatina.js`, `paint.js` | Original procedural geometry, pavement, door and gallery markings, water, road and painted surface shading, and overhead cutaways using the existing district layouts and project renderer | OpenAI ChatGPT (Codex) for these changes | unknown | unknown | HOLD |
| `client/render/series.js`, `metalwork.js`, `weaponArt.js`, `client/ui/fieldModels.js`, `armory.js` | Original factory shapes, grips, receiver details, handguards, finishes and turntable lighting for the 60 existing weapon IDs. No external references or imported meshes. | OpenAI ChatGPT (Codex) for these changes | unknown | unknown | HOLD |
| `test/series.mjs`, `client/version.js` and root loader | Silhouette and scenery regression checks and release wiring | OpenAI ChatGPT (Codex) for these changes | unknown | unknown | HOLD |

## v1.90 • Raid journal and reusable Armourer Rolls

| File or folder | Source and content | Creator or AI | License | Sale | Action |
| --- | --- | --- | --- | --- | --- |
| `client/ui/orderPanel.js`, `client/ui/raidOrders.js`, `client/ui/{raidAtlas,courier,exfil,hud,inv,menu}.js`, `client/signal.css` | Original Kestrel Line raid journal, map marks, HUD instructions and repair displays. Drawn in code with existing fonts. | OpenAI ChatGPT (Codex), changes only | unknown | unknown | HOLD |
| `client/main.js`, `client/version.js`, `shared/items/{inventory,registry}.js`, `server/{economy,profiles}.js`, `test/{raidOrders,rollPoints}.mjs`, root loader and documentation | Kestrel Line integration, repair logic, item handling and tests. No new third-party libraries or media. | OpenAI ChatGPT (Codex), changes only | unknown | unknown | HOLD |

## v1.92 • Evidence and equipment

| File or folder | Source and content | Creator or AI | License | Sale | Action |
| --- | --- | --- | --- | --- | --- |
| `client/render/evidenceArt.js`, `stockArt.js`, `markings.js`, `supplies.js`, `drops.js`, `client/ui/icons.js` | Original procedural drawings for 11 evidence items, six replacement item silhouettes, calibrated labels and equipment finishes. Other items still use project atlas tiles. Shared between the pack, journal and floor. No external media imported. | OpenAI ChatGPT (Codex) for code and new drawings, inherited sources as previously recorded | unknown | unknown | HOLD |
| `client/render/people.js` | Original vest, helmet and pack details on the existing rig | OpenAI ChatGPT (Codex) for additions | unknown | unknown | HOLD |
| `client/main.js`, `client/ui/orderPanel.js`, `raidAtlas.js`, `raidOrders.js`, `client/signal.css`, `client/version.js`, `test/evidenceArt.mjs`, `test/raidOrders.mjs`, root loader | Journal previews, desktop stash centering from gameplay/stash-scroll (70f08c393fc4), release and check code | OpenAI ChatGPT (Codex) for new work, project PR 101 for margin change | unknown | unknown | HOLD |

## v1.93 • Clear views under toll canopies

| File or folder | Source and content | Creator or AI | License | Sale | Action |
| --- | --- | --- | --- | --- | --- |
| `client/render/crossingKit.js`, `client/render/level.js`, `client/version.js`, `test/canopies.mjs` and root loader | Grouped the existing toll and fuel roofs for cutaway, including the fuel sign. Added footprint checks and release wiring. No new external material. | OpenAI ChatGPT (Codex), changes only | unknown | unknown | HOLD |

## v1.94 • The night ferry and the firing range

| File or folder | Source and content | Creator or AI | License | Sale | Action |
| --- | --- | --- | --- | --- | --- |
| `shared/data/{districtJobs,postmaster,quests}.js`, `shared/world/floors.js`, `server/{loot,raid}.js`, `client/ui/{menu,operations,planner,raidAtlas,raidOrders}.js`, `tools/lootReview.mjs`, `test/districtJobs.mjs`, root QUESTS.md | Original Kestrel Line writing, navigation, loot and route checks using existing maps and objects | OpenAI ChatGPT (Codex), changes only | unknown | unknown | HOLD |
| `shared/items/weapons.js`, `shared/sim/weapon.js`, `client/ui/inv.js`, `client/{main,version}.js`, `tools/range.mjs`, `test/range.mjs`, root loader and documentation | Player handling, inspection, feedback and offline accuracy and time to kill tests. No imported media or dependencies. | OpenAI ChatGPT (Codex), changes only | unknown | unknown | HOLD |

## v1.95 changes

All temporary item graphics reuse the existing Kestrel Line art listed below. No new media, fonts or dependencies. See HANDOFF.md for the mapping and art direction.

| File or folder | Source and content | Creator or AI | License | Sale | Action |
| --- | --- | --- | --- | --- | --- |
| `shared/items/{outfit,registry,armour}.js`, `shared/rules/damage.js`, `shared/data/{crew,districtJobs,traders}.js`, `shared/sim/{practice,sound}.js`, `server/{assembly,economy,loot,raid,session,squads,ai/supplies}.js` | New equipment, item text, statistics, supply, damage and crew coordination written for Kestrel Line | OpenAI ChatGPT (Codex), changes only | unknown | unknown | HOLD |
| `client/ui/{gearArt,inv,kitGuide,loading,lootArt,menu,stock}.js`, `client/render/people.js`, `client/version.js`, `test/{duoCrew,outfit}.mjs`, `tools/{equipment,range}.mjs`, root loader and documentation | Existing silhouettes, labels, comparison panels, tests and art direction | OpenAI ChatGPT (Codex), changes only | unknown | unknown | HOLD |
| `shared/{tuning,sim/actor,sim/movement,sim/sound}.js`, `server/{ai/brain,ai/tactics,raid}.js`, `test/*.mjs` | Longer fights changes from main 730301ee, including patrols and jogging | Claude Opus 5.6 credited on commit, other contributions unknown | unknown | unknown | HOLD |

## v1.96 • Equipment models

| File or folder | Source and content | Creator or AI | License | Sale | Action |
| --- | --- | --- | --- | --- | --- |
| `client/render/equipment.js` | Original procedural models for the 30 items in the v1.95 graphics handoff. The inventory, character and ground meshes share the same parts. No external art, logos or libraries. | OpenAI ChatGPT (Codex) | unknown | unknown | HOLD |
| `client/render/{people,drops,weaponMesh}.js`, `client/ui/{icons,lootArt,gearArt}.js`, `client/version.js`, `test/{equipmentArt,finds,outfit}.mjs` and root loader | Skinning, pickup geometry, icon rendering, coverage checks and release wiring on the existing project. | OpenAI ChatGPT (Codex), changes only | unknown | unknown | HOLD |

## v1.98 changes

Paths below refer to the active game unless marked root. The existing component entries still apply to reused artwork. No additional external media or libraries.

| File or folder | Source and content | Creator or AI | License | Sale | Action |
| --- | --- | --- | --- | --- | --- |
| `test/enemyAi.mjs`, `test/ambushed.mjs`, `server/ai/supplies.js`, `server/ai/sections.js`, `server/ai/tactics.js`, `server/ai/brain.js`, `shared/tuning.js` | v1.97 scavenger behaviour, tuning and tests from main e013b6e | Claude Opus 5.6, changes only | unknown | unknown | HOLD |
| `client/main.js`, `client/ui/drones.js`, `client/ui/fieldModels.js`, `client/ui/grenades.js`, `client/ui/hud.js`, `client/ui/inspectKit.js`, `client/ui/inv.js`, `client/ui/kitGuide.js`, `client/ui/lootArt.js`, `client/ui/menu.js`, `client/ui/stock.js`, `client/ui/tailor.js`, `client/ui/workshop.js`, `client/version.js` | Interface and temporary reuse of existing item art, attachment trim, smoke colours and display effects | OpenAI ChatGPT (Codex), changes only | unknown | unknown | HOLD |
| `shared/data/clothing.js`, `shared/data/traders.js`, `shared/data/workshop.js`, `shared/items/inventory.js`, `shared/items/lineSupply.js`, `shared/items/registry.js`, `shared/items/weapons.js`, `shared/net/protocol.js`, `shared/sim/grenades.js`, `shared/sim/medicine.js`, `shared/sim/sound.js`, `shared/sim/throws.js`, `shared/sim/weapon.js`, `shared/tuning.js` | Original item definitions, shared gun handling, optical visibility entries, inventory, progression and simulation | OpenAI ChatGPT (Codex), changes only | unknown | unknown | HOLD |
| `server/controls.js`, `server/drones.js`, `server/economy.js`, `server/incidents.js`, `server/loadouts.js`, `server/loot.js`, `server/mates.js`, `server/raid.js`, `server/reserves.js`, `server/session.js`, `server/tailor.js`, `server/tools.js` | Reserve access, rewards, loadouts and tool behaviour | OpenAI ChatGPT (Codex), changes only | unknown | unknown | HOLD |
| `test/accessories.mjs`, `test/lineSupply.mjs`, `test/lineTools.mjs`, `test/range.mjs` | Equipment, reserve, tool and firing comparisons | OpenAI ChatGPT (Codex), changes only | unknown | unknown | HOLD |
| `root/index.html`, `root/README.md`, `root/HANDOFF.md`, `root/ASSETS.md` | Combined loader, item register and handoff | OpenAI ChatGPT (Codex), changes only | unknown | unknown | HOLD |

## v2.00 • Supply models and district lighting

| File or folder | Source and content | Creator or AI | License | Sale | Action |
| --- | --- | --- | --- | --- | --- |
| `client/art/workshop.webp` | Original generated four-panel material study for concrete, dock timber, asphalt and galvanized sheet. Generated from text and packed to 1024×1024 WebP. No external texture download | OpenAI ImageGen with Codex | unknown | unknown | HOLD |
| `client/render/*.js`, `client/ui/*.js`, `client/main.js` | Kestrel Line 312-item graphics handoff and existing project meshes, procedural item designs, fitting geometry, worn details, interface and deployment views. Terrain finish, vehicle trim, hulls, props, foliage, character, studio, shelter and lighting changes. Existing terrain sheet retained for ground cover and scree | OpenAI ChatGPT (Codex) for changes, earlier rights unknown | unknown | unknown | HOLD |
| `shared/items/lineSupply.js`, `shared/sim/grenades.js`, `server/raid.js`, `server/tools.js`, tests and release files | Existing Kestrel Line sources with cosmetic ID propagation, coverage checks, version and loader updates | OpenAI ChatGPT (Codex) for changes | unknown | unknown | HOLD |

## v2.01 • Distant gunfire

| File or folder | Source and content | Creator or AI | License | Sale | Action |
| --- | --- | --- | --- | --- | --- |
| `client/ui/soundRings.js`, `client/ui/hud.js` | Original canvas strokes for broad gunfire rings. Nearby ripples carried over from the previous HUD. No external art or audio. | OpenAI ChatGPT (Codex), changes only | unknown | unknown | HOLD |
| `client/version.js`, `test/soundRings.mjs`, root loader and notes | Build label, HUD tests and integration notes | OpenAI ChatGPT (Codex), changes only | unknown | unknown | HOLD |

## v2.02 • Supply reports

| File or folder | Source and content | Creator or AI | License | Sale | Action |
| --- | --- | --- | --- | --- | --- |
| `server/{loot,lootOdds,reserves,raid}.js`, `shared/tuning.js` | District loot selection, reserve payouts, rotating rooms and the optional area list in the welcome message | OpenAI ChatGPT (Codex), changes only | unknown | unknown | HOLD |
| `client/main.js`, `client/ui/raidOrders.js`, `client/version.js`, root loader and documents | Activity copy and tracking using existing map UI. No new images, audio, fonts, models or libraries. | OpenAI ChatGPT (Codex), changes only | unknown | unknown | HOLD |
| `test/lootBalance.mjs` and `tools/lootBalance.mjs` | Seeded sampling and offline gameplay checks | OpenAI ChatGPT (Codex) | unknown | unknown | HOLD |

## Raid visuals, v2.04 candidate

The three new 4×4 material sheets were generated for this project from text. The file register lists their cells in reading order. These are synthetic textures. No outside photographs were downloaded. The four-panel outdoors sheet and earlier project materials retain their own holds. The existing source geometry, recording rights, type notices and earlier holds remain unchanged.

| File or folder | Source and content | Creator or AI | License | Sale | Action |
| --- | --- | --- | --- | --- | --- |
| `client/render/*.js` | Existing Kestrel Line assets, panels, material shaders, raid props, vegetation, weapon and pickup meshes, vehicle and dock details. Checkpoint vehicle shells, cab glazing, lighting, raised barriers, shop signs, columns, skylights and exterior meshes in coachwork.js, crossingKit.js, cordonArt.js, frontage.js, level.js and quayside.js. Field vehicles in motorPool.js. Four vehicle landmarks in roadLandmarks.js, venue furniture in workshopProps.js and ground relief in surfaceTerrain.js, surfaceStudy.js and surfaceDetail.js. Static ground shading in deckShade.js, daylight in view.js and film response in glow.js. Vehicle mix and colors in trafficPlan.js. Per-model profiles in specimen.js and expedition.js. | OpenAI ChatGPT (Codex) for changes, earlier creators separately recorded | unknown | unknown | HOLD |
| `tools/raidInventory.mjs`, `test/raidAssets.mjs`, `test/timberline.mjs`, `client/version.js`, root loader | Inventory from map and item definitions, artQueue.mjs work order, terrainInventory.mjs deck counts, traffic export, validation and version routing. | OpenAI ChatGPT (Codex) for changes | unknown | unknown | HOLD |

The Checkpoint lorry extension in cordon.js and district.js was authored for this review by OpenAI ChatGPT (Codex). It changes the map footprint. The revised linden branches, road finishes, hotel shelves, window frames and planted beds use the existing renderer and materials. The existing holds apply.

OpenAI ChatGPT (Codex) authored the rock, fallen timber and snow geometry in outcrops.js and the battery, bath, washer and tank models in utilityFixtures.js for assets 41–45. surfaceStudy.js combines the existing sheets with procedural fractures, grain, snow crust and water ripples. No new external artwork or audio was added in this batch. Existing holds remain.

OpenAI ChatGPT (Codex) authored the follow-up lighting changes, snow profiles and material response, purpose registry and independent utility fixture models using existing project resources. The old deckShade.js overlay is removed. The previous artwork holds remain in force.

## v2.04 • Field transport and operator equipment

The vehicle bodies, operator head and stock accessories, Line Carbine and three magazines use project-authored procedural geometry and the existing material library. They share the existing light and shadow passes. No additional photographs, fonts, recordings or external model downloads are included with those meshes. Existing commercial holds remain open.

## v2.05 • A year on the Line

The calendar, seven climate profiles, snow and rain history, foliage and regional lighting use project-authored simulation code and existing materials. The fictional climate uses no external data or new recordings. Existing commercial holds remain open.

## v2.06 • Field kit and Blackpine

New project-authored mesh construction for the Planting Crew bunkhouse, three worn Issue garments, five weapons and the short SMG support hand. Existing materials, light and snow shaders. No new external textures or recordings. Commercial holds remain open.

## v2.07 • Blackpine and patrol gear

New project-authored geometry for Blackpine's cabin and lodge, three pieces of patrol gear and five weapon fittings. The three dropped gear models use existing material atlases in local space. No new external imagery or audio. The commercial holds remain open.

## v2.08 • Saw Hall and Tree Nursery

New project-authored models for two Blackpine buildings and roofs, three wearable items and their drops, two magazines, an optic and two muzzle attachments. They reuse the current material library and weather system. No new recordings or external textures. Commercial holds remain open.

## v2.09 • Canoe Hire and Mill Payroll

Project-authored Blackpine walls, roof structures, canoes, clothing, two rifles and three magazines use existing surfaces, lighting and seasonal controls. No new external textures or recordings. Commercial holds remain open.

## v2.10 • Ranger House and Helitack Base

Project-authored office, lookout, aircraft crew base, roof snow, field kit, shotgun and four magazines. The new models use the current lighting system and existing materials. No new external assets or recordings. Commercial holds remain open.

## v2.12 • Squad readiness and scav companions

The lineup uses the current operator, gear and clothing models. The supply desk, Bunk Room controls and station additions use existing assets and original code. This update adds no new recordings, fonts, libraries or image files. Commercial review remains open.

| File or folder | Source and content | Creator or AI | License | Sale | Action |
| --- | --- | --- | --- | --- | --- |
| `client/render/{studio,people}.js`, `client/ui/{roster,menu,planner,loading,dispatch}.js`, `client/style.css`, `server/{assembly,roster}.js` and related tests | Original squad inspection interface and 3D equipment display using existing game models. No new media or dependencies. | OpenAI ChatGPT (Codex) for changes | unknown | unknown | HOLD |
| `client/main.js`, `client/ui/{roster,planner,dispatch,menu,preparation}.js`, `client/style.css`, `server/{assembly,maintenance,preparation,raid,session}.js` and related tests | Shared pre-raid inspection tabs and personal treatment, food, water and equipment service controls. Uses existing game visuals. No new media or dependencies. | OpenAI ChatGPT (Codex) for changes | unknown | unknown | HOLD |
| `client/render/{rosterLook,studio}.js`, `client/ui/{bivouac,menu,roster}.js`, `server/{assembly,crew,crewList,profiles,raid,roster,session,squads}.js`, `server/ai/aid.js`, `shared/data/{crew,traders}.js` and related tests | Scavenger Bunk Room recruitment, companion names, separate recovery, and pre-raid appearance using the existing equipment models. No new media or dependencies. | OpenAI ChatGPT (Codex) for changes | unknown | unknown | HOLD |
| `client/render/studio.js`, `client/ui/{roster,planner,dispatch}.js`, `client/style.css`, `server/roster.js` and related tests | Squad lineup, health, supplies and equipment condition. Reuses the existing route art and equipped meshes. No new media or dependencies. | OpenAI ChatGPT (Codex) for changes | unknown | unknown | HOLD |
| `client/ui/{roster,planner,dispatch,menu}.js`, `client/style.css`, `server/{roster,squads,assembly}.js` and related tests | Original pre-raid roster and equipment cards using the existing item renderer. No additional media or dependencies. | OpenAI ChatGPT (Codex) for changes | unknown | unknown | HOLD |
| `client/ui/dispatch.js`, `client/render/shelterKit.js`, `client/style.css`, `shared/data/{dispatch,logistics}.js`, `server/{logistics,swap}.js` and related menu, inventory, profile, raid, economy and test changes | Original squad trading and supply desk, Bivouac station props drawn in code using existing materials, reward dye colours and gameplay systems. No new media files or dependencies. | OpenAI ChatGPT (Codex) for changes | unknown | unknown | HOLD |
| `client/{main,ui/inv}.js`, `server/raid.js`, `shared/items/{inventory,magazines}.js`, `test/raidStorage.mjs` | Raid pickup order, magazine returns and backpack transfer controls using existing item art. | OpenAI ChatGPT (Codex) for changes | unknown | unknown | HOLD |

## v2.13 • After dark

Codex generated and edited procedural mesh code and lighting shaders in this repository. Source revisions on the art branch are f5922d1 (fixture placement, housing geometry, powered glass and light fields), d611a9c (field faces, workwear, headgear and uniforms) and 3610a1d (Rook, Kite, Rampart, Union and Zarya standard magazines). The studio renderer also corrects the scale of stowed weapon geometry using the existing mesh builder. The models use existing project materials and renderer primitives. No new scanned textures, audio, fonts, external model files or dependencies. The field comparison images are review evidence only. Existing material rights and required notices remain unchanged. Commercial permission for the combined content is unknown. HOLD for review.

## v2.13.1 • Field kit and Blackpine

Codex generated and edited procedural models for Gantry equipment, five sidearms and magazine entries, two Blackpine interiors and their roofs. The meshes use existing project primitives and materials. Loading changes reuse the existing renderer, inventory paintings and thumbnail lighting. Comparison sheets and browser captures are review material only. No new third-party textures, recordings, dependencies or fonts. Existing rights and notice requirements remain unchanged. Commercial permission for the combined content is unknown. HOLD for review.

## v2.14 • Timed looting and pre-deploy inventory

This update reuses the existing equipment art, character models and interface fonts. The new status symbols are original inline SVG paths. No external media or dependencies were added.

| File or folder | Source and content | Creator or AI | License | Sale | Action |
| --- | --- | --- | --- | --- | --- |
| `client/main.js`, `client/style.css`, `client/ui/{gunsmith,fieldKit,inv,loading,preparation,roster}.js`, `server/{preparation,raid,roster}.js`, `shared/items/{inventory,packSwap}.js` and related `test/*.mjs` | Original changes for the transfer queue, numbered inventory markers, backpack fitting, private ammunition pickup and pre-deploy Gunsmith. | OpenAI ChatGPT (Codex) for changes | unknown | unknown | HOLD |
| `client/field.css`, `client/ui/{hud,fieldKit,injuryStatus}.js`, `test/injuryStatus.mjs` | Original inline SVG symbols for heavy bleeding, light bleeding, fractures, blacked-out parts and other damage. Color coding and labels on the existing figure, HUD and kit. | OpenAI ChatGPT (Codex) for changes | unknown | unknown | HOLD |
| `client/field.css`, `client/ui/{healthBars,hud,fieldKit}.js`, `test/healthBars.mjs` | Original code and styles for blood and overall HP meters using existing health snapshots. No new media. | OpenAI ChatGPT (Codex) for changes | unknown | unknown | HOLD |

## v2.15 • Fire Watch and field gear

Codex generated and edited procedural meshes and material application for the Fire Watch and Bread & Rye frontage and roofs, three carried packs and their ground models, three firearms and two magazines with their fitted forms. All use existing project code, materials and lighting. The revised terrain loader schedules the same procedural material calculations in stages. No additional downloaded models, images, music, fonts or packages. The proof sheets are separate review material. Existing notice requirements remain in place. Commercial permission for the combined content remains unknown. HOLD for review.

## v2.16 • Checkpoint storefronts and field equipment

Codex created these procedural additions in project code. Four Checkpoint sites have dedicated fronts and roofs. Six packs and helmets and ten weapon or fitting models include equipped views. Their materials use the existing shaders, lighting, seasonal control and shadows. The inventory now has a fixed pass schedule and a regression test. No imported textures, models, music, fonts or new dependencies. Matched comparisons remain outside the game. Keep the existing notices and commercial review hold.

## v2.17 • Field kits and armory

Codex built the new models from project code. This set adds 24 packs, helmets, rigs, boots and other worn items, plus six weapons, six magazines and two attachments. Loose equipment and the forms worn or fitted in a raid have separate review records. Existing lighting and cast shadows remain active. The appearance export now uses the names Viper and Roughneck. No external models, textures, music or libraries were added. Comparisons and test saves stay out of the game. Retain all existing notices and the commercial review hold.

## v2.19 • Treatment and quest indicators

| File or folder | Source and content | Creator or AI | License | Sale | Action |
| --- | --- | --- | --- | --- | --- |
| `client/field.css`, `client/ui/{care,fieldKit,injuryStatus,inv,kitGuide,locker,menu,preparation,stock,treatment}.js`, `server/preparation.js`, `test/{preparation,treatment}.mjs` | Reuses the Kestrel Line injury symbols. Original inline arrow, capsule and bolt paths, treatment labels, search and layout code. No external media or dependencies. | OpenAI ChatGPT (Codex) for changes | unknown | unknown | HOLD |
| `client/signal.css`, `client/ui/{lobby,mapTasks,menu,orderPanel,planner,questSignals,raidAtlas,raidOrders}.js`, `test/questSignals.mjs` | Original quest count and navigation code, CSS, text glyphs and markers drawn with the existing map renderer. No new media or dependencies. | OpenAI ChatGPT (Codex) for changes | unknown | unknown | HOLD |

## Viper Division and The Roughnecks

Role names, rank panel scrolling (client/winter.css), map initials, tag descriptions and related text in the client, server, shared data, item registry, QUESTS.md and tests were edited by OpenAI ChatGPT (Codex). This change uses the existing type and art. No new media or dependencies. License and commercial permission unknown. HOLD for review.

### v2.19 map balance

Claude supplied four measured map settings in GitHub issue #129. OpenAI ChatGPT (Codex) applied them to shared/tuning.js. No new media or dependencies. License and commercial permission unknown. HOLD for review.

## v2.20 • Checkpoint streets and weapon models

| File or folder | Source and content | Creator or AI | License | Sale | Action |
| --- | --- | --- | --- | --- | --- |
| `client/render/ember*.js`, fieldArms, issueFittings, surveyFittings, people and `client/ui/fieldModels.js` | Original project mesh code for six weapons, two magazines and six fitted parts, including poses and equipment previews. Based on v2.19, game-244a2863e8. | OpenAI ChatGPT (Codex) | unknown | unknown | HOLD |
| `client/render/arcade*.js`, `client/render/depot*.js`, architecture and crossingKit | Original procedural exteriors and roof structures for 13 Checkpoint buildings. Uses project geometry, lighting, cutaways, materials and weather. | OpenAI ChatGPT (Codex) | unknown | unknown | HOLD |
| Graphics tests, review tables and release files | Source checks and inspection records for this release. No new external libraries or recordings. Comparison images stay outside the game. | OpenAI ChatGPT (Codex) | unknown | unknown | HOLD |

Existing attribution requirements and commercial holds remain in effect.

## v2.22 • Field gear and the Torch armory

| File or folder | Source and content | Creator or AI | License | Sale | Action |
| --- | --- | --- | --- | --- | --- |
| `client/render/yard*.js`, `client/render/bastion*.js`, patrolKit and people | Original procedural models and equipment mounts for 22 items, in the world and on the operator. Based on the project's rendering code. | OpenAI ChatGPT (Codex) | unknown | unknown | HOLD |
| `client/render/torchArms.js`, fieldArms and issueFittings | Original geometry, bindings and fittings for nine weapons and three magazines. Existing equipment data and game units. | OpenAI ChatGPT (Codex) | unknown | unknown | HOLD |
| Graphics tests, review tables and release files | Source checks and inspection records for this release. No new external libraries or recordings. Comparison images stay outside the game. | OpenAI ChatGPT (Codex) | unknown | unknown | HOLD |

Existing attribution requirements and commercial holds remain in effect.

## Stash finder (v2.23)

OpenAI ChatGPT (Codex) edited client/ui/locker.js and client/quartermaster.css, using existing Kestrel Line controls, glyphs and fonts. No new media, dependencies or model bindings. License and commercial permission unknown. HOLD for review.

## Raid inventory and HUD (v2.23)

OpenAI ChatGPT (Codex) edited client/ui/fieldKit.js, client/ui/hud.js and client/field.css. The in-raid panels reuse the existing Kestrel Line bird outline from client/winter.css, backgrounds, controls and fonts. No new media, dependencies or model bindings. License and commercial permission unknown. HOLD for review.

## v2.24 • District leaders and the Rime armory

| File or folder | Source and content | Creator or AI | License | Sale | Action |
| --- | --- | --- | --- | --- | --- |
| `client/render/districtCommand.js`, `districtFaces.js`, people, clothing, face and command renderers | Original equipment, headgear, portrait geometry and shading for nine named district leaders. Built on existing character rigs and palettes. | OpenAI ChatGPT (Codex) | unknown | unknown | HOLD |
| Rime, Boar and Hollow models, grip and magazine geometry, weaponMesh, drops, view and `client/ui/fieldModels.js` | Original geometry and graphic bindings based on the existing item catalogue. Includes 26 pickups and their equipped versions, grip clearance and ground highlights. | OpenAI ChatGPT (Codex) | unknown | unknown | HOLD |
| Studio and hand rendering | Original adjustments to scene preparation, material reuse and hand placement in operator previews. | OpenAI ChatGPT (Codex) | unknown | unknown | HOLD |
| Graphics tests, review tables and release files | Source checks and inspection records for this release. No new external libraries or recordings. Comparison images stay outside the game. | OpenAI ChatGPT (Codex) | unknown | unknown | HOLD |

Existing attribution requirements and commercial holds remain in effect.

## Handler, Exchange and Gunsmith interface (v2.25)

OpenAI ChatGPT (Codex) edited `client/ui/{menu,stock,gunsmith}.js` and `client/signal.css` and added `client/ui/{tradeDesk,tradeValues}.js`, `client/trade.css` and `test/tradeValues.mjs`. The panels use existing Kestrel Line models, icons, fonts and controls. No new media, dependencies or renderer changes. License and commercial permission unknown. HOLD for review.

## v2.26 • Checkpoint and the Busker armory

| Asset group | Origin and changes | Creator | License | Sale | Status |
| --- | --- | --- | --- | --- | --- |
| Hatter and Post buildings, joinery and signs | Original geometry for 12 Checkpoint facades and 12 roofs using the existing lights, cutaways and snow system. | OpenAI ChatGPT (Codex) | unknown | unknown | HOLD |
| Busker armory and field model bindings | Original geometry for four weapons, seven fittings and one magazine, with loose and fitted versions. | OpenAI ChatGPT (Codex) | unknown | unknown | HOLD |
| Graphics tests, inventory records and release documents | New checks and review entries for this release. No new external dependencies, textures, sound or recordings. | OpenAI ChatGPT (Codex) | unknown | unknown | HOLD |

All prior notices and commercial holds remain in effect.

## v2.27 • Print Works and field equipment

| Asset group | Origin and changes | Creator | License | Sale | Status |
| --- | --- | --- | --- | --- | --- |
| Press buildings, joinery and signs | Original geometry for six Checkpoint facades and six roofs using the existing lights, cutaways and snow system. | OpenAI ChatGPT (Codex) | unknown | unknown | HOLD |
| Canter and Carriage field equipment | Original geometry for 14 extended magazines and 10 fittings, with loose and fitted versions. | OpenAI ChatGPT (Codex) | unknown | unknown | HOLD |
| Graphics tests, inventory records and release documents | New checks and review entries for this release. No new external dependencies, textures, sound or recordings. | OpenAI ChatGPT (Codex) | unknown | unknown | HOLD |

All prior notices and commercial holds remain in effect.

## Mission journal, atlas and debrief interface draft

OpenAI ChatGPT (Codex) edited `client/main.js`, `client/signal.css` and `client/ui/{menu,operations,orderPanel,questSignals,raidAtlas,raidOrders}.js`. Added `client/missions.css`, `client/ui/{debrief,journal,missionIndex}.js` and `test/missionIndex.mjs`. Uses existing Kestrel Line portraits, icons, fonts, and terrain charts. No new media, dependencies or models. License and commercial permission unknown. HOLD for review.

## v2.29 • Freight Yard and the Hail 50

| Asset group | Origin and changes | Creator | License | Sale | Status |
| --- | --- | --- | --- | --- | --- |
| Crossing and Pier buildings, signs and sheet metal | Original geometry for seven Checkpoint and five Freight Yard buildings and their roofs using the existing lights, cutaways and snow system. | OpenAI ChatGPT (Codex) | unknown | unknown | HOLD |
| Longspur field equipment | Original geometry for 10 extended magazines, one support gun and one fitting, with loose and equipped versions. | OpenAI ChatGPT (Codex) | unknown | unknown | HOLD |
| Graphics tests, inventory records and release documents | New checks and review entries for this release. No new external dependencies, textures, sound or recordings. | OpenAI ChatGPT (Codex) | unknown | unknown | HOLD |

All prior notices and commercial holds remain in effect.

## Bivouac and deployment interface draft

OpenAI ChatGPT (Codex) edited `client/{signal,trade}.css` and `client/ui/{bivouac,inv,lobby,locker,mapTasks,menu,roster,workshop}.js`. Added `client/{basecamp,links}.css`, `client/ui/{deployment,itemLinks,preflight,supplies}.js` and `test/{basecamp,itemLinks}.mjs`. Reuses existing station art, map images, fonts, item icons and crew models. No new media or dependencies. License and commercial permission unknown. HOLD for review.

## Controller button icons

Claude wrote `client/ui/padGlyph.js` for v2.30. Every icon is drawn in code from plain shapes and system lettering. No maker's logo, font or artwork is used. No new media or dependencies.

## v2.31 • Freight Yard and quest keys

| Asset group | Origin and changes | Creator | License | Sale | Status |
| --- | --- | --- | --- | --- | --- |
| Basin and Harbor | Original geometry for 12 Freight Yard buildings and roofs, including the Marine Engines room and its plate floor. | OpenAI ChatGPT (Codex) | unknown | unknown | HOLD |
| Eleven quest keys | Individual 3D pickups and inventory illustrations for ten location keys and the hotel master key. | OpenAI ChatGPT (Codex) | unknown | unknown | HOLD |
| Graphics tests, inventory records and release documents | New checks and review entries for this release. No new external dependencies, textures, sound or recordings. | OpenAI ChatGPT (Codex) | unknown | unknown | HOLD |

All prior notices and commercial holds remain in effect.

## v2.32 • Documents, recordings and evidence

| Asset group | Origin and changes | Creator | License | Sale | Status |
| --- | --- | --- | --- | --- | --- |
| Records and Prints | 21 unique quest pickups with individual outlines, folds, surfaces and markings for the raid and the pack. | OpenAI ChatGPT (Codex) | unknown | unknown | HOLD |
| Objects | 12 original pieces of evidence with matching 3D models and inventory illustrations. | OpenAI ChatGPT (Codex) | unknown | unknown | HOLD |
| Graphics tests, inventory records and release documents | New checks and review entries for this release. No new external dependencies, textures, sound or recordings. | OpenAI ChatGPT (Codex) | unknown | unknown | HOLD |

All prior notices and commercial holds remain in effect.

## v2.34 • A bigger Bivouac

| Asset group | Origin and changes | Creator | License | Sale | Status |
| --- | --- | --- | --- | --- | --- |
| Remnants | Eight original quest pickups with matching pack art. | OpenAI ChatGPT (Codex) | unknown | unknown | HOLD |
| Bivouac | New models for the rooms, furniture, exercise equipment, bath, range, workshop, prize displays, grounds and lighting. Original station icons and rendered thumbnails, marker placement and canvas fallback. | OpenAI ChatGPT (Codex) | unknown | unknown | HOLD |
| Graphics tests, inventory records and release documents | New checks and review entries for this release. No new external dependencies, textures, sound or recordings. | OpenAI ChatGPT (Codex) | unknown | unknown | HOLD |

All prior notices and commercial holds remain in effect.

## v2.40 • Roughneck Corner

| Asset group | Origin and changes | Creator | License | Sale | Status |
| --- | --- | --- | --- | --- | --- |
| Roughneck Corner | Original dressing bench, field bag, boots, medical kit, equipment and keepsakes in the coat room. Map placement and upgrade marker use existing controls. | OpenAI ChatGPT (Codex) | unknown | unknown | HOLD |
| Stamp and Anvil | Individually revised models for 24 pickups and their equipped appearances. No additional textures or libraries. | OpenAI ChatGPT (Codex) | unknown | unknown | HOLD |
| Graphics tests, inventory records and release documents | New checks and review entries for this release. No new external dependencies, textures, sound or recordings. | OpenAI ChatGPT (Codex) | unknown | unknown | HOLD |

All prior notices and commercial holds remain in effect.

## v2.42 • Equipment portraits

| Asset group | Origin and changes | Creator | License | Sale | Status |
| --- | --- | --- | --- | --- | --- |
| Inventory portraits | Five original generated equipment sheets and three sheets rendered with the game's own studio tools. Tile mapping in gearIcons.js. No third-party downloads. | OpenAI ImageGen and Codex | unknown | unknown | HOLD |
| Ash and Cairn | Original pickup and fitted model work for 24 separate items. | OpenAI ChatGPT (Codex) | unknown | unknown | HOLD |
| Icon loading, tests, inventory records and release notes | Local code and documentation. No new libraries or audio. | OpenAI ChatGPT (Codex) | unknown | unknown | HOLD |

All prior notices and commercial holds remain in effect.

## v2.43 • Freight Yard and Millrace

| Asset group | Origin and changes | Creator | License | Sale | Status |
| --- | --- | --- | --- | --- | --- |
| Freight Yard and Millrace | Original facade and roof geometry for 18 buildings. Existing in-game materials, signs and light sources. | OpenAI ChatGPT (Codex) | unknown | unknown | HOLD |
| Building checks, review records and release notes | Local code and documentation. No new libraries or audio. | OpenAI ChatGPT (Codex) | unknown | unknown | HOLD |

All prior notices and commercial holds remain in effect.

OpenAI ChatGPT (Codex) added static upper-floor and basement captures from the existing game scenes using `tools/recon.js`. The map draws these on the existing satellite view with `client/ui/cutaway.js` and highlights objectives in `client/ui/raidAtlas.js`. No new third-party assets or libraries. Existing commercial review holds apply.

OpenAI ChatGPT (Codex) drew numbered squad objective markers in `client/ui/squadPins.js` and the matching player key in `client/ui/planner.js` and `client/winter.css`. These reuse existing squad colors. No new external assets or libraries. License and commercial permission unknown. Retain existing holds.

OpenAI ChatGPT (Codex) drew the numbered route, HUD arrows and squad markers in `client/ui/planner.js`, `client/ui/raidAtlas.js`, `client/ui/routePicker.js`, `client/ui/objectiveHud.js` and `client/field.css`. The loot prompt reuses the existing footprint and star in `client/ui/hud.js` and `client/main.js`. No external artwork or library added. License and commercial permission unknown. Retain existing holds.

## File register

Each code wildcard covers one directory only. The fingerprint covers relative names and Git blob IDs. For mixed rows, unknown refers to the unverified portions. See the additions table for known contributions.

| File or folder | Source and content | Creator or AI | License | Sale | Action | Fingerprint |
| --- | --- | --- | --- | --- | --- | --- |
| `client/recon/long/mall-levels.webp` | Lantern Arcades floor cutaways rendered from the district with tools/recon.js | OpenAI ChatGPT (Codex), existing materials under review | unknown | unknown | HOLD | `3dbd1ce92b137d88` |
| `client/recon/long/mall.webp` | Lantern Arcades aerial survey rendered from the district with tools/recon.js | OpenAI ChatGPT (Codex), existing materials under review | unknown | unknown | HOLD | `d7ee4344dada0c44` |
| `client/recon/long/tram-levels.webp` | Tram Depot floor cutaways rendered from the district with tools/recon.js | OpenAI ChatGPT (Codex), existing materials under review | unknown | unknown | HOLD | `ecddd41f813feed9` |
| `client/recon/long/tram.webp` | Tram Depot aerial survey rendered from the district with tools/recon.js | OpenAI ChatGPT (Codex), existing materials under review | unknown | unknown | HOLD | `c775bf4a050dcd2f` |
| `client/art/fieldwork.webp` | Asphalt, snow, lake, shoal, timber, rusty plate, concrete, brick, forest floor, granite, gravel, needles, roof seams, tile, leather and canvas | OpenAI ImageGen and Codex, text prompt and WebP conversion | unknown | unknown | HOLD | `5948172c5b1eaf78` |
| `client/art/hardware.webp` | Tread plate, brushed steel, cargo ribs, hazard paint, rubber, wet glass, enamel, louvres, bark, end grain, pine, slate, rope, webbing, cardboard and rug | OpenAI ImageGen and Codex, text prompt and WebP conversion | unknown | unknown | HOLD | `516e2606254de37e` |
| `client/art/outdoors.webp` | Rock, forest litter, weathered metal and snow from the previous local v2.04 art candidate | Earlier project artwork, source unverified | unknown | unknown | HOLD | `2c0c39d66a3afe70` |
| `client/art/patina.webp` | Worn roof, container steel, charred metal, glass reflections, machinery, walnut, cardboard, quilt, console, floorboards, brick, plaster, asphalt, tracked snow, leaf litter and tread plate | OpenAI ImageGen and Codex, text prompt and WebP conversion | unknown | unknown | HOLD | `49bd7c2f6c181fc8` |
| `client/art/Oswald-LICENSE.txt` | Oswald SemiBold 4.103, embedded font metadata and companion notice | The Oswald Project Authors, 2016 | SIL OFL 1.1 | yes | NOTICE | `b43a7fb970e46c29` |
| `client/art/oswald-latin-600-normal.woff2` | Oswald SemiBold 4.103, embedded font metadata and companion notice | The Oswald Project Authors, 2016 | SIL OFL 1.1 | yes | NOTICE | `d09b0d0529bd509a` |
| `node_modules/three/LICENSE` | Bundled three.js r188 library or notice | three.js authors, 2010–2026 | MIT | yes | NOTICE | `fcb9c35ddfb9186f` |
| `node_modules/three/build/three.core.js` | Bundled three.js r188 library or notice | three.js authors, 2010–2026 | MIT | yes | NOTICE | `ba5fd90fc0e0a8dd` |
| `node_modules/three/build/three.module.js` | Bundled three.js r188 library or notice | three.js authors, 2010–2026 | MIT | yes | NOTICE | `ca31bfae5265051a` |
| `client/weather-rain.mp3` | Original AI weather effect, trimmed, filtered, levelled and encoded for this project. No source recording or music. | OpenAI Sound and Codex | unknown | unknown | HOLD | `f8ad296575505dfe` |
| `client/weather-roof.mp3` | Original AI weather effect, trimmed, filtered, levelled and encoded for this project. No source recording or music. | OpenAI Sound and Codex | unknown | unknown | HOLD | `ecb06f684654173d` |
| `client/weather-shelter.mp3` | Original AI weather effect, trimmed, filtered, levelled and encoded for this project. No source recording or music. | OpenAI Sound and Codex | unknown | unknown | HOLD | `abce036ab7490c79` |
| `client/weather-thunder.mp3` | Original AI weather effect, trimmed, filtered, levelled and encoded for this project. No source recording or music. | OpenAI Sound and Codex | unknown | unknown | HOLD | `e474253d41859bed` |
| `client/weather-wind.mp3` | Original AI weather effect, trimmed, filtered, levelled and encoded for this project. No source recording or music. | OpenAI Sound and Codex | unknown | unknown | HOLD | `e313baea2a8cedc8` |
| `client/reports.mp3` | v1.83 effects bank, four gun transients and explosion. Original source unknown | unknown | unknown | unknown | HOLD | `2d5b01cec27fc4c9` |
| `client/score/blackpine-a.mp3` | Edited from a song the owner made on Suno, December 27 or 30, 2026. Matched to the original by sound | Suno, for the owner | Suno terms, paid plan. Owner holds the receipt and originals | yes | NOTICE | `6408169610c7fbbb` |
| `client/score/blackpine-b.mp3` | Edited from a song the owner made on Suno, December 27 or 30, 2026. Matched to the original by sound | Suno, for the owner | Suno terms, paid plan. Owner holds the receipt and originals | yes | NOTICE | `f81fda6072a952dc` |
| `client/score/checkpoint-a.mp3` | Edited from a song the owner made on Suno, December 27 or 30, 2026. Matched to the original by sound | Suno, for the owner | Suno terms, paid plan. Owner holds the receipt and originals | yes | NOTICE | `c33ed79952e215df` |
| `client/score/checkpoint-b.mp3` | Edited from a song the owner made on Suno, December 27 or 30, 2026. Matched to the original by sound | Suno, for the owner | Suno terms, paid plan. Owner holds the receipt and originals | yes | NOTICE | `f090cd69041138dd` |
| `client/score/deploy.mp3` | Edited from a song the owner made on Suno, December 27 or 30, 2026. Matched to the original by sound | Suno, for the owner | Suno terms, paid plan. Owner holds the receipt and originals | yes | NOTICE | `94a4b1151c2acda7` |
| `client/score/extracted.mp3` | Edited from a song the owner made on Suno, December 27 or 30, 2026. Matched to the original by sound | Suno, for the owner | Suno terms, paid plan. Owner holds the receipt and originals | yes | NOTICE | `c2bbfb4206765ad9` |
| `client/score/freight-a.mp3` | Edited from a song the owner made on Suno, December 27 or 30, 2026. Matched to the original by sound | Suno, for the owner | Suno terms, paid plan. Owner holds the receipt and originals | yes | NOTICE | `bf82ea8d9c8681df` |
| `client/score/freight-b.mp3` | Edited from a song the owner made on Suno, December 27 or 30, 2026. Matched to the original by sound | Suno, for the owner | Suno terms, paid plan. Owner holds the receipt and originals | yes | NOTICE | `dfebc8adbace613a` |
| `client/score/killed.mp3` | Edited from a song the owner made on Suno, December 27 or 30, 2026. Matched to the original by sound | Suno, for the owner | Suno terms, paid plan. Owner holds the receipt and originals | yes | NOTICE | `f030cf270382c937` |
| `client/score/lobby.mp3` | Edited from a song the owner made on Suno, December 27 or 30, 2026. Matched to the original by sound | Suno, for the owner | Suno terms, paid plan. Owner holds the receipt and originals | yes | NOTICE | `090167004f663880` |
| `client/score/mill-a.mp3` | Edited from a song the owner made on Suno, December 27 or 30, 2026. Matched to the original by sound | Suno, for the owner | Suno terms, paid plan. Owner holds the receipt and originals | yes | NOTICE | `09c4cd71e845d08a` |
| `client/score/mill-b.mp3` | Edited from a song the owner made on Suno, December 27 or 30, 2026. Matched to the original by sound | Suno, for the owner | Suno terms, paid plan. Owner holds the receipt and originals | yes | NOTICE | `a0d2723e3f8ca873` |
| `client/score/missing.mp3` | Edited from a song the owner made on Suno, December 27 or 30, 2026. Matched to the original by sound | Suno, for the owner | Suno terms, paid plan. Owner holds the receipt and originals | yes | NOTICE | `94b71e25c5c5a41f` |
| `client/score/relay-a.mp3` | Edited from a song the owner made on Suno, December 27 or 30, 2026. Matched to the original by sound | Suno, for the owner | Suno terms, paid plan. Owner holds the receipt and originals | yes | NOTICE | `89d43c762263e4a5` |
| `client/score/relay-b.mp3` | Edited from a song the owner made on Suno, December 27 or 30, 2026. Matched to the original by sound | Suno, for the owner | Suno terms, paid plan. Owner holds the receipt and originals | yes | NOTICE | `9952e333d5d4b51d` |
| `client/score/resort-a.mp3` | Edited from a song the owner made on Suno, December 27 or 30, 2026. Matched to the original by sound | Suno, for the owner | Suno terms, paid plan. Owner holds the receipt and originals | yes | NOTICE | `409a269e085bb264` |
| `client/score/resort-b.mp3` | Edited from a song the owner made on Suno, December 27 or 30, 2026. Matched to the original by sound | Suno, for the owner | Suno terms, paid plan. Owner holds the receipt and originals | yes | NOTICE | `70f6ba18a4c82e75` |
| `client/score/tunnels-a.mp3` | Edited from a song the owner made on Suno, December 27 or 30, 2026. Matched to the original by sound | Suno, for the owner | Suno terms, paid plan. Owner holds the receipt and originals | yes | NOTICE | `5ebc5a17493d24ce` |
| `client/score/tunnels-b.mp3` | Edited from a song the owner made on Suno, December 27 or 30, 2026. Matched to the original by sound | Suno, for the owner | Suno terms, paid plan. Owner holds the receipt and originals | yes | NOTICE | `38bda3bec2bf1b72` |
| `client/score/theme-boss.mp3` | Edited from a song the owner made on Suno, December 27 or 30, 2026. Matched to the original by sound | Suno, for the owner | Suno terms, paid plan. Owner holds the receipt and originals | yes | NOTICE | `366d67c42faa3b67` |
| `client/score/theme-event.mp3` | Edited from a song the owner made on Suno, December 27 or 30, 2026. Matched to the original by sound | Suno, for the owner | Suno terms, paid plan. Owner holds the receipt and originals | yes | NOTICE | `8b6cb21bd73c40c2` |
| `client/score/theme-hunted.mp3` | Edited from a song the owner made on Suno, December 27 or 30, 2026. Matched to the original by sound | Suno, for the owner | Suno terms, paid plan. Owner holds the receipt and originals | yes | NOTICE | `1b5a3127939b7ddc` |
| `client/score/theme-registrar.mp3` | Edited from a song the owner made on Suno, December 27 or 30, 2026. Matched to the original by sound | Suno, for the owner | Suno terms, paid plan. Owner holds the receipt and originals | yes | NOTICE | `82852cbc5d7e696c` |
| `client/wounds.mp3` | v1.83 voice bank, four pain and two breath clips. Original source unknown | unknown | unknown | unknown | HOLD | `4726512691091a27` |
| `client/app/icon-512.png` | Three-faction emblem, generated for Kestrel Line | OpenAI Image | unknown | unknown | HOLD | `36ec02dc3c7d8b7e` |
| `client/app/icon-192.png` | Three-faction emblem, generated for Kestrel Line | OpenAI Image | unknown | unknown | HOLD | `d96ae2690d8f1b14` |
| `client/app/app.webmanifest` | v2.61 description of the app for browsers, written by Claude for this project | unknown | unknown | unknown | HOLD | `c0aedeae4a932ccd` |
| `client/foley.mp3` | v2.58 bank of small sounds for brass, handling and footing, from Graphics. Origin asked for, not yet stated | unknown | unknown | unknown | HOLD | `ad8a13dab634a0fc` |
| `client/art/bench.webp` | v1.83 artwork. Earlier source unknown | unknown | unknown | unknown | HOLD | `fccf1d1552ddabf0` |
| `client/art/blackpine.svg` | v1.83 artwork. Earlier source unknown | unknown | unknown | unknown | HOLD | `86a8482cc2883482` |
| `client/art/cache.webp` | v1.83 artwork. Earlier source unknown | unknown | unknown | unknown | HOLD | `9ee54274ddc5902f` |
| `client/art/checkpoint.webp` | v1.83 artwork. Earlier source unknown | unknown | unknown | unknown | HOLD | `5206d3094a72c487` |
| `client/art/contacts.webp` | v1.83 artwork. Earlier source unknown | unknown | unknown | unknown | HOLD | `4a39ab57fd1fdacf` |
| `client/art/dispatch.webp` | v1.83 item atlas, all cells per lootArt.js. Earlier source unknown | unknown | unknown | unknown | HOLD | `dc05a04e7b43a8e7` |
| `client/art/districts.svg` | v1.83 artwork. Earlier source unknown | unknown | unknown | unknown | HOLD | `28485ca2bbb3b162` |
| `client/art/equipment.webp` | v1.83 item atlas, all cells per lootArt.js. Earlier source unknown | unknown | unknown | unknown | HOLD | `3b86fb578b8b01fe` |
| `client/art/finds1.webp` | v1.83 item atlas, all cells per lootArt.js. Earlier source unknown | unknown | unknown | unknown | HOLD | `d5aad6d3cdc1261e` |
| `client/art/finds2.webp` | v1.83 item atlas, all cells per lootArt.js. Earlier source unknown | unknown | unknown | unknown | HOLD | `1fb4fbf8706247d3` |
| `client/art/gear-glass.webp` | Original studio renders of game equipment at inventory scale | OpenAI ChatGPT (Codex) | unknown | unknown | HOLD | `204b5c4c48d75654` |
| `client/art/gear-mounts.webp` | Original studio renders of game equipment at inventory scale | OpenAI ChatGPT (Codex) | unknown | unknown | HOLD | `393717cd074e7aaa` |
| `client/art/gear-outfit.webp` | Original transparent equipment art, generated from descriptions and packed by item ID | OpenAI ImageGen and Codex | unknown | unknown | HOLD | `da53ef256c6a96cc` |
| `client/art/gear-signals.webp` | Original studio renders of game equipment at inventory scale | OpenAI ChatGPT (Codex) | unknown | unknown | HOLD | `f1af70df9773b16b` |
| `client/art/gear-stores.webp` | Original transparent equipment art, generated from descriptions and packed by item ID | OpenAI ImageGen and Codex | unknown | unknown | HOLD | `b1c765af8543b82d` |
| `client/art/gear-survey.webp` | Original transparent equipment art, generated from descriptions and packed by item ID | OpenAI ImageGen and Codex | unknown | unknown | HOLD | `26dcae54467812fa` |
| `client/art/gear-trauma.webp` | Original transparent equipment art, generated from descriptions and packed by item ID | OpenAI ImageGen and Codex | unknown | unknown | HOLD | `77dd9d6045f9fa46` |
| `client/art/gear-wardrobe.webp` | Original transparent equipment art, generated from descriptions and packed by item ID | OpenAI ImageGen and Codex | unknown | unknown | HOLD | `610440bdf8206d29` |
| `client/art/kit.webp` | v1.83 item atlas, all cells per lootArt.js. Earlier source unknown | unknown | unknown | unknown | HOLD | `3daeb45402714afe` |
| `client/art/lodge.webp` | v1.83 artwork. Earlier source unknown | unknown | unknown | unknown | HOLD | `90810bea6a605148` |
| `client/art/loot1.webp` | v1.83 item atlas, all cells per lootArt.js. Earlier source unknown | unknown | unknown | unknown | HOLD | `4f2313eb073367a1` |
| `client/art/loot2.webp` | New cells 0–6 above. Cells 7–24 carried from v1.83, original source unknown | OpenAI ChatGPT (Codex) for 0–6, remainder unknown | unknown | unknown | HOLD | `19297d7b8cd18474` |
| `client/art/loot3.webp` | v1.83 item atlas, all cells per lootArt.js. Earlier source unknown | unknown | unknown | unknown | HOLD | `30c24ffdfe3def4b` |
| `client/art/lowlands.webp` | v1.83 artwork. Earlier source unknown | unknown | unknown | unknown | HOLD | `516338aff3239c73` |
| `client/art/mill.svg` | v1.83 artwork. Earlier source unknown | unknown | unknown | unknown | HOLD | `d10b91596f0e7d99` |
| `client/art/north.webp` | v1.83 artwork. Earlier source unknown | unknown | unknown | unknown | HOLD | `2aec4853ea06f6fd` |
| `client/art/outpost.webp` | v1.83 artwork. Earlier source unknown | unknown | unknown | unknown | HOLD | `17cb233f21d6915b` |
| `client/art/redwater.webp` | v1.83 artwork. Earlier source unknown | unknown | unknown | unknown | HOLD | `c451c2c9ac7b2cfb` |
| `client/art/region.webp` | v1.83 artwork. Earlier source unknown | unknown | unknown | unknown | HOLD | `c2cba12e90a947c1` |
| `client/art/routes.webp` | v1.83 artwork. Earlier source unknown | unknown | unknown | unknown | HOLD | `ca650fdacdff3638` |
| `client/art/signal.webp` | v1.83 artwork. Earlier source unknown | unknown | unknown | unknown | HOLD | `154c1529bcfd7c75` |
| `client/art/station.svg` | v1.83 artwork. Earlier source unknown | unknown | unknown | unknown | HOLD | `037d4c0dacb13a2c` |
| `client/art/supplies.webp` | v1.83 item atlas, all cells per lootArt.js. Earlier source unknown | unknown | unknown | unknown | HOLD | `727e15bf95fbfdd2` |
| `client/art/workshop.webp` | Original generated material sheet, see supply notes | OpenAI ImageGen with Codex | unknown | unknown | HOLD | `031eb82cd8c775a0` |
| `client/art/terrain.webp` | Generated four-material sheet per HANDOFF. Original inputs unknown | unknown | unknown | unknown | HOLD | `4e119f3503f6938f` |
| `client/recon/blackpine-0.webp` | Game scene via tools/recon.js, standard map. Upstream inputs under review | unknown | unknown | unknown | HOLD | `ea9506c2b2326cea` |
| `client/recon/blackpine-1.webp` | Game scene via tools/recon.js, standard map. Upstream inputs under review | unknown | unknown | unknown | HOLD | `2c6cddcbc8bec2b6` |
| `client/recon/blackpine.webp` | Game scene via tools/recon.js, standard map. Upstream inputs under review | unknown | unknown | unknown | HOLD | `ac0002e558d3789d` |
| `client/recon/checkpoint-0.webp` | Game scene via tools/recon.js, standard map. Upstream inputs under review | unknown | unknown | unknown | HOLD | `f385bcdf9ceb75a3` |
| `client/recon/checkpoint-1.webp` | Game scene via tools/recon.js, standard map. Upstream inputs under review | unknown | unknown | unknown | HOLD | `504815358bcf0ca4` |
| `client/recon/checkpoint-2.webp` | Game scene via tools/recon.js, standard map. Upstream inputs under review | unknown | unknown | unknown | HOLD | `2fb6bbad507f4934` |
| `client/recon/checkpoint.webp` | Game scene via tools/recon.js, standard map. Upstream inputs under review | unknown | unknown | unknown | HOLD | `c687f5345e82a17c` |
| `client/recon/freight-0.webp` | Game scene via tools/recon.js, standard map. Upstream inputs under review | unknown | unknown | unknown | HOLD | `5b64f13fb89924e1` |
| `client/recon/freight-1.webp` | Game scene via tools/recon.js, standard map. Upstream inputs under review | unknown | unknown | unknown | HOLD | `f19c6b295d1701d4` |
| `client/recon/freight.webp` | Game scene via tools/recon.js, standard map. Upstream inputs under review | unknown | unknown | unknown | HOLD | `3da6399588f1e60d` |
| `client/recon/long/garrison-levels.webp` | Game scene via tools/recon.js, static cutaways. Upstream inputs under review | OpenAI ChatGPT (Codex) capture, original contributors unknown | unknown | unknown | HOLD | `636da643a8e13ee1` |
| `client/recon/long/garrison.webp` | Hawksgate overhead, local game inspection camera and existing materials | OpenAI ChatGPT (Codex) | unknown | unknown | HOLD | `e6bd3fef1dea9895` |
| `client/recon/long/blackpine-0.webp` | Game scene via tools/recon.js, long map. Upstream inputs under review | unknown | unknown | unknown | HOLD | `ff7afbae330ee712` |
| `client/recon/long/blackpine-1.webp` | Game scene via tools/recon.js, long map. Upstream inputs under review | unknown | unknown | unknown | HOLD | `4ab213b03dd931fb` |
| `client/recon/long/blackpine-levels.webp` | Game scene via tools/recon.js, static cutaways. Upstream inputs under review | OpenAI ChatGPT (Codex) capture, original contributors unknown | unknown | unknown | HOLD | `35752b2e6bb7981a` |
| `client/recon/long/checkpoint-levels.webp` | Game scene via tools/recon.js, static cutaways. Upstream inputs under review | OpenAI ChatGPT (Codex) capture, original contributors unknown | unknown | unknown | HOLD | `318ddc494b387267` |
| `client/recon/long/freight-levels.webp` | Game scene via tools/recon.js, static cutaways. Upstream inputs under review | OpenAI ChatGPT (Codex) capture, original contributors unknown | unknown | unknown | HOLD | `af5ed795fb40c2da` |
| `client/recon/long/mill-levels.webp` | Game scene via tools/recon.js, static cutaways. Upstream inputs under review | OpenAI ChatGPT (Codex) capture, original contributors unknown | unknown | unknown | HOLD | `c4e88cdd00bfc978` |
| `client/recon/long/quarry-levels.webp` | Game scene via tools/recon.js, static cutaways. Upstream inputs under review | OpenAI ChatGPT (Codex) capture, original contributors unknown | unknown | unknown | HOLD | `24363d16e5076810` |
| `client/recon/long/relay-levels.webp` | Game scene via tools/recon.js, static cutaways. Upstream inputs under review | OpenAI ChatGPT (Codex) capture, original contributors unknown | unknown | unknown | HOLD | `5fbd8a16006abff9` |
| `client/recon/long/resort-levels.webp` | Game scene via tools/recon.js, static cutaways. Upstream inputs under review | OpenAI ChatGPT (Codex) capture, original contributors unknown | unknown | unknown | HOLD | `625224e2d9d10cdc` |
| `client/recon/long/tunnels-levels.webp` | Game scene via tools/recon.js, static cutaways. Upstream inputs under review | OpenAI ChatGPT (Codex) capture, original contributors unknown | unknown | unknown | HOLD | `7169c811f425f61b` |
| `client/recon/long/blackpine.webp` | Game scene via tools/recon.js, long map. Upstream inputs under review | unknown | unknown | unknown | HOLD | `f0d0cf108ba5b9bd` |
| `client/recon/long/checkpoint-0.webp` | Game scene via tools/recon.js, long map. Upstream inputs under review | unknown | unknown | unknown | HOLD | `28e705b1990de074` |
| `client/recon/long/checkpoint-1.webp` | Game scene via tools/recon.js, long map. Upstream inputs under review | unknown | unknown | unknown | HOLD | `f4319f7d2f80d24d` |
| `client/recon/long/checkpoint-2.webp` | Game scene via tools/recon.js, long map. Upstream inputs under review | unknown | unknown | unknown | HOLD | `942088b30151e3d4` |
| `client/recon/long/checkpoint.webp` | Game scene via tools/recon.js, long map. Upstream inputs under review | unknown | unknown | unknown | HOLD | `32956bedc530746c` |
| `client/recon/long/freight-0.webp` | Game scene via tools/recon.js, long map. Upstream inputs under review | unknown | unknown | unknown | HOLD | `2bdf640af1b4e96d` |
| `client/recon/long/freight-1.webp` | Game scene via tools/recon.js, long map. Upstream inputs under review | unknown | unknown | unknown | HOLD | `444fd61252460730` |
| `client/recon/long/freight.webp` | Game scene via tools/recon.js, long map. Upstream inputs under review | unknown | unknown | unknown | HOLD | `7d95b8a512f192d6` |
| `client/recon/long/mill-0.webp` | Game scene via tools/recon.js, long map. Upstream inputs under review | unknown | unknown | unknown | HOLD | `b1136eaf55b6a105` |
| `client/recon/long/mill-1.webp` | Game scene via tools/recon.js, long map. Upstream inputs under review | unknown | unknown | unknown | HOLD | `b45f83d6f98f63e8` |
| `client/recon/long/mill.webp` | Game scene via tools/recon.js, long map. Upstream inputs under review | unknown | unknown | unknown | HOLD | `b942babd80422e9d` |
| `client/recon/long/quarry-0.webp` | Game scene via tools/recon.js, long map. Upstream inputs under review | unknown | unknown | unknown | HOLD | `69ceee0505d65920` |
| `client/recon/long/quarry-1.webp` | Game scene via tools/recon.js, long map. Upstream inputs under review | unknown | unknown | unknown | HOLD | `1e8f09635b37d4f7` |
| `client/recon/long/quarry.webp` | Game scene via tools/recon.js, long map. Upstream inputs under review | unknown | unknown | unknown | HOLD | `a0145bb29ec42f35` |
| `client/recon/long/relay-0.webp` | Game scene via tools/recon.js, long map. Upstream inputs under review | unknown | unknown | unknown | HOLD | `b7981323083b0cb6` |
| `client/recon/long/relay-1.webp` | Game scene via tools/recon.js, long map. Upstream inputs under review | unknown | unknown | unknown | HOLD | `d698a344d3262e57` |
| `client/recon/long/relay.webp` | Game scene via tools/recon.js, long map. Upstream inputs under review | unknown | unknown | unknown | HOLD | `71033af17f99f9ea` |
| `client/recon/long/resort-0.webp` | Game scene via tools/recon.js, long map. Upstream inputs under review | unknown | unknown | unknown | HOLD | `1b2bb1ace9e39eae` |
| `client/recon/long/resort-1.webp` | Game scene via tools/recon.js, long map. Upstream inputs under review | unknown | unknown | unknown | HOLD | `547e810c797dd34e` |
| `client/recon/long/resort-2.webp` | Game scene via tools/recon.js, long map. Upstream inputs under review | unknown | unknown | unknown | HOLD | `ee935912bda49518` |
| `client/recon/long/resort.webp` | Game scene via tools/recon.js, long map. Upstream inputs under review | unknown | unknown | unknown | HOLD | `7b07fe397927f39d` |
| `client/recon/long/tunnels.webp` | Game scene via tools/recon.js, long map. Upstream inputs under review | unknown | unknown | unknown | HOLD | `a244c38902de630d` |
| `client/recon/mill-0.webp` | Game scene via tools/recon.js, standard map. Upstream inputs under review | unknown | unknown | unknown | HOLD | `9ec6ead5400c95dc` |
| `client/recon/mill-1.webp` | Game scene via tools/recon.js, standard map. Upstream inputs under review | unknown | unknown | unknown | HOLD | `a2f4ee819daf3ab7` |
| `client/recon/mill.webp` | Game scene via tools/recon.js, standard map. Upstream inputs under review | unknown | unknown | unknown | HOLD | `c7d79ed899054153` |
| `client/recon/quarry-0.webp` | Game scene via tools/recon.js, standard map. Upstream inputs under review | unknown | unknown | unknown | HOLD | `2469965bfc9917e1` |
| `client/recon/quarry-1.webp` | Game scene via tools/recon.js, standard map. Upstream inputs under review | unknown | unknown | unknown | HOLD | `dd6e236bd58c5553` |
| `client/recon/quarry.webp` | Game scene via tools/recon.js, standard map. Upstream inputs under review | unknown | unknown | unknown | HOLD | `23efc08d3e5601cb` |
| `client/recon/relay-0.webp` | Game scene via tools/recon.js, standard map. Upstream inputs under review | unknown | unknown | unknown | HOLD | `9e22ba9c101fbc9b` |
| `client/recon/relay-1.webp` | Game scene via tools/recon.js, standard map. Upstream inputs under review | unknown | unknown | unknown | HOLD | `ed3498a32164b963` |
| `client/recon/relay.webp` | Game scene via tools/recon.js, standard map. Upstream inputs under review | unknown | unknown | unknown | HOLD | `d87d2356a460119c` |
| `client/recon/resort-0.webp` | Game scene via tools/recon.js, standard map. Upstream inputs under review | unknown | unknown | unknown | HOLD | `80f4b46a3529ffaa` |
| `client/recon/resort-1.webp` | Game scene via tools/recon.js, standard map. Upstream inputs under review | unknown | unknown | unknown | HOLD | `0e013f61b1e1b8de` |
| `client/recon/resort-2.webp` | Game scene via tools/recon.js, standard map. Upstream inputs under review | unknown | unknown | unknown | HOLD | `81b9ca97ae605787` |
| `client/recon/resort.webp` | Game scene via tools/recon.js, standard map. Upstream inputs under review | unknown | unknown | unknown | HOLD | `43e6d317b9621a33` |
| `client/recon/tunnels.webp` | Game scene via tools/recon.js, standard map. Upstream inputs under review | unknown | unknown | unknown | HOLD | `e64484a7dedd2f72` |
| `client/*.js` | Application, input, audio, score, settings and generated effects. Kestrel Line project, earlier source unknown | unknown | unknown | unknown | HOLD | `44468956223672d4` |
| `client/*.css` | Interface styles, gradients, scene and font references. Kestrel Line project, earlier source unknown | unknown | unknown | unknown | HOLD | `9ad97c1dd6ad4505` |
| `client/render/*.js` | Geometry, characters, materials, scenes, shaders and procedural art. Kestrel Line project, earlier source unknown | unknown | unknown | unknown | HOLD | `4a38c79a49d113f2` |
| `client/ui/*.js` | Code-drawn models, visual components, icons, HUD and dialogue. Kestrel Line project, earlier source unknown | unknown | unknown | unknown | HOLD | `90024a7ed4220408` |
| `debug/*.js` | Game diagnostics and test scenes. Kestrel Line project, earlier source unknown | unknown | unknown | unknown | HOLD | `02917a50748f9b88` |
| `server/*.js` | Game server, raid, market, progression and task code. Kestrel Line project, earlier source unknown | unknown | unknown | unknown | HOLD | `8d4131c5ddaa4266` |
| `server/ai/*.js` | Game AI library. Kestrel Line project, earlier source unknown | unknown | unknown | unknown | HOLD | `0c4331f7dd92b230` |
| `shared/*.js` | Game rules and common helpers. Kestrel Line project, earlier source unknown | unknown | unknown | unknown | HOLD | `30e0303f4185a068` |
| `shared/core/*.js` | Math and random number helpers. Kestrel Line project, earlier source unknown | unknown | unknown | unknown | HOLD | `d124a27f39829469` |
| `shared/data/*.js` | Stories, contacts, lore, gameplay data and rewards. Kestrel Line project, earlier source unknown | unknown | unknown | unknown | HOLD | `b1109bd35670e4c2` |
| `shared/items/*.js` | Item, weapon and inventory libraries, gift credits. Kestrel Line project, earlier source unknown | unknown | unknown | unknown | HOLD | `694abcf046c26b46` |
| `shared/net/*.js` | Game network protocol. Kestrel Line project, earlier source unknown | unknown | unknown | unknown | HOLD | `fd25f3cc6bcfc6f5` |
| `shared/rules/*.js` | Damage rules. Kestrel Line project, earlier source unknown | unknown | unknown | unknown | HOLD | `74fa884f540ec0c2` |
| `shared/sim/*.js` | Simulation and audio event data. Kestrel Line project, earlier source unknown | unknown | unknown | unknown | HOLD | `26e59a65a3b2e1f2` |
| `shared/world/*.js` | World compilation, materials, navigation and boundaries. Kestrel Line project, earlier source unknown | unknown | unknown | unknown | HOLD | `efdd536b5375caca` |
| `shared/world/maps/*.js` | Map geometry, locations, routes and district definitions. Kestrel Line project, earlier source unknown | unknown | unknown | unknown | HOLD | `2928ecdebdb3605c` |
| `shared/world/maps/rooms/*.js` | Map geometry, locations, routes and district definitions. Kestrel Line project, earlier source unknown | unknown | unknown | unknown | HOLD | `7d37607abac91120` |
| `shared/world/maps/art/*.js` | Floor plans for the crossing, hotel and tunnels. Kestrel Line project, earlier source unknown | unknown | unknown | unknown | HOLD | `03499fbb1184cf1e` |
| `test/*.mjs` | Tests, fixture data and test utilities. Kestrel Line project, earlier source unknown | unknown | unknown | unknown | HOLD | `b853860773ec9ac4` |
| `tools/*.js` | Scene capture tool for recon imagery. Kestrel Line project, earlier source unknown | unknown | unknown | unknown | HOLD | `c29bc70d28d25526` |
| `root/index.html` | Root loader and boot screen. Kestrel Line project, earlier source unknown | unknown | unknown | unknown | HOLD | `53bff60eb4550133` |
| `root/*.mjs` | New inventory checker | OpenAI ChatGPT (Codex) | unknown | unknown | HOLD | `5baeafdd091812a5` |
| `tools/*.mjs` | Quest audits, offline loot and weapon tests | OpenAI ChatGPT (Codex) | unknown | unknown | HOLD | `aedd0229d0b59b61` |
| `root/QUESTS.md` | Route audit and endgame writing | OpenAI ChatGPT (Codex) | unknown | unknown | HOLD | `fecc169c7826aa7e` |

| `test/*.js` | Map integration and verification for game-befc124d99 | OpenAI ChatGPT (Codex) | unknown | unknown | HOLD | `63501507abf73bbc` |
| `root/review/v271-tasks/desktop-details.jpg` | Game review screenshot | Kestrel Line | unknown | unknown | HOLD | `6b35c0024276200c` |
| `root/review/v271-tasks/desktop-item.jpg` | Game review screenshot | Kestrel Line | unknown | unknown | HOLD | `e784d9baa8008496` |
| `root/review/v271-tasks/desktop-tasks.jpg` | Game review screenshot | Kestrel Line | unknown | unknown | HOLD | `8b3ee662e8829308` |
| `root/review/v271-tasks/phone-tasks.jpg` | Game review screenshot | Kestrel Line | unknown | unknown | HOLD | `1ee83985894a7e84` |
| `tools/lanternCheck.html` | Local menu rendering check with temporary profiles and deployment checks | OpenAI ChatGPT (Codex) | unknown | unknown | HOLD | `18f2f704dc40a935` |
| `root/review/v272/before-room.mp4` | Game review capture | Kestrel Line | unknown | unknown | HOLD | `da18840ba36099eb` |
| `root/review/v272/before-snow.mp4` | Game review capture | Kestrel Line | unknown | unknown | HOLD | `f8576a70b0797a78` |
| `root/review/v272/before-street.mp4` | Game review capture | Kestrel Line | unknown | unknown | HOLD | `5006af00606206e6` |
