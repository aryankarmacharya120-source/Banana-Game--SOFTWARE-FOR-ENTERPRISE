/**
 * INTEROPERABILITY
 * Avatars come from the third-party DiceBear web service (REST over HTTPS, returns SVG).
 * Our server acts as a proxy so the browser only talks to our origin (no CORS / CSP issues),
 * and we fall back to a locally generated SVG if the external service is unreachable or sends
 * something that is not an SVG.
 */
const DICEBEAR_URL = 'https://api.dicebear.com/9.x/bottts-neutral/svg';

/** Keeps only letters, digits, _ and -, at most 40 characters. Never empty. */
export function sanitizeSeed(raw) {
  return String(raw ?? '').replace(/[^\w-]/g, '').slice(0, 40) || 'guest';
}

export function fallbackSvg(seed) {
  let h = 0;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) % 360;
  const letter = (seed[0] || '?').toUpperCase();
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="hsl(${h},70%,55%)"/><stop offset="1" stop-color="hsl(${(h + 60) % 360},70%,40%)"/>
  </linearGradient></defs>
  <rect width="100" height="100" rx="24" fill="url(#g)"/>
  <text x="50" y="64" font-family="Arial,sans-serif" font-size="46" font-weight="700" fill="#fff" text-anchor="middle">${letter}</text>
</svg>`;
}

/**
 * Creates an avatar source. `fetchImpl` is injectable for tests. The cache is bounded: seeds come
 * from the URL, so an unbounded Map would let anyone grow the server's memory by asking for
 * endless different seeds.
 */
export function createAvatarService({ fetchImpl = fetch, maxEntries = 500, timeoutMs = 3000 } = {}) {
  const cache = new Map();

  const remember = (seed, svg) => {
    if (cache.size >= maxEntries) cache.delete(cache.keys().next().value); // evict the oldest
    cache.set(seed, svg);
  };

  /** Returns { svg, source } where source is 'cache', 'dicebear' or 'fallback'. */
  async function getSvg(rawSeed) {
    const seed = sanitizeSeed(rawSeed);
    if (cache.has(seed)) return { svg: cache.get(seed), source: 'cache' };
    try {
      const res = await fetchImpl(`${DICEBEAR_URL}?seed=${encodeURIComponent(seed)}`, { signal: AbortSignal.timeout(timeoutMs) });
      if (!res.ok) throw new Error(`DiceBear responded ${res.status}`);
      const svg = await res.text();
      // Never forward unexpected third-party content.
      if (!svg.trimStart().startsWith('<svg')) throw new Error('response is not an SVG');
      remember(seed, svg);
      return { svg, source: 'dicebear' };
    } catch {
      return { svg: fallbackSvg(seed), source: 'fallback' };
    }
  }

  return { getSvg, size: () => cache.size };
}

const defaultService = createAvatarService();

export async function getAvatar(req, res) {
  const { svg } = await defaultService.getSvg(req.params.seed);
  res
    .type('image/svg+xml')
    .set('Cache-Control', 'public, max-age=86400')
    // If someone opens the avatar URL directly, this stops any script inside the SVG from running
    // on our origin. (Inside an <img> tag scripts never run anyway.)
    .set('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; sandbox")
    .send(svg);
}
