# Kestrel Line team handoff

## Start here

Fetch main and read the root index.html to identify the current game folder. Check open pull requests and branch notes for work in progress. This document is a shared record. Separate chats need to read updates from GitHub. They do not receive live messages from this document.

## Who handles what

| Work | Branch pattern | Scope |
| --- | --- | --- |
| Gameplay and releases | gameplay/<feature> | New guns, attachments, ammo, loot, prices, drops, effects, tasks, AI, networking, shared/, server/, save changes and integration tests |
| Graphics and UI | art/<feature> | Models, icons, environments, animation, client/render/, client/ui/, styles, responsive layouts and UI tests |

For a new item, the gameplay chat records its stable ID, size, type and attachment slots in the PR. The graphics chat uses that ID for its model, inventory icon and floor art. Agree on ownership in the PR before editing the same UI or input file. Flag shared changes such as client/main.js or the save format. Keep profile IDs private, preserve existing saves and keep client imports out of server/.

## Working together

1. Create a feature branch from current main. In its PR, record the owner, base commit, scope, changed files, test results, conflicts and outstanding work. To coordinate before merging, check the other branch or PR. Main only shows merged updates.
2. Before release, fetch main again. If the active game folder changed, apply just your changes to the latest game and resolve overlaps. Keep every previously published game folder intact. Never force push.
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
