import { AppError } from './errorHandler.js';

/**
 * Creates a lightweight in-memory fixed-window rate limiter per client IP.
 */
export function createRateLimiter({ windowMs = 60_000, maxRequests = 60 } = {}) {
  const hits = new Map();

  const cleanupTimer = setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of hits.entries()) {
      if (now >= entry.resetAt) {
        hits.delete(key);
      }
    }
  }, windowMs);

  cleanupTimer.unref();

  return function rateLimiter(req, res, next) {
    const now = Date.now();
    const clientKey = req.ip || req.socket?.remoteAddress || 'unknown';
    let entry = hits.get(clientKey);

    if (!entry || now >= entry.resetAt) {
      entry = { count: 0, resetAt: now + windowMs };
      hits.set(clientKey, entry);
    }

    entry.count += 1;

    const remaining = Math.max(0, maxRequests - entry.count);
    res.setHeader('X-RateLimit-Limit', String(maxRequests));
    res.setHeader('X-RateLimit-Remaining', String(remaining));

    if (entry.count > maxRequests) {
      const retryAfterSeconds = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSeconds));
      return next(new AppError('Too many requests. Please try again later.', 429));
    }

    return next();
  };
}
