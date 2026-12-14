import { getValidatedClientIp } from './ipUtils.js';

export class InMemoryRateLimitStore {
  constructor() {
    this.hits = new Map();
  }

  async increment(key, windowMs) {
    const now = Date.now();
    const record = this.hits.get(key);

    if (!record || record.resetTime <= now) {
      const newRecord = { count: 1, resetTime: now + windowMs };
      this.hits.set(key, newRecord);
      this._cleanup(now);
      return { count: 1, resetTime: newRecord.resetTime };
    }

    record.count += 1;
    return { count: record.count, resetTime: record.resetTime };
  }

  _cleanup(now) {
    if (this.hits.size > 1000) {
      for (const [k, v] of this.hits.entries()) {
        if (v.resetTime <= now) {
          this.hits.delete(k);
        }
      }
    }
  }
}

export class RateLimiter {
  constructor({ maxRequests = 10, windowMs = 60000, store = new InMemoryRateLimitStore() } = {}) {
    this.maxRequests = maxRequests;
    this.windowMs = windowMs;
    this.store = store;
  }

  getClientIp(req) {
    return getValidatedClientIp(req) || req.socket?.remoteAddress || '127.0.0.1';
  }

  async check(req, customKey = '') {
    const ip = this.getClientIp(req);
    const key = customKey ? `rl:${customKey}:${ip}` : `rl:${ip}`;
    const { count, resetTime } = await this.store.increment(key, this.windowMs);

    const remaining = Math.max(0, this.maxRequests - count);
    const success = count <= this.maxRequests;

    return {
      success,
      limit: this.maxRequests,
      remaining,
      resetTime,
      ip,
    };
  }
}

export const publicApiLimiter = new RateLimiter({ maxRequests: 30, windowMs: 60000 });
export const leadSubmissionLimiter = new RateLimiter({ maxRequests: 8, windowMs: 60000 });
export const chatbotLimiter = new RateLimiter({ maxRequests: 15, windowMs: 60000 });
