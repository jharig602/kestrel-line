/**
 * The client's end of the wire.
 *
 * Thin on purpose: it owns the socket and nothing else. It does not know what a snapshot
 * means, only that one arrived. Prediction lives in predict.js, drawing in render/, and
 * keeping those apart is what allows the whole netcode to be tested by feeding recorded
 * snapshots in without a socket at all.
 */

import { C2S, S2C, encode, decode, packCommands, readSnapshot } from '../shared/net/protocol.js';
import { NET } from '../shared/tuning.js';
import { isSolo, localSocket } from './solo.js';

/**
 * `on` maps a server message type to its handler. The socket reconnects by itself: the
 * server keeps your body in the raid for a while, so coming back quickly costs you nothing.
 */
export function connect({ hello, on, onStatus }) {
  // Same host and port as the page: one process serves both, so a LAN player who can load
  // the page can always reach the socket. Hardcoding localhost here is the classic way to
  // ship a game that only works on the machine that built it.
  const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
  const url = `${proto}//${location.host}/`;

  const net = {
    url, socket: null, ready: false,
    /** Round-trip time in ms, measured from the server heartbeat. */
    rtt: 0,
    /** Commands queued this frame, flushed together. */
    outbox: [],
    /** The tail of the previous packet, repeated in the next one. See flush(). */
    resend: [],
    sentBytes: 0, recvBytes: 0, snapshotsIn: 0,
  };
  const waiting = new Map();
  let nextAsk = 1, stopped = false;

  function open() {
    const socket = isSolo() ? localSocket(onStatus) : new WebSocket(url);
    net.socket = socket;
    socket.onopen = () => { net.ready = true; onStatus('connected'); socket.send(encode({ t: C2S.HELLO, ...hello() })); };
    socket.onclose = (ev) => {
      net.ready = false; net.outbox.length = 0; net.resend = [];
      for (const done of waiting.values()) done({ err: 'Connection lost' });
      waiting.clear();
      // Another window took over this profile. Fighting it for the seat would never end.
      if (/somewhere else/.test(ev.reason)) stopped = true;
      onStatus(stopped ? 'opened in another window' : 'reconnecting');
      if (!stopped) setTimeout(open, ev.reason === 'moved' ? 0 : 1200);
    };
    socket.onmessage = (ev) => {
      net.recvBytes += ev.data.length;
      const msg = decode(ev.data);
      if (!msg) return;
      if (msg.t === S2C.SNAPSHOT) {
        net.snapshotsIn++;
        const snap = readSnapshot(msg);
        if (snap.rtt) net.rtt = snap.rtt;
        on[S2C.SNAPSHOT](snap);
      } else if (msg.t === S2C.PING) {
        // Echo the server's own timestamp back untouched. The server measures the round
        // trip; the client never needs a synchronised clock, which is one fewer thing to
        // get wrong.
        socket.send(encode({ t: C2S.PONG, s: msg.s }));
      } else if (msg.t === S2C.ANSWER) {
        const done = waiting.get(msg.i); waiting.delete(msg.i);
        if (done) done(msg);
      } else if (on[msg.t]) on[msg.t](msg);
    };
  }
  open();

  /** Ask the server for something. Resolves to { err?, data? } and never rejects. */
  net.ask = (op, args = {}) => new Promise((resolve) => {
    if (!net.ready) { resolve({ err: 'Not connected' }); return; }
    const i = nextAsk++;
    waiting.set(i, resolve);
    net.socket.send(encode({ ...args, t: C2S.ASK, i, op }));
  });

  /** Queue a command. Sent on the next flush, batched with its neighbours. */
  net.send = (cmd) => { net.outbox.push(cmd); };

  /**
   * Flush queued commands, with redundancy.
   *
   * Commands are batched rather than sent one per tick because a WebSocket frame has real
   * per-frame overhead and a tick's command is a handful of bytes.
   *
   * REDUNDANCY: each packet also repeats the last few commands that have already been
   * sent. A command is tiny and a dropped packet is not, so resending costs almost nothing
   * and means a single lost packet no longer produces a visible stutter - the next packet
   * already carries what the lost one did. The server drops duplicates by sequence number
   * rather than renumbering them, which is what makes this safe rather than a way to
   * replay old input as new movement.
   */
  net.flush = () => {
    if (!net.ready || net.outbox.length === 0) return;

    const batch = net.resend.concat(net.outbox);
    const text = encode(packCommands(batch));
    net.sentBytes += text.length;
    net.socket.send(text);

    // Keep the tail of what we just sent as the next packet's redundancy.
    net.resend = batch.slice(-NET.COMMAND_REDUNDANCY);
    net.outbox.length = 0;
  };

  net.close = () => { stopped = true; try { net.socket.close(); } catch { /* already gone */ } };

  return net;
}
