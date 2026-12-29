# Kestrel Line team handoff

## Start here

Fetch main and read the root index.html to identify the current game folder. Check open pull requests and branch notes for work in progress. This document is a shared record. Separate chats need to read updates from GitHub. They do not receive live messages from this document.

Read [ASSETS.md](ASSETS.md) before adding or changing any picture, audio, font, model, code library or generated asset. Include the entry with the change. Run `node check-assets.mjs` at the repository root on a complete checkout. Resolve missing entries and review changed groups. Never promote an unknown right to approved from a test result.

## Who handles what

| Work | Branch pattern | Scope |
| --- | --- | --- |
| Gameplay and releases | gameplay/<feature> | New guns, attachments, ammo, loot, prices, drops, effects, tasks, AI, networking, shared/, server/, save changes and integration tests |
| Graphics and UI | art/<feature> | Models, icons, environments, animation, client/render/, client/ui/, styles, responsive layouts and UI tests |

For a new item, the gameplay chat records its stable ID, size, type and attachment slots in the PR. The graphics chat uses that ID for its model, inventory icon and floor art. Agree on ownership in the PR before editing the same UI or input file. Flag shared changes such as client/main.js or the save format. Keep profile IDs private, preserve existing saves and keep client imports out of server/.

## Working together

1. Create a feature branch from current main. In its PR, record the owner, base commit, scope, changed files, test results, conflicts and outstanding work. To coordinate before merging, check the other branch or PR. Main only shows merged updates.
2. Before release, fetch main again. If the active game folder changed, apply just your changes to the latest game and resolve overlaps. Keep the newest five game folders, and delete the oldest with each release. Never force push.
3. Run every test/*.mjs file inside the active game using Node 24 and check the affected screens in a browser. Check phone and desktop layouts for UI changes. Include each failure in the handoff.
4. Coordinate one release at a time. Bump client/version.js, give the combined game a fresh game- folder using the first ten characters of its Git tree ID, and update the root index.html and README.md. Record the release below. Confirm the new folder contains the other chat’s changes.
5. Use a pull request. Merge and publish only with the owner’s approval for that release. Verify the live version and changed files on GitHub Pages after deployment.

## Latest work

- v1.52, PR #56 added the 4×3 Postmaster case for finishing Train 217. Unlocked cases carry over to new characters in the same browser. Contents stay with the old character.
- v1.53, next/field-honors, game-7500277d0a adds achievements, pins, Odile’s reward filters, new clothing and dyes, inventory and loot finishes, character details and district materials. The catalog is in shared/data/honors.js. Six quest exclusives use existing quest IDs. Pins and clothes belong to one career across both roles. Keep medal IDs and earned rewards stable.
- All 66 scripts passed on Node 24. Chromium checks included the 360 item icons, raid drops, the achievements screen and the tailor at desktop and phone sizes. No conflicts with v1.52. No further branches are assigned by this note.

## v1.54 • Sidearms and sling changes

Gameplay branch `gameplay/sidearms` is based on v1.53 main (`9aaaa3379f`, root tree `f81594dfb1`). The new build is `game-a5283d3896`. Prior folders stay intact. No overlapping open PRs were visible at the base check.

- All 14 sidearms are 2×1 weapons. The holster uses the shared sidearm flag. Primary and secondary retain their old rules. Older saves get an empty holster. An invalid holster item goes to Lost property.
- Revolvers are `revolver-wren` and `revolver-marshal`. The sawed-offs are `shotgun-stub` and `shotgun-twin`. All four use fixed feeds. Pistol IDs are `pistol-mk3` (existing), `pistol-union`, `pistol-fjord`, `pistol-gilt`, `pistol-zarya`, `pistol-volna`, `pistol-jade`, `pistol-crane`, `pistol-brno` and `pistol-adler`. Pistol magazines follow the existing mag-, long- and reserve- conventions. Every sidearm takes optic, muzzle, laser and light.
- New cartridges are 38-lead, 38-plus, 45-ball, 45-hp, 10mm-ball, 10mm-core, 50-ball, 50-hp, 762x25-ball and 762x25-steel. The art, sounds, loot, trader stock, UI and controls are included.
- Shared timing lives in shared/sim/weapon.js. The server and range exchange guns at the midpoint. A sling pose was appended after the existing network gestures. Keep the order of weapons and gestures stable. client/main.js, inputs and the loadout UI changed together.
- All 67 Node 24 tests passed, including test/sidearms.mjs. Chromium checks covered a three-slot raid and the sidearm shelf, deploy and stash at 1280×800, 667×375 and 390×844. For release review, compare the new game directory to game-7500277d0a and rerun the suite if main has changed.

## v1.55 • Alpine Signal

Graphics and UI branch `art/alpine-signal` started at `9aaaa3379f` and was brought forward onto v1.54 main `cafb9e3d9e`. Candidate `game-35ccb04174` retains all of #58, including the sidearm and timed draw. No changes to simulation, inventory rules, controls, save data, content or server code.

- Deploy now shows the selected route, its task shortcut, carried weapon, risk, care and original launch actions. Change location opens the region map or cards. Loadout, Squad and Controls have a back button. The mountain image is fixed key art. Inspect reads the actual loadout and paints a posed contractor on demand using the existing renderer.
- For new gear, keep the equipment order in `client/ui/inspectKit.js` and `client/render/studio.js` in sync. Shared label, ammunition and magazine art lives in `client/render/markings.js`. Keep the original `client/ui/lootArt.js` manifest. If a route changes, check the painted approach coordinates in `client/render/waymarks.js` against the new road surface.
- Overlaps resolved against #58 in `client/render/shelter.js` and `client/ui/icons.js`. Preserved sidearm selection and calibre labels. Merged the menu, actor and CSS edits against the same build. Keep the `client/signal.css` link after touch styles when updating the entry page.
- All 68 Node 24.24.0 scripts passed on the candidate, including 3,904 menu interactions across ten saves, 40 weapon models and test/alpineSignal.mjs. Verified 107 local references. Chromium checks covered all eight districts, 410 unique nonblank icons with a floor model for each, 11 viewport sizes from 568×320 through 1920×1080 including portrait, locked routes, location cards, squad, tasks, loadout, mail, achievements, settings, Gunsmith and the planner.
- The 844×390 checkpoint crowd sample used 330 calls, 70 geometries and 37 textures versus 331, 70 and 37 on v1.54. Triangles rose by 214 in about 2.15 million. This is a software WebGL workload comparison. Actual phone frame rates and thermal performance remain unverified.
- During development, small-screen map labels overlapped, road text fell under props, and a clipped planner canvas led to a browser timeout. Adjusted layout, placement and masking and repeated the checks. A concurrent screenshot timed out and a fixed-delay capture sampled the same angle twice. Reran the scene and waited for the rendered image to change before checking the four poses.
- Contractor at 1366×768 and Scavenger at 844×390 both entered raids from the candidate with no page or console errors. All four inspection angles, weapon rotation and resource cleanup passed on both. Awaiting owner approval for publication and live verification.

## v1.56 • Timberline

Graphics and UI owner on `art/timberline`, base `3c406c3205` (v1.55). Candidate `game-678d579913` contains all of Alpine Signal and the sidearm release. No changes to shared/, server/, input, balance, save data or map definitions. All old game folders remain intact.

- Operators have new rigged goggles, a boom mic, collar folds, upper carrier webbing, cuffs and leg details. The same models appear in Inspect. The visuals attach to existing bones. No new equipment or changes to stance, aiming or weapon timing.
- The fleet kit modifies eight landmarks. Freight car lids, packing straps and labels, glazed skylights, downpipes, vents, warm roof finishes, service grilles, seasonal trees, bank materials riverbank stones, reeds and tyre marks use existing prop, plant and roof draws. Keep the roof fittings in the sight-masked mesh when changing the buildings.
- `client/art/terrain.webp` is an original generated 1024×1024 sheet of four materials. It is blended once into the existing array at initialization. A slow, missing or corrupt sheet uses procedural finishes. The added layer costs about 1.33 MiB with mipmaps. The WebP adds 375 KiB to a cold download.
- For integration, apply the renderer and art changes and test/timberline.mjs to the latest active build. Resolve any concurrent edits in people.js, studio.js, version.js and the root files before staging a combined build. No other open PR at the start of this pass.
- All 69 Node 24.24.0 scripts passed, including 3,904 menu interactions on ten saves. The new test checks all eight vehicle footprints, 123 roofs, birch and fir instance budgets, four helmet rigs and fallback materials. Initial boundary checks caught a protruding blade and truck mirror supports. Pulled them inside the footprints and repeated the checks. An initial survey command used the wrong working directory and was rerun from the workspace root.
- The same 844×390 six-actor checkpoint scene used 328 draw calls, 70 geometries, 37 textures and 2,055,502 triangles versus 330, 70, 37 and 2,153,970 on v1.55. These are software WebGL workload counts. Physical phone frame time, thermals and memory pressure remain unverified.
- Verified 222 local references, 18 rendered views in all eight districts in Chromium, all four Inspect angles, weapon rotation, resource cleanup and Contractor at 1366×768 and Scavenger at 844×390. The browser loaded one 383,812-byte material sheet. A damaged sheet and a deliberately stalled request produced identical valid fallback layers. The stall test initially logged cancellation during teardown. Explicitly aborted the held request and reran cleanly.
- After the first district sweep, added sloping stony riverbanks and reeds to break up the tile edges and replaced cylindrical truck cargo with faceted ore. Rechecked the mill, quarry, freight and Blackpine in the final package at 844×390 and repeated the entire Node suite. No remaining test failures. Publication and GitHub Pages verification are pending owner approval.

## v1.57 • Outpost

Graphics and UI on `art/armory`, based on v1.56 main `4a21bf1e20`. The release folder is `game-7559bffd64`. It contains the complete v1.56 game and this graphics update. All prior release folders stay intact. The approved Timberline release is live. All 18 changed files matched the deployed copies.

- Deploy's typography, panels, responsive layout and new local artwork extend across Stash, Handlers, Flea Market, Tasks, Bivouac, Stats and Settings. Stash shortcuts use the existing Inspect and Gunsmith actions. The locked market links to Handlers. The three scenes share one original 321,406-byte WebP.
- Weapon detailing covers inventory previews, Gunsmith, floor loot and held models. The ten pending primary profiles and five specialist parts in `client/render/weaponArt.js` use the gameplay team's IDs. They become available with the team's registry update. Keep the original muzzle point and magazine bone. No shared, server, gameplay, balance, save or input changes.
- For the next gameplay release, use v1.57 as the new base and bump to v1.58 or the next available number. If integrating a local draft built against v1.56, the binary diff between `4a21bf1e20:game-678d579913` and `art/armory:game-7559bffd64` covers client/art/outpost.webp, client/render/{weaponArt,people,drops}.js, client/signal.css, client/ui/{fieldModels,menu,stats}.js and test/armoryArt.mjs. Three-way merge shared edits to preserve insurance, weapon registrations and reload changes. Set the combined version, folder hash and root paths after integration. Confirm all 50 equipped models in armoryArt.mjs. No concurrent PR at the base check.
- All 70 Node 24.24.0 scripts passed for the graphics preview, including 3,906 presses across ten menu saves. The new model checks cover geometry, unique renders, mounted parts and rotations. Tested a separate integration locally with the pending insurance and weapons draft. No conflicts on the local three-way merge.
- In the six-actor 844×390 checkpoint, measured 327 draw calls, 70 geometries, 37 textures and 2,056,652 triangles. Timberline used 328, 70, 37 and 2,055,502 respectively. These are software WebGL counters. Physical phone speed and thermals are unverified.
- Fixed oversized background icons, panorama framing, a narrow toolbar and a handler header that showed the next loyalty level. Corrected a browser test that targeted an obsolete buyback selector. Discarded an early integration run that started before the 50-model merge finished.
- The fully merged local draft passed all 75 Node scripts, including 50 equipped models and 3,907 menu presses. Chromium checked the menu flows with mouse and touch, both market states, both task lists, stats, all Settings panels and the Stash shortcuts. Layout checks passed at 1920×1080, 1366×768, 1024×768, 932×430, 844×390, 667×375, 568×320 and 390×844. The 16-angle gallery used the game's rasterizer and was checked on desktop, phone landscape and portrait.
- Both Contractor at 1366×768 and Scavenger at 844×390 entered raids without errors after visiting each menu in the final folder. Owner approved publication. No other PR or newer main at the release check. The pending gameplay draft was tested separately and remains with its owner.

## v1.58 • Raid audio, persistent insurance and primary weapons

Gameplay branch `gameplay/outpost-audio` integrates the unpublished gameplay work with v1.57 Outpost (#61, main `0d4f6ac137`). Active folder `game-5a76b0e227`. All published folders preserved. The Outpost weapon art, Stash tools and menu styles are included. The three-way merge of people.js, fieldModels.js and menu.js was clean. Owner approved publication.

- The injury samples in client/wounds.mp3 are four short grunts and two breaths packed into a single local file. Keep the 0.45 and 1.6 second slots in sync with client/audio.js. A hit has a 1.25 second cooldown per actor. A light bleed prompts a breath every 7–8.2 seconds and a heavy bleed every 4–5.2 seconds. First breath after a hit waits two seconds. Treatment ends reminders.
- NOISE.WOUND uses the sound packet's existing tag. The owner hears a centred take. Nearby listeners receive the usual muffled and displaced sound, without a new HUD marker, actor ID or AI alert. The phone mixer reserves the owner's voice. No save migration.
- Quest goal thresholds produce an objective flag on NOTE, PROFILE or RESULT. Count visits only on extraction. The client merges simultaneous completions into one short stamp and chime. Test with test/woundAudio.mjs.
- Insurance follows the existing item IDs in the profile. The old code cleared every policy on extraction, including gear at home. Contractor settlement now ends coverage only for deployed gear that did not come back. A sale or gift ends coverage too. The quote, rate and return delays are unchanged. Only items on the body enter the claim, including separately covered gear in bags. Looted items are crossed off. Returned items need fresh coverage.
- Shared UI edits in client/ui/menu.js and client/ui/inv.js add the coverage label, item tooltip and reminder on loss. Keep these in future lobby work. The save format stays the same.
- The repeated-extraction check in test/insurance.mjs failed before the fix. It now passes along with save reload, stash, drop, replacement, partial pricing, insufficient funds, death, return, renewal, duplicate claim, looting and buyback checks. Chromium verified purchase through renewal at 1280×800, 844×390 and 390×844. The first renewal click in the harness encountered the normal Odile introduction. Dismissing it allowed renewal at all sizes.
- Reproduced the guest lock by extracting during a reload. Before the fix the first attempt to unload returned “Finish reloading first” until profile repair ran. The reload timer and uncommitted reload flags now end at handoff, death and raid completion. The home bench also repairs a stale timer on older items. A completed shell is paid for even if the owner dies on that tick. Death stops the original actor from ticking a looted weapon.
- `test/reloadRecovery.mjs` covers a guest in a two-player lobby, a real blocked attempt during reload, immediate post-extraction unload, refill, ejection, mixed ammo, a partial shotgun reload and corpse loot.
- Squad entry carries forward lobby approval when each client reports loaded. The last loaded player starts a single shared timer. An explicit planning pause while waiting is personal. Solo planning and role changes retain their checks.
- Primary and secondary accept all ten new weapons. The holster accepts none of them. All have six attachment slots. The specialist parts are restricted to their pair. Magazine models use mag-, long- and reserve- prefixes except the fixed tubes. Loose rounds and magazines occupy 1×1. Stable item IDs follow.

| Weapons and size | Loads | Part and slot |
| --- | --- | --- |
| carbine-talus 4×2, carbine-summit 5×2 | 556-ball, 556-tip | mod-talon 1×1 muzzle |
| smg-shrew 3×2, smg-swift 4×2 | 57-ball, 57-core | mod-skate 1×1 grip |
| shotgun-alder 4×2, shotgun-weir 5×2 | 20g-buck, 20g-slug | mod-willow 1×1 muzzle |
| rifle-cirque and rifle-spire 5×2 | 338-match, 338-ap | mod-watch 2×1 optic |
| rifle-anvil and rifle-sleet 5×2 | 68-ball, 68-trace | mod-trestle 2×1 grip |

- AI uses a brief directional alert and visible firing cues. Direct tracking drops on occlusion. AI kits, loot, Vessel, ammunition labels, bench models, raid silhouettes and synthesized shot sounds use the new IDs. Keep existing gun sound indices stable.
- Player lean is calculated in shared movement. The head, fog, hit tests, aim and muzzle follow the offset. Snapshot flags 13–16 carry signed lean. Keep client prediction, rewind and the chest rig in sync. No save migration. Shared graphics edits include client/main.js, input, render/people, view, markings, icons, lootArt and fieldModels. The Alpine Signal lobby, inspector, district work and styles are preserved.
- All 76 Node 24 scripts passed in the combined build including 50 equipped models and 3,907 menu presses. Chromium decoded the five-second sample bank, played distinct takes and scheduled one double tap for two simultaneous objectives on desktop and phone layouts. The first audio harness checked frequency before scheduled automation took effect. Checking oscillator start times instead verified both taps.
- Chromium checked insurance renewal and guest magazine recovery at 1280×800, 844×390 and 390×844. The Anvil LMG loaded in Outpost Inspect at 1280×800 and 844×390. Physical phones and a live squad over the internet remain untested.

## v1.59 • Shockwave candidate

Gameplay branch gameplay/shockwave, based on v1.58 main c7c0e49b, game-7c60da6f01. At packaging, art/fieldkit and main matched with no open PRs. Recheck before release, particularly HUD, loot and inventory changes. No change to saves or the network layout. The new weapons append sound IDs 50–59. Preserve the order, with 64 reserved as the suppressed flag.

| Type | IDs and grid sizes | Ammunition |
| --- | --- | --- |
| Carbine and AR | carbine-rook 4×2, carbine-basin 5×2 | 300-ball, 300-core |
| SMG | smg-spur 3×2, smg-kite 3×2 | .45 ACP, 10mm respectively |
| Shotgun | shotgun-boar 5×2 | 12ga |
| DMR and sniper | rifle-rampart 5×2, rifle-ash 5×2 | 7.62, .338 respectively |
| LMG | rifle-hail 5×2 | 5.56 |
| Sidearm | revolver-torch 2×1, revolver-bison 3×1 | 357-flat, 357-jacket |

- All eight main guns have six slots. The two revolvers omit grip and stock. mod-mantle is a 2×1 muzzle part for the .300 pair and mod-finch a 1×1 grip for the new SMGs. Ammo and mags are 1×1. Prefix the weapon IDs with mag-, long- or reserve- for all except the fixed tube and cylinders.
- Keep the order of shared/items/finds.js dispatch consistent with client/art/dispatch.webp and the inventory icons. All 25 are 1×1 loot. Prefix each suffix below with l-.
  - Quarry — pitcap, manometer, sheave, copper, cutout
  - Relay — cassette, scanner, studio, triode, headset
  - Tunnels — rescuer, pitlamp, wheel, lanyard, spanner
  - Resort — visor, fob, beacon, scarf, scent
  - Freight — punch, capsule, bondlock, manifest, redlamp
- Check shared weapon, item, trader, quest and server loot changes together with client audio, synth, reports, icons, loot art, weapon art and field models during integration. The reports.mp3 sample bank supplements the synth. Keep the synth fallback for decode failures.
- Node 24 passed all 78 scripts, including dispatch, shockwave, 3,878 menu presses and 240 audio renders. The first feedback run flagged similar suppressed voices for Spur and Kite. Retuned both and reran without changing thresholds. Chromium exercised quest selection and model drawing at 1280×800, 844×390 and 390×844. Web Audio rendered the shot and grenade sequence at both landscape sizes. Physical phones and live internet squads remain untested.


## v1.60 • Field Kit

Graphics and UI on art/fieldkit. Reapplied the feature delta from c7c0e49b to main f2de276a (Shockwave). Only the version file overlapped. The combined build is game-58cc8f7230. All previous folders remain intact. Keep Shockwave's sound IDs, reports, loot and quest data in place.

- The raid HUD, two inventory panes, condition display and search progress share client/field.css. The inventory view in client/ui/fieldKit.js retains the existing inventory commands and respects unrevealed search slots. Shared client/main.js delegates inventory rendering, colors quest notes and passes pending visits to the atlas. No save or protocol changes.
- Task journal, location cards, planner, HUD and raid map use amber for new, blue for active, violet for hand-in, mint for report, silver for finished, gray for locked and coral for a visit pending extraction. The notice logic, progress and rewards are unchanged.
- Layout exception requested by the owner. Coordinate shared/world/maps/landscape.js and passages.js with gameplay. Seven through halls and the Filter Cut connect spaces in eight districts. Fourteen service wall runs and clearer public spaces change cover, navigation and sight lines. The diff changes 306 wall cells. Compared all 1,329 container positions and types, spawns, posts, landmarks and exits with the previous layouts and found no changes to those records.
- Venue profiles vary by role and building across 189 zones. Aurora Cinema has 40 seats and one static screen texture. The staged cinema view kept 255 draw calls with one extra texture. No per-frame movie playback.
- Resolved a canvas edge error in the cinema, a map offset at the sawmill, a missing tunnel profile, cramped small-screen labels and a local name shadowing the visit import flagged by test/names.mjs. Corrected the early preview file path and refetched binary data after a base64 chunking error. Verified the full Shockwave subtree by Git ID before applying edits.
- Node 24 passed all 79 scripts, including dispatch, shockwave and fieldDistricts. The new audit covers 627,328 floor cells and geometry for 587 fittings. Chromium checked all eight districts, inventory and search at eight viewport sizes, quest states at five sizes, drag, quick take and wound jumps. Local solo deploy, open bag and return tested at 844×390 touch and 1280×720 desktop. Physical device frame rates and a live internet squad remain unverified.

## v1.61 • Field use and manual starts

Gameplay branch gameplay/field-use, based on v1.60 main ee28a168 and the complete game-58cc8f7230 tree. Reapplied the inventory work after Field Kit changed the raid panels. Keeps the v1.59 audio, guns and regional jobs and v1.60 map, HUD and search layout. Release game-735c6fa5c4. The separate art/horizon PR #65 also proposed 1.61. Port its rendering delta to the latest game folder and bump the version before merging it.

- Right-click or hold and release loot for actions. Quick tap and Shift-click still take it. The touch menu collapses descriptions on short screens. Changes cover client/main.js, ui/inv.js and ui/fieldKit.js.
- Raid eating, drinking, using medicine and unloading stay bound to the original source. server/raid.js uses server-side visibility and reach, rechecks the item during work and updates all viewers. Closing the box stops the action. Auto-heal and Gunsmith still use carried items. Magazine ejection and individual round transfers reuse the inventory space and feed checks. No item, save or inventory format changes.
- Only an explicit planStart from the solo player or lobby leader can begin the ten-second countdown. Pause & plan returns to the same roster and route. Other players can toggle their own readiness. After ten minutes without deployment, planning cancels. The request uses the existing assembly channel, with a leader flag on each stage roster row. Rejoin with matching builds. Server changes touch assembly, session and squads. Client changes touch loading, planner and the loaded request in main.
- All 80 Node 24 test scripts passed, including fieldUse, squads, visitCredit, personalEvidence, reloadRecovery, 3,878 menu presses and the district audit. Chromium sent all six loot actions and quick pickup for both containers and bodies at 1280×800, 844×390 and 390×844. The first UI harness passed the server health object instead of the client parts map. Corrected that fixture. The landscape test also exposed actions below the long weapon description, now collapsed. Checked guest and leader planning with a local assembly at 844×390 and 1280×800. Full solo deployment waited past ten seconds, paused, resumed and entered a raid. Physical devices and an internet squad remain untested.

## v1.62 • Beyond the Line

Graphics and UI on art/horizon, PR #65, approved for publication. After #66 shipped Field use as v1.61, the release moved from ee28a168 to main 81661588. The new game-702f869b64 tree starts from game-735c6fa5c4 and changes only client/render/horizon.js, client/render/level.js, client/version.js and test/horizon.mjs. The original unpublished game-b4caf4cbdf candidate is superseded. Preserve all previous published folders. Use the latest main for subsequent squad work.

- The Customs highway, goods line, river traffic, gondolas, watchtowers and braced tunnel closures extend the view beyond the playable boundary. Mine and sniper boards warn about areas beyond the existing barriers. They do no damage. The collision grid, extractions, visibility, server, network and saves are unchanged.
- All 81 Node 24 scripts passed, including 439 sign placements across eight districts, field use, squad planning and 3,878 menu presses. Corrected signs obscured by the fence and the straight river seam during the original eight-district Chromium review. The combined release retains the same renderer. No physical phone or internet squad test.

## v1.63 • Reusable squad links and stationary lean

Gameplay on gameplay/squad-links. Reapplied the ten-file gameplay change from v1.61 to the complete v1.62 Horizon game-702f869b64 tree from #65. Only the version overlapped. The combined folder is game-2dc8339fc4. Keep the v1.61 planning and field use changes and v1.62 district scenery.

- The host can copy a reusable squad URL, or reset it while alone. The private signing key remains in IndexedDB for the local character slot. The URL carries no save or login. The guest verifies the host and current channel before transferring guest data. Save backups exclude the key. Keep the typed code fallback. Client changes cover invite, main, peers, solo, menu and squad.
- Movement retains an established lean while the same corner supports it, without altering the wire layout.
- All 82 Node 24 scripts passed in the combined folder, including 439 perimeter signs, both lean directions, squad links, manual deployment and 3,878 menu presses. Chromium checked link reuse on restart and reload, join, reset, the old link going offline, clipboard fallback, pasted invites and typed codes at 1280×800 and 844×390. Two browser sessions used a local channel substitute after the direct WebRTC test exchanged offers and answers but failed to establish a connection. Live internet multiplayer, relay and physical phone checks remain unverified.

## v1.64 • Training camp

Gameplay release on gameplay/loot-size, based on PR #67 at 42a43293f0956a4ca5e86f4b96a0c7f0fa9b2fdf. Active folder game-b7cbe9b5c0. Retains the complete v1.63 folder, including Horizon graphics. The owner approved v1.64 for publication.

- New station IDs are gym, tub and coach. The 3D shelter, illustrated fallback, Bivouac controls and skills view share those IDs. The catalog now has 15 stations, 34 upgrades and 17 skills. Keep their IDs stable. Old profiles retain earned XP, missing skills start at zero, and workout recovery is saved per exercise. The historical raid clock excludes gym endurance XP.
- The range simulation is shared between the local view and the host’s input replay. The host checks gear, mode, batch order and elapsed time, then credits confirmed skill gains. Keep player prediction, shared movement and weapon handling in sync. Practice and raid XP do not confer contractor bonuses on scavengers.
- Ground prompts, drop rendering, inventory details and pickup errors use the item definitions. Explicit ammo transfers in raids use the interruptible per-round action, including the field Gunsmith. Only home service uses bulk transfers. Timed transfers follow the original stacks and check reach.
- The existing voting flow remains available. Force update requires the local host, a connected lobby and per-browser save, ticket and matching build checks. Deployment and inventory changes are locked during the check. A failed check leaves prior ready flags intact. Keep the versioned main.js path in the root page and preserve the one-use rejoin ticket format.
- Run all test/*.mjs scripts with Node 24, especially training, restack, reloadRecovery and rejoin. Browser checks use local workers and a loopback substitute for the peer channel. Public WebRTC and physical phones still need a field check. Review client/main.js, client/field.css, client/ui and client/render for overlaps before combining with subsequent art updates.
- All 84 Node 24 test scripts passed. The random menu test covered 3,881 presses on ten saves. Chromium checks at 1280×800 and 844×390 covered the Bivouac, 3×2 badge and weapon skill screens. The desktop check covered bulk home and timed in-raid Gunsmith actions plus practice XP on the worker. Forcing a guest save failure stopped both reloads. A simulated build change then reloaded both players and restored their original invite. The software renderer timed out in the first full range run. The successful browser check ran the range simulation and worker with range drawing paused.
- A separate Chromium run on the packaged game with full range drawing enabled entered the range, opened the menu and returned to the Bivouac. Software rendering was slow. This checks navigation, not device frame rates.

## v1.65 • Bivouac and Gunsmith

Graphics and UI on art/lodge, approved for publication. Based on main 818f3b6c from #68. The complete v1.64 game-b7cbe9b5c0 tree is carried forward in game-ede53f1a37 with only the art, UI, version and workbench test updated. All previous folders stay intact.

- Bivouac uses a cached cutaway with station zoom, outdoor work lights, training equipment and a 4 by 4 illustration atlas. Keep the tile order in client/ui/bivouac.js aligned with client/art/lodge.webp. Skills and levels use the existing profile.
- The home bench uses client/art/bench.webp and a high-detail pass in fieldModels and armory. The compact field panel still uses timed transfers. Preview parts only on a local model. Keep range access on the equipped item and preserve the four sockets on sidearms.
- All 85 Node 24 scripts passed, including 3,881 menu presses across ten saves and front and reverse views of all 60 guns and 46 attachments. Chromium checks included Bivouac station selection and zoom, the skill panels, home fill and unload, filtering, preview, cancel and enlargement. Checked desktop, landscape and portrait layouts. Narrow record and health panels needed wrapping in the first pass. No physical phone or live multiplayer test. No changes to combat, timing, saves, shared code or server code.

## v1.66 • Compact soundtrack and squad sharing

Gameplay candidate on `gameplay/compact-audio`, based on v1.65 main `4addfb6bcc79ce871dbc5a410452cea4ede630e9` from PR #69, including #68. Folder `game-07534e54d9` retains the Bivouac and Gunsmith graphics. Previous builds remain intact.

- In client/score, the six looped songs use stereo MP3 at 96 kbps ABR and 44.1 kHz. The 14 map recordings use 64 kbps ABR at 32 kHz. Re-encode future variants from the original v1.65 files. The unused client/checkpoint.mp3, client/freight.mp3 and client/field-shelter-loop.mp3 are omitted. The active folder shrank from 93,597,711 to 49,768,496 bytes. Map audio still streams on demand. Combat effects were unchanged.
- Shared UI changes are in client/ui/squad.js and client/field.css. client/main.js and client/solo.js support a temporary invite when persistent storage fails and allow guests to re-share the host's public link. The host identity, signing algorithm and save format are unchanged.
- All 86 Node 24 scripts passed, including test/compactAudio.mjs. Full audio decodes retained stereo and track durations within 10 ms. Chromium played all 14 streams including handoffs and verified all six loop points.
- Chromium checks at 1280×800 and 844×390 touch emulation covered both buttons, reload persistence, denied clipboard, invalid input, blocked invite storage, joining by direct URL, pasted invite or code and guest sharing. The two browsers used a local simulated data channel. Native peer attempts timed out because the test environment returned no ICE candidates. Verify a real two-device connection on separate networks after deployment.

## v1.67 • Enemies that fight back

Enemy AI on `claude/ai-overhaul`, based on v1.66 main `1883a09` from PR #70. Folder `game-e7303dc608` carries the complete v1.66 tree forward. Previous folders stay intact.

- Changed: server/ai/brain.js, server/ai/tactics.js, server/raid.js, shared/tuning.js, shared/sim/strain.js (a comment), client/version.js. New: server/ai/supplies.js and test/enemyAi.mjs. No change to graphics, interface, items, maps or the save format.
- Enemies now use up real rounds, magazines, medicine, food and water from their own pockets, with the same timings as players. If you add a magazine, a medical item or a food, they use it without further work. If you change `swap`, `locate`, `treat` or the item fields they read (heals, bleed, food, water, magazine), run test/enemyAi.mjs.
- New numbers are in `BOT` in shared/tuning.js. `RAID.MERCY`, `RAID.BOT_WILD` and `RAID.ARRIVAL_NOTICE` changed. Enemies are harder on purpose, at the owner's request. Please do not change these in a gameplay or art branch.
- `raid.bots[n].state` has three new values: flee, rally and huddle.
- All 87 Node 24 scripts passed, along with a browser raid on the packaged game.

## Raid graphics preview integrated into v1.68

Graphics candidate built from v1.66 (`game-07534e54d9`). The local preview folder was `game-d5ce2093c9`. Its changes ship as part of v1.68.

- The diagonal sun, roof courses, puddles, cloud shading, prop finishes and closer view of front faces live in client/render. Terrain marks are baked into the existing map canvas. Static props and banks share vertex buffers with separately culled index lists. The sight checks for other players and items still use the original simulation.
- Changes include eight vehicles, all seven searchable container styles, rolling terrain, industrial cover, foliage, equipment and the burning bus. The bag and ground share new ammunition and magazine graphics. Ground gear uses either hardware geometry or a silhouette-based relief. Existing illustrations remain the source for painted items.
- All 87 Node 24 tests passed, including the new raidRendering test. The first vehicle pass exceeded the footprint on some hubs and a roof rail. The final footprint check passed for all eight vehicles. The item sweep checked all 521 inventory images and corresponding ground meshes in Chromium. No shared simulation, server, audio or save changes.
- Performance varies by GPU. At Customs (36,32), 1280×720, zoom 1, 13:20, the renderer submitted 1,315,245 triangles in 335 calls compared with 1,471,070 in 255 calls on v1.66. The forest at (156,47) moved from 904,432 triangles in 262 calls to 1,065,737 in 348. Counts include shadows and postprocessing. These are single-frame readings, not FPS measurements. Test on physical phones before drawing performance conclusions.

## v1.68 • Field operations and raid graphics

Gameplay branch `gameplay/field-operations` starts from the v1.66 release on main (1883a096b05ee90026313e880da12b9b660794f1, PR #70). It includes the v1.67 raid graphics ZIP verified as tree `d5ce2093c96a0b2ac875f58f76f8b1ccec4d145f`. Its version file was the only common edit. After the AI release landed on main at `133d05100fa9f99968a80f82866667c41a7ecaae`, the graphics and gameplay changes were integrated with it as `game-152672be30`. Use the combined folder for follow-up graphics and AI work. No files under server/ai were changed. Never replace a newer release with a candidate ZIP.

- The original 33-file patch was for the graphics preview before the AI release. It has been superseded by PR #71. Do not apply the earlier patch over the merged game. The new server modules are loadouts, contracts, incidents and maintenance. Shared integration points include server/raid.js, server/session.js, server/mates.js, shared/sim/vision.js, shared/sim/shots.js, shared/sim/weapon.js, client/main.js and the HUD. Coordinate AI edits to these files before any merge. The existing profile format stores optional loadouts, lastKit, crewStats, contracts, weapon fouling and maintenance skill. Rebuilding at home uses the actual item IDs, preserves the secure case and rechecks quotes before committing. Raid planning remains manual.
- New item l-clean is a one-use cleaning kit sharing the brush illustration. Workbench service reuses the existing station. A supply delivery uses a packed Freight Frame at a valid spawn and a radio/map marker. There is no aircraft model. The outage disables unopened safes, and interacting with a marked container restarts the power. It does not add new door geometry. Cold and blood are raid-only. Lifeline accepts a living revived teammate within eight metres of the exit or already extracted.
- Test additions include test/operations.mjs and test/incidents.mjs. Desktop and landscape touch emulation covered saving, reviewing and equipping kits and opening Contracts. A trial raid ended in death before map capture. A controlled browser run accelerated the shipment and left bots out to check the map, inventory and debrief. Server tests cover squad mechanics. A physical phone and two-player internet session have not been tested with this build.
- The first pass caught the Tasks button name collision, the missing cleaning-kit artwork mapping and missing floor surfaces in the drones fixture. Those issues were corrected. All 89 scripts passed on Node 24 in the graphics and gameplay preview, including 3,956 menu interactions across ten saves. Chromium also checked both invite buttons, stable host link after reload, clipboard fallback, joining via pasted link, direct URL or code and guest re-sharing using the local simulated channel.
- Integration follow-up for PR #71 included the AI release on main. The original combined run passed 89 of 90 scripts. The names test found an imported AI helper called short shadowed by two local counters, then two unrelated uses of draw. Renamed the locals and the district drawing callback and separated the grenade drawing method declaration. The AI directory and difficulty settings match v1.67 exactly. The browser checks included a populated Customs raid, a controlled arms shipment, the debrief, loadout presets, contracts and two-browser invite flows.
- All 90 Node 24 test scripts passed on the corrected v1.68 build. All four Chromium checks passed on that same build.

## v1.69 • Beyond the perimeter

Graphics branch `art/district-continuity` starts from v1.68 (`27fef89ecb3ee11cbba9026d00590728d8701a34`). The release directory is `game-1bf92602fd`. It supersedes the room preview `8402e22797` used by gameplay PR #72. To bring that preview up to date, copy client/render/{country,horizon,level,perimeter,surface}.js and test/country.mjs from this release, retain the new gameplay version and recompute the folder hash.

- The render changes include 82 treatments across 196 named spaces, 541 venue fittings, 50 stair locations, warning signs, night lighting and the extended terrain. All 92 scripts passed under Node 24.

- The renderer uses a shared grid around each district's actual contour. The ground shader carries the same cover, relief and time of day across the playable limit. Four districts have rippled channels and wooded or rocky shores. Alpine ridges meet the snow surface at shared cap heights. Only solid, off-map tunnel rock receives the dim striated finish. Ground and prop meshes are culled by sector.
- Keep the contour, navigation grid and warning sites authoritative. Cover outside the perimeter is scenery. No change to visibility rules, hazard damage, server code, AI, saves or networking. test/country.mjs checks all eight grids for gaps, overlapping terrain, invalid normals, duplicate vertices, misplaced foliage and changes to playable cells.
- Chromium checks covered all eight district edges, near and wide camera views, interiors, weapon light and landscape touch emulation. The first desktop pass exposed a shader conditional error and lamp streaking past the border. Both were corrected. Phone performance and live internet squads remain unverified.

## v1.70 • Out of your corner

Enemy AI on `claude/ai-overhaul`, merged onto v1.69 main `5677690` from PR #73. Folder `game-4f9ca21b84` carries the complete v1.69 tree forward. Previous folders stay intact.

- Changed: server/ai/brain.js, server/ai/tactics.js, server/raid.js (a grenade in some pockets, and the throwing pose for AI), shared/sim/movement.js (one condition: AI may lean when `actor.leans` is set), shared/tuning.js (`BOT` only), client/version.js. New: server/ai/lobs.js and test/enemyLobs.mjs. No graphics, interface, item, map or save changes.
- Contractors, guards and bosses can throw the existing frag, smoke and flash with the shared `toss()`. A new grenade type needs an entry in `pocketGrenades()` before they carry it. Changes to `GRENADES`, `trajectory`, `toss` or `stepLean` affect them too, so run test/enemyLobs.mjs.
- AI used to aim at the feet of a leaning player, which are behind the wall. It now aims at the visible part. Leaning still cuts hits to about a third.
- AI keeps the timed stoppage from v1.68. It also presses reload on a stoppage of 9, because it can pick up a jammed gun from a dead player.
- AI does not feel the v1.68 cold and blood loss. The blizzard limits both sides.
- All 93 Node 24 scripts passed on this folder. Browser raids were run before and after the v1.68 merge. Raids are somewhat harder: a scripted player got out of Checkpoint 40% of the time, down from 56%, and Mill 25%, down from 32%.

## v1.70 • Integrated release • b394

Gameplay PR #72 combines v1.69 graphics from PR #73 (5677690), enemy AI from claude/systems (c00a4d0) and the Dead drops work from gameplay/radio-runs. Both the AI release and the combined build use v1.70. The combined folder is `game-b3948890e9`. The release retains all published directories including `game-4f9ca21b84`. Neither of the earlier PR #72 preview folders was published.

- Merged server/raid.js with both the AI grenade changes and the courier changes. The entire server/ai and shared trees are identical to c00a4d0. client/render matches game-1bf92602fd. Compared with the AI release, changes are client/main.js, client/ui/{courier,exfil,hud,operations,raidAtlas}.js, client/winter.css, server/{contracts,courier,raid,session}.js and test/courier.mjs. No manual planning or Gunsmith changes.
- Contractor dispatches use the normal search command and a server-timed relay. Tracking follows the next stop. Only the current destination travels to the client. Squad credit requires the same leg, same floor, a standing connected player and at most 12 m. The last leg lasts up to three minutes. Only the highest reached tier pays at extraction. The optional courierLog profile field records full deliveries by district. Existing profiles need no migration.
- All 94 Node 24 test scripts passed on this combined tree, including enemyLobs, AI behavior, all eight district edges and 96 courier routes. Chromium ran a populated raid and a controlled touch-emulated three-stop extraction with payouts. Test profiles from v1.68, v1.69 and the AI-only v1.70 kept their identity, equipment, stash, money and XP. A new preset survived reload. More browser checks are recorded in PR #72. Physical phone performance and live internet squads remain unverified.

## v1.71 • Dead straight

Gun accuracy on `claude/ai-overhaul`, requested by the user, merged onto v1.70 main `e0c2d61` from PR #72. Folder `game-d20168b4a9` carries the complete b394 tree forward. Previous folders stay intact.

- Changed: shared/sim/weapon.js (`preKick`, `spreadOf`), shared/tuning.js (`RECOIL.FELT`, `RECOIL.SIGHTS_STEADY`), test/enemyLobs.mjs, client/version.js. New: test/aim.mjs. No weapon or attachment numbers changed, and no graphics, interface, map or save changes.
- A round no longer includes its own recoil in its spread. This applied only to the .338 rifles before. The crosshair ring now matches the next round for every gun.
- While aiming, an optic's `ads` value also reduces recoil bloom and walking spread. When adding guns or optics, judge `spread` as the real first-shot cone and `recoilPerShot` as the cost of the next shot.
- The rule is the same for AI. Their hit rate in the open is still limited by `SKILL.aim`. Shotguns land about twice as many pellets at 10 m for both sides.
- All 95 Node 24 scripts passed on this folder.

## v1.71 • Quartermaster integration

Graphics and UI work based on the combined v1.70 commit e0c2d6163abf453d7d5cf0890e635f623abdca64. Game tree 0b99aee3d738609ab3191209db9b79c9f5182dc0. Only client and test files changed. The browser preference key is kestrel.display. No career, AI, networking, gameplay or economy changes.

All 95 Node 24 scripts passed after corrections. The first run found a DOM array converted to text in the stash and a supply test expecting the former two drawing categories. The stash now inserts each part separately and omits the spare row for fixed feeds. The test now expects precisely the Cleaning Kit in addition to ammunition and magazines. Both failed scripts passed on rerun. The menu simulation covered ten save states and 3,918 button presses.

## v1.71 • Squad routes

Gameplay branch `gameplay/squad-rally` follows published v1.70 (PR #72, e0c2d61). The initial squad candidate was `game-4fc8724de6`. Prior releases remain intact. No changes to AI, renderer, player movement, stored profiles, extraction requirements, or the manual start rule.

- client/main.js, client/ui/{raidAtlas,rally}.js, client/winter.css and client/version.js add the raid-map roster, tracking and exit suggestions. Each player selects their own route. Suggestions expire with an emergency exit. A vote does not buy passage, change a personal pin or trigger extraction.
- server/{raid,courier,rally}.js send squad-only status changes and validate votes. The current leg, range eligibility, connection status and exit choice are shared. The route's later stops remain private. test/rally.mjs covers team isolation, voting, withdrawal, cooldown, reconnection, the shared 12 m check, different floors, emergency expiry and departure.
- server/{squads,net,assembly}.js and test/squads.mjs address slow terrain loading. The worker's normal 20-second heartbeat limit could expire while two clients were loading at once. The host now gives participants up to the existing 120-second deployment deadline. Explicit disconnects still take effect immediately. The allowance clears when the squad finishes loading or cancels. The leader still starts the raid.
- In local two-browser testing the guest initially lost connection during terrain loading. A reduced graphics test also accidentally toggled off the guest's inherited ready state. Reproduced the disconnect with warmup enabled, then retested after the fix with warmup enabled and no extra ready click. Desktop host and touch-emulated guest reached planning, started manually, both voted, and the guest withdrew without changing the host's pin. The test used simulated local transport, manual rendering steps and no bots. A phone screenshot showed a truncated contractor name, so long names now wrap. No physical phone or real internet co-op test.
- All 95 Node 24 test scripts passed on the final candidate. The second full two-browser run on that build also passed, including the phone name width check.

## v1.71 • Integrated release • e903

PR #74 combines Squad routes with the Quartermaster package and the Dead straight release on main at dfc673d. The active game folder is `game-e903162d6d`. All published folders, including game-d20168b4a9, are retained. The Quartermaster patch was applied to b394 and verified byte for byte against its ZIP, with tree 0b99aee3d7. Only the version file overlapped between the three updates, and its contents agreed. The full shared tree matches dfc673d. The version tag alone cannot distinguish these builds. Check the four-character build ID when joining a squad.

- All 97 Node 24 scripts passed together, including the accuracy, Quartermaster, courier, squad, rally and AI checks. The menu test covered 3,918 presses across ten profiles. Chromium covered the Gunsmith trial toggle, stash search, handler compatibility and display settings at desktop and landscape phone sizes. A populated raid reached debrief, a controlled dispatch paid out, and test profiles from b394, Dead straight and Quartermaster retained their gear, stash, XP and money after upgrading and saving a preset. Physical phone performance and real internet co-op remain untested.

## v1.72 • Field supplies • 59da

Gameplay and releases, `gameplay/field-supplies`, from main 0ad4aaf22043b758205e9fbca805cd60568f62f8 (PR #74). The active game is `game-59dac9072e`. It retains Quartermaster, Dead straight and Squad routes. Older game folders remain intact. No new item IDs, AI edits, renderer edits or profile format changes.

- server/{aid,mates,raid,rally}.js and shared/items/aid.js validate one requested medical item or up to 20 matching loose rounds. Authoritative checks cover squad, unobstructed reach, busy hands, request identity, expiry, item identity, quantity and space in one eligible grid. Matching ammo uses the caliber held at call time. Starting supplies retain their loot accounting. The 60-second request clears on handoff or cancellation.
- client/main.js, client/ui/rally.js, client/field.css and client/version.js display calls on the map and in the bag, with a contextual Pass action. The two sessions share the same bag and map code. Port these edits when updating those interfaces.
- All 98 Node 24 scripts passed on the release tree, including test/aid.mjs, test/incidents.mjs and 3,918 real menu presses. The initial incidents check caught a change in the existing radio wording. Restored “needs ammo” with the caliber after it and retested. An unarmed call now explains how to select a caliber without spending the cooldown.
- Two Chromium clients tested manual launch, voting, withdrawal, an ammo request answered by desktop right-click and a medical request answered by touch long-press. The first script looked for the bandage after requesting supplies had closed the bag. Reopened the bag in the script, reran both directions and confirmed quantities, item ownership and cleared requests. This used local simulated transport, controlled nearby spawns, manual frame stepping and no bots. Real internet co-op and physical phones remain untested. No overlapping incoming changes found at the base check.

## v1.73 • Even ground

Enemy balance on `claude/ai-overhaul`, requested by the user, merged onto v1.72 main `94f1be6` from PR #75. Folder `game-d813434998` carries the complete v1.72 tree forward. Previous folders stay intact.

- Changed: server/ai/brain.js (`HANDS`, `temper`), server/raid.js (`spawnBot` only), shared/tuning.js (`RAID.MERCY`, the last THREAT number, new `BOT` numbers, `RAID.CLOSE_WILD` so that contact fights last as long as before), test/enemyAi.mjs (larger sample), client/version.js. New: test/equals.mjs. No graphics, interface, item, map or save changes.
- Scavengers, guards and contractors share one set of hands on every map. Every enemy gets a level (map level plus 0 to 9), and `actor.skill` and `actor.training` from it through the player's own `trainingOf()`. A new player skill that works through `actor.training` therefore also applies to enemies.
- Only a contractor's level also raises the `grade` passed to `makeKit()`. Scavengers stay weaker through the KITS table, so gear changes there now move difficulty directly.
- Contractors win roughly 40 to 48% of one-on-one fights against a competent script (30% before). Whole raids are much harder for the clumsy script: 20% out alive, 34% before.
- Please leave these numbers alone without the user's word. They asked for close fights that are not 50/50.

## v1.74 • Fieldcraft

Graphics and UI on art/fieldcraft. The first candidate was built on Field supplies (94f1be6). This combined build uses main d0e4481, including Even ground and Field supplies. The active directory is game-1346269aba. All published directories remain intact.

- The cloth shader is shared between raid rendering and Inspect. A local fallback silhouette stays available behind foreground scenery. Remote meshes and the awareness material respect scene depth. The server’s visibility rules and squad indicators are unchanged.
- The sole overlap with Even ground was server/ai/brain.js. Only the initial recognition rate changed. Keep the import and the multiplier in sense when merging. server/ai/camouflage.js samples the target’s ground material and the base colours from shared/data/fabric.js. The actor’s own face seed chooses undyed outfits without consuming raid randomness. Match strength is an approximation based on floor material and district. It does not sample the rendered scene or change gear automatically.
- The rate reduction reaches at most 10% standing, 21% crouched or 28% prone. It scales down with movement or proximity and stops at 5 m, at 0.65 m/s, during a stance change, for one second after a shot, or when a bot is already tracking the target. The Even ground aim, levels, skills, equipment generation and tuning are intact.
- The smoke pass uses only visible throw samples. Nearby loot and interaction marks have contrasting edges. Machine wear is baked into existing floor textures. Canteen furnishings and non-slip steps remain inside the original bounds.
- The v1.72 tests passed, including a separate run of fieldSmoke. The combined build's controlled test measured initial recognition at 20 ticks for Snow versus 25 for Moss in Blackpine. Fire removed the difference and cover prevented detection. See the PR for the final suite and browser results. Physical phones and internet squads have not been tested.

## v1.75 • Make supplies • 19c8

Gameplay and releases on `gameplay/field-work` from main 285badf3580db5bc90bd64751f11ba6e15e36630 (Fieldcraft #76). Active folder `game-19c8e4335c` retains Fieldcraft and Even ground. No new item IDs, AI, renderer, profile, network protocol version or Gunsmith changes. All published folders stay intact.

- Open the raid bag and choose Make supplies. Four timed recipes cover a single-use dressing, a single-use splint, a cleaning kit and hot stew. Moving, firing, reloading, damage and cancellation stop the work before anything is consumed. This is separate from ordinary workshop crafting.
- shared/items/fieldWork.js defines recipes and material choice. server/{fieldWork,raid}.js validate exact items at start and completion. One-cell outputs replace a consumed ingredient in place. Secure cases, container contents and equipped gear are excluded. The stew uses normal nutrition plus warmth. Outputs are excluded from fresh loot and can be passed through the squad medical request system where applicable.
- client/main.js, client/field.css and client/ui/fieldWork.js add the expandable recipe list, missing parts, found-in-raid warnings and a cancel action. Keep these changes when updating the shared bag screen. Root index, README and client/version.js select the new release. No conflicting changes on main at the base check.
- All 102 Node 24 scripts passed, including test/fieldWork.mjs and the camouflage, squad, aid, inventory and Gunsmith tests. The first stew check expected at least 61 water but natural thirst during eight seconds left 60.95. Corrected the test to use the actual elapsed time and hunger and thirst rates. No balance adjustment.
- Desktop and touch-emulated Chromium at 1240×760 and 844×390 passed the bag checks with supplied ingredients, depleted warmth, no bots and manual frame stepping. Both cancelled a kit, crafted a dressing and ate hot stew. A separate populated Checkpoint run reached debrief. Physical phones and internet co-op were not tested.

## v1.76 • Beyond the signs • 9f25

Gameplay and releases on `gameplay/border-patrol` from main d1ea244275583a8012d9e46fdcc9de38064b5ab6 (Make supplies #77). Active directory `game-9f25be9641`. Older releases are intact. No save migration, weapon, progression or AI balance edits. Coordinate any future changes to world geometry or movement with this build.

- shared/world/{border,doorways,nav,maps/index}.js and shared/sim/grid.js share warning sites, signed ground extensions, collision and protected approaches. Host and client prediction use the same ground. Pathfinding deliberately keeps patrols and guidance inside the safe area. The doorway pass relocates 115 searchable containers, including the east Watch House crate, while retaining IDs for evidence and interactions. Named landmarks and designed room fittings are separate. New street props are left to the graphics session.
- server/{raid,border}.js, client/kinds.js and client/ui/{hud,menu,stats}.js add the warning, sniper shots, mine blast and identified causes of death. The effect applies to whoever crosses a marked edge, including scavengers. The risk resets on a successful retreat.
- client/render/{country,horizon,level}.js continue the terrain and lower signed rock lips. client/ui/{raidAtlas,terrainChart,recon}.js and client/winter.css add on-demand aerial photography, hazard hatching, symbols and a floor plan toggle in planning and raid. Upper storeys and basements use plans. The tunnel view is an overhead cutaway.
- The eight WebP images in client/recon/ total 8.47 MB. Only the current district image loads on opening the map. To refresh after art changes, serve the build and use a blank same-origin page with tools/recon.js. Call photograph(mapId) in an isolated browser tab per district and save the returned WebP data URL as client/recon/<mapId>.webp. No players, dynamic loot or raid-specific exit information enter the image. Keep the 16 m margin in sync with client/ui/recon.js.
- The first perimeter test assumed five open metres at every sign. Three approaches face real masonry or rocks beyond three walkable cells. Preserved that cover and checked the signed approach, actual border cells and remaining obstacles separately. The final tests include all 116 danger signs, retreat, lingering and sprinting, container clearance, connected routes and extraction points.
- Chromium covered all eight recon maps and floor plan toggles at 1260×740 and 844×390 with touch emulation. A controlled Customs run checked dispatch, event and extraction pins. Separate controlled walks from within the district crossed both hazard types and verified the matching debrief. Those walks used test spawn positions, movement input, manual frames and disabled bots. Physical phones and real internet co-op were not tested for this build.
- All 103 Node 24 test scripts passed on the final tree. No conflicting changes on main or open graphics or AI PRs at the pre-merge check.

## v1.77 • Harder ground • 6e6e

Difficulty only, on `claude/release` from main 141c39a (Beyond the signs #78), which it keeps in full. Active folder `game-6e6ec5c600`. No art, items, saves, protocol or map geometry changed.

- shared/tuning.js: the last number of each RAID.THREAT row (how forgiving a map is towards players, times RAID.MERCY) and the boss chance on Quarry, Relay and Tunnels. The comment above it explains how it is set. Contractor counts, aim, levels and gear are unchanged.
- The owner asked for each map to be harder than the one before it, bosses more often but no more of them, and a starting kit to be down to small numbers by the Tunnels.
- test/equals.mjs now expects contractors and boss chance never to fall as map level rises. test/enemyLobs.mjs uses more seeds, because enemies on the Checkpoint pause longer between bursts.
- Measured with an automated player that takes cover, heals and loots, 60 raids a map. Starting kit: 62% out alive on the Checkpoint, 12% in the Tunnels. A usual mid-level kit: 92% and 35%.
- If you change map geometry, spawns, armor, ammunition or how enemies notice people, say so here so the numbers can be measured again.

## v1.78 • Open Season • 46a6

Gameplay on `gameplay/open-season` from v1.77 Harder ground 025f6c0. Candidate folder `game-46a694b117`. Keeps the existing difficulty settings, boss chances, standard headcounts and all published builds.

- One of each raid’s two scheduled calls is an ambush, two-stop emergency convoy or contested uplink. Existing patrols can respond. The convoy uses timed freight deliveries, radio updates and a moving objective marker. The convoy adds no vehicle assets or vehicle spawns.
- Stabilize spends a dressing or tourniquet charge and adds 30 seconds once per knockdown. Carry moves faster than drag and ends on damage. The existing revive is still required.
- Contractor hits and reloads train ten levels per firearm model in addition to overall and class skills. Handlers rotate a rationed shortage, a surplus and a wanted item at midnight UTC, including preset purchases. Open Season pays out six contractor objectives in order, with equipment in Mail and three permanent Bivouac bonuses.
- Existing saves start new counters at zero. Optional fields include skills keyed by model ID, stations.dispatch, ration and extra mate status. No new item IDs. See README for controls.
- Map work remains separate. No changes to shared/world, geometry, exit rules or survey images. Draft #79 at 78e4fe9 stays a preview. A three-way file check against that draft merged client/main.js, client/ui/hud.js, client/ui/menu.js and server/raid.js without conflicts after relocating two imports. When combining the branches, select the new version and rebuild the game tree and root links together. Door and power interactions are deferred for the expanded geometry.
- Before the patrol update, Node 24 passed all 104 scripts, including ten saves and 3,918 menu presses. Also checked 42 days of trading and 24 populated event starts. The new test initially imported a browser-only module and then compared two guns in different classes. Corrected the fixture and reran the full suite. Chromium checked desktop and touch menus, raid entry and debrief, plus a simulated two-client ready, manual launch, stabilize, carry, release and revive sequence.
- Files include client/main.js, version, winter.css and UI for HUD, menu, operations, range, stock and training. Server changes cover radio events, patrol response, contracts, mates, raid, trading, loadouts, profiles and session. Shared changes cover progression, trading, training and mate snapshots. Added test/openSeason.mjs and updated the root index, README and handoff.

### Organized patrols

- Follow-up to 4c5f4c4 on the same branch. Three to five contractors travel together, with a rear watch and succession when a leader dies. Road patrols use paving, trails or district roads. Recon and occasional sniper teams check sightlines. Military teams travel between named sites. One sniper team at most, none on dark maps. Combat, radio calls, injuries and extraction can interrupt a route.
- Standard raids use one or two teams within the existing contractor budget and retain three supply routes. Above 64,000 square metres, crossing distance scales the number of extra four-person teams up to eight. Each additional team starts outside the core district when expansion data is present. The preview lobby shows a minimum until terrain dimensions are available.
- Patrol logic lives in server/ai/sections.js with integration in server/ai/brain.js, server/raid.js, server/loot.js and shared/data/threat.js. Bot loose rounds now leave inventory on the reload tick before projectile damage via shared/sim/world.js and server/ai/supplies.js. The player reload path is unchanged. test/enemyAi.mjs samples visible targets and asserts same-tick conservation. test/sections.mjs covers composition, clear entries, connected paths, leadership, movement, cohesion, relocation and scaling.
- Node 24 passed all 105 gameplay scripts and all 107 scripts in a local combination with draft #79 at 78e4fe9. Also passed the patrol test with long raids enabled, sampled 32 standard and four expanded seeds per map and checked 21 single-shell transfers. Chromium deployed, received raid snapshots and reached debrief on desktop and landscape touch on both builds. These were controlled browser checks with manual frame stepping.
- Expanded teams in the sampled draft were Checkpoint 5, Freight 5, Mill 4, Blackpine 10, Resort 8, Quarry 5, Relay 7 and Tunnels 2. Keep the draft separate until the map work is ready. Recalculate the shared game directory hash and root links when integrating.

## Map review • game-c2d267985c • Preview on art/loot-and-landmarks

Graphics and environment work based on Harder ground 025f6c0. Standard maps are the default. Browser hosts can choose long raids under Locations before forming a squad. The URL carries the scale choice. The eight long maps preserve original quest positions, IDs and storeys in the northwest. Shared changes include shared/world/maps, shared/world/nav.js, server/raid.js, server/exitRotation.js, client/main.js, client/solo.js and client/invite.js. The existing save format is unchanged.

- 32 searchable designs across the 1,329 standard search points. 64 placed props with 63 distinct designs. New inspection stations and all eight standard survey captures. Solid props change cover and bot movement. Recheck the difficulty measurements ahead of release.
- Long raid dimensions in metres, with assigned contractor exits in parentheses, are Checkpoint 976 × 496 (4), Freight 1140 × 428 (4), Millrace 672 × 436 (4), Blackpine 1440 × 1000 (5), Hotel 1420 × 812 (5), Quarry 784 × 516 (4), Relay 626 × 968 (4) and Tunnels 368 × 242 (3). Free, timed and paid assignments change by spawn and seed. The scaled maps are original balance targets. New terrain uses sparse service stops, exposed crossings, open fields, continuous roads, rail lines and solid ridges.
- All 105 test scripts passed under Node 24 after integrating v1.77. An early v1.76 run lacked shots in the leaning test. The final build keeps v1.77's own 16-seed test unmodified. All eight long maps passed spawn, exit, open ground and navigation checks. Chromium desktop and touch emulation covered scale selection and Checkpoint deployment with inventory. Rendered long Blackpine and Checkpoint in the stage harness.
- The outer survey is a terrain chart. Only the original district has a rendered aerial photo. Ridges have a solid footprint. Long raids need playtesting for encounter frequency, traversal time, squad play and real-device memory use before a default change. Keep this a preview pending review.

## Long raid field test • maps/long-raids

Map expansion on top of #79 at 78e4fe9 in game-c2d267985c. This branch keeps the preview's standard mode and squad scale check. Select Long raids in Locations or load the branch with `?scale=long`. Hosts and guests need the same branch and scale. The live game and #80 remain separate.

- The survey now drives cover, containers and connected transport routes. Customs has a garrison and a second inspection point. The Freight boundary represents the neighboring district behind a minefield. The two raids remain separate. Log Exchange is north in Millrace. The original search IDs survive the rotation.
- Blackpine favors the woods around Cedar Hollow when the rotating crew appears. Passageway crosses the hotel ridge. Quarry benches flank the rail line. Summit Relay has a north wall, slopes, pads and a Doppler hill. Grades affect movement. Terrain still uses the existing floor and projectile model. Tunnels use solid walls with side rooms and recessed cover.
- Keep the long preview's raid clocks in minutes. Customs 36, Freight 38, Millrace 31, Blackpine 48, Hotel 46, Quarry 35, Relay 38 and Tunnels 25. The standard clocks stay at 20, 26, 23, 29, 25, 27, 28 and 20. Courier deadlines allow for walking around obstacles and end with the raid. Outdoor settlements have provision lockers. A full seven seconds of extraction now counts on the last tick.
- Geometry, spawn positions, cover, supply runs and exit selection have changed. Remeasure difficulty, bot density, loading memory, phone performance and squad travel times in gameplay. When combining with Open Season, reconcile server/raid.js, patrol logic and version, then build a fresh release folder and root links. Keep the original published folders intact.
- Node 24 passed 105 scripts including the final reruns for longRaids and longRoutes. The latter checks 191 assigned contractor routes across 46 starts, shared squad exits and the final extraction tick. The first lane check found cover encroaching on Tunnel Complex routes. Recessing the bays cleared the failure. The 20 recording names match the score manifest, but compactAudio could not check file sizes without local recordings. All eight level meshes built using Three.js and a Node canvas. Browser WebGL, touch and live multiplayer remain unverified for this revision.

## v1.78 • Open Season and long raids • fde3

Combined release from main 025f6c0, gameplay #80 ab91a0f and map expansion #81 e7b5f67 including #79. Active folder game-fde34722a6. Prior release folders stay intact. Earlier preview notes above describe the separate candidates.

- Standard is still the default. Add `?scale=long` to use all eight expanded districts. Both options include the new events, patrols, squad actions, progression and models. Existing browser saves keep their original origin.
- The patrol code uses the original district bounds in the expanded coordinate system. For Millrace the origin moves to the southwest. Added teams start outside those bounds and share an extraction allowance with their leader. Existing and added teams use their respective sites and lanes. Test coverage includes formation placement after rotation.
- The new geometry, cover, patrols and exits change difficulty. Recheck survival rates with real squads and watch device memory, especially on Blackpine and Kestrelhorn.
- Verified 107 Node 24 scripts against the assembled checkout and reran the patrol suite with long raids enabled. The compactAudio check used the original game tree's file names and byte counts for the 20 unchanged recordings. No audio playback checks. The 46 starts produced 191 assigned routes for the test seed.
- Local Chromium with software WebGL entered expanded Customs at desktop size and in landscape touch emulation. The touch test used the in-game switch from standard. No physical phone, performance benchmark or internet squad test on this combined revision.

### Gameplay source for v1.79 • #83

Gameplay candidate on gameplay/raid-triage from v1.78 commit 8fd340f. Gameplay-only candidate game-b1a8fccd92 on that branch. All published trees remain intact.

- In server/raid.js the Heal command, standing teammate aid and automatic targeting for a selected item now rank treatable heavy bleeds, light bleeds, HP loss, blacked parts and fractures in that order. Thirst and hunger follow. Within a step the order is head, neck, chest, legs (thighs and calves), hands, feet and then all other areas. Lower HP percentage breaks ties. Explicit body targets, revive and stabilization stay manual.
- Quick heal scans carried items including rig pockets. Cadet Pouches now appear among the eligible kits in shared/sim/medicine.js. A kit pauses between applications when a bleed or a higher priority region needs attention. Surgery pins the patient’s helper or the solo player even when the damaged limb also has a fracture. The HUD treats small wounds as injuries. Bivouac priorities, map layouts and saves are unchanged.
- Added test/triage.mjs, updated client/ui/hud.js, client/version.js and the root build links and notes.
- Before the body priority refinement, all 109 Node 24 scripts passed, including 3,918 menu actions. The raid triage test also passed on long raids. Separately verified 405 combinations of vital injuries and other wounds. Chromium entered standard desktop and expanded landscape touch Checkpoint, received snapshots and reached debrief using manual frame stepping. No physical phone test.
- After refining the order, verified all 2,754 ordered combinations of two distinct locations with heavy bleeding, light bleeding or HP loss. Reran test/triage.mjs on both standard and long raids plus gestures, rations, aid, openSeason and rig tests. All passed.

### Ammo stacking

- Direct drops of matching ammo can mix Found in Raid and ordinary rounds. The target loses eligibility at the first transfer. The rest of the source remains unchanged. Stash top-ups share the transfer rule. Automatic placement preserves separate origins. No change to magazine unloading, stack limits, other item types or raid timings.
- Updated shared/items/inventory.js, client/ui/inv.js and test/restack.mjs. Mixed stacks use the normal drop highlight without an extra warning. Standard and long raid checks passed, including cancellation and partial transfers. Chromium tested six mouse and emulated touch drags with the real inventory grid, both directions and same-status stacks.
- All 109 Node scripts passed before the warning was removed. Reran names, standard and long raid restacking, and all six browser drags after removal. All passed.

## v1.79 • Raid districts and field care • 2b00

Combined gameplay #83 at 5bcae08 and graphics #84 at 02edd4b on top of v1.78 at 8fd340f. The published folder is game-2b003d5e58. The root entry point uses this directory for all styles and modules. Prior releases are unchanged.

- Standard raids remain the default. Long raids use ?scale=long. Scavenger sectors limit player scavengers, with sniper enforcement and sector-aware paths and exits. Contractor access spans the full map. Follow the reconnected roads and marked crossings. Cars, buses, covered trucks, rail wagons and snowcats have distinct profiles. Look for new machinery, awnings, service entrances, roof details and tunnel fittings.
- Preserved both changes to server/raid.js and client/ui/hud.js, with the release number set to 1.79. Injury priority and silent mixed ammo stacking are included. The existing enemy scaling formula is unchanged. Different terrain dimensions can change the actual patrol count.
- The long-raid patrol, medical and stacking tests passed on the same server and simulation sources used by the final graphics pass. Test scavenger boundaries with test/scavSectors.mjs and route connectivity with test/longRaids.mjs and test/longRoutes.mjs.
- The shared generator preserves the quest IDs and Millrace rotation. The road and rail painter serves both the ground and the survey. New geometry uses existing footprints. Roof details follow the cutaway and sight masks. The sector boundary applies to entry selection, pathfinding, exits, raid events and sniper enforcement. No new save format, audio assets or server dependencies.

## v1.80 • The long roads • 7510

Graphics candidate on art/full-raid-detail, based on main 774c2a2. The entry point uses game-7510f25d35. All earlier releases are intact. Route selection, AI, profiles, inventory, server code and audio assets carry over from v1.79.

- Shared map changes affect collision and cover. Use identical builds for host and players. The banks, old district edges, new groves, original loose cover, seven tunnel stations and 391 pieces of new low cover are in shared/world/maps. Keep the coordinate turn for Millrace and the existing container IDs. The 223 building approaches follow the compiled grid on both survey and ground.
- Ground detail, interior dressing, tree understory, snowbanks, pitched roofs, lights and shadow passes run across the long districts. The ground atlas is bounded at 4096 pixels per side. Reused stamps, instancing and batched shadows help control preparation cost.
- Node 24 ran 111 test scripts. 110 passed. The local source checkout has the Git references for the 20 recordings, so compactAudio.mjs failed its on-disk file check. Verified that client/score has exactly the v1.79 Git tree f7f5484cc187a0831409db0a4abf8f02a405b1ea. Rerun that check with the recordings present before publishing.
- New test/longScenery.mjs checks every expanded district for disconnected slivers of water, fence fragments, approaches, room designs, cover footprints and crossing geometry. Long raid navigation, exit routes and scavenger sectors passed after the cover changes. Chromium software WebGL checks covered all eight expanded districts, player-camera views and survey renders. Physical phone performance is unmeasured. Check loading time and memory on target hardware before release.

### Armory graphics • d912

The new graphics candidate on art/armory-finish builds on the long map pass from #86 at 9879659. The root now uses game-d912f446b4. Keep the earlier folders intact. Gameplay #87 is a separate branch. In a combined release merge client/render/level.js, client/render/view.js and server/raid.js against v1.79 before hashing the new game folder.

- The armory, held weapon and floor loot use the same locally authored parts. The studio and ground receive bevels. The character uses the same profiles in its existing skinned draw, including the magazine bone. No second renderer or network asset downloads.
- shared/items/registry.js distinguishes extended and removed magazines alongside the existing reserve and drum profiles. server/raid.js adds optional parts and magShape fields to visible weapon drops. These contain the public part design IDs and magazine silhouette only. No inventory UIDs, round counts or hidden contents. Use matching host and client builds. No balance, control, save or weapon simulation changes.
- Node 24 ran all 112 scripts. 111 passed. The compactAudio disk inventory failed on this checkout because the recordings are Git references only. Independently verified the unchanged score subtree and all 20 expected filenames and nonempty sizes from the matching Git metadata. No audio changes or playback test.
- test/weaponFinish.mjs covers all 60 guns, 46 attachments, 135 magazine variants and 2,162 compatible mounts, along with equipped geometry, magazine animation bindings and a real raid drop message. test/alpineSignal.mjs now checks the visual difference between regular, extended and empty. Rechecked the affected art and character tests after the last reload adjustment.
- Chromium rendered 241 distinct inventory icons, rotating previews at 1260×760 and 844×390, five character loadouts, and standard and long raids with dropped gear. Physical mobile hardware and a live multiplayer session remain untested.

## v1.80 gameplay candidate • Doors and local power • e5e0

Gameplay branch `gameplay/doors-power` from v1.79 main `774c2a2`. Candidate folder `game-e5e0a3d821` preserves all previous builds.

- Use F, E or the touch interaction near an opening or wall panel. Steel shutters take 0.4 seconds and use sheet-metal penetration. Clear the threshold before closing. Patrols reopen shutters when walking through them. Nearby players and AI can hear both mechanisms.
- Local breakers take 1.35 seconds. Each light belongs to the nearest breaker on its floor within 21 metres. The light atlas and halos update together. Enemy recognition range falls by up to 32% at night or underground. Extraction beacons, emergency stair lamps and the safe generator quest are separate.
- The server checks reach, sector, action state, damage, occupancy and the requested position. Reliable control updates and the welcome state keep the squad in sync. The shared survey and navigation graph stay unchanged. No save migration.
- Both scales passed the new control suite across eight locations. Standard raids have 383 doors and 185 circuits in total. Long raids have 1,347 doors and 417 circuits. Two-player tests included simultaneous uses, blocked thresholds, reconnects, action interruption and sound delivery. Restoring a circuit reproduced the full light atlas byte for byte.
- Chromium with fixed test spawns at Customs Hall verified the keyboard door and breaker interactions on desktop. On a landscape phone, cutting and restoring the lights worked with long raids and the graphics changes from #86 at 9879659 applied locally. The branch here is gameplay only. The shared renderer file client/render/level.js merged cleanly in that check. Combine active trees and refresh the root files before publishing the two candidates together. The combined local build also passed names, controls on both scales, longScenery, scavSectors, raidRendering, sections, longRaids and raidInteriors.
- All 111 Node 24 scripts passed after correcting an imported-name collision. The compactAudio directory and size checks used the published Git tree metadata for all 20 music files. The game tree reuses all original audio and art blobs. No music playback test was performed.

## v1.80 • Steel doors, local power and the long roads • 363a

The combined build is game-363a2a1b41. It integrates #87 at eda1160 with #88 at 12d667e, which includes #86 at 9879659. The previous live version was v1.79 at 774c2a2. Published game directories are unchanged. This section supersedes the integration notes for those candidates.

- The renderer keeps both the expanded scenery and the local circuit lighting. Client view and server raid code include both door state and visible equipment details on dropped weapons.
- Node 24 passed all 113 checks. The soundtrack inventory test read file names and sizes from the Git tree, with all 20 music files unchanged. Local Chromium ran without the soundtrack. Desktop interaction closed and reopened a steel door on standard Checkpoint. Landscape touch controls cut and restored power on long Checkpoint using fixed test spawns.
- The controls suite passed both scales. The weapon suite verified 60 guns, 46 attachments, 135 magazines and 2,162 compatible combinations. The eight long raid scenery checks passed. All 469 game files were checked against the combined source and original asset hashes.
- Standard raids remain the default. Use the same build and scale on all squad clients. Reload between raids.

## v1.81 • Night Line, weather and district maps • 4c52

The release integrates gameplay #90 (7e1dc49) and graphics #91 (24e68d6) on v1.80 (bc0f48a). The active folder is game-4c52fdb0f1. Keep earlier published directories intact. The game tree contains 520 files. Standard raids remain the default. Match build and scale when joining a squad.

- 41 district jobs and eight Night Line chapters span all eight maps. Objectives cover 115 named outer districts on long raids and 111 distinct places on standard. Prior Train 217 rewards, route gates and save IDs remain in place. The two scales use the same objective slots.
- Living squad members within 45 m of a target share objective and hunt credit. The original killer keeps the kill statistic. Three 1×1 quest items use the existing document art and have no attachment slots. Each eligible player gets a personal pocket search for proof-pass (Registrar), proof-room (Concierge) or proof-signal (Tunnel Warden).
- Contractors with the case can complete recurring eight-map circuits in any order. Each leg needs both visits, the extra objective and extraction in one raid. New clothing IDs are feet-nine, legs-nine, coat-nine and coat-express. Nine Names uses the current patrol schedule. Older saves can recover only boss IDs present in the last debrief. Earlier raid records lack names.

- Both branches changed client/main.js, client/ui/raidAtlas.js, client/winter.css, server/raid.js and the version. The combined greeting carries both the Postmaster status and public storm timing. Task tracking uses the new stops on the rendered atlas. Check both on future merges.
- Storm warnings localize the existing cold event as a rain squall in thawed areas and a blizzard in the mountains. The welcome seed and elapsed raid time determine ordinary weather. Circuit-controlled spotlights use exterior doorways and the daylight clock. Underground maps remain sheltered.
- The floor plan and recon layers are rendered views with separate live squad, route and quest markers. Skull icons mark possible boss locations. After geometry changes, regenerate client/recon with tools/recon.js. Use photograph(id, save) in a fresh same-origin page for each district and scale. Use ?scale=long for the expanded set.
- Node 24 passed all 119 tests on the combined build. The compactAudio inventory used Git tree names and lengths for the 20 unchanged recordings. The other 118 scripts ran directly. Tests cover both map scales, squad credit, evidence, Postmaster circuits, saves, weather, 499 spotlight placements and 48 recon frames. Chromium checked desktop and landscape phone task tracking, layer and floor switching, boss markers, zoom, and desktop deployment from the lobby into a raid.

## v1.82 gameplay candidate • Grid recovery • 0e56

Gameplay on gameplay/grid-recovery from main 6134d4434390d9c9bc9e3e8d303d1aee8ec13ab1 (v1.81 / 4c52). Candidate game-0e563b6670 preserves the previous build, its terrain, recon, weather, spotlights, patrols and Night Line.

- Grid failures now affect lighting, patrol recognition, doors and safes. Restart a marked panel in four seconds. Local breaker states survive grid loss. No map geometry or recon regeneration required. An unpowered motor adds 1.4 seconds to door operation. Patrols also need time to crank a dead shutter.
- A repair grants 150 XP and field event credit to the operator and active squadmates in sight within 8 m. No extraction needed for the repair. Exit credit requires a four-second overlap at the same exit followed by personal extraction there. Rescue credit requires a revive and personal extraction, once per raid.
- New permanent achievement rewards are feet-grid (Lineman Boots), coat-recovery (Rescue Service Jacket) and legs-watch (Rear Guard Cargos). They use existing clothing cuts with new trim. No inventory items or attachment slots. Counters start with this update.
- Merge coordination covers server/raid.js, server/incidents.js, client/main.js, client/render/controls.js, client/ui/hud.js and client/version.js. Preserve outage in WELCOME and CONTROLS and the restart flag in operate. Use matching builds and scales. The weapon polish from #88 is already integrated in the base.
- Node 24 passed the previous 119 tests and both new scripts. After tightening the four-second boundary and safe access, 26 relevant scripts passed again. The soundtrack inventory used unchanged Git tree names and sizes. Both roles passed generator access checks across both scales. Local Chromium with a forced outage verified the Contracts panel and in-raid generator restart using keyboard and phone touch controls. Squad behavior was tested with simulated players.
- No known merge conflicts against this base. Pending release approval and live deployment checks.

## v1.83 • Wake up • 695e

Enemy AI only, on `claude/release` from main fe8b4b2 (#93), which it keeps in full. Active folder `game-695e93b13b`. No art, items, saves, protocol or map geometry changed.

- The owner reported that enemies do not sprint and seem clueless when shot at. The map's forgiveness (RAID.MERCY times THREAT) also slowed them down while under fire. It now stops for BOT.STUNG seconds towards the incoming rounds.
- server/ai/brain.js: `sense` (firedOn), `driveBot` (sprint by distance left, no aiming down sights on the way to cover), `takeCover`, `onHurt`, `nearMiss` and the new `flatOut`. Sections, forest sentries, doors and camouflage are untouched.
- shared/tuning.js: new BOT.RUN_OVER, BACK_OFF, STUNG and STUNG_CONE. Relay forgiveness 0.7 to 0.95, because it had become harder than the Tunnels.
- New test/ambushed.mjs measures what somebody does when shot at from outside their view. It fails on v1.80 and passes here. test/firefight.mjs has a wall on the camper's covered side.
- Out alive in automated raids is about the same as v1.80: 58% against 59% over five maps.
- All pictures from v1.82 are byte for byte the same.

## v1.84 • Night shift • a205

Gameplay branch `gameplay/guest-shelf` based on v1.83 at `14b8ca28562898d7d7abbf0718f1728cad6db69a`. Release folder `game-a205d66126`. PR #94 ships on the current maps. Base the next release on the merged main branch. No sale decision. All earlier release folders stay intact. This pass keeps the current geometry and the v1.83 AI update. It overlaps graphics in client/main.js, client/ui, client/style.css, client/art/loot2.webp and two map display titles. Port those edits when combining the new maps. Never replace a newer layout with this branch's map definitions.

### Save agreement for Claude and gameplay

- **No migration in this change.** Keep all 18 keys and indices in shared/items/streamers.js unchanged. Internally the first seven still have their legacy IDs. Only display names, copy, atlas cells 0–6 and their fallback drawings changed. Keep the same UIDs, costs, footprints, rarity, raid-find flags and stash placement. Friend name values live only in guestCredits. The owner will check permissions.
- The final scavenger job is still s13. Its per-goal progress lives in p.scav.quests.s13.g by position. Preserve the full vector and the active or completed state. Never reorder it to match alphabetical display order. A migration is needed if that contract ever changes. Agree the conversion, including stored items and partial progress, here with Claude **before** changing any key or index.
- Display names Kestrel Crossing and Blackpine Timberlands retain map IDs checkpoint and blackpine. Line Exchange and Raid find retain existing market protocols and the fir flag. No new profile fields. Tests in test/guestShelf.mjs round-trip all 18 items and a partly delivered shelf, check for duplicate consumption and a second payout.
- Optional hire AI, enemy revives, difficulty, balance, tests and save ownership remain with Claude after the maps and quests. No hire fields agreed yet. Agree names and ownership here before any implementation. Future presentation work covers the roster, screens, downed state and optional dialogue. Extend the existing infirmary station, displayed as Sick Bay. Leave shared/tuning.js THREAT, MERCY, SQUAD and BOT to Claude.

### Map and quest integration

- The punched gold KL 217 waybill connects handler letters, recon surveys and the deployment desk. The live guide only runs for new profiles at the crossing during the first two career starts, for up to 15 minutes per run. It uses the existing map, container styles, sector checks and real exit state. It never reads hidden loot, assigns a tracked destination, grants credit or writes a save. Test search and door prompts from different facings on keyboard and touch.
- When new geometry lands, keep a sheltered first search near every spawn, ordinary medical supplies along the mail route, more than four reachable containers and a free way out. Keep a useful second route around the Parcel Office. Recheck v1, line01 and s1 with a new solo character and a squad. Give each player access to quest evidence. Keep old job IDs and earned credit when relocating it.
- Reserve distinct story stops across each map. Follow the postbag at Kestrel Crossing, cargo seals at Freight Yard, watermarks at Millrace, ranger dispatches at Blackpine, guest registers at Kestrelhorn, shift tallies at Redwater, missing transmissions at Summit and delivery receipts underground. Pair each with themed loot on a second route. These are design leads for the new layouts. Revalidate evidence, boss files and district jobs on every playable floor of both scales after the redesign. Refresh recon images and the register together.
- Allow groups of 3–5 through doors, stairs and corridors. Check flanking entrances, cover spaced 5–10 m on main routes and near loot, sheltered recovery spots, and squad spawns concealed from guard posts. The owner plans to retire the scavenger boundary with redesigned maps. Retest side access after that change.

### Quest work in PR 94

- Read [QUESTS.md](QUESTS.md) before moving stops. The final eight layouts are pending. No live geometry, economy balance, profile, tuning or AI changes in this pass. The proposed routes and endgame rewards remain unimplemented.
- Keep shared/data/evidence.js from this branch when combining changes. The prototype copy uses obsolete absolute box IDs. Use shared/world/evidenceSites.js on the base map. Preserve each room ID and at least one reachable unlocked box of its intended kind. Each active give goal has an independent pin. A missing room cannot crash a deployment. Fallback substitutions and missing pickups fail the audit and require repair before release.
- The graphics prototype changes client/main.js, client/ui/menu.js and shared/world/controls.js. Keep the new stair protocol on both sides when integrating. Retain the existing outage functions setOutage, unpowered, circuitOff and doorSeconds and outage state synchronization alongside the prototype fixture logic. Otherwise v1.83 server imports fail. No prototype files are included here.
- The prototype uses one footprint per map and some former district names describe identical rooms. Its old insertion cutoffs still require review as part of retiring the scavenger border. Re-run route, squad and first-run checks after each layout change. Use the local name on the map and keep persistent map IDs unchanged.
- Seven contacts use 28 lines in shared/data/dispatches.js and existing completed job flags. Maren uses only scavenger progress. The compact shop line stays visible on short screens.

### Checks and pending review

- Node 24 passed all 126 test scripts, including 3,918 menu presses. The audio inventory used the Git tree's paths and lengths for 20 unchanged music files. No local soundtrack playback.
- The quest audit checked 123 quests, 321 goals, 207 location pins and eight evidence placements per layout. All 544 sampled exit assignments passed across published layouts. Early test iterations caught a sparse seed sample, an undefined property lost in JSON transport and a simulated relocation that reused the original cached base. Corrected the fixtures and repeated both layout checks.
- Desktop and phone Chromium checked first-run guidance, in-raid archive directions, handler text progression and scavenger task text. A short-screen rule initially suppressed shop greetings. Rechecked the updated landscape shop on the phone layout.
- The Maps 02 experiment used a disposable checkout. The geometry audit passed on the single prototype footprint with both flags, 564 exit assignments per run. Kept v1.83 outage handling in a separate local compatibility run to verify two independent pickups, inventory retry, extraction and hand-ins. The unmodified ZIP does not directly overlay this code. No complete demo integration or final human playtest is claimed.
- All 533 game blobs were compared with staged or inherited files. ASSETS.md covers 536 files including the loader, inventory checker and quest review. Local disk scanning flags the 20 music files missing here. The complete Git inventory matches. Review all holds and player-name permissions before commercial use.

## v1.85 • Crossing and Dock 9 • game-befc124d99

Art and gameplay integration based on v1.84 f5df3a3e5d. The approved Customs 03 and Freight Yard 04 replace only checkpoint and freight. The other six sites still use the previous builder. Keep the v1.84 evidence resolver, waybill, outages, Guest Shelf, save keys and dispatches. Host and client share walking stairs and snapshot offsets. The dock stays dry during raids. The gate animation was an offline inspection feature. Smuggler Cut is included for scavengers. Shorter sprints to cover apply on rebuilt grids. No tuning file change.

The initial suite flagged old perimeter, sector, props, size, photograph and button-stair assumptions, an outdated level, room aliases, five extraction clearances, pursuit on short paths and the artificial grenade arena. Corrected the issues and reran affected tests. Legacy geometry tests explicitly use the retained builder. New tests cover 66 structures, 264 containers and 68 stair round trips. Quest audit passed 123 jobs, 321 goals, 207 pins and eight evidence sites on each scale. The full Node 24 suite ran with the 20 inherited audio references checked by Git path and length. Chromium entered a scavenger raid and drew both new districts, Millrace and the hotel. Human squad play and patrol balance remain for field review.

## v1.86 • Cordon Square and the quays • game-e60fce7215

Visual pass on the first two maps. Builds on the v1.85 game tree, preserving shared/ and server/ byte for byte. The street kit is batched with the cutaway or waterfront. Surface detail is procedural. Reset the district uniform when returning to a legacy location. The initial shader trial used a reserved GLSL name. Renamed it and retested WebGL in Chromium. Node 24 suite and asset inventory checked. Retain the v1.85 playtest notes.

## v1.87 • From Millrace to the turbine hall • game-5839acf0c8

Based on v1.86 (b0f593f2517e). Keep the signed-off Crossing and Freight artwork. The other six locations now use the district builder too. Old scale links open the same game. The old surveys and historicSizes.js survive for regression tests. Boss rotations use the new patrol areas and Blackpine has nine connected forest homes. Slightly increased random variation within eligible exit choices to keep the opening hotel insertion from always drawing the same four. Unchanged route gates, timers, saved job slots, item IDs, evidence resolution, outage handling and guest progress. No proposed campaign rewrite or hire changes in this release.

The survey chart uses live floor geometry. Millrace lift hardware stays in the lowered position during play. The timber pier at Canoe Hire and the southwest portal to Turbine Hall have dedicated path assertions. The solid outer rim replaces hazard bands on current surveys. test/borders.mjs continues to simulate the two historical hazards on their original layouts. The tunnel communications room now has a filing cabinet. Track any further balance changes separately.

Release checks include Node 24, the asset register, WebGL raid and survey views, quest audit, container access, exits and stair traversal. The score inventory uses the existing Git blobs, with no new sound assets. Further playtesting should include long sessions on physical phones and live friend squads.

## v1.88 candidate • Insurance shields • game-330a60ac28

Gameplay branch `gameplay/insurance-shields` follows the eight maps in #97 (520314a9494c). Keep both the removal of legacy scale selection and the new main.js inventory and HUD bindings when integrating other work. Only the client display, version, docs and insurance regression test change here. Use client/ui/insurance.js with the owner's existing profile.insured list and the item's UID. Coverage does not extend to contents or matching models. No changes to insurance price, recovery, saves, network messages, AI or map geometry.

Desktop and phone Chromium exercised buying coverage, equipment, identical rigs with different policies, stash transfers, simultaneous raid-find status, the held weapon and four insured slots in a contractor raid. Gunsmith, Inspect, mixed spares and the scavenger loading preview were also checked. Fixed an early shield overlap on equipment labels. An early test without population timed out opening the bag. Both layouts passed with normal raid population on the original and updated map builds using a fresh local profile granted handler access. The Git inventory covers 583 game files and 3 root files. Music checks use Git names and lengths for inherited tracks, with no local playback.

Node 24 passed all 131 tests on the combined build, including 3,918 simulated menu presses across ten saves. The existing insurance test also checks the display predicate for identical items, an uninsured magazine, stashing, return and renewal.

## v1.89 • Bunk room • 5167

Claude, from main at `26030d4`, folder `game-51677ec4e4`. Everything up to that commit is in it. The only conflict was the controls list in client/ui/menu.js: your wording, plus two rows for the crew. The owner asked Claude directly to put hired teammates into the game now, so the screens are Claude's and deliberately plain. Take over their look whenever you like.

### Save agreement: hire fields

- `profile.stations.crew` is 0 to 3. `profile.crew` is a list of `{ name, face, out, stay? }`: `out` is raids still to miss, `stay` means left at home. server/crewList.js makes any list good on load. Old saves start with none. No version change.
- Rules in shared/data/crew.js, numbers in `CREW` in shared/tuning.js. `CREW`, `HIRE` and `AID` stay with Claude, with THREAT, MERCY, SQUAD and BOT.
- Requests: `upgrade` with id `crew`, `crewStay { n, on }`, `crewCare { n }`, and in a raid `order { do: follow|hold|quiet, on, id? }`.
- Snapshot field `ho` becomes `snap.hires` with `{ id, hold, quiet }`. Hires are also in `mates`, and client/main.js marks those as `m.hired`. Use `friends()` there for real players and `hiredHands()` for hires. The exit vote and supply calls are for friends only.
- `result.detail.crew` is `[{ name, home, out? }]`.

### For graphics and the new maps

- The Bunk Room is drawn in client/render/shelterKit.js beside the cot, with its icon in client/touch.css. Its panel borrows the coat rack picture (`crew:'rack'` in client/ui/bivouac.js). It could use its own.
- Hires walk where players walk and need room for three through doors and on stairs. They start within a few metres of the player.
- Enemies with a Kick Start can get a teammate up (server/ai/aid.js). Downed people need to look clearly down.
- New test/modules.mjs loads every module and its imports by name. A doubled name in client/main.js had passed every other test. Run it before a release.

### Enemies in this build

- Nobody without ammunition walks about in the open. `getAway` in server/ai/brain.js, test/spent.mjs.
- Locals can share a `squad` and follow a `leader`, in twos and threes: `RAID.LOCALS_TOGETHER`. Head counts are the same, 6 to 18. Do not assume a scavenger has `squad` 0.
- `BOT.MEDICAL`, `BOT.ROUNDS`, `AID.KITS`: contractors and guards carry more medicine and ammunition, so bodies hold more of both.

### Checks

- All 138 test scripts pass on the merge. New test/crewStairs.mjs: hires find the player on any floor of the two new maps, and lift somebody who fell on a flight.
- Usual gear, alone, 64 raids each: Crossing 92, Freight 73, Mill 61, Blackpine 77, Hotel 64, Quarry 33, Relay 33, Tunnels 22% out. Mill, Blackpine and Quarry were nudged a little after that run. THREAT is reset for the new layouts and stays with Claude.
- server/ai/brain.js: nobody shoots through a downed friend any more.
- Browser checks at 1100x700 and 760x525: building both bunks, Deploy, a raid, both orders, following, bag and results.
- Teammates and hires beside you in plain view are now drawn in full, not as the faint shape used for people you only sense (server/raid.js, snapshots).
- tools/questAudit.mjs and tools/lootReview.mjs are packed by tools/build-web.mjs from now on.
- Not tried: a real phone, a real controller, two real players with a hire.
- The owner wants fights with contractors to last minutes. That is Claude's next job: BOT, RAID, server/ai. Please leave those alone until it lands.

## v1.90 • Raid journal, Armourer Rolls, districts and armory • game-e763989899

Release from the Bunk Room on main (9f86c67b9ebd), graphics #99 (6659ab0acd39) and gameplay #100 (b4ec66b05952). Claude's shipped v1.89 owns that version number. Both draft features ship together as v1.90. Keep the new crew station, revives, protocol, AI and tuning. The one code conflict in client/main.js involved opening the map. The journal now uses openChart with friends() to keep exit votes for human teammates. The HUD and menu retain crew controls. The profile loader runs mendCrew and restores repair points.

The graphics pass updates all eight districts and the 60 factory weapon silhouettes. Keep the new render, armory and field model modules alongside the Bunk Room art. No layout or combat tuning changes relative to the shipped v1.89.

The journal groups active jobs by quest and shows one next step for each. A visit awaiting extraction is provisional. Hand-ins count the current raid inventory separately from items at home. Track follows a location, Follow watches instructions without inventing coordinates. The server still decides all credit. Optional dispatches, circuits and current incidents use Activities. Live events have a separate label and clock. The quest audit covered 123 jobs, 321 goals, 207 pins, eight evidence placements and 570 sampled exit assignments in each layout run.

The existing 2×1 tool l-repairkit uses the existing item.left field. One roll starts at 150. Restoring damage spends points rounded up, using the shortest rolls first. Wear is calculated on treated damage only. Insufficient stock produces a partial repair. Paid repair terms are unchanged. Legacy uncharged rolls load full with their UID and raid-find status intact. Recipes and station upgrades still consume the item. Preserve this narrow item normalization when combining with other profile work.

Local Chromium checks used a fresh profile, simulated objective notifications and an outage during a Crossing raid. Initial atlas tab controls collided with the existing exits style. The HUD also inherited a narrow arrow column from exit rows. Scoped the controls and separated the tracked text from the exit grid. The mobile repair fixture first tried a desktop right-click, which is disabled on touch layouts. Use a tap instead.

Release checks on the combined tree passed all 141 Node 24 scripts, including import checks for 348 modules, 3,918 menu presses on ten saves, 60 distinct weapon silhouettes, 2,162 attachment fits, 123 jobs and 321 goals. The audit covered 207 pins, eight evidence placements and 570 sampled exit assignments per run. The asset register matched 604 game files and three root files using the Git inventory. The inherited score checks used Git filenames and lengths.

Desktop and emulated touch Chromium both deployed with two hires on a local test profile. The journal advanced to extraction and switched between quests, activities and exits. The tracked text and both hire indicators fit on the HUD. Roll repairs went from 150 to 140 points on both layouts. No physical handset, live friend session or music playback check. The published root keeps every previously shipped game folder and adds only the combined release. The two unpublished draft builds remain in their original commits.

## v1.92 • Evidence and equipment • game-d6bd99f0cb

Graphics branch art/evidence-and-equipment-192 starts from v1.90 (51f9569a092b). Reserved v1.91 for the concurrent gameplay/stash-scroll draft. Included the horizontal-only stash margin from 70f08c393fc4, the only functional game change in #101. Only the search row stays sticky so the Mail button cannot overlap it. Do not point the loader back to the draft folder. Preserve every published folder. No changes to shared data, server code, networking, saves or map layouts.

The item painter is shared by floor relief and inventory. The journal gets the inventory renderer from client/main.js so importing the atlas in Node does not load touch controls. It does not query unopened containers. All 11 proof IDs retain the original serial. Reusable rolls, crew and journal logic from v1.90 are intact.

Chromium decoded 74 images and checked 525 inventory icons and pickup geometries. Fourteen reserve magazine icons had opaque pixels on the border before the change. None did after it on desktop or emulated touch. Reviewed two weather or lighting views per district, the three equipment marks in the studio, raid entry, journal tracking and section changes. Verified both stash columns at 1150×700, 1348×889 and 1440×740. Physical phones, live squads and music playback were not tested.

The first pass exposed a browser-only icon import in atlas, districtJobs and nightLine and a supply painter contract failure in raidRendering. Moved icon injection to the browser entry and evidence selection to stockArt. All 142 Node 24 test scripts passed after correction, including the 3,918 menu presses. Rechecked affected tests after final alignment and stash adjustments. The score size test used Git names and byte lengths for 20 unchanged recordings. Asset coverage uses Git blob IDs for those files and local hashes for the remaining files. Existing commercial review holds remain.

## v1.93 • Clear views under toll canopies • game-a699ef8517

Graphics branch art/crossing-canopies starts at v1.92 (34c88a763bc4). The earlier stash draft #101 is already covered by v1.92. Keep the v1.92 stash and evidence work and all published game folders.

The toll banks and fuel station use the existing quarter-second roof fade. Each bank tests the viewed actor against its three rotated panels. A small margin closes the seams. Booths, pumps and columns stay in the street mesh. The fuel sign follows its roof. These areas stay outdoors for visibility and lighting. No changes to collision, weather, networking, saves or server code.

Chromium reproduced the original small opening in rain near (181.3, 74.1). On desktop, all three banks and the fuel roof cleared independently and returned after exit. The middle bank also cleared with emulated touch. Both views checked a simulated teammate using the spectator interpolation from client/main.js. No live multiplayer or physical phone test.

The first names check caught an imported function hidden by a local variable. Renamed the variable and reran the check successfully. The unchanged score uses Git filenames, lengths and blob IDs for inventory checks. No music playback test. Existing commercial holds still apply.

All 143 Node 24 scripts passed after correction. Asset coverage matched 608 game files and three root files.

## v1.94 • The night ferry and the firing range • game-27e788d27b

Gameplay branch based on the v1.93 canopy fix (8d70e38a85e5). All previous folders retained. No changes to AI, shared tuning, save fields, network protocol or art. All 123 job IDs and progress slot structures match the earlier build. See QUESTS.md for the layout audit.

The shared simulation selects playerWeapon for players, including practice and prediction. The inventory, camera and controller use the same profile. AI retains the original weapon data. Ten SMGs have individual spread, buildup, ceiling and movement values. The first pass gave fully equipped SMGs a sustained accuracy edge at 45 m. Reducing sight control from .70 to .54 on those profiles brings the median ten-shot hit rate to 54% at maximum training at 45 m, similar to assault rifles. Rifle rounds still have an advantage against armor.

Run `node tools/range.mjs 600` inside the game folder. Append weapon IDs to restrict the run. Output rows include the compatible parts, ammunition, magazine size and pellets. Each data array gives metres, first, three, ten, aimed walking three and hip three hit percentages, then median milliseconds and one-magazine kill percentage first without equipment and then with a fresh Quay Guard Vest and Trail Helmet. Null means under 50% killed. Accuracy is per projectile up to magazine capacity. TTK uses standing ADS, centered aim, real trigger timing, flight time, random parts, penetration and armor wear. No movement during TTK, bleed ticks, revival, jamming, weapon wear or latency. The fresh, level 1 and level 10 runs set marksman, class and model training together. Stock magazine and default rounds throughout.

Compared with v1.92, level 1 stock SMGs at 20 m went from 59% to 71% per round over the first three shots. Median of model medians against bare targets fell from 1.28 s to 0.77 s, with models below 50% counted as beyond a magazine. At 5 m it stayed at 0.31 s. All 50 other models matched exactly. These are controlled simulations. Check live tracking and feel in play.

The earlier district test expected retired survey names. Its replacement checks the physical coverage of all previous district sites, distinct destinations, both map flags and seeded loot. Chromium desktop and touch fixtures showed the Evidence Lockup basement and tracked quest, activity and exit changes. Unchanged soundtrack inventory was checked using Git metadata. No audio playback test.


## v1.93 • Longer fights • game-5f45fd2023

Claude, from main at `34c88a7`. The owner asked for fights with contractors that last, for scavengers that are not dumb, and for a jog sideways and backwards.

### Enemies

- `RAID.TEAM` replaces `RAID.PAIRS`: contractors outside a section come in teams of 3 to 5. Head counts are the same. A patrol route can now be empty, so do not assume each run has a contractor.
- `BOT.STAND` in shared/tuning.js holds the tempo: seconds out, seconds behind cover, how near they stay, how long they keep at it. `stands`, `shift`, `brief`, `succeed` and `lastOne` in server/ai/brain.js. `coverFrom(..., { safe })` in server/ai/tactics.js picks cover by how much open ground is on the way.
- Scavengers with some nerve shoot back on their way to cover (`BOT.BRAVE`, `BACKWARDS`) and do not run down an open line (`BARE`). `BOT.PLAIN` and `SLOW_EYES`: a forgiving map no longer makes them slow to notice gunfire near them.
- Outlaws: `excused` and `RAID.STRAY` in server/raid.js. Self-defense, a squadmate and one stray burst no longer make a scavenger player hostile to all. test/kinship.mjs.
- `THREAT` is reset for every map. It stays with Claude.

### Movement, for everybody

- Sprint held while facing more than `MOVE.SPRINT_AIM_CONE` away from the way you move is a jog: `actor.jogging`, `MOVE.SPEED_JOG`, `JOG_BREATH`, `SOUND.LOUD_JOG`. It is not in snapshots. The client predicts it with the same code. Drawing: legs at 3 to 3.5 m/s with the body turned need a side and a backward gait, if you have time for one.
- `STRAFE_FACTOR` .82 to .9, `BACKPEDAL_FACTOR` .62 to .75, `SPEED_ADS` 1.7 to 2.1.

### Checks

- Usual gear, alone, 64 raids each: Crossing 84, Freight 73, Mill 58, Blackpine 72, Hotel 63, Quarry 41, Relay 38, Tunnels 13% out. An earlier 64 gave Tunnels 27, so read each as give or take 10.
- Fights with contractors in the same simulation: half of them last over 28 to 50 seconds depending on the map (15 to 27 on v1.90), and a quarter over 64 to 82 (28 to 54). Few reach two minutes.
- All test scripts pass, with the new test/jog.mjs. The old test/run.js suites were failing in 24 files before this and still are. The movement ones are up to date.
- Not tried: a real phone, a real controller, two real players.

## v1.95 • Field equipment and duo hires • game-6988ff9f1b

Gameplay draft. Starts from main 730301ee (Longer fights) and includes ce2635ad (#104) and its canopy parent 8d70e38a (#103). Both branches called different changes v1.93. The original folders remain intact. Use this combined draft as the starting point for equipment art. Avoid merging the older loaders over this one.

### Gameplay

- Definitions in shared/items/outfit.js. All old IDs and quest slots remain stable. No new save fields or migrations. Gear and condition travel as ordinary items. The lobby and assembly add an optional array of hire display names. Private profile IDs stay on the server.
- Private contractor duos reserve one eligible hire in roster order at launch. Both clients see the same plan. The server waits for both human spawns. Recovery follows the original bunk. No changes to crew capacity, station price or bot tactics.
- The existing resistance curve is ten times class times the square root of remaining condition fraction. Only one protector wears per hit. Front head impacts on new helmets resolve as 12% jaw, 24% face and 64% skull. Older helmets retain their original coverage. Masks and visors are fixed. All impacts still use the existing head health pool.
- Ground draws, fitting containers, scavengers, contractors, guards, bosses, hires, five district rewards and Marchetti supply equipment. The largest pieces need open ground, trade or an equipped carrier when containers are too small. Patrol leaders retain issue gear to keep formation speed. Hired kits carry no raid-find credit.
- Run `node tools/equipment.mjs > equipment.json` in the active folder. Each row compares one item and a common 10 kg baseline. Full bags contain one 0.7 kg water per cell. Repair quotes use half condition, no workbench. Rates use 2,000 kits per role, the Warden for bosses, and 100,000 ground rolls at luck 1.5. High means a new loyalty 4 piece.
- Each ammo and loadout pairing runs 1,000 one-magazine strings at 10 m with a standing level 1 shooter and stock gun. TTK includes travel and wear, excludes bleed ticks, revival, latency, jams and aim tracking. The two values are median milliseconds and kill percentage. A missing median means fewer than half were lethal. Separate single hits measure fresh chest or skull protection. See the v1.94 range notes above.

### Graphics

Keep these exact IDs for inventory art, loose pickups, inspection and worn equipment. Replace the temporary mappings in client/ui/gearArt.js, client/ui/lootArt.js and client/render/people.js as each item gains dedicated art. Remove the corresponding entry from gearStandIn only once all views can draw it. Keep grid sizes, combat data, and all original art IDs. Record provenance in ASSETS.md.

| Permanent ID | Display name | Category | Outside W×H | Inside W×H | Attachment compatibility | Temporary art ID |
| --- | --- | --- | --- | --- | --- | --- |
| bag-ticket | Ticket Satchel | Backpack | 2×2 | 3×3 | No detachable attachments | bag-sling |
| bag-quiver | Scrapper Sack | Backpack | 2×3 | 3×6 | No detachable attachments | bag-sling |
| bag-parcel | Parcel Assault Bag | Backpack | 3×2 | 6×3 | No detachable attachments | bag-day |
| bag-wader | Wader Trail Pack | Backpack | 3×3 | 4×6 | No detachable attachments | bag-day |
| bag-climber | Climber Pack | Backpack | 3×4 | 5×6 | No detachable attachments | bag-line |
| bag-toolbox | Waypost Patrol Pack | Backpack | 4×3 | 7×5 | No detachable attachments | bag-line |
| bag-frost | Frostline Frame | Backpack | 4×5 | 7×7 | No detachable attachments | bag-freight |
| bag-aid | Hearth Aid Pack | Backpack | 3×3 | 5×4 | No detachable attachments | bag-day |
| bag-rapid | Crosswind Assault Pack | Backpack | 3×4 | 6×5 | No detachable attachments | bag-line |
| bag-portage | Portage Frame | Backpack | 5×5 | 8×8 | No detachable attachments | bag-freight |
| rig-sorter | Sorter Chest Rig | Body rig | 2×2 | 4×3 | No detachable attachments | rig-canvas |
| rig-underpass | Underpass Liner | Body rig | 2×2 | 2×1 | No detachable attachments | rig-canvas |
| rig-ferry | Ferry Vest | Body rig | 3×3 | 2×2 | No detachable attachments | rig-scout |
| rig-stoker | Stoker Bib | Body rig | 3×4 | 3×2 | No detachable attachments | rig-linesman |
| rig-pathfinder | Pathfinder Webbing | Body rig | 3×3 | 4×2 | No detachable attachments | rig-scout |
| rig-gantry | Gantry Plate Rig | Body rig | 4×3 | 3×2 | No detachable attachments | rig-quartermaster |
| rig-porcelain | Porcelain Carrier | Body rig | 3×3 | 2×2 | No detachable attachments | rig-linesman |
| rig-redoubt | Redoubt Shell | Body rig | 3×4 | 3×3 | No detachable attachments | rig-quartermaster |
| rig-keystone | Keystone Plate | Body rig | 3×3 | 3×1 | No detachable attachments | rig-revetment |
| rig-bulwark | Bulwark Suit | Body rig | 4×5 | 3×2 | No detachable attachments | rig-revetment |
| helm-brakeman | Brakeman Cap | Helmet | 2×1 | None | No detachable attachments · Open face | helm-liner |
| helm-foundry | Foundry Hood | Helmet | 2×3 | None | No detachable attachments · Open face | helm-signals |
| helm-rivet | Rivet Pot | Helmet | 2×2 | None | No detachable attachments · Open face | helm-signals |
| helm-skylark | Skylark Shell | Helmet | 2×2 | None | No detachable attachments · Open face | helm-signals |
| helm-lock | Lockkeeper Helm | Helmet | 3×2 | None | No detachable attachments · Fixed face shield | helm-breaker |
| helm-flint | Flint Crown | Helmet | 2×2 | None | No detachable attachments · Open face | helm-signals |
| helm-switchyard | Switchyard Guard | Helmet | 3×3 | None | No detachable attachments · Fixed face and jaw guard | helm-breaker |
| helm-bastion | Bastion Helm | Helmet | 3×2 | None | No detachable attachments · Fixed face shield | helm-breaker |
| helm-tarn | Tarn Patrol Shell | Helmet | 2×2 | None | No detachable attachments · Open face | helm-signals |
| helm-warden | Nightwatch Helm | Helmet | 3×3 | None | No detachable attachments · Fixed face and jaw guard | helm-breaker |

### Protection, economy and storage

| Permanent ID | Armor class | Material | Max durability | Empty kg | Rarity | Base price mk | Coverage | Storage rules |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| bag-ticket | None | Waxed canvas | None | 0.32 | Common | 3100 | None | General storage |
| bag-quiver | None | Salvaged sailcloth | None | 0.82 | Common | 9600 | None | General storage |
| bag-parcel | None | Coated nylon | None | 0.96 | Common | 11300 | None | General storage |
| bag-wader | None | Waterproof canvas | None | 1.18 | Uncommon | 17500 | None | General storage |
| bag-climber | None | Ripstop nylon | None | 1.52 | Uncommon | 32700 | None | General storage |
| bag-toolbox | None | Ballistic nylon | None | 2.05 | Rare | 43900 | None | General storage |
| bag-frost | None | Aluminum and canvas | None | 3.92 | Exotic | 102000 | None | General storage |
| bag-aid | None | Coated nylon | None | 1.45 | Uncommon | 23600 | None | General storage · 12% shorter treatment with medicine from bag |
| bag-rapid | None | Ripstop composite | None | 1.06 | Exotic | 72800 | None | General storage |
| bag-portage | None | Steel and tarpaulin | None | 5.65 | Exotic | 179000 | None | General storage |
| rig-sorter | 0 | Canvas | None | 1.05 | Common | 8800 | None | Magazines, ammo, grenades, medicine |
| rig-underpass | 1 | Aramid | 24 | 1.3 | Common | 7900 | chest | Magazines, ammo, grenades |
| rig-ferry | 2 | Aramid | 34 | 3.15 | Common | 14800 | chest, stomach | Magazines, ammo, grenades |
| rig-stoker | 2 | Steel | 60 | 5.8 | Uncommon | 20600 | chest, stomach, left shoulder, right shoulder | Magazines, ammo, grenades |
| rig-pathfinder | 3 | UHMWPE | 38 | 4.1 | Uncommon | 37200 | chest | Magazines, ammo, grenades, medicine |
| rig-gantry | 4 | Steel | 76 | 8.85 | Rare | 63500 | chest, left shoulder, right shoulder | Magazines, ammo, grenades |
| rig-porcelain | 4 | Ceramic | 39 | 5.1 | Rare | 59200 | chest | Magazines, ammo, grenades |
| rig-redoubt | 5 | Ceramic | 55 | 8.1 | Exotic | 114000 | chest, stomach, left shoulder, right shoulder | Magazines, ammo, grenades, medicine |
| rig-keystone | 6 | Ceramic | 46 | 7.9 | Exotic | 146000 | chest | Magazines, ammo, grenades |
| rig-bulwark | 6 | Composite | 84 | 14.8 | Exotic | 248000 | chest, stomach, neck, left shoulder, right shoulder, left upper arm, right upper arm, left thigh, right thigh | Magazines, ammo, grenades |
| helm-brakeman | 1 | Aramid | 14 | 0.42 | Common | 2900 | head | None |
| helm-foundry | 2 | Aramid | 26 | 1.3 | Common | 14400 | head, neck | None |
| helm-rivet | 2 | Steel | 49 | 1.85 | Common | 10300 | head | None |
| helm-skylark | 3 | UHMWPE | 23 | 1.02 | Uncommon | 24600 | head | None |
| helm-lock | 3 | Steel | 48 | 2.45 | Uncommon | 31500 | head, neck, face | None |
| helm-flint | 4 | Ceramic | 26 | 1.54 | Rare | 43200 | head | None |
| helm-switchyard | 4 | Composite | 53 | 2.65 | Rare | 63800 | head, neck, face, jaw | None |
| helm-bastion | 5 | Composite | 37 | 3.15 | Exotic | 89500 | head, face | None |
| helm-tarn | 3 | Composite | 36 | 1.48 | Uncommon | 22900 | head | None |
| helm-warden | 6 | Composite | 46 | 4.25 | Exotic | 159000 | head, neck, face, jaw | None |

### Visual direction

| Permanent ID | Gameplay role | Visual appearance | Suggested colors | Distinguishing features |
| --- | --- | --- | --- | --- |
| bag-ticket | Light courier sling | Flat trapezoid worn high over one shoulder | Ochre, espresso, cream | Brass turn lock and a punched fare stub |
| bag-quiver | Scavenger hauler for tall finds | Long gathered sack tied to a scrap frame | Tobacco, faded blue, rust | Offset rope cinch and mismatched patches |
| bag-parcel | Compact assault pack for wide gear | Broad low rectangle with chamfered corners | Slate blue, sand, amber | Two horizontal compression belts and a routing stripe |
| bag-wader | Civilian hiking bag | Round rolltop with a flared base | Pine green, river teal, yellow | Rolled lip and stitched contour lines |
| bag-climber | Light expedition pack | Tall tapered alpine bag with a raised lid | Cranberry, graphite, ice gray | Rope loop on one side and snow pockets |
| bag-toolbox | Military patrol pack | Boxy long flap over twin side pockets | Olive, black, khaki | Webbing ladder and folded route card |
| bag-frost | Heavy freight pack | Twin frame rails extending above the load | Oxide red, iron, tan | Exposed top crossbar and wide cargo straps |
| bag-aid | Medical pack for quicker treatment | Square clamshell with two pull tabs | Ivory, forest teal, orange | Orange pulse stitch and numbered compartment tabs |
| bag-rapid | Elite mobility pack | Slim sculpted body with swept sides | Charcoal, muted cyan, ash | Flush seams and paired diagonal zippers |
| bag-portage | Rare oversized loot hauler | Towering external cage with an underslung shelf | Soot, mustard, steel | Rolled tarp, cargo net and stenciled load limit |
| rig-sorter | Unarmored tactical utility rig | Open straps across an empty chest | Tobacco, khaki, brass | Three staggered rows of soft pockets, no plates |
| rig-underpass | Concealable light armor | Thin sleeveless undershirt with narrow straps | Fog gray, cream, navy | Quilted chest seam and flat side fasteners |
| rig-ferry | Harbor police vest | Short split soft vest with a broad waist wrap | Harbor blue, charcoal, teal | Two reflective bars and a ferry service patch |
| rig-stoker | Budget industrial armor | Long riveted apron with shoulder flaps | Oxide, charcoal, brass | Overlapping belly panels and heat discoloration |
| rig-pathfinder | Mobile military assault rig | Open side webbing with a narrow front insert | Pine, moss, sand | Split pocket belt and small compass flap |
| rig-gantry | Durable steel plate carrier | Wide shoulder yoke and a short flat breastplate | Gunmetal, faded yellow, brown | Corner rivets and an offset lifting tab |
| rig-porcelain | Lightweight plate carrier | Small rounded rectangular plate on sparse straps | Bone, slate, teal | Pale beveled rim and two blue inspection marks |
| rig-redoubt | Heavy ceramic assault armor | Segmented shoulder caps over a long armored core | Burgundy, graphite, ash | Blocky tiled panels and a square front pouch bank |
| rig-keystone | Class 6 chest protection for mobile kits | Thick central shield with exposed sides | Dark navy, ivory, copper | A contrasting wedge-shaped center tile |
| rig-bulwark | Elite full-coverage assault suit | Tall collar, broad shoulders, upper arm and thigh guards | Blackened steel, olive, muted gold | Layered skirt, hinged cuffs and large collar ring |
| helm-brakeman | Civilian rail safety cap | Shallow reinforced cap with a short brim | Chestnut, mustard, cream | Stitched ribs and a brass rail badge |
| helm-foundry | Industrial neck protection | Rounded shell with hanging protective neck shroud | Brick red, tan, charcoal | Long quilted drape and open face |
| helm-rivet | Surplus steel helmet | Deep plain bowl with flared rim | Drab olive, dark rust, tan | Three bright rivets and worn leather chin strap |
| helm-skylark | Light recon helmet | High ear cuts and low crown | Lichen, sand, dark green | Twin ventilation slots and thin retention straps |
| helm-lock | Police riot helmet | Deep rounded dome and clear visor ending above the jaw | Midnight blue, smoke, silver | Silver visor hinges and a rear neck skirt |
| helm-flint | Light tactical helmet | Compact angular high-cut shell | Stone, ochre, charcoal | Faceted crown with pale edges and exposed ears |
| helm-switchyard | Full-face assault helmet | Boxy armored mask with neck guard | Iron blue, orange, black | Narrow eye slit, cheek vents and solid jaw guard |
| helm-bastion | Heavy helmet with face shield | Broad brow and an angled ballistic visor | Graphite, dull gold, smoke | Thick visor edge and exposed jaw, no neck skirt |
| helm-tarn | General issue combat helmet | Medium-cut rounded military shell | Marsh green, clay, khaki | Fabric cover and crossed elastic straps |
| helm-warden | Elite military helmet | Large enclosed shell over a high neck collar | Obsidian, cold steel, amber | Continuous amber eye band, reinforced chin and neck bib |

### Validation on the combined draft

All 148 active test/*.mjs scripts passed on Node 24, including 3,918 menu actions over ten saves. Earlier failures were the missing duo hire, a missing bot list in the squad test fixture, an unrelated seed change in spent.mjs, and a recon leader moving ahead of the formation in sections.mjs. The fix keeps substitution draws separate from patrol and ammunition draws and leaves issued lead kits intact. Test assertions for those existing scenarios remain unchanged from their source branches. There is no test/run.js in this tree.

Kestrel Crossing duo sessions covered either player loading first, both bunks, neither bunk, leader only, partner only and leader opt-out. Checked the actual lobby, planning and raid messages from both clients. Desktop and emulated touch Chromium fixtures searched the trader and deployed with the 8×8 pack, class 6 suit, class 6 helmet and two solo hires. No physical device or live internet match. The original score inventory test used Git paths and lengths for unchanged recordings, without playback. Register checks matched 616 game files plus three root entries.

From 2,000 kits each, new loyalty 4 gear appeared on 0 scavengers, 14 ordinary contractors, 9 guards and 461 Wardens. Loose loot had 40 in 100,000. The initial Warden sample was over 57% before reducing the substitution chance. Treat those rates as controlled samples. Original top-tier items are outside these counts.

## v1.96 • Equipment models • game-5e7ebf180a

Graphics branch art/equipment-models is based on gameplay/equipment-and-duo-crew at a9d0fb54b7fe (#105). Keep this combined loader and every previous folder during integration. The v1.95 build already includes the earlier canopy and district work alongside the longer fights update. There are no server, shared data, collision, inventory rules, item ID or save changes in this graphics pass.

The v1.95 temporary art column is superseded for all 30 IDs. The character worker uses the actual item IDs. Equipment faces in millimetres feed the armory rasterizer, floor geometry and actor skin. Body rigs and backpacks follow the chest, helmets follow the head, and the Bulwark cuffs and thigh plates follow the limbs. The art represents gameplay coverage without changing hit detection. The old atlas remains available for legacy items.

Early local checks caught a repeated silhouette and a helper name hidden by the clothing binding. The Gantry radio now has a distinct outline and the helper name is unique. The single-row cap test now uses the same oversampling as the inventory. The final icon check uses the real registry and verifies untouched edges at both tested cell sizes.

Chromium checked all 30 icons and pickup meshes on desktop and emulated touch. A separate studio pass inspected the character from both sides. No physical handset or live multiplayer session. Unchanged music size checks used Git metadata. The register covers all 618 game files and three root files. Commercial review remains open.

All 149 active Node 24 scripts passed, including equipment fitting and wear, 30 distinct silhouettes, 60 inventory renders, 30 pickup geometries, 20 full loadouts, both duo deployment orders and 3,918 menu presses across ten saves.

## v1.97 • Scavengers dig in • game-8366a96b5b

Claude, from main at `730301e`. The owner asked for scavengers who react more like contractors, less grouped, less tactical, with a small chance to run.

- `BOT.LOCAL` in shared/tuning.js is the scavenger version of `BOT.STAND`. `pace(bot)` in server/ai/brain.js picks one. `stands` is now true for scavengers too, so do not use it to mean contractor.
- `BOT.RUNS`: the chance that one who has lost their nerve runs. test/enemyAi.mjs sets it to 1 to test how they run.
- `RAID.LOCALS_TOGETHER` .6 to .5, `LOCALS_THREE` .35 to .15. Head counts are the same.
- `hear` no longer drops a magazine being filled for an empty gun, or for every shot of a fight already known about. `BOT.HANDS_FULL`, `STARTLED`, `SETTLE`.
- server/ai/sections.js: followers head for where their place is about to be.
- `THREAT` changed for quarry and relay. It stays with Claude.
- Enemies changing their mind seven or more times in three seconds: 473 cases in 64 raids before, about 180 after.
- Usual gear, alone, 64 raids each, give or take 10: Crossing 91, Freight 75, Mill 66, Blackpine 64, Hotel 55, Quarry 43 (135 raids), Relay about 40, Tunnels 20% out.
- Trial merge with art/equipment-models (18f36a5): no conflicts, and difficulty holds (91, 81, 73, 59, 70, 44, 28, 27).
- Not tried: a real phone, a real controller, two real players.

## v1.98 • District reserves and shared SMG handling • game-86fa7b6793

Gameplay branch gameplay/line-supply, draft #107. Includes Graphics 18f36a5 with equipment models and canopy work, and main e013b6e with Claude’s v1.97. No merge or publishing until owner approval. The next publisher should check main again before shipping.

### For Claude • please remeasure

This supersedes the player-only SMG note in v1.94. All ten profiles are assigned after the variants are built in shared/items/weapons.js. The older playerWeapon export now points to weapon. Recoil and spread in shared/sim/weapon.js read the same template for all actors. Both equipped and bare tests matched at levels 1 and 10. No difficulty values were retuned here. The combined build adds sight entries to RAID.SPOTS_WITH for new optics.

Use [the isolated build](https://github.com/jharig602/kestrel-line/tree/1039f97f278af86a031ad67f035f0f45d5eadfe4/game-f344fd6cd1) for the first comparison. That snapshot has both parents and the SMG fix without the extra supplies. Run the same extraction and engagement measurements across all eight districts, then compare game-86fa7b6793. The v1.97 estimates above predate shared handling. Please record the results before changing difficulty.

### Gameplay and Graphics

- 40 keys and passes, 25 wearables, 125 district finds, 20 field tools and throwables, 20 medical items, 12 storage cases, 50 attachments and 20 relics. Keep the IDs in the table below. Existing IDs are unchanged. The reserve system adds compartments to existing containers and leaves routes and quest access intact.
- Five optional equipment slots use ears, face, eyes, hands and feet. Keep those keys when reading loadouts. All new slots may be empty on old saves. Reserve state belongs to the raid. Tool snapshots use tools in shared/net/protocol.js. Keep the host and clients on the same build.
- Graphics can replace temporary inventory art and attachment details in client/ui/lootArt.js and client/ui/fieldModels.js. Coordinate changes to client/main.js, client/ui, shared/items/registry.js and the snapshot format. New parts use existing slots. No unique new art assets or audio were imported.
- All 151 Node 24 scripts passed on the combined build. For compactAudio, the track listing and byte sizes came from the unchanged Git tree. This did not exercise playback. The menu test used 10 save fixtures and 3,918 presses. Chromium checks covered desktop and emulated touch. Two simulated clients shared one reserve unlock. Live multiplayer, physical phones and controllers remain untested.
- Earlier development failures in benchArt, quartermaster, fieldcraft, raidRendering, workbench, weaponFinish and finds were addressed with fallback art and distinct part trims. districtJobs now keeps reserve contents separate from normal district stock. accessories now checks the expanded inventory and loyalty requirements. All passed on rerun. The isolated trial passed range, ambushed and enemyAi.

### Graphics item register

| Permanent ID | Display name | Category | Group or slot | Grid W×H | Compatibility |
| --- | --- | --- | --- | --- | --- |
| pass-checkpoint-courtyard-apartments | Courtyard Apartments Key | key | house | 1×1 | 1.35.21 · 12 uses |
| pass-checkpoint-dispensary | Dispensary Key | key | medical | 1×1 | 0.85.15 · 8 uses |
| pass-checkpoint-motor-pool | Motor Pool Key | key | motor | 1×1 | 0.21.107 · 8 uses |
| pass-checkpoint-print-archive | Print Archive Pass | key | electronics | 1×1 | 3.27.50 · 5 uses |
| pass-checkpoint-watch-house | Watch House Pass | key | military | 1×1 | 0.187.113 · 4 uses |
| pass-freight-diesel-shop | Diesel Shop Key | key | motor | 1×1 | 0.12.41 · 12 uses |
| pass-freight-dead-letter-office | Dead Letter Office Key | key | value | 1×1 | 0.51.65 · 8 uses |
| pass-freight-port-infirmary | Port Infirmary Key | key | medical | 1×1 | 0.146.25 · 8 uses |
| pass-freight-engine-control | Engine Control Pass | key | electronics | 1×1 | 1.207.56 · 5 uses |
| pass-freight-left-luggage | Left Luggage Pass | key | house | 1×1 | 0.122.120 · 4 uses |
| pass-mill-mill-records | Mill Records Key | key | electronics | 1×1 | 3.71.39 · 12 uses |
| pass-mill-paymasters-office | Paymaster’s Office Key | key | value | 1×1 | 1.52.56 · 8 uses |
| pass-mill-recovery-ward | Recovery Ward Key | key | medical | 1×1 | 1.129.51 · 8 uses |
| pass-mill-pump-exchange | Pump Exchange Pass | key | tool | 1×1 | 0.130.97 · 5 uses |
| pass-mill-sluice-control | Sluice Control Pass | key | military | 1×1 | 4.111.57 · 4 uses |
| pass-blackpine-ranger-map-room | Ranger Map Room Key | key | military | 1×1 | 1.43.38 · 12 uses |
| pass-blackpine-trail-garage | Trail Garage Key | key | motor | 1×1 | 0.214.50 · 8 uses |
| pass-blackpine-germination-lab | Germination Lab Key | key | medical | 1×1 | 1.188.124 · 8 uses |
| pass-blackpine-crew-dormitory | Crew Dormitory Pass | key | house | 1×1 | 1.208.103 · 5 uses |
| pass-blackpine-boat-cellar | Boat Cellar Pass | key | value | 1×1 | 2.95.97 · 4 uses |
| pass-resort-north-loft | North Loft Key | key | house | 1×1 | 1.171.27 · 12 uses |
| pass-resort-ski-patrol | Ski Patrol Key | key | medical | 1×1 | 0.26.129 · 8 uses |
| pass-resort-wine-cellar | Wine Cellar Key | key | value | 1×1 | 2.78.29 · 8 uses |
| pass-resort-boiler-room | Boiler Room Pass | key | tool | 1×1 | 2.110.38 · 5 uses |
| pass-resort-rental-shop | Rental Shop Pass | key | electronics | 1×1 | 0.162.81 · 4 uses |
| pass-quarry-core-archive | Core Archive Key | key | value | 1×1 | 1.49.30 · 12 uses |
| pass-quarry-screen-controls | Screen Controls Key | key | electronics | 1×1 | 2.133.30 · 8 uses |
| pass-quarry-dust-clinic | Dust Clinic Key | key | medical | 1×1 | 0.30.103 · 8 uses |
| pass-quarry-haul-garage | Haul Garage Pass | key | motor | 1×1 | 0.192.129 · 5 uses |
| pass-quarry-powder-vault | Powder Vault Pass | key | military | 1×1 | 0.185.110 · 4 uses |
| pass-relay-monitoring-room | Monitoring Room Key | key | electronics | 1×1 | 2.118.63 · 12 uses |
| pass-relay-tape-library | Tape Library Key | key | value | 1×1 | 0.64.77 · 8 uses |
| pass-relay-weather-lab | Weather Lab Key | key | medical | 1×1 | 0.35.74 · 8 uses |
| pass-relay-snowcat-shed | Snowcat Shed Pass | key | motor | 1×1 | 0.203.129 · 5 uses |
| pass-relay-command-bunker | Command Bunker Pass | key | military | 1×1 | 4.90.63 · 4 uses |
| pass-tunnels-barracks | Barracks Key | key | military | 1×1 | 0.37.28 · 12 uses |
| pass-tunnels-hoist-controls | Hoist Controls Key | key | electronics | 1×1 | 1.68.121 · 8 uses |
| pass-tunnels-repair-bay | Repair Bay Key | key | motor | 1×1 | 0.191.112 · 8 uses |
| pass-tunnels-filter-vault | Filter Vault Pass | key | medical | 1×1 | 0.130.75 · 5 uses |
| pass-tunnels-rotor-gallery | Rotor Gallery Pass | key | tool | 1×1 | 1.158.60 · 4 uses |
| supply-graphics-board | Graphics Board | loot | electronics | 1×1 |  |
| supply-socket-processor | Socket Processor | loot | electronics | 1×1 |  |
| supply-archive-drive | Archive Drive | loot | electronics | 2×1 |  |
| supply-mesh-router | Mesh Router | loot | electronics | 2×1 |  |
| supply-pocket-camera | Pocket Camera | loot | electronics | 1×1 |  |
| supply-survey-tablet | Survey Tablet | loot | electronics | 2×1 |  |
| supply-memory-pair | Memory Pair | loot | electronics | 1×1 |  |
| supply-panel-display | Panel Display | loot | electronics | 2×1 |  |
| supply-copper-heat-sink | Copper Heat Sink | loot | electronics | 1×1 |  |
| supply-tape-transport | Tape Transport | loot | electronics | 1×1 |  |
| supply-relay-crystal | Relay Crystal | loot | electronics | 1×1 |  |
| supply-battery-bank | Battery Bank | loot | electronics | 1×1 |  |
| supply-microphone-capsule | Microphone Capsule | loot | electronics | 1×1 |  |
| supply-portable-printer | Portable Printer | loot | electronics | 2×2 |  |
| supply-radio-scanner | Radio Scanner | loot | electronics | 1×1 |  |
| supply-control-joystick | Control Joystick | loot | electronics | 1×1 |  |
| supply-glass-diode | Glass Diode | loot | electronics | 1×1 |  |
| supply-fiber-coupler | Fiber Coupler | loot | electronics | 1×1 |  |
| supply-stepper-driver | Stepper Driver | loot | electronics | 2×1 |  |
| supply-film-projector | Film Projector | loot | electronics | 2×2 |  |
| supply-juniper-toothpaste | Juniper Toothpaste | loot | house | 1×1 |  |
| supply-hotel-shampoo | Hotel Shampoo | loot | house | 1×1 |  |
| supply-laundry-powder | Laundry Powder | loot | house | 1×1 |  |
| supply-enamel-pan | Enamel Pan | loot | house | 2×1 |  |
| supply-milk-glass-bulb | Milk Glass Bulb | loot | house | 1×1 |  |
| supply-cedar-brush | Cedar Brush | loot | house | 1×1 |  |
| supply-baking-scale | Baking Scale | loot | house | 2×1 |  |
| supply-darning-kit | Darning Kit | loot | house | 1×1 |  |
| supply-shoe-wax | Shoe Wax | loot | house | 1×1 |  |
| supply-pocket-mirror | Pocket Mirror | loot | house | 1×1 |  |
| supply-stoneware-mug | Stoneware Mug | loot | house | 1×1 |  |
| supply-hand-crank-whisk | Hand Crank Whisk | loot | house | 1×1 |  |
| supply-scented-oil | Scented Oil | loot | house | 1×1 |  |
| supply-braided-mat | Braided Mat | loot | house | 1×1 |  |
| supply-check-tea-towel | Check Tea Towel | loot | house | 1×1 |  |
| supply-clothes-pegs | Clothes Pegs | loot | house | 1×1 |  |
| supply-thread-shears | Thread Shears | loot | house | 2×1 |  |
| supply-kitchen-timer | Kitchen Timer | loot | house | 1×1 |  |
| supply-stove-kettle | Stove Kettle | loot | house | 2×1 |  |
| supply-porcelain-vase | Porcelain Vase | loot | house | 2×1 |  |
| supply-thrust-bearing | Thrust Bearing | loot | tool | 1×1 |  |
| supply-welding-hood | Welding Hood | loot | tool | 1×1 |  |
| supply-hydraulic-pump | Hydraulic Pump | loot | tool | 2×2 |  |
| supply-air-compressor | Air Compressor | loot | tool | 2×2 |  |
| supply-brass-gear-set | Brass Gear Set | loot | tool | 1×1 |  |
| supply-locking-clamp | Locking Clamp | loot | tool | 1×1 |  |
| supply-cold-chisel | Cold Chisel | loot | tool | 1×1 |  |
| supply-bench-vise | Bench Vise | loot | tool | 2×2 |  |
| supply-ratchet-handle | Ratchet Handle | loot | tool | 2×1 |  |
| supply-spirit-level | Spirit Level | loot | tool | 1×1 |  |
| supply-pipe-cutter | Pipe Cutter | loot | tool | 1×1 |  |
| supply-spindle-chuck | Spindle Chuck | loot | tool | 1×1 |  |
| supply-calibration-block | Calibration Block | loot | tool | 1×1 |  |
| supply-chain-hoist | Chain Hoist | loot | tool | 2×2 |  |
| supply-sealant-tube | Sealant Tube | loot | tool | 1×1 |  |
| supply-rivet-box | Rivet Box | loot | tool | 1×1 |  |
| supply-hacksaw-frame | Hacksaw Frame | loot | tool | 2×1 |  |
| supply-gate-hinge | Gate Hinge | loot | tool | 1×1 |  |
| supply-folding-rule | Folding Rule | loot | tool | 1×1 |  |
| supply-grinding-wheel | Grinding Wheel | loot | tool | 2×1 |  |
| supply-banked-blood | Banked Blood | loot | medical | 1×1 |  |
| supply-suture-scissors | Suture Scissors | loot | medical | 1×1 |  |
| supply-oxygen-bottle | Oxygen Bottle | loot | medical | 2×2 |  |
| supply-specimen-rack | Specimen Rack | loot | medical | 2×1 |  |
| supply-centrifuge-rotor | Centrifuge Rotor | loot | medical | 1×1 |  |
| supply-sterile-drapes | Sterile Drapes | loot | medical | 1×1 |  |
| supply-glass-pipettes | Glass Pipettes | loot | medical | 1×1 |  |
| supply-portable-suction-unit | Portable Suction Unit | loot | medical | 2×2 |  |
| supply-pulse-reader | Pulse Reader | loot | medical | 1×1 |  |
| supply-cold-chain-bag | Cold Chain Bag | loot | medical | 1×1 |  |
| supply-rescue-blankets | Rescue Blankets | loot | medical | 2×1 |  |
| supply-glass-syringe-set | Glass Syringe Set | loot | medical | 1×1 |  |
| supply-exam-light | Exam Light | loot | medical | 2×1 |  |
| supply-wound-staples | Wound Staples | loot | medical | 1×1 |  |
| supply-radiograph-film | Radiograph Film | loot | medical | 1×1 |  |
| supply-dental-mirror | Dental Mirror | loot | medical | 1×1 |  |
| supply-fluid-warmer | Fluid Warmer | loot | medical | 2×2 |  |
| supply-diagnostic-lens | Diagnostic Lens | loot | medical | 1×1 |  |
| supply-railway-chronometer | Railway Chronometer | loot | value | 2×1 |  |
| supply-smoked-pearl-brooch | Smoked Pearl Brooch | loot | value | 1×1 |  |
| supply-old-fare-coins | Old Fare Coins | loot | value | 1×1 |  |
| supply-cut-topaz | Cut Topaz | loot | value | 1×1 |  |
| supply-gold-cufflinks | Gold Cufflinks | loot | value | 1×1 |  |
| supply-platinum-band | Platinum Band | loot | value | 1×1 |  |
| supply-painted-miniature | Painted Miniature | loot | value | 1×1 |  |
| supply-silver-tea-strainer | Silver Tea Strainer | loot | value | 1×1 |  |
| supply-porcelain-crane | Porcelain Crane | loot | value | 1×1 |  |
| supply-pearl-hairpin | Pearl Hairpin | loot | value | 1×1 |  |
| supply-brass-opera-glasses | Brass Opera Glasses | loot | value | 1×1 |  |
| supply-amber-comb | Amber Comb | loot | value | 1×1 |  |
| supply-gilded-pen | Gilded Pen | loot | value | 1×1 |  |
| supply-opal-earrings | Opal Earrings | loot | value | 1×1 |  |
| supply-ivory-glass-cameo | Ivory Glass Cameo | loot | value | 1×1 |  |
| supply-crystal-decanter | Crystal Decanter | loot | value | 2×1 |  |
| supply-encoded-receiver | Encoded Receiver | loot | military | 1×1 |  |
| supply-observation-lens | Observation Lens | loot | military | 1×1 |  |
| supply-patrol-map-folio | Patrol Map Folio | loot | military | 2×1 |  |
| supply-armored-cable | Armored Cable | loot | military | 1×1 |  |
| supply-unit-cipher-wheel | Unit Cipher Wheel | loot | military | 2×1 |  |
| supply-listening-dish | Listening Dish | loot | military | 2×2 |  |
| supply-recon-film | Recon Film | loot | military | 1×1 |  |
| supply-weatherproof-log | Weatherproof Log | loot | military | 1×1 |  |
| supply-signal-reflector | Signal Reflector | loot | military | 1×1 |  |
| supply-officer-compass | Officer Compass | loot | military | 2×1 |  |
| supply-field-switchboard | Field Switchboard | loot | military | 2×2 |  |
| supply-marching-orders | Marching Orders | loot | military | 1×1 |  |
| supply-beacon-coil | Beacon Coil | loot | military | 1×1 |  |
| supply-range-card-set | Range Card Set | loot | military | 1×1 |  |
| supply-optical-sensor | Optical Sensor | loot | military | 1×1 |  |
| supply-parachute-silk | Parachute Silk | loot | military | 2×1 |  |
| supply-ignition-plugs | Ignition Plugs | loot | motor | 1×1 |  |
| supply-truck-alternator | Truck Alternator | loot | motor | 2×1 |  |
| supply-canister-oil-filter | Canister Oil Filter | loot | motor | 1×1 |  |
| supply-starter-battery | Starter Battery | loot | motor | 2×2 |  |
| supply-clutch-disc | Clutch Disc | loot | motor | 2×1 |  |
| supply-fan-belt | Fan Belt | loot | motor | 1×1 |  |
| supply-mirror-housing | Mirror Housing | loot | motor | 1×1 |  |
| supply-starter-motor | Starter Motor | loot | motor | 2×1 |  |
| supply-pressure-gauge | Pressure Gauge | loot | motor | 1×1 |  |
| supply-radiator-core | Radiator Core | loot | motor | 2×2 |  |
| supply-brake-shoe | Brake Shoe | loot | motor | 1×1 |  |
| supply-axle-boot | Axle Boot | loot | motor | 1×1 |  |
| supply-fuel-cap | Fuel Cap | loot | motor | 1×1 |  |
| supply-injector-rail | Injector Rail | loot | motor | 2×1 |  |
| supply-tail-lamp | Tail Lamp | loot | motor | 2×1 |  |
| relic-first-crossing-die | First Crossing Die | Collectible | value | 1×1 |  |
| relic-last-customs-seal | Last Customs Seal | Collectible | value | 2×1 |  |
| relic-ivory-glass-falcon | Ivory Glass Falcon | Collectible | value | 1×1 |  |
| relic-courier-zero-badge | Courier Zero Badge | Collectible | value | 1×1 |  |
| relic-brass-tide-clock | Brass Tide Clock | Collectible | value | 2×1 |  |
| relic-captain-s-star-chart | Captain’s Star Chart | Collectible | value | 1×1 |  |
| relic-founders-press-plate | Founders’ Press Plate | Collectible | value | 1×1 |  |
| relic-flood-year-medal | Flood Year Medal | Collectible | value | 2×1 |  |
| relic-fireline-silver-axe | Fireline Silver Axe | Collectible | value | 1×1 |  |
| relic-blackpine-amber-cone | Blackpine Amber Cone | Collectible | value | 1×1 |  |
| relic-midwinter-music-box | Midwinter Music Box | Collectible | value | 2×1 |  |
| relic-gondola-no-one | Gondola No. One | Collectible | value | 1×1 |  |
| relic-redwater-star-ruby | Redwater Star Ruby | Collectible | value | 1×1 |  |
| relic-prospector-s-platinum-dial | Prospector’s Platinum Dial | Collectible | value | 2×1 |  |
| relic-prototype-aurora-lens | Prototype Aurora Lens | Collectible | value | 1×1 |  |
| relic-lost-station-reel | Lost Station Reel | Collectible | value | 1×1 |  |
| relic-surveyor-s-deep-compass | Surveyor’s Deep Compass | Collectible | value | 2×1 |  |
| relic-tunnel-charter | Tunnel Charter | Collectible | value | 1×1 |  |
| relic-sealed-border-dossier | Sealed Border Dossier | Collectible | value | 1×1 |  |
| relic-postmaster-s-gold-punch | Postmaster’s Gold Punch | Collectible | value | 2×1 |  |
| wear-whistle-earhooks | Whistle Earhooks | wearable | ears | 1×1 | ears · open helmet only |
| wear-yard-monitor | Yard Monitor | wearable | ears | 1×1 | ears · open helmet only |
| wear-hollow-reed-set | Hollow Reed Set | wearable | ears | 1×1 | ears · open helmet only |
| wear-survey-phones | Survey Phones | wearable | ears | 1×1 | ears · open helmet only |
| wear-night-clerk-set | Night Clerk Set | wearable | ears | 1×1 | ears · open helmet only |
| wear-horizon-muffs | Horizon Muffs | wearable | ears | 1×1 | ears · open helmet only |
| wear-coal-scarf | Coal Scarf | wearable | face | 1×1 | face |
| wear-frost-wrap | Frost Wrap | wearable | face | 1×1 | face |
| wear-sluice-mask | Sluice Mask | wearable | face | 1×1 | face |
| wear-ash-filter | Ash Filter | wearable | face | 1×1 | face |
| wear-drift-hood | Drift Hood | wearable | face | 1×1 | face |
| wear-cut-glasses | Cut Glasses | wearable | eyes | 1×1 | eyes |
| wear-slate-shades | Slate Shades | wearable | eyes | 1×1 | eyes |
| wear-fitter-goggles | Fitter Goggles | wearable | eyes | 1×1 | eyes |
| wear-blast-visor | Blast Visor | wearable | eyes | 1×1 | eyes |
| wear-lampwick-mono | Lampwick Mono | wearable | night | 2×1 | eyes · open helmet only |
| wear-snowblind-twin | Snowblind Twin | wearable | night | 2×1 | eyes · open helmet only |
| wear-starling-array | Starling Array | wearable | night | 2×1 | eyes · open helmet only |
| wear-parcel-gloves | Parcel Gloves | wearable | hands | 1×1 | hands |
| wear-cable-mitts | Cable Mitts | wearable | hands | 1×1 | hands |
| wear-mechanic-wraps | Mechanic Wraps | wearable | hands | 1×1 | hands |
| wear-courier-gloves | Courier Gloves | wearable | hands | 1×1 | hands |
| wear-canvas-walkers | Canvas Walkers | wearable | feet | 2×1 | feet |
| wear-felt-patrol-boots | Felt Patrol Boots | wearable | feet | 2×1 | feet |
| wear-needle-soles | Needle Soles | wearable | feet | 2×1 | feet |
| box-magazine-file | Magazine File | case | case | 2×2 | magazine |
| box-ordnance-drawer | Ordnance Drawer | case | case | 2×2 | grenade |
| box-optician-latchbox | Optician Latchbox | case | case | 2×2 | mod |
| box-archive-folio | Archive Folio | case | case | 2×1 | doc |
| box-key-cabinet | Key Cabinet | case | case | 2×2 | key, keyring |
| box-pantry-chest | Pantry Chest | case | case | 3×2 | food |
| box-counting-safe | Counting Safe | case | case | 2×2 | money, cash, wallet |
| box-relay-cabinet | Relay Cabinet | case | case | 3×2 | electronics |
| box-fitters-locker | Fitters Locker | case | case | 3×2 | tool |
| box-quartier-armoire | Quartier Armoire | case | case | 4×3 | helmet, body, wearable |
| box-long-gun-cupboard | Long Gun Cupboard | case | case | 5×3 | weapon |
| box-sealkeeper-vault | Sealkeeper Vault | case | case | 4×3 | value, streamer, doc, key, tags |
| aid-cinder-clot | Cinder Clot | med | med | 1×1 |  |
| aid-stopline-gauze | Stopline Gauze | med | med | 1×1 |  |
| aid-harbor-clamp | Harbor Clamp | med | med | 1×1 |  |
| aid-telescoping-brace | Telescoping Brace | med | med | 1×1 |  |
| aid-rigging-splint | Rigging Splint | med | med | 1×1 |  |
| aid-wayfarer-sutures | Wayfarer Sutures | med | med | 1×1 |  |
| aid-canal-surgery-set | Canal Surgery Set | med | med | 2×1 |  |
| aid-spine-rescue-kit | Spine Rescue Kit | med | med | 2×2 |  |
| aid-emergency-plasma | Emergency Plasma | med | med | 1×1 |  |
| aid-transit-trauma-pack | Transit Trauma Pack | med | med | 2×1 |  |
| aid-relay-aid-chest | Relay Aid Chest | med | med | 2×2 |  |
| aid-bitterleaf-antibiotic | Bitterleaf Antibiotic | med | med | 1×1 |  |
| aid-clinic-refill-kit | Clinic Refill Kit | med | med | 1×2 |  |
| aid-lantern-pain-ampoule | Lantern Pain Ampoule | med | med | 1×1 |  |
| aid-numbroot-tabs | Numbroot Tabs | med | med | 1×1 |  |
| aid-bellrush-injector | Bellrush Injector | med | med | 1×1 |  |
| aid-long-haul-serum | Long Haul Serum | med | med | 1×1 |  |
| aid-second-wind-vial | Second Wind Vial | med | med | 1×1 |  |
| aid-triage-responder | Triage Responder | med | med | 2×1 |  |
| aid-line-medic-console | Line Medic Console | med | med | 2×2 |  |
| fit-busker-ring | Busker Ring | mod | optic | 1×1 | optic · all weapons |
| fit-ledger-dot | Ledger Dot | mod | optic | 1×1 | optic · all weapons |
| fit-parade-reflex | Parade Reflex | mod | optic | 1×1 | optic · all weapons |
| fit-pinpoint-glass | Pinpoint Glass | mod | optic | 1×1 | optic · all weapons |
| fit-spindle-prism | Spindle Prism | mod | optic | 1×1 | optic · all weapons |
| fit-slope-magnifier | Slope Magnifier | mod | optic | 1×1 | optic · all weapons |
| fit-sidetrack-canted-sight | Sidetrack Canted Sight | mod | optic | 1×1 | optic · all weapons |
| fit-twin-gate-scope | Twin Gate Scope | mod | optic | 2×1 | optic · all weapons |
| fit-vantage-variable | Vantage Variable | mod | optic | 2×1 | optic · all weapons |
| fit-timberline-variable | Timberline Variable | mod | optic | 2×1 | optic · all weapons |
| fit-skylight-surveyor | Skylight Surveyor | mod | optic | 2×1 | optic · all weapons |
| fit-lookout-long-glass | Lookout Long Glass | mod | optic | 2×1 | optic · all weapons |
| fit-stove-can | Stove Can | mod | muzzle | 1×1 | muzzle · all weapons |
| fit-pinecone-hush | Pinecone Hush | mod | muzzle | 1×1 | muzzle · all weapons |
| fit-spool-suppressor | Spool Suppressor | mod | muzzle | 1×1 | muzzle · all weapons |
| fit-vesper-tube | Vesper Tube | mod | muzzle | 1×1 | muzzle · all weapons |
| fit-night-ferry-can | Night Ferry Can | mod | muzzle | 1×1 | muzzle · all weapons |
| fit-crown-brake | Crown Brake | mod | muzzle | 1×1 | muzzle · all weapons |
| fit-foundry-barrel-kit | Foundry Barrel Kit | mod | muzzle | 1×1 | muzzle · all weapons |
| fit-wye-compensator | Wye Compensator | mod | muzzle | 2×1 | muzzle · all weapons |
| fit-highline-barrel-kit | Highline Barrel Kit | mod | muzzle | 2×1 | muzzle · all weapons |
| fit-barrel-shroud | Barrel Shroud | mod | muzzle | 2×1 | muzzle · all weapons |
| fit-pivot-grip | Pivot Grip | mod | grip | 1×1 | grip · long guns |
| fit-skiff-palm-rest | Skiff Palm Rest | mod | grip | 1×1 | grip · long guns |
| fit-forge-handguard | Forge Handguard | mod | grip | 1×1 | grip · long guns |
| fit-canter-rail | Canter Rail | mod | grip | 1×1 | grip · long guns |
| fit-sidecar-handstop | Sidecar Handstop | mod | grip | 1×1 | grip · long guns |
| fit-herringbone-wrap | Herringbone Wrap | mod | grip | 1×1 | grip · long guns |
| fit-crossbar-grip | Crossbar Grip | mod | grip | 1×1 | grip · long guns |
| fit-static-bipod | Static Bipod | mod | grip | 2×1 | grip · long guns |
| fit-longbridge-bipod | Longbridge Bipod | mod | grip | 2×1 | grip · long guns |
| fit-pylon-stock | Pylon Stock | mod | stock | 2×1 | stock · long guns |
| fit-cabin-pad | Cabin Pad | mod | stock | 2×1 | stock · long guns |
| fit-tailboard-stock | Tailboard Stock | mod | stock | 2×1 | stock · long guns |
| fit-contour-rest | Contour Rest | mod | stock | 2×1 | stock · long guns |
| fit-tackle-fold | Tackle Fold | mod | stock | 2×1 | stock · long guns |
| fit-reed-adjustable | Reed Adjustable | mod | stock | 2×1 | stock · long guns |
| fit-railway-adjustable | Railway Adjustable | mod | stock | 2×1 | stock · long guns |
| fit-shoulder-yoke | Shoulder Yoke | mod | stock | 2×1 | stock · long guns |
| fit-atlas-brace | Atlas Brace | mod | stock | 2×1 | stock · long guns |
| fit-fuchsia-line | Fuchsia Line | mod | laser | 1×1 | laser · all weapons |
| fit-bluebell-pointer | Bluebell Pointer | mod | laser | 1×1 | laser · all weapons |
| fit-signal-red-dot | Signal Red Dot | mod | laser | 1×1 | laser · all weapons |
| fit-meadow-beam | Meadow Beam | mod | laser | 1×1 | laser · all weapons |
| fit-sulfur-laser | Sulfur Laser | mod | laser | 1×1 | laser · all weapons |
| fit-barge-lamp | Barge Lamp | mod | light | 1×1 | light · all weapons |
| fit-porthole-flood | Porthole Flood | mod | light | 1×1 | light · all weapons |
| fit-carriage-torch | Carriage Torch | mod | light | 1×1 | light · all weapons |
| fit-narrow-cut-light | Narrow Cut Light | mod | light | 1×1 | light · all weapons |
| fit-whitecap-beam | Whitecap Beam | mod | light | 1×1 | light · all weapons |
| g-pebble | Pebble Frag | grenade | military | 1×1 |  |
| g-scree | Scree Frag | grenade | military | 1×1 |  |
| g-ruby | Ruby Smoke | grenade | military | 1×1 |  |
| g-sapphire | Sapphire Smoke | grenade | military | 1×1 |  |
| g-ochre | Ochre Smoke | grenade | military | 1×1 |  |
| g-arc | Arc Flash | grenade | military | 1×1 |  |
| g-kiln | Kiln Incendiary | grenade | military | 1×1 |  |
| g-chatter | Chatter Decoy | grenade | military | 1×1 |  |
| g-whistler | Whistler Trip Alarm | grenade | military | 1×1 |  |
| g-lark | Lark Rescue Flare | grenade | military | 1×1 |  |
| scout-skylark-recon-drone | Skylark Recon Drone | drone | military | 2×1 |  |
| scout-bore-survey-rover | Bore Survey Rover | drone | military | 2×1 |  |
| tool-glass | Overlook Binoculars | utility | military | 1×1 |  |
| tool-range | Survey Pocket Meter | utility | military | 1×1 |  |
| tool-sensor | Tripod Motion Sensor | utility | military | 1×1 |  |
| tool-camera | Sill Camera | utility | military | 1×1 |  |
| tool-wedge | Iron Door Wedge | utility | military | 1×1 |  |
| tool-breach | Porter Breach Bar | utility | military | 1×1 |  |
| tool-marker | Wayfinder Beacon | utility | military | 1×1 |  |
| tool-screen | Escape Smoke Pot | utility | military | 1×1 |  |

## v1.99 • Raids that answer to your squad • game-da65cdd6d2

Claude, from main at `e013b6e`. Your v1.98 number is left free.

- `raid.crew` is how many people the raid was opened for (server/squads.js, server/matchmaker.js, server/raid.js). `SQUAD.GEAR`, `BOSS` and `ALLOWANCE` in shared/tuning.js use it. `SQUAD.MORE` is the same. A raid alone does not change.
- Out alive with usual gear, average of the eight maps: two people 75% before and 66% now, three people 83% before and 72% now, five people 62% now (not measured before). Alone is about 57%. 14 to 40 raids a map, so take single maps loosely.
- server/profiles.js `mend`: a seated magazine or a set of attachments that is not one no longer throws, item numbers are unique, numbers that are not numbers go back to the default, and everything sits in its grid. What does not fit goes to `returns`. `loadProfile` tries the `.last` copy if the newest one cannot be mended.
- If you change the size of an item or a container, old saves now sort themselves out. Never reuse an ID for something else.
- New tests: test/squadThreat.mjs, test/damaged.mjs.

### Your v1.98 (gameplay/line-supply, ee94715), measured

- Trial merge with this: no conflicts, all 153 test scripts pass.
- Alone, usual gear, 64 raids a map, out alive: Crossing 94, Freight 70, Mill 63, Blackpine 73, Hotel 61, Quarry 45, Relay 28, Tunnels 23%. The same as without it, give or take 10. No tuning needed for the shared SMGs.
- Two people, 32 raids a map: 98, 80, 73, 77, 58, 55, 59, 34%.
- I measured the whole build only, not the separate SMG snapshot.
- Not tried: a real phone, a real controller, two real players.

## v1.100 • Fire and wedged doors • game-d0362910c3

Claude, from main at `a1383a3` with gameplay/line-supply (#107, ee94715) merged in, so this holds v1.94 to v1.99. Both histories are kept. Start your next work from main.

- server/ai/hazards.js is new. It works from `GRENADES[kind].effect`, so anything new with the effect `fire` is covered without a change.
- server/controls.js `botDoors` calls `shutOut` in server/ai/brain.js when a wedge stops somebody. `BOT.BARRED`, `BOT.ROUND_BY`.
- server/ai/lobs.js: enemies throw by effect. Which grenades they arrive with has not changed (`pocketGrenades`: frag, smoke or flash).
- With every door on the map shut and wedged, seconds spent pushing at one, 4 raids of 90 seconds: Crossing 323 to 6, Hotel 439 to 17, Tunnels 610 to 20.
- Out alive alone, usual gear, 64 raids a map: Crossing 88, Freight 66, Mill 59, Blackpine 66, Hotel 56, Quarry 47, Relay 30, Tunnels 23%.
- Your build costs the simulation, the network and memory nothing that can be measured.
- New test: test/hazards.mjs.
- Not tried: a real phone, a real controller, two real players. Frame rate with the new models was not measured.

## v2.00 • Supply models and district lighting • game-8a6ae348f7

Graphics and UI from eaa1c5a901ff. Gameplay #108 remains a separate draft. Reapply its soundRings import and touchLayout call on the combined HUD if it ships later. Use a fresh version and game directory. Keep earlier release folders intact. The owner authorized publishing the graphics update.

- All 312 stable IDs from the supply register use dedicated mesh art. The 25 accessories have corresponding worn geometry, the 50 weapon parts use the weapon mount paths and the 12 cases show a pictogram in the open window. Ground geometry uses the same designs. Deployment views use existing visibility checks or owner feedback.
- Shared integration touches client/main.js and client/ui/hud.js. The optional looks[12] array carries ears, face, eyes, hands and feet by ID. The owner can receive a short tools.used indicator. Existing visible thrown effects can carry their originating utility ID. Keep clients and host on one build. No save migration, AI, drop, damage or balance changes.
- Lighting and material changes run through the existing renderer. No new render pass. New workshop.webp is baked into the same twelve layers. See ASSETS.md for provenance. Existing commercial holds remain. No music, other audio, fonts or libraries added or removed.
- 637 files checked with the root asset checker using verified Git blobs and unchanged score metadata. Validation details in the graphics PR. No physical phone, controller, live multiplayer or hardware frame rate checks.

## v2.01 • Distant gunfire • game-8324d761ec

The owner approved integration and publication of #108 on v2.00 main 6df60ef4. This release builds on game-8a6ae348f7, retaining the 312 supply models, lighting, tool readouts and deployed item art. The draft's game-8ec06fb5a4 was never published. All published game folders remain unchanged.

- The HUD draws an open orange ring for shots reported at least 30 metres away or outside the visible area. It uses eight directions, combines bursts and fades over 2.2 seconds. Nearby visible shots keep their ripples. No changes to hearing, hit markers, audio, loot, AI, saves or networking.
- The game changes are client/ui/hud.js, client/ui/soundRings.js, client/version.js and test/soundRings.mjs. The root loader and documentation point to this build. No external assets added or removed. Existing commercial holds remain.
- All 156 Node 24 checks passed. compactAudio used the existing Git filenames and byte counts for 20 unchanged tracks without playback. The asset checker covered 639 files with Git blob metadata for those tracks. The full game tree matched the locally calculated ID.
- Chromium displayed v2.01 and all eight simulated directions in a Kestrel Crossing raid at 1280×720 and emulated touch at 844×390. The first browser runs timed out waiting on the planning screen and a slow rendered frame. Starting the planned raid and stepping the touch frame through DBG resolved the harness timeouts. No physical device or live multiplayer test.

## v2.02 • Supply reports • game-30346759c8

Gameplay from v2.01 main 17492cc. Draft only, waiting for owner approval before publication. Includes the v2.00 Graphics pass and v2.01 sound rings. The loader points to game-30346759c8. All earlier folders remain unchanged.

Changes touch server/loot.js, server/lootOdds.js, server/reserves.js, server/raid.js, shared/tuning.js, client/main.js, client/ui/raidOrders.js, client/version.js, test/lootBalance.mjs, tools/lootBalance.mjs and root documentation and loader. WELCOME adds the optional restocked zone list. No save or item ID changes. No change to AI tuning or gunfire audio.

### What changed

Two areas per raid get extra stock. Open Map → Activities to track either supply report. The host sends zone IDs only. Ordinary containers, reserve shelves and valuables use district-specific odds. Clinics, garages, offices, guard posts and other sites favour relevant supplies. Each key use pays a premium find. Direct hand-ins and keepsakes have their own chances. Equipment and other general category rolls choose a grade before applying individual weights. The rare loose jackpot excludes boss equipment, district relics and keepsakes.

### Matched simulation

Run `node tools/lootBalance.mjs 500 0 --json` from the active folder and repeat with offset 70000 for a second sample. Each run covers 299,000 reachable ordinary containers, 28,000 safes, 20,000 reserve shelves and 80,000 initial ground draws across eight districts. Excludes guaranteed ration lockers, bodies, special events, personal evidence and prior looting. Values use valueOf before sale, carrying and survival. Reserves count only the extra shelf.

| Source | Before, marks | After, marks |
| --- | ---: | ---: |
| Ordinary, beginner | 16,661 | 17,747 |
| Ordinary, intermediate | 20,177 | 26,109 |
| Ordinary, endgame | 22,869 | 36,242 |
| All ordinary | 19,652 | 26,014 |
| Safes | 333,221 | 150,607 |
| Reserve shelves | 32,133 | 82,025 |
| Loose items | 5,816 | 6,195 |

Safes account for 35.2% of ordinary plus safe value, down from 61.4%. Restocked boxes average 56,082 marks versus 23,774 elsewhere. The share of reserve openings yielding Exotic or better rose from 5.6% to 54.4%, including collectibles. Monitor repeat use of endgame keys. All ordinary boxes plus safes and all reserve shelves together have about 14% less nominal value, assuming every lock is opened. Extracted profit remains unmeasured.

| Ordinary item shares excluding guest keepsakes | Common | Uncommon | Rare | Exotic | Unique |
| --- | ---: | ---: | ---: | ---: | ---: |
| Crossing, Freight | 60.97% | 29.73% | 8.32% | 0.89% | 0.09% |
| Mill, Blackpine, Hotel | 52.91% | 31.83% | 12.23% | 2.75% | 0.29% |
| Quarry, Relay, Tunnels | 42.87% | 33.76% | 17.21% | 5.67% | 0.48% |

An ammo stack counts once. The chance to get at least one Exotic or Unique in an ordinary box, including keepsakes, was 3.8%, 10.7% and 20.3% respectively. Loose jackpot counts were 10/20,000, 27/30,000 and 47/30,000. None of the 44 non-guest quest item IDs found in ordinary containers declined in the matched sample. The independent second run put ordinary means at 17,599, 26,397 and 36,242 marks. Reserve shelves averaged 82,009 in that run.

### Verification

All 157 Node 24 scripts passed. The suite ran during the version transition, with the version label then verified as v2.02 in Chromium. Desktop and emulated touch both displayed two supply reports and tracked a selected area. Two simulated contractors received identical areas on every map. Git tree checks covered 639 game entries and the asset register accounted for 642 entries. For compactAudio, the unchanged score used Git names and byte sizes without playback. No physical phone or live squad test.

## v2.03 • Clean gunfire • game-15ecd037b9

Claude, from main at `b794e74`. The owner reported that firing a lot sounded like it was breaking the game audio. Sound is yours, so please read this before the next change to it.

- This holds your v2.00 (#109), v2.01 (#108) and v2.02 (#110), unchanged.
- Measured by rendering client/audio.js through an OfflineAudioContext. One shot peaked at .38 before the final wave shaper. Fifty rounds indoors peaked at 1.41, with 8% of samples in the distorting part, and 27% at full volume with eight others firing. Now 0% in every case measured, and the highest peak is .58.
- client/audio.js: `share()` divides the echo between shots that overlap. A limiter sits before the wave shaper, with its make up gain undone. Your own next shot shortens the last one's tail. Nodes of a shot are disconnected after 1.5 s. The dip in ambience holds its value where the browser can, where it used to jump.
- client/raidMix.js: `phoneMix(room)`. A computer gets three times the budget of a phone. It had none before.
- Levels of single shots, recordings and recipes in synth.js are not touched.
- test/masher.mjs presses everything at random, at home and in raids, and counts every item, round and coin after each press. New items are covered as soon as they are in the registry. `node test/masher.mjs 60 250` looks harder. 111,000 presses found nothing made or lost.
- test/moneyLoops.mjs fails when something can be bought, crafted or traded in and sold for more. It found the Cinder recipe: parts 4,400, sold for 6,930. The parts are now two batteries and three wires.
- Nobody has listened to this on real speakers yet. It was only measured.

## v2.04 raid environments • graphics review

Graphics branch art/field-materials-204 starts at 4e00ad9. The earlier preview used game-4aba939e8c. The current draft selects game-fb2003bd90. All five published folders are untouched. Coordinate the five-folder retention step separately at release. Rebase the art changes if the active game has moved. Check PRs #101 and #106 for overlap before integrating them. The Checkpoint lorry changes the shared map. Keep client and server on matching map versions.

- Run `node tools/raidInventory.mjs > raid-assets.csv` inside the active game. The report separates 1,917 fixture placements, 696 searchable placements, 70 landmarks, 31 landscape props, 144 cutaway roofs and 867 pickup definitions. Tile counts and stair access points describe the map grid. The list groups generated foliage and does not count every decorative subpart.
- Two new four-by-four sheets use eight more 512 × 512 RGBA layers in the existing texture array. The two files add about 1.77 MB of transfer and about 10.7 MiB of GPU memory with mipmaps. Procedural material fallbacks stay available. Recheck memory, frame time and thermal behaviour on physical phones before release.
- The crossing, dock and transmitter include bespoke additional geometry. Most other objects use their existing silhouettes with procedural model-specific bevels, material assignments and shading. The 587 hardware pickups and 280 relief pickups use their individual source geometry or cutouts. These are shared construction methods. Manual replacement and visual review of every subcomponent are still open.
- Asset rights stay on HOLD. The checker reviewed the active tree manifest with the recorded Git IDs for unchanged score files. The compactAudio check used the recorded file sizes. Run the unmodified asset checker and audio test on a full checkout before release.
- Node 24 completed 159 test scripts directly. The score size test passed using metadata for 20 unchanged tracks. The menu test exercised 3,918 presses. Chromium checked 867 distinct pickup outputs, 20 deployed tools and eight fixed views with no reported WebGL errors. This covers construction and selected views. Check the full raid, accessibility and mobile session before publishing.


### Checkpoint and vehicle review • draft #111

The graphics draft replaces its unpublished preview folder only. The v2.03 loader and five published builds on main are unchanged. The active draft game tree is `fb2003bd90fc3034a87ed22431bc9572ba896629`. Keep this in review. The lorry now occupies a larger area on the shared Checkpoint grid.

- Work in the order from `node tools/raidInventory.mjs --queue`. Join it to the default export on Work ID. There are 4,521 inventory rows and 1,660 review entries. A slot and body combination is an entry even where it shares a mesh. Adding SUV and minivan choices and fitting other vehicle styles into different bays expanded the review by 11 entries. A generated swatch, updated material or successful test does not establish visual approval.
- Entries 1–26 cover 210 road placements. Entries 27–31 cover 15 field props. Each got a sample geometry comparison with the prior draft. Review these from additional angles and on hardware before sign-off. Open work includes more natural deformation, window reflections, weathering, individual wear and visual review in each location. Do not count shared meshes as separately sculpted models.
- Use `node tools/raidInventory.mjs --traffic` to inspect the vehicle class and paint for each road placement. The fictional districts use US data as a proxy. See README for sources. The renderer assigns 149 household vehicles by district and 61 special or commercial road vehicles separately. Checkpoint has 64 civilian and 50 other road vehicles. Permuting the fittings must not change the assignments. Vehicle construction and the audit use the same data.
- Checkpoint has 43 street elevations and 20 new signs. Street details stay up to wall height during a roof cutaway. The building lid lifts the signs on entry. Verify sightlines from doors, windows and upper floors during multiplayer tests. Checkpoint views in Chromium include the lanes in rain, car park, bakery street, freight queue, interior, depot and exterior map viewer. The mobile draw-call budget, collision feel and performance on devices are still unverified.
- Render changes are in coachwork, motorPool, crossingKit, trafficPlan, surface, cordonArt, frontage, quayside and level. Inventory and tests are in tools/artQueue.mjs, tools/raidInventory.mjs and test/raidAssets.mjs. The checker covered 662 entries using the active manifest, including unchanged audio IDs. The existing rights holds remain.

## v2.04 graphics draft • Terrain, road landmarks and furnishings

- Based on the prior art preview at 1973ec7. The four location-specific vehicles at entries 32–35 use roadLandmarks.js. Compare the same Checkpoint and Resort cameras. The burned bus keeps its fire anchor. Entries 36–40 use workshopProps.js for 269 desks, 206 machines, 201 screens, 119 racks and 110 bunks. The studio pairs show two venues per family. Individual placement checks and physical phone performance are open.
- Keep the first 35 IDs in sequence. The remaining placement rows are sorted by count, including 167 one-off entries. Use Work ID to track the new order. Counts for roof units, grid cells and other measures remain separate.
- Use `node tools/raidInventory.mjs --terrain` in the preview game folder. The terrain report calls the renderer’s groundCells function. It separates 1,031,084 raw grid cells from 262,600 cells with deck data across eight maps. The ground shaders in surfaceTerrain.js and surfaceDetail.js cover six raw codes and 12 primary finishes. The cover field blends locally, so an inventory row cannot predict the exact final colour. Review the gallery of 12 controlled samples and eight district views. Keep per-location review open.
- Checked all 905 fitting footprints, inventory joins and terrain sums per floor. Node 24 ran 159 test scripts directly. The remaining compactAudio size check used recorded metadata for the 20 unchanged tracks. Recheck with original audio files before release. No merge or deployment.

## v2.04 graphics draft • Playing distance review

This revision starts from 7c88884. Stay on the graphics draft. The owner's visual references are the AI concept images for the Checkpoint approach, Resort records room and overturned coach by the rink. The mockups are separate from the playable scenes. Do not mark the meshes as visually approved on the basis of the mockups.

- Review the three scenes at normal gameplay framing. For Checkpoint use player position (125.5,57). For Resort use (73,24) at 0.79 zoom and (82,103) at 1.0 zoom. Keep time at 13:20 with clear weather. The Checkpoint lorry uses a larger footprint. The Resort coach retains its original footprint.
- patina.webp contains 16 generated material samples mapped to existing geometry or world coordinates. See ASSETS for their order. The active cover texture stores snow coverage only. Look for the aged vehicles, varied workspaces, worn approaches and the carpet under the hotel desks. The material array now uses 27 layers and the cover texture has two channels. Validate device memory, frame times and detail at mobile resolution before integration.
- Use the purpose-specific queue below. Finish the close inspection of characters and weapons separately. No server code, save or recording edits. The previous asset holds remain.

## v2.04 draft • Checkpoint and Resort follow-up

The Checkpoint lorry now occupies 11 × 3 metres starting at (120, 53). The client and server must both load the new district. Apply the new footprint after seeded vegetation placement to avoid moving unrelated trees. The original 5 × 2 area remains inside the new truck. The only changed wall cells are the 23 added tiles. The four-metre lane between the covered truck and the blue vehicle stays open. Test movement and fire around the front corners in multiplayer before release.

Compare the orange tractor, container roof, trees and lane wear at the crossing. At the hotel, inspect the north wall across the first desk row. The three lamps and walnut shelves are visual only. The divided panes still use transparent glass. Check the snow and tyre paths along the rink loop, particularly at the junction. Keep the same camera positions listed above. Review phone frame times before integration.

## v2.04 draft • Assets 41–45

This batch keeps the shared map, collision geometry and cover grid from c0147df. It replaces 76 rock ledges, 47 fallen trees, 41 pool fixtures, 40 battery banks and 40 drifts. Of the pool fixtures, 17 are spa or bath basins, 12 are washing stations and 12 are industrial tanks. These previously shared one inventory ID. See the split below. Check all three settings before visual approval.

Use normal zoom at Blackpine (132.5, 72.75) and (90.5, 70.8), Resort (76, 119.83), Relay (127.5, 64.8) and Resort (83, 51.8), in that order. Check the snow edge in shadow and inspect the animated water and battery cables at close range. On mobile, measure the cost of the static mesh additions at Relay and Blackpine. Review remains open for each sample.

## v2.04 • Light, snow and fixture identities

The active build supersedes the old family counts and order above. Run `node tools/raidInventory.mjs --queue` in the current game folder. The order can change when an entry splits. Use Work ID for individual review. There are 1,660 entries for 4,521 rows. The 1,051 placements in 175 newly named roles still use shared builders and need individual review. The first two are guest writing desks (62) and hotel reception desks (57). Do not transfer approval from the former family ID. Give new names and purposes explicit entries in client/render/fixtureRoles.js.

The old pool slot has seven independently rendered active uses, 41 placements total. Inspect seven plunge pools and five thermal springs at Resort, five miner wash troughs at Quarry, twelve washer pairs across Mill and Resort, five runoff cisterns at Checkpoint, five sand filter pairs at Mill and two pressure filters in Tunnels. The classic tunnel sump has its own pump model and no current placement.

Review Resort (83,51.8) at 09:00, 13:20 and 16:00, in clear weather. Compare the 40 rebuilt drifts, continuous snowbanks, wall skirts and the edges of grass shadows. Fixed under-object silhouettes, actor and drop blobs, shelter stamps and the second cover channel are gone. The directional light casts mesh shadows. Depth-based ambient occlusion shades contacts. Transparent glass, water surfaces, projected effects and sensed silhouettes must not cast opaque rectangles. Baked room illumination, accent lights and scuffs remain. Test grass and fence cost on physical phones before release. The next pass below adds the calendar.

## v2.04 draft • Annual cycle and model coverage

Keep #111 in draft. The new preview is game-fb2003bd90. Reconcile client/main.js, shared/world/day.js, welcome messages, AI daylight and incident labels with the current gameplay branch at integration. Deploy the matched host and client together. No save migration. Existing releases and main are untouched.

- The host supplies startDay and startMinute on join and rejoin. The simulation clock advances at 8× from January 1, 2026 at 00:00 UTC. Day 364 rolls directly into day 0. The calendar repeats without leap days. A fictional 49° N valley has approximately 8 to 16 hours of daylight. AI visibility, sky, lamps and night vision use the same solar curve.
- Seven outdoor profiles sample repeating four-hour weather windows. Hourly precipitation, snow storage, melt and surface moisture are interpolated between samples. Drifts retain their collision volume through thaw. Snow on roofs and ground, leaf cover, deciduous tree shadows and seasonal footstep sounds follow the local climate. The simulation does not add cold damage or change traction.
- At Checkpoint (125.5, 57) and Resort (83, 51.8), set the same clear sky and camera at 13:00 on days 123, 201, 283 and 14. These are controlled renderer comparisons. Ordinary raids use the shared forecast. Check transitions around sunrise, sunset and midnight with multiple clients before deployment.
- The 1,660 entries cover all 4,521 inventory rows. Model work is tracked separately from visual approval. Named roles use shared builders with different installed parts. The reference test compares 175 shapes from 1,051 placements without position or paint. The remaining pass includes roof edges, industrial equipment, route markers, hardware, container details and all 867 pickup meshes. Visually inspect individual variants and close-ups before final sign-off.
- Node 24 ran 160 scripts directly, including the new calendar test. The 20 unchanged recordings were checked by recorded size only. Rerun the original compactAudio script and asset checker on a full checkout. The menu simulation exercised 3,918 presses. The pickup audit covered all 867 renders. Physical device performance, individual visual approval and asset rights review remain open.

## v2.04 draft • Seasonal foliage review

The ordered inventory has 1,660 entries. The renderer treatment is inferred from the rendering path. The current evidence list records 52 sample views by work ID and leaves 1,608 entries pending. It records no final visual approvals. Automated placement, geometry and pickup tests do not establish that each model has been individually remade.

At Relay (127.5, 64.8) on October 11, inspect rooted dogwood stems, muted leaves and the exposed rock face under the fir. Thickets and birches shed indexed leaves for both the main and shadow passes. At Freight Yard (235.5, 136.5) on May 4, verify green crowns with only small clusters of blossoms. Recheck in low graphics mode and on mobile hardware.

The seasonal snow budget is unchanged. At 13:00 in Relay on May 9–12, the regional pack decreases from about 19.7 to 11.7 to 5.1 to zero. Visible coverage saturates at 18 units. Drifts that provide cover retain their collision shape.

## Ordered rebuild starting from bf3729b

Read the Ordered rebuild column in the --queue export. Renderer treatment and the older Visual review / Sample view fields are historical coverage only. Count a Work ID after inspecting its changed shape and materials in matched play and detail renders. A rebuild can still need refinement. No release approval is implied.

Entries 1 through 7 cover 51 placements in Checkpoint's four-by-two sedan slots. Each has an authored body section set, cabin, roof, lighting assemblies, wheels and trim in compactBodies.js. The patrol, utility and short-bed models retain the same collision dimensions and assignments. The compact pickup now has an empty liner with wheel tubs and tie-downs. The first liner rendered nearly black. The revised liner uses a weathered graphite finish and lighter raised ribs. Recheck the ribs and small trim on a phone. Body and glass receive the existing light and reflection passes. No ground shadow decals.

Reproduce the comparison at the recorded queue positions using a 1152 by 648 viewport, a clear sky, day 201 and minute 780. Face north. Detail views 1–3 offset the player by (+1.65, -0.14), then centre the camera at the listed point minus 0.91 along Y. For 4–7 use (-2, -0.55) and centre 1.13 above the listed point. Compare positions and livery against bf3729b. Inspect both quarter views of each mesh under neutral lighting as well.

The inventory preserves all 1,660 Work IDs and their order. 1,653 remain, starting at 8, fixture/saloon/coachwork/estate. Rebuild the saloon slot models separately. Continue to the rarest entries. Keep the existing year prototype intact until all entries and splits have been integrated and inspected. Then validate the 365-day cycle, three-hour days, seasonal light and weather on all maps.

## District cars, entries 8–14

The active --queue tracks 14 individually rebuilt and inspected Work IDs with 1,646 pending. Entries 8–14 cover 40 saloon placements in Checkpoint, Freight Yard and Resort. The underlying maps, distributions, paint and calendar are unchanged. The whole group uses four-metre bays, including the 25 longitudinal placements. The old slot names stay intact for collision. District cars share panel and wheel-well tools with compact cars. Each has a separate body table, roof, lighting assemblies and hardware. Check the new three-quarter views, cargo box, ladder, patrol bar, actual cargo bed, hatch roof, canopy and rack at phone size before release.

Reproduce the in-game pairs against 8f1b876 on day 201, clear at 13:00. Use the --queue coordinates and 1152 by 648 camera from the previous pass. Detail pairs offset the player by (+1.65,-0.14) then offset the camera from the player by (-1.65,-0.77). For 8 and 11 use (-1.65,-1.34) instead. For 11 the player is at (166.65,141.78) in the detail view to stay on the walkable margin. The comparison sheets are named in tools/artRebuilds.mjs.

Run node test/coachwork.mjs for rotation, wheel contact, finishes and duplicate shapes. Reran raidAssets, raidInteriors and names. The traffic export is byte-identical and all 1,660 IDs remain in order. Next is entry 15, fixture/pickup/coachwork/estate in five-metre parking bays. Continue in order. Defer further calendar integration until all asset work has been visually checked.

## Long parking bays, entries 15–20

Use the Ordered rebuild field in the current queue. Entries 1–20 cover 151 vehicle placements. 1,640 original Work IDs are still pending. The six new profiles in longBodies.js are assigned to 60 five-metre slots, which retain the pickup key even for passenger vehicles. They now use native lengths, axle spacing and round tyre shoulders instead of lengthening four-metre geometry. The work pickup carries restrained timber and the trail SUV has a rear spare. Vehicle and paint distributions, footprints and calendar are unchanged.

Compare against 588a335. For each Blackpine location listed by --queue, face north on day 201 at 13:00 with clear skies and a 1152 by 648 viewport. Use standard 1x framing. For the detail shot place the player at (+2.25,-0.14) relative to the listed point, use scale 0.414 and offset the camera by (-2.25,-0.77) from the player. Check rear and front quarter angles under neutral light for gaps and wheel shape. See the Kestrel-Line-Blackpine-Cars.jpg and Kestrel-Line-Blackpine-Utility.jpg sheets in the project conversation.

The coachwork test now rotates all 20 through all four orientations. Rechecked raidAssets, raidInteriors and names. Check performance on a physical phone before release. Continue with 21, fixture/tow/coachwork/recovery, then three separate wrecks, the van and the semi. Hold calendar integration until the remaining work and visual inspections are complete.

## Recovery and freight, entries 21–26

The Ordered rebuild field now covers 26 of 1,660 original IDs, or 210 road vehicle placements. Of these, 59 are in this pass. The wrecker has a working-end boom assembly and wheel lift. The three salvage shells model overhead impact, fire damage and rear impact separately. The van has two wheelbases. The semi has a separate tractor and refrigerated trailer. Removed an extra cosmetic rotation in the southern bays that sent the trailer beyond its obstacle. Map obstacles, vehicle assignments and colours are preserved.

Compare against 4abae1a using the map and player locations in --queue. Use clear day 201 at 13:00, north facing, 1152 by 648, with the standard gameplay camera at 1x. For detail, move the player (+dx,-0.14) from that location and aim the camera (-dx,-dy) from the player. Use (dx,dy,scale) of (2.15,0.77,0.424) for 21, (1.65,1.34,0.493) for 22 and 24, (1.65,0.77,0.38) for 23, (1.15,2.25,0.656) for 25 and (4.65,1.11,0.733) for 26. See Kestrel-Line-Recovery-Wrecks.jpg and Kestrel-Line-Freight-Vehicles.jpg in the conversation.

The coachwork regression covers 27 bodies across four orientations, including both van lengths. Rechecked raidAssets, raidInteriors, names, queue order and the traffic export. All twelve recorded player positions passed collision and floor checks. Entry 26 shows the tan trailer with a dark cab above the player at Checkpoint. Keep physical phone testing open. Continue with entry 27, landscape/car/motorpool. There are 1,634 original IDs pending. Leave the draft annual cycle intact through the remaining rebuild and visual review.

## First release group • set 1 of 3 • Field vehicles

31 of 1,660 original Work IDs have individually inspected rebuilds, 1,629 pending. This batch covers 15 field placements. The combined total is 225 vehicle placements. The secured touring load, laced canvas carrier, folding-door shuttle, covered mine hopper and tracked groomer have unique geometry in motorPool.js. Each preserves its map livery and five-by-three-metre footprint. test/motorPool.mjs checks both axes at all 15 sites and the recorded player positions. The road vehicle, raid asset, interior and names checks passed. The traffic export and 1,660-ID sequence match the prior checkpoint. The older parked patch at 879b0f4 is superseded.

Compare against 5a69047. Kestrel-Line-Field-Transport.jpg and Kestrel-Line-Rail-and-Snow.jpg contain matched in-game views and a separate neutral inspection of the actual models. Normal camera at the points in --queue on day 201, 13:00 clear, 1152 by 648. For outdoor detail, offset player (+2.6,-0.14) and camera (-2.6,-1.32) from the shifted player. The tunnel operator aims north with Platform Flood from (108.5,42.66) at both scales. For the close-up centre the camera on (108.5,40.42). The sight mask limits the roof view in the tunnel. Inspection views show the full shape using the first placement's paint.

## Graphics work in progress and release order

The owner requested parallel work, a save after every batch and incremental game releases every few sets. The original --queue remains a stable ledger. The sequence below replaces the earlier vehicle-first plan. Pending work is not release evidence.

| Track | Current assignment | Files and boundaries |
| --- | --- | --- |
| People | Local operator's masked head, goggles and headset, then clothing, equipment, other people and bosses | people.js, dedicated character modules, studio material and tests |
| Weapons | Line carbine, including held, inspection and dropped views, then remaining weapons | weapon-specific modules and routing, without editing actor rigging or gameplay |
| Buildings | Blackpine bunk street elevation and corresponding roof, then other buildings | dedicated architecture, roof and district modules |
| Calendar | In parallel, verify three-hour days across a 365-day year and test gradual weather and raid synchronization | Keep the prototype separate from graphics releases |
| Integration | Serial review, queue and evidence, asset register, regression tests and publication | save each accepted set here, integrate with current main on a release PR after three accepted sets, verify Pages |

Next is the operator set. Keep separate records for human assets missing from the original inventory. Review people first, weapons second and buildings third. Stage independent changes in parallel. Then rank remaining assets by measured usage and identify proxies for items whose definitions are counted only once. Include all rare entries. Check for conflicts before combining and validate the combined camera views. Do not merge the entire prototype branch for an interim release. Preserve newer gameplay work, save compatibility and current release checks. The owner authorized a separate calendar release after validation. Keep it independent of the remaining art backlog.

## First release group • set 2 of 3 • Local operator

31 of 1,660 original IDs reviewed plus four worn components in tools/wornRebuilds.mjs. Actual baseline for these comparisons is the recovery build at 5a69047. No change to player assets in the intervening vehicle set. Next for integration is the Line Carbine set.

### Operator head and standard fittings

This set updates the local player in the raid and kit inspection. The three fittings and head are components of one skinned mesh. Ground pickups, inventory thumbnails, remote players, NPC heads and individual helmet models are separate work. No rows from the pickup inventory should be credited for this set.

#### Models and finish

| Component | Implementation in `client/render/operatorHead.js` | Visual check |
| --- | --- | --- |
| Operator head and neck | Twenty elliptical sections shape the skull, cheekbones, nose, jaw and throat. The neck blends between chest and head joints. | Front, side, reverse and upper silhouette. Check the jaw against the collar and the crown under the band. |
| Balaclava | Fitted knit with raised panel seams, reinforced mouth and nose panel, three rows of vents and a curved chin seam. An equipped mask suppresses the mouth reinforcement. | Front and side against the original face, then with a Sluice Mask. |
| Default goggles | Double-curved amber lens in a rubber frame, nose bridge, forehead and cheek seals, wraparound strap, temple hinges and pins. The studio removes textile speckle on glass and uses a smoother specular response under its lights. | Front and three-quarter view, then replacement glasses, night optics and full visor. |
| Default communications headset | Padded band with piping and keepers, two cushioned ear cups with domed shells, pivoting yokes, vent slots, curved microphone boom and foam tip. The boom moves outboard around a face filter. | Side and rear, then alternate ear gear, helmet mounts and masks. |

`client/render/people.js` routes the local character through this mesh, removes duplicate raised goggles and uses a small aerial mount instead of a second Signals ear cup. `client/render/studio.js` adjusts the glass material in kit inspection. The live shader, lighting, body shadow flags, skeleton, movement and hit detection stay unchanged. There are no baked cast shadows or extra character draw calls.

The stock wardrobe with Line carbine went from 16,409 vertices and 23,956 triangles to 22,352 vertices and 33,076 triangles. Empty equipment went from 12,121 vertices and 21,348 triangles to 18,064 vertices and 30,468 triangles. Counts use `kitLook` and `newWardrobe`. Frame rate on mobile hardware was not measured.

#### Evidence

`Kestrel-Line-Operator-Head.jpg` pairs the recovery build on the left with the new local operator on the right. Both use the same default wardrobe and Line carbine. The upper pairs are crops of kit inspection with the same lights and a neutral gray background. The lower pairs are native-resolution crops of the live game renderer. At regular playing distance the change is subtle because the head occupies only a few pixels. The close inspection shows the largest difference.

- Studio renders use 576 × 720 with camera zoom 4.1, position (0, 1.823, 6) looking at (0, 1.737, 0). The first pair uses yaw −0.87 and the second −1.55 radians. Other checks include rear, opposite side, full figure and Signals helmet.
- Resort renders use 1152 × 648 at (90.5, 125.7), aim 1.07, clear weather, day 201, 13:00. The first view uses normal camera distance. The second uses 0.25 distance and moves the focus 0.98 m along negative Y to keep the head in frame. This is an inspection setting.
- Raw capture pairs use `kitOld` and `kitFinal` with suffixes `side.webp`, `face.webp`, `operator-201.webp` and `operatorD-201.webp`. `personCheck.py`, `peopleCam.py` and `kitSheet.cjs` are the working capture and layout scripts. The comparison uses matching crops without retouching.

#### Checks

Nine suites passed from the game directory with `node test/<name>.mjs`.

- `operatorHead` covers 12 loadouts, geometry and index bounds, finite data, unit normals, normalized weights, a blended neck and correct substitution of stock gear. It passed again after moving the microphone away from equipped filters.
- `people`, `equipmentArt`, `supplyArt`, `outfit`, `tailor`, `armoryArt`, `weaponFinish` and `names` passed, including character cache behavior, 20 equipment loadouts, 45 garments, 60 weapons and equipment combinations.
- `peopleBaseline.mjs` compared 25 remote and NPC outputs against the vehicle build with deep equality. Scav, contractor, guard, boss and remote player were identical across five helmet states.
- All four new Resort views returned WebGL error 0 with finite geometry. `kitBareoperator-201.webp` and `kitBareoperatorD-201.webp` show empty equipment. The six armed inspection views and eleven additional empty-hand and substitution checks also returned WebGL error 0. Checked Breaker, Signals, Cotton Liner, Switchyard, Yard Monitor, Sluice Mask, Fitter Goggles, Snowblind Twin and a combined loadout.
- The first Sluice Mask check showed the microphone disappearing into the filter. Rechecked the revised boom in `kitFixmask.webp` and `kitFixfilter.webp` with the Sluice Mask and Ash Filter, both WebGL error 0. Replacement wearables and existing helmet shells still show their original angular geometry.


## First release group • set 3 of 3 • Line Carbine

35 of 1,660 original IDs reviewed, 1,625 still pending. Supplemental equipment records live in tools/wornRebuilds.mjs. Reference 5a69047 uses the same weapon models as 9c3487f. The comparison excludes the concurrent head change. Prepare a graphics-only release from main. The Blackpine bunkhouse will begin the next group.

### Line Carbine and three magazines

Four work IDs have individual geometry in `game/client/render/lineCarbine.js`. The common router is `game/client/ui/fieldModels.js`. No items, rarity tables, simulation, people, network or material shaders changed.

| Order | Work ID | Visible changes |
|---|---|---|
| 882 | pickup/carbine-line/weaponmesh | Rounded walnut stock with cheek swell and narrow wrist, checkered grip, open guard, blued receiver with asymmetric hardware, split handguard, stepped muzzle and sights |
| 1193 | pickup/mag-carbine-line/weaponmesh | Short formed steel body with restrained bend, pressed ribs, witness holes and angled heel |
| 1148 | pickup/long-carbine-line/weaponmesh | Longer brown polymer shell with curved spine, molded horizontal ribs and contrasting heel line |
| 1383 | pickup/reserve-carbine-line/weaponmesh | Round olive drum, distinct feed tower, concentric lips, radial stiffening ribs and slotted hub |

The standard, extended and drum magazines each use the same geometry as loose loot and when installed. All travel with reload bone 14. Stock changes remove the original walnut butt. The barrel tip and hand anchor remain at 434 and 152 illustration units. Illumination and shadows come from existing renderers. No new shadow textures. Static inventory atlas artwork remains separate.

#### Review

The comparison file is `Kestrel-Line-Line-Carbine.jpg`. Native armory inspection uses 1660 × 730 at yaw 0.38, pitch 0.32. Loose profiles use the native rasterizer with identical angles. The kit viewer uses two close angles and the same outfit in each pair. Direct WebGL captures use Resort, clear skies, day 201 at 13:00, 1152 × 648. The operator stands at (88.5, 125.7), with the rifle at (90.5, 125) and three spare magazines in a line. Matched crops use 1× and 0.19 camera distance. The game scales up dropped magazines for visibility. At normal zoom, the weapon occupies a few dozen pixels. The new shapes read most clearly in inspection. Standard held face count increased from 943 to 1232, and the inspected model from 2441 to 2816. No frame-rate claim.

#### Tests

All commands were run from the game directory.

- `node test/lineCarbine.mjs` passed. Reload bone assignment, muzzle alignment, stock and suppressor swaps, all three magazine forms, empty state, held and floor meshes.
- `node test/benchArt.mjs` passed. 96 part models and 4874 gun and part combinations.
- `node test/armoryArt.mjs` passed. 10 variants, five specialist parts and 60 equipped models.
- `node test/weaponFinish.mjs` passed. 60 guns, 96 attachments, 135 magazines, 4874 fits and the drop message.

#### Selection evidence

`server/profiles.js` gives every new profile this primary and two 20-round spare magazines. It also places a Mk3 pistol and Rattle SMG in the stash. `server/incidents.js` chooses the Line as one of three possible shipment guns. `server/loot.js` makes it the second most heavily weighted scavenger primary at grade zero. The asset inventory counts each of these as one item ID, which measures catalog size only.

The recommended next five are #883 carbine-marker, #1473 smg-cutter, #1466 shotgun-drover, #1346 pistol-mk3 and #1477 smg-rattle. The first three appear in all three random primary pools. The last two have guaranteed stash placement in addition to scavenger use. #1467 shotgun-farm leads scavenger draws alone. This is a prioritization estimate without live player telemetry.

#### Weapon registry

All 60 weapon IDs in `shared/items/registry.js` are shown below. Each percentage is the listed weapon weight divided by the sum of its column in `server/loot.js` for grade-zero random primary draws. Column headings include total weight. A dash means no entry in that pool. Bosses, special assignments, higher grades, caches and player choices are excluded.

| Weapon ID | scav 124.5 | contractor 141 | guard 126 |
|---|---:|---:|---:|
| carbine-basin | – | – | 3.97% |
| carbine-larch | – | – | – |
| carbine-line | 16.06% | 7.09% | – |
| carbine-marker | 2.01% | 14.89% | 26.98% |
| carbine-rime | 3.21% | – | – |
| carbine-rook | – | 3.55% | – |
| carbine-slate | – | – | – |
| carbine-spruce | – | – | – |
| carbine-summit | – | 3.55% | – |
| carbine-switch | – | 5.67% | – |
| carbine-talus | 0.80% | – | 3.97% |
| pistol-adler | – | – | – |
| pistol-brno | – | – | – |
| pistol-crane | – | – | – |
| pistol-fjord | – | – | – |
| pistol-gilt | – | – | – |
| pistol-jade | – | – | – |
| pistol-mk3 | 14.46% | – | – |
| pistol-union | – | – | – |
| pistol-volna | – | – | – |
| pistol-zarya | – | – | – |
| revolver-bison | – | – | – |
| revolver-marshal | – | – | – |
| revolver-torch | – | – | – |
| revolver-wren | – | – | – |
| rifle-anvil | – | – | 2.38% |
| rifle-ash | – | – | 1.59% |
| rifle-breakwater | – | – | – |
| rifle-cirque | – | 1.42% | – |
| rifle-drift | – | 9.93% | 12.70% |
| rifle-hail | – | – | 2.38% |
| rifle-heron | – | – | – |
| rifle-kestrel | 1.61% | 10.64% | 6.35% |
| rifle-pike | – | – | – |
| rifle-rampart | – | 2.13% | – |
| rifle-registrar | – | – | – |
| rifle-signal | – | 3.55% | – |
| rifle-sleet | – | 1.42% | – |
| rifle-spire | – | – | 1.59% |
| shotgun-alder | 5.62% | – | – |
| shotgun-bell | – | 4.26% | – |
| shotgun-boar | 2.41% | – | – |
| shotgun-cairn | – | – | – |
| shotgun-drover | 7.23% | 9.22% | 15.87% |
| shotgun-farm | 17.67% | – | – |
| shotgun-heath | – | – | – |
| shotgun-patrol | – | – | – |
| shotgun-stub | – | – | – |
| shotgun-twin | – | – | – |
| shotgun-weir | – | 2.13% | – |
| smg-cutter | 3.21% | 14.18% | 22.22% |
| smg-dart | – | – | – |
| smg-kite | – | 2.84% | – |
| smg-pipit | 5.62% | – | – |
| smg-rattle | 14.46% | – | – |
| smg-shrew | 2.41% | – | – |
| smg-spur | 3.21% | – | – |
| smg-swift | – | 3.55% | – |
| smg-tug | – | – | – |
| smg-wasp | – | – | – |


## Calendar coordination • Independent validation

The owner authorized a separate calendar upload after validation, independent of the 1,625 unreviewed original assets. This preview retains 35 original IDs and the extra operator and equipped components. The calendar is outside the three-set graphics count.

The annual climate history uses five simulated minutes per step. The sky and ground sample the same front and precipitation curve. History stores the initial snowpack and meltwater of each interval. Pack growth is restricted to its snowy portion. Annual harmonics and a per-region storm key prevent a fresh raid from resetting wind, rainfall or lightning. Snow exposure incidents remain local raid events. Field temperature, dawn and dusk respond to the same shared clock. Seven outdoor profiles use a fictional northern climate. Dark maps and practice keep their own lighting.

Passed day, weather, year and regionalYear in isolation. The regional test checks 735,840 intervals and 61,320 fresh and ongoing raid comparisons over the year, including New Year late arrivals and reconnects. The Relay reference view at 127.5,64.8 on days 14,117,201 and 269 at 13:00 retained spring snow and showed bare ground by July. Full integrated release checks are pending. Keep this out of the v2.04 release and stage separately after that build.


## Snowpack on roofs • Calendar preview

Roof caps and icicles at Relay and Resort now recede separately. A deterministic rank for each intact mesh controls its draw range, with the same geometry in the camera and shadow passes. Rooftop caps generally form before long icicles. The former single 39% threshold no longer toggles every icicle on the map. The roofSnow test verifies 87 distinct combined index counts at Resort and 88 at Relay over 101 snow-cover samples. The calendar stays separate from v2.04. Test the full combined build against current main before the independent release.


## Second graphics release group • Set 1 of 3 • Blackpine

The first three sets shipped in v2.04 through #114. Production showed v2.04 5b13 after the Pages deployment on c679f97. Calendar validation continues separately against that release. This building set is pending the next three-set release. Keep the old #111 loader out of main. Apply just the changed architecture files, test and queue to the latest published game.

37 of 1,660 original work IDs rebuilt and inspected, 1,623 remain. The isolated comparison baseline is 5a69047. The combined preview also passed the architecture, blackpineBunk, names, raidAssets, raidInteriors and roofSnow checks. Continue with the operator clothing and the next high-use weapons, then the next Blackpine pairing. Retain stable IDs and supplemental worn records.

### Blackpine · Planting Crew bunkhouse

The two inventory entries share one building. This review covers the street elevation and roof. Neither room contents nor any other Blackpine building are included.

| Order | Original work ID | Model and materials |
| --- | --- | --- |
| 429 | `street-elevation/blackpine/bunk/architecture` | Cedar lap courses, corner posts, foundation band, pine-green canopies and mounting hardware, cream sill caps, recessed divided glazing, louvred gables and a Planting Crew plaque. Cladding stops at each opening on the two live floor grids. Ground glass and moving doors stay with gameplay. |
| 582 | `roof/blackpine-7/roofs` | Two pitched slate planes, physical tile lips registered to the world material grid, ridge caps, rakes, gutter outlets and downpipes. Four shed dormers have zinc standing seams, cedar cheeks and flashing. A two-pot brick stack has stretcher bond, flashing and rain caps. |

The model is selected by the map and zone name. The original 18 × 15 plan at (193, 90, 0) occupies all 270 tiles assigned to shelter 7. Two storeys place the eave at 4.5 m. The existing renderer lights the geometry, casts shadows, weathers the slate and lifts the entire envelope with its shelter. No baked shadows, fixed snow, gameplay, collision, sight, climate, common shader or queue changes.

#### Integration

- `game/client/render/architecture.js` routes only Blackpine's bunk zone to its purpose-built model.
- `game/client/render/blackpineBunk.js` contains both assets.
- `game/test/blackpineBunk.mjs` checks shelter footprint, unmodified wall grids, finite attributes, roof height, door clearances and glazing by raycasting through the mesh.

#### Comparison

The side-by-side proof is Kestrel-Line-Blackpine-Bunk.jpg (1,898 × 2,196). The comparison uses the recovered build and an isolated copy with the three files above. All frames are live WebGL at 1152 × 648 on day 201, July 21 at 13:00, in clear weather. Both columns use the same poses, crops and lighting. Exterior close-ups use the game's map inspector. It provides a view of the full shell, without a player visibility aperture.

| View | Camera |
| --- | --- |
| Both assets during play | Player (205.5, 105.45), north, game zoom 1.0 |
| 429 · East entrance | Inspector target (210.96, 97.05), height 3.13, distance 11.25, tilt 0.288, azimuth 1.78 radians |
| 582 · South slope | Inspector target (203.77, 101.4), height 6.1, distance 13.2, tilt 0.764, azimuth −0.39 radians |
| Interior | Player (202.5, 101.5), north, game zoom 1.0 |

During play the existing visibility shader can hide much of the decorative lower storey and the door awnings near the player, exposing the original collision wall. This remains visible on the south approach in both builds. Looking through windows and entering the building retain the existing cutaway behavior.

#### Checks

- The test scripts blackpineBunk.mjs, architecture.mjs, raidAssets.mjs, raidInteriors.mjs and names.mjs all passed.
- All eight captures returned zero GL errors, with finite geometry attributes. The two decoded interior frames at the tested camera were pixel-identical (RMSE 0).
- The targeted mesh test casts 96 rays through eight door cells, 24 through ground window openings and 20 onto upper panes. The four entrances remain clear and all ten upper windows meet their floor-plan positions.
- A separate edge check found zero open side seams between tiles in the final slate mesh.
- The model contributes 26,896 triangles before the lettering panel, up from 8,412. The plaque adds one mesh. No device performance benchmark was run.

#### Remaining Blackpine pairs

The original inventory sorts roof IDs alphabetically, so the next elevations do not correspond to consecutively numbered roofs. Each association below was verified against both the in-game shelter index and matching queue coordinates. None of these entries were edited or marked complete.

| Elevation | Roof | Building | Ground origin |
| ---: | ---: | --- | --- |
| 430 | 584 | Trapper’s Cabin | 21, 103 |
| 431 | 576 | Lodge | 45, 125 |
| 432 | 573 | Saw Hall | 161, 22 |
| 433 | 583 | Tree Nursery | 144, 93 |
| 434 | 575 | Canoe Hire | 61, 110 |
| 435 | 580 | Mill Payroll | 173, 45 |
| 436 | 577 | Ranger House | 24, 24 |
| 437 | 579 | Helitack Base | 48, 45 |
| 438 | 574 | Seed Bank | 168, 109 |
| 439 | 578 | Trail Garage | 200, 39 |
| 440 | 581 | Fire Watch | 17, 50 |


## Calendar correction • Lodge roof thaw

A four-season WebGL check at Resort caught a load error missed by testing the base roof model in isolation. The facade pass builds a separate gable. The gable now uses the same continuous snow shader as other roofs, avoiding the solid white duplicate panel. Each icicle has its own exposure threshold, with full index ranges for both camera and shadow passes. The extended roofSnow regression checks the final shell after the architecture pass on every map, including four alpine lodge roofs. The isolated candidate for v2.05 is game-2de49dff77, based on v2.04 (c679f97) and excludes the Blackpine change. Check the latest main and release PR before publishing.

After the calendar release, the pending graphics change relative to v2.05 is the bunkhouse, its test and two review entries. Keep the v2.05 version label from main and increase for the next release. Do not use the draft loader. Original queue progress remains 37 of 1,660 with 1,623 outstanding. The next group has one of three sets staged.


## Spare magazine scale check after dc2175d

Loose magazines now use their host weapon's world scale, with a 16–32 cm readability range. The Line Carbine's 20, 30 and 40 round pickups previously spanned 59 cm each. They now span 16, 23 and 27 cm. All three are visible at 1× with the existing pickup glow. Lighting, loot and interaction rules remain in place. Kestrel-Line-Magazine-Scale.jpg compares Resort at (88.5,125.7) on day 201 at 13:00 in clear weather, aim 0.18, with detail centered on (90.5,125.22) at 19% camera distance. WebGL reported zero errors. The looseMagazines test checks 135 entries. Also checked equipmentArt, raidRendering and lineCarbine. This scale correction earns no new art reviews or batch credit. Still 37 of 1,660, with the Blackpine bunk as the first set since v2.05.


## Starting uniform • second set since v2.05

37 original IDs reviewed. Three extra equipped pieces recorded independently in tools/wornRebuilds.mjs. The pickup entries still need their own review. See Kestrel-Line-Operator-Clothing.jpg.
| Equipment | Geometry and finish | Checks |
| --- | --- | --- |
| `coat-issue` · Issue Jacket | Fitted chest, waist, seat, shoulder yoke, folded collar, seam binding, zipper and pull, chest pockets, fabric belt and buckle. Sleeves follow the actual shoulder, elbow and wrist targets of the held item. Reinforced shoulder caps, sleeve markings and elbow folds replace the bulbous shoulder pieces. | Full, chest, rear and Scout rig inspection. Front pockets and zipper are omitted beneath a rig. |
| `legs-issue` · Issue Trousers | Shaped thighs and calves, gathered ankle folds, side seams, cargo pockets with overlapping flaps, pull tabs, three raised ribs per padded knee and gaiter bands. Pelvis, knee and shin weights keep the fabric attached in motion. | Full, legs and rear inspection. Checked standing, moving, crouched and prone vertex transforms. |
| `feet-issue` · Issue Boots | Asymmetric toe, heel counter, tongue, ankle collar, front scuff panel, lace hooks, five crossed pairs of laces, welt and nine sole lugs per boot. Nominal outsole length 270 mm in bind space. The sole follows the foot and the uppers blend into the shin. | Shoe inspection. An equipped substitute such as Canvas Walkers retains its own shape and colors. |

The render changes are in `client/render/operatorClothing.js` and `client/render/people.js`. Each garment is selected independently. The default jacket and trousers use Issue green dyes #4a665d and #3a4d46. The boot upper starts at #36302c. The existing lighting and fabric shaders supply the print, weave, dirt and cast shadows. The inspection body remains one skinned mesh, with no new passes or texture files. The operator head, hand targets, firearm, hit detection, walking cycle and joint layout are unchanged.

## Bind-pose mesh counts

| Loadout | Vertices before | Vertices after | Triangles before | Triangles after |
| --- | ---: | ---: | ---: | ---: |
| Empty equipment | 18,064 | 18,628 | 30,468 | 27,464 |
| Line Carbine | 23,558 | 23,962 | 33,704 | 30,380 |
| Line Carbine and Scout rig | 25,091 | 26,914 | 35,288 | 35,212 |

The Line Carbine model has 1.7% more vertices and 9.9% fewer triangles. Its muzzle offset remained 0.8498156682. Counts are from `shape(kitLook(profile),true)` with `newWardrobe()`. These are mesh measurements. Phone frame rate was not measured.

## Tests

All eight targeted tests passed via Node in `operatorWear/game`. The new `test/operatorClothing.mjs` checks dye and geometry independence, individual replacements, mixed outfits, empty equipment, sidearm, rifle and rig loadouts, finite data, joint weights, normals, index bounds, expected bones, shadow flags and deformed vertex positions in four poses. Existing `operatorHead`, `people`, `equipmentArt`, `supplyArt`, `tailor`, `outfit` and `names` also passed. Separately, `operatorCompare.mjs` compared the two builds. Contractor, scav, guard, remote player, a full alternative outfit and the fallback with no wardrobe were identical in deep comparisons.

Each matched pair rendered with zero WebGL errors. The collar remains bright under studio lighting. The change is subtle at normal zoom. The shirt, trousers and boots are most visible in close inspection.


## Five field weapons • third set since v2.05

42 of 1,660 original IDs reviewed. Five more equipped models recorded separately. Magazine art is pending independent review. The five newly reviewed weapons and the Line Carbine were the six most common weapon bodies in a 2,048 raid opening sample with maps weighted equally. This estimates availability, including NPC kit and searchable contents. Player use is unknown.

| Order | Work ID | Main changes | Held faces before → after |
|---|---|---|---:|
| 883 | pickup/carbine-marker/weaponmesh | Adjustable olive stock, cutaway brace, removable carry bridge, ventilated two-piece handguard, formed magazine | 1138 → 1148 |
| 1473 | pickup/smg-cutter/weaponmesh | Sliding twin rails, turned receiver, side charging lever, hooded sight and ribbed foregrip | 847 → 750 |
| 1466 | pickup/shotgun-drover/weaponmesh | Rounded walnut comb, curved wrist, separate barrel and under-barrel tube, ribbed fore-end, elevated sight rib | 657 → 979 |
| 1346 | pickup/pistol-mk3/weaponmesh | Stainless slide, serrations, open guard, walnut scales, checkering and brass medallion | 518 → 536 |
| 1477 | pickup/smg-rattle/weaponmesh | Open wire and wood stock, oxidized sheet metal, stamped lower body, hardwood grip and open cage | 923 → 672 |
## Review

`Kestrel-Line-Field-Weapons.jpg` shows both versions under matching cameras. Each of the five weapons has a native inspection render at 1660 × 730 with yaw 0.38 and pitch 0.32, plus a kit-viewer WebGL capture at 576 × 720. Inspection side and reverse angles were checked separately. The Resort WebGL captures use the game camera at normal distance and a matched detail view at 0.19 distance. The scene is clear at day 201, 13:00 with 1152 × 648 captures and the operator carrying a Marker at (87.66, 125.52). Top row pickups are Marker (89.263, 124.15) and Cutter (90.713, 124.15). Middle row has Drover (89.2886, 125) and Vessel (90.7386, 125). Bottom row has Rattle (89.3142, 125.85).

The common equipped pose reaches the muzzle on the two short SMGs in both versions. This batch kept the character rig and weapon lengths unchanged. Existing pickup scaling exaggerates smaller guns compared with their equipped size. Standard issue magazines share geometry with their matching loose models. The extended and reserve versions keep their existing silhouettes. No separate magazine IDs are counted. Fine details are easiest to see on the armory turntable.

## Tests

- `node test/fieldArms.mjs` passed for five distinct models, 17 magazine and empty states, held rig length, magazine bone, fitted attachments, loose and dropped meshes.
- `node test/benchArt.mjs` passed 96 distinct parts and 4,874 combinations.
- `node test/armoryArt.mjs` passed ten variants, five specialist attachments and 60 equipped models.
- `node test/weaponFinish.mjs` passed 60 guns, 96 attachments, 135 magazines and 4,874 fits, including the drop message.
- `node test/lineCarbine.mjs` passed the preceding four assets' regression checks.


## Evidence for asset order

From the current game folder run node tools/raidInventory.mjs --usage to export the stable queue with estimates of instances per opening raid. This is an offline tool and earns no review credit. All 1,660 original entries retained. People and worn equipment come first, then weapons and fittings, then buildings. All remaining entries are ordered by estimated frequency, with the original index breaking ties. Review both the held or worn item and the loose pickup separately. Pair a building with its own roof.

The baseline sample had 2,048 server-generated opening raids across eight equally weighted maps, with 37,082 NPCs. Two runs agreed on all five counts for every one of 867 items. It counts stacks in the open, potential fully searched contents, and starting NPC kit including carried and installed items. No players, quest bias, reinforcement waves or later loot. Regenerate after spawn or loot changes. The first three worn items were Signals Helmet, Day Pack and Scout Carrier. The six leading guns were Marker, Cutter, Line, Vessel, Drover and Rattle.

Terrain uses cells and props use placements. The tree and rock snapshot was measured by calling plantCounts() from tools/plantCounts.mjs in an isolated browser on dc2175d. Refresh the snapshot after map or scatter changes. These counts include distant scenery. Assembly sites are hand counted. Material counts cover tagged base materials only. Named textures with no tags still need review. No player telemetry or visibility data is assumed. Retain all 90 zero estimates and all one-offs.


## Cutter and Rattle support grip correction

Follow-up for #1473 `pickup/smg-cutter/weaponmesh` and #1477 `pickup/smg-rattle/weaponmesh`. No additional asset IDs. The reference matches the combined game at 4693b2c.

Only `game/client/render/people.js` and `game/test/smgGrip.mjs` differ from that combined reference. Both worker and runtime animation use the new wrist targets. The support wrist moves rearward by 11.9 cm on the Cutter and 12.9 cm on the Rattle, and down by 1.3 cm. Four curved fingers and a thumb now follow the handguard. The existing left forearm bone drives the support hand, including when the reload animation takes it away from the gun. Right hand, gun anchor, muzzle, game rules, camera, ballistic data, and other weapons remain unchanged.

`Kestrel-Line-SMG-Grip.jpg` compares both sides of both equipped weapons under the same studio lighting and default wardrobe. The two poses use the native kit viewer at yaw 0.12 and 3.025 radians, with camera zoom 2.74 and 2.87. Each source is 576 × 720, cropped to the same 576 × 400 window. Four reference and four revised captures returned WebGL error code 0. The preceding five-gun sheet shows the original hand pose.

Passed `node test/smgGrip.mjs`, `node test/people.mjs`, `node test/operatorClothing.mjs`, `node test/fieldArms.mjs`, and `node test/operatorHead.mjs`. The targeted check verifies palm placement at rest, aim, inspection and after the magazine seats, plus finite reload animation transforms. Support skin stays at least 4 cm behind each muzzle in those tested poses. A separate comparison against the combined reference confirmed unchanged tip positions on all 60 weapons and byte-identical operator skin buffers on the other 58 for the same look. The refined left hand adds about 1,025 vertices per equipped operator using these two SMGs. The fingers remain fixed relative to the forearm during actions.


## First set for v2.07 • 46 of 1,660 original reviews with 1,614 remaining

The release candidate for v2.06 uses the preceding 42 reviews. These four are separate.

### Blackpine · Trapper’s Cabin and Lodge

Four original inventory entries were rebuilt against the roof-season revision dc2175d. These buildings each appear once. Their live shelter IDs and footprint origins agree with the inventory, including the nonconsecutive roof numbers.

| Order | Original work ID | Building and model |
| --- | --- | --- |
| 430 | `street-elevation/blackpine/hides/architecture` | Trapper’s Cabin, shelter 9 at (21, 103). Interleaved round log courses with cut ends, separate loft glazing, loft trim, shutter straps, straight steel entrance hoods and knee braces. |
| 584 | `roof/blackpine-9/roofs` | A steep slate gable spanning 17 × 11 cells. Projecting rafter tails, metal rake caps, snow stops, gutters, a tapered fieldstone hearth stack with sloping flashing and a capped spark screen. |
| 431 | `street-elevation/blackpine/lodge/architecture` | Lodge, shelter 12 at (45, 125). Vertical timber boards and battens, contrasting painted trim, stone plinth, deep casings, gutter outlets and cantilevered gabled entry trusses. |
| 576 | `roof/blackpine-12/roofs` | A low 16 × 11 hipped slate roof with lapped corners, folded caps, a raised glazed clerestory with its own hip roof, twin exhaust flues and copper trim. |

Only these two Blackpine zones use the new routes in `game/client/render/architecture.js`. Their separate designs live in `trappersCabin.js` and `blackpineLodge.js`. `blackpineJoinery.js` supplies shared construction methods for the live openings, wall coordinates, weather-compatible slate and seasonal eave ice. Both designs retain the existing lighting, shadow maps, sight mask and shelter cutaway. No gameplay, inventory, shader or climate files were changed.

### Matched views

The left column uses roofFinish and the right uses cabinWork. Each build used one persistent WebGL renderer at 960 × 540, day 201 at 13:00 in clear weather. Inspector views use a 48 m far plane on both sides to limit distant forest rendering. Gameplay views use the existing 1× camera and north-facing actor. Cropping and resizing match across each row.

| View | Trapper’s Cabin | Lodge |
| --- | --- | --- |
| Gameplay, player x/y | 32.25, 114.5 | 56.35, 136.5 |
| East entrance target x/y, height, camera distance, tilt and azimuth in radians | 37.5, 108.6, 2.45, 13.2, 0.34, 1.332 | 60.45, 130.35, 2.43, 12.4, 0.326, 1.581 |
| Roof target x/y, height, camera distance, tilt and azimuth in radians | 29.5, 109.3, 3.5, 16.25, 0.923, −0.255 | 53, 131.6, 3.28, 16, 0.915, 0.284 |
| Interior, player x/y | 30.5, 110.5 | 54.5, 132.5 |

### Checks and scope

- `game/test/blackpineCabins.mjs` checks 363 shelter and roof cells, 16 open door cells and 14 ground-level glass cells. It casts through the models and compares the wall grids before and after construction. An initial test found a pinhole along a lodge hip joint. A 2 cm lap under the cap resolved it.
- The existing roof controller exposes 31 stages of ice on the cabin and 28 on the lodge over 101 sampled cover values. Both start empty and end with their complete ice geometry. The slate uses the current weather shader.
- Dry geometry rose from 4,124 to 20,960 triangles for the cabin and from 3,892 to 12,288 for the lodge. The additional meshes serve the actual forms, including the round logs, loft glass and clerestory. No hardware performance benchmark was run.
- Seven test suites passed, including blackpineCabins, roofSnow, architecture, blackpineBunk, raidAssets, raidInteriors and names. Separate checks found no inverted or zero-area dry faces, and both gameplay and interior player positions are walkable.
- Both proof boards are 1,698 × 1,976 pixels. The files are Kestrel-Line-Blackpine-Cabin.jpg and Kestrel-Line-Blackpine-Lodge.jpg. All 16 source frames returned zero GL errors. The cabin interior matched pixel for pixel. The lodge interior retained its layout with a small pixel difference (normalized RMSE 0.00285).
- The live sight mask continues to remove nearby sections of eave and low cladding during play. The map inspector shows the complete exterior with the natural foreground trees retained.


## Patrol equipment • second set for v2.07

49 of 1,660 original reviews, 1,611 remaining. The reference is 22292a6. Worn models recorded separately. Verified the merged pose retains the short SMG hand correction.

| Work ID and equipment | Mean per raid | Model changes |
| --- | ---: | --- |
| 982 · `pickup/helm-signals/drops` · Signals Helmet | 4.868 | Olive composite shell with a variable skirt over the ears, turned rubber rim, cover straps, rail slots, studs, contoured front mount, crown ID strip and spring-foot radio aerial. The worn chin straps follow the jaw. On the floor the straps are tucked away and the rim tilts down to contact the ground. |
| 856 · `pickup/bag-day/drops` · Day Pack | 4.864 | Tapered canvas main compartment, gusseted front pocket, sewn edge, bellows side pockets, compression belts, buckles, zipper pulls, twin amber chevrons and grab handle. The shoulder harness routes around the wearer and the back moves 47 mm outward to clear armor. The harness folds behind the dropped pack. |
| 1456 · `pickup/rig-scout/drops` · Scout Carrier | 3.833 | Curved front and rear plates with angled upper corners, padded yoke, side closures, woven rows, three separate magazine pockets with elastic loops, radio, aerial and shoulder cable. The open sides compress for the dropped pose. |

### Integration

`client/render/patrolKit.js` builds one indexed mesh for each pickup and reuses its shapes in the head or chest region of the existing character mesh. `client/render/drops.js` routes the three ground items to physical meshes with per-surface roughness, lighting and the existing shadow pass. `client/render/surfacePatrol.js` adds one shader variant shared only by these three drops. It samples the pre-existing canvas, webbing and weathered-metal atlas in local coordinates. Wear along binding edges, soil on the lower panels, helmet abrasion and fibre relief vary the color, roughness and surface normal before lighting. The equipped models use lighter dye variation. No new image downloads are required. `client/render/people.js` attaches these exact IDs to the head and chest bones and bypasses the legacy shapes on affected players and NPCs. Hands and weapon placement are untouched. The inventory icons retain the original art.

| ID | Floor vertices / triangles | Worn vertices / triangles | Floor footprint in map units |
| --- | ---: | ---: | ---: |
| `helm-signals` | 2,036 / 2,916 | 2,162 / 3,076 | 0.586 × 0.570 |
| `bag-day` | 1,917 / 2,986 | 2,169 / 3,442 | 0.658 × 0.877 |
| `rig-scout` | 3,518 / 5,500 | 3,518 / 5,500 | 0.694 × 0.842 |

For the local operator with the three pieces and Line Carbine the complete mesh grew from 29,379 vertices and 38,192 triangles to 30,472 vertices and 40,610 triangles. The default outfit remained 23,962 vertices and 30,380 triangles. The wearable geometry is cached and copied into the body during dressing. No per-frame mesh generation or additional draws. Phone frame rate has not been measured.

### Verification

Eight suites passed from the game directory using Node. `test/patrolKit.mjs` checks exact ID routing, position and normal validity, indices, roughness variation, floor bounds, pickup reuse, dynamic shadow flags, head and chest binding, a complete player and guard loadout, and separation of the new material from the standard pickup shader. The existing operatorHead, operatorClothing, people, equipmentArt, supplyArt, outfit and names suites passed. An independent comparison in `patrolNumbers.mjs` found identical default and unrelated equipment arrays and no muzzle position change across six loadouts.

### Matched captures

`Kestrel-Line-Patrol-Kit.jpg` shows the prior build on the left and new build on the right. Scripts in the working directory ran against each isolated build.

- `patrolStudio.py` uses the game kit renderer, default wardrobe and Line Carbine. The camera is at (0, h + 0.77, 6) looking at (0, h, 0), on a 576 × 720 target. Individual yaw, zoom and h are −0.89, 3.32, 1.717 for the helmet, 1.036, 2.13, 1.267 for the pack, and −1.037, 2.08, 1.235 for the vest. Two additional views show the three pieces together from the front and rear. Prefixes are `patrolOld` and `patrolUsed`.
- `patrolMap.py` uses the Resort map, 1152 × 648, day 201 at 13:00, clear weather, standing player at (87.66, 125.52), aim 0.18, with all three pieces and the same carbine. Drops are at Y 124.5, from left to right X 89.27 for Signals, 90.52 for Day Pack, 91.8 for Scout. Captures use normal distance, 0.16 distance focused on (90.52, 124.54) for drops, and 0.21 distance focused on (87.66, 124.83) for worn kit. The two detail distances are inspection settings. Map prefixes are `patrolStart` and `patrolUsed`.
- The board uses `patrolWeathered.cjs`. Inspection crops are uniformly scaled to match the 700 px wide map crops. The field views are at native capture resolution. WebGL returned zero errors for all five kit views and three field views in both builds. Both map checks returned 999 scene meshes and 120 distinct position arrays without invalid attributes.

The first mesh pass looked too clean alongside the previous raised inventory pictures. After comparing both versions on the same grass, the final drop material adds rubbed paint, a mottled canvas surface and visible dirt along the lower seams. At the regular playing camera the outlines and color changes stand out more than the weave and clasp details. The helmet aerial, straps and pockets use simplified profiles and the cloth uses fixed geometry.


## Fittings • third set for v2.07

54 of 1,660 original IDs rebuilt, 1,606 remaining. The reference is 0c27ce3. The installed and dropped parts are recorded separately. The loose scale correction below follows the original five model comparisons.

| Order | Work ID | Per raid | Carried | Installed | Container | Main changes |
|---|---|---:|---:|---:|---:|---|
| 1194 | pickup/mag-carbine-marker/weaponmesh | 6.717285 | 9,125 | 4,632 | 0 | Olive moulded shell with stepped grip ribs, collar and recessed follower |
| 1226 | pickup/mag-smg-cutter/weaponmesh | 5.171875 | 7,002 | 3,590 | 0 | Curved steel with twin drawn channels, folded feed lips and six witness holes |
| 1285 | pickup/mod-reflex/weaponmesh | 4.319336 | 0 | 8,747 | 99 | Sloped housing, separate inner gasket, coated lens on both sides, rear dot, dial and switches |
| 1216 | pickup/mag-rifle-drift/weaponmesh | 3.945801 | 5,374 | 2,707 | 0 | Reddish composite body with swept ribs, rolled steel collar and raked base |
| 1219 | pickup/mag-rifle-kestrel/weaponmesh | 3.783203 | 5,134 | 2,614 | 0 | Tapered short steel box with pressed panels and a folded floorplate |

`game/client/render/issueFittings.js` contains five individual mesh builders. `game/client/ui/fieldModels.js` routes them through the same installation and rendering code. `game/client/render/fieldArms.js` relinquishes the simpler standard Marker and Cutter magazines. No people, drops, shader, item definitions, scale constants or simulation files changed. Lighting supplies the shadows. All standard magazine surfaces move on the original reload bone. Extended and reserve geometry remains unchanged. The witness holes have a fixed appearance and reveal no ammunition state.
### Geometry cost

Triangle counts below come from the renderer, isolated to each fitted part on the held gun and measured from the complete indexed mesh of each loose drop. These are geometry counts, not frame timings. Held models have fewer sections and omit witness-hole detail. Parts continue to use the existing batched weapon and pickup meshes.

| Part | Held before → after | Loose drop before → after |
|---|---:|---:|
| Marker | 384 → 468 | 3,380 → 4,244 |
| Cutter | 264 → 336 | 3,620 → 3,732 |
| Reflex | 340 → 524 | 3,252 → 5,736 |
| Drift | 396 → 448 | 2,360 → 4,404 |
| Kestrel | 164 → 264 | 2,108 → 1,960 |

### Inspection and captures

`Kestrel-Line-Weapon-Fittings.jpg` compares gripSet/game with fittingsWork/game. Loose parts use native armory rasterization at 696 × 684 from two angles. Installed guns use 1660 × 730 at yaw 0.38 and pitch 0.32. The same optic appears on all comparison guns and separately on a Line Carbine. Camera pairs use identical scene lighting and equipment.

Resort uses day 201 at 13:00, clear skies, 1152 × 648, 1× and 0.19 camera distance. The operator carries the Marker at (87.66, 125.52). Four dropped weapons fitted with reflex sights occupy the top two rows around (90, 124.6). The loose Marker, Cutter, Drift, Kestrel and reflex models are placed left to right along y = 125.85 from x = 88.83 to 90.764.

### Validation

All six tests passed in fittingsWork/game.

- `node test/issueFittings.mjs` checks all five original local bounds, matching loose and installed magazines, empty and alternate states, finite geometry, two-sided lens rendering and 60 compatible mounts.
- `node test/fieldArms.mjs` checks the preceding five guns across 17 states.
- `node test/weaponFinish.mjs` covers 60 guns, 96 fittings, 135 magazines and 4,874 combinations, including the drop message.
- `node test/benchArt.mjs` verifies 96 distinct fitting models and 4,874 fits.
- `node test/armoryArt.mjs` covers ten variants, five specialist parts and 60 equipped models.
- `node test/lineCarbine.mjs` checks the starter carbine, magazines and mounts.

Both matched WebGL pairs returned error code 0 and finite attributes, with 1,005 scene meshes and 126 distinct position buffers in each frame. At the unmodified playing distance the small fittings occupy few pixels. The armory comparison is the clearest look at the change.

### Loose attachments

Kestrel-Line-Attachment-Scale.jpg shows the additional change after those five rebuilds. The previous pickup path scaled a sight to 59 cm and compressed the height. The median installed span on 60 dropped guns was 13 cm. All 96 attachments now use the drawing scale of the reference Line Carbine with a 14 cm visibility floor. The three examples measure 14, 26 and 43 cm on the floor. Tested all three axes against the original dimensions, including material, shadow and cache checks. The raidRendering regression requires the new range for attachments and retains the old gun and drone checks. Resort at (88.5,125.7), aim 0.18, day 201 at 13:00, clear. Three items along y 125.55 at x 89.94, 90.49, 91.04. Existing camera and 19% detail focused on (90.5,125.22). This adjustment earns no additional review credit.


## Saw Hall and Tree Nursery • first set for v2.08

58 original entries reviewed. 1,602 remaining. These four follow the v2.07 candidate at 8438e3d. Preserve the v2.07 changes when applying this set.

The rebuild starts from the verified cabinsSet draft 9d3a295. The two footprints match the original inventory locations and four work IDs.

| Order | Original work ID | Building and changes |
| --- | --- | --- |
| 432 | `street-elevation/blackpine/mill/architecture` | Saw Hall, shelter 1, origin (161, 22). Oxide-red timber ribs, concrete base, industrial transoms, service portals with painted safety strips, steel hoods and raised brackets around the existing Saw Hall sign. |
| 573 | `roof/blackpine-1/roofs` | Three sawtooth bays with north-facing clerestory glass and physical slate courses on the south pitches. A galvanized dust collector has a conical hopper, support braces, trunk ducts, return elbows, collars and flashed penetrations. |
| 433 | `street-elevation/blackpine/nursery/architecture` | Tree Nursery, shelter 8, origin (144, 93). Green timber siding, cream sash frames, copper trim, continuous high glass, gable vents, entry hoods, downpipes and a separate nursery plaque. |
| 583 | `roof/blackpine-8/roofs` | Six raised glazing banks above a pitched slate substrate, with zinc and enamel frames, a vented ridge, retaining rails and local snow bands. Snow on the glass and eave ice share the existing seasonal renderer. |

The specialized models are `game/client/render/blackpineSawHall.js` and `game/client/render/blackpineNursery.js`. Only their Blackpine zone IDs route to the new models in `game/client/render/architecture.js`. They use the existing lighting, shadow maps, cutaway, ground-level windows and moving doors. No indoor furnishing, gameplay, inventory, shader or calendar files were edited.

### Checks

- `game/test/blackpineMillNursery.mjs` casts through all 837 roof cells, 16 door cells and 26 window cells. Both footprints retain the original shelter table and wall grids. Across 101 snow cover values, the mill had 45 visible ice stages and the nursery had 73. Both began with zero seasonal geometry and ended with all seasonal indices enabled.
- A separate winding check across both dry meshes found no inverted or zero-area faces. Dry geometry rose from 9,452 to 18,064 triangles on Saw Hall and from 5,020 to 13,600 on the nursery, excluding the nursery plaque. No device performance benchmark was run.

### Matched views

Both columns use the same game, location, light, field of view and crop. The left column is the unmodified cabinsSet baseline. The right is the isolated millWork build. The 960 × 540 WebGL captures use clear weather on day 201 at 13:00. The standard 1× camera follows a north-facing player. Close-ups use the in-game map inspector with a 48 m far plane on both builds. No foreground geometry was removed. A foreground pine at the west entrance prompted use of the unobstructed east view of the nursery.

| View | Saw Hall | Tree Nursery |
| --- | --- | --- |
| Player during gameplay | (181.5, 39.49) | (151.8, 104.4) |
| Entrance target x/y, height, distance, tilt and azimuth in radians | 178.2, 22.25, 3.05, 14.5, 0.306, 2.99 | 165.58, 98.61, 2.728, 12.68, 0.358, 1.63 |
| Roof target x/y, height, distance, tilt and azimuth in radians | 181.65, 32.05, 4.95, 18.9, 0.754, 2.67 | 154.1, 99.9, 3.39, 16.9, 0.915, 0.273 |
| Player inside | (178.5, 35.5) | (155.5, 100.5) |

As elsewhere on Blackpine, the gameplay visibility mask may lift the eaves and lower cladding near the player. Both entrance inspections show the full exterior independent of the player aperture.

### Evidence

- All eight suites passed, including blackpineMillNursery, roofSnow, architecture, blackpineCabins, blackpineBunk, raidAssets, raidInteriors and names.
- Kestrel-Line-Blackpine-Saw-Hall.jpg and Kestrel-Line-Blackpine-Tree-Nursery.jpg compare the 1× gameplay view, entrance details, roof details and cutaway interiors. All 16 selected frames returned zero WebGL errors. The nursery interior matched exactly. Saw Hall's interior retained its layout with a normalized pixel RMSE of 0.000374.
- Kestrel-Line-Blackpine-Seasonal-Roofs.jpg compares both rebuilt roofs on July 21 and January 19. Two extra January 13:00 captures used day 18, 63.8125 model snowpack and −7 °C. The mill's vertical glazing remained clear while the skylights took snow. Both January frames returned zero WebGL errors.


## Service equipment • second set for v2.08

61 of 1,660 original Work IDs reviewed. 1,599 remaining. Worn and dropped models recorded separately. Paired against 8438e3d.

Baseline is fittingSet/game at 8438e3d. The serviceKit/game tree changes only client/render/drops.js, patrolKit.js, people.js, surfacePatrol.js, the new client/render/serviceEquipment.js and test/serviceEquipment.mjs. No item statistics, slots, inventory art, drop rates, movement, weapon meshes, hand placement or year simulation changed.

### Individual models

These three items follow the earlier Signals, Day Pack and Scout batch. The counts come from fieldStudy/usage.csv over 2,048 simulated raids and include loose items, containers and NPC kits. They measure spawned instances, not screen time.

| List number | Item and pickup key | Slot and bone | Instances per raid | Loose / container / NPC |
| --- | --- | --- | ---: | ---: |
| 1449 | Linesman Vest · pickup/rig-linesman/drops | body, chest | 3.786621 | 99 / 107 / 7,549 |
| 864 | Post Sling · pickup/bag-sling/drops | backpack, chest | 3.356445 | 285 / 512 / 6,077 |
| 975 | Breaker Helmet · pickup/helm-breaker/drops | helmet, head | 3.349121 | 104 / 142 / 6,613 |

- **Linesman Vest.** A blue-grey wrapped carrier has an extended waist, three overlapping abdominal pads, fitted shoulder belts, rear yoke, four separate flapped pouches, metal snaps, amber markers and a push-to-talk radio with its shoulder lead. The loose form lies face-up, with the empty sidewalls compressed independently of the pockets.
- **Post Sling.** A low horizontal postal satchel has a rolled envelope flap with piping, leather corner guards, two brass roller buckles, a handle and a stitched postal chevron. The strap follows one shoulder, crosses the chest and returns under the opposite arm. The armoured version moves the bag back 49 mm and routes the strap over the equipment. The unarmoured version suppresses a redundant generic harness only when the sling is fitted. A corresponding test guards the original harness on the bare operator. The pickup folds the belt behind the satchel.
- **Breaker Helmet.** A full-cut shell slopes toward the nape. It has crown ribs and markers, two hinge discs, a curved smoked face shield, brow seal, rubber lower rim, cheek braces and vented chin guard. The old generic headset bars and rectangular mounted visor are bypassed for this helmet. The pickup tilts on its lower edge, exposing the shield and crown.

The three builders feed the existing cached patrol mesh path. Worn surfaces use the character shader, including optical kind 3 on the shield. Pickups use the shared object-local cloth, grime, dust, edge wear and paint abrasion shader. The shield receives a lower roughness response and excludes fabric relief. Wear changes pigment and surface response. The engine supplies direct light and shadow. Each pickup casts and receives shadows, with one mesh per item. Worn parts join the skinned character mesh.

### Measured geometry

| Item | Pickup vertices / triangles | Worn part vertices / triangles | Pickup X × Y × Z in world units |
| --- | ---: | ---: | --- |
| Linesman | 3,667 / 5,694 | 3,667 / 5,694 | 0.5311 × 0.2428 × 0.7700 |
| Post Sling | 2,028 / 2,976 | 2,238 / 3,352 | 0.6730 × 0.2600 × 0.5542 |
| Breaker | 3,372 / 5,160 | 3,372 / 5,160 | 0.5189 × 0.3600 × 0.5700 |

All three pickups start 0.015 units above ground. The fully equipped local character with the Line Carbine changed from 24,721 vertices and 31,332 triangles to 27,521 and 36,498. Default geometry remains 23,962 vertices and 30,380 triangles. Separate snapshots compare the default, previous patrol kit and an alternative loadout to the original geometry and verify unchanged muzzle placement across seven loadouts.

### Verification and captures

Run from serviceKit/game.

```bash
for test in serviceEquipment patrolKit operatorHead operatorClothing people smgGrip issueFittings fieldArms equipmentArt supplyArt outfit names
do
  node "test/$test.mjs" || exit 1
done
```

All twelve passed. Following the single-sling harness correction, serviceEquipment, people, patrolKit, smgGrip, operatorClothing and names passed again. The new suite checks IDs, pickup bounds, normals, finite attributes, indices, geometry reuse, shadows, worn bone assignment, visor tag, back clearance, low waist coverage, harness replacement, and arm and weapon placement with a Line Carbine, Cutter and Rattle. It includes a guard loadout. The workspace logs are serviceFinalTests.log, serviceFitTests.log and serviceNumbers.log.

The checked comparison is /mnt/data/Kestrel-Line-Service-Kit.jpg, 1466 × 3363. SHA-256 is 11a7375215c467a1177177215b3b895335f73777cfc417e94b334df1eb351ac5. All subjects are game meshes rendered before and after. The board pairs matched crops. Ground, 1× and equipped field crops retain the original pixel scale. Inspection images use the game studio with a neutral backing, enlarged from 576 to 700 pixels wide.

Resort renders use a 1152 × 648 viewport on day 201, Jul 21 at 13:00, clear, 22 °C and zero snow. The operator stands at (87.66, 125.52), aim 0.18, in the issue outfit with the Line Carbine and all three items. The vest, sling and helmet lie at X 89.27, 90.52 and 91.80 on Y 124.5. A standard 1× view centers the operator. Pickup detail uses camera distance 0.16 centered at (90.52, 124.54) and operator detail uses 0.21 at (87.66, 124.83). Both builds returned WebGL error 0 for all three views. Each traversed 999 meshes and checked 120 distinct position buffers with finite geometry attributes.

The studio uses a 576 × 720 target and a camera at (0, h + 0.77, 6) aimed at (0, h, 0). Yaw, zoom and h are respectively (−1.17, 2.13, 1.211) for the vest, (1.224, 2.37, 1.235) for the sling and (−0.94, 3.53, 1.684) for the helmet. Extra combined views use (−1.04, 1.14, 0.98) and (1.2, 1.44, 1.163). All returned WebGL error 0. The revised sling-only inspection was captured again after removing the extra harness. Combined shots retain the vest, which already suppresses that harness.

To reproduce in this workspace, run sequentially from its root with renderField.py and the two source trees available. The capture helpers and logs stay outside the game.

```bash
node serviceNumbers.mjs
python serviceStudio.py fittingSet 9391 serviceOld
python serviceMap.py serviceOld 9392 resort operator,fall,grip fittingSet
python serviceStudio.py serviceKit 9394 serviceNew
python serviceMap.py serviceNew 9395 resort operator,fall,grip serviceKit
node serviceBoard.cjs
```

The outfit straps follow the existing bone poses with authored clearances. Cloth deformation, physics-based strap motion and a frame-rate benchmark are outside this set. The 1× camera resolves broad silhouette and colour differences most clearly. Fine stitching, buckles and shield details are best judged in the closer views. Other combinations of bulky clothing and gear may still intersect during motion.


## Survey Scope, muzzle fittings and magazines • third set for v2.08

66 of 1,660 original Work IDs reviewed with 1,594 remaining. Equipped counterparts are recorded independently. Original review baseline 8438e3d.

| Order | Work ID | Per raid | Individual treatment |
|---|---|---:|---|
| 1260 | pickup/mod-can/weaponmesh | 3.677246 | Ribbed coupling, dark matte exterior, recessed cap and muted warm metal |
| 1208 | pickup/mag-pistol-mk3/weaponmesh | 3.377441 | Sloping nickel sidewalls, folded lips, recessed follower, witness holes and stepped rubber base |
| 1230 | pickup/mag-smg-rattle/weaponmesh | 3.036621 | Straight seam-welded box with worn reinforcement, catch, spine and narrow folded heel |
| 1288 | pickup/mod-scope/weaponmesh | 2.978027 | Flared objective bell, rear eyepiece, two curved saddles, elevation and windage drums, tick marks and two coated lenses |
| 1259 | pickup/mod-brake/weaponmesh | 2.252441 | Open side windows, separated collars, curved upper and lower webs and a recessed face |

`game/client/render/surveyFittings.js` builds the muzzle and optic parts. `game/client/render/issueFittings.js` now owns the two standard magazines previously represented by simpler geometry in `game/client/render/fieldArms.js`. `game/client/ui/fieldModels.js` keeps the shared mount transform and reload rig. No item definitions, gameplay, drop-scale controls, shadows, people, inventory or simulation changes. Light and surface response use the existing renderers. The scope uses reflected colour and highlights, with no live magnified scene inside its glass.

### Size and geometry checks

All five models preserve the original local bounds on every axis, including the separate inspection and carried Survey Scope lengths. A direct check against 8438e3d matched every mounted bound on all 60 hosts for each of the three attachments. All 226 other standalone magazine and attachment face lists were identical. Ground bevels add a small automatic variation in the final projected footprint, at most 4 mm in this comparison.

| Item | Carried triangles before → after | Ground triangles before → after | Actual ground span in metres |
|---|---:|---:|---:|
| Baffle Can | 516 → 348 | 3,524 → 4,620 | 0.259 |
| Vessel magazine | 216 → 236 | 2,264 → 2,296 | 0.169 |
| Rattle magazine | 72 → 284 | 1,896 → 2,744 | 0.262 |
| Survey Scope | 1,004 → 964 | 8,284 → 10,372 | 0.429 |
| Slotted Brake | 436 → 440 | 3,284 → 4,036 | 0.140 |

These are individual triangle counts. Held assemblies still share the character skin. More detailed drops remain in their existing mesh path. No frame-rate measurement was made.

### Matched captures

`Kestrel-Line-Survey-Fittings.jpg` compares the same scenes with the same camera and lighting. Loose views use native 920 × 684 armory rasterization from two inspected angles. Assembled views use the native 1660 × 730 armory render at yaw 0.38 and pitch 0.32. The Vessel magazine sits inside the grip, leaving only its base visible when seated.

Both actual Resort WebGL views use a 1152 × 648 frame at day 201, 13:00, clear skies. The first pair shows the full 1× frame. The second uses 0.19 camera distance. The operator at (87.66, 125.52) carries a scoped Line. The upper row shows Cutter with can, Vessel and Rattle. The middle row has a scoped Line and a Marker with brake. All five individual loose pieces appear in order along y = 125.85, from x = 88.83 to 90.764. Both versions returned WebGL error code 0 and finite attributes, 1,006 scene meshes and 127 distinct position buffers. At 1× the individual fittings are small. Their contours are clearest in the armory.

### Regression tests

- `node test/surveyFittings.mjs` passed all five size envelopes, loaded and empty states, both lens centres and 180 compatible mounts.
- `node test/fieldArms.mjs` passed five weapons and 17 magazine states.
- `node test/issueFittings.mjs` passed the previous five fittings and all reflex mount checks.
- `node test/lineCarbine.mjs` passed starter weapon, magazine, stock, muzzle, reload and floor checks.
- `node test/weaponFinish.mjs` passed 60 guns, 96 attachments, 135 magazines and 4,874 fits including the drop message.
- `node test/benchArt.mjs` passed 96 distinct parts and 4,874 combinations.
- `node test/armoryArt.mjs` passed ten weapon variants, five specialist parts and 60 equipped models.


## Contractor appearance correction after v2.08

The inspection, local equipment-change and practice views used the scavenger team for contractors. The shared client appearance helper now picks the correct role, includes wear and the current wardrobe and preserves the actual scavenger scarf and harness. No change to simulation teams or the packet format. This is a correction only. The total stays at 66 original IDs and 32 additional worn or equipped records, with no new sets credited.

Kestrel-Line-Contractor-Fit.jpg matches 262f7c6 against this correction. Line Carbine and issue uniform in kit inspection at yaw / zoom / elevation of -1.1 / 1.14 / 0.96, -0.75 / 2.12 / 1.23, 1.224 / 2.37 / 1.235 and with Scout Carrier at -0.65 / 2.2 / 1.235. Resort on day 201 at 13:00 at 90.5, 125.7 with 1× and quarter-distance cameras. The scarf and diagonal strap were most visible in inspection. All field captures rendered without WebGL errors.

Passed operatorLook, serviceEquipment, operatorHead, operatorClothing, people, smgGrip, outfit, patrolKit and names. The new checks compare roles and gear metadata, verify identical practice and contractor meshes and check the unarmored scavenger harness and Post Sling separately. Preserve the v2.08 gameplay tree when publishing.


## Field work kit • v2.09 set 1 of 3

69 of 1,660 original entries reviewed, including 66 already live. The new entries are Line Pack #859, Canvas Work Rig #1445 and Cotton Liner #978. The paired equipped versions bring the separate review count to 35. See Kestrel-Line-Line-Pack.jpg against c87229e with contractor routing applied on both sides. The rig has two bellows pockets and separate tool loops. The pack has a top roll held under tension by webbing, handle and spiral seams. The liner fits around goggles, and the loose cap has rolled cuffs, a visible opening and a matte cloth finish. The rig and pack use the existing skeleton. No change to movement or item stats.

The matched Resort cameras show day 201 at 13:00 clear from 87.66, 125.52. The player aims at 0.18. Drops at 89.22, 90.52 and 91.8 on Y 124.33 have close-ups centered at 90.52, 124.37 with 0.16 camera distance. The equipped shot centers at 87.66, 124.83 at 0.21. See the review register for kit inspection angles. Also checked front, back and ear protection with night optics. Lighting remains dynamic. No exhaustive animation or physical phone benchmark.

Passed lineEquipment, serviceEquipment, people, operatorLook, operatorHead, operatorClothing, patrolKit, smgGrip, outfit, names and appearanceOrder. The isolated kit tests also compared all eight muzzle anchors and unaffected kit geometry. The combined tests retain contractor and scavenger harness checks.

Run node tools/raidInventory.mjs --appearances for 428 separately tracked records. These include 361 equipped items linked to original pickups, 45 wardrobe pieces, four player head components, 12 NPC roles including all nine named bosses, and six scavenger coat cuts. This inventory can expand with new splits. Only records with independent review details receive credit. The default usage sample estimates from 2,048 simulated starts, equally distributed across maps. Blank frequencies mean no estimate. Zero means the sample contained none. Recheck the usage order when gameplay changes.


## Drift and Kestrel • v2.09 set 2 of 3

74 of 1,660 original entries reviewed, including 66 already live. Separate equipped reviews total 40. See Kestrel-Line-Drift-and-Kestrel.jpg against 262f7c6. All five have loose and fitted views with the same light and equipment on both sides. The three magazine bodies occupy just a few pixels in the normal aerial view. All five pickup IDs, locations and model notes are in the queue.

| Order | Work ID | Total | Per raid | Held triangles | Loose triangles |
| --- | --- | ---: | ---: | ---: | ---: |
| 1201 | pickup/mag-carbine-talus/weaponmesh | 3,559 | 1.738 | 2,420 → 2,672 | 3,100 → 4,512 |
| 1200 | pickup/mag-carbine-switch/weaponmesh | 3,533 | 1.725 | 2,432 → 2,620 | 2,360 → 4,836 |
| 1434 | pickup/rifle-drift/weaponmesh | 2,707 | 1.322 | 2,268 → 2,784 | 23,148 → 27,096 |
| 1437 | pickup/rifle-kestrel/weaponmesh | 2,614 | 1.276 | 1,872 → 2,544 | 18,924 → 23,640 |
| 1223 | pickup/mag-rifle-signal/weaponmesh | 2,597 | 1.268 | 1,720 → 1,868 | 1,824 → 2,648 |

- Talus AR 24 rd has a tapered earth-colored polymer case, a stepped grip pattern, dark window strip and reinforced base. The custom neck replaces the generic collar for both loose and installed views.
- Switchback 40 rd has a sweeping steel shell, bent stamped ribs, witness holes and a worn ochre rack stripe.
- Drift Automatic has a shaped timber butt, separate grip, pressed cover, offset controls, ventilated upper shield, lower wood guard and protective sight ears.
- Kestrel Pattern Rifle has a raised cheekpiece and walnut wrist, tapered fore-end, milled action, swept lever, sight wheel and contrasting horn nose.
- Signal Seven 10 rd has a compact blue steel case with a broad recessed stamping, paired witness holes and a ribbed base.

Rendering changes are limited to client/render/fieldArms.js, client/render/issueFittings.js and client/ui/fieldModels.js. Added test/driftRifles.mjs. The rifles share the existing standard Drift and Kestrel magazines. Extended and reserve meshes use the prior loose models when seated in the new bodies, which includes their concealed upper lips. The three host gun bodies and the five weapons' gameplay data remain unchanged. No changes to people.js, pickup scales, lights, hit geometry or shadows. The game lights shade the surfaces.

## Verification

The driftRifles test covers 20 reload states. Nine weapon suites passed including 4,874 fits. A comparison with the starting geometry checked 446 mounts, the other 55 held weapons and 228 unrelated loose magazines and fittings. The 1× Resort view uses day 201 at 13:00 with clear weather and a player at 87.66, 125.52. Pickup positions are staged, with the detail camera at 89.82, 125.10 at 0.19 distance. No invalid GPU attributes or WebGL errors. Check the side inspection frame for the entire Signal Seven profile.


## Canoe Hire and Mill Payroll • v2.09 set 3 of 3

78 of 1,660 original entries reviewed. The latest three sets add 12 original IDs and eight equipped models. The separate appearance register tracks 40 reviewed of 428. Preserve the other 1,582 original IDs and all 388 pending appearances, including unsampled entries.

Canoe Hire #434 now has raised timber siding, wrapped corner glazing, braced entrances and an unobstructed loft with crossed paddles. Its gambrel roof #575 carries a rack with two separately shaped hulls, keels, straps and buckles. Mill Payroll #435 has offset stonework, a cornice, fluted piers, bronze trim, a sign and high transoms. Its slate mansard #580 has four copper dormers, two chimneys, a round glazed lantern and mitred edges. Both reuse existing dynamic lighting, roof snow and cutaway behavior. Original openings and collision maps remain intact.

See Kestrel-Line-Blackpine-Canoe-Hire.jpg and Kestrel-Line-Blackpine-Mill-Payroll.jpg for paired views against 262f7c6 at 960 × 540, 13:00 clear on day 201. Gameplay positions are 73.45, 120.4 and 185.5, 58.43. Interior checks use 69.5, 117.3 and 183.5, 54.5. Exact close views are recorded against the IDs. Kestrel-Line-Blackpine-Boathouse-and-Payroll-Seasons.jpg checks the same July and January roof cameras. Kestrel-Line-Blackpine-209.jpg summarizes the three sets.

Passed blackpineOutfitPayroll, blackpineMillNursery, blackpineCabins and blackpineBunk. The two new buildings cover all 417 shelter cells. Tests checked 16 door cells and 18 glass faces across 16 window cells, sign visibility, hulls and lantern. Across 101 cover inputs, eave ice showed 29 stages on the boathouse and 32 on the office. A 398-point check confirmed that the trim clears the slate. Real device frame rates remain unmeasured.


## Pipit Compact support hand • correction after v2.09

The left glove extended beyond the muzzle in the inspection panel. Set the support target against the short wooden grip on the same model, then fitted the fingers and thumb using the short-grip pose. The other 59 layouts, weapon dimensions and gameplay are unchanged. The wearer test checks the grip position and all sleeve and glove vertices through aim and reseating with three differently oriented poses.

Kestrel-Line-Pipit-Grip.jpg compares 4396c3e and the corrected wrist with the same contractor, light and gun. The front view uses yaw 0.12, zoom 2.74, X 0.378. The reverse uses yaw 3.025, zoom 2.87, X -0.486. Both cameras look toward height 1.002. This is a pose correction with no ID or publication set credit. Retain 78 of 1,660 original and 40 of 428 additional appearances reviewed. No new sets published since #119.


## Snow on the roof fittings • v2.10 correction

Snow on the inverted canoes follows the beam, rising keel and strap ridges of each hull. Snow also collects across the exposed ends and central gap of the supporting rails. Over Mill Payroll it builds in a ring around the finial, thins toward the edge and exposes the lower glass first in the thaw. Both separate models use the existing Blackpine pack, light and shadow passes, with one reused geometry buffer and material per site. They lift with their building and are hidden in dry weather. The depth response is an artistic approximation on the existing regional 0–64 scale.

Kestrel-Line-Blackpine-Roof-Thaw.jpg compares the prior roof surfaces at 4396c3e with the revised deposit models in clear conditions at 13:00 on January 19 and April 14. The two 1× positions are 73.45, 120.4 and 185.5, 58.43. The inspection cameras use targets 69.5, 116.3, 3.7 and 182.74, 51.8, 3.95 at distances 16.8 and 19.55, tilts 0.923 and 0.895 and azimuths -0.263 and 0.282. The Pipit correction does not appear in these captures.

The roofDeposits test checks all 65 whole depths, lighting flags, positive normals, changing heights, stable buffers, full melt and the deterministic return to partial coverage. Also checked blackpineOutfitPayroll, blackpineMillNursery, regionalYear, year and names. No new review or set credit. Counts remain 78 original, 40 supplementary and zero sets toward the next release. The ordinary visibility mask can still hide lower trim and lettering.


## Quartermaster kit • set 1 of 3 for v2.10

81 original IDs reviewed, including 78 live via #119. Reviewed 43 of 428 supplementary appearances. Kestrel-Line-Quartermaster-Kit.jpg compares matched 4396c3e and rebuilt equipment. #1452 has contoured armour with overlapping plates, raised shoulder guards and separately fastened pouches. #854 is a gathered alpine pack with compression straps, a climbing rope and an ice axe. #1446 has shaped buoyancy panels with a full zip, locking buckles and a tethered whistle.

All three pickups retain the original indexed X/Z bounds to six decimal places. The empty margin on the old Quartermaster card is excluded. The new model is thicker, measuring 0.31 high. All three use existing direct lighting and shadows. The fitted and empty kit variants follow the existing skeleton and placement rules.

At Resort, clear day 201 at 13:00, the primary operator at 87.66, 125.52 wears the plate and pack. A second at 89.30, 126.11 wears the Ferry Vest. The staged comparison uses both full models, with loose items at 89.22, 90.52 and 91.80 on Y 124.33. The 1× camera, 0.17 pickup detail and 0.21 fitted detail used 1152 × 648 renders. The kit inspection angles are recorded per ID. All six field shots and twelve inspection captures returned zero WebGL errors.

13 equipment suites passed including the custom bounds, optics, magazine and arm checks. The appearanceOrder test now follows the original pickup classification, including the equipment models that originally used weaponmesh. The live roster and the original 1,660 Work IDs remain unchanged. Physical phone performance and all combinations of moving limbs remain unmeasured.


## Farm Double and four standard magazines • set 2 of 3 for v2.10

86 original IDs reviewed and 48 of 428 additional appearances. Kestrel-Line-Farm-Double.jpg pairs the original 4396c3e with the revised models. The Pipit portrait on the right includes both its new magazine and the separate support hand change. See Kestrel-Line-Pipit-Grip.jpg for the isolated pose correction.

| Order | Work ID | Count | Per raid | Held triangles | Loose triangles |
| --- | --- | ---: | ---: | ---: | ---: |
| 1199 | pickup/mag-carbine-summit/weaponmesh | 2,524 | 1.232 | 2,856 → 3,088 | 2,500 → 5,444 |
| 1233 | pickup/mag-smg-swift/weaponmesh | 2,401 | 1.172 | 2,148 → 2,212 | 2,960 → 3,244 |
| 1467 | pickup/shotgun-farm/weaponmesh | 2,361 | 1.153 | 1,272 → 2,460 | 13,892 → 22,480 |
| 1229 | pickup/mag-smg-pipit/weaponmesh | 2,144 | 1.047 | 2,096 → 2,212 | 2,536 → 2,784 |
| 1215 | pickup/mag-rifle-cirque/weaponmesh | 2,114 | 1.032 | 2,308 → 2,496 | 2,108 → 2,280 |

- Summit AR 32 rd uses a curved olive shell, molded reinforcing ribs, an inset window and rubber heel.
- Swift 40 40 rd uses a tall steel case with shallow flutes, a row of witness holes, folded feed lips and a narrow lacquer mark.
- Farm Double preserves the stacked barrel axes of the original design. It has a sculpted walnut stock and fore-end, checkered inserts, twin triggers, a silver-toned lock plate with engraving, an open raised rib, a brass front bead and distinct muzzle openings.
- Pipit Compact 18 rd uses a short folded case, transverse pressings and a textured olive base with a finger ledge.
- Cirque .338 5 rd uses a broad cold-gray box with recessed twin pressings and a contrasting heel band and latch.


Counts are simulated instances across 2,048 opening raids including contents and NPC equipment, with no player telemetry. At Resort day 201, 13:00, clear, the primary operator stands at 87.66, 125.52 with the Farm Double. The 1× view and the detail at 0.19 centered on 89.82, 125.10 show staged drops alongside their host models. Loose magazines are small at normal distance, so inspection also includes mounted, isolated and held views. Ten suites passed with 17 rig states and 4,874 fits. 448 compatible mounts, 55 other held weapons and 227 unrelated loose models matched the starting geometry. No change to pickup scale, gameplay stats or weapon rig anchors.


## Ranger House and Helitack Base • set 3 of 3 for v2.10

90 original IDs reviewed. 48 additional appearance reviews. 1,570 original entries and 380 additional appearances remain. Keep rare and unsampled entries. Next priorities include individual NPCs, then #1447, #865, #866 and the next weapon and building sets. Check new main gameplay before every release.

See Kestrel-Line-Blackpine-Ranger.jpg and Kestrel-Line-Blackpine-Rescue.jpg. Both use 4396c3e on the left, new models on the right, then the new roofs at two times of year. The exterior and interior cameras use the game client on day 201, July 21, at 13:00 in clear weather. January 19 checks add winter snow. Gameplay at 1× uses 40.06, 40.76 and 63.44, 59.8. The two interior positions are 36.5, 37.4 and 61.5, 56.5. The close camera targets and angles are recorded by ID.

| Order | Work ID | Site and model |
| --- | --- | --- |
| 436 | `street-elevation/blackpine/ranger/architecture` | Ranger House at (24, 24), shelter 2. A two-storey office with a stone footing, green board and batten, warm timber siding, louvred shutters, wraparound corner panes and exposed rafter tails. Ground openings and map-room windows follow their respective floor plans. |
| 577 | `roof/blackpine-2/roofs` | A hipped slate roof with copper caps, two stone chimneys and a glazed lookout. The lookout has a railed gallery, a smaller hipped roof and a radio aerial. It is roof equipment, without a new playable floor. |
| 437 | `street-elevation/blackpine/rescue/architecture` | Helitack Base at (48, 45), shelter 4. Ribbed red cladding with a pale identification stripe, cream upper panels and high glazed bays. The opening beside each doorway shares a narrow jamb with the door. |
| 579 | `roof/blackpine-4/roofs` | A curved standing-seam steel roof replaces the stock slate gable. The panels carry red and ivory end bands, two louvred ridge exhausts and a striped windsock with an open mouth, a mounting ring, four suspension lines and a tapered fabric tail. |


Checked all 646 roof cells, 16 door cells and 22 ground glazing faces, plus 12 upper-floor windows. An 854-point ray sweep found protruding cladding beneath the curved roof. The ends now follow the arc and the repeat sweep is clear. All ten regional and roof suites passed. At Helitack, the steel replaces the original slate while preserving the inventory ID and count. The windsock uses a fixed fabric pose. The lookout adds no walkable floor. Existing trees obscure part of the Helitack sign in the street close-up, and the normal interior visibility mask can clip some roof surfaces while playing. No physical mobile frame-rate benchmark was run.


## v2.13 lighting preview • Ranger House, roads, galleries and rooms

The owner assigned v2.13 to the next graphics release. Retain v2.11 Aim and teamwork including armBind and integrate any further gameplay work through v2.12 before release. This draft still uses the review baseline. The last graphics release was #120, v2.10 at 0ff33fc. Do not publish this draft as a replacement for main.

The new placement pass locates street poles, entrance lamps, indoor work lights and ambient fixtures throughout the eight raid districts. Some positions reuse existing fixtures. The unlit countryside and tunnels have no street poles. The Bivouac range uses fixed dusk. New models keep their normal shadow passes and shared lens geometry. No new collision or navigation objects. Materials, rain sparkle and visibility use the existing local light field. Bulbs share the seasonal switch outside and physical circuits indoors. Grid failures affect fixtures connected to those circuits. Emergency lights and lamps outside circuit range can remain on. Opaque walls limit the projected pools. Individual local lights do not each have a dynamic shadow map.

Kestrel-Line-Ranger-After-Dark.jpg shows a matched Blackpine cutaway at 1× and porch detail, clear at 22:00 on day 257, with the same shot during a power failure. The before frames use v2.10. Also checked 13:00 and dusk. The first prototype left the entrance dark. The revised jamb, warm window lights and occupied upper floor carry into this preview.

Check test/mapFixtures.mjs and test/fixturePower.mjs for placement, model integrity, wall blocking, throw, fades, shaded light indexing and breaker restoration. This is an additional environment pass. It takes no credit against the 1,660 original IDs or 428 additional appearance records. Keep individual fixture reviews open until verified at both scales. Other districts are undergoing visual review. Performance on physical phones remains unmeasured.


## v2.13 • Regular field characters • Set 2 of 3

Nine added appearance reviews, from 48 to 57 of 428. The original queue stays at 90 of 1,660. Ten sampled field kits use the regular NPC construction, with the radio-equipped contractor, red guard and scavenger, including the six different scavenger garment cuts. The figures have separate garment profiles, reinforced work boots, layered collars and headgear, inset eyelids and smaller irises. Equipped kits still come from the actual appearance packet. Nine bosses and player geometry remain unchanged.

See Kestrel-Line-Field-Cast-Uniforms.jpg, Kestrel-Line-Field-Cast-Coats.jpg, Kestrel-Line-Field-Cast-Workwear.jpg and Kestrel-Line-Field-Cast-Faces.jpg against d8f06ff. Matched 1× and closer field views at Resort and studio checks. Four overhead views predate the final eye adjustment. Affected close portraits were refreshed. The models use fixed expressions. The ten sampled bodies total 170,623 vertices and 205,758 triangles. No physical phone measurement. The fieldCast test exercises four poses. The adjacent lighting comparison is Kestrel-Line-Crossing-After-Dark.jpg. Preserve v2.11 armBind and all v2.12 gameplay at release.


## v2.13 • Five fitted magazines • Set 3 of 3

Rook 18, Kite 10, Rampart DMR, Union .45 and Zarya 33 each have new sidewalls, feed profiles and floor plates. The five pickup IDs 1196, 1228, 1221, 1209 and 1211 and their five equipped variants were reviewed independently. Counts in order are 95 of 1,660 and 62 of 428. The 2,048-raid simulation estimates usage and does not estimate screen time.

Kestrel-Line-Glade-Magazines.jpg compares d8f06ff with the revised items at Resort, July 21 at 13:00 and in the equipment studio, including seated and loose states. Sidearm grips hide much of both pistol magazines. The gladeMagazines test checks equivalent dimensions, host fit and the reload bone. See Kestrel-Line-Graphics-Gallery.pdf for matching evidence. Draft only. Do not publish this branch directly. Start with the latest gameplay on main and preserve concurrent changes, then verify the combined release.

