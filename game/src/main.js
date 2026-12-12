import { createExpedition, beginVault, advanceExpedition, walkTo, moveToCell, compassPulse, turnSluice, performAction, navigationOptions } from './game-state.js';
import { drawWorld, cellCenter } from './render-maze.js';
import { drawInterface } from './render-hud.js';
import { attachExpeditionControls } from './input-controls.js';
import { createArchiveAudio } from './audio-synth.js';
import { prepareShotState } from './shot-states.js';
import { findPath } from './pathfinding.js';
import { generateSolvableVault } from './maze-generation.js';
import { VAULTS, CAMPAIGN_SEED } from './levels.js';

export function startTideglass() {
  const canvas = document.getElementById('maze'), context = canvas.getContext('2d', { alpha: false });
  const query = new URLSearchParams(location.search);
  const parsedSeed = Number(query.get('seed'));
  const seed = query.has('seed') && Number.isFinite(parsedSeed) ? parsedSeed >>> 0 : CAMPAIGN_SEED;
  const audio = createArchiveAudio();
  const state = createExpedition(seed, audio);
  audio.setMuted(state.muted);
  if (['cover', 'deep', 'tool', 'finish'].includes(query.get('shot'))) prepareShotState(state, query.get('shot'));
  attachExpeditionControls(canvas, state);
  const render = () => {
    const background = context.createLinearGradient(0, 0, 0, 720);
    background.addColorStop(0, '#102e37'); background.addColorStop(1, '#061820');
    context.fillStyle = background; context.fillRect(0, 0, 1280, 720);
    drawWorld(context, state); drawInterface(context, state);
  };
  let previous = performance.now(), spokenSecond = -1;
  const frame = now => {
    advanceExpedition(state, Math.min(0.05, (now - previous) / 1000)); previous = now;
    render();
    const second = Math.floor(state.remaining);
    if (second !== spokenSecond) {
      document.getElementById('accessible-status').textContent = `Vault ${state.level + 1}, ${state.config.name}. ${state.status}. ${second} seconds left, ${state.steps} steps, ${state.pearls.size} memories. ${state.hasKey ? 'Key carried.' : 'Find the brass key.'}`;
      spokenSecond = second;
    }
    requestAnimationFrame(frame);
  };
  render(); requestAnimationFrame(frame);
  // Inspection and controlled simulation use the actual game transitions. No
  // helper awards a win, teleports through a wall, or fabricates chart coverage.
  window.__maze = {
    state, render,
    snapshot: () => ({ level: state.level, cell: state.cell, steps: state.steps, elapsed: state.elapsed, remaining: state.remaining, explored: state.explored.size, total: state.maze.cells.length, hasKey: state.hasKey, gateOpen: state.gateOpen, bridgeOpen: state.bridgeOpen, pearls: state.pearls.size, pulses: state.pulses, status: state.status, overlay: state.overlay, result: state.result, frozen: state.frozen }),
    path: target => findPath(state.maze, state.cell, target, navigationOptions(state)),
    walk: target => walkTo(state, target),
    move: next => moveToCell(state, next, true),
    advance: seconds => { for (let time = 0; time < seconds; time += 0.02) advanceExpedition(state, Math.min(0.02, seconds - time)); render(); },
    action: action => { performAction(state, action); render(); },
    startLevel: level => { state.frozen = false; state.shot = ''; beginVault(state, level); render(); },
    pulse: () => compassPulse(state), sluice: () => turnSluice(state),
    center: cell => cellCenter(state.maze, state.layout, cell),
    validateSeeds: count => VAULTS.map((config, level) => {
      for (let seedOffset = 0; seedOffset < count; seedOffset++) generateSolvableVault(config, seedOffset * 97 + level * 7919);
      return { level: level + 1, seeds: count, valid: true };
    }),
    follow: target => {
      const path = findPath(state.maze, state.cell, target, navigationOptions(state));
      for (const next of path.slice(1)) { advanceExpedition(state, 0.04); if (!moveToCell(state, next, true)) return false; }
      render(); return state.cell === target;
    },
  };
  document.documentElement.dataset.ready = 'true';
}

startTideglass();
