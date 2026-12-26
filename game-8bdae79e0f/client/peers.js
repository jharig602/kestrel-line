/**
 * Two browsers talking to each other directly, so that friends can play from a page that is only files.
 *
 * Somebody has to introduce them. That is a small free public service, the PeerJS one: it is told a squad number and passes a
 * few messages across, and once the two have found each other it hears nothing more. What it and the friend do learn is the
 * address of the network you are on, as with any call. Nothing about who you are or what you have goes to the service.
 *
 * This file knows nothing of the game. client/solo.js decides what to say.
 */
const BROKER = 'wss://0.peerjs.com/peerjs?key=peerjs';
/** The first two tell you your own address. The last passes everything along when a direct line cannot be had. All it sees is scrambled. */
const ICE = { iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }, { urls: ['turn:us-0.turn.peerjs.com:3478', 'turn:eu-0.turn.peerjs.com:3478'], username: 'peerjs', credential: 'peerjsp' }] };
const named = (code) => `kestrel-line-${code}`;
const random = () => [...crypto.getRandomValues(new Uint8Array(12))].map((b) => b.toString(16).padStart(2, '0')).join('');

/** What the service passes along has to look like this, or it hangs up. */
const about = (id, what) => ({ type: 'data', connectionId: id, ...what });

/** One message may only be so long, and a save is longer. In pieces, all but the last marked as having more to come. */
export const PIECE = 12000;
export function pieces(text) { const out = []; for (let i = 0; i < text.length || !i; i += PIECE) out.push((i + PIECE < text.length ? '+' : '.') + text.slice(i, i + PIECE)); return out; }
/** The other end of that. `most()` is how long a message may get before they are cut off. */
export function gather(most, hear, tooLong) {
  let got = '';
  return (piece) => { if (typeof piece !== 'string') return; got += piece.slice(1); if (got.length > most()) { got = ''; tooLong(); return; } if (piece[0] === '.') { const t = got; got = ''; hear(t); } };
}

/** The line itself. Set `hear` and `ended`; `most` is how long a message it will take. */
function line(pc, channel) {
  const l = { most: 1e7, hear: null, ended: null, open: true, say(text) { if (l.open && channel.readyState === 'open') for (const p of pieces(text)) channel.send(p); },
    /** Whatever has been said still gets there first. */
    async hangUp() { const until = performance.now() + 3000; while (channel.readyState === 'open' && channel.bufferedAmount && performance.now() < until) await new Promise((r) => setTimeout(r, 30)); await new Promise((r) => setTimeout(r, 150)); l.cut(); },
    cut() { if (!l.open) return; l.open = false; try { channel.close(); pc.close(); } catch { /* already gone */ } l.ended?.(); } };
  const take = gather(() => l.most, (t) => l.hear?.(t), () => l.cut());
  channel.onmessage = (e) => take(e.data); channel.onclose = () => l.cut();
  pc.onconnectionstatechange = () => { if (pc.connectionState === 'failed' || pc.connectionState === 'closed') l.cut(); };
  return l;
}

/** Our place at the service. Resolves once it has us down under `id`. */
function register(id, { hear, lost }) {
  return new Promise((yes, no) => {
    let there = false; const ws = new WebSocket(`${BROKER}&id=${id}&token=${random()}`), beat = setInterval(() => say({ type: 'HEARTBEAT' }), 5000);
    const say = (m) => { if (ws.readyState === 1) ws.send(JSON.stringify(m)); }, stop = () => { clearInterval(beat); clearTimeout(slow); ws.onclose = null; ws.close(); }, slow = setTimeout(() => { stop(); no(new Error('service')); }, 9000);
    ws.onmessage = (e) => {
      let m; try { m = JSON.parse(e.data); } catch { return; }
      if (m.type === 'OPEN') { there = true; clearTimeout(slow); yes({ say, stop }); } else if (m.type === 'ID-TAKEN') { stop(); no(new Error('taken')); } else if (there) hear(m);
    };
    ws.onclose = () => { clearInterval(beat); clearTimeout(slow); if (there) lost?.(); else no(new Error('service')); };
  });
}
/** Ways to be reached can turn up before there is anybody to try them on. */
function routes(pc) {
  let ready = false; const wait = [], add = (c) => pc.addIceCandidate(c).catch(() => {});
  return { add(c) { if (!c) return; if (ready) add(c); else if (wait.length < 60) wait.push(c); }, go() { ready = true; wait.splice(0).forEach(add); } };
}

