// The rules of the hunt, with no drawing and no browser in it: guessing,
// combo scoring, hints, the clock, and winning or running out of time.
// main.js feeds it clicks and seconds; render.js reads what it holds.

import { DIFFICULTIES, SCORE } from './config.js';

export function createGame(level, difficultyId = 'classic') {
  const difficulty = DIFFICULTIES[difficultyId] ?? DIFFICULTIES.classic;
  const seconds = Math.round(level.seconds * difficulty.timeScale);
  return {
    level,
    difficulty,
    status: 'playing', // 'playing' | 'won' | 'lost'
    found: new Set(),
    foundAt: new Map(),
    misses: [],
    hintsLeft: difficulty.hints,
    hint: null,
    score: 0,
    combo: 0,
    bestCombo: 0,
    lastFindAt: -Infinity,
    guesses: 0,
    mistakes: 0,
    elapsed: 0,
    timeLeft: seconds,
    totalSeconds: seconds,
    timeBonus: 0,
  };
}

export function remainingCount(game) {
  return game.level.differences.length - game.found.size;
}

export function unfoundDifferences(game) {
  return game.level.differences.filter((diff) => !game.found.has(diff.id));
}

/**
 * Judge a guess at panel coordinates (x, y). Either picture may be clicked;
 * the coordinates mean the same spot on both. Returns what happened so the
 * caller can play a sound, show a toast, and announce it.
 */
export function guess(game, x, y) {
  if (game.status !== 'playing') return { result: 'over' };
  const tolerance = game.difficulty.tolerance;
  let nearest = null;
  let nearestDistance = Infinity;
  for (const diff of game.level.differences) {
    const distance = Math.hypot(x - diff.x, y - diff.y);
    if (distance <= diff.r * tolerance && distance < nearestDistance) {
      nearest = diff;
      nearestDistance = distance;
    }
  }
  if (nearest && game.found.has(nearest.id)) {
    return { result: 'already', diff: nearest };
  }
  game.guesses += 1;
  if (!nearest) {
    game.mistakes += 1;
    game.combo = 0;
    game.score = Math.max(0, game.score - game.difficulty.missPenaltyScore);
    game.timeLeft = Math.max(0, game.timeLeft - game.difficulty.missPenaltySeconds);
    game.misses.push({ x, y, at: game.elapsed });
    if (game.timeLeft <= 0) game.status = 'lost';
    return { result: 'miss', penaltySeconds: game.difficulty.missPenaltySeconds };
  }
  const chained = game.elapsed - game.lastFindAt <= SCORE.comboWindowSeconds;
  game.combo = chained ? game.combo + 1 : 1;
  game.bestCombo = Math.max(game.bestCombo, game.combo);
  game.lastFindAt = game.elapsed;
  const points = Math.round(
    (SCORE.perFind + SCORE.comboStep * (game.combo - 1)) * game.difficulty.scoreScale,
  );
  game.score += points;
  game.found.add(nearest.id);
  game.foundAt.set(nearest.id, game.elapsed);
  if (game.hint && game.hint.id === nearest.id) game.hint = null;
  if (remainingCount(game) === 0) {
    game.status = 'won';
    game.timeBonus = Math.floor(game.timeLeft) * SCORE.timeBonusPerSecond * game.difficulty.scoreScale;
    game.score += game.timeBonus;
  }
  return { result: 'found', diff: nearest, points, combo: game.combo };
}

/** Spend a hint: a ring pulses around one unfound difference for a few seconds. */
export function useHint(game, random = Math.random) {
  if (game.status !== 'playing' || game.hintsLeft <= 0) return null;
  const unfound = unfoundDifferences(game);
  if (unfound.length === 0) return null;
  const diff = unfound[Math.floor(random() * unfound.length) % unfound.length];
  game.hintsLeft -= 1;
  game.score = Math.max(0, game.score - SCORE.hintCost);
  game.hint = { id: diff.id, x: diff.x, y: diff.y, expiresAt: game.elapsed + 2.8 };
  return game.hint;
}

/** Advance the clock; returns 'timeout' on the step the time runs out. */
export function tick(game, dtSeconds) {
  if (game.status !== 'playing') return null;
  game.elapsed += dtSeconds;
  game.timeLeft = Math.max(0, game.timeLeft - dtSeconds);
  if (game.hint && game.elapsed > game.hint.expiresAt) game.hint = null;
  game.misses = game.misses.filter((miss) => game.elapsed - miss.at < 0.9);
  if (game.timeLeft <= 0) {
    game.status = 'lost';
    return 'timeout';
  }
  return null;
}

export function accuracy(game) {
  return game.guesses === 0 ? 1 : (game.guesses - game.mistakes) / game.guesses;
}

/** One to three stars for a win: finishing, finishing cleanly, finishing fast. */
export function starsEarned(game) {
  if (game.status !== 'won') return 0;
  let stars = 1;
  if (accuracy(game) >= 0.7) stars += 1;
  if (game.timeLeft >= game.totalSeconds * 0.25) stars += 1;
  return stars;
}

export function formatClock(seconds) {
  const whole = Math.max(0, Math.ceil(seconds));
  const minutes = Math.floor(whole / 60);
  const rest = whole % 60;
  return `${minutes}:${String(rest).padStart(2, '0')}`;
}
