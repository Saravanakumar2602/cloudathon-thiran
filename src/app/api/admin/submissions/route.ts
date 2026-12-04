import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth/admin-session";
import { GoogleConfigError } from "@/lib/google/config";
import { SheetsPersistenceError } from "@/lib/google/sheets";
import { getAdminSubmissionsDashboardData } from "@/lib/google/submissions";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const data = await getAdminSubmissionsDashboardData();
    return NextResponse.json(data, {
      status: 200,
      headers: { "Cache-Control": "no-store" },
    });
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
    console.error(
      "[AdminSubmissions] Unexpected read error:",
      error instanceof Error ? error.message : "Unknown error"
    );
    return NextResponse.json(
      { error: "Failed to load PPT submissions." },
      { status: 500 }
    );
  }
}
