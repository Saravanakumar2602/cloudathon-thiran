import { NextResponse, type NextRequest } from "next/server";
import { getAdminSession } from "@/lib/auth/admin-session";
import { GoogleConfigError } from "@/lib/google/config";
import { SheetsPersistenceError } from "@/lib/google/sheets";
import { getSubmissionByIdForAdmin } from "@/lib/google/submissions";
import { submissionIdParamSchema } from "@/lib/schemas/submission";
import { getPptStorageProvider } from "@/lib/storage/google-drive";
import {
  StorageProviderError,
  StorageVerificationError,
} from "@/lib/storage/provider";
import {
  ALLOWED_PPTX_MIME_TYPE,
  SubmissionConfigError,
} from "@/lib/submissions/config";
import { sanitizeDisplayFilename } from "@/lib/submissions/pptx-validator";

export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ submissionId: string }>;
}

export async function GET(request: NextRequest, context: RouteContext) {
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

    const versionParam = request.nextUrl.searchParams.get("version");
    let targetStorageRef = submission.storageReference;
    let targetFilename = submission.originalFilename;

    if (versionParam) {
      const requestedVersion = Number(versionParam);
      const historyMatch = submission.history.find(
        (h) => h.version === requestedVersion
      );
      if (!historyMatch) {
        return NextResponse.json(
          { error: `Version ${versionParam} not found for this submission.` },
          { status: 404 }
        );
      }
      targetStorageRef = historyMatch.storageReference;
      targetFilename = historyMatch.originalFilename;
    }

    const storage = getPptStorageProvider();
    const download = await storage.downloadFileStream(targetStorageRef);
    const safeName = sanitizeDisplayFilename(
      `${submission.teamId}_${targetFilename}`
    );

    const headers = new Headers({
      "Content-Type": ALLOWED_PPTX_MIME_TYPE,
      "Content-Disposition": `attachment; filename="${safeName}"`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "no-store",
    });
    if (download.contentLength !== null && download.contentLength > 0) {
      headers.set("Content-Length", String(download.contentLength));
    }

    return new NextResponse(download.stream, {
      status: 200,
      headers,
    });
  } catch (error) {
    if (
      error instanceof GoogleConfigError ||
      error instanceof SubmissionConfigError
    ) {
      return NextResponse.json(
        { error: "Storage or Google Sheets integration is not configured." },
        { status: 503 }
      );
    }
    if (error instanceof StorageVerificationError) {
      return NextResponse.json({ error: error.message }, { status: 404 });
    }
    if (
      error instanceof SheetsPersistenceError ||
      error instanceof StorageProviderError
    ) {
      return NextResponse.json({ error: error.message }, { status: 502 });
    }
    return NextResponse.json(
      { error: "Failed to download presentation file." },
      { status: 500 }
    );
  }
}
