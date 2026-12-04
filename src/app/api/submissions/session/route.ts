import { NextResponse, type NextRequest } from "next/server";
import { validateSameOriginRequest } from "@/lib/auth/csrf";
import { getSubmissionSession } from "@/lib/auth/submission-session";
import {
  getEffectiveSubmissionRulesConfig,
  getStudentSubmissionByTeamId,
} from "@/lib/google/submissions";
import { checkRateLimit } from "@/lib/rate-limit";
import { createUploadSessionRequestSchema } from "@/lib/schemas/submission";
import { getPptStorageProvider } from "@/lib/storage/google-drive";
import { StorageProviderError } from "@/lib/storage/provider";
import { SubmissionConfigError } from "@/lib/submissions/config";
import { isPptxHeaderHexValid } from "@/lib/submissions/pptx-validator";

export async function POST(request: NextRequest) {
  const csrf = validateSameOriginRequest(request);
  if (!csrf.ok || !csrf.origin) {
    return NextResponse.json(
      { error: csrf.reason ?? "Forbidden" },
      { status: 403 }
    );
  }

  const session = await getSubmissionSession();
  if (!session) {
    return NextResponse.json(
      { error: "Please verify your Team ID and leader details first." },
      { status: 401 }
    );
  }

  const rateLimit = await checkRateLimit(
    `submissions-session:${session.teamId}`,
    12,
    15 * 60 * 1000
  );
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "Too many upload attempts. Please wait a few minutes." },
      {
        status: 429,
        headers: { "Retry-After": String(rateLimit.retryAfterSeconds) },
      }
    );
  }

  let rules;
  try {
    rules = await getEffectiveSubmissionRulesConfig();
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof SubmissionConfigError
            ? error.message
            : "Submission rules configuration error.",
      },
      { status: 503 }
    );
  }

  if (!rules.deadlineIso || !rules.isOpen) {
    return NextResponse.json(
      { error: "The PPT submission window is currently closed." },
      { status: 403 }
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

  const schema = createUploadSessionRequestSchema(rules.maxFileSizeBytes);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? "Invalid file metadata.",
      },
      { status: 400 }
    );
  }

  if (!isPptxHeaderHexValid(parsed.data.headerHex)) {
    return NextResponse.json(
      {
        error:
          "Invalid file signature. Only genuine PowerPoint (.pptx) files are accepted.",
      },
      { status: 400 }
    );
  }

  try {
    const existing = await getStudentSubmissionByTeamId(session.teamId);
    if (existing && !rules.allowResubmission) {
      return NextResponse.json(
        {
          error:
            "Your team has already submitted a presentation and resubmission is disabled.",
        },
        { status: 409 }
      );
    }

    const storage = getPptStorageProvider();
    const uploadSession = await storage.createResumableUploadSession({
      teamId: session.teamId,
      mimeType: parsed.data.mimeType,
      fileSizeBytes: parsed.data.fileSizeBytes,
      clientOrigin: csrf.origin,
    });

    return NextResponse.json(
      {
        uploadUrl: uploadSession.uploadUrl,
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof SubmissionConfigError) {
      return NextResponse.json({ error: error.message }, { status: 503 });
    }

    if (error instanceof StorageProviderError) {
      console.error("[SubmissionSession] Storage provider error:", error.message);
      return NextResponse.json(
        { error: "Unable to initialize secure upload session." },
        { status: 502 }
      );
    }

    console.error(
      "[SubmissionSession] Unexpected error:",
      error instanceof Error ? error.message : "Unknown error"
    );
    return NextResponse.json(
      { error: "Unable to initialize upload session." },
      { status: 500 }
    );
  }
}
