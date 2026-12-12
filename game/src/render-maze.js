import { cellPoint } from './pathfinding.js';

export function mazeLayout(maze) {
  const cell = Math.min(842 / maze.width, 424 / maze.height);
  return { cell, x: 481 - maze.width * cell / 2, y: 391 - maze.height * cell / 2, width: maze.width * cell, height: maze.height * cell };
}

export function roundedBox(context, x, y, width, height, radius, fill, stroke) {
  context.beginPath(); context.roundRect(x, y, width, height, radius);
  if (fill) { context.fillStyle = fill; context.fill(); }
  if (stroke) { context.strokeStyle = stroke; context.lineWidth = 1; context.stroke(); }
}

export function cellCenter(maze, layout, cell) {
  const point = cellPoint(cell, maze.width);
  return { x: layout.x + (point.x + 0.5) * layout.cell, y: layout.y + (point.y + 0.5) * layout.cell };
}

export function drawWorld(context, state) {
  const maze = state.maze, palette = state.config.palette, layout = mazeLayout(maze);
  const { cell: size, x: left, y: top } = layout;
  state.layout = layout;
  roundedBox(context, 28, 135, 905, 508, 17, '#0b242c', '#31505a');
  context.save();
  context.beginPath(); context.roundRect(30, 137, 901, 504, 15); context.clip();
  const water = context.createLinearGradient(0, 137, 0, 643);
  water.addColorStop(0, palette.water); water.addColorStop(1, '#071a22');
  context.fillStyle = water; context.fillRect(30, 137, 901, 504);
  drawWaterEngraving(context, state, layout);
  // The foundation and its reflected edge give the whole vault a tangible depth.
  roundedBox(context, left - 12, top - 10, layout.width + 24, layout.height + 30, 8, '#020e15');
  roundedBox(context, left - 10, top - 13, layout.width + 20, layout.height + 25, 7, palette.wall);
  roundedBox(context, left - 5, top - 8, layout.width + 10, layout.height + 12, 3, palette.floor);
  for (let cell = 0; cell < maze.cells.length; cell++) {
    const point = cellPoint(cell, maze.width), x = left + point.x * size, y = top + point.y * size;
    const explored = state.explored.has(cell);
    context.fillStyle = explored ? palette.explored : palette.floor;
    context.fillRect(x + 2, y + 2, size - 4, size - 4);
    context.strokeStyle = explored ? '#bdd8bc12' : '#b5d3c308'; context.lineWidth = 1;
    context.strokeRect(x + 7, y + 7, size - 14, size - 14);
    if ((cell * 17 + maze.seed) % 7 < 2) {
      context.strokeStyle = '#bbd7cb13';
      context.beginPath(); context.moveTo(x + size * 0.2, y + size * 0.64);
      context.lineTo(x + size * 0.29, y + size * 0.59); context.lineTo(x + size * 0.36, y + size * 0.63); context.stroke();
    }
    // Remains of the archive: inset tablets and drifting weed stay peripheral
    // so the path through a cell never competes with decoration.
    if ((cell * 31 + maze.seed) % 19 === 0 && ![maze.start, maze.exit, maze.key, maze.switch].includes(cell)) {
      context.save(); context.translate(x + size * 0.24, y + size * 0.24); context.rotate(-0.18);
      roundedBox(context, -size * 0.09, -size * 0.08, size * 0.18, size * 0.16, 2, '#c6bf8c21', '#d0ce9f25');
      context.strokeStyle = '#ddd1a42c'; context.lineWidth = 1;
      context.beginPath(); context.moveTo(0, -size * 0.06); context.lineTo(0, size * 0.06); context.stroke();
      context.restore();
    }
    if ((cell * 13 + maze.seed) % 23 === 0) {
      context.strokeStyle = '#83bba83d'; context.lineWidth = 1.5;
      for (let stem = 0; stem < 3; stem++) {
        context.beginPath(); context.moveTo(x + size * 0.77 + stem * 3, y + size * 0.85);
        context.quadraticCurveTo(x + size * 0.68 + stem * 3, y + size * 0.66, x + size * 0.78 + stem * 3, y + size * 0.53); context.stroke();
      }
    }
    if (!explored) { context.fillStyle = '#03101b2d'; context.fillRect(x + 2, y + 2, size - 4, size - 4); }
    if (explored && state.visits.has(cell)) {
      context.fillStyle = '#d3d2a42b';
      context.beginPath(); context.ellipse(x + size * 0.45, y + size * 0.55, 1.8, 3.5, -0.3, 0, Math.PI * 2); context.fill();
      context.beginPath(); context.ellipse(x + size * 0.56, y + size * 0.45, 1.8, 3.5, -0.3, 0, Math.PI * 2); context.fill();
    }
  }
  drawTrail(context, state, layout);
  if (state.pulseTime > 0) drawCompassThread(context, state, layout);
  const isBridge = (a, b) => maze.bridge && ((maze.bridge.a === a && maze.bridge.b === b) || (maze.bridge.a === b && maze.bridge.b === a));
  // Walls use a dark vertical face, a broad cap, and a thin light-catching edge.
  const wall = (x1, y1, x2, y2) => {
    context.lineCap = 'round';
    context.strokeStyle = '#06151dde'; context.lineWidth = 12;
    context.beginPath(); context.moveTo(x1 + 2, y1 + 7); context.lineTo(x2 + 2, y2 + 7); context.stroke();
    context.strokeStyle = palette.wall; context.lineWidth = 8;
    context.beginPath(); context.moveTo(x1, y1); context.lineTo(x2, y2); context.stroke();
    context.strokeStyle = palette.cap; context.lineWidth = 1.5;
    context.beginPath(); context.moveTo(x1 - 1, y1 - 2.5); context.lineTo(x2 - 1, y2 - 2.5); context.stroke();
    context.lineCap = 'butt';
  };
  for (let cell = 0; cell < maze.cells.length; cell++) {
    const point = cellPoint(cell, maze.width), x = left + point.x * size, y = top + point.y * size;
    if (point.y === 0) wall(x, y, x + size, y);
    if (point.x === 0) wall(x, y, x, y + size);
    if (point.x === maze.width - 1 || !maze.cells[cell].includes(cell + 1) && !(state.bridgeOpen && isBridge(cell, cell + 1))) wall(x + size, y, x + size, y + size);
    if (point.y === maze.height - 1 || !maze.cells[cell].includes(cell + maze.width) && !(state.bridgeOpen && isBridge(cell, cell + maze.width))) wall(x, y + size, x + size, y + size);
  }
  drawSluiceBridge(context, state, layout);
  drawSeal(context, state, layout);
  const start = cellCenter(maze, layout, maze.start);
  context.strokeStyle = '#80cdb45c'; context.lineWidth = 1.5;
  context.beginPath(); context.arc(start.x, start.y, size * 0.27, 0, Math.PI * 2); context.stroke();
  context.font = '700 8px system-ui'; context.textAlign = 'center'; context.fillStyle = '#a9d0c6';
  context.fillText('ENTRY', start.x, start.y + size * 0.37);
  for (const cell of maze.hazards) {
    const p = cellCenter(maze, layout, cell);
    context.globalAlpha = state.explored.has(cell) ? 0.9 : 0.35;
    context.strokeStyle = state.hazardsTriggered.has(cell) ? '#917568' : '#e88e7d'; context.lineWidth = 2;
    context.beginPath(); context.moveTo(p.x - 11, p.y + 7); context.lineTo(p.x - 3, p.y + 2);
    context.lineTo(p.x + 1, p.y + 9); context.lineTo(p.x + 9, p.y + 1); context.stroke();
    context.globalAlpha = 1;
  }
  drawWheel(context, cellCenter(maze, layout, maze.switch), state, size);
  for (const cell of maze.pearls) if (!state.pearls.has(cell)) drawPearl(context, cellCenter(maze, layout, cell), state, cell);
  if (!state.hasKey) drawBrassKey(context, cellCenter(maze, layout, maze.key), state, size);
  drawExit(context, cellCenter(maze, layout, maze.exit), state, size);
  for (const enemy of state.enemies) drawKeeper(context, enemy, state, layout);
  drawCartographer(context, state, layout);
  for (const particle of state.particles) {
    context.globalAlpha = Math.max(0, 1 - particle.age / particle.life);
    context.fillStyle = particle.color;
    context.beginPath(); context.arc(left + particle.x * size, top + particle.y * size, 1.5 + (1 - particle.age / particle.life) * 1.5, 0, Math.PI * 2); context.fill();
  }
  context.globalAlpha = 1;
  // Coral light remains visible above the edge vignette, including in a small
  // contact sheet. The stair itself still occupies its real reachable cell.
  const exitBeacon = cellCenter(maze, layout, maze.exit);
  context.save();
  context.shadowColor = '#ffae91'; context.shadowBlur = 16;
  roundedBox(context, exitBeacon.x - 34, exitBeacon.y + size * 0.31, 68, 21, 5, '#ffc0a2', '#ffddba');
  context.textAlign = 'center'; context.font = '900 12px system-ui'; context.fillStyle = '#3d2930';
  context.fillText('EXIT ↑', exitBeacon.x, exitBeacon.y + size * 0.31 + 15);
  context.restore();
  const vignette = context.createRadialGradient(481, 390, 170, 481, 390, 540);
  vignette.addColorStop(0, '#02101b00'); vignette.addColorStop(1, '#02101b48');
  context.fillStyle = vignette; context.fillRect(30, 137, 901, 504);
  context.restore();
  context.textAlign = 'left';
  context.font = '600 10px system-ui'; context.fillStyle = '#a4c2c2';
  context.fillText('THE DROWNED ARCHIVE', 46, 157);
  context.textAlign = 'right'; context.fillStyle = '#a5bcb9';
  context.fillText(`${maze.width} × ${maze.height}  /  VAULT ${String(state.level + 1).padStart(2, '0')}`, 913, 157);
}

