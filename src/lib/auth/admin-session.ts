import { cookies } from "next/headers";
import { isSessionJtiRevoked } from "@/lib/auth/session-revocation";

export const ADMIN_SESSION_COOKIE_NAME = "cloudathon_admin_session";
const SESSION_TTL_SECONDS = 8 * 60 * 60; // 8 hours

export interface AdminSessionPayload {
  sub: string;
  role: "admin";
  jti: string;
  iat: number;
  exp: number;
}

export class AdminAuthConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AdminAuthConfigError";
  }
}

function getSessionSecret(): string {
  const secret = process.env.ADMIN_SESSION_SECRET?.trim();
  if (!secret || secret.length < 32) {
    throw new AdminAuthConfigError(
      "ADMIN_SESSION_SECRET must be configured with at least 32 characters."
    );
  }
  return secret;
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(value: string): Uint8Array<ArrayBuffer> | null {
  try {
    const padded = value.replace(/-/g, "+").replace(/_/g, "/");
    const padLength = (4 - (padded.length % 4)) % 4;
    const base64 = padded + "=".repeat(padLength);
    const binary = atob(base64);
    const bytes = new Uint8Array(new ArrayBuffer(binary.length));
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

async function importHmacKey(secret: string): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  return crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

export async function createAdminSessionToken(username: string): Promise<string> {
  const secret = getSessionSecret();
  const nowSeconds = Math.floor(Date.now() / 1000);
  const payload: AdminSessionPayload = {
    sub: username,
    role: "admin",
    jti: crypto.randomUUID(),
    iat: nowSeconds,
    exp: nowSeconds + SESSION_TTL_SECONDS,
  };

  const encoder = new TextEncoder();
  const payloadSegment = toBase64Url(encoder.encode(JSON.stringify(payload)));
  const key = await importHmacKey(secret);
  const signatureBuffer = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(payloadSegment)
  );
  const signatureSegment = toBase64Url(new Uint8Array(signatureBuffer));

  return `${payloadSegment}.${signatureSegment}`;
}

export async function verifyAdminSessionToken(
  token: string | undefined | null
): Promise<AdminSessionPayload | null> {
  if (!token) return null;

  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [payloadSegment, signatureSegment] = parts;
  if (!payloadSegment || !signatureSegment) return null;

  let secret: string;
  try {
    secret = getSessionSecret();
  } catch {
    return null;
  }

  const signatureBytes = fromBase64Url(signatureSegment);
  if (!signatureBytes) return null;

  const encoder = new TextEncoder();
  const key = await importHmacKey(secret);
  const validSignature = await crypto.subtle.verify(
    "HMAC",
    key,
    signatureBytes,
    encoder.encode(payloadSegment)
  );

  if (!validSignature) return null;

  const payloadBytes = fromBase64Url(payloadSegment);
  if (!payloadBytes) return null;

  try {
    const decoded = JSON.parse(
      new TextDecoder().decode(payloadBytes)
    ) as AdminSessionPayload;

    const nowSeconds = Math.floor(Date.now() / 1000);
    if (
      decoded.role !== "admin" ||
      !decoded.sub ||
      !decoded.jti ||
      typeof decoded.exp !== "number" ||
      decoded.exp <= nowSeconds
    ) {
      return null;
    }

    if (await isSessionJtiRevoked(decoded.jti)) {
      return null;
    }

    return decoded;
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<AdminSessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE_NAME)?.value;
  return verifyAdminSessionToken(token);
}

export function getAdminCookieOptions(maxAgeSeconds = SESSION_TTL_SECONDS) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: maxAgeSeconds,
  };
}
