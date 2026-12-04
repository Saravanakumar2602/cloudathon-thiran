const ZIP_LOCAL_HEADER_HEX = "504b0304"; // PK\x03\x04

export function isPptxHeaderHexValid(headerHex: string): boolean {
  return headerHex.trim().toLowerCase().startsWith(ZIP_LOCAL_HEADER_HEX);
}

/**
 * Validates that an uploaded file's head and tail bytes belong to a genuine
 * OOXML PowerPoint (.pptx) ZIP archive containing [Content_Types].xml and ppt/presentation.xml.
 */
export function validatePptxBinarySignatures(
  headBytes: Uint8Array,
  tailBytes: Uint8Array
): { valid: boolean; reason?: string } {
  if (
    headBytes.length < 4 ||
    headBytes[0] !== 0x50 ||
    headBytes[1] !== 0x4b ||
    headBytes[2] !== 0x03 ||
    headBytes[3] !== 0x04
  ) {
    return {
      valid: false,
      reason: "File signature does not match a valid .pptx (OOXML) archive.",
    };
  }

  // ZIP Central Directory entries contain uncompressed UTF-8 entry paths
  const tailText = Buffer.from(tailBytes).toString("latin1");
  const headText = Buffer.from(headBytes).toString("latin1");
  const combined = `${headText}\n${tailText}`;

  if (!combined.includes("[Content_Types].xml")) {
    return {
      valid: false,
      reason: "Archive is missing OOXML [Content_Types].xml manifest.",
    };
  }

  if (!combined.includes("ppt/presentation.xml")) {
    return {
      valid: false,
      reason:
        "Archive is not a PowerPoint presentation (missing ppt/presentation.xml).",
    };
  }

  return { valid: true };
}

/**
 * Produces a safe display filename while stripping path separators and control characters.
 */
export function sanitizeDisplayFilename(rawFilename: string): string {
  const base = rawFilename.split(/[/\\]/).pop() ?? "presentation.pptx";
  const cleaned = base
    .replace(/[\x00-\x1f\x7f<>:"|?*]/g, "_")
    .replace(/\s+/g, " ")
    .trim();

  if (!cleaned) return "presentation.pptx";
  return cleaned.toLowerCase().endsWith(".pptx")
    ? cleaned
    : `${cleaned}.pptx`;
}