function drawWaterEngraving(context, state, layout) {
  context.strokeStyle = '#8dcacb0c'; context.lineWidth = 1;
  for (let i = 0; i < 13; i++) {
    const x = 50 + (i * 83 + state.seed % 53) % 851, y = 190 + (i * 67) % 410;
    context.beginPath(); context.ellipse(x, y, 27 + i % 3 * 12, 7, -0.18, 0, Math.PI * 2); context.stroke();
  }
  context.strokeStyle = '#8dcacb2d';
  for (const [x, y] of [[45, 173], [915, 173], [45, 624], [915, 624]]) {
    context.beginPath(); context.moveTo(x - 6, y); context.lineTo(x + 6, y); context.moveTo(x, y - 6); context.lineTo(x, y + 6); context.stroke();
  }
}

function drawTrail(context, state, layout) {
  context.save(); context.setLineDash([2, 7]); context.lineWidth = 2; context.strokeStyle = '#efcf8670';
  context.beginPath();
  state.trail.concat(state.cell).forEach((cell, index) => {
    const p = cellCenter(state.maze, layout, cell);
    if (index === 0) context.moveTo(p.x, p.y); else context.lineTo(p.x, p.y);
  });
  context.stroke(); context.restore();
}

function drawCompassThread(context, state, layout) {
  context.save(); context.strokeStyle = '#f2ce7e'; context.lineWidth = 3;
  context.shadowColor = '#f3cb75'; context.shadowBlur = 12;
  context.setLineDash([6, 6]); context.lineDashOffset = -state.animation * 16;
  context.beginPath();
  state.pulsePath.forEach((cell, i) => {
    const p = cellCenter(state.maze, layout, cell);
    if (i) context.lineTo(p.x, p.y); else context.moveTo(p.x, p.y);
  });
  context.stroke(); context.restore();
}

