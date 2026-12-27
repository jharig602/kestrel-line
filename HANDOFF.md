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
