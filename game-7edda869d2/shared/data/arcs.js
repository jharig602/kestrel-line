/**
 * Stories told a job at a time. Each part opens the next, in this order, on top of whatever else a job waits for. The two long
 * ones, Train 217 and the Night Line, are in quests.js. `leads` is what is said first, where a job had not said what it had to
 * do with the one before. The parts written for these are with the other errands in fieldwork.js. Imports nothing.
 */
export const ARCS = [
  { id: 'schedule', name: 'Schedule B', from: 'vessel', parts: ['v1', 'v2', 'district-tare', 'v3', 'v4', 'a-third-copy'], leads: {
    'district-tare': 'One of the persons you removed was carrying a weighbridge ticket.' } },
  { id: 'wheel', name: 'The Crooked Wheel', from: 'vessel', parts: ['reel', 'die', 'roster', 'vial', 'chart', 'cage', 'a-eleven'] },
  { id: 'coat', name: 'One Coat, Two Men', from: 'vessel', parts: ['v-window', 'v-pay', 'district-carbon', 'district-woodcut', 'district-whistle', 'a-second-man'], leads: {
    'district-carbon': 'If he sent his pay home, somebody else was eating his lunch.', 'district-woodcut': 'Vessel says you are looking for a man who was in two places. My people counted heads in that mill, in chalk.',
    'district-whistle': 'Seven strokes, seven families, and six names on the payroll. I dislike that sum.' } },
  { id: 'copper', name: 'The Copper Road', from: 'vessel', parts: ['district-bench', 'pit-brake', 'pit-assay', 'district-axle', 'sump-gates', 'a-border'], leads: {
    'pit-brake': 'They moved the cutting line. So something came up that was not on the sheet.', 'district-axle': 'Vessel wants to know where the copper went. It went by lorry, and the lorry was not well.' } },
  { id: 'fifth', name: 'The Fifth Passenger', from: 'marchetti', parts: ['m-clock', 'm-clockwork', 'district-late', 'a-porter', 'district-room-key', 'a-fifth'], leads: {
    'district-late': 'Our fifth passenger gave the hotel as an address. He gave it three times.', 'district-room-key': 'The porter carried a key he should not have had. So who gave it to him?' } },
  { id: 'table', name: 'Six at Table', from: 'marchetti', parts: ['m1', 'm2', 'm3', 'f-name', 'f-table', 'a-camera'], leads: {
    'f-name': 'I have been going through the generals’ correspondence. One of them kept a man on retainer.' } },
  { id: 'nineteen', name: 'Nineteen Names', from: 'ridgeway', parts: ['r1', 'r2', 'alpine-cord', 'sump-light', 'r3', 'a-line-fifteen'], leads: {
    'alpine-cord': 'I went out looking for the pump crew once. The resort side, on foot, in the wrong shoes.', 'sump-light': 'The man with the scarf came down from the tunnels. So the crew got further than anybody told me.' } },
  { id: 'ward', name: 'The Ward on Wheels', from: 'ridgeway', parts: ['r-linen', 'r-wash', 'district-cooler', 'f-convoy', 'district-patrol', 'district-wash', 'district-pressure', 'a-forty-beds'], leads: {
    'district-cooler': 'A clean ward with nothing in the cold box is a room with beds in it.', 'district-patrol': 'The convoy left two of its own at the hotel. I want a way to get them down.',
    'district-wash': 'Half my new patients have the same cough and they all drink from the same pipe.', 'district-pressure': 'It is not only the water.' } },
  { id: 'typewriter', name: 'The Typewriter', from: 'cousin', parts: ['c1', 'c2', 'c3', 'f-call', 'a-ribbon', 'a-sixth-sale'], leads: {
    'f-call': 'The six were hired by telephone. I have the number. I would like to see who picks up.' } },
  { id: 'aunt', name: 'My Aunt’s Coats', from: 'cousin', parts: ['c-pips', 'c-table', 'alpine-room', 'f-debt', 'a-sunday'], leads: {
    'alpine-room': 'The table for one is charged to a room. I have looked for the room.', 'f-debt': 'My aunt has heard about the perfume. She has gone very quiet and then she has asked about her coats.' } },
  { id: 'staying', name: 'They Are Staying', from: 'halvard', parts: ['h1', 'f-bait', 'h-beacon', 'radio-loop', 'h-weather', 'radio-answer', 'h2', 'h3'], leads: {
    'h-beacon': 'With the people holding their breath out of the way, I can hear what is underneath.' } },
  { id: 'whistle', name: 'A Gap in the Tune', from: 'halvard', parts: ['f-uplink', 'district-voices', 'district-static', 'a-teeth', 'f-last'], leads: {
    'district-voices': 'There was somebody whistling behind that birthday message. I know the tune.', 'district-static': 'I have been listening for my driver. I got rain instead.' } },
  { id: 'lantern', name: 'A Ticket for Each', from: 'vessel', parts: ['district-window-coats','district-toy-bill','district-matinee','district-lights-low','district-last-trace'] },
  { id: 'seventeen', name: 'Tram Seventeen', from: 'vessel', parts: ['district-lost-tickets', 'district-sand', 'district-power', 'district-platform'], leads: {
    'district-sand': 'Thirty parcels, and not a coat in any of them. So where are the coats?', 'district-power': 'Wool under the sand, and somebody paying for heat.', 'district-platform': 'Somebody was keeping a tram warm down there. I should like to know for whom.' } },
  { id: 'supper', name: 'A Long Table', from: 'maren', parts: ['s1', 's2', 's4', 's6', 's8', 's10', 's11', 's12'] },
  { id: 'fair', name: 'Fair', from: 'maren', parts: ['s3', 's5', 's7', 's9', 'f-lantern', 'a-anton'] },
  { id: 'trees', name: 'My Brother’s Trees', from: 'maren', parts: ['pine-seed', 'planting', 'sapling', 'district-trap', 'district-guide', 'a-last-row'], leads: {
    'district-trap': 'There was salt in with the seeds. He never did tidy his pockets.', 'district-guide': 'The salt trail stops where the guide’s begins.' } },
  { id: 'seat', name: 'A Seat on the Night Train', from: 'maren', parts: ['district-supper', 'night-mail', 'night-guard', 'a-seat-forty'], leads: {
    'night-mail': 'The dock hands say the post still ran after the trains stopped.' } },
];

/** Puts each part in its place, and makes it wait for the one before. */
export function applyArcs(quests) {
  const by = new Map(quests.map((q) => [q.id, q]));
  for (const a of ARCS) a.parts.forEach((id, i) => {
    const q = by.get(id), before = a.parts[i - 1];
    q.arc = { id: a.id, name: a.name, part: i + 1, of: a.parts.length };
    if (before && !q.after.includes(before)) q.after = [...q.after, before];
    if (a.leads?.[id]) q.text = a.leads[id] + ' ' + q.text;
  });
}
