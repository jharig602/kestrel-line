/**
 * Jobs, and the story they carry.
 *
 * A quest is { id, from, name, after: [ids], level, text, goals, reward, done }. Goals:
 *   { do: 'kill', n, who?, map?, part?, weapon? (a calibre-free weapon type), far? }
 *   { do: 'give', n, item }              found in raid, handed over in the Bivouac
 *   { do: 'visit', map, zone }           stand there, then get out alive
 *   { do: 'extract', n, map?, via? }
 *   { do: 'search', n, map? }
 */
const Q = (id, from, name, after, level, text, goals, reward, done) => ({ id, from, name, after, level, text, goals, reward, done });

export const QUESTS = [
  // --- Vessel: the paperwork ------------------------------------------------------------
  Q('v1', 'vessel', 'Inventory Discrepancy', [], 1,
    'I had eleven crates at the crossing. The form says eleven. Go and count them. While you are there somebody will shoot at you; that is also on a form.',
    [{ do: 'search', n: 4, map: 'checkpoint' }, { do: 'extract', n: 1, map: 'checkpoint' }],
    { money: 14000, xp: 500, rep: 1, items: [['545-standard', 60], ['med-tin', 1]] },
    'Eleven. Good. No, it is not good, four of them were empty in the photographs from before. Before we left.'),
  Q('v2', 'vessel', 'Unauthorised Personnel', ['v1'], 1,
    'There are persons on the premises without a pass. I do not blame them. Remove six.',
    [{ do: 'kill', n: 6, who: 'scav' }], { money: 18000, xp: 800, rep: 1, items: [['smg-cutter', 1], ['9mm-ball', 60]] },
    'Six. I have written them down as "departed". It seemed politest.'),
  Q('v3', 'vessel', 'Schedule B', ['v2'], 3,
    'A manifest. Schedule B. It lists what left on the lorries. If I had it, I could close the book. I would very much like to close the book.',
    [{ do: 'give', n: 1, item: 'doc-manifest' }], { money: 52000, xp: 1600, rep: 2, items: [['rifle-kestrel', 1], ['762-standard', 40]] },
    'Forty-one lorries, all empty. We drove nothing home, very carefully, in convoy. So what were the depots still full of, and who knew?'),
  Q('v4', 'vessel', 'The Same Signature', ['v3', 'c2'], 5,
    'The registry upstairs at the crossing kept a ledger. The Registrar keeps it now, and he will not lend it. Close his account.',
    [{ do: 'kill', n: 1, who: 'boss', map: 'checkpoint' }, { do: 'give', n: 1, item: 'doc-ledger' }], { money: 120000, xp: 3400, rep: 3, items: [['762-ap', 40]] },
    'One signature. Both columns. I served eleven years beside that signature. I countersigned it.'),

  // --- Marchetti: the claim --------------------------------------------------------------
  Q('m1', 'marchetti', 'Proof of Loss', [], 1,
    'I assess things. To assess, I need examples. Bring me two contractor tags. Do not tell me how you came by them; I will only have to write it down.',
    [{ do: 'give', n: 2, item: 'l-tags' }], { money: 16000, xp: 700, rep: 1, items: [['rig-scout', 1]] },
    'Both insured by firms that dissolved the week before the withdrawal. Isn\'t that prudent.'),
  Q('m4', 'marchetti', 'Condition Report', [], 1,
    'The Transit Warehouse is covered up to a figure I would rather not say aloud. Walk through it. Open what is closed. Then come back and tell me it is all still there, or that it is not. I have both letters ready.',
    [{ do: 'visit', map: 'checkpoint', zone: 'warehouse' }, { do: 'search', n: 5, map: 'checkpoint' }], { money: 15000, xp: 650, rep: 1, items: [['bag-day', 1]] },
    'So. Emptied from the inside, by people with the keys. I will send the second letter.'),
  Q('m2', 'marchetti', 'Salvage Rights', ['m1'], 2,
    'The hotel had two watches and a painted icon in the claim. My client would like to be reimbursed. My client would also like the watches.',
    [{ do: 'give', n: 2, item: 'l-watch' }, { do: 'visit', map: 'resort', zone: 'lobby' }], { money: 38000, xp: 1200, rep: 2, items: [['helm-breaker', 1]] },
    'Thank you. The guest list is interesting, by the way. Six names, and I have paid out on none of them.'),
  Q('m3', 'marchetti', 'Six at Table', ['m2'], 4,
    'There is a photograph from that hotel. The Concierge has it, and an unreasonable number of friends. I will pay for the photograph. I will not pay for the friends.',
    [{ do: 'kill', n: 1, who: 'boss', map: 'resort' }, { do: 'give', n: 1, item: 'doc-photo' }], { money: 130000, xp: 3200, rep: 3, items: [['rig-quartermaster', 1]] },
    'Two generals, one from each side, sharing a cake. I shall file this very carefully somewhere nobody will ever look.'),

  // --- Ridgeway: the names ----------------------------------------------------------------
  Q('r1', 'ridgeway', 'House Calls', [], 1,
    'I am out of saline, out of patience, and nearly out of soap. Bring me what you can carry.',
    [{ do: 'give', n: 2, item: 'l-saline' }, { do: 'give', n: 1, item: 'l-soap' }], { money: 11000, xp: 500, rep: 1, items: [['med-field', 1], ['med-tourniquet', 2]] },
    'Good. Now hold still, you are bleeding on my floor and pretending you are not.'),
  Q('r2', 'ridgeway', 'Bedside Manner', ['r1'], 2,
    'You keep getting shot in the leg. Learn from it: do it to somebody else. And then come home, which is the part people forget.',
    [{ do: 'kill', n: 3, part: 'leg' }, { do: 'extract', n: 2 }], { money: 24000, xp: 1100, rep: 1, items: [['med-surgery', 1], ['med-pills', 1]] },
    'My daughter\'s husband worked the pumps in the tunnels. Nobody ever told her anything. That is why I stayed, since you did not ask.'),
  Q('r3', 'ridgeway', 'Nineteen Names', ['r2'], 5,
    'There is a shift roll in the tunnels. The night crew signed in on the ninth day. The Warden sleeps on it. I want to know if his name is there.',
    [{ do: 'visit', map: 'tunnels', zone: 'pumps' }, { do: 'give', n: 1, item: 'doc-roll' }], { money: 110000, xp: 3200, rep: 3, items: [['med-stim', 2]] },
    'Line fourteen. His handwriting was always terrible. Thank you. Go away now, please. Come back tomorrow.'),

  // --- The Cousin: both sides ----------------------------------------------------------------
  Q('c1', 'cousin', 'A Small Errand', [], 1,
    'There is a hole in the fence at the crossing. Smuggler Cut. Go out that way once, so they remember your face. It costs a little. Everything does.',
    [{ do: 'extract', n: 1, map: 'checkpoint', via: 'smuggler-cut' }], { money: 22000, xp: 700, rep: 1, items: [['mod-reflex', 1]] },
    'They liked you. They said you looked frightened. That is good, frightened people pay on time.'),
  Q('c4', 'cousin', 'Unpaid Invoices', [], 1,
    'Two contractors at the crossing owe me money. I have decided to forgive them. They should not be told. They should not, in general, be told anything any more.',
    [{ do: 'kill', n: 2, who: 'contractor', map: 'checkpoint' }], { money: 26000, xp: 900, rep: 1, items: [['mod-brake', 1]] },
    'Forgiven! I feel lighter. You should try it.'),
  Q('c2', 'cousin', 'Carbon Copy', ['c1'], 3,
    'An order, typed twice through one carbon. Two languages. Find me one and I will tell you a thing about it for free. For free! Write down the date.',
    [{ do: 'give', n: 1, item: 'doc-order' }], { money: 60000, xp: 1700, rep: 2, items: [['mod-can', 1]] },
    'Here is the thing: I sold them the typewriter.'),
  Q('c3', 'cousin', 'Quiet Work', ['c2'], 4,
    'Six contractors have been asking about typewriters. From a good distance, please. I am sentimental about noise.',
    [{ do: 'kill', n: 6, who: 'contractor', far: 15 }], { money: 95000, xp: 2600, rep: 3, items: [['545-ap', 60]] },
    'Somebody hired all six, separately, on the same day. Somebody is worried. Isn\'t that lovely.'),

  // --- Halvard: the transmission ---------------------------------------------------------------
  Q('h1', 'halvard', 'Dead Air', [], 1,
    'My set is dying. Batteries and wire. If it goes quiet I will not hear them start again.',
    [{ do: 'give', n: 2, item: 'l-battery' }, { do: 'give', n: 2, item: 'l-wires' }], { money: 12000, xp: 550, rep: 1, items: [['mod-brake', 1]] },
    'There. Listen. That hiss on the low band is not static, it is a carrier. Someone has left a transmitter on for all these years.'),
  Q('h2', 'halvard', 'Relay', ['h1'], 5,
    'The relay room in the tunnels. Stand in it. Tell me whether the lamps are lit. Then get out through a portal and do not run until you are outside.',
    [{ do: 'visit', map: 'tunnels', zone: 'comms' }, { do: 'extract', n: 1, map: 'tunnels' }], { money: 65000, xp: 2100, rep: 2, items: [['mod-scope', 1]] },
    'Lit. So it still has power, so somebody still pays the bill. I know who used to.'),
  Q('h3', 'halvard', 'They Are Staying', ['h2', 'v4', 'm3', 'r3', 'c3'], 7,
    'Forty seconds of tape. I need it back before the others hear it. You will hear it, I suppose. I cannot stop you. I only ask that you let me tell you first: they told me it would end the war.',
    [{ do: 'give', n: 1, item: 'doc-tape' }], { money: 400000, xp: 9000, rep: 5, items: [['l-kestrel', 1]] },
    'It is my voice. "They are staying." I said it on both frequencies, and both sides ran from each other. Nobody died that week. Then everybody came to loot the quiet. So. Now you know, and I am the only one who can say it is true. What is that worth to you?'),
  // Winter freight. Visits only settle on a successful extraction.
  Q('line01','vessel','Return to Sender',[],1,
    'The postman crossed the yard in seven minutes every day. Thirty years without missing a delivery. His last bag is still in the Parcel Office. See if the door opens.',
    [{do:'visit',map:'checkpoint',zone:'mail'},{do:'search',map:'checkpoint',n:3}],
    {money:9500,xp:350,rep:1,items:[['smg-pipit',1],['9mm-ball',36]]},
    'A bag full of letters addressed to the freight yard. The postman was delivering a warning.'),
  Q('line02','vessel','Second Shift',['line01'],1,
    'Find the Dispatch Office and the Engine Shed. The foreman used to walk that route at dusk and write down every engine number.',
    [{do:'visit',map:'freight',zone:'dispatch'},{do:'visit',map:'freight',zone:'depot'}],
    {money:16500,xp:650,rep:1,items:[['key-bond',1],['545-standard',24]]},
    'Engine 217 ran twice that night. Here is the key to what it left behind.'),
  Q('line03','vessel','Customs Stamp',['line02'],2,
    'A seal tucked into a toolbox is worth more to me than the whole train. I can trace the consignment back to its sender.',
    [{do:'give',item:'l-seal',n:1},{do:'visit',map:'freight',zone:'bond'}],
    {money:22000,xp:900,rep:1,items:[['carbine-rime',1],['545-standard',36]]},
    'Medical supplies, marked for demolition. A curious choice of paperwork.'),
  Q('line04','ridgeway','The Night Nurse',[],1,
    'The rail clinic on the south side kept emergency stocks after the last rota ended. Look through the yard and make sure someone could still work there.',
    [{do:'visit',map:'freight',zone:'clinic'},{do:'search',map:'freight',n:5}],
    {money:12500,xp:460,rep:1,items:[['med-tin',1],['med-splint',1]]},
    'The nurse kept working. No wages, no train home, no patients on the books.'),
  Q('line05','ridgeway','Lost Property',['line04'],3,
    'A hotel porter described an entire ward in the Ski Annex. Visit it and the Rental Shop. Look for the space where the stretchers used to be.',
    [{do:'visit',map:'resort',zone:'annex'},{do:'visit',map:'resort',zone:'rental'}],
    {money:31000,xp:1200,rep:1,items:[['shotgun-bell',1],['12g-buck',16]]},
    'They made the stretchers out of skis. Clever. Awful, but clever.'),
  Q('line06','vessel','The Quiet Frequency',['line03'],4,
    'The seals point to a transmitter at Summit Relay. Bring a ceramic fuse from the field and check the Battery House.',
    [{do:'give',item:'l-fuse',n:1},{do:'visit',map:'relay',zone:'batteries'}],
    {money:36500,xp:1550,rep:2,items:[['key-relay',1],['carbine-switch',1],['545-standard',40]]},
    'The light came on. A woman is reading a list of times. I know that timetable.'),
  Q('line07','vessel','The Midnight Service',['line06'],4,
    'Visit the Tape Library and Broadcast Hall. The freight train is still running on the radio, five minutes late as usual.',
    [{do:'visit',map:'relay',zone:'records'},{do:'visit',map:'relay',zone:'broadcast'},{do:'search',map:'relay',n:6}],
    {money:47000,xp:1950,rep:2,items:[['rifle-signal',1],['762-standard',30]]},
    'It is a roll call. Each stop is a name. The nurse got nearly everyone home.'),
  Q('line08','ridgeway','Last Carriage',['line05','line07'],5,
    'Nearly everyone. Someone stayed in the Cable Bypass to keep the signal alive. Go there. Come back and tell me what to write on the memorial.',
    [{do:'visit',map:'tunnels',zone:'bypass'},{do:'search',map:'tunnels',n:5}],
    {money:85500,xp:3200,rep:2,items:[['l-whistle',1],['med-surgery',1]]},
    'A postman. I should have guessed. His name goes first.'),
];
export const quest = (id) => QUESTS.find((q) => q.id === id);

/** Goals as a sentence, for the log. */
export function goalText(g, itemName, mapName, zoneName) {
  const at = g.map ? ` at ${mapName(g.map)}` : '';
  if (g.do === 'kill') {
    const who = { scav: 'scavengers', contractor: 'contractors', boss: 'the boss' }[g.who] || 'anyone';
    return `Kill ${who}${g.part ? ` with a hit to the ${g.part}` : ''}${g.far ? ` from ${g.far} m or more` : ''}${at}`;
  }
  if (g.do === 'give') return `Hand over ${itemName(g.item)} (found in raid)`;
  if (g.do === 'visit') return `Reach the ${zoneName(g.map, g.zone)}${at} and get out alive`;
  if (g.do === 'extract') return `Extract${at}${g.via ? ' by the Smuggler Cut' : ''}`;
  return `Search containers${at}`;
}
