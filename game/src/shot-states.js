import { beginVault, moveToCell, turnSluice, compassPulse, advanceExpedition } from './game-state.js';
import { findPath } from './pathfinding.js';

export function prepareShotState(state, name) {
  state.shot = name; state.audio.setMuted?.(true);
  state.progress = { best: {}, last: 0, muted: true };
  state.muted = true;
  beginVault(state, name === 'deep' ? 5 : name === 'tool' ? 3 : 2);
  const follow = target => {
    const path = findPath(state.maze, state.cell, target, { hasKey: state.hasKey, gateOpen: state.gateOpen, bridgeOpen: state.bridgeOpen });
    for (const next of path.slice(1)) {
      state.elapsed += 0.46;
      moveToCell(state, next, true);
    }
  };
  // Every chart cell below is revealed by walking connected passages through the
  // same movement/pickup functions used by keyboard and click navigation.
  if (name === 'tool') {
    follow(state.maze.switch); turnSluice(state);
    compassPulse(state);
    state.pulseTime = 3.6;
  } else if (name === 'finish') {
    follow(state.maze.switch); turnSluice(state);
    follow(state.maze.key);
    for (const pearl of state.maze.pearls) follow(pearl);
    follow(state.maze.exit);
  } else {
    const keyRoute = findPath(state.maze, state.cell, state.maze.key);
    const count = Math.max(5, Math.floor(keyRoute.length * (name === 'deep' ? 0.7 : 0.54)));
    for (const next of keyRoute.slice(1, count)) {
      state.elapsed += 0.71; moveToCell(state, next, true);
    }
  }
  state.remaining = Math.max(0, state.config.limit - state.elapsed - state.penalties);
  state.animation = 7.25;
  for (const enemy of state.enemies) { enemy.phase = 2.4; enemy.cell = enemy.path[2 % enemy.path.length]; }
  // Settle a fraction of a second of real effects without altering exploration.
  if (state.status !== 'finished') advanceExpedition(state, 0.14);
  state.frozen = true;
  state.noticeTime = 20;
  if (name === 'cover') state.notice = 'A brass key, a sleeping seal, and a way back to the surface.';
  if (name === 'deep') state.notice = 'THE HEART OF THE TIDE • Three keepers. Seven memories. One way home.';
}
