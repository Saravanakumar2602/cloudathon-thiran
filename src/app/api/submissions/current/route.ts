import { NextResponse } from "next/server";
import { getSubmissionSession } from "@/lib/auth/submission-session";
import { GoogleConfigError } from "@/lib/google/config";
import { SheetsPersistenceError } from "@/lib/google/sheets";
import {
  getEffectiveSubmissionRulesConfig,
  getStudentSubmissionByTeamId,
} from "@/lib/google/submissions";
import { SubmissionConfigError } from "@/lib/submissions/config";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getSubmissionSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const [submission, rules] = await Promise.all([
      getStudentSubmissionByTeamId(session.teamId),
      getEffectiveSubmissionRulesConfig(),
    ]);

    return NextResponse.json(
      {
        team: {
          teamId: session.teamId,
          teamName: session.teamName,
          projectTitle: session.projectTitle,
        },
        submission,
        rules,
      },
      {
        status: 200,
        headers: { "Cache-Control": "no-store" },
      }
    );
  } catch (error) {
    if (
      error instanceof GoogleConfigError ||
      error instanceof SubmissionConfigError
    ) {
      return NextResponse.json(
        { error: "Submission portal configuration is incomplete." },
        { status: 503 }
      );
    }

    if (error instanceof SheetsPersistenceError) {
      return NextResponse.json({ error: error.message }, { status: 502 });
    }

    return NextResponse.json(
      { error: "Unable to load submission status." },
      { status: 500 }
    );
  }
}
