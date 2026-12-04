interface RateLimitBucket {
  count: number;
  resetAt: number;
}

const globalForRateLimit = globalThis as typeof globalThis & {
  __cloudathonRateLimitBuckets?: Map<string, RateLimitBucket>;
};

const buckets =
  globalForRateLimit.__cloudathonRateLimitBuckets ??
  (globalForRateLimit.__cloudathonRateLimitBuckets = new Map<
    string,
    RateLimitBucket
  >());

export interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds: number;
}

function getUpstashConfig(): { url: string; token: string } | null {
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!url || !token) return null;
  return { url: url.replace(/\/+$/, ""), token };
}

function checkInMemoryRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): RateLimitResult {
  const now = Date.now();

  if (buckets.size > 1000) {
    for (const [entryKey, entry] of buckets.entries()) {
      if (entry.resetAt <= now) {
        buckets.delete(entryKey);
      }
    }
  }

  const current = buckets.get(key);
  if (!current || current.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (current.count >= maxRequests) {
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((current.resetAt - now) / 1000)
    );
    return { allowed: false, retryAfterSeconds };
  }

  current.count += 1;
  return { allowed: true, retryAfterSeconds: 0 };
}

/**
 * Shared rate limiter: uses Upstash Redis REST API when UPSTASH_REDIS_REST_URL
 * and UPSTASH_REDIS_REST_TOKEN are configured, otherwise falls back to a bounded
 * in-memory window limiter for local/single-instance deployments.
 */
export async function checkRateLimit(
  key: string,
  maxRequests = 10,
  windowMs = 10 * 60 * 1000
): Promise<RateLimitResult> {
  const upstash = getUpstashConfig();
  if (!upstash) {
    return checkInMemoryRateLimit(key, maxRequests, windowMs);
  }

  const windowSeconds = Math.max(1, Math.ceil(windowMs / 1000));
  const redisKey = `rl:${key}`;

  try {
    const pipelineRes = await fetch(`${upstash.url}/pipeline`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${upstash.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify([
        ["INCR", redisKey],
        ["TTL", redisKey],
      ]),
      cache: "no-store",
    });

    if (!pipelineRes.ok) {
      return checkInMemoryRateLimit(key, maxRequests, windowMs);
    }

    const results = (await pipelineRes.json()) as Array<{ result?: number }>;
    const count = Number(results[0]?.result ?? 1);
    let ttl = Number(results[1]?.result ?? -1);

    if (ttl < 0) {
      await fetch(
        `${upstash.url}/expire/${encodeURIComponent(redisKey)}/${windowSeconds}`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${upstash.token}` },
        }
      );
      ttl = windowSeconds;
    }

    if (count > maxRequests) {
      return {
        allowed: false,
        retryAfterSeconds: Math.max(1, ttl),
      };
    }

    return { allowed: true, retryAfterSeconds: 0 };
  } catch {
    return checkInMemoryRateLimit(key, maxRequests, windowMs);
  }
}
