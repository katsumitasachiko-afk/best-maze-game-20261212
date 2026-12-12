import { VAULTS, CAMPAIGN_SEED, MOVE_SECONDS } from './levels.js';
import { generateSolvableVault, seededRandom } from './maze-generation.js';
import { findPath, connectedCells, cellPoint } from './pathfinding.js';
import { readProgress, storeProgress, recordBest } from './save-progress.js';

export function createExpedition(seed = CAMPAIGN_SEED, audio = { play() {} }) {
  const progress = readProgress();
  const state = { seed, progress, audio, level: 0, overlay: null, frozen: false, shot: '', animation: 0, buttons: [], muted: progress.muted };
  beginVault(state, 0);
  return state;
}

export function beginVault(state, level) {
  state.level = Math.max(0, Math.min(VAULTS.length - 1, level));
  state.config = VAULTS[state.level];
  state.maze = generateSolvableVault(state.config, state.seed + state.level * 7919);
  Object.assign(state, {
    cell: state.maze.start, checkpoint: state.maze.start, tween: null, path: [], held: [],
    steps: 0, elapsed: 0, remaining: state.config.limit, penalties: 0, status: 'playing',
    hasKey: false, gateOpen: false, bridgeOpen: false, pulses: state.config.charges,
    pulseTime: 0, pulsePath: [], pearls: new Set(), explored: new Set(), visits: new Map(),
    hazardsTriggered: new Set(), particles: [], trail: [], bump: 0, bumpDirection: { x: 0, y: 0 },
    invulnerable: 0, alarm: 0, overlay: null, result: null, animation: 0,
    notice: state.level === 0 ? 'Find the brass key. Follow the coral light home.' : state.config.subtitle, noticeTime: 7,
    enemies: state.maze.patrols.map((path, i) => ({ path, phase: i * 1.8, cell: path[0] })),
  });
  exploreAround(state, state.cell);
}

export function navigationOptions(state) {
  return { hasKey: state.hasKey, gateOpen: state.gateOpen, bridgeOpen: state.bridgeOpen };
}

export function exploreAround(state, cell) {
  const { width, height } = state.maze, center = cellPoint(cell, width);
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    const x = center.x + dx, y = center.y + dy;
    if (x >= 0 && x < width && y >= 0 && y < height && Math.abs(dx) + Math.abs(dy) < 2) state.explored.add(y * width + x);
  }
  state.visits.set(cell, (state.visits.get(cell) || 0) + 1);
}

export function showNotice(state, message, seconds = 4) {
  state.notice = message; state.noticeTime = seconds;
}

export function emitParticles(state, cell, color, count = 16) {
  const point = cellPoint(cell, state.maze.width);
  const random = seededRandom(state.steps * 119 + state.seed + count);
  for (let i = 0; i < count; i++) {
    const angle = random() * Math.PI * 2, speed = 0.4 + random() * 1.2;
    state.particles.push({ x: point.x + 0.5, y: point.y + 0.5, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 0.4, age: 0, life: 0.65 + random() * 0.7, color });
  }
}

