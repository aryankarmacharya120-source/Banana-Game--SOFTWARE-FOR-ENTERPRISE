import test from 'node:test';
import assert from 'node:assert/strict';
import { BASE_POINTS, MAX_STREAK_BONUS, pointsFor } from '../src/game/rules.js';

test('first correct answer earns the base points only', () => {
  assert.equal(pointsFor(1), BASE_POINTS);
});

test('each further answer in a row adds 2 points', () => {
  assert.deepEqual([2, 3, 4].map(pointsFor), [12, 14, 16]);
});

test('the streak bonus is capped', () => {
  assert.equal(pointsFor(6), BASE_POINTS + MAX_STREAK_BONUS);
  assert.equal(pointsFor(50), BASE_POINTS + MAX_STREAK_BONUS);
});
