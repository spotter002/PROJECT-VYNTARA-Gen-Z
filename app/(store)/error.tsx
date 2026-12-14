"use client";

import Link from "next/link";
import { ErrorDetails } from "@/components/system/ErrorDetails";

export default function StoreError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="container-x grid min-h-[60vh] place-items-center py-16 text-center">
      <div className="w-full max-w-2xl">
        <p className="label-mono text-hotpink">Something jammed</p>
        <h1 className="display mt-2 text-4xl sm:text-6xl">Bad press.</h1>
        <p className="mx-auto mt-3 max-w-sm text-sm text-content-muted">
          We hit a snag loading this section. Try again — or shout at us on WhatsApp.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <button type="button" onClick={reset} className="btn-primary">
            Try again
          </button>
          <Link href="/" className="btn-outline">
            Home
          </Link>
        </div>
        <ErrorDetails error={error} scope="store" />
      </div>
    </div>
  );
}
