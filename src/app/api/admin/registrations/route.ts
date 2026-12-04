import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth/admin-session";
import { GoogleConfigError } from "@/lib/google/config";
import {
  SheetsPersistenceError,
  getAdminRegistrationsDashboardData,
} from "@/lib/google/sheets";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const data = await getAdminRegistrationsDashboardData();
    return NextResponse.json(data, {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    if (error instanceof GoogleConfigError) {
      console.error("[AdminRegistrations] Configuration error:", error.message);
      return NextResponse.json(
        { error: "Google Sheets integration is not configured on the server." },
        { status: 503 }
      );
    }

    if (error instanceof SheetsPersistenceError) {
      console.error("[AdminRegistrations] Sheets error:", error.message);
      return NextResponse.json({ error: error.message }, { status: 502 });
    }

    console.error(
      "[AdminRegistrations] Unexpected read error:",
      error instanceof Error ? error.message : "Unknown error"
    );
    return NextResponse.json(
      { error: "Failed to load registration records from Google Sheets." },
      { status: 500 }
    );
  }
}
