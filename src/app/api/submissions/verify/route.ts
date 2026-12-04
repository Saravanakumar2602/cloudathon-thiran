import { NextResponse, type NextRequest } from "next/server";
import { validateSameOriginRequest } from "@/lib/auth/csrf";
import {
  SUBMISSION_SESSION_COOKIE_NAME,
  createSubmissionSessionToken,
  getSubmissionCookieOptions,
} from "@/lib/auth/submission-session";
import { GoogleConfigError } from "@/lib/google/config";
import { SheetsPersistenceError } from "@/lib/google/sheets";
import {
  getEffectiveSubmissionRulesConfig,
  getStudentSubmissionByTeamId,
  verifyRegisteredTeamOwnership,
  AmbiguousTeamVerificationError,
} from "@/lib/google/submissions";
import { checkRateLimit } from "@/lib/rate-limit";
import { getTrustedClientIp } from "@/lib/request-ip";
import { teamOwnershipVerificationSchema } from "@/lib/schemas/submission";
import { SubmissionConfigError } from "@/lib/submissions/config";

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
    `submissions-verify:${clientIp}`,
    12,
    15 * 60 * 1000
  );
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "Too many verification attempts. Please wait and try again." },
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

  const parsed = teamOwnershipVerificationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Please enter a valid Team Leader Email and Register Number.",
        issues: parsed.error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      },
      { status: 400 }
    );
  }

  try {
    const team = await verifyRegisteredTeamOwnership(parsed.data);
    if (!team) {
      return NextResponse.json(
        {
          error:
            "No matching team registration was found for the provided Team Leader Email and Register Number.",
        },
        { status: 401 }
      );
    }

    const [submission, rules, token] = await Promise.all([
      getStudentSubmissionByTeamId(team.registrationId),
      getEffectiveSubmissionRulesConfig(),
      createSubmissionSessionToken({
        teamId: team.registrationId,
        teamName: team.teamName,
        projectTitle: team.projectTitle,
      }),
    ]);

    const response = NextResponse.json({
      verified: true,
      team: {
        teamId: team.registrationId,
        teamName: team.teamName,
        projectTitle: team.projectTitle,
      },
      submission,
      rules,
    });

    response.cookies.set(
      SUBMISSION_SESSION_COOKIE_NAME,
      token,
      getSubmissionCookieOptions()
    );

    return response;
  } catch (error) {
    if (error instanceof AmbiguousTeamVerificationError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }

    if (
      error instanceof GoogleConfigError ||
      error instanceof SubmissionConfigError
    ) {
      return NextResponse.json(
        { error: "Submission service is not configured on the server." },
        { status: 503 }
      );
    }

    if (error instanceof SheetsPersistenceError) {
      return NextResponse.json({ error: error.message }, { status: 502 });
    }

    console.error(
      "[SubmissionsVerify] Unexpected error:",
      error instanceof Error ? error.message : "Unknown error"
    );
    return NextResponse.json(
      { error: "Unable to verify team details right now." },
      { status: 500 }
    );
  }
}
