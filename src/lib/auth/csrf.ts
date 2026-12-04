import type { NextRequest } from "next/server";

export interface CsrfValidationResult {
  ok: boolean;
  origin?: string;
  reason?: string;
}

function parseOrigin(rawUrl: string | null): string | null {
  if (!rawUrl) return null;
  try {
    return new URL(rawUrl).origin;
  } catch {
    return null;
  }
}

function getAllowedOrigins(request: NextRequest): Set<string> {
  const allowed = new Set<string>();

  const configured =
    process.env.APP_ORIGIN?.trim() || process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (configured) {
    for (const candidate of configured.split(",")) {
      const origin = parseOrigin(candidate.trim());
      if (origin) allowed.add(origin);
    }
  }

  // Fallback to same-host origin in local development or when APP_ORIGIN is unset
  if (allowed.size === 0 || process.env.NODE_ENV !== "production") {
    const host = request.headers.get("host")?.trim();
    if (host) {
      const proto =
        process.env.NODE_ENV === "production"
          ? "https:"
          : request.nextUrl.protocol || "http:";
      const derived = parseOrigin(`${proto}//${host}`);
      if (derived) allowed.add(derived);
    }
    if (request.nextUrl.origin && request.nextUrl.origin !== "null") {
      allowed.add(request.nextUrl.origin);
    }
  }

  return allowed;
}

/**
 * Validates Origin (or Referer fallback) on cookie-authenticated mutating routes.
 */
export function validateSameOriginRequest(
  request: NextRequest
): CsrfValidationResult {
  const originHeader = request.headers.get("origin");
  const refererHeader = request.headers.get("referer");

  const requestOrigin =
    parseOrigin(originHeader) ?? parseOrigin(refererHeader);

  if (!requestOrigin) {
    return {
      ok: false,
      reason: "Forbidden: missing request origin.",
    };
  }

  const allowedOrigins = getAllowedOrigins(request);
  if (!allowedOrigins.has(requestOrigin)) {
    return {
      ok: false,
      reason: "Forbidden: invalid request origin.",
    };
  }

  return { ok: true, origin: requestOrigin };
}
