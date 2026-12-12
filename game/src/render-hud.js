import { VAULTS } from './levels.js';
import { roundedBox, cellCenter } from './render-maze.js';

export function drawInterface(context, state) {
  state.buttons = [];
  context.textBaseline = 'alphabetic'; context.textAlign = 'left';
  context.fillStyle = '#f1dfb5'; context.font = '800 37px Georgia, serif';
  context.fillText('TIDEGLASS', 31, 47);
  context.font = '600 10px system-ui'; context.fillStyle = '#96b7b8';
  spacedText(context, 'THE DROWNED ARCHIVE', 33, 66, 2.1);
  context.strokeStyle = '#3d5e64'; context.lineWidth = 1;
  context.beginPath(); context.moveTo(324, 25); context.lineTo(324, 65); context.stroke();
  context.font = '600 11px system-ui'; context.fillStyle = '#92b3b4';
  context.fillText(`VAULT ${String(state.level + 1).padStart(2, '0')} / 06`, 345, 31);
  context.font = '700 17px Georgia, serif'; context.fillStyle = '#e5e8d8';
  context.fillText(state.config.name, 345, 56);
  metric(context, 'TIDE IN', formatTime(state.remaining), 667, 30, state.remaining < 30 ? '#ff9d87' : '#f3d69b');
  metric(context, 'STEPS', String(state.steps).padStart(3, '0'), 807, 30, '#d6e9df');
  metric(context, 'PEARLS', `${state.pearls.size}/${state.maze.pearls.length}`, 936, 30, '#b3e9d1');
  button(context, state, 1069, 25, 79, 36, 'VAULTS', 'levels');
  button(context, state, 1157, 25, 39, 36, state.muted ? '♪̸' : '♪', 'mute');
  button(context, state, 1203, 25, 47, 36, 'Ⅱ', 'pause');
  roundedBox(context, 28, 85, 1224, 38, 8, '#19363d', '#36555b');
  context.textAlign = 'left';
  context.fillStyle = state.hasKey ? '#a5dfc9' : '#e9c67f'; context.font = '800 11px system-ui';
  context.fillText('OBJECTIVE', 45, 109);
  context.fillStyle = '#e2e8d9'; context.font = '500 14px system-ui';
  const objective = state.status === 'finished' ? 'Vault charted. The archive remembers your way home.' :
    state.hasKey ? 'Carry your memories to the glowing coral EXIT.' : 'Recover the brass key. Open the seal. Reach the coral EXIT.';
  context.fillText(objective, 134, 109);
  context.fillStyle = '#91b2b1'; context.textAlign = 'right'; context.font = '600 11px system-ui';
  context.fillText(`PAR ${formatTime(state.config.parTime)}  /  ${state.maze.parSteps} STEPS`, 1233, 109);
  drawChartPanel(context, state);
  drawLegend(context);
  const message = state.noticeTime > 0 ? state.notice : state.config.subtitle;
  roundedBox(context, 28, 654, 1224, 33, 7, '#152e35');
  context.textAlign = 'left'; context.fillStyle = state.pulseTime > 0 ? '#f4d696' : '#c8d7c7'; context.font = '600 12px system-ui';
  context.fillText('◆', 44, 676); context.fillText(message, 65, 676);
  context.font = '500 10px system-ui'; context.fillStyle = '#85a3a8';
  context.fillText('WASD / ↑↓←→  MOVE     •     CLICK A PASSAGE  WALK     •     SPACE  COMPASS     •     E  SLUICE', 32, 707);
  context.textAlign = 'right'; context.fillText('R  RETRY     P / ESC  PAUSE     M  SOUND     H  HELP', 1248, 707);
  if (state.status === 'finished') drawFinishPanel(context, state);
  if (state.status === 'failed') drawFailurePanel(context, state);
  if (state.overlay) drawOverlay(context, state);
  if (state.alarm > 0) {
    context.strokeStyle = `rgba(248,112,100,${state.alarm * 0.45})`; context.lineWidth = 12; context.strokeRect(5, 5, 1270, 710);
  }
}

export function formatTime(seconds) {
  const rounded = Math.max(0, Math.ceil(seconds));
  return `${String(Math.floor(rounded / 60)).padStart(2, '0')}:${String(rounded % 60).padStart(2, '0')}`;
}

