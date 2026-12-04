import { NextResponse, type NextRequest } from "next/server";
import { GoogleConfigError } from "@/lib/google/config";
import {
  DuplicateRegistrationError,
  SheetsPersistenceError,
  registerTeamInGoogleSheets,
} from "@/lib/google/sheets";
import { checkRateLimit } from "@/lib/rate-limit";
import { getTrustedClientIp } from "@/lib/request-ip";
import { teamRegistrationSchema } from "@/lib/schemas/registration";

export async function POST(request: NextRequest) {
  const clientIp = getTrustedClientIp(request);
  const rateLimit = await checkRateLimit(
    `registrations:${clientIp}`,
    10,
    10 * 60 * 1000
  );

  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error: "Too many registration attempts. Please wait a few minutes and try again.",
      },
      {
        status: 429,
        headers: { "Retry-After": String(rateLimit.retryAfterSeconds) },
      }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request payload." },
      { status: 400 }
    );
  }

  if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) {
    return NextResponse.json(
      { error: "Request body must be a JSON object." },
      { status: 400 }
    );
  }

  // Strip any client-supplied server-authoritative fields
  const {
    teamInfo,
    leader,
    members,
    confirmationAccepted,
  } = rawBody as Record<string, unknown>;

  const parsed = teamRegistrationSchema.safeParse({
    teamInfo,
    leader,
    members,
    confirmationAccepted,
  });

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed. Please review all required fields.",
        issues: parsed.error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      },
      { status: 400 }
    );
  }

  try {
    const result = await registerTeamInGoogleSheets(parsed.data);

    return NextResponse.json(
      {
        success: true,
        registrationId: result.registrationId,
        registeredAt: result.registeredAt,
        status: result.status,
        teamSize: result.teamSize,
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof DuplicateRegistrationError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }

    if (error instanceof GoogleConfigError) {
      console.error("[Registrations] Configuration error:", error.message);
      return NextResponse.json(
        {
          error:
            "Registration service is not fully configured yet. Please contact the organizing committee.",
        },
        { status: 503 }
      );
    }

    if (error instanceof SheetsPersistenceError) {
      console.error("[Registrations] Persistence error:", error.message);
      return NextResponse.json({ error: error.message }, { status: 502 });
    }

    console.error(
      "[Registrations] Unexpected registration failure:",
      error instanceof Error ? error.message : "Unknown error"
    );

    return NextResponse.json(
      {
        error:
          "Unable to complete team registration right now. Please try again shortly.",
      },
      { status: 500 }
    );
  }
}