function drawSeal(context, state, layout) {
  const a = cellCenter(state.maze, layout, state.maze.gate.a), b = cellCenter(state.maze, layout, state.maze.gate.b);
  const x = (a.x + b.x) / 2, y = (a.y + b.y) / 2, vertical = a.x !== b.x, span = layout.cell * 0.3;
  context.save(); context.translate(x, y); if (!vertical) context.rotate(Math.PI / 2);
  context.strokeStyle = state.gateOpen ? '#d4b87966' : '#f5c575'; context.lineWidth = 4;
  context.shadowColor = '#e9b46f'; context.shadowBlur = state.gateOpen ? 0 : 9;
  for (let i = -1; i <= 1; i++) {
    context.beginPath(); context.moveTo(i * 5, -span); context.lineTo(i * 5, state.gateOpen ? -span * 0.45 : span); context.stroke();
  }
  if (!state.gateOpen) {
    roundedBox(context, -8, -7, 16, 14, 3, '#e7b96e');
    context.fillStyle = '#684e2f'; context.beginPath(); context.arc(0, -1, 2.2, 0, Math.PI * 2); context.fill(); context.fillRect(-1, 0, 2, 4);
  }
  context.restore();
}

function drawSluiceBridge(context, state, layout) {
  const bridge = state.maze.bridge;
  if (!bridge) return;
  const a = cellCenter(state.maze, layout, bridge.a), b = cellCenter(state.maze, layout, bridge.b);
  context.save(); context.translate((a.x + b.x) / 2, (a.y + b.y) / 2);
  if (a.y !== b.y) context.rotate(Math.PI / 2);
  context.strokeStyle = state.bridgeOpen ? '#9df4d9' : '#4ba4a4'; context.lineWidth = 3;
  context.setLineDash(state.bridgeOpen ? [] : [3, 3]);
  for (let y = -11; y <= 11; y += 11) {
    context.beginPath(); context.moveTo(-layout.cell * 0.3, y); context.lineTo(layout.cell * 0.3, y); context.stroke();
  }
  context.restore();
}

