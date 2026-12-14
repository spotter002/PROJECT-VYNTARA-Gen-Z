/**
 * Upload safety helpers. Cloudinary only allows jpeg/png/webp for images;
 * these checks also guard server-side fetches of quoted attachments.
 */

export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024; // 8 MB

export type AllowedMime =
  | "image/jpeg"
  | "image/png"
  | "image/webp"
  | "image/svg+xml"
  | "application/pdf";

export function detectMime(buffer: Uint8Array): AllowedMime | null {
  if (buffer.length < 4) return null;
  const b = buffer;
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (
    b[0] === 0x89 &&
    b[1] === 0x50 &&
    b[2] === 0x4e &&
    b[3] === 0x47
  )
    return "image/png";
  if (
    b[0] === 0x52 &&
    b[1] === 0x49 &&
    b[2] === 0x46 &&
    b[3] === 0x46 &&
    b[8] === 0x57 &&
    b[9] === 0x45 &&
    b[10] === 0x42 &&
    b[11] === 0x50
  )
    return "image/webp";
  if (b[0] === 0x25 && b[1] === 0x50 && b[2] === 0x44 && b[3] === 0x46)
    return "application/pdf";

  const head = new TextDecoder("utf-8", { fatal: false })
    .decode(b.slice(0, 512))
    .trimStart();
  if (head.startsWith("<?xml") || head.startsWith("<svg")) return "image/svg+xml";
  return null;
}

/** Strips scripts, event handlers, external references and JS URLs from SVG. */
export function sanitizeSvg(svg: string): string {
  return svg
    .replace(/<\s*(script|foreignObject|iframe|object|embed)[\s\S]*?<\s*\/\s*\1\s*>/gi, "")
    .replace(/<\s*(script|foreignObject|iframe|object|embed)[^>]*\/?>/gi, "")
    .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/(?:href|xlink:href)\s*=\s*("|')?\s*javascript:[^"'>\s]*("|')?/gi, "")
    .replace(/<\s*use[^>]*href\s*=\s*("|')?https?:[^>]*>/gi, "")
    .slice(0, 500_000);
}

export function validateUploadFile(file: {
  size: number;
  type: string;
  name: string;
}): { ok: true } | { ok: false; error: string } {
  if (file.size > MAX_UPLOAD_BYTES) {
    return { ok: false, error: "File is larger than 8MB" };
  }
  const allowed = [
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/svg+xml",
    "application/pdf",
  ];
  if (!allowed.includes(file.type)) {
    return { ok: false, error: "Only JPEG, PNG, WebP, SVG or PDF files are allowed" };
  }
  return { ok: true };
}
