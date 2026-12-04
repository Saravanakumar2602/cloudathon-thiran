import { NextResponse, type NextRequest } from "next/server";
import { getAdminSession } from "@/lib/auth/admin-session";
import { validateSameOriginRequest } from "@/lib/auth/csrf";
import { GoogleConfigError } from "@/lib/google/config";
import { SheetsPersistenceError } from "@/lib/google/sheets";
import {
  SubmissionNotFoundError,
  updateAdminSubmissionStatus,
} from "@/lib/google/submissions";
import {
  adminSubmissionStatusSchema,
  submissionIdParamSchema,
} from "@/lib/schemas/submission";

interface RouteContext {
  params: Promise<{ submissionId: string }>;
}

export async function PATCH(request: NextRequest, context: RouteContext) {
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

  const { submissionId } = await context.params;
  const idCheck = submissionIdParamSchema.safeParse(submissionId);
  if (!idCheck.success) {
    return NextResponse.json(
      { error: "Invalid Submission ID parameter." },
      { status: 400 }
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

  const parsed = adminSubmissionStatusSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message ?? "Invalid submission status update.",
      },
      { status: 400 }
    );
  }

  try {
    const result = await updateAdminSubmissionStatus({
      submissionId: idCheck.data,
      reviewStatus: parsed.data.reviewStatus,
      adminRemarks: parsed.data.adminRemarks,
    });

    return NextResponse.json({
      success: true,
      ...result,
    });
  } catch (error) {
    if (error instanceof SubmissionNotFoundError) {
      return NextResponse.json({ error: error.message }, { status: 404 });
    }
    if (error instanceof GoogleConfigError) {
      return NextResponse.json(
        { error: "Google Sheets integration is not configured." },
        { status: 503 }
      );
    }
    if (error instanceof SheetsPersistenceError) {
      return NextResponse.json({ error: error.message }, { status: 502 });
    }
    return NextResponse.json(
      { error: "Failed to update submission review status." },
      { status: 500 }
    );
  }
}
