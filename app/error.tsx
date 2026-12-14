"use client";

import Link from "next/link";
import { useEffect } from "react";
import { ErrorDetails } from "@/components/system/ErrorDetails";

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[app]", error);
  }, [error]);

  return (
    <main className="min-h-screen bg-ink px-5 py-16 text-paper">
      <div className="mx-auto w-full max-w-2xl">
        <p className="label-mono text-lime">Error</p>
        <h1 className="display mt-2 text-3xl sm:text-5xl">This page broke.</h1>
        <p className="mt-3 text-sm text-paper/60">
          The screen below shows exactly what failed, plus a live check of the app and database.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" onClick={reset} className="btn-primary">
            Try again
          </button>
          <Link href="/" className="btn-outline border-paper/30 text-paper">
            Home
          </Link>
        </div>
        <div className="rounded-chunk bg-paper/95 p-4 text-ink">
          <ErrorDetails error={error} scope="app" />
        </div>
      </div>
    </main>
  );
}
