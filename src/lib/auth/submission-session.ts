import { cookies } from "next/headers";
import { isSessionJtiRevoked } from "@/lib/auth/session-revocation";

export const SUBMISSION_SESSION_COOKIE_NAME = "cloudathon_submit_session";
const SUBMISSION_SESSION_TTL_SECONDS = 30 * 60; // 30 minutes

export interface SubmissionSessionPayload {
  teamId: string;
  teamName: string;
  projectTitle: string;
  role: "team";
  jti: string;
  iat: number;
  exp: number;
}

function getSigningSecret(): string {
  const secret =
    process.env.SUBMISSION_SESSION_SECRET?.trim() ||
    process.env.ADMIN_SESSION_SECRET?.trim();
  if (!secret || secret.length < 32) {
    throw new Error(
      "SUBMISSION_SESSION_SECRET or ADMIN_SESSION_SECRET (>= 32 chars) must be configured."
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
  return crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

export async function createSubmissionSessionToken(params: {
  teamId: string;
  teamName: string;
  projectTitle: string;
}): Promise<string> {
  const secret = getSigningSecret();
  const nowSeconds = Math.floor(Date.now() / 1000);
  const payload: SubmissionSessionPayload = {
    teamId: params.teamId,
    teamName: params.teamName,
    projectTitle: params.projectTitle,
    role: "team",
    jti: crypto.randomUUID(),
    iat: nowSeconds,
    exp: nowSeconds + SUBMISSION_SESSION_TTL_SECONDS,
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

export async function verifySubmissionSessionToken(
  token: string | undefined | null
): Promise<SubmissionSessionPayload | null> {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [payloadSegment, signatureSegment] = parts;
  if (!payloadSegment || !signatureSegment) return null;

  let secret: string;
  try {
    secret = getSigningSecret();
  } catch {
    return null;
  }

  const signatureBytes = fromBase64Url(signatureSegment);
  if (!signatureBytes) return null;

  const encoder = new TextEncoder();
  const key = await importHmacKey(secret);
  const valid = await crypto.subtle.verify(
    "HMAC",
    key,
    signatureBytes,
    encoder.encode(payloadSegment)
  );
  if (!valid) return null;

  const payloadBytes = fromBase64Url(payloadSegment);
  if (!payloadBytes) return null;

  try {
    const decoded = JSON.parse(
      new TextDecoder().decode(payloadBytes)
    ) as SubmissionSessionPayload;
    const nowSeconds = Math.floor(Date.now() / 1000);

    if (
      decoded.role !== "team" ||
      !decoded.teamId ||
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

export async function getSubmissionSession(): Promise<SubmissionSessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SUBMISSION_SESSION_COOKIE_NAME)?.value;
  return verifySubmissionSessionToken(token);
}

export function getSubmissionCookieOptions(
  maxAgeSeconds = SUBMISSION_SESSION_TTL_SECONDS
) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: maxAgeSeconds,
  };
}
