# Night shift • Quest and loot review

## Routes in v1.94

The Night Line follows thirty missing passengers through eight districts. A broken ticket punch connects the border registry to a freight manifest. At Blackpine, The Long Line now sends you to the Ranger Map Room and then Canoe Hire. The two stops used to occupy the same room. Floor labels and bearings distinguish upper floors, basements and the three Motor Pools.

The existing 95 Viper and 28 Roughneck jobs keep their IDs, prerequisite chains, rewards and progress positions. A completed step stays completed. Unfinished steps use the current room.

| Map | Earlier direct stops | Current direct stops | Current upper or basement stops | Rooms with ordinary loot covered only by the circuit |
| --- | ---: | ---: | ---: | ---: |
| Kestrel Crossing | 19 | 26 | 5 | 30 |
| Freight Yard | 20 | 24 | 5 | 12 |
| Millrace | 15 | 21 | 6 | 4 |
| Blackpine Timberlands | 14 | 22 | 6 | 1 |
| Kestrelhorn Hotel | 24 | 29 | 5 | 5 |
| Redwater Quarry | 16 | 22 | 7 | 4 |
| Summit Relay | 16 | 25 | 8 | 5 |
| Tunnel Complex | 15 | 19 | 3 | 3 |

Direct objectives now cover 188 distinct areas, up from 139. Of those, 45 are off the ground floor, up from six. Areas with identical bounds on the same floor count once. Partial overlaps can share containers. The figures describe the default layout. The old and new builds have the same container locations.

On odd-numbered circuits the Postmaster sends players to rotating pairs of side rooms. Even circuits use the district routes. Across 40 circuits, these visits and ordinary quest goals together cover every named area with an unlocked ordinary container on both map settings. Repeat jobs still use the existing progress record.

Two ordinary boxes per map can hold an extra local find. A seeded 65% roll runs only on an eligible stocked box, and the item must fit. A site may be empty. The bonus never displaces evidence, supplies, safe contents or normal rolls.

Run `node test/districtJobs.mjs` and `node test/questAudit.mjs` for both map settings. Run `node tools/lootReview.mjs --json` with or without `--long` to inspect ordinary loot and fixed goals. The offline audit cannot predict how often players choose a route.

## Future proposal after the Postmaster Case

The following story and optional rewards remain design ideas.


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

