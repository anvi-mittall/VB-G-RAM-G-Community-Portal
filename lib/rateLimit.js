// Small in-memory rate limiter (no extra dependency). Good for a single-server demo.
export function createRateLimiter({ windowMs = 15 * 60 * 1000, max = 10, onLimit, now = () => Date.now() } = {}) {
  const hits = new Map();
  const check = (key) => {
    const t = now();
    const entry = hits.get(key);
    if (!entry || t - entry.start >= windowMs) {
      hits.set(key, { start: t, count: 1 });
      return { allowed: true, remaining: max - 1, retryAfterMs: 0 };
    }
    entry.count += 1;
    if (entry.count > max) return { allowed: false, remaining: 0, retryAfterMs: windowMs - (t - entry.start) };
    return { allowed: true, remaining: max - entry.count, retryAfterMs: 0 };
  };
  const middleware = (req, res, next) => {
    const result = check(req.ip || req.socket?.remoteAddress || 'unknown');
    if (result.allowed) return next();
    res.set('Retry-After', String(Math.ceil(result.retryAfterMs / 1000)));
    if (onLimit) return onLimit(req, res, result.retryAfterMs);
    return res.status(429).send('Too many attempts. Please try again later.');
  };
  middleware.check = check;
  const sweep = setInterval(() => { const t = now(); for (const [k, v] of hits) if (t - v.start >= windowMs) hits.delete(k); }, windowMs);
  sweep.unref?.();
  return middleware;
}
