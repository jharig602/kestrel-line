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
 * [id, whose, what, price, width, height, words]. A new one needs a row here, at the end, and a picture:
 * client/ui/keepsakes.js for the first eighteen, client/render/keepsakeModels.js for the rest.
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
  // The second shelf (asked for by the user: twice as many). Made-up shows, all of them. See SHELF below.
  ['st-tape', 'Reel Martha', 'Gold Cassette', 185000, 1, 1, 'Side A is the whole first winter. Side B is only rain on a tin roof.'],
  ['st-teapot', 'Half Past Kettle', 'Whistling Teapot', 180000, 1, 1, 'It whistles the opening tune. Nobody taught it to.'],
  ['st-squeezebox', 'Pa Stovepipe', 'Squeezebox', 205000, 2, 2, 'One key sticks. He wrote every song round it.'],
  ['st-puck', 'Overtime Olga', 'Winning Puck', 175000, 1, 1, 'Eleven periods. The dent is from the crossbar.'],
  ['st-snowshoe', 'Drift Report', 'Silver Snowshoe', 185000, 1, 2, 'Awarded for walking to the studio when the plough would not come.'],
  ['st-marionette', 'Tall Story Hour', 'Marionette', 195000, 1, 2, 'He takes a bow if you hold him right. He is holding a grudge otherwise.'],
  ['st-chess', 'Slow Game Sven', 'Travel Chess Set', 190000, 2, 1, 'A game by radio, one move a night. It is still white to play.'],
  ['st-goggles', 'Downhill Dot', 'Racing Goggles', 185000, 2, 1, 'The crack in the left lens is worth more than the goggles.'],
  ['st-rooster', 'First Train Fritz', 'Brass Rooster', 180000, 1, 1, 'Crows at ten to five. There is no switch.'],
  ['st-chilli', 'Too Hot Tove', 'Last Chilli Jar', 175000, 1, 1, 'The label says no. All of it, in capitals.'],
  ['st-trout', 'Deep Ice Ivar', 'Mounted Trout', 185000, 2, 1, 'It grew by a hand every time he told it. This is the real size.'],
  ['st-gnome', 'Allotment Nine', 'Garden Gnome', 180000, 1, 2, 'Stolen eleven times and sent back eleven times, each time with a postcard.'],
  ['st-comet', 'Lookout Seven', 'Comet Paperweight', 190000, 1, 1, 'A tail of silver wire in a ball of glass. She named the real one after her dog.'],
  ['st-gloves', 'Count of Ten', 'Signed Boxing Gloves', 200000, 2, 2, 'Both of them signed the left one. Neither would say who won.'],
  ['st-owl', 'Nobody Sleeps', 'Night Owl Lamp', 185000, 1, 2, 'The eyes light up when somebody is still on the line.'],
  ['st-mirrorball', 'Saturday Siding', 'Little Mirror Ball', 185000, 1, 1, 'Hung in a mail van. One night a week it was the best room on the Line.'],
  ['st-parrot', 'Captain Wireless', 'Clockwork Parrot', 195000, 1, 2, 'Wind it up and it reads out the shipping news. All of it.'],
  ['st-theremin', 'Static Rose', 'Pocket Theremin', 200000, 2, 1, 'You play it without touching it. The canteen cat never came back.'],
];
/** The first job asks for the first eighteen, the second for the rest, so nobody who had begun owes more than before. */
export const SHELF = 18;
