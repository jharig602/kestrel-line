/**
 * Connection plumbing: one WebSocket, wrapped so the rest of the server never touches ws.
 *
 * The wrapper exists for three reasons beyond tidiness:
 *   - it is where the dev latency/loss simulator lives, so bad-network behaviour can be
 *     tested on localhost, which is the only way client prediction ever gets exercised
 *     honestly;
 *   - it gives every connection a stable id independent of the socket;
 *   - it makes a dead connection a single concept, so half-open sockets (the ones that
 *     never fire close because the other end vanished) get reaped by the ping timeout.
 */

import { NET, SQUAD } from '../shared/tuning.js';
import { encode, decode, S2C } from '../shared/net/protocol.js';

let nextConnId = 1;

export function wrapConnection(socket, { onMessage, onClose }) {
  const conn = {
    id: nextConnId++,
    socket,
    alive: true,
    lastHeard: performance.now(),
    /** Round-trip time in ms, updated by the ping/pong pair. */
    rtt: 0,
    name: 'unknown',
  };

  conn.send = (msg) => {
    if (!conn.alive || socket.readyState !== socket.OPEN) return;
    const text = encode(msg);
    deliver(() => {
      if (conn.alive && socket.readyState === socket.OPEN) socket.send(text);
    });
  };

  /** More is on its way to them than their line takes. A pipe is told so; a real socket can be asked. */
  conn.behind = () => socket.behind ?? (socket.bufferedAmount || 0) > NET.BEHIND;

  conn.close = (reason) => {
    if (!conn.alive) return;
    conn.alive = false;
    try { socket.close(1000, reason || 'closed'); } catch { /* already gone */ }
  };

  socket.on('message', (data) => {
    conn.lastHeard = performance.now();
    const msg = decode(typeof data === 'string' ? data : data.toString('utf8'));
    // A malformed frame is not a crash and not a disconnect - it is a dropped packet.
    // Being strict here would let one bad byte from a proxy kill a raid.
    if (msg) onMessage(conn, msg);
  });

  socket.on('close', () => { conn.alive = false; onClose(conn); });
  socket.on('error', () => { conn.alive = false; onClose(conn); });

  return conn;
}

/**
 * The dev network simulator.
 *
 * With NET.DEV_* all zero this is a straight call, and the branch costs nothing. Turn them
 * up to find out what prediction actually feels like at 120ms with jitter, which is the
 * condition the reconciliation code exists for and the one localhost never reproduces.
 */
function deliver(fn) {
  if (NET.DEV_LOSS > 0 && Math.random() < NET.DEV_LOSS) return;
  const delay = NET.DEV_LATENCY_MS + (NET.DEV_JITTER_MS ? Math.random() * NET.DEV_JITTER_MS : 0);
  if (delay > 0) setTimeout(fn, delay);
  else fn();
}

/**
 * Heartbeat. Drops connections that have gone quiet.
 *
 * A TCP socket whose peer disappeared without closing stays open indefinitely, and the
 * player it belongs to would stand in the raid as a free kill forever. The ping also
 * measures round-trip time, which the client needs to size its interpolation buffer.
 */
export function heartbeatExpired(conn,now) {
  // Building the terrain can hold up a slow phone for a long time, so it may be quiet for longer than usual. Not for ever.
  const loading=now<(conn.terrainDeadline||0)&&(!conn.raid||conn.raid.assembly);
  return now-conn.lastHeard>(loading?SQUAD.GO:NET.TIMEOUT)*1000;
}

export function startHeartbeat(connections) {
  return setInterval(() => {
    const now = performance.now();
    for (const conn of connections.values()) {
      if (!conn.alive) continue;
      if (heartbeatExpired(conn,now)) {
        conn.close('timeout');
        continue;
      }
      conn.send({ t: S2C.PING, s: now });
    }
  }, NET.PING_INTERVAL * 1000);
}
