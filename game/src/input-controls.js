import { attemptDirection, walkTo, performAction } from './game-state.js';

export function attachExpeditionControls(canvas, state) {
  const directions = { ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] };
  const shortcuts = { Space: 'pulse', KeyE: 'sluice', KeyR: 'restart', KeyP: 'pause', KeyM: 'mute', KeyH: 'help', KeyL: 'levels' };
  window.addEventListener('keydown', event => {
    if (!directions[event.code] && !shortcuts[event.code] && event.code !== 'Escape') return;
    event.preventDefault(); state.audio.unlock?.();
    if (directions[event.code]) {
      if (event.repeat || state.overlay) return;
      state.path = [];
      const [x, y] = directions[event.code];
      state.held = state.held.filter(direction => direction.code !== event.code);
      state.held.push({ x, y, code: event.code });
      attemptDirection(state, x, y);
    } else if (!event.repeat) {
      if (event.code === 'Escape') performAction(state, state.overlay ? 'resume' : 'pause');
      else performAction(state, shortcuts[event.code]);
    }
  });
  window.addEventListener('keyup', event => { state.held = state.held.filter(direction => direction.code !== event.code); });
  window.addEventListener('blur', () => {
    state.held = []; state.path = [];
    if (!state.frozen && state.status === 'playing') state.overlay = 'pause';
  });
  const point = event => {
    const rect = canvas.getBoundingClientRect();
    return { x: (event.clientX - rect.left) * 1280 / rect.width, y: (event.clientY - rect.top) * 720 / rect.height };
  };
  canvas.addEventListener('pointerdown', event => {
    const p = point(event); canvas.focus(); state.audio.unlock?.();
    const target = [...state.buttons].reverse().find(button => p.x >= button.x && p.x <= button.x + button.width && p.y >= button.y && p.y <= button.y + button.height);
    if (target) { performAction(state, target.action); return; }
    if (state.overlay || !state.layout) return;
    const x = Math.floor((p.x - state.layout.x) / state.layout.cell), y = Math.floor((p.y - state.layout.y) / state.layout.cell);
    if (x >= 0 && x < state.maze.width && y >= 0 && y < state.maze.height) { state.held = []; walkTo(state, y * state.maze.width + x); }
  });
  canvas.addEventListener('pointermove', event => {
    const p = point(event);
    const over = state.buttons.some(button => p.x >= button.x && p.x <= button.x + button.width && p.y >= button.y && p.y <= button.y + button.height);
    canvas.style.cursor = over ? 'pointer' : state.overlay ? 'default' : 'crosshair';
  });
}
