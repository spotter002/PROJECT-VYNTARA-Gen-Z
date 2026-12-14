"use client";

import Image from "next/image";
import { useState } from "react";
import { motion } from "framer-motion";
import { ZoomIn, ZoomOut } from "lucide-react";
import { BLUR_DATA_URL, cn } from "@/lib/utils";

export function ProductGallery({
  images,
  alt,
  activeIndex,
  onIndexChange,
}: {
  images: string[];
  alt: string;
  activeIndex: number;
  onIndexChange: (index: number) => void;
}) {
  const [zoom, setZoom] = useState(false);
  const [origin, setOrigin] = useState("50% 50%");

  const safeIndex = Math.min(Math.max(activeIndex, 0), images.length - 1);

  return (
    <div className="flex flex-col-reverse gap-3 sm:flex-row">
      <div className="flex gap-2 overflow-x-auto no-scrollbar sm:flex-col sm:overflow-visible">
        {images.map((image, index) => (
          <button
            key={`${image}-${index}`}
            type="button"
            onClick={() => onIndexChange(index)}
            aria-label={`View image ${index + 1} of ${images.length}`}
            aria-current={safeIndex === index}
            className={cn(
              "relative h-16 w-14 shrink-0 overflow-hidden rounded-xl border-2 bg-surface-soft transition sm:h-20 sm:w-16",
              safeIndex === index ? "border-lime" : "border-transparent opacity-60 hover:opacity-100"
            )}
          >
            <Image
              src={image}
              alt=""
              fill
              sizes="64px"
              placeholder="blur"
              blurDataURL={BLUR_DATA_URL}
              className="object-cover"
            />
          </button>
        ))}
      </div>

      <div className="relative flex-1">
        <motion.div
          key={images[safeIndex]}
          initial={{ opacity: 0.3 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.35 }}
          className="group relative aspect-[4/5] w-full overflow-hidden rounded-chunk border border-content/15 bg-surface-soft"
          onMouseMove={(event) => {
            if (!zoom) return;
            const rect = event.currentTarget.getBoundingClientRect();
            setOrigin(
              `${((event.clientX - rect.left) / rect.width) * 100}% ${
                ((event.clientY - rect.top) / rect.height) * 100
              }%`
            );
          }}
          onMouseLeave={() => setZoom(false)}
        >
          <Image
            src={images[safeIndex]}
            alt={`${alt} — view ${safeIndex + 1}`}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            placeholder="blur"
            blurDataURL={BLUR_DATA_URL}
            data-product-image
            style={{
              transformOrigin: origin,
              transform: zoom ? "scale(1.9)" : "scale(1)",
              transition: "transform .35s ease-out",
            }}
            className="object-cover"
          />
        </motion.div>

        <div className="absolute bottom-3 right-3 flex gap-1.5">
          <button
            type="button"
            onClick={() => setZoom((value) => !value)}
            aria-label={zoom ? "Zoom out" : "Zoom in"}
            aria-pressed={zoom}
            className="grid h-9 w-9 place-items-center rounded-full border border-ink/20 bg-surface/85 text-content backdrop-blur transition hover:bg-lime hover:text-ink"
          >
            {zoom ? <ZoomOut className="h-4 w-4" /> : <ZoomIn className="h-4 w-4" />}
          </button>
        </div>

        <div className="absolute bottom-3 left-3 flex gap-1" aria-hidden="true">
          {images.map((image, index) => (
            <span
              key={`${image}-dot-${index}`}
              className={cn(
                "h-1.5 rounded-full transition-all",
                safeIndex === index ? "w-5 bg-lime" : "w-1.5 bg-paper/50"
              )}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
