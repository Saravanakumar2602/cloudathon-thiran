import { NextResponse, type NextRequest } from "next/server";
import { getAdminSession } from "@/lib/auth/admin-session";
import { validateSameOriginRequest } from "@/lib/auth/csrf";
import { GoogleConfigError } from "@/lib/google/config";
import { SheetsPersistenceError } from "@/lib/google/sheets";
import { updateAdminSubmissionDeadline } from "@/lib/google/submissions";
import { adminSubmissionDeadlineSchema } from "@/lib/schemas/submission";
import {
  SubmissionConfigError,
  getSubmissionTimezone,
  parseLocalDeadlineToIso,
} from "@/lib/submissions/config";

export async function PATCH(request: NextRequest) {
  const csrf = validateSameOriginRequest(request);
  if (!csrf.ok) {
    return NextResponse.json(
      { error: csrf.reason ?? "Forbidden" },
      { status: 403 }
    );
  }

  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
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

  const parsed = adminSubmissionDeadlineSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message ?? "Invalid deadline configuration.",
      },
      { status: 400 }
    );
  }

  let deadlineIso: string | null = null;
  if (!parsed.data.resetToDefault && parsed.data.deadlineLocal) {
    try {
      deadlineIso = parseLocalDeadlineToIso(
        parsed.data.deadlineLocal,
        getSubmissionTimezone()
      );
    } catch (error) {
      return NextResponse.json(
        {
          error:
            error instanceof SubmissionConfigError
              ? error.message
              : "Invalid deadline date and time.",
        },
        { status: 400 }
      );
    }
  }

  try {
    const rules = await updateAdminSubmissionDeadline({
      deadlineIso,
      adminUsername: session.username,
    });

    return NextResponse.json(
      { success: true, rules },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    if (error instanceof GoogleConfigError) {
      return NextResponse.json(
        { error: "Google Sheets integration is not configured." },
        { status: 503 }
      );
    }
    if (error instanceof SheetsPersistenceError) {
      return NextResponse.json({ error: error.message }, { status: 502 });
    }
    if (error instanceof SubmissionConfigError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json(
      { error: "Failed to update submission deadline." },
      { status: 500 }
    );
  }
}
