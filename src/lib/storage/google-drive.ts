import crypto from "node:crypto";
import { google, type drive_v3 } from "googleapis";
import {
  StorageProviderError,
  StorageVerificationError,
  type CreateUploadSessionParams,
  type CreateUploadSessionResult,
  type DownloadStreamResult,
  type PptStorageProvider,
  type VerifiedUploadedFile,
} from "@/lib/storage/provider";
import {
  ALLOWED_PPTX_MIME_TYPE,
  getGoogleDriveOAuthConfig,
} from "@/lib/submissions/config";
import { validatePptxBinarySignatures } from "@/lib/submissions/pptx-validator";

const GOOGLE_DRIVE_RESUMABLE_ENDPOINT =
  "https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&fields=id,name,size,mimeType";

function createOAuthDriveClient() {
  const cfg = getGoogleDriveOAuthConfig();
  const oauth2Client = new google.auth.OAuth2(cfg.clientId, cfg.clientSecret);
  oauth2Client.setCredentials({ refresh_token: cfg.refreshToken });
  const drive = google.drive({ version: "v3", auth: oauth2Client });
  return { oauth2Client, drive, folderId: cfg.folderId };
}

async function getFreshAccessToken(): Promise<{
  accessToken: string;
  drive: drive_v3.Drive;
  folderId: string;
}> {
  const { oauth2Client, drive, folderId } = createOAuthDriveClient();
  const tokenResponse = await oauth2Client.getAccessToken();
  const accessToken = tokenResponse.token;
  if (!accessToken) {
    throw new StorageProviderError(
      "Unable to obtain Google Drive OAuth2 access token."
    );
  }
  return { accessToken, drive, folderId };
}

async function fetchDriveRange(
  fileId: string,
  accessToken: string,
  startByte: number,
  endByte: number
): Promise<Uint8Array> {
  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(
      fileId
    )}?alt=media`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Range: `bytes=${startByte}-${endByte}`,
      },
      cache: "no-store",
    }
  );

  if (!res.ok) {
    throw new StorageProviderError(
      `Failed to read uploaded file signature from Google Drive (HTTP ${res.status}).`
    );
  }

  return new Uint8Array(await res.arrayBuffer());
}

export class GoogleDriveOAuthStorageProvider implements PptStorageProvider {
  public readonly providerName = "google-drive-oauth2";

  async createResumableUploadSession(
    params: CreateUploadSessionParams
  ): Promise<CreateUploadSessionResult> {
    const { accessToken, folderId } = await getFreshAccessToken();
    const safeStorageName = `${params.teamId}_${crypto.randomUUID()}.pptx`;

    const initResponse = await fetch(GOOGLE_DRIVE_RESUMABLE_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json; charset=UTF-8",
        Origin: params.clientOrigin,
        "X-Upload-Content-Type": params.mimeType,
        "X-Upload-Content-Length": String(params.fileSizeBytes),
      },
      body: JSON.stringify({
        name: safeStorageName,
        parents: [folderId],
        mimeType: params.mimeType,
      }),
      cache: "no-store",
    });

    if (!initResponse.ok) {
      throw new StorageProviderError(
        `Google Drive failed to create resumable upload session (HTTP ${initResponse.status}).`
      );
    }

    const uploadUrl = initResponse.headers.get("location");
    if (!uploadUrl) {
      throw new StorageProviderError(
        "Google Drive did not return a resumable upload session URL."
      );
    }

    return {
      uploadUrl,
      safeStorageName,
    };
  }

  async verifyUploadedPptxFile(
    storageReference: string,
    maxFileSizeBytes: number
  ): Promise<VerifiedUploadedFile> {
    const { accessToken, drive, folderId } = await getFreshAccessToken();

    let meta;
    try {
      meta = await drive.files.get({
        fileId: storageReference,
        fields: "id,name,size,mimeType,parents,trashed",
      });
    } catch {
      throw new StorageVerificationError(
        "Uploaded file could not be located in Google Drive."
      );
    }

    const file = meta.data;
    const size = Number(file.size ?? 0);
    const parents = file.parents ?? [];

    if (file.trashed || !parents.includes(folderId)) {
      throw new StorageVerificationError(
        "Uploaded file is invalid or not stored in the designated submissions folder."
      );
    }

    if (!Number.isFinite(size) || size <= 0 || size > maxFileSizeBytes) {
      await this.deleteFile(storageReference).catch(() => undefined);
      throw new StorageVerificationError(
        "Uploaded file size is invalid or exceeds the allowed maximum."
      );
    }

    const headEnd = Math.min(4095, size - 1);
    const tailStart = Math.max(0, size - 131072);
    const [headBytes, tailBytes] = await Promise.all([
      fetchDriveRange(storageReference, accessToken, 0, headEnd),
      tailStart === 0 && headEnd === size - 1
        ? Promise.resolve(new Uint8Array(0))
        : fetchDriveRange(storageReference, accessToken, tailStart, size - 1),
    ]);

    const effectiveTail = tailBytes.length > 0 ? tailBytes : headBytes;
    const signatureCheck = validatePptxBinarySignatures(headBytes, effectiveTail);
    if (!signatureCheck.valid) {
      await this.deleteFile(storageReference).catch(() => undefined);
      throw new StorageVerificationError(
        signatureCheck.reason ?? "Invalid .pptx file contents."
      );
    }

    return {
      storageReference,
      fileSizeBytes: size,
      mimeType: file.mimeType || ALLOWED_PPTX_MIME_TYPE,
    };
  }

  async downloadFileStream(
    storageReference: string
  ): Promise<DownloadStreamResult> {
    const { accessToken, drive, folderId } = await getFreshAccessToken();

    const meta = await drive.files.get({
      fileId: storageReference,
      fields: "id,size,parents,trashed",
    });

    if (meta.data.trashed || !(meta.data.parents ?? []).includes(folderId)) {
      throw new StorageVerificationError(
        "Requested submission file could not be verified in Google Drive."
      );
    }

    const res = await fetch(
      `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(
        storageReference
      )}?alt=media`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        cache: "no-store",
      }
    );

    if (!res.ok || !res.body) {
      throw new StorageProviderError(
        `Unable to download file from Google Drive (HTTP ${res.status}).`
      );
    }

    const sizeHeader = meta.data.size ?? res.headers.get("content-length");
    return {
      stream: res.body,
      contentLength: sizeHeader ? Number(sizeHeader) : null,
    };
  }

  async deleteFile(storageReference: string): Promise<void> {
    const { drive } = createOAuthDriveClient();
    await drive.files.delete({ fileId: storageReference });
  }
}

let cachedStorageProvider: PptStorageProvider | null = null;

export function getPptStorageProvider(): PptStorageProvider {
  const providerKey =
    process.env.PPT_STORAGE_PROVIDER?.trim().toLowerCase() || "gdrive";
  if (providerKey !== "gdrive") {
    throw new StorageProviderError(
      `Unsupported PPT_STORAGE_PROVIDER "${providerKey}".`
    );
  }

  if (!cachedStorageProvider) {
    cachedStorageProvider = new GoogleDriveOAuthStorageProvider();
  }
  return cachedStorageProvider;
}