/** Be there for whoever has the number. `onLine(line)` for each of them. Throws 'taken' or 'service'. */
export async function answerTo(code, { onLine, onState }) {
  const calls = new Map(); let at = null, stopped = false;
  const hear = async (m) => {
    const from = String(m.src || ''), id = m.payload?.connectionId;
    if (m.type === 'CANDIDATE') { calls.get(from)?.ways.add(m.payload?.candidate); return; }
    if (m.type !== 'OFFER' || !from || typeof id !== 'string' || calls.has(from) || calls.size >= 8) return;
    const pc = new RTCPeerConnection(ICE), ways = routes(pc); calls.set(from, { pc, ways });
    const over = () => { if (calls.delete(from)) pc.close(); }, slow = setTimeout(over, 30000);
    pc.onicecandidate = (e) => e.candidate && at.say({ type: 'CANDIDATE', dst: from, payload: about(id, { candidate: e.candidate }) });
    pc.ondatachannel = ({ channel }) => { const go = () => { clearTimeout(slow); const l = line(pc, channel); onLine(l); const told = l.ended; l.ended = () => { over(); told?.(); }; }; if (channel.readyState === 'open') go(); else channel.onopen = go; };
    try { await pc.setRemoteDescription(m.payload.sdp); ways.go(); await pc.setLocalDescription(await pc.createAnswer()); at.say({ type: 'ANSWER', dst: from, payload: about(id, { sdp: pc.localDescription }) }); } catch { clearTimeout(slow); over(); }
  };
  // The service lets go now and then. Those already in do not need it, but the next one will.
  const again = async () => {
    onState?.('waiting');
    for (let n = 0; !stopped; n++) { await new Promise((r) => setTimeout(r, Math.min(30000, 1500 * 2 ** n))); if (stopped) return; try { at = await register(named(code), { hear, lost: again }); if (stopped) at.stop(); else onState?.('live'); return; } catch { /* and again */ } }
  };
  at = await register(named(code), { hear, lost: again }); onState?.('live');
  return { stop() { stopped = true; at.stop(); } };
}

/** Ring a number. Resolves to a line, or throws 'nobody', 'service' or 'blocked'. */
export async function call(code) {
  const pc = new RTCPeerConnection(ICE), ways = routes(pc), channel = pc.createDataChannel('game'), id = `dc_${random()}`; let at = null, heard = false;
  try {
    return await new Promise((yes, no) => {
      const quiet = setTimeout(() => { if (!heard) fail('nobody'); }, 8000), slow = setTimeout(() => fail('blocked'), 22000);
      const fail = (why) => { clearTimeout(quiet); clearTimeout(slow); no(new Error(why)); };
      const hear = async (m) => {
        if (m.type === 'EXPIRE' || m.type === 'LEAVE') { if (!heard) fail('nobody'); return; }
        if (m.payload?.connectionId !== id) return;
        if (m.type === 'CANDIDATE') ways.add(m.payload.candidate);
        if (m.type === 'ANSWER' && !heard) { heard = true; try { await pc.setRemoteDescription(m.payload.sdp); ways.go(); } catch { fail('blocked'); } }
      };
      channel.onopen = () => { clearTimeout(quiet); clearTimeout(slow); yes(line(pc, channel)); };
      pc.onconnectionstatechange = () => { if (pc.connectionState === 'failed') fail('blocked'); };
      register(`kestrel-guest-${random()}`, { hear, lost: () => { if (!heard) fail('service'); } }).then(async (a) => {
        at = a; pc.onicecandidate = (e) => e.candidate && at.say({ type: 'CANDIDATE', dst: named(code), payload: about(id, { candidate: e.candidate }) });
        await pc.setLocalDescription(await pc.createOffer()); at.say({ type: 'OFFER', dst: named(code), payload: about(id, { label: 'game', reliable: true, serialization: 'raw', sdp: pc.localDescription }) });
      }).catch(() => fail('service'));
    });
  } catch (e) { pc.close(); throw e; } finally { at?.stop(); }
}
