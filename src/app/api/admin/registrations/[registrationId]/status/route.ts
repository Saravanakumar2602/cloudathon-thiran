import { NextResponse, type NextRequest } from "next/server";
import { getAdminSession } from "@/lib/auth/admin-session";
import { validateSameOriginRequest } from "@/lib/auth/csrf";
import { GoogleConfigError } from "@/lib/google/config";
import {
  RegistrationNotFoundError,
  SheetsPersistenceError,
  updateTeamRegistrationStatus,
} from "@/lib/google/sheets";
import {
  registrationIdParamSchema,
  updateRegistrationStatusSchema,
} from "@/lib/schemas/admin";

interface RouteContext {
  params: Promise<{ registrationId: string }>;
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

  const { registrationId } = await context.params;
  const idValidation = registrationIdParamSchema.safeParse(registrationId);
  if (!idValidation.success) {
    return NextResponse.json(
      { error: "Invalid Registration ID parameter." },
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

  const parsed = updateRegistrationStatusSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message ?? "Invalid registration status.",
      },
      { status: 400 }
    );
  }

  try {
    const result = await updateTeamRegistrationStatus(
      idValidation.data,
      parsed.data.status
    );

    return NextResponse.json({
      success: true,
      registrationId: result.registrationId,
      status: result.status,
    });
  } catch (error) {
    if (error instanceof RegistrationNotFoundError) {
      return NextResponse.json({ error: error.message }, { status: 404 });
    }

    if (error instanceof GoogleConfigError) {
      console.error("[AdminStatus] Configuration error:", error.message);
      return NextResponse.json(
        { error: "Google Sheets integration is not configured on the server." },
        { status: 503 }
      );
    }

    if (error instanceof SheetsPersistenceError) {
      console.error("[AdminStatus] Persistence error:", error.message);
      return NextResponse.json({ error: error.message }, { status: 502 });
    }

    console.error(
      "[AdminStatus] Unexpected update error:",
      error instanceof Error ? error.message : "Unknown error"
    );
    return NextResponse.json(
      { error: "Failed to update registration status." },
      { status: 500 }
    );
  }
}