function spacedText(context, text, x, y, spacing) {
  for (const character of text) { context.fillText(character, x, y); x += context.measureText(character).width + spacing; }
}

function metric(context, label, value, x, y, color) {
  context.textAlign = 'left'; context.font = '700 9px system-ui'; context.fillStyle = '#91b2b3';
  spacedText(context, label, x, y - 6, 1.2);
  context.font = '700 30px ui-monospace, monospace'; context.fillStyle = color;
  context.fillText(value, x - 1, y + 29);
}

function button(context, state, x, y, width, height, label, action, active = false) {
  roundedBox(context, x, y, width, height, 7, active ? '#eac987' : '#254149', active ? '#f1da9f' : '#4c6970');
  context.fillStyle = active ? '#253337' : '#d4dfcf'; context.font = '750 11px system-ui';
  context.textAlign = 'center'; context.fillText(label, x + width / 2, y + height / 2 + 4);
  state.buttons.push({ x, y, width, height, action });
}

function drawChartPanel(context, state) {
  const x = 952;
  roundedBox(context, x, 135, 300, 508, 14, '#102b33', '#35545d');
  context.textAlign = 'left'; context.fillStyle = '#ebd8ad'; context.font = '700 18px Georgia, serif'; context.fillText('Your living chart', x + 20, 166);
  const percent = Math.round(state.explored.size / state.maze.cells.length * 100);
  context.textAlign = 'right'; context.fillStyle = '#a4dbc8'; context.font = '800 15px ui-monospace, monospace'; context.fillText(`${percent}%`, 1231, 166);
  context.textAlign = 'left'; context.font = '500 10px system-ui'; context.fillStyle = '#98b7b7';
  context.fillText('Every footstep brings the archive into focus.', x + 20, 185);
  const box = { x: x + 19, y: 200, width: 262, height: 164 };
  roundedBox(context, box.x, box.y, box.width, box.height, 7, '#081c26', '#284952');
  const maze = state.maze, size = Math.min((box.width - 24) / maze.width, (box.height - 22) / maze.height);
  const left = box.x + (box.width - maze.width * size) / 2, top = box.y + (box.height - maze.height * size) / 2;
  for (let cell = 0; cell < maze.cells.length; cell++) {
    const px = left + cell % maze.width * size, py = top + Math.floor(cell / maze.width) * size;
    const explored = state.explored.has(cell);
    context.fillStyle = explored ? '#76baaa' : '#17303c'; context.fillRect(px + 1.2, py + 1.2, size - 2.4, size - 2.4);
    if (explored) {
      context.strokeStyle = '#8ac7b5'; context.lineWidth = Math.max(1, size * 0.3);
      for (const other of maze.cells[cell]) if (state.explored.has(other)) {
        context.beginPath(); context.moveTo(px + size / 2, py + size / 2);
        context.lineTo(left + other % maze.width * size + size / 2, top + Math.floor(other / maze.width) * size + size / 2); context.stroke();
      }
    }
  }
  const mark = (cell, color, radius) => {
    context.fillStyle = color; context.beginPath(); context.arc(left + (cell % maze.width + 0.5) * size, top + (Math.floor(cell / maze.width) + 0.5) * size, radius, 0, Math.PI * 2); context.fill();
  };
  mark(maze.exit, '#ffb59b', 4); if (!state.hasKey) mark(maze.key, '#eac575', 3.2);
  mark(state.cell, '#fff0b8', 4);
  context.textAlign = 'left'; context.font = '600 10px system-ui'; context.fillStyle = '#a9d8c6'; context.fillText('■ CHARTED', 975, 384);
  context.fillStyle = '#74909a'; context.fillText('■ UNKNOWN', 1068, 384); context.fillStyle = '#ffb59b'; context.fillText('● EXIT', 1171, 384);
  context.strokeStyle = '#38535b'; context.lineWidth = 1; context.beginPath(); context.moveTo(974, 399); context.lineTo(1231, 399); context.stroke();
  context.fillStyle = '#a3bdbb'; context.font = '700 10px system-ui'; spacedText(context, 'CARTOGRAPHER’S KIT', 974, 419, 1.2);
  button(context, state, 973, 433, 259, 45, state.pulseTime > 0 ? `COMPASS PULSE  ·  ${state.pulseTime.toFixed(1)}s` : `SPACE   COMPASS  ·  ${state.pulses} CHARGES`, 'pulse', state.pulseTime > 0);
  context.fillStyle = '#9ab4b5'; context.font = '500 10px system-ui'; context.textAlign = 'left'; context.fillText('A golden thread to your next objective.', 984, 495);
  button(context, state, 973, 507, 259, 39, state.bridgeOpen ? 'E   SLUICE OPEN  ·  SHORTCUT ACTIVE' : 'E   TURN SLUICE WHEEL', 'sluice', state.bridgeOpen);
  context.textAlign = 'left'; context.font = '650 11px system-ui'; context.fillStyle = state.hasKey ? '#e5c47d' : '#9ab3b4';
  context.fillText(state.hasKey ? '◆ BRASS KEY CARRIED' : '◇ BRASS KEY NOT YET FOUND', 977, 570);
  context.fillStyle = state.gateOpen ? '#a5dcc8' : '#b2c0b6'; context.fillText(state.gateOpen ? 'SEAL OPEN   /   ESCAPE AVAILABLE' : 'KEY OPENS THE BRASS SEAL', 977, 589);
  const best = state.progress.best[state.level];
  context.font = '500 10px system-ui'; context.fillStyle = '#8faeae';
  context.fillText(best ? `BEST  ${'★'.repeat(best.stars)}  ${formatTime(best.elapsed)} / ${best.steps} steps` : 'A blank page. Make this vault your own.', 977, 619);
}

