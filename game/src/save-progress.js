import { TIDEGLASS_SAVE_KEY } from './levels.js';

export function readProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(TIDEGLASS_SAVE_KEY) || '{}');
    return { best: saved.best || {}, last: Math.min(5, Math.max(0, Number(saved.last) || 0)), muted: !!saved.muted };
  } catch { return { best: {}, last: 0, muted: false }; }
}

export function storeProgress(progress) {
  try { localStorage.setItem(TIDEGLASS_SAVE_KEY, JSON.stringify(progress)); } catch { /* Private browser storage is optional. */ }
}

export function recordBest(progress, level, result) {
  const previous = progress.best[level];
  if (!previous || result.stars > previous.stars || result.stars === previous.stars && result.elapsed < previous.elapsed) {
    progress.best[level] = { stars: result.stars, elapsed: Math.round(result.elapsed * 10) / 10, steps: result.steps, pearls: result.pearls };
  }
  progress.last = Math.min(5, level + 1);
  storeProgress(progress);
}
