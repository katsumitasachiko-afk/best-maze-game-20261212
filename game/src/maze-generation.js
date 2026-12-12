import { findPath, reachableCells, gridNeighbors } from './pathfinding.js';

export function seededRandom(seed) {
  let value = seed >>> 0;
  return () => {
    value += 0x6d2b79f5;
    let mixed = Math.imul(value ^ value >>> 15, 1 | value);
    mixed ^= mixed + Math.imul(mixed ^ mixed >>> 7, 61 | mixed);
    return ((mixed ^ mixed >>> 14) >>> 0) / 4294967296;
  };
}

export function generateSolvableVault(config, seed) {
  const random = seededRandom(seed);
  const { width, height } = config;
  const cells = Array.from({ length: width * height }, () => []);
  const maze = { width, height, cells, start: width * (height - 1), exit: width - 1, seed };
  const link = (a, b) => { cells[a].push(b); cells[b].push(a); };
  const seen = new Set([maze.start]), stack = [maze.start];
  while (stack.length) {
    const cell = stack[stack.length - 1];
    const choices = gridNeighbors(cell, width, height).filter(n => !seen.has(n));
    if (!choices.length) { stack.pop(); continue; }
    const next = choices[Math.floor(random() * choices.length)];
    link(cell, next);
    seen.add(next);
    stack.push(next);
  }
  const terminalChambers = cells.map((edges, cell) => edges.length === 1 && cell !== maze.start ? cell : -1).filter(cell => cell >= 0);
  const easternChambers = terminalChambers.filter(cell => cell % width >= Math.floor(width * 0.55));
  const exitCandidates = easternChambers.length ? easternChambers : terminalChambers;
  maze.exit = exitCandidates.sort((a, b) => findPath(maze, maze.start, b).length - findPath(maze, maze.start, a).length)[0];
  const spine = findPath(maze, maze.start, maze.exit);
  const cut = Math.max(3, Math.floor(spine.length * 0.63));
  maze.gate = { a: spine[cut - 1], b: spine[cut] };
  const beforeGate = reachableCells(maze, maze.start);
  // Braid inside each side of the seal: no loop can silently bypass the key.
  for (let cell = 0; cell < cells.length; cell++) {
    if (cell === maze.exit) continue;
    if (random() > 0.13) continue;
    const choices = gridNeighbors(cell, width, height).filter(n => n !== maze.exit && !cells[cell].includes(n) && beforeGate.has(n) === beforeGate.has(cell));
    if (choices.length) link(cell, choices[Math.floor(random() * choices.length)]);
  }
  const startSide = [...beforeGate].filter(n => n !== maze.start && n !== maze.gate.a);
  startSide.sort((a, b) => {
    const score = n => findPath(maze, maze.start, n).length + (cells[n].length === 1 ? 12 : 0) - (spine.includes(n) ? 9 : 0);
    return score(b) - score(a);
  });
  maze.key = startSide[0];
  const shortcutCandidates = [];
  for (const a of startSide) {
    for (const b of gridNeighbors(a, width, height)) {
      if (b <= a || !beforeGate.has(b) || cells[a].includes(b)) continue;
      shortcutCandidates.push({ a, b, saved: findPath(maze, a, b).length - 2 });
    }
  }
  shortcutCandidates.sort((a, b) => b.saved - a.saved);
  maze.bridge = shortcutCandidates[0] || null;
  const switchCandidates = startSide.filter(n => n !== maze.key && (!maze.bridge || n !== maze.bridge.a && n !== maze.bridge.b));
  switchCandidates.sort((a, b) => Math.abs(findPath(maze, maze.start, a).length - spine.length * 0.3) - Math.abs(findPath(maze, maze.start, b).length - spine.length * 0.3));
  maze.switch = switchCandidates[0] ?? maze.start;
  const reserved = new Set([maze.start, maze.exit, maze.key, maze.switch, maze.gate.a, maze.gate.b]);
  const treasureCells = cells.map((_, n) => n).filter(n => !reserved.has(n));
  treasureCells.sort((a, b) => (cells[b].length === 1 ? 1 : 0) - (cells[a].length === 1 ? 1 : 0) ||
    findPath(maze, maze.start, b, { ignoreLocks: true }).length - findPath(maze, maze.start, a, { ignoreLocks: true }).length);
  maze.pearls = [];
  for (const n of treasureCells) {
    if (maze.pearls.length >= config.pearls) break;
    if (maze.pearls.every(other => Math.abs(n % width - other % width) + Math.abs(Math.floor(n / width) - Math.floor(other / width)) > 2)) maze.pearls.push(n);
  }
  for (const n of treasureCells) if (maze.pearls.length < config.pearls && !maze.pearls.includes(n)) maze.pearls.push(n);
  maze.hazards = treasureCells.filter(n => cells[n].length === 1 && !maze.pearls.includes(n)).slice(0, config.traps);
  if (maze.hazards.length < config.traps) maze.hazards.push(...maze.pearls.slice(0, config.traps - maze.hazards.length));
  maze.patrols = [];
  const patrolSpots = cells.map((_, n) => n).filter(n => !reserved.has(n) && !beforeGate.has(n));
  for (let i = 0; i < config.enemies; i++) {
    const origin = patrolSpots[Math.floor((i + 1) * patrolSpots.length / (config.enemies + 1))] ?? spine[spine.length - 4];
    const area = [...reachableCells(maze, origin)].filter(n => n !== maze.exit);
    const target = area.sort((a, b) => Math.abs(findPath(maze, origin, a).length - (5 + i)) - Math.abs(findPath(maze, origin, b).length - (5 + i)))[0];
    const there = findPath(maze, origin, target);
    maze.patrols.push([...there, ...there.slice(1, -1).reverse()]);
  }
  maze.solutionSteps = findPath(maze, maze.start, maze.key).length - 1 + findPath(maze, maze.key, maze.exit, { hasKey: true }).length - 1;
  maze.parSteps = Math.ceil(maze.solutionSteps * 1.32 + config.pearls * 5);
  maze.validation = validateVault(maze);
  if (!maze.validation.valid) throw new Error('Vault generation failed its route checks.');
  return maze;
}

export function validateVault(maze) {
  const keyReachable = findPath(maze, maze.start, maze.key).length > 0;
  const exitWithKey = findPath(maze, maze.key, maze.exit, { hasKey: true }).length > 0;
  const sealRequired = findPath(maze, maze.start, maze.exit).length === 0;
  const connected = reachableCells(maze, maze.start, { ignoreLocks: true }).size === maze.cells.length;
  const exitTerminal = maze.cells[maze.exit].length === 1;
  const detoursAccessible = reachableCells(maze, maze.start, { ignoreLocks: true, blockedCell: maze.exit }).size === maze.cells.length - 1;
  return { valid: keyReachable && exitWithKey && sealRequired && connected && exitTerminal && detoursAccessible,
    keyReachable, exitWithKey, sealRequired, connected, exitTerminal, detoursAccessible };
}
