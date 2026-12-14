import { NextResponse } from "next/server";
import { createUploadSignature } from "@/lib/cloudinary";
import { guardAdmin, jsonError } from "@/lib/admin-api";

export async function POST(request: Request) {
  const guard = await guardAdmin(request);
  if (guard.response) return guard.response;

  const signature = createUploadSignature("vyntara/products");
  if (!signature) {
    return jsonError(
      "Cloudinary is not configured. Add CLOUDINARY_* environment variables.",
      503
    );
  }
  return NextResponse.json({ configured: true, ...signature, maxBytes: 8 * 1024 * 1024 });
}
