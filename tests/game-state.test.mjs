// Rule tests for Twin Lanterns. Run with: node --test tests/
import assert from 'node:assert/strict';
import test from 'node:test';

import { PANEL } from '../game/src/config.js';
import { LEVELS } from '../game/src/levels.js';
import {
  accuracy, createGame, formatClock, guess, remainingCount, starsEarned, tick, useHint,
} from '../game/src/game-state.js';

test('every scene has unique, in-panel differences', () => {
  assert.equal(LEVELS.length, 3);
  for (const level of LEVELS) {
    const ids = new Set(level.differences.map((diff) => diff.id));
    assert.equal(ids.size, level.differences.length, `${level.id} ids unique`);
    assert.ok(level.differences.length >= 8);
    for (const diff of level.differences) {
      assert.ok(diff.x > 0 && diff.x < PANEL.width, `${diff.id} x in panel`);
      assert.ok(diff.y > 0 && diff.y < PANEL.height, `${diff.id} y in panel`);
      assert.ok(diff.r >= 28 && diff.r <= 42, `${diff.id} radius fair`);
      assert.ok(diff.label.length > 8, `${diff.id} labelled`);
    }
    // No two differences overlap so much that one click could mean both.
    for (let i = 0; i < level.differences.length; i += 1) {
      for (let j = i + 1; j < level.differences.length; j += 1) {
        const a = level.differences[i];
        const b = level.differences[j];
        assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > 52, `${a.id} clear of ${b.id}`);
      }
    }
  }
});

test('a correct guess marks the difference and counts down the remainder', () => {
  const game = createGame(LEVELS[0], 'classic');
  const diff = LEVELS[0].differences[0];
  assert.equal(remainingCount(game), 8);
  const outcome = guess(game, diff.x + 5, diff.y - 5);
  assert.equal(outcome.result, 'found');
  assert.equal(outcome.points, 100);
  assert.equal(remainingCount(game), 7);
  assert.equal(game.score, 100);
  // Guessing the same spot again is not a mistake.
  assert.equal(guess(game, diff.x, diff.y).result, 'already');
  assert.equal(game.mistakes, 0);
});

test('quick finds chain a combo; slow finds do not', () => {
  const game = createGame(LEVELS[0], 'classic');
  const [a, b, c] = LEVELS[0].differences;
  guess(game, a.x, a.y);
  tick(game, 3);
  const chained = guess(game, b.x, b.y);
  assert.equal(chained.combo, 2);
  assert.equal(chained.points, 125);
  tick(game, 20);
  const slow = guess(game, c.x, c.y);
  assert.equal(slow.combo, 1);
  assert.equal(slow.points, 100);
});

test('a miss costs time and score on classic, nothing on relaxed', () => {
  const classic = createGame(LEVELS[0], 'classic');
  const before = classic.timeLeft;
  const outcome = guess(classic, 280, 60);
  assert.equal(outcome.result, 'miss');
  assert.equal(classic.timeLeft, before - 5);
  assert.equal(classic.mistakes, 1);

  const relaxed = createGame(LEVELS[0], 'relaxed');
  const relaxedBefore = relaxed.timeLeft;
  guess(relaxed, 280, 60);
  assert.equal(relaxed.timeLeft, relaxedBefore);
  assert.ok(relaxed.totalSeconds > classic.totalSeconds);
  assert.equal(relaxed.hintsLeft, 5);
});

test('expert tightens the clock and doubles the score', () => {
  const expert = createGame(LEVELS[0], 'expert');
  assert.ok(expert.totalSeconds < LEVELS[0].seconds);
  assert.equal(expert.hintsLeft, 1);
  const diff = LEVELS[0].differences[0];
  assert.equal(guess(expert, diff.x, diff.y).points, 200);
});

test('hints are limited, cost score, and point at something unfound', () => {
  const game = createGame(LEVELS[1], 'classic');
  game.score = 500;
  const hint = useHint(game, () => 0);
  assert.ok(hint);
  assert.ok(!game.found.has(hint.id));
  assert.equal(game.hintsLeft, 2);
  assert.equal(game.score, 440);
  useHint(game, () => 0);
  useHint(game, () => 0);
  assert.equal(useHint(game, () => 0), null);
});

test('finding everything wins, pays a time bonus, and earns stars', () => {
  const game = createGame(LEVELS[2], 'classic');
  for (const diff of LEVELS[2].differences) {
    game.elapsed += 12;
    guess(game, diff.x, diff.y);
  }
  assert.equal(game.status, 'won');
  assert.equal(remainingCount(game), 0);
  assert.ok(game.timeBonus > 0);
  assert.equal(accuracy(game), 1);
  assert.equal(starsEarned(game), 3);
  assert.equal(guess(game, 10, 10).result, 'over');
});

test('the clock running out loses the game', () => {
  const game = createGame(LEVELS[0], 'expert');
  assert.equal(tick(game, game.totalSeconds + 1), 'timeout');
  assert.equal(game.status, 'lost');
  assert.equal(starsEarned(game), 0);
});

test('formatClock renders minutes and padded seconds', () => {
  assert.equal(formatClock(150), '2:30');
  assert.equal(formatClock(61), '1:01');
  assert.equal(formatClock(9.2), '0:10');
  assert.equal(formatClock(0), '0:00');
});
