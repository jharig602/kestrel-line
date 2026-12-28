# Quest and loot review • Night shift

**Current build** — Evidence follows a named room and a reachable container. The map names its actual rendered appearance and routes to a place from which the player can interact. The server keeps each player’s personal evidence separate. The handler lines change as reports come in.

**Proposed after the map redesign** — The routes, rewards and challenges below are design notes. No prototype layout or loot table was installed. Use stable IDs when comparing map names. The demo still uses the previous names for the crossing and Blackpine.

## What the prototype shows

The strongest opportunity is vertical exploration. Of 77 named areas above or below the ground floor, **71 have no direct zone objective**. Of those, **67 already contain reachable unlocked loot**. Start there before increasing loot density. Activities like taking a shortcut, fighting a patrol or completing a map-wide goal can still make an area useful.

| Map | Unlocked boxes | Safes | Named areas | No direct goal | Upper or lower areas with loot and no direct goal |
| --- | ---: | ---: | ---: | ---: | ---: |
| Kestrel Crossing | 88 | 8 | 40 | 21 | 11 |
| Freight Yard | 88 | 8 | 40 | 20 | 10 |
| Millrace | 63 | 8 | 30 | 15 | 9 |
| Blackpine Timberlands | 46 | 5 | 24 | 10 | 5 |
| Kestrelhorn Hotel | 73 | 7 | 36 | 12 | 8 |
| Redwater Quarry | 65 | 9 | 31 | 15 | 10 |
| Summit Relay | 74 | 8 | 32 | 16 | 11 |
| Tunnel Complex | 46 | 3 | 27 | 12 | 3 |

The prototype has 543 accessible ordinary boxes, 56 safes and 37 ration caches. The candidate’s standard layout has 1,316 ordinary boxes and its long layout has 1,620. The footprints and room designs also changed. Use time to the next useful find during testing before setting a target density.

Four jobs target Broadcast Hall or Cable Station at Summit Relay, which have the same mapped footprint. At Blackpine, both the visit and the search in The Long Line lead to Canoe Hire under different zone IDs. These are valid interactions, but the player can finish two intended stops without moving. The audit groups identical bounds on the same floor so alternate names do not inflate coverage.

## Eight proposed routes

The median below is the combined base item value in unlocked containers inside that room over 64 sample rolls. It is measured in marks before selling. It is not a guaranteed payout. These rooms already exist in the prototype.

| Map and proposed stop | Median | Story and route | Loot treatment |
| --- | ---: | --- | --- |
| Kestrel Crossing · Print Archive (`print-level-4`) | 20,210 | Send Vessel’s second-postmark investigation upstairs. Let players compare the plate in Typesetting with a redacted proof in the archive. | A print plate and blue signal ink would fit the desks. Leave the outbound traffic lane clear. |
| Freight Yard · Wheelhouse (`bridge-level-3`) | 17,447 | Follow a cargo tag up from the Bonded Store, then compare the log with the Signal Cabin copy. | Put the scarce repair parts in the wheelhouse toolbox. Keep the open deck a crossing. |
| Millrace · Mill Records (`mill-level-4`) | 20,725 | Carry the duplicate wage sheet past the Roller Gallery to Mill Records for Marchetti. | Add old bonds and the mill seal to the cabinets. Route the return through the Flood Archive. |
| Blackpine Timberlands · Ranger Map Room (`ranger-level-2`) | 24,533 | Split Maren’s two Canoe Hire stops. Read the trap line on the ranger map before checking the canoes. | A compass or dry batteries make sense by the maps. Leave the high deck as a lookout. |
| Kestrelhorn Hotel · Laundry (`laundry`) | 43,049 | Have the Cousin match a table napkin to a laundry ticket, then check which guest paid. | Keep the existing high-value mix here. Give the rink a sightline or skating-party clue instead of a crate. |
| Redwater Quarry · Winch Gallery (`winch-level-3`) | 29,412 | Separate the clinic and crew stories. Follow a recovery order from Shift Records to the winch brake. | Place a gauge or hoist bearing with the spare cable. Give the second approach a sheltered landing. |
| Summit Relay · On Air Studio (`broadcast-level-4`) | 30,724 | Move one of the four Broadcast Hall objectives to the studio. Follow a recording downstairs to Monitoring. | Use a headset or recording tape in the locker. Keep power objectives on real working panels. |
| Tunnel Complex · Rotor Gallery (`turbines-level-2`) | 26,030 | Start the missing-pump investigation in the gallery and compare a serial number at Pressure Gauges. | Reserve the toolbox for electrical parts. Leave the Spine open for crossing fire and squad movement. |

