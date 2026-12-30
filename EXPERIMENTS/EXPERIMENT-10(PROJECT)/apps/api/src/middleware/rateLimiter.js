/**
 * In-Memory Sliding Window Rate Limiter
 * 
 * Provides protection against endpoint abuse without requiring external Redis/DB dependencies.
 */

class RateLimiter {
  constructor(options = {}) {
    this.windowMs = options.windowMs || 60 * 1000; // 1 minute window
    this.max = options.max || 200; // Max requests per window
    this.message = options.message || 'Too many requests from this IP, please try again later.';
    this.hits = new Map();

    // Clean up old window records every 2 minutes
    this.cleanupInterval = setInterval(() => this.cleanup(), 2 * 60 * 1000);
    if (this.cleanupInterval.unref) {
      this.cleanupInterval.unref();
    }
  }

  middleware() {
    return (req, res, next) => {
      // In test or local dev environments with high volume tests, allow higher headroom
      if (process.env.NODE_ENV === 'test') {
        return next();
      }

      const ip = req.ip || req.connection?.remoteAddress || '127.0.0.1';
      const now = Date.now();
      const clientRecord = this.hits.get(ip) || { count: 0, startTime: now };

      if (now - clientRecord.startTime > this.windowMs) {
        // Reset window
        clientRecord.count = 1;
        clientRecord.startTime = now;
      } else {
        clientRecord.count++;
      }

      this.hits.set(ip, clientRecord);

      res.setHeader('X-RateLimit-Limit', this.max);
      res.setHeader('X-RateLimit-Remaining', Math.max(0, this.max - clientRecord.count));

      if (clientRecord.count > this.max) {
        return res.status(429).json({
          success: false,
          error: {
            code: 'RATE_LIMIT_EXCEEDED',
            message: this.message
          }
        });
      }

      next();
    };
  }

  cleanup() {
    const now = Date.now();
    for (const [ip, record] of this.hits.entries()) {
      if (now - record.startTime > this.windowMs * 2) {
        this.hits.delete(ip);
      }
    }
  }
}

// Global API Limiter (300 requests/min)
const apiLimiter = new RateLimiter({
  windowMs: 60 * 1000,
  max: 300,
  message: 'API rate limit exceeded. Please wait a moment.'
});

// Sensitive operations limiter (Upload / PDF Generation: 50 requests/min)
const sensitiveLimiter = new RateLimiter({
  windowMs: 60 * 1000,
  max: 60,
  message: 'Sensitive operation rate limit exceeded. Please wait a moment.'
});

module.exports = {
  RateLimiter,
  apiLimiter: apiLimiter.middleware(),
  sensitiveLimiter: sensitiveLimiter.middleware()
};
