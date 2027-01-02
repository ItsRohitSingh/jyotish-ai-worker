import type { Env } from '../types';
import { getIstResetDate, getIstUsageDate } from './istUsage';

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  limit: number;
  resetDate: string;
}

// Per-isolate fallback used in local dev when KV is not bound.
const memoryCounters = new Map<string, number>();

/**
 * Anonymous daily IP rate limiter using Cloudflare KV (when bound) with an
 * in-memory fallback for local `wrangler dev`.
 * Also exposes a clean hook point for future Razorpay/Stripe credit checks via D1.
 */
export async function checkDailyRateLimit(
  env: Env,
  clientIp: string,
  operation: 'ask' | 'predictions' | 'milan' = 'ask',
): Promise<RateLimitResult> {
  const limit = Math.max(1, Number(env.FREE_DAILY_LIMIT ?? '5') || 5);
  const today = getIstUsageDate();
  const resetDate = getIstResetDate();
  const key = `rl:${operation}:${today}:${clientIp || 'unknown'}`;

  let currentCount = 0;

  if (env.RATE_LIMIT_KV) {
    const raw = await env.RATE_LIMIT_KV.get(key);
    currentCount = raw ? Number(raw) || 0 : 0;
    if (currentCount >= limit) {
      return {
        allowed: false,
        remaining: 0,
        limit,
        resetDate,
      };
    }
    await env.RATE_LIMIT_KV.put(key, String(currentCount + 1), {
      expirationTtl: 60 * 60 * 26,
    });
    currentCount += 1;
  } else {
    currentCount = memoryCounters.get(key) ?? 0;
    if (currentCount >= limit) {
      return {
        allowed: false,
        remaining: 0,
        limit,
        resetDate,
      };
    }
    currentCount += 1;
    memoryCounters.set(key, currentCount);
  }

  return {
    allowed: true,
    remaining: Math.max(0, limit - currentCount),
    limit,
    resetDate,
  };
}
