import { NextResponse } from "next/server";
import { createUploadSignature } from "@/lib/cloudinary";
import { rateLimit, rateLimitKey } from "@/lib/rate-limit";
import { isSameOrigin, sameOriginError } from "@/lib/security";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return sameOriginError();

  const limit = await rateLimit(rateLimitKey("upload-sign", request), 12, 60_000);
  if (!limit.success) {
    return NextResponse.json({ error: "Too many uploads" }, { status: 429 });
  }

  const signature = createUploadSignature("vyntara/quotes");
  if (!signature) {
    return NextResponse.json(
      { configured: false, error: "Image uploads are not configured yet." },
      { status: 503 }
    );
  }

  return NextResponse.json({
    configured: true,
    ...signature,
    maxBytes: 8 * 1024 * 1024,
  });
}
