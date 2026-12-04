import crypto from "node:crypto";
import { AdminAuthConfigError } from "@/lib/auth/admin-session";

const SCRYPT_PREFIX = "scrypt";
const SCRYPT_KEY_LENGTH = 64;

let warnedLegacyPlaintext = false;

function timingSafeEqualStrings(a: string, b: string): boolean {
  const digestA = crypto.createHash("sha256").update(a).digest();
  const digestB = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

function scryptAsync(
  password: string,
  saltHex: string,
  keyLength: number
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    crypto.scrypt(
      password,
      Buffer.from(saltHex, "hex"),
      keyLength,
      { N: 16384, r: 8, p: 1 },
      (err, derivedKey) => {
        if (err) reject(err);
        else resolve(derivedKey);
      }
    );
  });
}

/**
 * Verifies a password against a `scrypt$<saltHex>$<hashHex>` credential hash.
 */
async function verifyScryptHash(
  password: string,
  storedHash: string
): Promise<boolean> {
  const parts = storedHash.split("$");
  if (parts.length !== 3 || parts[0] !== SCRYPT_PREFIX) {
    throw new AdminAuthConfigError(
      "ADMIN_PASSWORD_HASH must use format scrypt$<saltHex>$<hashHex>."
    );
  }

  const [, saltHex, expectedHex] = parts;
  if (!/^[0-9a-f]+$/i.test(saltHex) || !/^[0-9a-f]+$/i.test(expectedHex)) {
    throw new AdminAuthConfigError("ADMIN_PASSWORD_HASH contains invalid hex.");
  }

  const expectedBuffer = Buffer.from(expectedHex, "hex");
  const derived = await scryptAsync(password, saltHex, expectedBuffer.length);
  if (derived.length !== expectedBuffer.length) return false;
  return crypto.timingSafeEqual(derived, expectedBuffer);
}

/**
 * Generates a salted scrypt hash string for ADMIN_PASSWORD_HASH.
 */
export async function hashAdminPassword(password: string): Promise<string> {
  const saltHex = crypto.randomBytes(16).toString("hex");
  const derived = await scryptAsync(password, saltHex, SCRYPT_KEY_LENGTH);
  return `${SCRYPT_PREFIX}$${saltHex}$${derived.toString("hex")}`;
}

/**
 * Verifies admin credentials using scrypt ADMIN_PASSWORD_HASH when configured,
 * with a non-locking migration fallback to legacy ADMIN_PASSWORD.
 */
export async function verifyAdminCredentials(
  username: string,
  password: string
): Promise<boolean> {
  const configuredUsername = process.env.ADMIN_USERNAME?.trim();
  const configuredHash = process.env.ADMIN_PASSWORD_HASH?.trim();
  const legacyPassword = process.env.ADMIN_PASSWORD;

  if (!configuredUsername || (!configuredHash && !legacyPassword)) {
    throw new AdminAuthConfigError(
      "ADMIN_USERNAME and ADMIN_PASSWORD_HASH (or legacy ADMIN_PASSWORD) must be configured."
    );
  }

  const usernameMatches = timingSafeEqualStrings(
    username.trim(),
    configuredUsername
  );

  let passwordMatches = false;
  if (configuredHash) {
    passwordMatches = await verifyScryptHash(password, configuredHash);
  } else if (legacyPassword) {
    if (!warnedLegacyPlaintext) {
      warnedLegacyPlaintext = true;
      console.warn(
        "[AdminAuth] Legacy ADMIN_PASSWORD fallback is active. Migrate to scrypt ADMIN_PASSWORD_HASH."
      );
    }
    passwordMatches = timingSafeEqualStrings(password, legacyPassword);
  }

  return usernameMatches && passwordMatches;
}
