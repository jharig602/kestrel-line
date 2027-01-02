# Kestrel Line team handoff

## Start here

Fetch main and read the root index.html to identify the current game folder. Check open pull requests and branch notes for work in progress. This document is a shared record. Separate chats need to read updates from GitHub. They do not receive live messages from this document.

Read [ASSETS.md](ASSETS.md) before adding or changing any picture, audio, font, model, code library or generated asset. Include the entry with the change. Run `node check-assets.mjs` at the repository root on a complete checkout. Resolve missing entries and review changed groups. Never promote an unknown right to approved from a test result.

## Who handles what

| Owner | Branch pattern | Responsibility after v2.19 |
| --- | --- | --- |
| Claude | `claude/*` or `gameplay/*` | Gameplay and releases. Owns shared rules and data, server, saves, multiplayer, AI, guns, economy, balance, quests, map layouts, integration and regression tests. Coordinates publication and obtains owner approval. |
| Interface (former Gameplay chat) | `ui/*` | Screens, HUD, controls, responsive layout, accessibility, presentation tests. Reads game data. No new gameplay branches. |
| Graphics | `art/*` | Models, icons, environments, buildings, materials, lighting, animation, `client/render/` and model bindings including `client/ui/fieldModels.js`. |

Coordinate on [issue #129](https://github.com/jharig602/kestrel-line/issues/129) before edits cross these boundaries. Claude flags client edits. Interface and Graphics flag shared or server needs there. Agree on an owner before touching the same UI, input or rendering file. Keep saves private. Keep client imports out of server code.

For each new item Claude gives Graphics and Interface its permanent ID, category, grid footprint and capacity, slots and compatibility, appearance key, intended role and visual notes in the PR and links it from #129. Graphics confirms floor, worn, fitted and inventory views where applicable, identifies placeholders and reports binding changes. Interface keeps those bindings and uses the shared stats. Record asset provenance with the change.

## Working together

1. Create a feature branch from current main. In its PR, record the owner, base commit, scope, changed files, test results, conflicts and outstanding work. To coordinate before merging, check the other branch or PR. Main only shows merged updates.
2. Before release, fetch main again. If the active game folder changed, apply just your changes to the latest game and resolve overlaps. Keep the newest five game folders, and delete the oldest with each release. Never force push.
3. Run every test/*.mjs file inside the active game using Node 24 and check the affected screens in a browser. Check phone and desktop layouts for UI changes. Include each failure in the handoff.
4. Coordinate one release at a time. Bump client/version.js, give the combined game a fresh game- folder using the first ten characters of its Git tree ID, and update the root index.html and README.md. Record the release below. Confirm the new folder contains the other chat’s changes.
5. Use a pull request. Merge and publish only with the owner’s approval for that release. Verify the live version and changed files on GitHub Pages after deployment.

## Latest work

### v2.43 • Graphics • game-e61e17f440

Based on v2.42 at 519670e. Quay, Bakehouse and Dispatch cover Pass 4 positions 49–84. Preserve the buildings’ cutaway signs, porch lights and snow coverage in future merges. All changes are visual, with accompanying tests and records. The equipment portraits from v2.42 remain in place.

These three sets bring the published total to 497 of 1,660 original IDs and 311 of 428 fitted appearances. The 52 additional quest items remain separate. Assay starts at position 85. Coordinate through #129 and leave #111 in draft.

Reviewed 162 matched map captures across Freight Yard and Millrace, including the winter roof profiles, street elevations, 1× outside views and interior cutaways. Replayed the 18 exterior cameras on the v2.42 base and matched all 36 facade and roof records in the assembled release, including fitted signs, light housings and snow weights. The existing cutaway can hide portions of exterior lettering near windows. The mill and wages office signs now lift away when entering.

Chromium booted the packaged build at 1280×720 and emulated 844×390, loading 581 modules in each run without script errors. No physical-device frame rate measurement. The separate #129 map audit concerns the older trawlers and spawn cover. This release changes neither.

All 286 Node tests passed, including 3,976 menu interactions over ten saves, building openings, lighting fixtures, the seasonal calendar, snow, gear icons, stowed sidearms and the Bivouac. The item registry has 919 entries, with all IDs accounted for. Preserved 20 unchanged score files by Git reference with metadata checks only.

### v2.42 • Graphics • game-2408aba2f1

Based on v2.41 at 6b4d6a6. Keep the gearTiles mapping, sheet dimensions and loading fallback. The same inventory icon function serves the stash, trades and inspection panels. Keep live weapon configurations dynamic and separate from these portraits. Existing death screen, mail, AI and Bivouac changes remain intact.

Ash and Cairn bring the release total to 461 of 1,660 original IDs and 311 of 428 fitted appearances. The 166 inventory portraits have no extra credit in this count. All 52 additional quest items remain in place. Coordinate through #129 and leave #111 in draft.

All 283 Node checks passed including the new 166-icon coverage test and 3,976 menu interactions across ten saves. Chromium verified each icon at 42 and 28 pixels per inventory cell and tested replacement of 14 fallback images on reconnect. The original disconnect test timed out while request interception was ending. Reran it after waiting for intercepted requests to finish. Separate 503 and network interruption checks passed. Phone sizing used touch emulation. No physical device timing claim.

All 24 Ash and Cairn pickups matched their reviewed geometry and projected bounds at two zoom levels in Resort. The close views were pixel-identical, with minor differences outside the models in the two wider views. The inventory audit found all 919 item IDs. The 20 unchanged audio recordings were preserved by Git reference, with metadata checks only.

### v2.40 • Graphics • game-c9df58c309

Based on v2.39 at 2bdf764. The corner pin and the Coats pin are separate controls. The dressing bench reflects every level of Scrounger, Deep Pockets, Street Legs, Patch Job and Known Face. Ready tracks and the overview still use Claude’s parts and inventory checks. Retain both positions, the tab pairing and the corner selection path in later interface changes.

Stamp and Anvil bring the reviewed release total to 437 of 1,660 original IDs and 287 of 428 equipped appearances. All 52 additional quest items remain in place. No gameplay, progression, save, map, climate or audio changes. Coordinate through #129. Leave #111 unmerged.

All 278 Node checks passed. The local start-page fixture needed the tested index linked at the expected path. The touch fixture now checks the underlying label and panel visibility so CSS uppercase headings work. Both corrected checks passed.

Chromium at 844×390 with simulated touch and 1440×900 with a mouse verified both markers, the adjacent tabs and zoom. Verified the fallback view, all five ready tracks, 19 stations and 15 bench changes. Inspected the dressing area at multiple upgrade levels with shadows. These were software-rendered checks, not device performance tests.

Checked all 24 updated pickups at play and close scale in Resort against the reviewed views and ran the fitted-model checks. Inventory covers 919 item IDs. The 20 existing recordings were preserved by Git reference and checked by metadata only. Audio playback was outside this test.

### v2.34 • Graphics • game-c70dc9a4da

Based on v2.33 at 6ef23c7. Includes Claude’s controller, container and take-all changes. The active folder contains 980 game files. Of the 24 changed paths, 23 cover the Bivouac, the last eight quest items, their review entries and tests. The other sets the version. The practice simulation, floor loot rules, saves, station data, climate and score files are unchanged.

All 52 extra quest items now have their own floor and pack art. Release counts for the original queue remain 413 of 1,660 and 263 of 428 appearances. Pass 4 is separate. Rebase future interface work onto client/ui/bivouac.js, client/ui/cabin.js, client/ui/stationStrip.js and client/touch.css here to retain the new anchors, artwork and loading view. Keep #111 in draft. Coordinate through #129.

All 268 Node 24 tests passed on the corrected build. The first run flagged two GLSL clamp calls and the workshop callback name in test/names.mjs. Equivalent min/max expressions and the name drawStation resolved those flags. No test edits. The audio size check used Git metadata for the 20 unchanged recordings.

Checked 19 station selections, arcade hit area, icons and zoom in Chromium with 844 × 390 touch and 1440 × 900 mouse layouts. The room tests cover all 43 upgrade steps and three prizes, including a check against practice target positions. The initial isolated pickup comparison differed because the operator was at a different point in the animation. Repeating the original order matched all 52 close-ups exactly and passed all playing-distance comparisons. The three later fixes affect only the shelter, outside the raid renderer used for those comparisons. The menu checks used software rendering, without hardware performance measurements. All 919 item IDs remain present.

### v2.32 • Graphics • game-87ba48e646

Based on v2.31 commit e7a5680. Eight changed game paths cover five quest art modules, the review tool, regression tests and the version. Existing game logic, saves, UI, item data, maps, climate and scores are unchanged.

Records, Objects and Prints bring the quest additions to 44 of 52. The original and appearance queues remain at 413 of 1,660 and 263 of 428. The last eight quest items and the larger Bivouac are staged separately. Coordinate releases through #129. Keep #111 unmerged.

QA covered 263 checks, including the 20 existing score sizes verified by metadata. All 919 item IDs remain present. Tested 44 unique quest models in the Resort renderer at playing distance and close up. Confirmed mesh attributes, positions, shadow handling and projected bounds against the reviewed fixtures. Close views matched pixel for pixel. The wider shots showed minor rendering differences, most visibly in the first frame. Small lettering needs zoom. No physical phone or PC performance claim.

### v2.31 • Graphics • game-639c6cbb47

Based on v2.30 commit 67d9db0. The 31 changed game paths cover Freight Yard, quest pickup models and pack art, inventory review tools, tests and the version. Preserves v2.30 hires, controller icons, stash links, Bivouac list, profiles, items, calendar, weather and score files.

Basin and Harbor close Pass 3. That brings the release to 413 of 1,660 original entries and 263 of 428 supplementary appearances. Eleven of the 52 additional items are included. Coordinate through #129. Keep #111 unmerged.

All 263 automated checks passed on the combined v2.31 game. Checked all 956 entries against the folder manifest. Audio size checks used Git metadata. Audio playback was excluded from the local visual checks.

Reviewed 24 Freight Yard views including the engine room floor, individual roof cutaways and winter accumulation. The open-door camera still cuts narrow strips through roofs including the Wheel Foundry sign. This appeared in the original review frames and remains unchanged. Verified the numbered Exchange Bank plate, warded keys and hotel master key in individual ground and inventory comparisons. The model code is identical to the reviewed key group. Inscriptions need close inspection.

Checked deployment and kit inspection at desktop size and in simulated landscape touch mode. Two controlled Squad Lineup openings and hire portrait inspections with the Fjord 10 and Stub succeeded. Software WebGL took about 62.2 and 44.1 seconds from deployment to the lineup. The earlier first-open freeze on a physical PC still needs hardware confirmation.

### v2.29 • Graphics • game-7eee3d3e6c

Based on v2.28 commit 9a3b8da. The 24 changed game paths cover Checkpoint and Freight Yard buildings, the overhead sign, metal roof seams, equipment, tests, both art ledgers and the version. Gameplay, the interface, profiles, item definitions, calendar, weather, lighting and existing score files carry forward.

Longspur, Crossing and Pier bring the release inventory to 389 of 1,660 original entries and 263 of 428 supplementary appearances. New quest objects and the Bivouac art review have separate inventories. Coordinate through #129. The tracking draft in #111 must remain unmerged.

All 256 checks passed on the combined game, including the v2.28 pursuit, quest and squad changes. Recording sizes were verified using the unchanged Git blob metadata. The isolated visual tests excluded audio playback. Checked 925 game entries and compared 84 Longspur model configurations with the reviewed equipment.

Reviewed 24 in-game building views at the recorded camera positions. The warehouse board sits above the canopy. The Dry Dock 9 sign clears the operator at the bridge stairs and the lower edge of the room stays clear inside. Sheet metal has continuous seams. Compared roofs in winter and summer. Buildings adjacent to Freight Yard differ from the advance preview because Basin and Harbor will ship separately. The straight ground transition by the Hull Workshop remains visible.

Squad Lineup and the hire portrait both opened twice in Chromium with Fjord 10 and Stub equipped. Neither sidearm showed stretched geometry. Software WebGL took about 85 and 47 seconds from Deploy to Lineup. These runs cannot resolve the earlier physical PC freeze report. Inspected the desktop and simulated touch equipment views at 1440 × 900 and 844 × 390. No layout changes in this graphics release.

A cold-start image of Meadow Beam showed a lighting difference from its review image. Repeated the test with Canter and Carriage preceding Longspur, matching the original frame order. All 24 Longspur crops matched pixel for pixel at both zoom levels. No equipment edits were needed.

### v2.27 • Graphics • game-897587f8f1

Based on v2.26 commit 742b196. The 20 changed game paths cover Checkpoint building art, fittings, magazines, tests, both art ledgers and the version. Gameplay, the interface, profiles, item definitions, calendar, weather, lighting and existing score files carry forward.

Press, Canter and Carriage bring the release inventory to 353 of 1,660 original entries and 251 of 428 supplementary appearances. New quest objects and the Bivouac art review have separate inventories. Coordinate through #129. The tracking draft in #111 must remain unmerged.

All 251 tests passed. Reviewed eleven matched Checkpoint renders, including all six exterior views at 1×, three street close-ups and two winter roofs. The Print Works sign clears the window piers and snow leaves the chimneys visible. The existing diagonal sight cutaways and the repeating pattern on some roofs remain visible.

The two ordered traffic samples covered 256 raids on each of eight maps per sample. All five inventory tables matched the saved reviews. The local audio check used file sizes from Git metadata. The only missing requests during the browser checks were for omitted recordings. All 20 score blobs retain their original references.

All 144 model checks matched the reviewed equipment, covering loose, installed, held, stowed and inspection models. The 48 field crops from Resort matched the reviewed images pixel for pixel at both zoom levels. Small pistol magazines are still hard to distinguish in grass at 1×.

The desktop and touch inspection checks passed. Both simulated Squad Lineup launches with the Fjord 10 and Stub shotgun reached Imre’s portrait without visible spikes or a graphics context loss. Deploy to lineup took 77.9 and 51.7 seconds under SwiftShader. The PC first-open freeze still needs confirmation on physical hardware.

### v2.26 • Graphics • game-97d9e86091

Based on v2.25 commit 3a27c6d. All thirteen incoming file changes are retained apart from the version number. The release changes 25 game paths, limited to graphics, the model binding, tests, the two art ledgers and the version. It preserves the calendar, light sources, weather, gameplay, profiles and UI.

Busker, Hatter and Post bring the release inventory to 317 of 1,660 original entries and 227 of 428 supplementary appearances. The added quest items remain outside those totals. Work after Post stays in private checkpoints until its release. See #129 for coordination and #111 for progress only. Never merge the prototype in #111.

All 248 tests passed. The Busker checks covered 388 mounted combinations, 120 stowed sets and 17 weapon states. The grip test covered 1,323 magazine clearances. The audio size check used the existing Git tree metadata for 20 recordings. The local graphics test server omitted the audio files and only those URLs returned 404. All 20 blob references are unchanged.

The eight-map inventory audit sampled 256 raids per map in each of two ordered runs. All five tables matched the reviewed batch. Seventeen Checkpoint renders matched the saved camera positions, including all twelve sites at 1×, three close views and two winter views. Nearby structures now appear together. Trees can partly obscure Motor Pool, and the existing visibility system still cuts diagonal openings into roofs. Further surface work is pending.

Inspection opened at 1440 × 900 and 844 × 390 with touch emulation. In a local two-person Squad Lineup fixture, Viper carried a Fjord 10 and Imre carried a Stub shotgun. Both attempts reached the lineup and Imre’s portrait without visible spikes or WebGL context loss. Deploy to lineup took 86.6 and 70.3 seconds under SwiftShader. The first-open freeze reported on PC remains unconfirmed on physical hardware.

On Resort, all twelve loose items rendered at 1× and close range. Five assembled weapons rendered with their fittings and magazine geometry intact. The three views returned zero WebGL errors. At 1× small fittings still occupy very few pixels and can be difficult to distinguish against grass.

### v2.24 • Graphics • game-57e9844a58

Base 037c277, Claude’s v2.23 release. The 32 game files include 19 renderers, one model binding in client/ui/fieldModels.js, nine tests, two review tables and the version. The five v2.23 UI and CSS changes remain byte-identical. The server, shared data, item IDs, saves, maps, clock, lighting and weather are unchanged. Rotate out game-244a2863e8 (v2.19) to keep the latest five builds. Leave #111 open for the graphics handoff. The trade bench in #134 is separate.

This release brings the original inventory to 281 of 1,660 reviewed models and 215 of 428 supplementary appearances. Pass 1 and positions 1–60 of Pass 2 are in this build. The 52 additional quest objects remain a separate queue.

- Rime covers positions 35–47, with six weapons, three magazines and four fittings. The Rime comparisons are in the Torch armory review set.
- District covers nine boss appearances. The portraits and their field views use the same IDs. Refinements to five exposed faces count once within District.
- Hollow covers positions 48–60 with the Boar 12, the Breakwater magazine and eleven fittings. Tailboard keeps the same eight ribs on all stock lengths. The Hollow and District review sets and all matched captures stay outside the game.

All 244 test scripts passed on game tree 57e9844a58d882ba729b19cf3049fd8b4814cb7d using Node 24.24.0. The menu test completed 4,028 presses and ten saves. The compactAudio check used the filename and size inventory of the 20 original recordings. Browser requests for lobby and deploy music returned 404 in the local test environment. The Git score subtree is unchanged. No playback was assessed.

Rime passed 773 compatible attachment checks and 224 mounted and stowed examples. Hollow passed 596 fitted examples, 240 stowed sets and 808 shell poses across the Boar and control shotguns. The first trial on the older base exposed a discrepancy in the Tailboard stock. Extending the stock added a rib. The model now spaces eight ribs across the cheek rest. The original 312-item supply test passes, as does a new check across compatible stock lengths. Other checks covered 147 grip stops, 1,323 magazine clearances and 20 drum magazine profiles.

The game camera and closer views showed all 26 items and nine bosses on Resort, day 201. All eight field frames reported zero WebGL errors. Boss checks included four poses per character, depth and shadows. Separate comparisons of five exposed faces show clearer eyelids and facial hair. Skin grain remains apparent at extreme magnification. Eleven matched Yard drops confirmed that highlights follow the ground without the straight cutoff on the goggles and ear defenders. Ground geometry checks covered 254 placements.

The gear inspector rotated successfully at 1440×900 and with simulated touch at 844×390. The PC fixture used the Fjord 10 with Hollow and Prism, and Imre carrying the Stub. Both previews and both portrait views loaded without the earlier spikes. On software WebGL with tests running concurrently, deployment to lineup took 89.2 seconds then 46.7 seconds. These times include field setup. Studio work reduces repeated shader linking and limits how long the shared material stays cached. The original first-open stall on physical PC hardware remains unverified.

The heavy magazine adjustment removed 111 measured bevel intersections in each of the dropped and stowed configurations across Anvil, Sleet and Hail. All 30 matched close-up pairs were reviewed, including Basin reloads and nine unchanged heavy-weapon controls. The review fixture originally specified a drum for a box reserve. All 27 fixture loadouts now match the registry on both builds. An executor disconnect interrupted the extra field comparison of these combinations. Finish those 14 supplemental pairs as follow-up QA. This adds no review credit. All original Rime, District and Hollow comparisons are complete.

### v2.22 • Graphics • game-25b2536d02

Base f044d5a, the v2.21 story release. Graphics changes cover 13 renderer files, five tests and two review tables. The version brings the total to 21 game files. Keep the five newest builds by rotating out game-1d0cba59e3 (v2.17). The shared data, item IDs, saves, server, maps, seasonal weather, lighting system, clock and UI files remain as shipped in v2.21. Leave draft #111 open as a historical handoff. Interface drafts #131 and #133 remain separate.

The original list now has 255 of 1,660 reviewed models and 180 of 428 reviewed supplementary appearances in this build. Pass 2 positions 1–34 follow the completed first pass. The 52 keys and quest objects in the Additional section are separately tracked. They still use their existing treatments.

- Yard and Bastion cover positions 1–11 and 12–22. Each has an individually reviewed loose and worn model. The matched views in Kestrel-Line-Yard-Kit.jpg compare against game-1d0cba59e3, then that build with Yard applied.
- Torch covers positions 23–34. The comparison in Kestrel-Line-Torch-Armory.jpg starts from game-7a4fa26527 with Midnight and Ember applied. The three magazines use their existing compatibility and feed locations. Inspection evidence stays outside the game.

Release checks and limitations

- The first suite passed 236 of 237 scripts. lineEquipment expected a vertex more than 230 mm forward of the head origin. Both new Snowblind lenses use a recessed 226 mm centre and a 227 mm front ring. The revised test locates both centres and rings on the head bone, including their 84 mm separation. Removing the goggles or substituting a monocular fails the new check. No model dimensions changed.
- In local Chromium, a test-only planner fixture supplied the Fjord 10 equipped with Hollow and Prism, the Freight Frame and Imre with a Stub Twelve. The two squad renders and portrait checks completed. Deploy to lineup took 167.6 and 77.3 seconds on software WebGL with other tests running. The longest observed main-thread task took 16.5 seconds. The reported PC freeze remains open pending hardware testing. Both runs used the first candidate, whose only game tree difference is the lineEquipment test. All runtime blobs match.
- Both inventory exports for the original list, the usage breakdown and the appearance queue retain all prior entries. Traffic counts are unchanged. Evidence and comparison images remain outside the game. The smallest fittings are only a few pixels wide at play distance.
- Git metadata supplies the unchanged recording sizes for the compactAudio test. Local browser checks omitted playback and returned 404 for missing lobby and deploy music. No recordings were added or changed.
- Node 24.24.0 passed all 237 scripts on the corrected tree. Menu coverage includes 10 saves and 4,028 presses across 50 button types. The asset register uses Git blob IDs, including the unchanged audio inventory.
- Desktop at 1440×900 and touch emulation at 844×390 both showed the correct version and opened the gear inspector. The footer crops the lower part of the Roughneck button on initial display at 844×390. Reported to Interface on #129.
- Resort, clear day 201 at 13:00, shows all 34 loose items at 1× and in detail, with an equipped operator in each scene. The field fixture uses synchronous posing. Six renders returned WebGL error 0. The operator partly overlaps the nearby Marshal Six in the grouped test. The isolated views show it unobstructed. The rarity glow can show a straight cutoff where the sprite meets the terrain. A separate graphics correction is in preparation. No performance claims for physical devices.

### v2.20 • Graphics • game-1aeadb7db5

Graphics based on main d0327a7 (#130), preserving the deployed v2.19 game at 0fbb8ac (#126). The change covers 28 game files including the version, keeps the latest handoff and rotates out game-4fa04a19f1 (v2.15). Viper and Roughneck names and the original IDs are unchanged. The UI team should retain the attachment routing in client/ui/fieldModels.js, including mod-fold. No gameplay, character save, loot, weather, clock, map layout or balance changes.

This build includes 221 of 1,660 original models and 146 of 428 supplementary appearances reviewed. Pass 1 is complete. Preserve the 16-pass order and check the four inventory exports. Pass 2 and later work stays separate. Never merge the historical draft #111.

- Ember covers positions 49–62, with 14 originals and 14 fitted views. Kestrel-Line-Ember-Armory.jpg compares the isolated armory against game-7a4fa26527 plus Midnight. The review includes 84 studio frames and 10 Resort frames. At 1× the smallest parts are a few pixels wide.
- Arcade and Depot cover positions 71–96, with 13 frontage and roof pairs. Kestrel-Line-Checkpoint-Arcade.jpg and Kestrel-Line-Depot-Fronts.jpg use game-7a4fa26527 as the visual baseline. The paired wall, roof, 1× and interior views include separate winter checks on the new roofs. Static signs had obscured the new cinema and customs lettering. Both signs now lift with the building. The clock has a fixed dial. The comparison images remain in the owner's Library.

Release checks and limitations

- Node 24.24.0 passed all 233 scripts, including 10 saves and 4,028 presses across 48 kinds of menu button. The four inventory exports retain the v2.19 usage counts and add 40 originals and 14 supplementary appearances. The asset register check uses Git blob IDs. The compactAudio test used the existing GitHub directory listing and byte sizes for 20 recordings. Local browser tests omitted audio, so requests for lobby.mp3 and deploy.mp3 returned 404. Playback remains untested.
- Local Chromium loaded the menu and gear inspection at 1440×900 and simulated touch at 844×390. For the Squad Lineup regression a test-only planner fixture supplied a Fjord 10 with Hollow and Prism, the Freight Frame and Imre with a Stub Twelve. The two lineup renders had intact figures and gear. With software WebGL the two runs took 181.2 s and 103.6 s from Deploy to the lineup probe. The longest observed main-thread task was 24.2 s. The PC freeze report remains open pending hardware testing. Frame rates on real devices are unknown.
- The first field test stopped before loading the game because the runner tried connecting to port zero. The first street run produced three good play views and a blank winter roof capture. inspectSite skips a scene with an actor even when WebGL returns zero. The retest uses a fresh scene and checks image content. Both corrections were confined to the test harness.
- Buildings still use the normal cutaways. Trees, streetlights and neighboring buildings can partially obscure the player and affect interior comparisons. The Rail Office canopy now clears the lamp and snow. Small trim has no separate snow layer. The closed garage panels are scenery over solid walls. Entrances, windows and collisions stay in place.
- Coordination on #129 covers the quest changes and the interface team’s stash, inventory and HUD work. #131 at e800e40 changes locker.js and quartermaster.css in the game. Its preview loader stays separate. Rebase future work on the active folder. Track future FINDS and KEYS pictures separately from the original inventory.
- The isolated winter retest passed with a visible snow layer on the Customs Annex on day 18. I compared it and the three day 201 street captures with their reviewed frames. All four and both Resort views returned zero WebGL errors. All twelve release screenshots passed the nonblank check. The release retains the original lighting and seasonal controls.

### v2.19 • Gameplay handoff to Claude

[Release #126](https://github.com/jharig602/kestrel-line/pull/126) merged at [0fbb8ac](https://github.com/jharig602/kestrel-line/commit/0fbb8ac8129808c816d41914c0ff26b3a9c5242c). [Pages passed](https://github.com/jharig602/kestrel-line/actions/runs/52565707987). The public menu showed **v2.19 · 244a** and **6 to 8 Vipers** at Crossing. The loader uses `game-244a2863e8`. All paths below are relative to that folder unless marked root. Always follow the current loader for the next release.

**Next release slot:** Graphics v2.20 from the live build. Claude owns gameplay and releases going forward. Observe the existing v2.20 reservation. The owner approves each release. Record the exact main commit, folder, Pages result and changes to IDs, sockets or interfaces on #129 after deployment.

#### 1. Branches and work in progress

Snapshot after #126, before this documentation PR. Checked both pages of refs and closed PRs. Of 137 branches, 121 tips matched a merged PR head. The other 16, including main, are accounted for below. Keep the history. A surviving branch name alone does not mean its changes should be applied.

| Branch or thread | What to do |
| --- | --- |
| `main`, `claude/systems`, `gameplay/medical-markings` | Main includes Claude’s v2.18 at 378f84a and the complete #126. Use main. The branch preview 6ee32a7 lacks the last four balance changes. The tested game folder from a3ac047 shipped unchanged. |
| `art/field-materials-204` • #111 | Only open draft at the release audit. Historical prototype and progress ledger. Keep unmerged. Graphics reports 242 of 1,660 original IDs reviewed at this snapshot, 181 live through #128. The 428 supplementary appearances are separate. Follow the latest #111 counts. |
| Graphics staging on #129 | Three patches staged separately for v2.20 including Ember and 13 Checkpoint frontage/roof pairs. Graphics reports a 27-path rehearsal including tests. Graphics found no overlap with the integration preview. Recheck actual paths before merge. The extra candidate change was confined to shared/tuning.js. Preserve `mod-fold` and the other bindings in client/ui/fieldModels.js. |
| `art/field-vehicles-wip-5a69047` | 879b0f4 parked an unfinished vehicle patch. Compare individual assets with shipped vehicles and ask Graphics which gaps remain. Never apply its loader wholesale. |
| `gameplay/anatomical-aim`, `gameplay/squad-logistics`, `gameplay/stash-scroll` | Closed #112, #113 and #101. Aim shipped through v2.11, squad changes through v2.12 and the horizontal stash fix through v1.92. Do not replay these patches. |
| `maps/long-raids`, `art/equipment-models` | Historical #81 and #106. Check v1.79 and the equipment model integration in the history below. Both the expanded maps and the gear are already present. |
| `art/full-raid-detail`, `art/raid-photorealism-204` | Earlier graphics work at cd774a8 and the old v2.03 base 076cca8 respectively. No current release work assigned there. |
| `next/field-station`, `next/handler-art`, `next/mountain-art`, `next/tailor-art`, `next/tailor-fitting` | Older deployment desk, portraits, icons and wardrobe experiments. No open PRs. Exact parity of each historical asset is unverified. Compare individual assets against current main before reuse. |

#### 2. Known problems and limits of verification

- Cold loading can outlast the initial squad gate. With software WebGL and eight test workers, one browser run timed out waiting for Start raid. Another spent over two minutes drawing terrain and returned to the menu. An isolated run on the same candidate entered Crossing at 730/730 HP and 100% blood. This is a workaround for the test. Graphics should profile terrain, first portraits and thumbnail preparation. Claude should check the 120-second initial gate in server/assembly.js and SQUAD.GO before changing timing. Reproduce on ordinary hardware first.
- The final 230 Node scripts passed. The menu test exercised 4,028 actions on ten test saves. Desktop and emulated touch covered medical and quest screens. No physical phone, Steam Deck, controller or remote squad validation for this release. Test mixed-role squads, competing transfers, reconnection during preparation, manual readiness and guest recovery before claiming those device or network cases.
- The public role text is Viper and Roughneck. An old character may still have a callsign containing the old role. Keep player names intact. Rank Close previously fell below the viewport. It is now outside the scrolling list. Keep small-screen scrolling checks for ranks, stash, mail and searches.
- The v2.18 audit below still matters. Four-player simulation can undershoot survival because simulated shooters fire past allies. Expanding 5.45 beat penetrating ammunition on mixed body hits, with penetration winning chest-only tests. Other calibres still need that comparison. The latest solo estimates were noisy and the Hotel sample used 2.35, while the shipped value is 2.3. Do not quote the sample as a measured rate at 2.3.
- Graphics previously reported a lamp crossing the Bonded Stores sign. Confirm it against current art. The parking branch and this visual issue are not evidence of a collision change.

#### 3. Owner decisions and queued work

**Owner direction.** Both sides use the same gun math and equipment effects. Evaluate recoil, spread, hits and time to kill at multiple distances, level 1 and max, bare and best-equipped. SMGs should be effective beyond point-blank range. Keep model, class and general skill progression. Two long guns plus a sidearm-only slot. Drawing a sidearm beats a full reload. Slinging a long gun takes longer even with a drum. Count hardware on both guns.

Keep insurance while gear survives successive raids. After a lost item returns, charge again. Repair rolls have remaining uses. Mixed raid-found and ordinary ammo can stack silently and lose the found status on the mixed stack. Restacking is timed in raid and instant outside. Allow healing, eating and magazine operations directly on accessible loot. Gunsmith and stash ammunition access belong before deployment. Keep squad planning manual, preserve teammates’ readiness, and allow a forced refresh only when everyone is safely back. Use the same squad view for everyone, with private inventory operations remaining private.

The owner wanted useful budget and mobility builds, rare high-end hauling gear and dependable quest supplies. No new universal rarity percentage, fixed resale percentage or separate unpublished price list was approved. Use the live data in section 4. Keep all previous items. Favor paid gear and coordination over swarms, cap optional hires by human count, keep difficulty set at entry and avoid an aim advantage for bots.

Spread worthwhile loot and multiplayer-completable objectives into the expanded districts. Include bosses, guards, trophies and cosmetic challenges. Play continues after the Postmaster Case. Keep one of each guest keepsake for The Guest Shelf. Preserve fictional public names and stable keepsake IDs. Keep outstanding permissions on hold. Teach movement, looting, healing, loss and extraction during early play. Keep medical cues aligned with treatment labels and make quests distinct from raid activities.

**Map direction.** The owner withdrew the proposed scav boundary. Do not restart that project. Preserve current live mechanics unless a separate change is approved. No accidental crate-blocked doors. Deliberate obstacles must fit the room. Favor lifelike local props, flank routes, sheltered revive spots, group-sized paths, shielded spawns and cover roughly every 5–10 metres on major approaches. Review routes, spawns, evidence and loot together before changing map difficulty. Never multiply enemy counts simply by map area.

**Requests still to schedule, in request order.** No additional confirmed unfinished gameplay feature was identified in #126. Check prior work before treating a review as a new build.

1. Recheck objective reachability and worthwhile loot after future map changes. This is ongoing validation. The current quest audit passed on both layouts.
2. Deferred by the owner: a 20–50 person outside demo, then only if warranted, separate public demo and private full game, then a store page. No approval for tracking, payments, ads, repository visibility changes, store accounts or publication. The later shared art/audio folder proposal is also unscheduled.
3. Interface scope agreed after the gameplay transfer, in original discussion order: main menu, stash, traders, quest journal, raid HUD, Bivouac, post-raid report, Gunsmith, settings. Existing screens are live. The new presentation pass is separate. Start small with the stash, then coordinate the HUD. No version reserved by Interface.

#### 4. Where to change things

| System | Implementation and constraints |
| --- | --- |
| Weapon handling and recoil | shared/items/weapons.js supplies WEAPONS, handling, modEffects, gunTag and jamChance. shared/sim/weapon.js owns stepWeapon, spreadOf, reloadWork and switchWork. It counts fitted hardware and both magazine shells. Health and strain feed the same calculations. shared/data/training.js credits general, class and model skills. Keep playerWeapon an alias, and test both AI and player paths. |
| Aiming and impacts | client/bodyAim.js and client/aimAssist.js map input. shared/sim/anatomy.js builds body volumes and castBody. shared/sim/shots.js and ballistics.js trace projectiles. server/combat.js resolves combat with shared/rules/damage.js, shared/items/armour.js and shared/sim/health.js. Aiming at a part still allows spread, motion, cover and an earlier intersection. |
| Ammunition and fittings | shared/items/ammo.js holds 39 ammunition definitions. registry.js defines sizes, values, fitsMag, fitsPart, defaultAmmo, capacityOf and weightOf. magazines.js handles swaps and retrofit. feed.js stores mixed runs from base to feed lip. The next round is at the lip. Store homogeneous loads compactly. Preserve magazine identity and null for an empty well. |
| Loot | server/loot.js rolls weighted rows, tagged pools, priority finds, regional and quest draws, stock and loose items. server/lootOdds.js categoryPick reserves protected hand-ins first. gradePick chooses among nonempty bins then uses itemWeights inside a bin. Danger bands 1–3 use general weights 69/27/3.8/0.2, 53/34/9/4, 30/32/21/17 and equipment weights 65/29/5.6/0.4, 46/34/17/3, 29/34/27/10 for Common through Exotic. These are conditional weights. Keys, Unique, keepsakes, evidence and extra finds have separate paths. Never infer a raid-wide drop rate from one row. |
| Handlers, stock and market | shared/data/traders.js holds contacts, stock, introductions, loyalty and buy preferences. shared/data/dispatches.js selects dialogue. At tiers 1–4 reputation/spend thresholds are 0/0, 1/60k, 3/260k, 6/700k. shared/data/rotation.js changes supply at UTC midnight. New supply costs ceil(base × count × (1.12 − .03 × tier) × rate), rate 1.18 short, .85 deal, else 1. Three shortage units per daily allowance. Preferred resale share .54 + .03 × tier, other accepted goods .30, wanted multiplier 1.35. Currency is separate. server/economy.js validates quotes, stock, insurance, buyback, repair, workshop and flea. Starting funds 45,000 mk. Flea unlock 4. Insurance costs 9% of insurable value. Return delay is 19 minutes, halved by radio level 2. |
| Quests and story | shared/data/quests.js combines 95 Viper and 28 Roughneck jobs. See districtJobs.js, line.js, evidence.js, postmaster.js and threat.js. server/quests.js validates availability, progress and turn-in. A visit may require a successful exit. A hand-in consumes qualifying items. server/ai/orders.js selects eligible visit/search/cut/restore locations too. Keep zone IDs and goal order stable. Postmaster circuit uses cleared map IDs and rounds. server/fieldEvents.js and incidents.js are activities. client/ui/questSignals.js, mapTasks.js, raidOrders.js, raidAtlas.js and orderPanel.js keep role counts, story marks, marker cycling and floor tracking consistent. |
| Time, weather and map generation | shared/world/day.js runs at 8×, three real hours per game day. year.js uses a 365-day loop from UTC 2026-01-01. Start from host time, recover raid time from elapsed seconds. Keep trader, boss tour and calendar clocks distinct. client/weather.js presents conditions. shared/world/maps/places.js → index.js mapDef/loadMap → district.js and longRaids.js → shared/world/floors.js. Recheck doorways, stairs, nav, controls, exfils and evidenceSites. Root QUESTS.md is a historical review. Current code and tools/questAudit.mjs decide validity. |
| Population and hires | shared/tuning.js RAID.THREAT is [[min,max], boss chance, allowance]. shared/data/threat.js rolls seeded headcount and rotates eligible crews every three real days. server/raid.js creates actors. server/ai/brain.js, orders.js, rooms.js, hires.js and sections.js drive behavior. shared/data/crew.js and server/crew.js share the Bunk Room with separate rosters. Solo has up to two hires, duos one total, larger human groups none. Roughneck reputation limits still apply. Existing infirmary levels reduce absences 3/2/1. Ridgeway costs 9,000 mk per remaining raid. |
| Loot queue and packing | server/raid.js enqueue, finishTransfer and stopAction revalidate the source at completion. No reservation. One active plus eleven pending, 0.25 s + 0.05 s per extra external cell capped at 0.75 s. Movement, damage, fire, reload or disconnect can interrupt. Keep completed transfers. A fire press releases the transfer and can fire on that press. shared/items/inventory.js stowLoot tries compatible empty gear and wallets/rings first, rig for ammo/mags/grenades, pockets for these and consumables, bag first for ordinary loot, then fallbacks. Explicit drag and shift-transfer intent must survive. packSwap.js uses bounded packing. A failed or interrupted swap leaves the old kit intact. |
| Gunsmith and squad | client/ui/gunsmith.js, preparation.js, roster.js and planner.js render shared item stats. server/preparation.js checks ownership, locked spares and supplies before committing. server/assembly.js and squads.js control readiness. server/session.js validates requests. server/swap.js and shared/data/logistics.js cover trade and public needs. Keep prep out of live raids. Check both host and guest views, a canceled change and a simultaneous ready-up. |
| Medicine and damage | client/ui/injuryStatus.js and treatment.js share symbols. server/aid.js handles squad supply. See server/raid.js, server/care.js and shared/sim/medicine.js for treatment. Treat heavy bleeds before light bleeds. The current URGENCY array places fractures before ordinary wounds, then blacked limbs. Food and water follow injury care. Within a priority the owner favors head, neck, chest, legs, hands, feet, then other parts. Temporary stabilization is distinct from a cure. client/ui/healthBars.js presents HP and blood. |

#### 5. Save and compatibility rules

Treat all existing keys, IDs, enum values and positional fields as persistent contracts. Add fields with safe defaults. If a rename or reorder is truly necessary, implement and test a migration first. Never use display names as keys. Keep multiple clients on the same build. See the frozen index below and the [exact release source](https://github.com/jharig602/kestrel-line/tree/0fbb8ac8129808c816d41914c0ff26b3a9c5242c/game-244a2863e8) for the original field definitions.

| Boundary | Keep stable |
| --- | --- |
| Careers and recovery | client/careers.js retains the original slot, optional query suffix, `kestrel.selected.` selector and `kestrel.career.` numbered slots. Preserve the original slot derivation in base() without logging it. client/backup.js uses the `kestrel.save.` namespace, `kestrel-line save` format and `kestrel.before` one-deep rollback. client/recovery.js uses IndexedDB `kestrel-recovery` version 1, store `careers`. Do not put user exports, real save data or credentials in tests, issues or screenshots. |
| Files and multiplayer | Preserve profiles, clock and raids JSON paths, numeric log pages and the .last fallback where used. server/record.js pages logs in 100s. shared/data/saveFiles.js defines what travels. Personal backups and market.json stay local during squad transfer. Export/import has its own allowlist including market data. See client/solo.js, moveSave.js, backup.js, server/profiles.js and record.js. Keep game saves across refresh, new releases and reconnects. |
| Roles and profile | Viper = `pmc` raid role and `contractor` side. Roughneck = `scav` for both. Keep `v`, identity and creation fields, money, xp, xpCurve, magVersion, visitCreditFixed, inv, stash, body, traders, quests, stations, workouts, skills, wardrobe, bosses, pastimes, logistics, crew, scav, sides, stats, last, miner, insured, returns, mail, haul, lost, buyback, fleaOffers, ration and postmaster. Preserve nested fields and timestamps. Keep scav.xp, rep, at, quests and crew separate. Preserve sides.contractor and sides.scav, wardrobe.medals, owned, on and dye, skill keys including `model/<weapon>`, and workout timestamps. |
| Jobs and unlocks | Quest dictionary keys and each zero-based goals array position bind to `s` and `g`. Keep active/done state, after dependencies, who, zone, boss and evidence IDs. Renumbering goals silently assigns progress to a different objective. Keep station dispatch's six campaign rows in order, training levels, trader tier indices, case unlocks, clothing slot/dye IDs, postmaster.rounds and cleared map IDs. Keep recipe IDs, locks, wishes, pins, queue, seen, kills, maps, history, records, weekly, delivery, intel and readyAt in logistics (shared/data/dispatch.js). |
| Inventory | Preserve type id vs unique instance uid, n, fir, dimensions and rotation. Preserve grid w/h/items, entries item/x/y/r, inv.equip/pockets/bag/secure, embedded pack, keys, cash, funds, mods by slot, magazine, ammoId, mag, layers, durability, maxDurability, fouling, remaining uses and insurance references. Never repurpose an old ID. Case ownership can carry to a new career in the same browser. Contents remain with the old one. |
| Protocol and ordering | Keep shared/net/protocol.js message and event codes, scaling and all pack/unpack array positions in sync, including actor, self, weapon, health, mate, commands and snapshots. Keep PARTS and weaponIds() in exact order. gunTag uses the weapon index plus 64 when suppressed. **60 weapons currently use indices 0–59.** Only four unused indices remain below 64. Plan a coordinated protocol change before a 65th weapon. Preserve actor sorting and seeded RNG order, including independent event streams. |
| Device settings | Keep display and accessibility controls independent of character data. Preserve existing `kestrel.` settings for display, movement.1, layout.1, controller, aimAssist, aimRing, dump.1, vol, landscape, music and soundtrack. Do not repurpose the invite or rejoin keys. Follow the reads and defaults in client/ui/display.js, controlLayout.js, dump.js, client/padmap.js, movement.js, touch.js, invite.js, solo.js and audio.js. |

**Migration path.** server/profiles.js loadProfile validates the primary and then the previous copy, calls mend and refuses to overwrite two unreadable copies. SAVE_VERSION is 3. Old combined saves run divide from provable raid history with original Viper progress intact. Legacy scavAt moves to scav.at. Visit repair only credits m4 with positive evidence from the last qualifying extraction. Verify xpCurve 3 on both sides, the one-time magVersion conversion, crew/body/wardrobe repair and logged boss IDs. saveProfile awards honors and writes both copies.

mend rebuilds valid goal counts by index, corrects missing or duplicate item UIDs, retrofits weapon magazines, validates mixed ammunition, checks nested storage and keeps unknown items in lost for future recovery. Pre-durability l-repairkit starts full. Misplaced gear and unplaceable overflow can go to Lost property. Do not purge unknown items or empty valid saves. Recheck old and current formats through two consecutive loads, export/import and guest return. Start with test/backup.mjs, roleNames.mjs, feed.mjs, secureCases.mjs, visitCredit.mjs, grid and recovery tests, crew and guest tests.

#### 6. Build, test and outside tools

- Use Node 24. Start at the repository root and resolve the active folder from index.html. Run every test script against the actual packed folder. `walkStairs.js` is an imported helper. Check the full asset register at root. Example for a complete POSIX checkout follows.

```sh
set -eu
game=$(node -p "require('node:fs').readFileSync('index.html','utf8').match(/game-[0-9a-f]{10}(?=\\/client\\/main[.]js)/)[0]")
(cd "$game" && for test in test/*.mjs; do node "$test"; done)
node check-assets.mjs
```

- Use game-local tools/questAudit.mjs, check-maps.mjs, lootBalance.mjs, lootReview.mjs, range.mjs, equipment.mjs, duels.mjs, playtest.mjs and raidInventory.mjs --passes for focused work. Compare the same seeds, map, kit, level and party size. Log the settings and sample sizes. Prior release entries below contain the earlier simulation results.
- Temporary workspace helpers are not dependencies. scan219.py and build219.py compared Git blobs by path against the common baseline, current main and draft. rename_factions.py and the local token scan supported the label edit. Do not rerun a global rename. runall.py and run219.py executed the Node scripts with eight workers and separate logs. Browser checks used a local Python HTTP server and Chromium/Playwright with software WebGL, synthetic saves, ui219.cjs, med219.cjs, pin219.cjs and isolated219.cjs. Use a clean browser profile, test the guest path separately, and do load-time work without CPU-heavy tests running.
- The connector checkout lacked score binaries. scoreMeta219.cjs and scoreFinal219.cjs supplied Git path and size metadata to the unmodified compactAudio test. roleassets.mjs, asset219.mjs and finalassets.mjs used the root checker’s groups/check exports and Git blob IDs to verify all entries. On a full checkout run the real scripts directly. Check music playback separately. Keep commercial permission marked unknown until reviewed. If art and sound eventually move to shared storage, use immutable asset URLs so older builds and cached clients keep working.
- GitHub operations used normal branch commits, a two-parent integration merge, expected-head checks and PRs. Never force push. Assemble releases by relative path, hash the new game tree, update the loader, release notes and ASSETS.md, retain the five newest published folders, wait for Pages, then verify the public version and build. Never republish the old draft loader or revive retired folders.

#### 7. Interface and Graphics coordination

Interface reads trader levels and quotes without changing them. Request additional post-raid counters from Claude before displaying them. Gunsmith derives comparisons from shared values. Do not duplicate stat tables or bypass the Graphics model dispatcher. Store new device preferences apart from saves. Check desktop, phone, 1280×800 handheld and controller navigation. Report the difference between emulation and physical testing. Keep one or two screens per reviewable patch. Flag overlaps on #129 before changing a shared surface. The owner has not approved another game release through this handoff.

<details>
<summary>v2.19 compatibility index • 867 item IDs, role quests in goal order, station, map, wardrobe and wire keys</summary>

This inventory was read from the merged game modules. Quest summaries show indices and selected target fields. Preserve the complete goal records in source, including counts, level gates, distances and prerequisites. IDs omitted from a goal summary are not permission to repurpose them. Use the release definitions for price, stats, meshes and protocol array layouts. Weapon and body lists are positional. Most other lists identify keys by name.

**Weapon index in wire order** (60)

`pistol-mk3 smg-cutter carbine-marker rifle-kestrel smg-rattle carbine-line rifle-drift rifle-registrar shotgun-farm shotgun-drover smg-pipit carbine-rime shotgun-bell rifle-signal carbine-switch smg-wasp shotgun-cairn carbine-spruce rifle-heron smg-dart smg-tug carbine-slate carbine-larch rifle-pike rifle-breakwater shotgun-heath shotgun-patrol revolver-wren revolver-marshal pistol-union pistol-fjord pistol-gilt shotgun-stub shotgun-twin pistol-zarya pistol-volna pistol-jade pistol-crane pistol-brno pistol-adler carbine-talus carbine-summit smg-shrew smg-swift shotgun-alder shotgun-weir rifle-cirque rifle-spire rifle-anvil rifle-sleet carbine-rook carbine-basin smg-spur smg-kite shotgun-boar rifle-rampart rifle-ash rifle-hail revolver-torch revolver-bison`

**Body part order** (18)

`head neck thorax stomach leftShoulder leftUpperArm leftForearm leftHand leftThigh leftCalf leftFoot rightShoulder rightUpperArm rightForearm rightHand rightThigh rightCalf rightFoot`

**Equipment** (11)

`primary secondary sidearm helmet body backpack ears face eyes hands feet`

**Containers** (5)

`pockets bag secure stash loot`

**Fitting slots** (6)

`muzzle grip optic stock laser light`

**Currency** (5)

`usd eur l-doge l-btc l-eth`

**Traders and contacts** (7)

`vessel marchetti ridgeway cousin halvard maren odile`

**Stations** (19)

`water intel recycler pantry press sewing armory gym tub coach range shelves infirmary stove bench rack crew miner radio`

**Skills** (18)

`strength endurance speed maintenance stealth marksman reload medic scavenge pistol revolver smg carbine assault marksmanRifle shotgun sniper lmg`

**Bosses** (9)

`registrar concierge warden switcher reed flint forester assay echo`

**Pastimes** (3)

`precision lights drive`

**Secure cases** (4)

`secure-courier secure-vault secure-archive secure-postmaster`

**Wardrobe** (45)

`legs-issue legs-carpenter legs-cargo legs-freight coat-issue coat-parka coat-smock coat-rigger feet-issue feet-felt coat-ranger legs-logger feet-marsh coat-ferry coat-mill legs-ferry legs-mill feet-ferry feet-mill feet-mountain feet-runner legs-picker coat-porter feet-ghost legs-hauler coat-smith coat-aid legs-survey feet-hush coat-weather legs-post feet-pine coat-night coat-thaw legs-night legs-thaw feet-night feet-thaw coat-nine legs-nine feet-nine coat-express feet-grid coat-recovery legs-watch`

**Dyes** (24)

`dye-issue dye-silt dye-reed dye-teal dye-cedar dye-lichen dye-moss dye-sand dye-slate dye-snow dye-night dye-coal dye-rust dye-plum dye-ink dye-copper dye-spruce dye-chalk dye-ash dye-khaki dye-line-brass dye-line-frost dye-line-sunset dye-line-rook`

**Honor and special clothing** (25)

`feet-runner legs-picker coat-porter feet-ghost legs-hauler coat-smith coat-aid legs-survey feet-hush coat-weather legs-post feet-pine coat-night coat-thaw legs-night legs-thaw feet-night feet-thaw coat-nine legs-nine feet-nine coat-express feet-grid coat-recovery legs-watch`

**Finishes** (6)

`dye-ink dye-copper dye-spruce dye-chalk dye-ash dye-khaki`

**Medals** (25)

`nine current recovery together trail escort round out local convoy streak haul works builder camp contract letters name canteen coats range plates arcade watch veteran`

**Recipes** (53)

`l-water l-lemon l-broth aid-bitterleaf-antibiotic aid-emergency-plasma aid-transit-trauma-pack tool-wedge tool-camera tool-sensor fit-bluebell-pointer box-magazine-file l-trailmix l-pinetea l-chowder l-feast med-dressings med-field 9mm-steel 12g-slug 545-hp 545-ap 762-ap bag-day bag-line bag-freight rig-scout rig-linesman rig-quartermaster smg-wasp shotgun-cairn carbine-spruce rifle-heron mod-bark mod-cinder mod-baffle l-oats l-jerky l-juice l-stew 9mm-trace 12g-field 545-patrol 762-soft bag-courier rig-quay helm-patrol rig-revetment smg-dart shotgun-bell carbine-rime rifle-breakwater mod-dawn l-clean`

**Story sequence** (13)

`line01 line02 mill-bell line-slip line03 pine-watch line04 line05 line-pit line06 line07 line08 line-home`

**Night Line** (8)

`night-line-1 night-line-2 night-line-3 night-line-4 night-line-5 night-line-6 night-line-7 night-line-8`

**Postmaster routes** (8)

`checkpoint freight mill blackpine resort quarry relay tunnels`

**C2S** (4)

`HELLO=hi COMMANDS=c PONG=po ASK=q`

**S2C** (18)

`STAGE=stage WELCOME=w SNAPSHOT=s PING=pi BYE=bye ANSWER=r PROFILE=p KIT=k CONTROLS=controls GROUND=g OPENED=o LOOKS=l RESULT=e NOTE=n SQUAD=sq FLEA_CHANGED=fc MARK=mk WATCH=wt`

**EVENT** (4)

`SHOT=0 IMPACT=1 HIT=2 DEATH=3`

**checkpoint zones** (75)

`exit-lane road booths impound compound square print print-level-2 print-level-3 print-level-4 flats flats-level-2 flats-level-3 cinema mail bank chemist police stationer pension garage coach bakehouse bazaar isolation warehouse mezzanine bondhouse scale customs registry post inspection garage-row watch dogrun rectory bookshop weaver bakeryRow kilnRow clockhouse orchard customsAnnex motorpool trades dyer hatter stable wool posthouse lodgeGate toll freightHouse linden warden hideout cistern custody drain outer-border-depot outer-weighbridge outer-transit-camp outer-customs-annex outer-red-junction outer-oil-exchange outer-south-barracks outer-radio-farm outer-gatehouse outer-crossroads outer-rail-checkpoint outer-signal-stores outer-vehicle-reserve outer-inspection-shed outer-supply-convoy`

**checkpoint exits** (7)

`north-gate south-gate smuggler-cut rail-siding cutoff customs-lane city-limit`

**freight zones** (57)

`switches interchange dock quay bond sorting diesel auction netaid net pilot tackle bridge bridge-level-2 bridge-level-3 hold hold-level-2 engine engine-level-2 parts boatyard parcels dockers foundry distillery dispatch dispatch-level-2 luggage union clinic switchman switchman-level-2 depot ship-walk-27 ship-walk-43 catwalk-62 catwalk-67 catwalk-96 ticket pedestrian switchgear waiting cold outer-container-port outer-dry-dock outer-fish-market outer-freeport outer-breakers-yard outer-north-pier outer-harbour-office outer-lost-cargo outer-channel-bridge outer-coal-siding outer-fuel-jetty outer-cold-store outer-customs-bond outer-salvage-slip`

**freight exits** (6)

`west east union north depot-gate slip`

**mill zones** (44)

`span lock weir square levee depot mill mill-level-2 mill-level-3 mill-level-4 boiler payroll payroll-level-2 sorting shed dispatch lodge clinic clinic-level-2 bakehouse bakehouse-level-2 pumps laundry mail chapel cottages pulper filter vaulted sluice outer-kiln-row outer-pulpworks outer-mill-cottages outer-sorting-office outer-water-tower outer-switch-house outer-log-exchange outer-timber-yard outer-lower-locks outer-silage-plant outer-charcoal-pits outer-log-pond outer-woodcutters-camp outer-saw-shed`

**mill exits** (6)

`paper steps barge ash bus skiff`

**blackpine zones** (40)

`burn landing orchard meadow tarn ranger ranger-level-2 rescue watch mill payroll shed hides outfit seed seed-level-2 bunk bunk-level-2 nursery lodge tower-deck cistern-pine culvert boathouse outer-ranger-camp outer-cedar-hollow outer-pine-lodge outer-high-meadow outer-fox-hunt outer-north-clearing outer-dry-creek outer-trappers-pool outer-old-hide outer-fire-lookout outer-elk-crossing outer-lower-camp outer-tree-nursery outer-east-bluff outer-fish-camp outer-burn-scar`

**blackpine exits** (6)

`ford firetrail haul trailhead resupply outfitter`

**resort zones** (54)

`ice slalom drive path hotel restaurant kitchen lobby upstairs suite hotel-balcony lift lift-level-2 chalet-n chalet-n-level-2 chalet-e chalet-e-level-2 chalet-w chalet-w-level-2 glasshouse garage staff spa barn tavern lodge nursery rental rinkaid club skate annex wine laundry boiler bores outer-lake-club outer-hillside-villas outer-west-cabins outer-bus-terminus outer-snow-school outer-ridge-lodge outer-power-yard outer-pine-court outer-chapel-green outer-summit-hotel outer-passageway outer-ski-tow outer-ice-rink outer-lower-chalets outer-rescue-post outer-gondola-base outer-piste-lodge outer-north-lift`

**resort exits** (7)

`coach-road ridge-path last-gondola poacher cutoff creek piste`

**quarry zones** (46)

`belt rim bend west east assay assay-level-2 office office-level-2 screen screen-level-2 screen-level-3 winch winch-level-2 winch-level-3 winch-level-4 garage parts ward baths depot canteen pump-hall print shop store weigh intake seals tail refuge outer-test-pit outer-equipment-park outer-gravel-wash outer-foreman-camp outer-slag-heap outer-drill-tower outer-cut-stone outer-sorting-belt outer-boulder-road outer-dredge-works outer-haul-garage outer-aggregate-bin outer-east-ramp outer-west-ramp outer-blasting-store`

**quarry exits** (6)

`cut pass rail slope lift truck`

**relay zones** (48)

`ring approach pass broadcast broadcast-level-2 broadcast-level-3 broadcast-level-4 batteries dorm dorm-level-2 array array-level-2 aerial records aid weather weather-level-2 rectifier refuge cache fuel summit plates cryolab astronomy parachute motor ups bunker exchange cooling escape outer-cable-station outer-radio-hill outer-doppler-site outer-supply-camp outer-generator-yard outer-air-strip outer-east-relay outer-fog-station outer-motor-pool outer-signal-school outer-ice-observatory outer-repeater-6 outer-weather-annex outer-east-notch outer-snowcat-depot outer-avalanche-post`

**relay exits** (6)

`west north east south traverse saddle`

**tunnels zones** (34)

`north-cave south-cave sluice spine north-line south-line sump bypass gallery blast barracks generators comms workshop stores pumps winding winding-level-2 pump-hall pump-hall-level-2 refuge-b refit compressor vault reserves turbines turbines-level-2 outer-ore-line outer-valve-bank outer-crosscut outer-pump-control outer-service-bays outer-filter-hall outer-cable-store`

**tunnels exits** (7)

`west-portal east-portal air-shaft old-drain cutoff drift airlock`

**Viper quest IDs and goal indices**

- `v1` 0 search/checkpoint, 1 extract/checkpoint
- `v2` 0 kill/scav
- `v3` 0 give/doc-manifest
- `v4` 0 kill/checkpoint/boss, 1 give/doc-ledger
- `m1` 0 give/l-tags
- `m4` 0 visit/checkpoint/warehouse, 1 search/checkpoint
- `m2` 0 give/l-watch, 1 visit/resort/lobby
- `m3` 0 kill/resort/boss, 1 give/doc-photo
- `r1` 0 give/l-saline, 1 give/l-soap
- `r2` 0 kill/leg, 1 extract
- `r3` 0 visit/tunnels/pumps, 1 give/doc-roll
- `c1` 0 extract/checkpoint/smuggler-cut
- `c4` 0 kill/checkpoint/contractor
- `c2` 0 give/doc-order
- `c3` 0 kill/contractor
- `h1` 0 give/l-battery, 1 give/l-wires
- `h2` 0 visit/tunnels/comms, 1 extract/tunnels
- `h3` 0 give/doc-tape
- `reel` 0 visit/checkpoint/cinema, 1 give/proof-reel
- `die` 0 visit/freight/foundry, 1 give/proof-die
- `roster` 0 visit/blackpine/payroll, 1 give/proof-roster
- `vial` 0 visit/resort/glasshouse, 1 give/proof-vial
- `chart` 0 visit/relay/weather, 1 give/proof-chart
- `cage` 0 visit/tunnels/winding, 1 visit/tunnels/refuge-b, 2 give/proof-keyway
- `v-window` 0 visit/checkpoint/inspection, 1 visit/checkpoint/scale
- `v-pay` 0 visit/mill/payroll, 1 visit/mill/mail
- `r-linen` 0 visit/checkpoint/isolation, 1 give/l-soap
- `r-wash` 0 visit/mill/laundry, 1 visit/mill/clinic
- `m-clock` 0 visit/freight/waiting, 1 visit/freight/union
- `m-clockwork` 0 visit/checkpoint/bank, 1 give/l-watch
- `c-pips` 0 visit/blackpine/orchard, 1 visit/blackpine/boathouse
- `c-table` 0 visit/resort/kitchen, 1 visit/resort/wine
- `h-beacon` 0 visit/quarry/print, 1 visit/quarry/pump-hall
- `h-weather` 0 visit/relay/weather, 1 visit/relay/aerial, 2 give/l-fuse
- `pit-brake` 0 visit/quarry/winch, 1 give/quarry/l-manometer, 2 give/quarry/l-sheave, 3 give/quarry/l-pitcap
- `pit-assay` 0 give/quarry/l-copper, 1 give/quarry/l-cutout, 2 visit/quarry/assay
- `alpine-cord` 0 give/resort/l-visor, 1 give/resort/l-beacon, 2 give/resort/l-scarf, 3 visit/resort/slalom
- `alpine-room` 0 give/resort/l-fob, 1 give/resort/l-scent, 2 visit/resort/suite
- `radio-loop` 0 give/relay/l-cassette, 1 give/relay/l-scanner, 2 search/relay
- `radio-answer` 0 visit/relay/broadcast-level-4, 1 give/relay/l-studio, 2 give/relay/l-triode, 3 give/relay/l-headset
- `sump-light` 0 visit/tunnels/sump, 1 give/tunnels/l-rescuer, 2 give/tunnels/l-pitlamp, 3 give/tunnels/l-lanyard
- `sump-gates` 0 give/tunnels/l-wheel, 1 give/tunnels/l-spanner, 2 visit/tunnels/pump-hall, 3 visit/tunnels/sluice
- `line01` 0 visit/checkpoint/mail, 1 search/checkpoint
- `line02` 0 visit/freight/dispatch, 1 visit/freight/depot
- `mill-bell` 0 visit/mill/mill, 1 visit/mill/sluice
- `line-slip` 0 visit/checkpoint/print-level-4, 1 visit/checkpoint/stationer
- `line03` 0 give/l-seal, 1 visit/freight/bond
- `pine-watch` 0 visit/blackpine/watch, 1 visit/blackpine/mill
- `line04` 0 visit/freight/clinic, 1 search/freight
- `line05` 0 visit/resort/annex, 1 visit/resort/rental
- `line-pit` 0 visit/quarry/ward, 1 visit/quarry/seals
- `line06` 0 give/l-fuse, 1 visit/relay/batteries
- `line07` 0 visit/relay/records, 1 visit/relay/broadcast-level-3, 2 search/relay
- `line08` 0 visit/tunnels/bypass, 1 search/tunnels
- `line-home` 0 visit/checkpoint/post, 1 visit/checkpoint/mail
- `night-line-1` 0 visit/checkpoint/registry, 1 search/checkpoint/bondhouse, 2 kill/checkpoint/boss, 3 give/checkpoint/proof-pass
- `night-line-2` 0 search/freight/switchman-level-2, 1 visit/freight/sorting, 2 kill/freight/detail
- `night-line-3` 0 visit/mill/pumps, 1 restore/mill/payroll, 2 search/mill/mill-level-3
- `night-line-4` 0 search/blackpine/ranger, 1 visit/blackpine/tarn, 2 kill/blackpine/boss
- `night-line-5` 0 visit/resort/chalet-e, 1 search/resort/laundry, 2 kill/resort/guard, 3 kill/resort/boss, 4 give/resort/proof-room
- `night-line-6` 0 visit/quarry/winch-level-2, 1 cut/quarry/shop, 2 search/quarry/garage, 3 kill/quarry/detail
- `night-line-7` 0 search/relay/broadcast-level-2, 1 restore/relay/broadcast, 2 visit/relay/summit, 3 kill/relay/boss
- `night-line-8` 0 visit/tunnels/turbines, 1 search/tunnels/winding-level-2, 2 kill/tunnels/guard, 3 kill/tunnels/boss, 4 give/tunnels/proof-signal
- `district-tare` 0 search/checkpoint/custody, 1 visit/checkpoint/impound, 2 search/checkpoint/dogrun
- `district-night-bus` 0 visit/checkpoint/coach, 1 search/checkpoint/police, 2 visit/checkpoint/pension
- `district-dark-lane` 0 cut/checkpoint/post, 1 visit/checkpoint/hideout, 2 search/checkpoint/customs
- `district-voices` 0 visit/checkpoint/mezzanine, 1 search/checkpoint/garage-row, 2 restore/checkpoint/watch
- `district-short-ton` 0 visit/freight/hold-level-2, 1 search/freight/bridge-level-3, 2 search/freight/dockers
- `district-cooler` 0 search/freight/pilot, 1 visit/freight/tackle, 2 restore/freight/netaid
- `district-stripped` 0 search/freight/parts, 1 visit/freight/bridge, 2 search/freight/engine-level-2
- `district-low-tide` 0 cut/freight/distillery, 1 search/freight/parcels, 2 visit/freight/boatyard
- `district-carbon` 0 search/mill/boiler, 1 visit/mill/mill-level-4, 2 search/mill/depot
- `district-waterline` 0 visit/mill/dispatch, 1 search/mill/filter, 2 restore/mill/bakehouse
- `district-woodcut` 0 visit/mill/mill-level-2, 1 search/mill/sorting, 2 search/mill/vaulted
- `district-whistle` 0 visit/mill/cottages, 1 search/mill/lodge, 2 cut/mill/mill
- `district-sparks` 0 visit/blackpine/burn, 1 search/blackpine/nursery, 2 restore/blackpine/mill
- `district-blind` 0 visit/blackpine/tower-deck, 1 search/blackpine/watch, 2 visit/blackpine/landing
- `district-fence` 0 visit/blackpine/shed, 1 search/blackpine/seed-level-2, 2 search/blackpine/hides
- `district-hide` 0 visit/blackpine/culvert, 1 cut/blackpine/lodge, 2 search/blackpine/bunk
- `district-late` 0 search/resort/chalet-e-level-2, 1 visit/resort/chalet-w, 2 search/resort/tavern
- `district-patrol` 0 search/resort/staff, 1 visit/resort/lift, 2 restore/resort/skate
- `district-guestbook` 0 search/resort/club, 1 visit/resort/spa, 2 search/resort/lift-level-2
- `district-lights` 0 visit/resort/ice, 1 search/resort/lodge, 2 cut/resort/garage
- `district-room-key` 0 visit/resort/hotel, 1 search/resort/rinkaid, 2 search/resort/chalet-n
- `district-bench` 0 search/quarry/office, 1 visit/quarry/depot, 2 search/quarry/weigh
- `district-axle` 0 search/quarry/parts, 1 visit/quarry/winch-level-3, 2 search/quarry/winch-level-4
- `district-wash` 0 visit/quarry/store, 1 search/quarry/baths, 2 cut/quarry/pump-hall
- `district-rattle` 0 search/quarry/screen-level-3, 1 visit/quarry/canteen, 2 restore/quarry/assay
- `district-static` 0 visit/relay/exchange, 1 search/relay/array, 2 restore/relay/records
- `district-cargo` 0 visit/relay/fuel, 1 search/relay/parachute, 2 search/relay/array-level-2
- `district-white` 0 visit/relay/weather-level-2, 1 search/relay/bunker, 2 restore/relay/refuge
- `district-frost` 0 search/relay/cryolab, 1 visit/relay/plates, 2 cut/relay/batteries
- `district-spare` 0 search/relay/dorm-level-2, 1 visit/relay/cache
- `district-pressure` 0 visit/tunnels/vault, 1 search/tunnels/stores
- `district-cart` 0 search/tunnels/refit, 1 visit/tunnels/pump-hall-level-2, 2 search/tunnels/turbines-level-2

**Roughneck quest IDs and goal indices**

- `s1` 0 extract
- `mill-loaf` 0 visit/mill/bakehouse, 1 visit/mill/mail
- `pine-seed` 0 visit/blackpine/seed, 1 extract/blackpine
- `planting` 0 visit/blackpine/bunk, 1 give/proof-portrait
- `sapling` 0 visit/blackpine/seed, 1 visit/blackpine/orchard, 2 give/proof-seeds
- `s2` 0 give/l-tin, 1 give/l-matches
- `s3` 0 search
- `s4` 0 visit/freight/union, 1 extract/freight
- `s5` 0 kill/contractor
- `s6` 0 give/l-mittens, 1 give/l-cocoa
- `s7` 0 extract/checkpoint/smuggler-cut, 1 search/checkpoint
- `s8` 0 visit/resort/kitchen, 1 visit/resort/restaurant, 2 search/resort
- `s9` 0 kill/contractor
- `s10` 0 visit/relay/dorm, 1 visit/relay/aid
- `s11` 0 visit/tunnels/north-cave, 1 visit/tunnels/south-cave
- `s12` 0 give/l-coffee, 1 give/l-brandy, 2 extract
- `night-mail` 0 give/freight/l-punch, 1 give/freight/l-capsule, 2 visit/freight/sorting
- `night-guard` 0 give/freight/l-bondlock, 1 give/freight/l-manifest, 2 give/freight/l-redlamp, 3 extract/freight
- `s13` 0 give/st-peanut, 1 give/st-mug, 2 give/st-shades, 3 give/st-wolf, 4 give/st-medal, 5 give/st-mask, 6 give/st-cookie, 7 give/st-root, 8 give/st-muffin, 9 give/st-shirt, 10 give/st-bear, 11 give/st-bacon, 12 give/st-halberd, 13 give/st-dice, 14 give/st-crown, 15 give/st-boots, 16 give/st-globe, 17 give/st-fedora
- `district-kettle` 0 visit/checkpoint/bazaar, 1 search/checkpoint/bakehouse, 2 restore/checkpoint/garage
- `district-supper` 0 search/freight/auction, 1 visit/freight/net, 2 search/freight/diesel
- `district-raft` 0 search/mill/shed, 1 visit/mill/chapel
- `district-trap` 0 visit/blackpine/ranger-level-2, 1 search/blackpine/outfit
- `district-guide` 0 visit/blackpine/rescue, 1 search/blackpine/bunk-level-2
- `district-lesson` 0 search/resort/nursery, 1 visit/resort/path, 2 search/resort/barn
- `district-lunch` 0 search/quarry/screen, 1 visit/quarry/refuge, 2 search/quarry/office-level-2
- `district-blankets` 0 search/relay/motor, 1 visit/relay/rectifier
- `district-wire` 0 search/tunnels/workshop, 1 visit/tunnels/barracks

**Items · magazine** (135)

`mag-pistol-mk3 long-pistol-mk3 reserve-pistol-mk3 mag-smg-cutter long-smg-cutter reserve-smg-cutter mag-carbine-marker long-carbine-marker reserve-carbine-marker mag-rifle-kestrel long-rifle-kestrel reserve-rifle-kestrel mag-smg-rattle long-smg-rattle reserve-smg-rattle mag-carbine-line long-carbine-line reserve-carbine-line mag-rifle-drift long-rifle-drift reserve-rifle-drift mag-rifle-registrar long-rifle-registrar reserve-rifle-registrar mag-smg-pipit long-smg-pipit reserve-smg-pipit mag-carbine-rime long-carbine-rime reserve-carbine-rime mag-rifle-signal long-rifle-signal reserve-rifle-signal mag-carbine-switch long-carbine-switch reserve-carbine-switch mag-smg-wasp long-smg-wasp reserve-smg-wasp mag-carbine-spruce long-carbine-spruce reserve-carbine-spruce mag-rifle-heron long-rifle-heron reserve-rifle-heron mag-smg-dart long-smg-dart reserve-smg-dart mag-smg-tug long-smg-tug reserve-smg-tug mag-carbine-slate long-carbine-slate reserve-carbine-slate mag-carbine-larch long-carbine-larch reserve-carbine-larch mag-rifle-pike long-rifle-pike reserve-rifle-pike mag-rifle-breakwater long-rifle-breakwater reserve-rifle-breakwater mag-pistol-union long-pistol-union reserve-pistol-union mag-pistol-fjord long-pistol-fjord reserve-pistol-fjord mag-pistol-gilt long-pistol-gilt reserve-pistol-gilt mag-pistol-zarya long-pistol-zarya reserve-pistol-zarya mag-pistol-volna long-pistol-volna reserve-pistol-volna mag-pistol-jade long-pistol-jade reserve-pistol-jade mag-pistol-crane long-pistol-crane reserve-pistol-crane mag-pistol-brno long-pistol-brno reserve-pistol-brno mag-pistol-adler long-pistol-adler reserve-pistol-adler mag-carbine-talus long-carbine-talus reserve-carbine-talus mag-carbine-summit long-carbine-summit reserve-carbine-summit mag-smg-shrew long-smg-shrew reserve-smg-shrew mag-smg-swift long-smg-swift reserve-smg-swift mag-rifle-cirque long-rifle-cirque reserve-rifle-cirque mag-rifle-spire long-rifle-spire reserve-rifle-spire mag-rifle-anvil long-rifle-anvil reserve-rifle-anvil mag-rifle-sleet long-rifle-sleet reserve-rifle-sleet mag-carbine-rook long-carbine-rook reserve-carbine-rook mag-carbine-basin long-carbine-basin reserve-carbine-basin mag-smg-spur long-smg-spur reserve-smg-spur mag-smg-kite long-smg-kite reserve-smg-kite mag-rifle-rampart long-rifle-rampart reserve-rifle-rampart mag-rifle-ash long-rifle-ash reserve-rifle-ash mag-rifle-hail long-rifle-hail reserve-rifle-hail`

**Items · weapon** (60)

`pistol-mk3 smg-cutter carbine-marker rifle-kestrel smg-rattle carbine-line rifle-drift rifle-registrar shotgun-farm shotgun-drover smg-pipit carbine-rime shotgun-bell rifle-signal carbine-switch smg-wasp shotgun-cairn carbine-spruce rifle-heron smg-dart smg-tug carbine-slate carbine-larch rifle-pike rifle-breakwater shotgun-heath shotgun-patrol revolver-wren revolver-marshal pistol-union pistol-fjord pistol-gilt shotgun-stub shotgun-twin pistol-zarya pistol-volna pistol-jade pistol-crane pistol-brno pistol-adler carbine-talus carbine-summit smg-shrew smg-swift shotgun-alder shotgun-weir rifle-cirque rifle-spire rifle-anvil rifle-sleet carbine-rook carbine-basin smg-spur smg-kite shotgun-boar rifle-rampart rifle-ash rifle-hail revolver-torch revolver-bison`

**Items · ammo** (39)

`9mm-ball 9mm-hollow 9mm-steel 545-standard 545-hp 545-ap 545-tracer 762-standard 762-ap 12g-buck 12g-slug 556-ball 556-tip 57-ball 57-core 20g-buck 20g-slug 338-match 338-ap 68-ball 68-trace 300-ball 300-core 357-flat 357-jacket 38-lead 38-plus 45-ball 45-hp 10mm-ball 10mm-core 50-ball 50-hp 762x25-ball 762x25-steel 9mm-trace 545-patrol 762-soft 12g-field`

**Items · backpack** (15)

`bag-ticket bag-quiver bag-parcel bag-wader bag-climber bag-toolbox bag-frost bag-aid bag-rapid bag-portage bag-sling bag-day bag-line bag-freight bag-courier`

**Items · body** (16)

`rig-quay rig-canvas rig-scout rig-linesman rig-quartermaster rig-revetment rig-sorter rig-underpass rig-ferry rig-stoker rig-pathfinder rig-gantry rig-porcelain rig-redoubt rig-keystone rig-bulwark`

**Items · helmet** (14)

`helm-patrol helm-liner helm-signals helm-breaker helm-brakeman helm-foundry helm-rivet helm-skylark helm-lock helm-flint helm-switchyard helm-bastion helm-tarn helm-warden`

**Items · case** (19)

`case-rounds case-med case-value case-junk case-guest case-guns case-trunk box-magazine-file box-ordnance-drawer box-optician-latchbox box-archive-folio box-key-cabinet box-pantry-chest box-counting-safe box-relay-cabinet box-fitters-locker box-quartier-armoire box-long-gun-cupboard box-sealkeeper-vault`

**Items · mod** (96)

`mod-mantle mod-finch mod-talon mod-skate mod-willow mod-watch mod-trestle mod-port mod-alpine mod-ember mod-hollow mod-hook mod-ridge mod-ash mod-fold mod-rose mod-lime mod-fan mod-tower mod-bark mod-dawn mod-baffle mod-cinder mod-fern mod-glacier mod-flood mod-spot mod-fins mod-veil mod-reed mod-midnight mod-wedge mod-brace mod-cheek mod-halo mod-handstop mod-grip mod-stock mod-wire mod-laser mod-prism mod-hush mod-can mod-brake mod-reflex mod-scope fit-busker-ring fit-ledger-dot fit-parade-reflex fit-pinpoint-glass fit-spindle-prism fit-slope-magnifier fit-sidetrack-canted-sight fit-twin-gate-scope fit-vantage-variable fit-timberline-variable fit-skylight-surveyor fit-lookout-long-glass fit-stove-can fit-pinecone-hush fit-spool-suppressor fit-vesper-tube fit-night-ferry-can fit-crown-brake fit-foundry-barrel-kit fit-wye-compensator fit-highline-barrel-kit fit-barrel-shroud fit-pivot-grip fit-skiff-palm-rest fit-forge-handguard fit-canter-rail fit-sidecar-handstop fit-herringbone-wrap fit-crossbar-grip fit-static-bipod fit-longbridge-bipod fit-pylon-stock fit-cabin-pad fit-tailboard-stock fit-contour-rest fit-tackle-fold fit-reed-adjustable fit-railway-adjustable fit-shoulder-yoke fit-atlas-brace fit-fuchsia-line fit-bluebell-pointer fit-signal-red-dot fit-meadow-beam fit-sulfur-laser fit-barge-lamp fit-porthole-flood fit-carriage-torch fit-narrow-cut-light fit-whitecap-beam`

**Items · drone** (6)

`d-moth d-moth-strike d-badger d-badger-strike scout-skylark-recon-drone scout-bore-survey-rover`

**Items · grenade** (13)

`g-frag g-smoke g-flash g-pebble g-scree g-ruby g-sapphire g-ochre g-arc g-kiln g-chatter g-whistler g-lark`

**Items · med** (38)

`med-bandage med-dressings med-tourniquet med-splint med-tin med-pouch med-field med-case med-satchel med-mend med-surgery med-survival med-pills med-stim med-kick med-defib med-cadet med-dawn aid-cinder-clot aid-stopline-gauze aid-harbor-clamp aid-telescoping-brace aid-rigging-splint aid-wayfarer-sutures aid-canal-surgery-set aid-spine-rescue-kit aid-emergency-plasma aid-transit-trauma-pack aid-relay-aid-chest aid-bitterleaf-antibiotic aid-clinic-refill-kit aid-lantern-pain-ampoule aid-numbroot-tabs aid-bellrush-injector aid-long-haul-serum aid-second-wind-vial aid-triage-responder aid-line-medic-console`

**Items · cash** (1)

`cash`

**Items · money** (3)

`usd eur l-doge`

**Items · wallet** (1)

`wallet`

**Items · keyring** (1)

`keyring`

**Items · key** (45)

`key-registry key-suite key-pump key-bond key-relay pass-checkpoint-courtyard-apartments pass-checkpoint-dispensary pass-checkpoint-motor-pool pass-checkpoint-print-archive pass-checkpoint-watch-house pass-freight-diesel-shop pass-freight-dead-letter-office pass-freight-port-infirmary pass-freight-engine-control pass-freight-left-luggage pass-mill-mill-records pass-mill-paymasters-office pass-mill-recovery-ward pass-mill-pump-exchange pass-mill-sluice-control pass-blackpine-ranger-map-room pass-blackpine-trail-garage pass-blackpine-germination-lab pass-blackpine-crew-dormitory pass-blackpine-boat-cellar pass-resort-north-loft pass-resort-ski-patrol pass-resort-wine-cellar pass-resort-boiler-room pass-resort-rental-shop pass-quarry-core-archive pass-quarry-screen-controls pass-quarry-dust-clinic pass-quarry-haul-garage pass-quarry-powder-vault pass-relay-monitoring-room pass-relay-tape-library pass-relay-weather-lab pass-relay-snowcat-shed pass-relay-command-bunker pass-tunnels-barracks pass-tunnels-hoist-controls pass-tunnels-repair-bay pass-tunnels-filter-vault pass-tunnels-rotor-gallery`

**Items · loot** (326)

`l-tape l-screws l-pliers l-hose l-drill l-motor l-clean l-repairkit l-battery l-wires l-valve l-radio l-circuit l-crypto l-soap l-matches l-tin l-coffee l-brandy l-watch l-chain l-icon l-goldbar l-kestrel l-saline l-antibiotic l-micro l-powder l-plate l-optics l-warhead l-scav-tags l-tags l-fuse l-meter l-crystal l-seal l-wrench l-eth l-btc l-bonds l-crest l-egg st-peanut st-mug st-shades st-wolf st-medal st-mask st-cookie st-root st-muffin st-shirt st-bear st-bacon st-halberd st-dice st-crown st-boots st-globe st-fedora l-goldmic l-violin l-whistle l-mittens l-cocoa l-flask l-spool l-water l-rusks l-peaches proof-reel proof-die proof-roster proof-vial proof-chart proof-keyway proof-portrait proof-seeds proof-pass proof-room proof-signal l-trailmix l-pinetea l-chowder l-feast l-broth l-jerky l-juice l-oats l-pitcap l-manometer l-sheave l-copper l-cutout l-cassette l-scanner l-studio l-triode l-headset l-rescuer l-pitlamp l-wheel l-lanyard l-spanner l-visor l-fob l-beacon l-scarf l-scent l-punch l-capsule l-bondlock l-manifest l-redlamp l-caliper l-grease l-bearing l-padlock l-ratchet l-capacitor l-relay l-speaker l-tester l-resistor l-compass l-flare l-goggles l-torch l-mapcase l-stethoscope l-scissors l-thermometer l-oximeter l-vials l-saw l-tapemeasure l-clamp l-brush l-shackle l-candle l-thread l-enamel l-kettle l-razor l-honey l-sardines l-apples l-lemon l-chocolate l-camera l-brooch l-harmonica l-pen l-ring l-stamp l-passport l-railclock l-ticket l-bell l-musicbox l-barometer l-lens l-lamp l-geode l-plum l-mint l-stew l-rye l-pliers2 l-axle l-distress l-dial l-signal l-orders l-culture l-salts l-beeswax l-china l-pendant l-archive supply-graphics-board supply-socket-processor supply-archive-drive supply-mesh-router supply-pocket-camera supply-survey-tablet supply-memory-pair supply-panel-display supply-copper-heat-sink supply-tape-transport supply-relay-crystal supply-battery-bank supply-microphone-capsule supply-portable-printer supply-radio-scanner supply-control-joystick supply-glass-diode supply-fiber-coupler supply-stepper-driver supply-film-projector supply-juniper-toothpaste supply-hotel-shampoo supply-laundry-powder supply-enamel-pan supply-milk-glass-bulb supply-cedar-brush supply-baking-scale supply-darning-kit supply-shoe-wax supply-pocket-mirror supply-stoneware-mug supply-hand-crank-whisk supply-scented-oil supply-braided-mat supply-check-tea-towel supply-clothes-pegs supply-thread-shears supply-kitchen-timer supply-stove-kettle supply-porcelain-vase supply-thrust-bearing supply-welding-hood supply-hydraulic-pump supply-air-compressor supply-brass-gear-set supply-locking-clamp supply-cold-chisel supply-bench-vise supply-ratchet-handle supply-spirit-level supply-pipe-cutter supply-spindle-chuck supply-calibration-block supply-chain-hoist supply-sealant-tube supply-rivet-box supply-hacksaw-frame supply-gate-hinge supply-folding-rule supply-grinding-wheel supply-banked-blood supply-suture-scissors supply-oxygen-bottle supply-specimen-rack supply-centrifuge-rotor supply-sterile-drapes supply-glass-pipettes supply-portable-suction-unit supply-pulse-reader supply-cold-chain-bag supply-rescue-blankets supply-glass-syringe-set supply-exam-light supply-wound-staples supply-radiograph-film supply-dental-mirror supply-fluid-warmer supply-diagnostic-lens supply-railway-chronometer supply-smoked-pearl-brooch supply-old-fare-coins supply-cut-topaz supply-gold-cufflinks supply-platinum-band supply-painted-miniature supply-silver-tea-strainer supply-porcelain-crane supply-pearl-hairpin supply-brass-opera-glasses supply-amber-comb supply-gilded-pen supply-opal-earrings supply-ivory-glass-cameo supply-crystal-decanter supply-encoded-receiver supply-observation-lens supply-patrol-map-folio supply-armored-cable supply-unit-cipher-wheel supply-listening-dish supply-recon-film supply-weatherproof-log supply-signal-reflector supply-officer-compass supply-field-switchboard supply-marching-orders supply-beacon-coil supply-range-card-set supply-optical-sensor supply-parachute-silk supply-ignition-plugs supply-truck-alternator supply-canister-oil-filter supply-starter-battery supply-clutch-disc supply-fan-belt supply-mirror-housing supply-starter-motor supply-pressure-gauge supply-radiator-core supply-brake-shoe supply-axle-boot supply-fuel-cap supply-injector-rail supply-tail-lamp relic-first-crossing-die relic-last-customs-seal relic-ivory-glass-falcon relic-courier-zero-badge relic-brass-tide-clock relic-captain-s-star-chart relic-founders-press-plate relic-flood-year-medal relic-fireline-silver-axe relic-blackpine-amber-cone relic-midwinter-music-box relic-gondola-no-one relic-redwater-star-ruby relic-prospector-s-platinum-dial relic-prototype-aurora-lens relic-lost-station-reel relic-surveyor-s-deep-compass relic-tunnel-charter relic-sealed-border-dossier relic-postmaster-s-gold-punch`

**Items · doc** (6)

`doc-manifest doc-order doc-ledger doc-tape doc-photo doc-roll`

**Items · wearable** (25)

`wear-whistle-earhooks wear-yard-monitor wear-hollow-reed-set wear-survey-phones wear-night-clerk-set wear-horizon-muffs wear-coal-scarf wear-frost-wrap wear-sluice-mask wear-ash-filter wear-drift-hood wear-cut-glasses wear-slate-shades wear-fitter-goggles wear-blast-visor wear-lampwick-mono wear-snowblind-twin wear-starling-array wear-parcel-gloves wear-cable-mitts wear-mechanic-wraps wear-courier-gloves wear-canvas-walkers wear-felt-patrol-boots wear-needle-soles`

**Items · utility** (8)

`tool-glass tool-range tool-sensor tool-camera tool-wedge tool-breach tool-marker tool-screen`

</details>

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

## v2.04 • Vehicles and field equipment • game-5b135c1f58

Graphics release based on main 4e00ad9. The owner requested incremental publication every few sets. This first group combines the completed field transport set, local operator head and stock fittings, and Line Carbine with its three magazines. It also carries forward the environment art, material sheets, lighting and model work staged since v2.03. The Checkpoint semi uses the revised footprint. Host and clients must use the same maps. No profile migration, clock, weather, server logic or audio change. Keep the five most recent builds including this one.

The reviewed game tree is 5b135c1f58a52881b40babfb1d2440054cb2815d. Source checkpoints on draft #111 are d18c131, 9c3487f and 301554d. The release excludes annual weather and the pending Blackpine bunkhouse. Keep #111 separate and reapply future art deltas to the current release. The calendar may ship after its own validation.

Run node tools/raidInventory.mjs --queue for all 1,660 fixed Work IDs, of which 35 have an individual matched review and 1,625 remain. The previous 52 environment samples do not count as full review. Supplemental wearable records are in tools/wornRebuilds.mjs. The 31 vehicle records cover 225 placements. Operator changes apply to the local player. Loose magazines retain the normal enlargement for pickup visibility. Comparison sheets include both field and close views. Additional detail is clearest in inspection. Continue with people, weapons and buildings and then remaining IDs by measured usage, including one-offs.

Verification for this build is recorded on its release PR. The asset checker uses the actual Git blob IDs for all 680 entries. For the 20 unchanged recordings verify filenames, sizes and the shared Git tree against main. No physical phone performance measurement. Existing asset holds still apply before any commercial sale.

## v2.05 • A year on the Line • game-2de49dff77

Separate calendar release authorized by the owner. Integrate only after the v2.04 game-5b135c1f58 release. All v2.04 graphics retained. No extra art review credit for the calendar. The next graphics set is the Planting Crew bunkhouse on #111. Compare against 4e2e360 for that delta. Keep any later gameplay work from main.

The shared clock uses 8× UTC time since midnight on January 1, 2026 and wraps after 365 three-hour days. The fictional 49° N solar cycle drives light and shadows. Raid packets carry the starting date and minute. Both new and returning players use the simulation tick to advance. Ordinary fronts are regional, with separate short scripted exposure events inside a raid. Ground snow history uses the repeating regional forecast and five-minute integration with continuous interpolation. Plants and roof cover respond to the local conditions. Tunnels keep indoor lighting. No save migration. Update clients and hosts together.

Run all game tests including day, year, regionalYear, roofSnow and weather. The regional test covers 735,840 five-minute samples and 61,320 cross-raid comparisons. The roof test checks full geometry groups through thaw and snowfall. See the release PR for final results. Check commercial holds before any sale.

## v2.06 • Field kit and Blackpine • game-3d7935a36f

Three reviewed sets since v2.05. See tools/artRebuilds.mjs for 42 of 1,660 original entries. Blackpine Planting Crew exterior #429 and roof #582, Marker #883, Vessel #1346, Drover #1466, Cutter #1473 and Rattle #1477 join 35 earlier entries. See tools/wornRebuilds.mjs for the operator's Issue uniform and fitted counterparts. Check loose magazine sizes and short SMG grip separately. No unreviewed magazine or garment pickup credited. Continue on the newest draft of #111. Never merge the prototype wholesale. Check the current main branch first.

The --usage option for tools/raidInventory.mjs estimates opening quantities with 256 seeds per map. Contents count if searched, NPC gear includes attached parts, and material proxies cover tagged bases only. Retain every entry, including the zero estimates. The --queue option keeps the source order. Regenerate the plantSnapshot via plantCounts after map or procedural scatter changes.

Matched views include Kestrel-Line-Blackpine-Bunk.jpg, Kestrel-Line-Operator-Clothing.jpg, Kestrel-Line-Field-Weapons.jpg, Kestrel-Line-Magazine-Scale.jpg and Kestrel-Line-SMG-Grip.jpg. The first weapon sheet predates the grip correction. No changes to the regional year, underlying gear stats or saves. Check the release PR for verification and limits.

## v2.07 • Blackpine and patrol gear • game-9aaae5270d

The three sets since #116 bring the reviewed total to 54 of 1,660. The latest 12 original entries are Blackpine #430, #431, #576 and #584, patrol kit #982, #856 and #1456 and weapon parts #1194, #1226, #1285, #1216 and #1219. Review tools/artRebuilds.mjs, tools/wornRebuilds.mjs and the --usage option. Keep the 1,606 remaining entries, including the rare and unsampled items. No extra review credit for resizing 96 loose fittings. Worn versions and loose models have separate entries. Start from the latest main and verify #111 before each integration. The next set covers Blackpine Saw Hall and Tree Nursery.

See Kestrel-Line-Blackpine-Cabin.jpg, Kestrel-Line-Blackpine-Lodge.jpg, Kestrel-Line-Patrol-Kit.jpg, Kestrel-Line-Weapon-Fittings.jpg and Kestrel-Line-Attachment-Scale.jpg for the paired reviews. The last sheet records the later scale adjustment. Compare doors, glass, ice and cutaways as well as clothing, gear and weapon fits. See the release PR for test results. No changes to the calendar, combat or saved inventory.

## v2.08 • Saw Hall and Tree Nursery • game-0d761186eb

Three sets after #117 bring the reviewed total to 66 of 1,660. The latest 12 original entries are Blackpine #432, #573, #433 and #583, the Linesman Vest #1449, Post Sling #864 and Breaker Helmet #975 and five fittings #1260, #1208, #1230, #1288 and #1259. The fitted versions are recorded separately. Retain all 1,594 pending entries, including the single-use and unsampled items. Check for current gameplay revisions on main before applying new sets from #111. Preserve prior assets, now including both v2.07 and v2.08.

Matched evidence includes Kestrel-Line-Blackpine-Saw-Hall.jpg, Kestrel-Line-Blackpine-Tree-Nursery.jpg, Kestrel-Line-Blackpine-Seasonal-Roofs.jpg, Kestrel-Line-Service-Kit.jpg and Kestrel-Line-Survey-Fittings.jpg. Check the release PR for test results. No changes to combat statistics, the calendar or saved gear.

## v2.09 • Canoe Hire and Mill Payroll • game-15b84448bb

Three sets after #118 bring the reviewed total to 78 of 1,660. New original entries cover #859, #1445, #978, #1201, #1200, #1434, #1437, #1223 and Blackpine #434, #575, #435, #580. The role correction carries no credit. All 1,582 pending entries remain in scope, including single-use and unsampled items.

Run node tools/raidInventory.mjs --appearances from the current game for the additional inventory. 40 of 428 linked and standalone appearances are reviewed. This list may grow as more roles and objects need distinct art. Use --queue for the original IDs and --usage for the estimated order from 2,048 simulated raid openings and map counts. Confirm the latest gameplay on main before applying more work from #111. Keep game statistics, seasonal changes and the live year intact.

Matched evidence includes Kestrel-Line-Contractor-Fit.jpg, Kestrel-Line-Line-Pack.jpg, Kestrel-Line-Drift-and-Kestrel.jpg, Kestrel-Line-Blackpine-Canoe-Hire.jpg, Kestrel-Line-Blackpine-Mill-Payroll.jpg and Kestrel-Line-Blackpine-Boathouse-and-Payroll-Seasons.jpg. See the release PR for verification.

## v2.10 • Ranger House and Helitack Base • game-9a99e982c8

Three sets after #119 bring the reviewed total to 90 of 1,660. Original IDs #1452, #854, #1446, #1199, #1233, #1467, #1229, #1215 and Blackpine #436, #577, #437 and #579. The equipped review count is 48 of 428. Neither the Pipit grip nor roof snow correction adds review credit. All 1,570 pending original entries and 380 additional appearances remain in scope, including unsampled items. Preserve the current main gameplay, calendar and traffic when applying further sets from #111. See node tools/raidInventory.mjs --queue, --appearances and --usage. Usage estimates are based on map counts and 2,048 simulated opening raids.

See Kestrel-Line-Quartermaster-Kit.jpg, Kestrel-Line-Farm-Double.jpg, Kestrel-Line-Blackpine-Ranger.jpg, Kestrel-Line-Blackpine-Rescue.jpg, Kestrel-Line-Pipit-Grip.jpg and Kestrel-Line-Blackpine-Roof-Thaw.jpg. The seasonal detail correction uses the regional pack scale. The curved steel roof at Helitack replaces the original slate surface while retaining its original ID. Check the release PR for validation.

## v2.11 • Aim and teamwork • game-0a8fd600f9

Claude, from main at `0ff33fc`, with gameplay/anatomical-aim (#112, 3b92f55) and the teamwork that was called v2.05 on my side. Not published: it waits for the owner. v2.09 and v2.10 only draw, so the comparisons are with v2.08. Conflicts with v2.04 to v2.10: one import line in client/main.js, and one in client/render/people.js: `armBind` now takes your `fittedArmLayout`, so the shape that is hit and the arm that is drawn agree. No models, maps, guns, loot tables, prices or interface were touched.

### Balance after anatomical aiming

No part of anybody is immune and nothing is rerolled. Everything below is a decision made before the trigger.

- server/ai/marks.js is new, numbers in `AIMING`. `markOn` picks the point: between belt and breastbone, lower the wider that gun throws at that distance, a shoulder or an arm round a corner or on somebody prone, the head on purpose about 4 to 8% of the time once settled, half that for a local, 10% for a boss. `tooWild` holds fire while the gun swings, much less so under fire. `levelAt` gives a round with no target a waist-high pitch. Those went out level, which is neck height.
- server/ai/brain.js: `HANDS` is steadier (0.028 to 0.015 rad, settling in 0.55 s instead of 0.85) because arms and guns now stop about half the rounds. The boss is 0.012 and 0.4 s, from 0.022 and 0.7.
- Fixed in shared/sim/ballistics.js: the ricochet branch added the distance twice, so a round was at the wrong height after a bounce.
- Fixed in server/ai/brain.js, and live since at least v2.03: a hire in `pin` with rounds left and nobody remembered threw an error in the tick. One raid in 160 with hires.

### Behaviour

- server/ai/halts.js is new, numbers in `SWEEP`. Patrol routes returned from `decide` before the looting, so contractors on one never opened a box. Now up to half of a team searches at a stop and the rest watch. Boxes opened after 12 minutes with nobody playing: 15% before, 20% now.
- server/ai/sections.js: single file where there is no room to walk abreast. On top of the leader 5% of the time, from 13%.
- Shots fired upright and still in the open: 8%, from 22%.
- server/ai/pursuit.js is the hunt, from the teamwork. Left quietly and standing still 20 to 30 m away, you are found 35% of the time (168 tries). Bleeding heavily or making noise, nearly always.

### Simulated, live v2.08 against this, same seeds, midday in June

| Out alive | v2.08 | v2.11 | Raids each |
| --- | ---: | ---: | ---: |
| Good gear, alone | 55% | 45% | 320 |
| Starting kit, alone | 35% | 36% | 160 |
| Late gear, alone | 67% | 59% | 160 |
| Good gear, midnight | 58% | 51% | 160 |
| Good gear, one hire | 75% | 67% | 160 |

By map, good gear, alone: Checkpoint 95 to 72, Freight 65 to 48, Mill 72 to 50, Blackpine 65 to 57, Hotel 57 to 45, Quarry 45 to 40, Relay 20 to 32, Tunnels 22 to 18. Forty raids a map, so give each about 8 points either way.

| Hits on you | v2.08 | #112 as it was on v2.03 | v2.11 |
| --- | ---: | ---: | ---: |
| Head and neck | 3% | 10% | 2% |
| Trunk | 57% | 31% | 38% |
| Arms | 21% | 47% | 34% |
| Legs | 19% | 11% | 27% |
| Killed by one hit while healthy, share of raids | 0.3% | 7.2% | 3.4% |

Fights with contractors: 56 seconds on average from 47, over two minutes 12% from 7%. Enemies kill each other about half as often as before. Server tick 0.35 to 0.50 ms on average from 0.30 to 0.44.

### For gameplay

- A neck is 30 health and most helmets leave it open, so any rifle round there kills. It is most of the one-hit deaths that are left. Yours to weigh, along with collars or neck guards.
- Arms and the gun take a third to half of all hits from the front. If arms are meant to stop fewer, that is shared/sim/anatomy.js.
- Sticks and touch point at the chest (`bearingPitch`) and cannot choose the head. A mouse can.
- #113 changes client/main.js, server/raid.js and server/profiles.js too. Those are shared files: merge it after this or rebase it, not both at once.

### For graphics

- From the owner's raid log on `game-2de49dff77`: 36 frames a second at the low end, stalls of 959 and 835 ms marked "new shader", and the picture dropped to 55% size on an RX 7800 XT. Before v2.04 the same machine was above 200. Warming the new shaders up on the loading screen would take most of it.

### Tools and tests

tools/duels.mjs (one shooter under a stopwatch, or two sides), tools/watch.mjs (what everybody does all raid), tools/playtest.mjs (body parts, first-hit deaths, `--hour`, `--heads`). Since the calendar, a raid without `startMinute` and `startDay` depends on the real clock: pin both in anything that measures. Tests: anatomy, marks, halts, pursuit, teamwork, tending.

## v2.12 • Squad readiness and scav companions • game-ce1602e5aa

Gameplay release prepared from v2.11 main 1d76bfd with the squad changes from #113 at 7e30a94. The owner approved publication after v2.11. That version was deployed and verified on Pages before release. Preserve the aiming and teamwork already on main. Do not apply the separate #112 aim draft again. The six overlapping files were merged into the current source. The previous four published game folders are retained and v2.07 is retired from the active site. Git history is unchanged.

### Player experience

- Select someone in the lineup to inspect the issued kit and condition. Contractor owners can use their own supplies and funds before the countdown. Quotes are private. The host sends the resulting condition to every client. Borrowed kits and crew are read-only.
- Team → Preflight → Trade raid finds preserves the raid stamp for eligible unlocked, uninsured stacks. Each side may offer one stack. Offers require both confirmations and reset on changes. The host revalidates before transfer. Cancellation, timeout, departure or disconnection release the offers. Mail and market rules are unchanged.
- The supply desk includes stash locks, consolidation, reserved quantities, tracked needs, surplus review, requests, shipments and records. New stations are water, intel and recycler. Keep the existing pantry and armory levels. Work orders and weekly goals use the same career.

- In raids, quick pickups prioritize rig → pockets → backpack for ammunition, grenades and magazines. Medicine and provisions use pockets → backpack. General supplies use the backpack first. Existing wallet, key ring, auto-equip and secure fallback behavior remains. A coordinate-free move to a body targets its searched backpack. Explicit drag destinations remain available. Keep generated kits and stash transfers independent of the raid pickup order.

### Save and multiplayer compatibility

Keep optional profile.logistics for locks, wishes, pins, queue, readyAt, history, delivery, intel, kills, seen, maps, weekly and records. Active trade offers stay in memory. Leave p.crew for contractors. Scav companions use p.scav.crew with name, face, out and optional stay, initialized on load or when upgrading the Bunk Room. crewStay and crewCare take role scav for that roster and default to contractor. Companion cards use role hire with scav true for scav appearance.

At negative scav reputation nobody comes. Rep 0 enables one, +1 enables a second if built, and +5 improves equipment and medicine. Solo players can take two, duos one with the leader first and guest fallback, larger parties none. Recovery uses qualifying raids on the matching side and the existing Sick Bay and Ridgeway rules. Issued equipment carries no raid stamp. Preserve the distinction between companions and ordinary local scavengers for population and revives.

### Verification

The integrated squad release passed the 198 Node 24 checks across the verification runs, including pages with 4,028 menu actions. The compact score test used verified Git sizes for the 20 unchanged music files. Empty slots in rosterLook were aligned with operatorLook and a shadowed import in raid.js was renamed. Both checks passed on rerun. After the loot priority addition 33 targeted scripts passed including the new raidStorage test, taking the suite to 199 scripts. Sixteen v2.11 profile upgrades preserved kits, stash, quest data and contractor recovery, with a stable new scav roster. All 762 asset entries checked against the packed Git files.

Chromium desktop and phone emulation passed Bunk Room controls and persistence plus full-body inspection. A separate Chromium desktop check passed Shift-click into a backpack opened inside other loot. Early software-rendered screenshots timed out. The full menu retry succeeded with software 2D canvas. Local multiplayer tests covered both load orders. Physical phones and remote multiplayer were not exercised.

## v2.13 • After dark • game-7c1340df8b

Built on 8dc1dc0 (#121). Preserves squad readiness, scav companions, the weapon-length export for roster previews, arm binding, inventory, AI, collision, the regional year and existing audio. The character merge retained both gameplay edits in client/render/people.js. Release assembly verified the gameplay edits against v2.11 and v2.12. No gameplay networking or save changes in this release.

The squad studio now builds bevels in native drawing units before converting the complete mesh to metres. Previously the bevels were applied to geometry already scaled down to the character. A bare Stub Twelve and a Fjord 10 with Hollow Silencer and Frost Prism reproduced the spikes on v2.12. Checked both in lineup and all four inspection directions before and after. Their fixed widths are 5.4 and 4.5 cm respectively. The stowedGeometry test covers 60 weapons including 16 sidearms. Review Kestrel-Line-Sidearm-Fix.png and Kestrel-Line-Sidearm-Views.pdf in the owner’s Library.

The lighting pass includes 100 streetlights, 296 entrances, 1,182 indoor sources and 143 other sources across 32 floors. Some sources reuse existing fittings. The new lamps use shared geometry and a wall-aware light field. Illuminated lenses and halos follow the corresponding circuits. Two practice layouts use fixed dusk. The site lighting uses the existing shadow system. Local bulbs share the wall occlusion data and have no individual dynamic shadow maps. Snow beside the Resort floodlights can look particularly bright.

The art records in #111 at 3610a1d include five more original entries. Those are 1196, 1228, 1221, 1209 and 1211, with their five equipped variants, plus three regular NPC roles and six clothing cuts. No credit against the original queue for new lamp sources. Cumulative progress is 95 of 1,660 original IDs and 62 of 428 supplementary appearances. Keep lighting fixture styles and the new squad roles on the separate follow-up list. Preserve the 1,565 remaining original IDs even when the 2,048 simulated opening raids did not encounter them.

Review evidence in the owner's Library includes Kestrel-Line-Night-Lighting.pdf and Kestrel-Line-Graphics-Gallery.pdf. Night views cover all eight districts at the playing camera, plus detail views, rain and a Ranger House outage. Four field character overviews precede the final adjustment to the eyes. The close portraits reflect it. The figures still show polygonal edges at extreme zoom. Magazine changes are easiest to see at the bench. Bosses remain on their own review list.

All 204 Node 24 tests passed, including 4,028 menu actions across ten saves. Reviewed 772 manifest entries. The score check used metadata for the unchanged audio tree. Local lobby requests returned 404 in the silent preview without music files. The release retains the existing audio tree. Desktop 1440×900 and emulated touch 844×390 passed the loader and equipped portrait checks. The squad inspection preview was also rendered from the right with all 16 sidearms individually. The Stub Twelve and Fjord 10 comparisons include lineup and four inspection views. Field renders at 1× and two detail distances returned zero GL errors. Physical phone performance remains unmeasured.

## v2.13.1 • Field kit and Blackpine • game-83ced1bcef

Built on 8f734aa (#122). Preserves the stowed weapon scale correction, arm binding, lighting, yearly weather, inventory, save format, gameplay, host clocks and audio. The separate v2.14 gameplay draft #123 remains outside this release. When porting that work, apply its changes relative to 8f734aa to the current game directory. Keep the asynchronous loading and roster guards, including the third argument to loadingScreen.connect. Rebuild the directory hash, root files and register.

The cold desktop deployment test showed long uninterrupted terrain construction, icon readbacks and a first portrait waiting on the terrain renderer. Deployment now yields during map construction, prepares visible shader variants in batches and waits for the first terrain frame only on the portrait path. The planner can use the finished map immediately after submission. Obsolete previews are discarded. Inventory thumbnails use readback-friendly canvases, with a deployment-scoped worker for cold models and a synchronous fallback. The standalone viewer retains synchronous construction. Do not change the host's two-minute readiness rule to conceal graphics stalls.

The next 12 original IDs are 1447, 865, 866, 1210, 1232, 1429, 1347, 1349, 438, 574, 439 and 578. Review totals are 107 of 1,660 original IDs and 70 of 428 extra appearances. Retain all 1,553 outstanding originals, including zero-count objects. Ordering estimates come from 2,048 simulated opening raids. The placement and traffic comparison was unchanged.

Kestrel-Line-Field-Kit.pdf in the owner's Library contains matched inspection and game views. The field kit overview preceded a small strap adjustment. Inspection views include that adjustment. Some fitted magazines are obscured by the body and the Wren cylinder is static. A matched pair of Seed Bank entrance inspections used a shorter near plane to see through foreground branches. The game camera is unchanged. The interior cutaway is mostly unchanged at the Seed Bank. The roof and laboratory details show up better in the closer views.

Checked all 208 test scripts, including 4,028 menu actions across 10 saves, deployment cancellation and stowed bounds for 60 weapons. The compact audio check uses file sizes from GitHub. All 20 tracks retain the previous tree. Audio playback was omitted in the local runs. Confirmed inspection at 1440 × 900 and simulated touch at 844 × 390. Three additional field views passed the geometry and WebGL checks. A separate local merge with #123 at 99f6dd9 passed names, preparation, backpackSwap, lootQueue, lineupEntry and stowedGeometry.

The PC fixture recreates a contractor with a Fjord 10, Hollow Silencer and Frost Prism and a hire named Imre with a Stub Twelve in the displayed roster. Both deployments reached planning, drew both portraits, opened the hire inspection and canceled. See Kestrel-Line-PC-Lineup.png in the owner's Library. On the shared software renderer the longest observed main-thread task between deployment and the first full lineup was about 10 seconds, down from 71 seconds in an earlier v2.13 run. Runs had different host loads and camera positions. These figures are diagnostic only. There is still a first-use delay, and heavily loaded machines can exceed the deployment deadline. Earlier stress runs during parallel rendering timed out. No profiling data from the reporting PC was available.

## v2.14 • Looting under pressure • game-b18a88b532

Gameplay #123 integrated on v2.13.1 at e5b7a032. Includes Graphics #122 and #124. The overlap in client/main.js, client/ui/loading.js and client/ui/roster.js retains staged terrain loading, deferred thumbnails and the portrait readiness guard. This release retires v2.10 and retains v2.11 through v2.13.1 alongside v2.14. No changes to save fields, AI tuning, damage, accuracy, armor, health or loot tables.

### Claude • Survivability check

Compare against v2.13.1 (game-83ced1bcef) with the same maps, seeds, party sizes and kits. Track time exposed while looting, injuries and deaths during transfers, time from cancelling to the first shot, and successful extractions. Include a single ground pickup, a six-item body search with an incomplete frisk, an almost full backpack, and two squadmates trying to take the same item. The server does not reserve anything. Confirm the loser keeps their gear. Check solo and duo contractors and a scav run. Compare pre-deploy ammunition and attachments separately so a better starting kit does not hide the cost of looting.

The server times individual transfers at 0.25 seconds plus 0.05 seconds per additional external grid cell, capped at 0.75 seconds. Up to 12 outstanding transfers share a single queue. Shift-click and explicit moves involving shared loot, personal evidence, drops and loose pickups use the host clock. Movement, fire, reload, a hit or cancelling stops pending work. A stale source or a full destination stops the remaining queue. Manually combining rounds still has its own timer. Private grid rearrangement and home operations stay instant.

The normal backpack swap checks both grids, preserves incoming contents and only moves the cargo at completion. The timer is 1.5 seconds plus 0.25 seconds per carried stack up to 7.5 seconds. A manual swap can leave contents behind. The fit search has a bounded fallback for fragmented grids. If no layout is found, the swap fails safely. Automatic consolidation preserves raid-find status.

Private prepareKit replies cover compatible unlocked stash stacks, equipped weapons, matching spares, parts and saved builds. The public card contains fitted parts and counts of loaded and compatible loose rounds. Assembly rechecks the player and countdown, refreshes the waiting actor and saves successful actions. Keep purchases and range travel outside this bench.

### Earlier draft verification

All 200 non-audio scripts on the gameplay base and the five additional v2.13 scripts passed under Node 24 across the integration runs. Pages exercised 4,028 menu presses on ten saves. The compact audio check used GitHub file names and sizes for the 20 unchanged recordings. Checked 775 asset entries against repository blob hashes. Includes 225 pack pairs, full and fragmented inventories, retained raid-find status, stale transfers, competing clients, interruptions, ammo, builds and countdown locking.

Chromium checked queue order and a fixed cancel control at 1366×768, 844×390 and 640×360. The first phone inspection timed out with software rendering and passed with a longer wait. A first loading-screen harness supplied null for its floor array and was corrected. Desktop and phone emulation then passed Ammo, Gunsmith, scroll input, fitting, model refresh and countdown closure. No physical phones or remote human squad were used.

### In-raid injury display

The HUD and the Condition panel now distinguish heavy bleeding (red double drop), light bleeding (amber open drop), fractures (purple broken bone), blacked-out parts (black with a pale X) and ordinary damage (blue cross). Separate markers let a bleed and fracture appear together. A dark limb with a colored edge can still be bleeding. The HUD groups the same injuries and shows counts when multiple parts are affected. Check the inventory for the full list of parts, HP and concurrent conditions. This is a display change only. Treatment priorities, damage, status durations and squad synchronization are unchanged.

The injury follow-up passed 15 focused Node checks including 36 combinations of severity and overlapping conditions. Chromium checked the warning strip, figure and kit at 1366×768, 844×390 and 640×360 with synthetic injuries and recovery. All 777 file entries were verified against the candidate Git tree.

### In-raid health bars

The HUD and field kit show total HP across all 18 body parts and blood percentage. Surgery can lower the usual 730 HP maximum. Blacked-out parts contribute zero current HP. Blood reads the separate server value and stays hidden where no reading is available. The bars change color below 60% and 30% HP and below 90% and 65% blood. No damage or treatment changes.

Run `node test/healthBars.mjs` inside the release folder. All 17 focused checks passed. Chromium verified the HUD and kit at 1366×768, 844×390 and 640×360 with simulated injuries, including blood recovery with unchanged HP. Verified all 779 manifest entries using Git blob hashes.

### Combined release verification

All 212 Node 24 checks passed on the combined release. Passed pages: 10 saves, 4028 presses on the real menu, 48 kinds of button. The compact audio check used names and sizes from the Git tree. Its initial local input included two effects outside client/score. Scoping the input to the score directory gave 20 unchanged recordings and 38,866,701 bytes. Verified all 790 asset entries against Git blobs. No audio playback test.

Chromium verified the loot queue, Cancel all, injury combinations and blood recovery on desktop and two emulated phone sizes, plus Ammo, Gunsmith fitting, model refresh and countdown locking on desktop and emulated touch. No physical phones or remote squads were tested. Claude’s paired survivability comparison remains separate.

## v2.15 • Fire Watch and field gear • game-4fa04a19f1

Built on dcb0657 (#123). The 19 changed or new game files include the 15 graphics files from the three sets, two files for staged material preparation, one regression test and the release number. The v2.14 gameplay files retain the same contents except for the version. Preserves the timed loot queue, backpack swaps, raid health display, Gunsmith, ammo handling, squad host rules, sidearm scale, saves, regional year, lighting and audio. At the root this release retires v2.11 from the five-build rotation. Keep #111 as an unmerged prototype and progress reference.

Completed and inspected 119 of 1,660 original work IDs, with 1,541 originals still pending. Also reviewed 78 of 428 supplemental appearances, counted separately. Ordering uses item instances from 2,048 simulated opening raids and static map placements. These are estimates, not player telemetry. Keep rare, unseen and single-use items. Checked all prior IDs and traffic placements. The owner's Library has the original matched game captures and the three patch checkpoints. Some proof views use matching test placements and named loadouts so each asset can be inspected.

- Scrapper Sack, Hearth Aid Pack and Wader Trail Pack (#862, #853, #867) plus three fitted appearances. Kestrel-Line-Quiver-Kit.jpg and Kestrel-Line-Quiver-Fit.jpg cover field views and the harnesses with and without armor. The worn versions add about 1,600 to 2,900 vertices per actor. The Wader is partly crossed by foliage on both sides of the ground comparison.
- Volna K, Stub Twelve, Switchback, Rime Scout magazine and Sleet LMG magazine (#1348, #1470, #889, #1195, #1224) plus five equipped or installed appearances. Kestrel-Line-Stub-and-Switchback.jpg covers the playing camera, close pickups, inspection, reloads and the Stub thigh mount. The hinge on the Stub stays fixed during the existing shell gesture. The Sleet box costs more triangles. The loose magazines are small at the normal distance.
- Fire Watch and Bread & Rye (#440, #581, #441, #605). Kestrel-Line-Blackpine-Fire-Watch.jpg and Kestrel-Line-Checkpoint-Bakehouse.jpg cover both frontage and roof pairs. Entrance inspection near planes were matched to clear intervening structures and trees. The 1× cutaway is largely unchanged. The upper cab is outside the normal street framing and the wind gauge extends above the roof close-up. The observation deck and shop fittings are visual only. No new navigable floor or collision changes.

The terrain material array is built in small steps before level assembly. Only the complete texture is cached. The legacy viewer retains synchronous access. Node and CPU Chromium comparisons against v2.13.1 matched 28,311,552 bytes, including a check with the texture sheets loaded. This reduces the duration of individual CPU tasks. Some uploads, the first terrain draw and portrait preparation can still take time on slow drivers.

All 216 tests passed, including 4,028 real menu actions across 10 test saves, the v2.14 backpack, timed looting, blood and injury tests, 60 stowed weapons including 16 sidearms and the cold, canceled and warm material paths. The compact audio check used GitHub sizes. The 20-track tree remains unchanged. Local browser runs omit playback. Desktop and simulated touch gear inspection passed. Three additional Resort field views returned zero WebGL errors.

A desktop Chromium fixture displayed the Fjord 10 and new Stub Twelve in a two-member lineup. It entered planning, rendered both operators, inspected the hire and canceled twice. Testing used software WebGL, with other jobs sharing CPU time during the first portrait. The first load still had long pauses and these tests do not establish a speedup on a player's hardware. Keep performance work open.

## v2.16 • Checkpoint storefronts and field equipment • game-7a4fa26527

Base 032685c (#125, v2.15). The release updates 24 game files. The five-folder rotation retires v2.12. Raid logic, saves, inventory rules, map collision, traffic, scheduling, calendar, shared lighting and soundtrack are unchanged. Preserve the separate gameplay work in #126 when merging. Keep #111 in draft.

The original queue now has 143 of 1,660 reviewed and 1,517 outstanding. The additional appearance ledger has 94 of 428. The new --passes export lists 125 earlier reviews and 1,535 assignments. It preserves stable Work IDs, pairs each pending street front with its roof and keeps the 89 entries with zero estimated occurrences. Usage estimates come from 2,048 simulated opening raids and map or renderer counts. They do not measure player behavior. Pass 1 has 18 of 96 original items reviewed. Keep recording equipped and worn appearances separately.

The three checkpoints in the owner’s Library include patches, model notes and test output. The comparisons use the same before and after camera settings, with staged gear and actors on Resort. Checkpoint comparisons use each site’s real location.

- Kestrel-Line-Sky-Checkpoint.zip and Kestrel-Line-Skylark-Kit.jpg cover Freight Frame, Skylark Shell, Parcel Assault Bag, Tarn Patrol Shell, Lockkeeper Helm and Flint Crown (#857, #983, #860, #985, #979, #976). Checked 60 field and inspection views. Foliage covers part of Flint on the ground. Tarn has the largest vertex increase, 7,086 per complete actor, including restored optics and comms. No hardware frame-rate estimate.
- Kestrel-Line-Talus-Checkpoint.zip and Kestrel-Line-Talus-Armory.jpg cover Talus AR, Shrew and Larch magazines, Trail Handstop, Ridge Stock, Gilt magazine, Wire Stock, Harbour Tug magazine, Bell Twelve and Signal Seven (#890, #1231, #1192, #1274, #1291, #1206, #1299, #1234, #1463, #1441). Checked 60 studio and eight gameplay captures, 577 unchanged and 132 rebuilt mounts. Ground grass overlaps the Ridge Stock. Keep the original Shrew and Tug support-hand placement issue open for their body reviews.
- Kestrel-Line-Valley-Checkpoint.zip and Kestrel-Line-Checkpoint-Fronts.jpg cover Bakery Row, Valley Bank, Covered Market and Bonded Stores, including their roofs (#442/602, #443/592, #444/619, #445/626). The glazed cases, bank fixtures, produce and rooftop structures are visual additions. Entrance close-ups use matched clipping planes to clear foreground geometry. Reviewed 36 game captures including four winter checks and eight inside. The 1× views retain the player sight cutaways. The original lamp still crosses part of the Bonded Stores sign.

All 220 tests passed, including 4,028 real menu actions across 10 test saves, the v2.14 backpack, timed looting, blood and injury tests, 60 stowed weapons including 16 sidearms and the cold, canceled and warm material paths. The compact audio check used GitHub sizes. The 20-track tree remains unchanged. Local browser runs omit playback. Desktop and simulated touch gear inspection passed. Three additional Resort field views returned zero WebGL errors.

A desktop Chromium fixture displayed the Fjord 10 and Stub Twelve with the rebuilt Freight Frame in a two-member lineup. It entered planning, rendered both operators, inspected the hire and canceled twice. Testing used software WebGL, with other jobs sharing CPU time during the first portrait. The first load still had long pauses and these tests do not establish a speedup on a player's hardware. Keep performance work open.

## v2.17 • Field kits and armory • game-1d0cba59e3

Built from 37969ad (#127, v2.16). Check the latest gameplay branch #126 before the next merge. Keep #111 in draft. The game patch has 27 changed or added files. The five-folder rotation retires v2.13. Preserve the UI changes and player saves during the Viper and Roughneck transition. This patch updates the eight display names in the graphics inventory and its tests only. Actor keys, usage counts, traffic, layouts, combat, time and weather remain unchanged.

The inventory has 181 original reviews out of 1,660 and 132 supplementary reviews out of 428. Pass 1 has 56 of 96 originals complete. Ember and the next two Checkpoint groups are outstanding. The sample is based on 2,048 simulated opening raids and counts of placed assets. Retain the zero-use entries.

- Porcelain and Drift checkpoints cover positions 1–24 in pass 1. Both refer to Kestrel-Line-Porcelain-Kit.jpg in the owner’s Library. The 156 captures include 1× gameplay, ground pickups, fitted close-ups, alternate angles and mixed loadouts. Check visor clearance and knuckle placement when changing the skeleton. Glass stays tinted and opaque. The existing lighting casts the shadows.
- The independent Midnight checkpoint covers positions 35–48. Kestrel-Line-Midnight-Armory.jpg shows the six guns, six magazines, sight and silencer. Inspected 84 held and reload frames and 12 field captures from three arrangements at Resort, plus loose and mounted views. The artificial 0.19 camera crops the top of the operator’s head, clear of the objects under review. The Dart support hand correction is reserved for the Dart body in Ember.

All 223 tests passed, including 4,028 real menu actions across 10 test saves, the v2.14 backpack, timed looting, blood and injury tests, 60 stowed weapons including 16 sidearms and the cold, canceled and warm material paths. The compact audio check used GitHub sizes. The 20-track tree remains unchanged. Local browser runs omit playback. Desktop and simulated touch gear inspection passed. One standard and two high-resolution Resort views covered 12 operators, 12 loose items and three primary weapon designs. Both runs returned zero WebGL errors. The first wide shot placed the Courier Rolltop model behind a tree. The final review moved the second row into open ground.

A desktop Chromium fixture displayed the Fjord 10 and Stub Twelve with the Freight Frame in a two-member lineup. It entered planning, rendered both operators, inspected the hire and canceled twice. Testing used software WebGL, with other jobs sharing CPU time during the first portrait. The v2.17 software renderer still had long pauses. These tests cannot establish a speedup on a player’s hardware. Keep performance work open.

## v2.18 • Reasons to be there • game-3bb3f4a041

Claude, from main at `ab4c3ea`. v2.12 to v2.17 are merged, not copied over. One conflict in the code: `spawnBot` in server/raid.js, where your `scav ? grade` for companions and my contractor levels met. Both are kept. No models, maps, guns, loot tables, prices or interface were touched.

### Changed

- server/ai/orders.js is new, numbers in `ORDERS`. A team, or a lone local, takes a real job from shared/data/quests.js that somebody of their level could have on this map, and walks its places before their own round. Never the same one twice in a raid. With half a team's bags nearly full they decide once whether to leave.
- server/ai/rooms.js is new, numbers in `DOORS`: they look to both sides of a doorway before walking through.
- `RAID.THREAT` now holds a range for each map, the owner's own numbers: Checkpoint 6 to 8, Freight 8 to 11, Mill 8 to 12, Blackpine 9 to 13, Hotel 9 to 12, Quarry 8 to 10, Relay 10 to 12, Tunnels 7 to 12. `threat(def).contractors` is `[least, most]`, `headcount(def, seed)` is what one raid rolls.
- Contractors are picked round the average level of whoever comes in (`contractorLevel`, `LEVELS`), never below what the map is for. Squads are mixed. `createRaid` takes `level`.
- server/ai/sections.js: followers keep pace with where the leader is, not the furthest tile the leader can see a straight line to. Leaders wait up to 12 s for a straggler. Recon teams are together 96 to 100% of the time, from about 89%.
- Bosses: `RAID.GUARDS` is how many guards are with a boss in all (3 to 6, it was 3, and none with the Vales). Posts the map does not have are found beside the boss. `RAID.UNFORGIVING` is the power of the map's allowance that a boss (0.5) and a guard (0.75) make. Same guns, hands and hit rules, no more health.
- Hired teammates: `keepsUp` in server/ai/hires.js. They run when you run and until they have caught up. While following with nobody to fight they have your breath, not their own (server/ai/supplies.js). More than ten metres behind a running player: 27% of the time before, 2% now.
- Fixed, live since v2.14: pulling the trigger during a pickup or backpack swap cancelled it, and a single-shot gun did not fire until a second pull. `stopAction` in server/raid.js, test/lootTrigger.mjs.
- Fixed: `draw` in server/ai/supplies.js threw when somebody with no gun in hand reached for another.

### Simulated, midday in June, out alive

A simulated player that takes loot, raids the settings were not chosen on. v2.18, measured on the same rules before the v2.17 graphics were merged.

| | Out | Boss there | No boss | Raids |
| --- | ---: | ---: | ---: | ---: |
| Good gear, alone | 45% | 36% | 60% | 640 |
| Starting kit, alone | 27% | 24% | 34% | 240 |
| Late gear, alone | 49% | 44% | 59% | 240 |
| Good gear, one hire | 58% | 51% | 74% | 240 |

Harder maps have bosses more often, so part of the gap between those two columns is the map. By map, good gear, alone, 80 raids each: Checkpoint 69, Freight 55, Mill 64, Blackpine 42, Hotel 35, Quarry 38, Relay 39, Tunnels 15. About 11 points either way each. The simulated player goes in at level 1, 8 and 12 with starting, good and late gear.

### For gameplay

- Anything that reads `threat().contractors` as a number needs the range now. The menu uses `threatText` and is fine.
- Moving or adding quest places moves where contractors go. `takeJob` uses goals of the kinds visit, search, cut and restore with a zone on the map.

### Audit of v2.14 against v2.13.1

1,840 raids on each with the same seeds and kits, by a simulated player that takes loot. Out alive: +2.6 points, 95% range -0.1 to +5.3. No group or map changed by more than chance explains. Raids lasted 7:26 and 7:30.

- Looting: 3 to 5 s a raid in transfers. Of 456 deaths, one with a box open, 15 while healing, 8 while loading magazines. Swaps with 0, 6, 12 and 20 stacks: 1.5, 3.0, 4.5 and 6.5 s. Interrupted, the old bag and everything in it stays. Swaps were only tested staged.
- Expanding 5.45 needs fewer hits than armour piercing on every armour when hits are spread over the body (10.8 against 15.4 on late armour), because most land on bare arms. On the chest alone armour piercing wins. In 400 full raids each, both got out 56% of the time, so it is not urgent. Other calibres were not measured.
- The simulated player shot past teammates, so numbers for squads of four are probably low. It compares versions. It does not predict a person's odds.
- `tools/playtest.mjs --loot 1 --role scav --ammo 545-hp` and `tools/duels.mjs --ammo 545-ap` repeat this.

## #126 • Earlier draft checks on v2.15 (historical)

The original preview on v2.15 used `game-9fac2dbd8b`. The current draft supersedes this preview.

Medical items share the HUD's symbols for heavy and light bleeding, fractures, ordinary HP loss and blacked-out parts. Green arrows mark revives, yellow pills show temporary pain relief and teal bolts identify stimulants. Color and treatment searches use the shared item search text. The separate Stabilize action on Field Dressing, Pressure Dressings and Tourniquet buys time. Emergency Plasma restores HP. The private Heal response now includes the medicine definition ID for labels. No item instance ID or new squad information is exposed. No changes to combat, medical effects, timers, AI or saves.

Locations separates map-specific active jobs from the Any map list. V and R are Viper and Roughneck quest counts. The gold star identifies story chapters within those counts, including Night Line. An outline star identifies an available chapter before acceptance. The Tasks journal, planner and raid journal share these colors. On the raid map select a marked step to focus its floor and track it. Click or tap the marker or its visible name to reveal the matched journal entry. Repeat to cycle co-located steps. Use Stop tracking to clear a selection. Locate returns to your own floor. Orders without a specific destination keep Follow. No quest or map data changes.

35 distinct focused Node checks passed across the drafts including 38 medicines × 5 injury types, private Heal replies, maps, roles, chapter counts, shared pins and #125 graphics checks. The quest audit covered 123 jobs and 321 goals on both layouts. Chromium checked desktop and emulated touch layouts, including the 17 unrestricted quests in a test profile, both location views, clicking the Parcel Office label and marker, switching between co-located quests, viewing a different floor and returning to the player. The preceding draft verified 801 asset entries against Git blob hashes. The full release suite, physical phones and remote squads remain untested on this draft.

### Faction names

Viper Division and The Roughnecks are the new public faction names. Use Viper (V) and Roughneck (R) in compact labels. The save and network keys contractor, pmc and scav, quest and item IDs, and player callsigns stay unchanged. No art, AI or balance changes.

31 focused Node tests passed, including roleNames, population, kinship, squads, mail and backup. A generated pre-rename save retained both roles’ XP and progress, inventory, tags and its original callsign. Chromium checked deployment, map counts and rank titles at 1366×768, 844×390 and 640×360. An initial click test found Close below the viewport on the rank card. The list now scrolls with Close outside the scrolling region. Verified 802 asset entries against Git blob hashes. Full release suite, physical phones and remote squad play remain untested on this revision.

## v2.19 • Vipers and Roughnecks • game-244a2863e8

Gameplay #126 incorporates main `378f84a` from the live v2.18 folder `game-3bb3f4a041`. The four overlaps were reconciled against Claude's code. server/raid.js retains contractor levels, guards and the trigger fix. server/session.js keeps its logic and uses Viper for the default name. shared/data/threat.js changes only the display label. test/population.mjs checks the Viper label alongside the original population ranges. Internal IDs remain `contractor`, `pmc` and `scav`. Preserved v2.16 and v2.17 graphics. No changes to item IDs, slots, appearance keys or renderer interfaces. Coordinate with Graphics in #129. Hold #111 as a historical draft.

Medical items share the HUD's symbols for heavy and light bleeding, fractures, ordinary HP loss and blacked-out parts. Green arrows mark revives, yellow pills show temporary pain relief and teal bolts identify stimulants. Color and treatment searches use the shared item search text. The separate Stabilize action on Field Dressing, Pressure Dressings and Tourniquet buys time. Emergency Plasma restores HP. The private Heal response now includes the medicine definition ID for labels. No item instance ID or new squad information is exposed. No medical effect, timer or save format changes.

Locations separates map-specific active jobs from the Any map list. V and R are Viper and Roughneck quest counts. The gold star identifies story chapters within those counts, including Night Line. An outline star identifies an available chapter before acceptance. The Tasks journal, planner and raid journal share these colors. On the raid map select a marked step to focus its floor and track it. Click or tap the marker or its visible name to reveal the matched journal entry. Repeat to cycle co-located steps. Use Stop tracking to clear a selection. Locate returns to your own floor. Orders without a specific destination keep Follow. No quest or map data changes.

Applied Claude’s four settings from [#129](https://github.com/jharig602/kestrel-line/issues/129#issuecomment-8192054193) to the final element only of each RAID.THREAT entry in shared/tuning.js. Millrace (mill) 4.2 → 3.5, Hotel (resort) 2 → 2.3, Quarry 2.5 → 2.35 and Relay 1.7 → 1.35. Verified the entire RAID object against v2.18 with exactly these four differences. Population ranges, boss chances and guard counts are unchanged. Claude’s Hotel simulation was at 2.35. The requested build uses 2.3.

All 230 Node 24 test scripts passed on both the initial merge and the tuned candidate. The final pages check exercised 4,028 presses across ten saves. Checked the unchanged score with Git tree filenames and sizes for compactAudio and all 831 asset entries with the repository checker against Git blob IDs. Playback was omitted. Confirmed a pre-rename test save keeps its callsign, both roles’ progress, tags and inventory. The quest audit covered 123 jobs and 321 goals on both layouts. On the initial merge Chromium checked desktop and emulated touch navigation, shared marker and label selection, floor changes, both rank cards, medicine searches, treatment labels and map counts. The candidate only changes the four settings. Remote squads and physical devices were not tested.

### Browser checks and open performance issue

On headless Chromium with software WebGL and eight parallel test workers, the first browser run timed out waiting for Start raid. The retry spent over two minutes drawing terrain and returned to the menu. A separate run of the same candidate after the tests finished passed planning and manual start, entered Kestrel Crossing as a Viper and showed 730/730 HP and 100% blood. Cold loading on constrained devices still needs measurement. No timeout or rendering changes were made.

The owner approved release of the tested game tree `244a2863e8012daf35302c75bde076d9b60d5224`. Retire v2.14 (game-b18a88b532) and keep v2.15 through v2.19. Preserve Graphics’ fieldModels.js bindings including mod-fold for v2.20.

## v2.21 • One story leads to another • game-13a4d91fea

Claude, from main at `3cf3296`.

### Changed

- Quests: 151 jobs, 21 main story, 99 in 16 arcs, 31 side. shared/data/fieldwork.js, arcs.js and missions.js, server/errands.js. Quest ids and goal positions in saves are unchanged. `q.arc` is `{id, name, part, of}`; `arcLabel` in client/ui/questSignals.js prints it.
- New goal kinds: find, plant, hold, use, signal, spy, leave, ambush, hunt, event, trap. Numbers in `FIELD`, shared/tuning.js.
- Daily (17), weekly (14) and squad (2) missions. New save field: `p.contracts[id].seen`.
- Calls for help bring about one team.
- Dump and Kit Up: `SUPPLIES`, `dumpRules` and `kitNeeds` in shared/items/dump.js. client/ui/dump.js, `kitUp` in client/ui/menu.js and the .dump rules in client/winter.css changed.
- Quest XP is up by about 66,500 in total.

### For graphics

- `FINDS` and `KEYS` in shared/data/fieldwork.js have stable ids. Each find has an `art` fallback; the keys borrow the five older key pictures in client/ui/lootArt.js.

### For interface

- The journal can be grouped by `q.arc`. The Dump panel is plain; restyle it freely, keep the ids in `SUPPLIES`.

### Balance

- `RAID.THREAT`, how forgiving a map is: Freight 3.2 to 4, Mill 3.5 to 3.9, Blackpine 3.1 to 3.4, Hotel 2.3 to 2.2, asked for by the owner. Nothing else about difficulty changed.
- Cleaning kits have 200 points, one for each percent of fouling. `points` on an item in shared/items/registry.js gives it the bar; `spendPoints` and `pointsIn` in shared/items/inventory.js, `scrub` in server/maintenance.js.

### Simulated, good gear, alone, out alive

Checkpoint 69% (80 raids), Freight about 60, Mill 59 (160), Blackpine 52 (160), Hotel 44 (160), Quarry 36 (80), Relay 32 (80), Tunnels 15 (80). Freight at 4 is read off its neighbours: 56% at 3.8 and 3.9 (320), 68% at 4.4 (320). About 8 points either way at 160 raids, 11 at 80.

## v2.23 • Find your gear • game-12e68a2503

Claude, from main at `8943097`. Integration of two interface drafts by the Interface chat, approved by the owner. No rules, saves, models or balance changed.

### Changed

- [#131](https://github.com/jharig602/kestrel-line/pull/131) at `e800e40`: client/ui/locker.js, client/quartermaster.css.
- [#133](https://github.com/jharig602/kestrel-line/pull/133) at `aa84236`: client/ui/fieldKit.js, client/ui/hud.js, client/field.css.
- Only those five file differences were carried over. The preview folders and loaders stay on their branches.

### Still open

- Neither has been tried on a physical phone, Steam Deck or controller, or by a real squad sharing one body.

## v2.25 • The long climb • game-1a3f2b430c

Claude, from main at `c062003`. Asked for by the owner after the v2.21 quests added about 66,500 XP.

### Changed

- `levelXp` in shared/data/traders.js: 150 × (level - 5)² more past level 5. Nothing about XP earned changed.
- Saves: `xpCurve` goes from 3 to 4. The owner chose a squish: XP stays as it was and levels past 5 come down, on both sides. `profiles.js` puts one message in the mail when that happens. Read levels with `levelOf` and XP with `levelXp`, never from a copied table.
- Enemy Vipers are matched to the player's level, so they come down with it.
- Somebody who had only just reached level 6, 7 or 9 may find Quarry, Relay or Tunnels shut until they earn up to about 2,400 XP.
- Interface draft #134 at `c52d18b`: its eight file differences and its ASSETS.md note. Made by GPT's interface chat, integrated by Claude.

## v2.28 • On your heels • game-4334bd8249

Claude, from main at `741620b`.

### Changed

- `onTheHeels` in server/ai/pursuit.js, with `HUNT.WARM` and `HUNT.CAREFUL`: a team hunting somebody runs to a fresh clue and walks the last 9 m. Good gear, alone, four maps: Viper fights over within 15 s went from 35% to about 25%. The average length (54 s) and survival are within chance of what they were.
- `dressing` in server/mates.js: stabilising takes anything that treats a bleed, the cheapest first. Items with a pool pay `ACTION.BLEED_COST`.
- `SQUAD.GO_MOST` (300 s) is how long a squad may load. `SQUAD.GO` (120 s) is now only how long somebody may be silent while loading.
- Interface draft #138 at `bbf55b0`: its file differences and its ASSETS.md note. Made by GPT's interface chat, integrated by Claude.
- `tools/playtest.mjs --set` takes nested names, such as `BOT.STAND.LOOKS=1`.
- No quest IDs, saves, items, slots or renderer interfaces changed.

## v2.30 • With you • game-cef4804b12

Claude, from main at `55516c9`.

### Changed

- `calledAway` and `legs` in server/ai/hires.js, with `HIRE.GONE`, `DROPPED`, `UPON`, `CATCH` and `QUICKER`: a hired teammate breaks off a fight once you have run for 0.7 s and they are over 6 m behind, or at any time beyond about 16 m, unless somebody is within 5 m of them. They run at your trained speed, 18% faster while over 4 m behind. In live raids on six maps they were over 10 m behind 18 to 58% of the time and are now 11 to 22%. `HIRE.TETHER` went from 15 to 13. Hold and hold fire work as before. Other bots are unchanged.
- `client/ui/padGlyph.js` is new: `cap(name)` and `capOf(gamepad, button)` draw a controller button from plain shapes, with no maker's logo. `styleOf` in client/padmap.js decides whose. Use these instead of a text `kbd` for any new controller prompt. Drawn in hud.js, padPage.js and the Controls page in menu.js.
- `shelfView` and `setShelfView` in client/ui/stock.js: grid or list with handlers is kept on the device (`kestrel.shelf`), and grid is the default. `state.grid` is gone.
- Interface draft #140 at `7518a95`: its 18 file differences and its asset note. Made by GPT's interface chat, integrated by Claude.
- No quest IDs, saves, items, slots or renderer interfaces changed.

## v2.33 • In your hands • game-cee3c4e9fe

Claude, from main at `c33ae40`.

### Changed

- `takeAll` in server/raid.js, a new request: everything in the open box that fits, through the same queue and at the same time per item. Quest evidence first, then things that are needed, then worth per square. A bag that does not fit whole is emptied instead.
- `client/padPlaces.js` is new. It knows what is on top (`topOf`), where a page starts (`startOf`) and its parts (`partsOf`). New pages need only ordinary buttons. If a page has one main button that is not the first, add its selector to `START`. If it has columns that do not scroll, add them to `PARTS`.
- `client/padpointer.js`: lands on a page as it opens, goes back as it closes, hops with `partPrev` and `partNext` (the triggers), opens a `select` as a list, and back presses the page's own Close, Back or Cancel button.
- `client/ui/lootLead.js` is new: the pointer goes from item to item in a box.
- `client/ui/inv.js`: several `.packwin` windows can be open. `closePack(uid)` closes one, `closePack()` all.
- `capFor(job)` in client/ui/padGlyph.js gives the button for a job, or nothing when no controller is in use. Use it for hints.
- `data-panel` on `.menuscreen` names the open Deploy panel.
- No quest IDs, saves, items, slots or renderer interfaces changed.

## v2.35 • Take stock • game-51e821ec60

Claude, from main at `6c738a6`.

### Changed

- `client/ui/raidMenu.js` is rebuilt. `raidMenu({ info, go, ... })` returns a `.pause.raid-pause` element with `tick(now)`, called with every picture, and `back()`, one step out. The practice range keeps its own menu.
- `client/ui/pauseFacts.js` is new and has no page in it: `jobsHere`, `atRisk`, `waysOut`.
- `client/pause.css` is new, imported from client/signal.css.
- `client/main.js`: `pauseInfo` is everything the menu is told, and it may only hold what the player has been told already. `endPause` closes it. In `tap`, Esc goes to the open menu first, and the map and bag take its place.
- Sections that are redrawn hold no buttons, so a press never lands on a button that has just been replaced. Keep it that way.
- No server, save, quest, item or renderer changes.

## v2.36 • A corner for the Roughnecks • game-ee7c710465

Claude, from main at `aba82bd`.

### Changed

- `shared/data/projects.js` is new: `PROJECTS` is the 19 stations and `CORNER`, five upgrades for Roughneck raids. Their levels are in `profile.stations` under `rn-…` ids. `STATIONS` and its 19 ids are unchanged, so markers and the shelter need nothing.
- `profile.parts` is new: parts handed in for the next level, by station. Use `stillNeeds(p, station)` for what is missing, never `cost` alone. `addParts` in `server/economy.js` is the request.
- `client/ui/bivouac.js`: `nextLevel()` draws the cost of a station and of an upgrade in the corner, and `corner()` is the new page. `client/ui/supplies.js`: `shopping()` takes `give`, and `construction()` takes `given`. `client/corner.css` is new, imported from `client/signal.css`.
- `index.html`: when the game cannot be loaded, the page is fetched past the browser's memory, and reloaded once if it names another version.
- `canteenPrice(item, profile)`: Maren's rate depends on who sells. Crafting and hand-ins use the least valuable copy first.
- No renderer, map, quest or item changes.

## v2.37 • Into the open bag • game-6849a080ed

Claude, from main at `00a3591`.

### Changed

- `client/ui/inv.js`: `openFor(uid)` picks the open bag or case for a shift-click. A host allows it with `fills: true`, and `drops()` says that a shift-click would otherwise put the item on the ground. Pages where a shift-click sells or lists have `fills: false`.
- `client/mouseLock.js` is new. `client/input.js` moves `cursorX` and `cursorY` itself while the mouse is held. `outThere()` in `client/main.js` says when it may be: only where the pointer is hidden anyway. Anything new that opens over a raid must make that false, or it cannot be clicked.
- `client/ui/settings.js`: one button under Controls.
- No server, save, item, map or renderer changes.

## v2.38 • Your next run • game-aab8ea826f

Claude, from main at `043a08b`.

### Changed

- `server/coat.js` is new. `nextCoat(p)` works out the next borrowed kit and face from the save, and nothing is stored. `server/session.js` sends it to its owner as `p.coat` and hands a fresh one to `joinRaid()` as `coat`.
- `client/ui/nextCoat.js` is new and shows it through `inspectKit()`, which now also takes `side`, `note` and `inspection`. With a `note` it lists what is in the pockets.
- `client/ui/menu.js`: one button by the Roughneck start and in the squad's kit line. `client/ui/loading.js` lists the kit.
- `client/render/studio.js`: a card with `own: true` is drawn as your own body. No model changes.
- No new save fields, no map changes, and kits are as good as they were.
- `levelOf()` in `shared/data/traders.js` stops counting at 100,000,000 XP. A damaged save made it count almost forever, and the page would have hung.

## v2.39 • Supplies and squadmates • game-45fede912c

Claude, from main at `8fc74bc`.

### Changed

- `server/supplies.js` is new and counts the two restocked places of a raid for each side. `restocked` in the welcome message is now `[{id, have, n}]`, not a list of ids. A note may carry `supply` with the same rows.
- `client/main.js` keeps those rows, and `activityOrders()` in `client/ui/raidOrders.js` gets zones with `have` and `n`. A finished place is no longer passed to it.
- `SUPPLY_REPORT` in `shared/tuning.js`: 150 XP for each of the squad. What is in the containers has not changed.
- `server/squads.js`: in a Roughneck squad every member's `card` now has the gear and face of their next borrowed kit, from `server/coat.js`. `client/ui/roster.js` needed only new words for somebody without a kit, and `client/ui/squad.js` names the gun.
- No new save fields and no map changes.
- `server/raid.js`: loot requests wait (`later()`, `takeWaiting()`) instead of answering "Your hands are busy". The relay container opens after sending. Opening a container already searched stops a search or transmission elsewhere.
- `shared/items/inventory.js`: `pourable()` and `topped()` for medicine, `cashOn()`, and `partsFound()` with `usePart()` in place of `foundInStash()`.
- `client/ui/inv.js` has the combine row and drop. `client/ui/bivouac.js` and `client/ui/supplies.js` show ready Roughneck upgrades. `client/main.js` sends a held reload button once while a container is open.

## v2.41 • What happened • game-b45060daf3

Claude, from main at `697582a`.

### Changed

- `server/story.js` is new. It keeps a player's recent hits, who they saw, and the last 30 s of what was on their screen, and `account()` turns that into `detail.story` when they are killed. `ended()` in `server/session.js` takes it off before saving and sends it once with the result. `STORY` in `shared/tuning.js` has the limits.
- `client/ui/ending.js` and `client/ending.css` are new: the first tab of `client/ui/debrief.js` when `r.story` is there. `resultScreen()` takes a sixth argument, the shared studio's `inspect`.
- It may only tell what the player was shown. Names of others need their tag read. With a squadmate still in the raid, positions of unseen shooters and whether the killer still stands are left out. Keep it so.
- `client/render/studio.js`: an inspection card may carry `looks`, a look array from the raid. `portrait()` in `client/ui/roster.js` is exported.
- `client/main.js`: `showOver()` disposes of whatever page was open before it.
- `server/ai/brain.js`: `quarrel()`. A guard and somebody without a post do not make or keep a truce while a player or a hire is within `RAID.THREE_WAY` metres.
- `settleMail` in `server/economy.js` has `carry`; `client/ui/haul.js` has the button.
- The raid log has `from`: damage taken by kind of enemy. No new save fields and no map changes.
- `tools/playtest.mjs --boss 1` measures boss fights. New tests: `test/deathStory.mjs`, `test/threeWay.mjs`.

## v2.44 • More to do out there • game-498377ce1e

Claude, from main at `5874c8c`. Contains `art/assay-wasp-finch-weather` through `c644f91` (models and the optional weather), #151, #152, #154, #155, #156, #157 and #158 (through `6da456c7`).

### Changed

- **Raids**: `minutes` in `shared/world/maps/places.js` is 25 everywhere. `server/stay.js` (strongbox, leads, Roughneck jobs), `server/hunters.js`, `server/lairs.js` with `client/score.js` (songs), `shared/world/busy.js` (events at busy places). `raid.late` brings Roughnecks in late. `DAY_RATE` and `EPOCH` make a day two real hours.
- **Down**: `server/ai/floor.js` and `FLOOR` in `shared/tuning.js`. `hostile()` leaves the fallen alone until they fire. The client sets `me.fallen` and shows the aiming circle.
- **Hires**: `server/ai/gearing.js` and `HIRE.GEAR`. They change what they wear and hold during a raid, so `looks` of a hire can change.
- **Wounds**: `BODY_SIDES` makes the arms differ, `feltAs()` words it for `client/ui/fieldKit.js`. `mendLimb` in `server/ai/brain.js`.
- **Missions**: `shared/data/missions.js`, `server/strange.js`. `manner()` in `server/raid.js` says how somebody was stopped. The contracts payload has `guns`.
- **Shapes**: `shared/world/solids.js` is measured from the models. After changing a model or a map run `node tools/solids.mjs --write`.
- **Walls**: thinner walls count for `THIN_WALL` times their thickness to a round and to an ear, so cover plays as before.
- **Satellite pictures** in `client/recon/long/` were taken again with `tools/recon.js`, after the walls and interiors.
- **Night**: `client/render/view.js` has goggles, visible beams and darker nights. Please keep `lowered` and the beam start at the muzzle.
- **Places**: bosses take one of two rooms. A guarded room needs a clear ring round it, see CLAUDE.md.
- **Bivouac**: five levels through `stationLevels`. Save fields added: `firsts`, `strange`.
- Where #158 and this branch both touched a file: Interface's throw hint was kept, and the key list has goggles, light and exits.

- **Weather** (`c644f91`): merged with goggles, beams and events. Its tests had moments picked for a three-hour day; they now use the two-hour one. `test/finchArmory.mjs` counts 52 mounts and 55 held, because the seven new guns take those fittings.

- **Enemies look through the drawn weather:** `server/ai/murk.js` and `MURK` in `shared/tuning.js`. The forecast moved to `shared/world/weather.js` for that; `client/weather.js` passes it through. Later changes belong in the shared file, without browser code. `test/murk.mjs` checks that host and page agree.

### Open

- About 230 squares under open structures still block walking though nothing visible is there.

## v2.45 • Real art and quicker hands • game-f9d2452bc2

Claude, from main at `7cb4f16`. Contains #159 through `5f9a07b9`, #160 through `693a906a` and `art/v244-equipment-bivouac` through `4d3fde3c`.

### Changed

- **Reaching:** `raidAsk` in `server/raid.js` puts off `search`, `help` and `operate` for `ACTION.CATCH_UP` seconds instead of answering "Too far away" at once, because the page is a few steps ahead of the server. Reach and cover are unchanged. `test/reaching.mjs`.
- **#159:** the four overlaps kept both sides: Z with N and L, the picked prompt with the crosshair from the floor, and `p.ammoSpent` beside `openedFire`.
- **#160:** `logistics.sections` as described there. Only the style sheet overlapped.
- **Art:** taken whole, nothing overlapped. `const equipped=(draw)=>(t)=>` in `client/render/fieldArms.js` has brackets now, because `test/names.mjs` cannot read it without.

### Open

- About 230 squares under open structures still block walking though nothing visible is there.

## v2.46 • Worth carrying home • game-7cddc9a1e9

Claude, from main at `e8c0843`.

### Changed

- **Raid log:** each raid's line has `way`, `spots` and `mates` now. `server/walks.js` notes a place every three seconds for players and their hires, `shared/data/trail.js` packs it. Numbers in `TRAIL`.
- **Records page:** `client/ui/whereabouts.js` (heat, and the way through one raid) and a teammate table in `client/ui/stats.js`. The owner asked for this directly, so it touches Interface files: `stats.js`, `menu.js` (`savePicture`, `logText`) and one line of `style.css`.
- **Export:** `passOn()` in `shared/data/raidlog.js` replaces teammates' names before a file or a copy leaves the game. Anything new that exports the log goes through it.
- **Furniture opens:** `shared/world/furniture.js` makes something to search of every piece in `map.fittings`; `unbox(map)` puts what stood in 246 corner boxes into pieces that fit. Those boxes keep their id, kind and loot and have `host`; `containerStyles` has no entry for them. Use `handleOf(c, from)` for where hands reach, never `c.x, c.y`. A new fitting model needs a row in `MODELS` or `ROOMS` there to open.
- **Where people go:** `shared/world/draws.js` names the place each map is known for and its quiet ones. Eight new jobs at the end of `districtJobs.js`. The deploy page has a line `.brief-known`.
- Interface files touched for this: `hud.js`, `interactionFocus.js`, `briefing.js`, `courier.js`, `waybill.js`, `fixtureRoles.js`, `containerStyles.js`. Walls and buildings are unchanged.
- **#161 is in** (`06a2b15`, the owner asked for it): steady satellite view, floor cutaways, squad objectives. All eight `-levels.webp` were taken again after the corner boxes moved.
- **Crafting:** `minutesOf`, `making`, `skillFor` and `craftLevel` in `shared/data/workshop.js`; numbers in `CRAFT`. What is being made is a parcel in `p.returns` with `job`, so it shows in Mail as well. `putOnBench` and `unmake` in economy.js are the only ways on and off a bench. A new recipe must not be worth less than its parts (`test/crafting.mjs`) nor make money from shop parts (`test/moneyLoops.mjs`).
- **Guns to find:** `shared/world/armsBoxes.js` marks existing corner boxes `arms: 'safe' | 'pistol'`; `server/armsLoot.js` fills them.
- **Big finds:** `shared/items/bigFinds.js`, laid out by `server/bigFinds.js`, one or two a raid.
- **Stash safes:** `server/lockers.js`, items `safe-arms-1..5` and `safe-armour-1..5`. They cannot be sold, sent or lost.
- Interface files touched for this: `workshop.js`, `bivouac.js`, `dispatch.js`, `menu.js`, `fieldNotes.js`, `haul.js`, `basecamp.css`.

### Open

- **Graphics, first priority:** real models for the gun safe, the pistol case, 14 big finds and the two stash safes. `client/render/bigFindModels.js` and `containerStyles.js` hold my stand-ins.

- **Graphics:** 147 boxes still stand in rooms with only machines (most of Tunnels, Relay, Quarry, Mill). Lockers, shelves, desks and workbenches there would let them go too. Kitchens and homes have no fridge to see yet.
- About 230 squares under open structures still block walking though nothing visible is there.

## v2.47 • The second shelf • game-06c08764e2

Claude, from main at `c6ccc90`.

### Changed

- **Keepsakes:** 18 more rows at the end of `STREAMERS`, `SHELF` marks where the second set begins. New job `ENCORE` (`s14`). Guest Cabinet is 10x8. `lacking()` and `lacks` are gone: which keepsake turns up is luck, the second shelf `FINDS.SHELF` as common as the first.
- **#162 is in** (`43bc058`): objectives HUD, ordered routes, opt-in squad routes.
- **Scavenging glow is in** (`10052562`). Merged with my Crafting row in `training.js`.
- `modelled: true` on an item draws its icon and floor model from `supplyModel(id)`.

### Open

- **Graphics:** the gun safe, pistol case, big finds and stash safes first, then the 18 new keepsakes. The lists are on issue 129.
- Sharing a route has not been tried on two real devices yet.

## v2.48 • Tracks through • game-d8ecb12a9d

Claude, from main at `9bd7b16`.

### Changed

- **Engine Shed:** bay centres X 198, 214 and 230, six-metre doors at both ends, no wall across the middle. `shed` in `shared/world/maps/harbor.js` is the only place with those numbers.
- **Radios** (`e35b878`): 96 placed, twelve a map. `relayStations()` takes rooms from `COLD` in `shared/world/draws.js` first, then busier ones. Real walls only, never outdoors.
- **Models** (`f805769`) and **world pass 14** (`765bcf3`) are in, and **#163**.
- Tests brought in line with pass 14: `raidRendering`, `looseAttachments`, `series`, `raidOrders`, `productionFixtures`.

### Open

- The other rail and road conflicts in #149, and the room list in #153, a map at a time.
- Sharing a route has not been tried on two real devices yet.

## v2.49 • Every room made over • game-09a30986af

Claude, from main at `23ef210`.

### Changed

- **All eight room branches** from Graphics are joined, with **lighting** (`dc98a80`), **Pass 15** (`649f9bb`) and the **visual polish** (`2a08c76`). `roomPlans.js` registers all eight; Freight now uses the shared `hasRoomDetails` code like the others.
- **Roads:** nine trees on the Crossing, the Hotel's Hunting Stand and two Tunnel jacks moved or gone, and no roadside prop stands on a track. `test/clearRoads.mjs` guards it.
- **Loot:** `FURNITURE.FULL` in `shared/tuning.js` keeps a well furnished map from being a gold mine. Machinery is scenery.
- **`openPockets(map)`** moves a loose box into a gap it would have shut off. `SPECIALTIES` is in `shared/world/draws.js`.
- **Tests:** exact counts of fittings became "no design is gone from every map" (`workFixtures`, `quarters`, `lodgings`, `venueBenches`). `summitFronts` allows the Hotel's new awning. `galleryRail` matches the track without its jack.

### Open

- Sharing a route has not been tried on two real devices yet.

## v2.50 • Gun smoke, and gunfire you can read • game-cbaab9cc8f

Claude, from main at `e92bf3a`.

### Changed

- Graphics' `b3ab5a9` (realism from the camera's height), `a0720ad` (gun smoke) and `c39ac95` (gunfire audio), joined on the v2.49 source.
- Optional seventh value on a gunshot row (-1, 0, 1: away, across, toward), only for a report the player already hears. Older clients ignore it.
- `server/shotPass.js`: a crack needs a real passage with no wall between. One for each discharge, pellets included.
- Satellite pictures retaken. No change to difficulty, loot or saves.

### Open

- `a65891f` (downed crawl) is not in this release. It waits for a two-client crawl and revive check, then v2.51.
- The ground past the edge of the map stays green in winter.

## v2.51 • Walk around the Bivouac • game-a4a22607d9

Claude, from main at `05d56f4`.

### Changed

- Graphics' `dd38010` (walkable squad Bivouac) and `a65891f` (downed crawl), joined on the v2.50 source.
- Fixed while joining: walking to a point could hang the page for good. The step is `follow(p,route,budget)` in `client/ui/campPath.js`, and `test/campWalk.mjs` walks every pair of stations a frame at a time.
- New request `campWalk`: a short-lived place for each squad member, sent to that squad only and never saved. An older host answers it as unknown, and the camp still works alone.
- No change to difficulty, loot or saves.

### Open

- First load of the camp on a real phone, and two real devices with a phone as the host.
- The ground past the edge of the map stays green in winter.

## v2.52 • Better rain, and trees that hide • game-66917f123d

Claude, from main at `e74d515`.

### Changed

- Graphics' audit packages `d1548da`, `494bebb`, `c6d4945`, `3d2c2a8`, joined in that order, with `4512f6d` (firing line), `7e23cba` (Crossing rail snow) and `0001b23` (squad following, reworked so hires keep up).
- `client/render/apertures.js`: crowns, roofs, spans and the Relay dome open round up to eight people the server has shown you. Anything new that can stand over a person needs `veil` or `roof` in `surface()`.
- `shared/world/boughs.js`, numbers in `BOUGHS`: somebody quiet, nearly still and showing no laser or lamp behind the low boughs of a fir is not sent to whoever looks from the other side. The same for players and bots. `treeAt()` there decides which tree stands on a square, for the rule and the picture both.
- Satellite pictures of the seven outdoor maps taken again.
- No change to saves, loot or prices.

### Open

- The second audit (packages E, F and G) is on issue 129.
- The new sounds have only been measured, not listened to.
- Vipers stand out less on wet tarmac than on the old white road, about as much as on dry tarmac. Do not make it darker.

## v2.53 • Daylight indoors, and warmer gunfire • game-eee644724c

Claude, from main at `9850d1a`.

### Changed

- Graphics' second audit packages `6c4b1cc`, `f633f46`, `055aa04`, `4b00731`, joined in that order.
- `tracerMaterial()` in `client/render/impactLight.js` also dims what is behind a trail. Added light alone cannot show on snow, and a player must be able to see where a round came from.
- Looks only. No change to rules, saves, loot or prices.

### Open

- Packages I to L (`01bc80f`, `94a2e9c`, `6f7cd0c`, `dd6570a`) go into v2.54.
- The satellite pictures do not have the new road markings at the Crossing yet.
- The sounds of v2.52 have only been measured, not listened to.

## v2.54 • Rock, water and the things people left behind • game-f2d93d93ff

Claude, from main at `a47b49d`.

### Changed

- Graphics' packages `01bc80f`, `94a2e9c`, `6f7cd0c`, `dd6570a`, joined in that order.
- `client/render/bankReflection.js`: at the Quarry only the bridge is mirrored. The pool is far below the ground and its rock face is not in the reflection, so trees from the rim floated alone in the water, about as big as a person.
- Satellite pictures of the seven outdoor maps taken again.
- Looks only. No change to rules, saves, loot or prices.

### Open

- The turf at the Quarry's rim still ends in square steps above the smooth rock.
- The sounds of v2.52 have only been measured, not listened to.

## v2.55 • Nobody hidden behind a container • game-75b87627de

Claude, from main at `610a585`.

### Changed

- Since v1.74 only your own operator had a shape behind scenery, so anybody else in a container lane was sent to you and not drawn. The scenery mesh of `level.js` is now `opens: true` in `surface()`, and `over()` in `client/render/apertures.js` opens it round up to eight people you have been shown, only where it stands higher than their chest and no wider than their body. Anything new that is taller than a person and drawn in another mesh needs `opens` as well.
- Graphics' packages `0b99675`, `63528ce`, `5b4c511`, `1bd0749`, joined in that order.
- `shared/world/shapes.js` measured again (two cells at the Quarry's rim), and the satellite pictures.
- No change to rules, saves, loot or prices.

### Open

- Packages Q to T go into v2.56.
- The sounds of v2.52 have only been measured, not listened to.

## v2.56 • Wind, weather and worn walls • game-c79c363a87

Claude, from main at `af6a8f3`.

### Changed

- Graphics' packages `6b72abe`, `50eea9f`, `49b8498`, `77d68da`, joined in that order.
- Satellite pictures of the seven outdoor maps taken again.
- Looks only. No change to rules, saves, loot or prices.

### Open

- The sounds of v2.52 have only been measured, not listened to.
- Frame rate has not been measured on a phone or a Steam Deck.

## v2.57 • Clouds, rain and runoff • game-42f601f29f

Claude, from main at `9be8daf`.

### Changed

- Graphics' packages `1eed4fd`, `656ec68`, `0241b3f`, `17c308e`, joined in that order.
- Looks only. No change to rules, saves, loot or prices.

### Open

- Graphics' packages Y to AB wait for the next version.
- Frame times are measured on one desktop graphics card, not on a phone or a Steam Deck.
- The sounds of v2.52 have only been measured, not listened to.

## v2.58 • Friends, reloads and walking to the range • game-cbbc27d73d

Claude, from main at `4f986a0`.

### Changed

- Graphics' packages for parking, boot contact, sun shafts, surface wear, falls, bleeding grunts, full weapon audio and brass, trained reloads, packing training `634f201`, one Bivouac `910d85d` FSR 1 `90bd236` and supersampling `02bf357`, joined in that order.
- Friends: `client/friendLines.js` (lines, asking, saying yes), `client/friendDesk.js` (tied to the game), `client/ui/friendsBox.js` (Squad page). A friend has an address and a signing key of their own. The save login never leaves the browser, and the key is not in the files that go to a host.
- `shared/data/closest.js` and `client/ui/nextRaid.js`: the strip under the raid report.
- `shared/sim/beams.js`: laser and light settings. `client/render/shelter.js` compiles and paints in small steps, so the Bivouac opens without holding up the page.
- Changes to play: reload times, the extra second after firing on empty, packing by hand, limps you can see, laser settings, start cover on four maps.
- The 24 songs are cleared: made by the owner on a paid Suno plan, listed in `MUSIC.md` of the source and matched by sound. The Bivouac now plays the menu's song and `client/score/shelter.mp3` is gone.

### Open

- Graphics: please state where the sounds in `client/foley.mp3` come from. The register has it on HOLD until then.
- The first raid after a new driver still takes about 25 seconds to compile. That comes before new looks.
- Some start vehicles (ambulance, tram, shuttle) look plain next to the new parked cars.
- Not measured on a phone or a Steam Deck, and nobody has listened to the new sounds.

## v2.59 • Rivals and long rifles • game-5d0dec4296

Claude, from main at `a440276`.

### Changed

- Rivals: `server/rivals.js`, `shared/data/rivals.js`, `RIVAL` in `shared/tuning.js`. A rival takes the seat of an ordinary follower, so there is no extra Viper.
- Four sniper rifles: `client/render/longArms.js`, five new rounds, sounds, ammo boxes and prices. Sniper rifles are now in 4.0% of Viper kits (1.2% before) and 4.6% of guard kits (3.1% before).
- `shared/data/gunStory.js` (a gun's history, no effect on the gun) and the class of every gun in its description.
- `client/ui/firstSteps.js`, `client/faults.js`, `client/appSide.js` (save file and achievements for the Windows app 0.1.2).
- `view.prepare` hands all of a map's programs to the driver at once.
- From Graphics: Bivouac routes and timed sets `5ddda4f`, squad animations `7b818f95`. Tried with two connected players: lifts show on both screens.
- Changes to play: rivals and their bounties, the new rifles in enemy hands.

### Open

- Graphics: please state where the sounds in `client/foley.mp3` come from. The register has it on HOLD until then.
- Graphics: the ground program is 243,000 characters long and takes 5.3 s to compile. Shorter is the next gain.
- Nobody has listened to the four new rifles yet, and nothing here is measured on a phone or a Steam Deck.

## v2.60 • Bags in bags • game-5e0bc1a053

Claude, from main at `8b6b3ad`.

### Changed

- Being worn down (thirst, hunger, a bleed) no longer interrupts looting, crafting, backpack swaps, relays, breakers, planting, stabilizing or carrying. `p.blows` in `tally()`, `server/raid.js`, counts only what strikes.
- Keep kit in `shared/items/dump.js` keeps every worn slot.
- Nested bags: `shared/items/inventory.js` (`nested`, `nestError`, `squeezed`, `NEST`), any number of open windows in `client/ui/inv.js`.
- Tidy up order in `shared/items/tidy.js`. Item links, workshop and crafting count the backpack.
- In a raid no loose rounds go into a seated magazine: `seatedShut` in `shared/items/magazines.js`, `shared/items/repack.js`, `server/ai/supplies.js` for enemies and hires.
- Routes across floors: `client/ui/planner.js`, `client/ui/raidAtlas.js`, `client/ui/exfil.js`. A dot on each floor with a drawing.
- From Graphics: `54e8bc35`, `bb035c95` and `f4a1888`.
- Changes to play: the magazine rule makes raids a little harder without a spare magazine. Bags in bags carry somewhat more, held back by the squeeze and by weight. Crafting can use what is in the backpack.

### Open

- Smart upscaling is on `claude/upscale` and not in this version. It touches `client/render/glow.js`, `client/upscaling.js`, `client/ui/display.js` and the end of `view.draw`.
- Graphics: please state where the sounds in `client/foley.mp3` come from. The register has it on HOLD until then.
- A player reports that a squadmate's drawing did not show. It could not be repeated with two browsers, except on another floor.

## v2.61 • Sharper and smoother • game-1a2d841495

Claude, from main at `bc8bfea`.

### Changed

- Smart upscaling: `client/render/temporal.js`, `client/render/temporalInputs.js`, with small changes in `glow.js`, the end of `view.draw`, `client/upscaling.js` and `client/ui/display.js`. Off unless chosen, and it falls back by itself where a device cannot do it.
- Anything new that is thin and quick (rain, sparks, trails, lasers) needs `quick(mesh)` from `temporalInputs.js`, or the Smart modes average it away. `test/smartScaling.mjs` also watches the number of joints in a body.
- Install from the browser: `client/installApp.js`, `client/app/`, `index.html`, `tools/build-web.mjs`.
- From Graphics: firing cycles `f144b6b`. One line in `client/ui/firingLine.js` was rewritten for `test/names.mjs`.
- No changes to play.

### Open

- Graphics: please state where the sounds in `client/foley.mp3` come from. The register has it on HOLD until then.
- Smart upscaling is measured on one graphics card (RX 7800 XT), not on a phone or a Steam Deck.

## v2.62 • Three-way fights • game-8144a2a074

Claude, from main at `01840b8`.

### Changed

- `server/ai/brain.js` `quarrel()`: no truce between any two enemies while a player is within `RAID.THREE_WAY` metres. It was only guards and whoever walked in on them. `test/threeWay.mjs`.
- `client/ui/kitUp.js` is new, taken out of `client/ui/menu.js`. `test/kitUp.mjs` wants the same kit from boxes as from a loose stash.
- From Graphics: teammate brass and pistol slide locks `a20e5abb`. `source` in `server/raid.js` may be missing, and that is allowed for.
- `tools/playtest.mjs` reports how long two sides near a player are both after them, and at peace with each other.

### Open

- Graphics: please state where the sounds in `client/foley.mp3` come from. The register has it on HOLD until then.
- Smart upscaling is measured on one graphics card (RX 7800 XT), not on a phone or a Steam Deck.

## v2.63 • Squads of four • game-81b71195fc

Claude, from main at `758bc63`.

### Changed

- `CREW.SEATS` and `CREW.WITH` in `shared/tuning.js`: companions make it four of you, whatever the number of players.
- `crewPlan()` in `server/squads.js` fills the seats from everybody's Bunk Room, the leader's first. `going.crew` is now `{names, by:[{owner,names}]}`.
- Texts in `client/ui/bivouac.js` and `client/ui/menu.js`, and the Bunk Room levels in `shared/data/traders.js`.
- No more enemies for it.
- `client/ui/bivouac.js` keeps its page: `root.refresh()` takes a newer save. The page, the picture and the walkers are not built again for every answer from the server. Interface: write new things on that page in `tally()`, `marks()` or `select()`.

### Open

- Graphics: please state where the sounds in `client/foley.mp3` come from. The register has it on HOLD until then.
- Smart upscaling is measured on one graphics card (RX 7800 XT), not on a phone or a Steam Deck.

## v2.64 • Thirteen guns • game-4b101825bb

Claude, from main at `99c6f1d`.

### Changed

- Thirteen guns, appended to `shared/items/weapons.js` after `rifle-gannet`. Boss guns 72 to 79 (`BOSS` in `server/loot.js`), rarity 4, not sold. 80 to 84 are in Vessel's stock and the kits.
- `burst`, `burstRest`, `hush` and `pierce` on a gun, described at the top of `weapons.js`. `w.burstLeft` is the rounds still to come from one pull. Fire mode on the wire: 0 semi, 1 auto, 2 burst.
- A gun with `shellTime` has no magazine item.
- `crewPlan()` in `server/squads.js`: one companion each in turn instead of all of the leader's first.
- Painkillers in one press: `pills` in `client/input.js` (J), heal held in `client/gamepad.js`, `.tc-pills` in `client/touch.js` and `touch.css`, a tag in `client/ui/hud.js`. Interface: move or restyle these as you like.
- Seven Graphics branches: enemy brass `04794bd1`, close inspection `dac9e10e`, holds `b811b578`, portrait detail `84b51d57`, faces and hair `c6d25e38`, eyes and skin `6823e508`, and the real models of the thirteen `2669dccb`.
- What bots notice: `fc1a6b95` as it came. Only the pause after a burst in `server/ai/brain.js` is different (1 instead of 0.8).
- From those: `bend` in `wrapGrip()` is `curl`; three glove tests use wrist bones 16 and 17; `test/names.mjs` knows `portraitFinish.js` is a shader.

### Open

- Graphics: please state where the sounds in `client/foley.mp3` come from. The register has it on HOLD until then.

## v2.65 • Changed your mind • game-9917d9a995

Claude, from main at `f8762c1`.

### Changed

- `KeyF` is `food` in `client/input.js`, search stays on E. `heal` on the wire takes `food` or `wounds`; a controller and a phone send neither and get both, as before.
- A throw can be cancelled: `client/ui/grenades.js` and Esc in `client/main.js`.
- Drones: `land()`, `toHand()` and `charge()` in `server/drones.js`, buttons in `client/ui/drones.js`, a battery line in `client/ui/inv.js`. `drained` on the item is the seconds used. Interface: restyle as you like.
- Roughneck is Weasel in every text. Ids are unchanged (`scav`, `rn-...`, `l-scav-tags`).
- Graphics' four enemy passes `eb28595e`, `104af17a`, `b4cb2f3e`, `d8c118cb`. Kept: no truce while a player is within `RAID.THREE_WAY`, seen or not.
- Graphics' grenade sounds `5f0f3356` and boots `b9de526f`.
- Tests renamed here: `botFieldwork.mjs`, `throwAudio.mjs`, `issueFootwear.mjs`.

### Measured

- Good gear, level 16. Alone on four maps, 120 raids each: out 57 % in v2.64, 61 % in v2.65, which is within chance.
- Three companions, boss always in, 252 raids each: killed 32 % in v2.63, 25 % in v2.64, 25 % in v2.65. The owner knows and wants it left alone for now.

### Open

- The third faction, Hawks, and their map `garrison` (see the hand-over on #129).
- Graphics: please state where the sounds in `client/foley.mp3` come from. The register has it on HOLD until then.

## v2.66 • Keys back • game-cc85b58b15

Claude, from main at `713b319`.

- `KeyE` is `food` and `KeyF` is `interact` in `client/input.js`, with the hints to match. Nothing else changed since v2.65.

## v2.67 • Item search • game-42fbc69412

Claude, from main at `c99ec3e`.

- `server/trace.js`, `shared/data/sightings.js` (written by `tools/sightings.mjs 300 --write`: run it again when maps or loot tables change), ops `trace` and `untrace`, `TRACE` in tuning. `c.planned` holds a box decided before anybody opened it.
- `case-tags` in the registry, drawn by hand in `client/ui/icons.js`. Graphics: a picture for it would be welcome.
- Interface, for your information: `client/ui/routePicker.js` (sharing by everybody, Best order, `.plan-share`, `.plan-offer`), `kitSettings()` in `client/ui/dump.js`, the `.kit-row` on the deploy page, item search in `client/ui/dispatch.js`, and `.loading .plan-route>header` in `client/field.css`, which had the height of the page header.
- `BTN.STOP` (bit 10) stops a reload, from `client/reloadInput.js`. The phone's Reload button reads Stop meanwhile.
- `didHere()` for throws goes by the kind thrown and takes where it lands.

## v2.68 • Hawksgate • game-0c90e62e65

Claude, from main at `99c5b82`.

- All of Graphics' branches are in: `art/v266-hawksgate`, `-insignia`, `-grenades`, `-sound`, `-quest-sounds`, `art/v267-inventory-audio`, `art/v267-hawksgate-fixes`. Nothing of them is waiting.
- Hawks: `shared/data/hawks.js`, shares in `RAID.HAWKS`, `actor.hawk`, `profile.faction` and `sided`, words for the player's own side from `client/ui/mySide.js`, the choice in `client/ui/sideChoice.js`. Internal kind stays `contractor`.
- Papers: `server/papers.js`, texts in `shared/data/paperTrail.js`, `PAPERS` in tuning, shown by `client/ui/writing.js`.
- Headphones: `shared/items/headsets.js`; the tone is in `headset()` in `client/audio.js`, before the veil. Same numbers for AI.
- Quest directions: `shared/data/directions.js`, drawn by `goalNote` in `client/ui/journal.js`. Where items turn up is written by `tools/whereFound.mjs 200 --write`: run it again with `tools/sightings.mjs` when maps, loot or quests change.
- `cleanField` takes a `uid`.
- Graphics: the five `pass-garrison-…` keys use the plain key of `supplyModels.js` and `relic-hawksgate-toll-bell` a bell I drew there. Better ones are welcome.
- `tools/plantSnapshot.mjs` counted again on nine maps. New `test/imports.mjs`: every name brought in from one of our files must be given out by it.

## v2.69 • Train 217 • game-740b28e4a0

Claude, from main at `2e0f344`.

- `gpt/v269` at `d941477` is in, with `art/v268-live-map-perimeter`. Nothing is waiting.
- From here Graphics/GPT builds and tests, I give out jobs, check, package and release. Jobs on issue 129.
- Notes on every part: `plans/PROGRESS.md` on `gpt/v269`, and `PROGRESS.md` in the source.
- `tools/sightings.mjs 300 --write` and `tools/whereFound.mjs 200 --write` were run again with both new maps. Do so whenever maps, loot or quests change.
- `server/story.js` now says when an attacker is a Hawk.
- Money: "One more stop" pays up to 45,000 mk on easy maps and 110,000 on the hardest, in up to 30 % of raids.

## v2.70 • Familiar Ground • game-7edda869d2

Claude, from main at `ccf6f85`.

- `art/presentation-sweep` at `61e32bb` is in, which holds all of `gpt/v270`. Nothing is waiting.
- `tools/solids.mjs --write` had to be run again: the sweep moved or remodelled solid things without measuring them, and `test/solids.mjs` failed. Please run it after every change to models or maps.
- The owner agreed: no background music in raids.
- `tools/sightings.mjs 300 --write` and `tools/whereFound.mjs 200 --write` were run again.

## v2.71 • Word for Word • game-cd8539a763

Claude, from main at `d3fa295`.

- `gpt/v271-bivouac` at `a0a6afc` is in, which holds all of `gpt/v271`. Newer work belongs on `gpt/v272`.
- `review/` stays on the branch. It is not published.
- Devices: PC and Steam Deck first, controllers everywhere, the phone only has to work (see issue 129).
- `client/render/campCourse.js`, `shelter.js`: opening the Bivouac stood still for 10 seconds while the driver prepared the range. It is prepared in the background now (`prepareYard`), `test/yardReady.mjs` keeps it so.
