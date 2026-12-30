// Ordered from latest to earliest. Only signed-off reports change the conversation.
// A borrowed coat has its own history, even on a veteran contractor profile.
export const dispatches = {
  vessel: [
    ['line-home','I turned the arrivals board back on. Every morning somebody comes to point out a name.'],
    ['v4','I know my own signature. Give me a minute before you put another form in front of me.'],
    ['line02','Two runs in one night. My father drove that engine for thirty years. He could have done it.'],
    ['line01','The mailbag had a false bottom. My penknife is still in the seam if you need it.'],
    [null,'Put your thumb here. When the ink dries, you’re on my shift. I bring my shift home.']
  ],
  marchetti: [
    ['m3','I insured that cake. The photograph is staying in my desk until I can insure the photographer.'],
    ['m2','Six guests. Six unused return tickets. Somebody paid cash for all of them.'],
    ['m1','I found the dissolved firms. Both rented the same brass plate on the same office door.'],
    [null,'My first claim was for a lost wedding ring. I found it in the lining of the widow’s glove.']
  ],
  ridgeway: [
    ['line08','There’s hot water in the ward tonight. I’d forgotten how much noise a kettle makes.'],
    ['r2','My daughter calls every Sunday to ask about the pumps. This week I might pick up.'],
    ['r1','I’ve put your name on a drawer. Clean dressings in front. Sweets in the back.'],
    [null,'Take the chair by the stove. I can tell how badly a person hurts by how they sit down.']
  ],
  cousin: [
    ['c2','I kept one ribbon from that typewriter. Hold it up to a lamp and you can read every sale.'],
    ['c1','My aunt likes you. That puts you one place ahead of me in the will.'],
    [null,'Call me Cousin. It saves the trouble of inventing a respectable surname.']
  ],
  halvard: [
    ['h3','I listened to the tape again. Someone in the next room was whistling. I remember him now.'],
    ['h2','The relay draws power at the same minute every night. I leave a cup beside the receiver.'],
    ['h1','That carrier’s still there. I used to tune it out so the boys could hear the football.'],
    [null,'Keep your sleeve off the dial. I’ve been trying to find that little whistle since the thaw.']
  ],
  odile: [
    ['line-home','I’ve kept a strip of blue from every coat I mended this winter. Enough for a station flag.'],
    ['line01','I stitched that false bottom for the postman. He paid in stamps. I still have the sheet.'],
    [null,'At the opera I could turn a porter into a prince in forty seconds. Today you get good pockets.']
  ],
  maren: [
    ['s13','Full shelf, full house. If the aerial holds we can get the valley on the air tonight.'],
    ['s12','Clock’s running again. I keep catching myself setting a place for the man who wound it.'],
    ['planting','My brother wrote his name in the collar of that coat. I left it there.'],
    ['s1','I keep your bowl upside down on the stove. Turn it over when you get in.'],
    [null,'Every coat gets a hook. If yours is empty at supper, I save you a plate.']
  ]
};
export function greeting(p,handler) {
  const jobs=handler.id==='maren'?p.scav?.quests:p.quests;
  return dispatches[handler.id]?.find(([id])=>!id||jobs?.[id]?.s==='done')?.[1] ?? handler.line;
}