export function moveToCell(state, next, immediate = false) {
  if (state.status !== 'playing' || state.overlay || state.tween && !immediate) return false;
  const previous = state.cell;
  if (!connectedCells(state.maze, previous, navigationOptions(state)).includes(next)) return false;
  if (!state.gateOpen && state.maze.gate &&
    ((previous === state.maze.gate.a && next === state.maze.gate.b) || (previous === state.maze.gate.b && next === state.maze.gate.a))) {
    state.gateOpen = true;
    state.audio.play('gate');
    emitParticles(state, next, '#ffc975', 24);
    showNotice(state, 'BRASS SEAL OPEN • The escape stair is within reach.');
  }
  state.cell = next; state.steps++;
  state.trail.push(previous);
  if (state.trail.length > 14) state.trail.shift();
  state.tween = immediate ? null : { from: previous, to: next, progress: 0 };
  exploreAround(state, next);
  state.audio.play('step', state.steps);
  if (next === state.maze.key && !state.hasKey) {
    state.hasKey = true; state.checkpoint = next;
    state.audio.play('key'); emitParticles(state, next, '#f4c66d', 24);
    showNotice(state, 'BRASS KEY FOUND • Seal unlocked. This lamp is your checkpoint.', 5);
  }
  if (state.maze.pearls.includes(next) && !state.pearls.has(next)) {
    state.pearls.add(next); state.audio.play('pearl');
    emitParticles(state, next, '#b4f4e2');
    showNotice(state, `MEMORY SAVED • ${state.pearls.size} / ${state.maze.pearls.length} pearls charted.`);
  }
  if (state.maze.hazards.includes(next) && !state.hazardsTriggered.has(next)) {
    state.hazardsTriggered.add(next); penalizeRun(state, 6, false);
    showNotice(state, 'SINKING TILE • 6 seconds lost. Watch for coral cracks.');
  }
  if (next === state.maze.switch && !state.bridgeOpen) showNotice(state, 'SLUICE WHEEL • Press E to open a shorter waterway.', 5);
  if (next === state.maze.exit) finishVault(state);
  return true;
}

export function attemptDirection(state, dx, dy) {
  if (state.tween || state.overlay || state.status !== 'playing') return false;
  const point = cellPoint(state.cell, state.maze.width);
  const x = point.x + dx, y = point.y + dy;
  if (x >= 0 && x < state.maze.width && y >= 0 && y < state.maze.height && moveToCell(state, y * state.maze.width + x)) return true;
  if (state.bump <= 0) {
    state.audio.play('bump');
    state.bump = 0.18; state.bumpDirection = { x: dx, y: dy };
  }
  const neighbor = y * state.maze.width + x;
  if (!state.hasKey && ((state.cell === state.maze.gate.a && neighbor === state.maze.gate.b) || (state.cell === state.maze.gate.b && neighbor === state.maze.gate.a))) showNotice(state, 'BRASS SEAL • Find the key marked on your chart.');
  return false;
}

export function walkTo(state, target) {
  if (state.status !== 'playing' || state.overlay) return [];
  const path = findPath(state.maze, state.cell, target, navigationOptions(state));
  state.path = path.slice(1);
  if (!path.length) showNotice(state, 'That passage is behind the brass seal. Find the key first.');
  return path;
}

export function turnSluice(state) {
  if (state.status !== 'playing' || state.overlay) return false;
  const a = cellPoint(state.cell, state.maze.width), b = cellPoint(state.maze.switch, state.maze.width);
  if (Math.abs(a.x - b.x) + Math.abs(a.y - b.y) > 1) {
    showNotice(state, 'Reach the turquoise wheel, then press E to change the route.'); return false;
  }
  if (!state.maze.bridge) { showNotice(state, 'This vault has no closed sluice.'); return false; }
  state.bridgeOpen = !state.bridgeOpen; state.path = [];
  state.audio.play('gate'); emitParticles(state, state.maze.switch, '#79ded7', 22);
  showNotice(state, state.bridgeOpen ? `SLUICE OPEN • Shortcut saves ${state.maze.bridge.saved} steps.` : 'SLUICE CLOSED • The long passage remains open.', 5);
  return true;
}

export function compassPulse(state) {
  if (state.status !== 'playing' || state.overlay || state.pulseTime > 0) return false;
  if (state.pulses <= 0) { showNotice(state, 'Your compass is spent. Trust the chart you have made.'); return false; }
  state.pulses--; state.pulseTime = 5;
  state.pulsePath = findPath(state.maze, state.cell, state.hasKey ? state.maze.exit : state.maze.key, navigationOptions(state));
  state.audio.play('pulse'); emitParticles(state, state.cell, '#f7dda2', 28);
  showNotice(state, `COMPASS PULSE • Follow the golden thread to the ${state.hasKey ? 'escape stair' : 'brass key'}.`, 5);
  return true;
}

