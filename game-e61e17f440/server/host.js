/**
 * The game server itself, with no opinion about what it is running in.
 *
 * main.js gives it real sockets under Node. local.js gives it one pretend socket inside the
 * browser, for the copy of the game that is only web pages. Everything past accept() is the
 * same code either way, so there is one game to test and not two.
 */

import { C2S, readCommands } from '../shared/net/protocol.js';
import { setUidPrefix } from '../shared/items/registry.js';
import { wrapConnection, startHeartbeat } from './net.js';
import { startClock } from './matchmaker.js';
import { acceptCommands } from './raid.js';
import { loadMarket } from './economy.js';
import { randomHex } from './profiles.js';
import { hello, goodbye, ask } from './session.js';

/** Call after useStore(). Returns accept(socket), for anything that behaves like a ws socket. */
export function startHost({ local = false } = {}) {
  // Item ids must not repeat across restarts: insurance and quests refer to them.
  setUidPrefix(`${randomHex(4)}-`);
  loadMarket();
  const connections = new Map();

  function onMessage(conn, msg) {
    switch (msg.t) {
      case C2S.HELLO: if (!conn.profile) hello(conn, msg); break;
      case C2S.COMMANDS: if (conn.raid) acceptCommands(conn.raid, conn, readCommands(msg)); break;
      case C2S.ASK: ask(conn, msg); break;
      case C2S.PONG: if (typeof msg.s === 'number') conn.rtt = performance.now() - msg.s; break;
      default: break;
    }
  }
  function onClose(conn) {
    if (!connections.delete(conn.id)) return;       // error and close both fire; handle one
    goodbye(conn);
  }

  // A dedicated solo worker lives and dies with its page. Compiling the first
  // frame can block the page long enough to look like a disconnected socket.
  // A friend on the far end of a real line is another matter.
  startHeartbeat(local ? { values: () => [...connections.values()].filter((c) => c.socket.remote) } : connections);
  startClock();
  return (socket) => { const conn = wrapConnection(socket, { onMessage, onClose }); conn.local = local; connections.set(conn.id, conn); return conn; };
}
