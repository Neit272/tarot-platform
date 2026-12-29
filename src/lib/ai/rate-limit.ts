export interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds: number;
}

export function createSlidingWindowLimiter(options?: {
  windowMs?: number;
  maxRequests?: number;
}) {
  const windowMs = options?.windowMs ?? 60_000;
  const maxRequests = options?.maxRequests ?? 20;
  const buckets = new Map<string, number[]>();

  return {
    check(key: string, now: number = Date.now()): RateLimitResult {
      const normalizedKey = key || 'anonymous';
      const active = (buckets.get(normalizedKey) ?? []).filter((ts) => now - ts < windowMs);

      if (active.length >= maxRequests) {
        const oldest = active[0];
        const retryAfterSeconds = Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1000));
        buckets.set(normalizedKey, active);
        return { allowed: false, retryAfterSeconds };
      }

      active.push(now);
      buckets.set(normalizedKey, active);
      return { allowed: true, retryAfterSeconds: 0 };
    },
    reset() {
      buckets.clear();
    },
  };
}

export function extractClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  return request.headers.get('x-real-ip')?.trim() || 'unknown';
}
