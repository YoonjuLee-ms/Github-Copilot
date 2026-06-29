type Bucket = {
  count: number;
  resetAt: number;
};

type RateLimitResult = {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
};

const buckets = new Map<string, Bucket>();

function now(): number {
  return Date.now();
}

function getWindowConfig(): { limit: number; windowMs: number } {
  const configuredLimit = Number(process.env.API_RATE_LIMIT_MAX ?? "60");
  const configuredWindowSec = Number(process.env.API_RATE_LIMIT_WINDOW_SEC ?? "60");

  return {
    limit: Number.isFinite(configuredLimit) && configuredLimit > 0 ? configuredLimit : 60,
    windowMs:
      Number.isFinite(configuredWindowSec) && configuredWindowSec > 0
        ? configuredWindowSec * 1000
        : 60_000,
  };
}

export function rateLimit(key: string): RateLimitResult {
  const current = now();
  const { limit, windowMs } = getWindowConfig();
  const existing = buckets.get(key);

  if (!existing || existing.resetAt <= current) {
    buckets.set(key, {
      count: 1,
      resetAt: current + windowMs,
    });

    return {
      allowed: true,
      remaining: Math.max(limit - 1, 0),
      retryAfterSeconds: Math.ceil(windowMs / 1000),
    };
  }

  existing.count += 1;

  if (existing.count > limit) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.ceil((existing.resetAt - current) / 1000),
    };
  }

  return {
    allowed: true,
    remaining: Math.max(limit - existing.count, 0),
    retryAfterSeconds: Math.ceil((existing.resetAt - current) / 1000),
  };
}

export function resolveRateLimitKey(request: Request, actorId?: string): string {
  const forwardedFor = request.headers.get("x-forwarded-for") ?? "unknown";
  const ip = forwardedFor.split(",")[0]?.trim() || "unknown";
  const path = new URL(request.url).pathname;
  const actor = actorId ?? "anonymous";

  return `${ip}:${actor}:${path}`;
}