function drawLegend(context) {
  const items = [['#f0cb82', '◆ YOU'], ['#b3efdb', '◆ MEMORY'], ['#83e0cf', '⊕ SLUICE'], ['#eebc70', '▥ SEAL'], ['#ed9a87', '⌁ DANGER'], ['#ffb59b', '↟ EXIT']];
  context.textAlign = 'left'; context.font = '700 9px system-ui';
  items.forEach(([color, label], index) => { context.fillStyle = color; context.fillText(label, 122 + index * 125, 629); });
}

function drawFinishPanel(context, state) {
  const result = state.result, x = 105, y = 232, width = 493;
  context.save(); context.shadowColor = '#020b17bd'; context.shadowBlur = 30;
  roundedBox(context, x, y, width, 337, 16, '#13333cf5', '#cfb578'); context.restore();
  context.textAlign = 'center'; context.fillStyle = '#a7d7bf'; context.font = '750 10px system-ui';
  context.fillText(`VAULT ${String(state.level + 1).padStart(2, '0')} RECOVERED`, x + width / 2, y + 30);
  context.font = '700 37px Georgia, serif'; context.fillStyle = '#f0ddad'; context.fillText('A way home.', x + width / 2, y + 79);
  context.font = '36px Georgia, serif';
  for (let i = 0; i < 3; i++) { context.fillStyle = i < result.stars ? '#f2cf7b' : '#476166'; context.fillText('★', x + width / 2 - 54 + i * 54, y + 127); }
  const columns = [x + 91, x + width / 2, x + width - 91];
  [['TIME', formatTime(result.elapsed)], ['STEPS', String(result.steps)], ['MEMORIES', `${result.pearls}/${state.maze.pearls.length}`]].forEach(([label, value], i) => {
    context.fillStyle = '#94b6b3'; context.font = '700 9px system-ui'; context.fillText(label, columns[i], y + 158);
    context.fillStyle = '#e5e6cb'; context.font = '700 24px ui-monospace, monospace'; context.fillText(value, columns[i], y + 185);
  });
  context.font = '500 10px system-ui'; context.fillStyle = '#abc6ba';
  context.fillText(`${result.timeStar ? '✓' : '○'} TIME PAR    ${result.stepStar ? '✓' : '○'} STEP PAR    ${result.pearlStar ? '✓' : '○'} ALL MEMORIES`, x + width / 2, y + 214);
  button(context, state, x + 46, y + 239, width - 92, 44, state.level === 5 ? 'THE ARCHIVE IS YOURS  →  SAIL AGAIN' : `NEXT VAULT  →  ${VAULTS[state.level + 1].name.toUpperCase()}`, 'next', true);
  context.font = '500 10px system-ui'; context.fillStyle = '#88aaa8'; context.textAlign = 'center'; context.fillText('A page recovered. A path remembered.', x + width / 2, y + 313);
}