## After the Postmaster Case

Keep the existing Postmaster circuit, Nine Names boss challenge and Return Address reward. Add an optional second story about the passengers signing the arrivals board. **The Unclaimed Book** starts when Vessel opens a ledger full of return addresses that never received a delivery. The player can finish any pair in either order. Each leg can span raids. Leave ordinary raids and existing rewards available throughout.

| Chapter | Handler and route | Objective | Cosmetic concept |
| --- | --- | --- | --- |
| A Second Impression | Vessel · Kestrel Crossing and Millrace | Match a cancelled ticket in Print Archive with a wage slip in Mill Records. | Ink-blue cuff with two clipped corners |
| Passage Paid | The Cousin · Freight Yard and Kestrelhorn Hotel | Retrieve a crew log from the Wheelhouse and trace a guest number through Laundry. | Brass cabin tag on a canvas satchel |
| Names in Pencil | Maren · Blackpine and Redwater Quarry | Locate a pencil route in the Ranger Map Room. Ridgeway matches it to the recovered shift roster. | Mended winter scarf with a hand-sewn route |
| Clear to Depart | Halvard · Summit Relay and Tunnel Complex | Recover the last studio recording. Restore a real circuit and verify the call in the Rotor Gallery. | Receiver patch and a copper radio clip |
| Signed For | Odile and Vessel · Bivouac | Stitch the eight delivery receipts into a station flag and read the reply from the last passenger. | Flag in the Bivouac and an optional matching coat |

**Optional challenges**

- **Last Connection** — Complete two different Postmaster stops after dark and leave through a free exit. Reward a stitched moon pin.
- **Platform Relief** — Complete a local power objective and carry out a medical find in the same raid. Reward a green switchboard sleeve. No injury or downed ally required.
- **Eight Handstamps** — Complete the eight new location legs across any number of raids. Reward an enamel luggage clasp. No streak, real-time deadline or reset on death.
- **Witness Copy** — Recover personal records from all three fixed boss crews. Count existing qualifying hand-ins. Reward a photographic lining that Odile can apply to a coat.

Keep all rewards cosmetic. Preserve personal hand-ins for each eligible squad member and existing shared kill rules. Never require the final shot or ownership of a single shared drop. Solo players can complete every requirement. Use existing career progress where possible and agree any new persistent identifiers in HANDOFF.md with Claude before coding. No hire, revive, AI balance or profile changes are part of this proposal.

## Validation and limitations

- In the active game directory run `node test/questAudit.mjs` for both scale settings and `node test/personalEvidence.mjs` for the squad pickup and delivery test. The prototype always selects its single layout. The second invocation checks the other flag against that same layout.
- Run `node tools/lootReview.mjs` or `node tools/lootReview.mjs --long`. Append `--json` for the full area breakdown. The tool samples the project’s own container generator offline. No player data is collected.
- The snapshot uses Kestrel-Line-Maps-02, tested in an isolated copy against the v1.83 base plus this quest work. A local compatibility check preserved v1.83 outage handling alongside the prototype’s fixture discovery. The untouched prototype controls omit exports required by the v1.83 server. Resolve that overlap before integration.
- A direct goal explicitly names the zone. The analysis merges exact bounds and floor matches. Partly overlapping zones can both include a box. Counts for the whole map count each container once. Safes, loose loot, personal evidence, rations, enemy gear and timed events are excluded from value estimates. Walkable interaction points are measured on the navigation grid with operable doors. Dynamic combat conditions and actual travel times require playtesting.
- The quest check scans prerequisites and route gates assuming levels can be earned independently. It samples exit assignments at each authored start. It cannot prove every possible randomized raid or the accuracy of every line of prose. Recheck after the last geometry change, then walk the directions with solo players and a squad. Verify upstairs travel, both approaches, cover and extraction before moving any live goal.
