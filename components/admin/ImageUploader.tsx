"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { GripVertical, Loader2, Star, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";

export function ImageUploader({
  value,
  onChange,
  max = 8,
}: {
  value: string[];
  onChange: (images: string[]) => void;
  max?: number;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [url, setUrl] = useState("");
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  async function upload(files: FileList) {
    setUploading(true);
    try {
      const signResponse = await fetch("/api/admin/uploads/sign", { method: "POST" });
      const sign = (await signResponse.json()) as {
        configured?: boolean;
        error?: string;
        apiKey?: string;
        timestamp?: number;
        folder?: string;
        allowedFormats?: string;
        signature?: string;
        uploadUrl?: string;
      };
      if (!signResponse.ok || !sign.configured) {
        throw new Error(sign.error || "Cloudinary is not configured — paste image URLs instead.");
      }

      const uploaded: string[] = [];
      for (const file of Array.from(files).slice(0, max - value.length)) {
        if (file.size > 8 * 1024 * 1024) {
          toast.error(`${file.name} is over 8MB`);
          continue;
        }
        const body = new FormData();
        body.append("file", file);
        body.append("api_key", sign.apiKey!);
        body.append("timestamp", String(sign.timestamp));
        body.append("folder", sign.folder!);
        body.append("allowed_formats", sign.allowedFormats!);
        body.append("signature", sign.signature!);
        const response = await fetch(sign.uploadUrl!, { method: "POST", body });
        if (!response.ok) {
          toast.error(`${file.name} failed to upload`);
          continue;
        }
        const result = (await response.json()) as { secure_url?: string };
        if (result.secure_url) uploaded.push(result.secure_url);
      }

      if (uploaded.length) {
        onChange([...value, ...uploaded].slice(0, max));
        toast.success(`${uploaded.length} image(s) uploaded`);
      }
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setUploading(false);
    }
  }

  function addUrl() {
    if (!url.trim()) return;
    try {
      const parsed = new URL(url.trim());
      if (!["https:", "http:"].includes(parsed.protocol)) throw new Error();
    } catch {
      toast.error("Enter a valid image URL");
      return;
    }
    if (value.length >= max) return;
    onChange([...value, url.trim()]);
    setUrl("");
  }

  function move(from: number, to: number) {
    if (to < 0 || to >= value.length) return;
    const next = [...value];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    onChange(next);
  }

  function remove(index: number) {
    onChange(value.filter((_, i) => i !== index));
  }

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {value.map((image, index) => (
          <div
            key={`${image}-${index}`}
            draggable
            onDragStart={() => setDragIndex(index)}
            onDragOver={(event) => event.preventDefault()}
            onDrop={() => {
              if (dragIndex !== null) move(dragIndex, index);
              setDragIndex(null);
            }}
            className="group relative h-28 w-24 overflow-hidden rounded-xl border border-content/15 bg-surface-soft"
          >
            <Image src={image} alt={`Product image ${index + 1}`} fill sizes="96px" className="object-cover" />
            <span className="absolute left-1 top-1 rounded bg-ink/70 px-1 py-0.5 font-mono text-[8px] text-paper">
              {index === 0 ? "COVER" : index + 1}
            </span>
            <div className="absolute inset-x-1 bottom-1 flex justify-between opacity-0 transition group-hover:opacity-100 focus-within:opacity-100">
              <button
                type="button"
                onClick={() => move(index, 0)}
                aria-label="Set as cover image"
                className="rounded bg-ink/80 p-1 text-lime hover:bg-lime hover:text-ink"
              >
                <Star className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={() => remove(index)}
                aria-label="Remove image"
                className="rounded bg-ink/80 p-1 text-hotpink hover:bg-hotpink hover:text-ink"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
            <span className="absolute right-1 top-1 text-paper/70">
              <GripVertical className="h-3 w-3" />
            </span>
          </div>
        ))}

        {value.length < max && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="grid h-28 w-24 place-items-center rounded-xl border-2 border-dashed border-content/20 text-content-muted transition hover:border-lime hover:text-lime"
          >
            {uploading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Upload className="h-5 w-5" />}
            <span className="mt-1 font-mono text-[8px] uppercase tracking-wider">
              {uploading ? "Uploading" : "Upload"}
            </span>
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        className="sr-only"
        onChange={(event) => {
          if (event.target.files?.length) void upload(event.target.files);
          event.target.value = "";
        }}
      />

      <div className="mt-2 flex gap-1.5">
        <input
          value={url}
          onChange={(event) => setUrl(event.target.value)}
          placeholder="…or paste an image URL"
          className="field !py-2 text-xs"
          aria-label="Image URL"
        />
        <button type="button" onClick={addUrl} className="btn-outline shrink-0 !px-3 !py-2 text-[10px]">
          Add
        </button>
      </div>
      <p className="mt-1 font-mono text-[8px] uppercase tracking-wider text-content-muted">
        Drag to reorder · star sets the cover · max {max}
      </p>
    </div>
  );
}