function drawFailurePanel(context, state) {
  roundedBox(context, 194, 245, 570, 285, 16, '#172e39f5', '#c78e7d');
  context.textAlign = 'center'; context.fillStyle = '#efa992'; context.font = '700 11px system-ui'; context.fillText('THE TIDE HAS CAUGHT UP', 479, 283);
  context.fillStyle = '#eee0c1'; context.font = '700 35px Georgia, serif'; context.fillText('Leave a better trail.', 479, 332);
  context.font = '500 14px system-ui'; context.fillStyle = '#b5ccc5'; context.fillText(`${state.steps} steps taken. ${state.pearls.size} memories carried. The vault waits.`, 479, 372);
  button(context, state, 260, 408, 438, 46, 'R   RELIGHT YOUR LAMP  →  TRY AGAIN', 'restart', true);
  context.textAlign = 'center'; context.font = '500 11px system-ui'; context.fillStyle = '#92b2b2'; context.fillText('Tip: the compass points to the key before it points home.', 479, 492);
}

function drawOverlay(context, state) {
  // Keep the run's map, counters and escape visible beyond the reading panel.
  roundedBox(context, 131, 190, 700, 418, 16, '#102d36fa', '#6d8b86');
  context.textAlign = 'center'; context.fillStyle = '#efdbb0'; context.font = '700 32px Georgia, serif';
  context.fillText(state.overlay === 'levels' ? 'Six pages beneath the sea.' : state.overlay === 'help' ? 'The cartographer’s field guide' : 'Hold the tide.', 481, 237);
  if (state.overlay === 'levels') {
    VAULTS.forEach((vault, i) => {
      const x = 159 + i % 2 * 327, y = 261 + Math.floor(i / 2) * 88;
      const best = state.progress.best[i];
      button(context, state, x, y, 313, 70, `${String(i + 1).padStart(2, '0')}   ${vault.name}`, `level:${i}`, i === state.level);
      context.textAlign = 'center'; context.fillStyle = i === state.level ? '#596456' : '#91afa9'; context.font = '500 9px system-ui';
      context.fillText(`${vault.width} × ${vault.height}  ·  ${best ? '★'.repeat(best.stars) + '  ' + formatTime(best.elapsed) : 'UNCHARTED'}`, x + 156, y + 54);
    });
    button(context, state, 160, 544, 312, 39, 'CONTINUE LAST EXPEDITION', 'continue');
    button(context, state, 488, 544, 312, 39, 'RETURN TO THIS VAULT', 'resume');
  } else if (state.overlay === 'help') {
    const rows = [
      ['MOVE', 'Hold WASD or arrows. Click a passage to walk there.'],
      ['FIND THE KEY', 'The brass seal opens when you carry its matching key.'],
      ['CHANGE THE ROUTE', 'Reach a turquoise wheel; E opens a shorter sluice.'],
      ['READ THE TIDE', 'Space spends a compass charge: a route glows for 5s.'],
      ['TAKE THE DETOUR?', 'Pearls earn a star. Sinking tiles cost 6 seconds.'],
      ['WATCH THE KEEPERS', 'A keeper costs 12s and sends you to your last lamp.'],
      ['EARN THREE STARS', 'Beat time par, beat step par, and recover every pearl.'],
    ];
    rows.forEach(([title, description], i) => {
      context.textAlign = 'left'; context.fillStyle = '#e4c78b'; context.font = '750 10px system-ui'; context.fillText(title, 160, 277 + i * 35);
      context.fillStyle = '#c0d2c6'; context.font = '500 12px system-ui'; context.fillText(description, 318, 277 + i * 35);
    });
    button(context, state, 258, 548, 446, 37, 'H / ESC   BACK TO YOUR EXPEDITION', 'resume', true);
  } else {
    context.fillStyle = '#b5ccc4'; context.font = '500 16px system-ui'; context.fillText('Your lamp is safe. The countdown is resting.', 481, 285);
    button(context, state, 260, 321, 442, 47, 'P / ESC   RETURN TO THE WATERWAYS', 'resume', true);
    button(context, state, 260, 386, 442, 42, 'R   RESTART THIS VAULT', 'restart');
    button(context, state, 260, 446, 442, 42, 'CHOOSE ANOTHER VAULT', 'levels');
    button(context, state, 260, 506, 442, 42, 'H   READ THE FIELD GUIDE', 'help');
  }
}
