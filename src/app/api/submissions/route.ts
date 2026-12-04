import { NextResponse, type NextRequest } from "next/server";
import { validateSameOriginRequest } from "@/lib/auth/csrf";
import { getSubmissionSession } from "@/lib/auth/submission-session";
import { GoogleConfigError } from "@/lib/google/config";
import { SheetsPersistenceError } from "@/lib/google/sheets";
import {
  DuplicateSubmissionError,
  getEffectiveSubmissionRulesConfig,
  recordTeamSubmissionInSheets,
} from "@/lib/google/submissions";
import { checkRateLimit } from "@/lib/rate-limit";
import { completeSubmissionSchema } from "@/lib/schemas/submission";
import { getPptStorageProvider } from "@/lib/storage/google-drive";
import {
  StorageProviderError,
  StorageVerificationError,
} from "@/lib/storage/provider";
import { SubmissionConfigError } from "@/lib/submissions/config";
import { sanitizeDisplayFilename } from "@/lib/submissions/pptx-validator";

export async function POST(request: NextRequest) {
  const csrf = validateSameOriginRequest(request);
  if (!csrf.ok) {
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
    `submissions-complete:${session.teamId}`,
    15,
    15 * 60 * 1000
  );
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "Too many submission attempts. Please wait and retry." },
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

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request payload." },
      { status: 400 }
    );
  }

  const parsed = completeSubmissionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message ?? "Invalid submission payload.",
      },
      { status: 400 }
    );
  }

  const storage = getPptStorageProvider();
  const { storageFileId, originalFilename } = parsed.data;

  if (!rules.deadlineIso || !rules.isOpen) {
    await storage.deleteFile(storageFileId).catch(() => undefined);
    return NextResponse.json(
      { error: "The PPT submission deadline has passed." },
      { status: 403 }
    );
  }

  let verifiedFile;
  try {
    verifiedFile = await storage.verifyUploadedPptxFile(
      storageFileId,
      rules.maxFileSizeBytes
    );
  } catch (error) {
    if (error instanceof StorageVerificationError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    if (error instanceof SubmissionConfigError) {
      return NextResponse.json({ error: error.message }, { status: 503 });
    }
    if (error instanceof StorageProviderError) {
      return NextResponse.json(
        { error: "Unable to verify uploaded presentation in storage." },
        { status: 502 }
      );
    }
    return NextResponse.json(
      { error: "Unexpected error verifying uploaded file." },
      { status: 500 }
    );
  }

  try {
    const safeDisplayFilename = sanitizeDisplayFilename(originalFilename);
    const submission = await recordTeamSubmissionInSheets({
      teamId: session.teamId,
      teamName: session.teamName,
      projectTitle: session.projectTitle,
      originalFilename: safeDisplayFilename,
      storageReference: verifiedFile.storageReference,
      fileSizeBytes: verifiedFile.fileSizeBytes,
      allowResubmission: rules.allowResubmission,
    });

    return NextResponse.json(
      {
        success: true,
        submission,
      },
      { status: 201 }
    );
  } catch (error) {
    // Rollback orphaned storage file if Sheets recording failed
    await storage.deleteFile(verifiedFile.storageReference).catch(() => undefined);

    if (error instanceof DuplicateSubmissionError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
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

    console.error(
      "[SubmissionsComplete] Failed to record submission:",
      error instanceof Error ? error.message : "Unknown error"
    );
    return NextResponse.json(
      {
        error:
          "Unable to record submission metadata. No partial submission was saved; please retry.",
      },
      { status: 500 }
    );
  }
}
