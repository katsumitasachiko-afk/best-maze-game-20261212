export function connectedCells(maze, cell, options = {}) {
  const candidates = [...maze.cells[cell]];
  if (options.bridgeOpen && maze.bridge) {
    if (maze.bridge.a === cell) candidates.push(maze.bridge.b);
    if (maze.bridge.b === cell) candidates.push(maze.bridge.a);
  }
  return candidates.filter(next => next !== options.blockedCell && (options.ignoreLocks || options.gateOpen || options.hasKey ||
    !maze.gate || !((maze.gate.a === cell && maze.gate.b === next) || (maze.gate.b === cell && maze.gate.a === next))));
}

export function findPath(maze, start, goal, options = {}) {
  if (start === goal) return [start];
  const previous = new Int32Array(maze.cells.length).fill(-1);
  previous[start] = start;
  const queue = [start];
  for (let cursor = 0; cursor < queue.length; cursor++) {
    const cell = queue[cursor];
    for (const next of connectedCells(maze, cell, options)) {
      if (previous[next] !== -1) continue;
      previous[next] = cell;
      if (next === goal) {
        const path = [goal];
        while (path[path.length - 1] !== start) path.push(previous[path[path.length - 1]]);
        return path.reverse();
      }
      queue.push(next);
    }
  }
  return [];
}

export function reachableCells(maze, start, options = {}) {
  const found = new Set([start]);
  const queue = [start];
  for (let cursor = 0; cursor < queue.length; cursor++) {
    for (const next of connectedCells(maze, queue[cursor], options)) {
      if (found.has(next)) continue;
      found.add(next);
      queue.push(next);
    }
  }
  return found;
}

export function gridNeighbors(cell, width, height) {
  const x = cell % width, y = Math.floor(cell / width);
  return [y > 0 ? cell - width : -1, x < width - 1 ? cell + 1 : -1,
    y < height - 1 ? cell + width : -1, x > 0 ? cell - 1 : -1].filter(n => n >= 0);
}

export function cellPoint(cell, width) {
  return { x: cell % width, y: Math.floor(cell / width) };
}
