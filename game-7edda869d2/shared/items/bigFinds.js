/**
 * Things you see across a room and stop for. The user: "worth it to take because they're rare … and they're heavy or they're big, so it slows you down and you have
 * to decide", and "there should be more when you find an item, you go, holy crap, I can't believe I found this".
 *
 * They lie in the open, never in a box, and only on the maps named: server/bigFinds.js. `story` ones are the very rare half.
 * An item id is for ever. [id, name, w, h, price, kg, tag, maps, story, desc]
 */
export const BIG_FINDS = [
  ['l-genhead', 'Generator Head', 3, 3, 92000, 19, 'electronics', 'freight mill relay tunnels tram mall', 0, 'Copper all the way through. It still turns by hand, if you have both hands free.'],
  ['l-outboard', 'Outboard Motor', 2, 4, 84000, 17, 'tool', 'checkpoint freight blackpine', 0, 'Drained, wrapped and hidden by somebody who meant to come back for it.'],
  ['l-regulator', 'Station Regulator Clock', 2, 4, 118000, 11, 'value', 'checkpoint freight resort tunnels garrison tram mall', 0, 'Every clock on the line was set by this one. It is nine days slow.'],
  ['l-blade', 'Turbine Blade', 1, 5, 88000, 9, 'tool', 'mill relay tunnels', 0, 'One of sixty. The other fifty-nine are still bolted in.'],
  ['l-xray', 'Portable X-Ray Set', 3, 3, 108000, 14, 'medical', 'checkpoint freight resort quarry', 0, 'It folds into its own case, and the case weighs more than it does.'],
  ['l-sigrack', 'Signals Rack', 3, 3, 98000, 16, 'electronics', 'checkpoint relay tunnels quarry garrison', 0, 'Six receivers in one frame. Somebody unscrewed it and got no further.'],
  ['l-mortar', 'Mortar Baseplate', 3, 3, 72000, 18, 'military', 'mill blackpine quarry relay garrison', 0, 'Forged steel. Good for nothing you would admit to.'],
  ['l-staghead', 'Mounted Stag Head', 3, 4, 78000, 8, 'house', 'blackpine resort', 0, 'Fourteen points. It has watched every guest eat breakfast since the hotel opened.'],
  ['l-bullion', 'Reserve Bullion Tray', 3, 2, 460000, 21, 'value', 'checkpoint freight tunnels mall', 1, 'Six bars in their own tray. The manifest says it was never loaded.'],
  ['l-altarpiece', 'The Missing Altarpiece', 4, 3, 690000, 6, 'value', 'checkpoint resort blackpine', 1, 'Cut from its frame the week the line closed. Every handler has asked about it at least once.'],
  ['l-cipherengine', 'Line Cipher Engine', 3, 2, 385000, 13, 'electronics', 'relay tunnels freight garrison', 1, 'Both sides used the same machine. Both sides knew.'],
  ['l-racingsled', 'The Founders’ Sled', 2, 5, 320000, 9, 'value', 'resort blackpine relay mall', 1, 'Won the first descent in the year the hotel opened, and no race since has been run.'],
  ['l-crossingbell', 'The Crossing Bell', 3, 3, 540000, 27, 'value', 'checkpoint mill quarry tram', 1, 'It rang once for each train. Nobody has heard it for years, and nobody who lifts it runs.'],
  ['l-meteorite', 'The Redwater Stone', 2, 2, 610000, 24, 'value', 'quarry mill tunnels', 1, 'It came through the roof of the winch house. It is not from here in any sense.'],
];
