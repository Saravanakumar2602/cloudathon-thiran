import fs from "node:fs";
import path from "node:path";
import { PPT_TEMPLATE_CONFIG } from "@/data/event";

export interface PptTemplateStatus {
  available: boolean;
  href: string | null;
  downloadFilename: string;
  maxSlides: number;
  instruction: string;
  fileSizeLabel: string | null;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = Math.round(bytes / 1024);
  if (kb < 1024) return `${kb} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Checks on the server whether the configured official PPT template exists inside `public/`.
 * Returns `available: false` when missing so the UI renders a "Coming Soon" state
 * instead of a broken download link.
 */
export function getPptTemplateStatus(): PptTemplateStatus {
  const configuredPath =
    process.env.CLOUDATHON_PPT_TEMPLATE_PATH?.trim() ||
    PPT_TEMPLATE_CONFIG.publicPath;

  const normalizedHref = configuredPath.startsWith("/")
    ? configuredPath
    : `/${configuredPath}`;
  const relativeSegments = normalizedHref.replace(/^\/+/, "");

  const publicRoot = path.resolve(process.cwd(), "public");
  const diskPath = path.resolve(publicRoot, relativeSegments);

  let available = false;
  let fileSizeLabel: string | null = null;

  if (diskPath.startsWith(publicRoot + path.sep)) {
    try {
      const stat = fs.statSync(diskPath);
      if (stat.isFile()) {
        available = true;
        fileSizeLabel = formatFileSize(stat.size);
      }
    } catch {
      available = false;
    }
  }

  return {
    available,
    href: available ? normalizedHref : null,
    downloadFilename: PPT_TEMPLATE_CONFIG.downloadFilename,
    maxSlides: PPT_TEMPLATE_CONFIG.maxSlides,
    instruction: PPT_TEMPLATE_CONFIG.instruction,
    fileSizeLabel,
  };
}
