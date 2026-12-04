export interface CreateUploadSessionParams {
  teamId: string;
  mimeType: string;
  fileSizeBytes: number;
  clientOrigin: string;
}

export interface CreateUploadSessionResult {
  uploadUrl: string;
  safeStorageName: string;
}

export interface VerifiedUploadedFile {
  storageReference: string;
  fileSizeBytes: number;
  mimeType: string;
}

export interface DownloadStreamResult {
  stream: ReadableStream<Uint8Array>;
  contentLength: number | null;
}

export interface PptStorageProvider {
  readonly providerName: string;
  createResumableUploadSession(
    params: CreateUploadSessionParams
  ): Promise<CreateUploadSessionResult>;
  verifyUploadedPptxFile(
    storageReference: string,
    maxFileSizeBytes: number
  ): Promise<VerifiedUploadedFile>;
  downloadFileStream(storageReference: string): Promise<DownloadStreamResult>;
  deleteFile(storageReference: string): Promise<void>;
}

export class StorageVerificationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "StorageVerificationError";
  }
}

export class StorageProviderError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "StorageProviderError";
  }
}
