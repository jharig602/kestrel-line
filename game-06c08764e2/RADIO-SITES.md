# Dispatch and personal requests for v2.47

Use radioSites.json for the current candidate list. Each entry gives its map, zero-based floor, zone, room, target and standing position in map metres. The 60 personal sites also include the quest IDs and permitted movement. Rebuild from the game root after changing map or site selection.

    node tools/radioSites.mjs > radioSites.json
    node test/radioSites.mjs
    node test/personalSites.mjs
    node test/personalEvidence.mjs
    node test/courier.mjs
    node tools/solids.mjs --write
    node test/solids.mjs

## Radio

The set hangs on the north wall facing the camera. The mounting span needs three solid wall cells of brick, concrete, sheet metal or rock and two open deck cells in front. The operating point must be reachable and free of competing furniture and control prompts. The 81 candidates are a starting survey. Apply traffic weighting in the shared resolver and regenerate the list before release. Keep quieter rooms in the majority and retain some busier locations.

On the second dispatch leg use the existing interact control on the assigned set. The normal prompt becomes Transmit. The server times six seconds and handles leaving reach, damage, firing, reloading and squad progress. The client plays an existing switch click and radio squelch once at the start. A radio has no inventory.

## Personal fixtures

Evidence and keys use the same authoritative container IDs, objectives and private claims. Picking up the part hides only that part for its owner, including after reconnect. Delivery targets retain the normal interaction. Move sites only within their assigned room and floor while preserving reach, sector, the requested container type where required, quest pins and clue text. A different room needs a coordinated quest and map change. Avoid searchable furniture, locked containers, boss pockets and delivery sites.
