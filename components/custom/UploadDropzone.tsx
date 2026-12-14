"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { ImagePlus, Loader2, Trash2, UploadCloud } from "lucide-react";
import { toast } from "sonner";

export type Attachment = { url: string; name: string; preview: string };

const MAX_BYTES = 8 * 1024 * 1024;
const ACCEPTED = ["image/jpeg", "image/png", "image/webp", "application/pdf"];

type SignResponse = {
  configured: boolean;
  cloudName?: string;
  apiKey?: string;
  timestamp?: number;
  folder?: string;
  allowedFormats?: string;
  signature?: string;
  uploadUrl?: string;
  error?: string;
};

export function UploadDropzone({
  onUploaded,
}: {
  onUploaded: (attachments: Attachment[]) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [items, setItems] = useState<Attachment[]>([]);
  const [unavailable, setUnavailable] = useState(false);
  const signRef = useRef<SignResponse | null>(null);

  async function getSignature(): Promise<SignResponse> {
    if (signRef.current) return signRef.current;
    const response = await fetch("/api/uploads/sign", { method: "POST" });
    const data = (await response.json()) as SignResponse;
    if (!response.ok || !data.configured) {
      setUnavailable(true);
      throw new Error(data.error || "Image uploads are not configured yet.");
    }
    signRef.current = data;
    return data;
  }

  async function uploadFiles(files: FileList | File[]) {
    const list = Array.from(files).slice(0, 6 - items.length);
    if (list.length === 0) return;

    setUploading(true);
    try {
      const sign = await getSignature();
      const uploaded: Attachment[] = [];

      for (const file of list) {
        if (!ACCEPTED.includes(file.type)) {
          toast.error(`${file.name}: only JPG, PNG, WebP or PDF`);
          continue;
        }
        if (file.size > MAX_BYTES) {
          toast.error(`${file.name}: larger than 8MB`);
          continue;
        }

        const formData = new FormData();
        formData.append("file", file);
        formData.append("api_key", sign.apiKey!);
        formData.append("timestamp", String(sign.timestamp));
        formData.append("folder", sign.folder!);
        formData.append("allowed_formats", sign.allowedFormats!);
        formData.append("signature", sign.signature!);

        const response = await fetch(sign.uploadUrl!, { method: "POST", body: formData });
        if (!response.ok) {
          toast.error(`${file.name}: upload failed`);
          continue;
        }
        const result = (await response.json()) as { secure_url?: string };
        if (!result.secure_url) continue;

        uploaded.push({
          url: result.secure_url,
          name: file.name,
          preview: file.type === "application/pdf" ? "" : URL.createObjectURL(file),
        });
      }

      const next = [...items, ...uploaded];
      setItems(next);
      onUploaded(next);
      if (uploaded.length > 0) toast.success(`${uploaded.length} file(s) attached`);
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setUploading(false);
    }
  }

  function remove(item: Attachment) {
    const next = items.filter((candidate) => candidate.url !== item.url);
    setItems(next);
    onUploaded(next);
  }

  return (
    <div>
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          if (event.dataTransfer.files.length) void uploadFiles(event.dataTransfer.files);
        }}
        className={`relative rounded-2xl border-2 border-dashed p-6 text-center transition ${
          dragging ? "border-lime bg-lime/5" : "border-content/20"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,application/pdf"
          className="sr-only"
          onChange={(event) => {
            if (event.target.files?.length) void uploadFiles(event.target.files);
            event.target.value = "";
          }}
          aria-label="Upload reference images"
        />
        <div className="mx-auto grid h-12 w-12 place-items-center rounded-full border-2 border-lime text-lime">
          {uploading ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <UploadCloud className="h-5 w-5" />
          )}
        </div>
        <p className="mt-3 text-sm font-medium">
          {uploading ? "Uploading…" : "Drop refs here, or browse"}
        </p>
        <p className="mt-1 font-mono text-[9px] uppercase tracking-wider text-content-muted">
          JPG / PNG / WebP / PDF · max 8MB · up to 6
        </p>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading || items.length >= 6}
          className="btn-outline mt-4 !py-2 text-[10px]"
        >
          <ImagePlus className="h-3.5 w-3.5" /> Choose files
        </button>
      </div>

      {unavailable && (
        <p className="mt-2 rounded-xl bg-hotpink/10 p-3 text-[11px] text-hotpink">
          Cloudinary isn't configured in this environment, so files can't be attached. You
          can still send the brief and share refs on WhatsApp.
        </p>
      )}

      {items.length > 0 && (
        <ul className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
          {items.map((item, index) => (
            <motion.li
              key={item.url}
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.05, type: "spring", stiffness: 300, damping: 20 }}
              className="group relative aspect-square overflow-hidden rounded-xl border border-content/15 bg-surface-soft"
            >
              {item.preview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={item.preview}
                  alt={`Reference: ${item.name}`}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="grid h-full w-full place-items-center text-[10px] text-content-muted">
                  PDF
                </div>
              )}
              <button
                type="button"
                onClick={() => remove(item)}
                aria-label={`Remove ${item.name}`}
                className="absolute right-1 top-1 rounded-full bg-ink/80 p-1.5 text-paper opacity-0 transition group-hover:opacity-100 focus-visible:opacity-100"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </motion.li>
          ))}
        </ul>
      )}
    </div>
  );
}
