# KESTREL LINE

A top-down extraction shooter that runs in the browser. Take gear you own over the Line, look for better gear, and try to leave with it. Die and it is gone.

Play it: https://jharig602.github.io/kestrel-line/

You need a keyboard and mouse. The controls are on the first screen. Saves stay in the browser you play in.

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

Run `node game-48aa8fb574/test/expansion.mjs` with Node 24 to check routes, simulation, equipment, tasks, loot and solo insurance. The artwork and Oswald font are served locally. The font license is in the client art folder.

The versioned game directory contains the published browser build. Carry these edits back to the source project before replacing that directory with a fresh export.
