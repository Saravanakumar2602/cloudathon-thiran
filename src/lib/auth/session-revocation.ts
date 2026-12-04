const globalForRevocation = globalThis as typeof globalThis & {
  __cloudathonRevokedJtis?: Map<string, number>;
};

const revokedJtis =
  globalForRevocation.__cloudathonRevokedJtis ??
  (globalForRevocation.__cloudathonRevokedJtis = new Map<string, number>());

function getUpstashConfig(): { url: string; token: string } | null {
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!url || !token) return null;
  return { url: url.replace(/\/+$/, ""), token };
}

function pruneExpiredRevocations(nowSeconds: number) {
  if (revokedJtis.size < 500) return;
  for (const [jti, exp] of revokedJtis.entries()) {
    if (exp <= nowSeconds) {
      revokedJtis.delete(jti);
    }
  }
}

export async function revokeSessionJti(
  jti: string,
  expSeconds: number
): Promise<void> {
  const nowSeconds = Math.floor(Date.now() / 1000);
  const ttlSeconds = Math.max(1, expSeconds - nowSeconds);

  pruneExpiredRevocations(nowSeconds);
  revokedJtis.set(jti, expSeconds);

  const upstash = getUpstashConfig();
  if (upstash) {
    try {
      await fetch(
        `${upstash.url}/set/${encodeURIComponent(
          `revoked_jti:${jti}`
        )}/1/EX/${ttlSeconds}`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${upstash.token}` },
        }
      );
    } catch {
      // Fall back to local revocation map without blocking logout
    }
  }
}

export async function isSessionJtiRevoked(jti: string): Promise<boolean> {
  const nowSeconds = Math.floor(Date.now() / 1000);
  const localExp = revokedJtis.get(jti);
  if (localExp !== undefined) {
    if (localExp > nowSeconds) return true;
    revokedJtis.delete(jti);
  }

  const upstash = getUpstashConfig();
  if (upstash) {
    try {
      const res = await fetch(
        `${upstash.url}/get/${encodeURIComponent(`revoked_jti:${jti}`)}`,
        {
          headers: { Authorization: `Bearer ${upstash.token}` },
          cache: "no-store",
        }
      );
      if (res.ok) {
        const data = (await res.json()) as { result?: string | null };
        return data.result !== null && data.result !== undefined;
      }
    } catch {
      // Fail open on transient Redis lookup failure while signature + exp still hold
    }
  }

  return false;
}
