import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { verifyAdminCredentials } from "@/lib/auth/admin-credentials";
import {
  ADMIN_SESSION_COOKIE_NAME,
  AdminAuthConfigError,
  createAdminSessionToken,
  getAdminCookieOptions,
} from "@/lib/auth/admin-session";
import { validateSameOriginRequest } from "@/lib/auth/csrf";
import { checkRateLimit } from "@/lib/rate-limit";
import { getTrustedClientIp } from "@/lib/request-ip";

const loginSchema = z.object({
  username: z.string().trim().min(1, "Username is required."),
  password: z.string().min(1, "Password is required."),
});

export async function POST(request: NextRequest) {
  const csrf = validateSameOriginRequest(request);
  if (!csrf.ok) {
    return NextResponse.json(
      { error: csrf.reason ?? "Forbidden" },
      { status: 403 }
    );
  }

  const clientIp = getTrustedClientIp(request);
  const rateLimit = await checkRateLimit(
    `admin-login:${clientIp}`,
    10,
    15 * 60 * 1000
  );

  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "Too many login attempts. Please wait and try again." },
      {
        status: 429,
        headers: { "Retry-After": String(rateLimit.retryAfterSeconds) },
      }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request payload." },
      { status: 400 }
    );
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Username and password are required." },
      { status: 400 }
    );
  }

  try {
    const valid = await verifyAdminCredentials(
      parsed.data.username,
      parsed.data.password
    );

    if (!valid) {
      return NextResponse.json(
        { error: "Invalid username or password." },
        { status: 401 }
      );
    }

    const token = await createAdminSessionToken(parsed.data.username.trim());
    const response = NextResponse.json({
      success: true,
      username: parsed.data.username.trim(),
    });

    response.cookies.set(
      ADMIN_SESSION_COOKIE_NAME,
      token,
      getAdminCookieOptions()
    );

    return response;
  } catch (error) {
    if (error instanceof AdminAuthConfigError) {
      console.error("[AdminAuth] Configuration error:", error.message);
      return NextResponse.json(
        { error: "Admin authentication is not configured on the server." },
        { status: 503 }
      );
    }

    console.error(
      "[AdminAuth] Unexpected login error:",
      error instanceof Error ? error.message : "Unknown error"
    );
    return NextResponse.json(
      { error: "Unable to sign in right now." },
      { status: 500 }
    );
  }
}
