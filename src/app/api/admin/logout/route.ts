import { NextResponse, type NextRequest } from "next/server";
import {
  ADMIN_SESSION_COOKIE_NAME,
  getAdminCookieOptions,
  getAdminSession,
} from "@/lib/auth/admin-session";
import { validateSameOriginRequest } from "@/lib/auth/csrf";
import { revokeSessionJti } from "@/lib/auth/session-revocation";

export async function POST(request: NextRequest) {
  const csrf = validateSameOriginRequest(request);
  if (!csrf.ok) {
    return NextResponse.json(
      { error: csrf.reason ?? "Forbidden" },
      { status: 403 }
    );
  }

  const session = await getAdminSession();
  if (session) {
    await revokeSessionJti(session.jti, session.exp);
  }

  const response = NextResponse.json({ success: true });
  response.cookies.set(
    ADMIN_SESSION_COOKIE_NAME,
    "",
    getAdminCookieOptions(0)
  );
  return response;
}
