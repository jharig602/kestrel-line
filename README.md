# KESTREL LINE

A top-down extraction shooter that runs in the browser. Take gear you own over the Line, look for better gear, and try to leave with it. Die and it is gone.

Play it: https://jharig602.github.io/kestrel-line/

Play with a keyboard and mouse or a touchscreen in landscape. Saves stay in the browser you play in.

## Phone controls

- Move with the left stick. Push lightly to sneak or all the way to sprint. Use the right stick to aim.
- Lift and retouch Aim anywhere on the pad to keep your last direction. Drag from that spot to turn. Push to the orange ring to shoot while moving. Ease inward to stop firing and keep aiming. For another semi-auto shot, ease in and push out again.
- Turn off **Fire at aim edge** in the raid menu to use Aim only for turning. The separate Fire button works either way. Hold Fire and drag to steer while shooting. Tap Focus to steady your aim. Tap Crouch or Prone again to stand.
- Approach a container and tap Search. Tap Stop to cancel. Tap loot to take it, drag it to place it, or tap your own gear for actions.
- Tap Map for exits and tasks. Close returns you to the raid. The raid clock keeps running in menus.
- On a hybrid device, append `?touch=1` to force the phone layout or `?touch=0` to use the desktop layout.

Everything in it is invented: the place, the people and the guns. The 3D drawing uses [three.js](https://threejs.org) (MIT).

## Winter routes

Freight Yard and Customs Checkpoint are both available at level 1. Look for Return to Sender with Vessel or The Night Nurse with Ridgeway. The new contracts count visits on a successful extraction with your own equipment. A local run lets you scout with borrowed equipment.

| Location | Level | Minutes | New ground |
| --- | ---: | ---: | --- |
| Customs Checkpoint | 1 | 20 | Parcel Office and Motor Pool |
| Freight Yard | 1 | 26 | Three freight lines, six buildings and four exits |
| Kestrelhorn Hotel | 3 | 25 | Ski Annex and Rental Shop |
| Summit Relay | 4 | 28 | Broadcast Hall, service ring and outbuildings |
| Tunnel Complex | 5 | 20 | Cable Bypass |

Vessel stocks the Pipit Compact, Rime Scout, Bell Twelve, Signal Seven and Switchback as loyalty increases. The Bonded Store and Broadcast Hall each have their own safe key.

## Running locally

Serve the repository root over HTTP, for example with `py -m http.server 7787 --bind 127.0.0.1` on Windows. Open http://127.0.0.1:7787/ in a WebGL 2 browser. A local copy has its own save, separate from the published site.

Run `node game-48aa8fb574/test/touch.mjs` for input checks and `node game-48aa8fb574/test/expansion.mjs` with Node 24 to check routes, simulation, equipment, tasks, loot and solo insurance. The artwork and Oswald font are served locally. The font license is in the client art folder.

The versioned game directory contains the published browser build. Carry these edits back to the source project before replacing that directory with a fresh export.
