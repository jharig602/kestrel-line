// Edit only the display credit here. The keys and row positions are part of existing saves.
export const guestCredits = Object.freeze({
  'st-root': 'Ginger',
  'st-muffin': 'Muffinmam',
  'st-shirt': 'GordyT',
  'st-bear': 'Jakiepoobear',
  'st-bacon': 'BuckysBacon',
  'st-halberd': 'LuBu',
  'st-dice': 'Higalig',
  'st-crown': 'Alleona',
  'st-boots': 'Muck',
  'st-globe': 'HonoWondo',
  'st-fedora': 'BogFather',
});

/**
 * Keepsakes from the people the canteen tuned in to all winter. One of each finishes the last scavenger job.
 * [id, whose, what, price, width, height, words]. A new one needs a row here and a picture in client/ui/keepsakes.js.
 */
export const STREAMERS = [
  ['st-peanut', 'Bellshift', 'Platform Watch', 195000, 1, 1, 'Both hands stopped at 2:17. The second hand still goes round.'],
  ['st-mug', 'Inkwell Nine', 'Blue Signal Ink', 190000, 1, 1, 'One drop made a whole platform of paper tickets glow in the blackout.'],
  ['st-shades', 'Lark Relay', 'Brass Telegraph Key', 205000, 2, 1, 'Two taps for the night shift. A third if a train was coming.'],
  ['st-wolf', 'Copper Mile', 'Aerial Spool', 190000, 1, 1, 'Wound from the wire that took the canteen show over the pass.'],
  ['st-medal', 'Violet Hour', 'Cab Lantern', 180000, 1, 1, 'Kept lit in the studio window until the last porter got home.'],
  ['st-mask', 'Lowband June', 'Pocket Receiver', 180000, 2, 1, 'A scratch on the dial marks the only frequency that made it through the storm.'],
  ['st-cookie', 'Switchpost Six', 'Enamel Waymarker', 175000, 1, 1, 'The arrow points down the closed spur. The back still has the first broadcast date.'],
  ['st-root', guestCredits['st-root'], 'Golden Root', 170000, 1, 1, 'Dipped in gold. Still smells of tea.'],
  ['st-muffin', guestCredits['st-muffin'], 'Prize Muffin', 170000, 1, 1, 'First prize, three winters running. The ribbon is real silk.'],
  ['st-shirt', guestCredits['st-shirt'], 'Golden T', 175000, 2, 2, 'One size. It has never been washed, for luck.'],
  ['st-bear', guestCredits['st-bear'], 'Bear', 170000, 1, 2, 'One ear has been sewn back on with fishing line.'],
  ['st-bacon', guestCredits['st-bacon'], 'Bacon Skillet', 175000, 2, 1, 'Cast iron. The two rashers do not come off, and nobody has tried very hard.'],
  ['st-halberd', guestCredits['st-halberd'], 'Halberd', 185000, 1, 3, 'Cut down for the train. Still too long for the overhead rack.'],
  ['st-dice', guestCredits['st-dice'], 'Loaded Dice', 170000, 1, 1, 'They come up sixes. Everybody knows, and everybody still plays.'],
  ['st-crown', guestCredits['st-crown'], 'Little Crown', 185000, 2, 1, 'Paste stones, real gold. Fits better than you would think.'],
  ['st-boots', guestCredits['st-boots'], 'Mud Boots', 170000, 2, 2, 'Nobody has ever seen what colour they are.'],
  ['st-globe', guestCredits['st-globe'], 'Wonder Globe', 180000, 1, 1, 'Shake it and it snows upwards.'],
  ['st-fedora', guestCredits['st-fedora'], 'Swamp Fedora', 185000, 2, 1, 'Moss on the brim. Pressed flat under a sleeper berth.'],
];
