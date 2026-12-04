import { NextResponse, type NextRequest } from "next/server";
import { getAdminSession } from "@/lib/auth/admin-session";
import { GoogleConfigError } from "@/lib/google/config";
import { SheetsPersistenceError } from "@/lib/google/sheets";
import { getSubmissionByIdForAdmin } from "@/lib/google/submissions";
import { submissionIdParamSchema } from "@/lib/schemas/submission";

export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ submissionId: string }>;
}

export async function GET(_request: NextRequest, context: RouteContext) {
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

  try {
    const submission = await getSubmissionByIdForAdmin(idCheck.data);
    if (!submission) {
      return NextResponse.json(
        { error: `No submission found with ID "${idCheck.data}".` },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { submission },
      {
        status: 200,
        headers: { "Cache-Control": "no-store" },
      }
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
    return NextResponse.json(
      { error: "Failed to load submission details." },
      { status: 500 }
    );
  }
}