function drawWheel(context, point, state, size) {
  context.save(); context.translate(point.x, point.y);
  context.strokeStyle = '#83e0cf'; context.lineWidth = 3;
  context.shadowColor = '#63dbcc'; context.shadowBlur = 9;
  const radius = Math.min(10, size * 0.19);
  context.beginPath(); context.arc(0, 0, radius, 0, Math.PI * 2); context.stroke();
  context.rotate(state.bridgeOpen ? 0.8 : 0);
  for (let i = 0; i < 4; i++) { context.rotate(Math.PI / 2); context.beginPath(); context.moveTo(0, 0); context.lineTo(0, -radius - 3); context.stroke(); }
  context.restore();
}

function drawPearl(context, point, state, index) {
  const bob = Math.sin(state.animation * 2 + index) * 2;
  context.save(); context.translate(point.x, point.y + bob);
  context.shadowColor = '#a9ffe4'; context.shadowBlur = 15;
  context.fillStyle = '#b3efdb'; context.beginPath();
  context.moveTo(0, -8); context.lineTo(6, 0); context.lineTo(0, 8); context.lineTo(-6, 0); context.closePath(); context.fill();
  context.fillStyle = '#effff0'; context.beginPath(); context.arc(-1, -2, 2.2, 0, Math.PI * 2); context.fill();
  context.restore();
}

function drawBrassKey(context, point, state, size) {
  context.save(); context.translate(point.x, point.y); context.rotate(-0.35);
  context.shadowColor = '#f8cc72'; context.shadowBlur = 16;
  context.strokeStyle = '#ffd783'; context.lineWidth = 3.5;
  context.beginPath(); context.arc(-6, -4, 5, 0, Math.PI * 2); context.moveTo(-2, 0); context.lineTo(9, 11); context.lineTo(13, 7); context.moveTo(5, 7); context.lineTo(9, 3); context.stroke();
  context.restore();
  context.textAlign = 'center'; context.font = '700 8px system-ui'; context.fillStyle = '#f4d18a'; context.fillText('KEY', point.x, point.y + size * 0.34);
}

function drawExit(context, point, state, size) {
  const radius = size * 0.7;
  const halo = context.createRadialGradient(point.x, point.y, 2, point.x, point.y, radius);
  halo.addColorStop(0, '#ffb39b60'); halo.addColorStop(1, '#ff907a00');
  context.fillStyle = halo; context.fillRect(point.x - radius, point.y - radius, radius * 2, radius * 2);
  const scale = Math.min(1, size / 56);
  context.save(); context.translate(point.x, point.y - 3); context.scale(scale, scale);
  context.fillStyle = '#071a23'; context.strokeStyle = '#ffc0a2'; context.lineWidth = 4;
  context.shadowColor = '#ff927d'; context.shadowBlur = 18 + Math.sin(state.animation * 3) * 4;
  context.beginPath(); context.moveTo(-15, 17); context.lineTo(-15, -5); context.bezierCurveTo(-15, -27, 15, -27, 15, -5); context.lineTo(15, 17); context.closePath(); context.fill(); context.stroke();
  context.shadowBlur = 0;
  for (let i = 0; i < 4; i++) { context.fillStyle = `rgba(255,192,162,${0.3 + i * 0.13})`; context.fillRect(-11 + i, 12 - i * 5, 22 - i * 2, 3); }
  context.strokeStyle = '#ffe0b9'; context.lineWidth = 2;
  context.beginPath(); context.moveTo(0, 0); context.lineTo(0, -13); context.moveTo(-4, -9); context.lineTo(0, -13); context.lineTo(4, -9); context.stroke();
  context.restore();
  roundedBox(context, point.x - 24, point.y + size * 0.31, 48, 17, 5, '#ffb59b');
  context.fillStyle = '#33262b'; context.font = '900 10px system-ui'; context.textAlign = 'center'; context.fillText('EXIT ↑', point.x, point.y + size * 0.31 + 12);
}

