import { NextResponse, type NextRequest } from "next/server";
import { getAdminSession } from "@/lib/auth/admin-session";
import { GoogleConfigError } from "@/lib/google/config";
import {
  SheetsPersistenceError,
  getAdminRegistrationsDashboardData,
} from "@/lib/google/sheets";

export const dynamic = "force-dynamic";

function sanitizeCsvCell(value: string | number | null | undefined): string {
  const raw = String(value ?? "");
  // Prevent CSV formula injection when opened in Excel / Google Sheets
  const formulaSafe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${formulaSafe.replace(/"/g, '""')}"`;
}

export async function GET(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { teams } = await getAdminRegistrationsDashboardData();
    const { searchParams } = new URL(request.url);
    const statusFilter = searchParams.get("status")?.trim().toLowerCase() ?? "";
    const domainFilter = searchParams.get("domain")?.trim().toLowerCase() ?? "";
    const query = searchParams.get("q")?.trim().toLowerCase() ?? "";

    const filtered = teams.filter((team) => {
      if (statusFilter && statusFilter !== "all") {
        if (team.status.trim().toLowerCase() !== statusFilter) return false;
      }
      if (domainFilter && domainFilter !== "all") {
        if (team.projectDomain.trim().toLowerCase() !== domainFilter) {
          return false;
        }
      }
      if (query) {
        const haystack = [
          team.registrationId,
          team.teamName,
          team.projectTitle,
          team.projectDomain,
          team.leaderName,
          team.leaderEmail,
          team.registerNumber,
          team.college,
          ...team.members.flatMap((m) => [
            m.memberName,
            m.registerNumber,
            m.email,
          ]),
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });

    const headers = [
      "Registration ID",
      "Team Name",
      "Project Title",
      "Problem Statement",
      "Project Domain",
      "Leader Name",
      "Leader Email",
      "Leader Phone",
      "College",
      "Department",
      "Year",
      "Leader Register Number",
      "Team Size",
      "Registered At",
      "Status",
      "PPT URL",
      "All Team Members",
    ];

    const lines = [
      headers.map((h) => sanitizeCsvCell(h)).join(","),
      ...filtered.map((team) => {
        const membersSummary = team.members
          .map(
            (m) =>
              `${m.memberName} (${m.registerNumber} | ${m.department} ${m.yearOfStudy} | ${m.email})`
          )
          .join("; ");

        return [
          team.registrationId,
          team.teamName,
          team.projectTitle,
          team.problemStatement,
          team.projectDomain,
          team.leaderName,
          team.leaderEmail,
          team.leaderPhone,
          team.college,
          team.department,
          team.year,
          team.registerNumber,
          team.teamSize,
          team.registeredAt,
          team.status,
          team.pptUrl ?? "",
          membersSummary,
        ]
          .map((cell) => sanitizeCsvCell(cell))
          .join(",");
      }),
    ];

    const csvContent = lines.join("\r\n");

    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition":
          'attachment; filename="cloudathon-2027-registrations.csv"',
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    if (error instanceof GoogleConfigError) {
      return NextResponse.json(
        { error: "Google Sheets integration is not configured on the server." },
        { status: 503 }
      );
    }

    if (error instanceof SheetsPersistenceError) {
      return NextResponse.json({ error: error.message }, { status: 502 });
    }

    console.error(
      "[AdminExport] Unexpected export error:",
      error instanceof Error ? error.message : "Unknown error"
    );
    return NextResponse.json(
      { error: "Failed to export registrations." },
      { status: 500 }
    );
  }
}