export function penalizeRun(state, seconds, returnToCheckpoint) {
  state.remaining = Math.max(0, state.remaining - seconds); state.penalties += seconds;
  state.alarm = 0.8; state.audio.play('alarm');
  if (returnToCheckpoint) {
    emitParticles(state, state.cell, '#ff9b87', 24);
    state.cell = state.checkpoint; state.tween = null; state.path = []; state.trail = [];
    state.invulnerable = 3;
    exploreAround(state, state.cell);
    showNotice(state, 'KEEPER CAUGHT YOU • −12 seconds. Returned to your last lamp.', 5);
  }
}

export function finishVault(state) {
  const timeStar = state.elapsed + state.penalties <= state.config.parTime;
  const stepStar = state.steps <= state.maze.parSteps;
  const pearlStar = state.pearls.size === state.maze.pearls.length;
  state.status = 'finished'; state.path = []; state.tween = null;
  state.result = { elapsed: state.elapsed, steps: state.steps, pearls: state.pearls.size, stars: Number(timeStar) + Number(stepStar) + Number(pearlStar), timeStar, stepStar, pearlStar };
  state.audio.play('win'); emitParticles(state, state.cell, '#f5c97b', 70);
  if (!state.shot) recordBest(state.progress, state.level, state.result);
  showNotice(state, 'A page recovered. A way home remembered.', 30);
}

export function advanceExpedition(state, seconds) {
  if (state.frozen) return;
  if (state.overlay || state.status === 'failed') return;
  state.animation += seconds;
  state.noticeTime = Math.max(0, state.noticeTime - seconds);
  state.bump = Math.max(0, state.bump - seconds);
  state.alarm = Math.max(0, state.alarm - seconds);
  state.pulseTime = Math.max(0, state.pulseTime - seconds);
  state.invulnerable = Math.max(0, state.invulnerable - seconds);
  for (const particle of state.particles) {
    particle.age += seconds; particle.x += particle.vx * seconds; particle.y += particle.vy * seconds; particle.vy += seconds * 0.8;
  }
  state.particles = state.particles.filter(particle => particle.age < particle.life);
  if (state.status !== 'playing') return;
  state.elapsed += seconds;
  state.remaining = Math.max(0, state.config.limit - state.elapsed - state.penalties);
  if (state.remaining <= 0) { state.status = 'failed'; state.path = []; state.audio.play('alarm'); return; }
  if (state.tween) {
    state.tween.progress += seconds / MOVE_SECONDS;
    if (state.tween.progress >= 1) state.tween = null;
  }
  if (!state.tween) {
    if (state.held.length) {
      const direction = state.held[state.held.length - 1]; attemptDirection(state, direction.x, direction.y);
    } else if (state.path.length) {
      const next = state.path.shift();
      if (!moveToCell(state, next)) state.path = [];
    }
  }
  for (const enemy of state.enemies) {
    enemy.phase += seconds * (1.25 + state.level * 0.12);
    enemy.cell = enemy.path[Math.floor(enemy.phase) % enemy.path.length];
    if (enemy.cell === state.cell && state.invulnerable <= 0) penalizeRun(state, 12, true);
  }
}

export function performAction(state, action) {
  if (action === 'pulse') compassPulse(state);
  if (action === 'sluice') turnSluice(state);
  if (action === 'restart') beginVault(state, state.level);
  if (action === 'pause') { state.overlay = state.overlay === 'pause' ? null : 'pause'; state.held = []; }
  if (action === 'help') { state.overlay = state.overlay === 'help' ? null : 'help'; state.held = []; }
  if (action === 'levels') { state.overlay = state.overlay === 'levels' ? null : 'levels'; state.held = []; }
  if (action === 'resume') state.overlay = null;
  if (action === 'continue') beginVault(state, state.progress.last);
  if (action === 'next') beginVault(state, (state.level + 1) % VAULTS.length);
  if (action.startsWith('level:')) beginVault(state, Number(action.split(':')[1]));
  if (action === 'mute') {
    state.muted = !state.muted; state.audio.setMuted?.(state.muted);
    state.progress.muted = state.muted;
    if (!state.shot) storeProgress(state.progress);
  }
}