function drawKeeper(context, enemy, state, layout) {
  const a = cellCenter(state.maze, layout, enemy.cell), next = enemy.path[(Math.floor(enemy.phase) + 1) % enemy.path.length];
  const b = cellCenter(state.maze, layout, next), fraction = enemy.phase % 1;
  const x = a.x + (b.x - a.x) * fraction, y = a.y + (b.y - a.y) * fraction;
  context.save(); context.translate(x, y);
  context.fillStyle = '#ff8c7b15'; context.beginPath(); context.arc(0, 0, layout.cell * 0.4, 0, Math.PI * 2); context.fill();
  context.shadowColor = '#f37272'; context.shadowBlur = 13;
  context.fillStyle = '#ca6869'; context.beginPath(); context.moveTo(0, -14); context.lineTo(14, -3); context.lineTo(9, 14); context.lineTo(0, 9); context.lineTo(-9, 14); context.lineTo(-14, -3); context.closePath(); context.fill();
  roundedBox(context, -9, -6, 18, 10, 4, '#422638');
  context.fillStyle = '#ffe1b1'; context.fillRect(-5, -3, 3, 3); context.fillRect(3, -3, 3, 3);
  context.restore();
}

function drawCartographer(context, state, layout) {
  let point = cellCenter(state.maze, layout, state.cell);
  if (state.tween) {
    const from = cellCenter(state.maze, layout, state.tween.from), t = Math.min(1, state.tween.progress);
    point = { x: from.x + (point.x - from.x) * t, y: from.y + (point.y - from.y) * t };
  }
  if (state.bump > 0) { const nudge = Math.sin(state.bump / 0.18 * Math.PI) * 4; point.x += state.bumpDirection.x * nudge; point.y += state.bumpDirection.y * nudge; }
  const halo = context.createRadialGradient(point.x + 12, point.y - 4, 0, point.x, point.y, layout.cell * 1.9);
  halo.addColorStop(0, '#ffe4a32e'); halo.addColorStop(0.42, '#eac27412'); halo.addColorStop(1, '#eac27400');
  context.fillStyle = halo; context.fillRect(point.x - layout.cell * 2, point.y - layout.cell * 2, layout.cell * 4, layout.cell * 4);
  context.save(); context.translate(point.x, point.y); context.scale(Math.min(1.08, layout.cell / 49), Math.min(1.08, layout.cell / 49));
  if (state.invulnerable > 0) context.globalAlpha = 0.55 + Math.sin(state.animation * 20) * 0.2;
  context.fillStyle = '#020f2180'; context.beginPath(); context.ellipse(0, 13, 13, 5, 0, 0, Math.PI * 2); context.fill();
  context.strokeStyle = '#f9d99387'; context.lineWidth = 1;
  context.beginPath(); context.ellipse(0, 13, 17, 7, 0, 0, Math.PI * 2); context.stroke();
  context.fillStyle = '#edd08b'; context.beginPath(); context.moveTo(0, -8); context.quadraticCurveTo(10, -1, 13, 13); context.quadraticCurveTo(1, 18, -12, 12); context.quadraticCurveTo(-8, -2, 0, -8); context.fill();
  context.fillStyle = '#bb834b'; context.beginPath(); context.moveTo(-2, -2); context.lineTo(-7, 12); context.lineTo(1, 10); context.closePath(); context.fill();
  context.fillStyle = '#f3da98'; context.beginPath(); context.arc(0, -8, 10, 0, Math.PI * 2); context.fill();
  roundedBox(context, -6, -11, 13, 9, 5, '#24343a');
  context.fillStyle = '#fbe8b5'; context.fillRect(2, -8, 2, 2);
  context.strokeStyle = '#f5d395'; context.lineWidth = 3; context.beginPath(); context.moveTo(8, 2); context.lineTo(16, 0); context.stroke();
  context.strokeStyle = '#a5804f'; context.lineWidth = 1.5; context.strokeRect(14, -6, 7, 11);
  context.shadowColor = '#ffe5a0'; context.shadowBlur = 17; context.fillStyle = '#fff0b5'; context.fillRect(16, -4, 3, 7);
  context.restore();
  context.font = '800 8px system-ui'; context.textAlign = 'center'; context.fillStyle = '#ffe2a0'; context.fillText('YOU', point.x, point.y - Math.min(27, layout.cell * 0.47));
}
