import test from 'node:test';
import assert from 'node:assert/strict';
import { createAvatarService, fallbackSvg, sanitizeSeed } from '../src/services/avatarService.js';

const svgResponse = (body = '<svg xmlns="http://www.w3.org/2000/svg"></svg>', ok = true, status = 200) => async () => ({
  ok,
  status,
  text: async () => body,
});

test('sanitizeSeed strips unsafe characters, caps the length and is never empty', () => {
  assert.equal(sanitizeSeed('bob<script>'), 'bobscript');
  assert.equal(sanitizeSeed('a'.repeat(100)).length, 40);
  assert.equal(sanitizeSeed('!!!'), 'guest');
  assert.equal(sanitizeSeed(undefined), 'guest');
});

test('fetches from DiceBear once, then serves from the cache', async () => {
  let calls = 0;
  const service = createAvatarService({ fetchImpl: async (...a) => { calls++; return svgResponse()(...a); } });
  assert.equal((await service.getSvg('alice')).source, 'dicebear');
  assert.equal((await service.getSvg('alice')).source, 'cache');
  assert.equal(calls, 1);
});

test('falls back to a local SVG when the service is down, errors, or returns non-SVG', async () => {
  const cases = [
    async () => { throw new Error('ECONNRESET'); },
    svgResponse('', false, 503),
    svgResponse('<html>captive portal</html>'),
  ];
  for (const fetchImpl of cases) {
    const result = await createAvatarService({ fetchImpl }).getSvg('bob');
    assert.equal(result.source, 'fallback');
    assert.equal(result.svg, fallbackSvg('bob'));
  }
});

test('the cache is bounded and evicts the oldest entry', async () => {
  const service = createAvatarService({ fetchImpl: svgResponse(), maxEntries: 3 });
  for (const seed of ['a', 'b', 'c', 'd', 'e']) await service.getSvg(seed);
  assert.equal(service.size(), 3);
  assert.equal((await service.getSvg('a')).source, 'dicebear'); // evicted earlier, fetched again
});

test('a fallback is not cached, so the real avatar appears once the service recovers', async () => {
  let up = false;
  const service = createAvatarService({ fetchImpl: async () => (up ? svgResponse()() : Promise.reject(new Error('down'))) });
  assert.equal((await service.getSvg('carol')).source, 'fallback');
  up = true;
  assert.equal((await service.getSvg('carol')).source, 'dicebear');
});
