import { NextResponse, type NextRequest } from "next/server";
import { validateSameOriginRequest } from "@/lib/auth/csrf";
import { revokeSessionJti } from "@/lib/auth/session-revocation";
import {
  SUBMISSION_SESSION_COOKIE_NAME,
  getSubmissionCookieOptions,
  getSubmissionSession,
} from "@/lib/auth/submission-session";

export async function POST(request: NextRequest) {
  const csrf = validateSameOriginRequest(request);
  if (!csrf.ok) {
    return NextResponse.json(
      { error: csrf.reason ?? "Forbidden" },
      { status: 403 }
    );
  }

  const session = await getSubmissionSession();
  if (session) {
    await revokeSessionJti(session.jti, session.exp);
  }

  const response = NextResponse.json({ success: true });
  response.cookies.set(
    SUBMISSION_SESSION_COOKIE_NAME,
    "",
    getSubmissionCookieOptions(0)
  );
  return response;
}
