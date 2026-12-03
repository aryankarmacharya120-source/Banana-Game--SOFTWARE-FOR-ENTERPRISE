import test from 'node:test';
import assert from 'node:assert/strict';
import { hasCredentialShape, validateRegistration } from '../src/auth/validators.js';

const ok = { username: 'banana_01', password: 'correct horse' };

test('a valid sign-up passes', () => {
  assert.equal(validateRegistration(ok), null);
});

test('missing or empty fields are rejected', () => {
  assert.match(validateRegistration({}), /required/);
  assert.match(validateRegistration({ username: 'abc', password: '' }), /required/);
  assert.match(validateRegistration(undefined), /required/);
});

test('NoSQL-injection style objects are rejected, not passed to the database', () => {
  assert.equal(hasCredentialShape({ username: { $ne: null }, password: 'x' }), false);
  assert.match(validateRegistration({ username: { $ne: null }, password: 'password123' }), /required/);
  assert.match(validateRegistration({ username: 'abc', password: ['a', 'b'] }), /required/);
});

test('username rules: 3-16 letters, numbers or underscore', () => {
  for (const bad of ['ab', 'a'.repeat(17), 'has space', 'semi;colon', 'émile']) {
    assert.match(validateRegistration({ ...ok, username: bad }), /Username must be/, bad);
  }
});

test('password rules: at least 8 characters, at most 72 bytes', () => {
  assert.match(validateRegistration({ ...ok, password: '1234567' }), /at least 8/);
  assert.match(validateRegistration({ ...ok, password: 'x'.repeat(73) }), /at most 72/);
  assert.equal(validateRegistration({ ...ok, password: 'x'.repeat(72) }), null);
});
