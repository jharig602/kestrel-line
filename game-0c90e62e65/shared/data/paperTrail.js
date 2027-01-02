/**
 * What is written on the papers somebody finds in a raid: who wrote it, and a little of what happened on the Line. The part that is news
 * about this raid is put in between by server/papers.js.
 */
/** How the note begins, by what sort of paper it is on. The papers that carry no note of their own start like the rest. */
export const HANDS = {
  'doc-manifest': ['Pencilled on the back by a driver:', 'A loader has written down the side:', 'Folded inside, in a clerk’s hand:'],
  'doc-order': ['Typed underneath, much later:', 'A signaller has added in red:', 'Under the stamp, in ink that is still blue:'],
  'doc-ledger': ['Between the columns, in somebody else’s hand:', 'The last entry is not a number:', 'A slip is pinned to the page:'],
  'doc-tape': ['The label on the reel has been written over:', 'After the static there is a second voice:', 'A card in the tin says:'],
  'doc-photo': ['There is a second note on the back:', 'Somebody has kept writing on the border:', 'Tucked behind the picture:'],
  'doc-roll': ['Under the nineteen names there is a twentieth line:', 'The page was used again by the night watch:', 'On the other side, in capitals:'],
  else: ['Somebody has written on it since:', 'A note is clipped to it:', 'In pencil, and in a hurry:'],
};
/** What they did before they wrote it, and what became of it. */
export const STORY = {
  checkpoint: ['The night shift at Customs Hall kept one lamp lit after the order came. Nobody ever told them to put it out.', 'The bakery sent bread up to both guard posts until the last morning. It was the same bread.', 'My brother stamped passports here for eleven years and never owned one.', 'They closed the middle bridge first. The dogs still crossed it every evening.'],
  mall:['The big window has thirty labels, each in a different hand.', 'The Floorwalker whistles twice when he wants the doors shut.', 'Someone left a paper crown on the last seat in the last row.', 'The clock above the rink stopped when they switched off the pumps.'],
  tram: ['Tram 17 went out every night with its curtains drawn and came home warm. It is not on my sheet.', 'The Motorman still rings the bell before he moves a car. There is nobody left to warn.', 'Someone left thirty small cups on the Old Platform, all in a row. I washed them. I do not know why.', 'We heat the steam tunnel, and it goes nowhere. I asked once who was cold down there.'],
  freight: ['Forty-one lorries came back empty and every one of them was weighed twice.', 'The switchman signalled a train that is not in the timetable. I heard it go past, and I did not see it.', 'We sorted the dead letters by handwriting in the end. There was nobody left to sort them by town.', 'The crane driver still goes up every morning. He says the view is paid for.'],
  mill: ['The Vales let the water out on a Sunday, so that nobody would be at work. It is the only kind thing I know about them.', 'Wages were counted out on the last day to the exact coin, and left in rows on the desks.', 'You can hear the lower tunnel when the wheel stops. So we do not stop the wheel.', 'The paper for both sides’ orders was made in this hall. Same pulp, same watermark.'],
  blackpine: ['The Forester marks the trees he means to leave standing. This winter he has marked very few.', 'Somebody has been feeding the hikers’ cats at the cabins. The bowls are clean every morning.', 'Dry Tarn was a lake when I was a girl. They drained it in one night and never said for what.', 'The planting crew wrote their names inside the seed shed, and the date they expected to be home.'],
  resort: ['Room 217 was paid for until spring. The bed was never slept in.', 'The Concierge still lays twelve places for dinner. He takes one away when somebody does not come back.', 'The gondola made a last run with nobody in it. I was the one who pressed the button.', 'They danced here on the eighth day, officers from both sides. I played the piano.'],
  quarry: ['Three knocks, and a second apart. We answered once. We do not answer now.', 'The Assayer weighs the dust off his own boots. I have seen him do it.', 'There is no more red stone in this hill. What they are digging for now is not stone.', 'The drive floor was swept the night they left. Who sweeps a quarry?'],
  garrison: ['We counted everybody in this town on the first of each month. In March we were thirty over, and nobody would say why.', 'The Provost has the clock stopped for one minute each evening. Nobody asks, and everybody stands still.', 'They teach us that the people over there eat their horses. I have been over there. They name them.', 'The bread ration went up by thirty and the soldiers got no fatter.'],
  relay: ['Two short and one long. We were told it was weather, and we were told not to write it down.', 'From the gallery you can see both countries, and no line between them.', 'Echo was our best operator. She answers to nothing else now, so that is what we call her.', 'The telescope was pointed down the valley, not up. I only noticed when I came to clean it.'],
  tunnels: ['Ninety days of food, eleven people. We did the sum every night and it never came out.', 'The Warden locks the doors from our side. I have started to think that is the kind way round.', 'A station bell rang down here. There is no station down here.', 'Thirty pairs of wet footprints, and then thirty pairs of dry ones.'],
};
