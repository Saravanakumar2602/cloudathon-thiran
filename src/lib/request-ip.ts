import type { NextRequest } from "next/server";

const IP_FORMAT_REGEX = /^[0-9a-fA-F:.]{3,45}$/;

function sanitizeIp(raw: string | null | undefined): string | null {
  const trimmed = raw?.trim();
  if (!trimmed || !IP_FORMAT_REGEX.test(trimmed)) return null;
  return trimmed;
}

/**
 * Extracts a client IP without trusting arbitrary client-supplied x-forwarded-for headers.
 * Set TRUST_PROXY_HEADERS="true" only when deployed behind a trusted reverse proxy
 * that strips/overwrites forwarding headers.
 */
export function getTrustedClientIp(request: NextRequest): string {
  const trustProxy = process.env.TRUST_PROXY_HEADERS === "true";

  if (trustProxy) {
    const edgeIp =
      sanitizeIp(request.headers.get("cf-connecting-ip")) ??
      sanitizeIp(request.headers.get("x-real-ip"));
    if (edgeIp) return edgeIp;

    const forwarded = request.headers.get("x-forwarded-for");
    if (forwarded) {
      const hops = forwarded
        .split(",")
        .map((part) => sanitizeIp(part))
        .filter((ip): ip is string => ip !== null);
      if (hops.length > 0) {
        return hops[hops.length - 1];
      }
    }
  }

  return sanitizeIp(request.headers.get("x-real-ip")) ?? "direct-client";
}
