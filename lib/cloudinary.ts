import crypto from "node:crypto";
import { v2 as cloudinary } from "cloudinary";
import { env } from "@/lib/env";

export function isCloudinaryConfigured() {
  return Boolean(
    env.CLOUDINARY_CLOUD_NAME &&
      env.CLOUDINARY_API_KEY &&
      env.CLOUDINARY_API_SECRET
  );
}

function configure() {
  if (!isCloudinaryConfigured()) {
    throw new Error("Cloudinary is not configured");
  }
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

/**
 * Signed upload parameters for direct browser → Cloudinary uploads.
 * Files never pass through our servers, and only admins can obtain a signature.
 */
export function createUploadSignature(folder?: string) {
  if (!isCloudinaryConfigured()) return null;
  const timestamp = Math.round(Date.now() / 1000);
  const targetFolder = folder || `${env.CLOUDINARY_UPLOAD_FOLDER}/uploads`;
  const allowedFormats = "jpg,jpeg,png,webp";
  const params = `allowed_formats=${allowedFormats}&folder=${targetFolder}&timestamp=${timestamp}`;
  const signature = crypto
    .createHash("sha1")
    .update(`${params}${env.CLOUDINARY_API_SECRET}`)
    .digest("hex");

  return {
    cloudName: env.CLOUDINARY_CLOUD_NAME!,
    apiKey: env.CLOUDINARY_API_KEY!,
    timestamp,
    folder: targetFolder,
    allowedFormats,
    signature,
    uploadUrl: `https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/image/upload`,
  };
}

export async function uploadImage(
  source: string,
  folder = `${env.CLOUDINARY_UPLOAD_FOLDER}/seed`
): Promise<string> {
  configure();
  const result = await cloudinary.uploader.upload(source, {
    folder,
    resource_type: "image",
    transformation: [{ quality: "auto", fetch_format: "auto" }],
  });
  return result.secure_url;
}
