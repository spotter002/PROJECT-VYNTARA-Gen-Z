"use client";

import { useEffect, useState } from "react";

type Health = {
  ok: boolean;
  checkedAt?: string;
  app?: { ok: boolean; error?: string };
  database?: { ok: boolean; error?: string; code?: string };
  env?: Record<string, boolean>;
  error?: string;
};

const MASKED = /server components render|omitted in production/i;

export function ErrorDetails({
  error,
  scope,
}: {
  error: Error & { digest?: string };
  scope?: string;
}) {
  const [health, setHealth] = useState<Health | null>(null);
  const [loading, setLoading] = useState(true);
  const [copyNote, setCopyNote] = useState("");

  useEffect(() => {
    console.error(`[error-boundary${scope ? `:${scope}` : ""}]`, error);
  }, [error, scope]);

  useEffect(() => {
    let alive = true;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);

    fetch("/api/system/health", { cache: "no-store", signal: controller.signal })
      .then((res) => res.json() as Promise<Health>)
      .then((data) => {
        if (alive) setHealth(data);
      })
      .catch((cause: unknown) => {
        if (!alive) return;
        setHealth({
          ok: false,
          error:
            cause instanceof Error
              ? `Could not reach /api/system/health: ${cause.message}`
              : "Could not reach /api/system/health.",
        });
      })
      .finally(() => {
        clearTimeout(timer);
        if (alive) setLoading(false);
      });

    return () => {
      alive = false;
      controller.abort();
      clearTimeout(timer);
    };
  }, []);

  const message = error?.message?.trim() || "The server returned no error message.";
  const masked = MASKED.test(message);
  const stack = typeof error?.stack === "string" ? error.stack : "";
  const report = [
    `scope: ${scope ?? "app"}`,
    `name: ${error?.name ?? "Error"}`,
    `message: ${message}`,
    `digest: ${error?.digest ?? "none"}`,
    health ? `health: ${JSON.stringify(health)}` : "health: not checked",
  ].join("\n");

  async function copyReport() {
    try {
      await navigator.clipboard.writeText(report);
      setCopyNote("Copied");
    } catch {
      setCopyNote("Copy failed — select the text manually");
    }
  }

  return (
    <div className="mt-7 w-full rounded-chunk border border-ink/15 bg-ink/[0.03] p-4 text-left">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="label-mono text-hotpink">Exact error</p>
        <button
          type="button"
          onClick={copyReport}
          className="font-mono text-[10px] uppercase tracking-wider text-content-muted underline underline-offset-4"
        >
          {copyNote || "Copy report"}
        </button>
      </div>

      <p className="mt-3 break-words font-mono text-xs leading-relaxed text-ink">
        <span className="text-hotpink">{error?.name ?? "Error"}:</span> {message}
      </p>

      {error?.digest ? (
        <p className="mt-2 break-all font-mono text-[11px] text-content-muted">
          digest: {error.digest}
        </p>
      ) : null}

      {masked ? (
        <p className="mt-2 text-xs leading-relaxed text-content-muted">
          This build hides server-side messages from the browser. The digest above matches the
          full stack printed in the server log. The live health check below usually names the
          cause (database down, missing env var, unreachable service).
        </p>
      ) : null}

      <div className="mt-4 border-t border-ink/10 pt-3">
        <p className="label-mono text-content-muted">Live health check</p>
        {loading ? (
          <p className="mt-2 font-mono text-[11px] text-content-muted">Checking…</p>
        ) : health ? (
          <ul className="mt-2 space-y-1 font-mono text-[11px] leading-relaxed">
            <li className={health.database?.ok ? "text-emerald-700" : "text-hotpink"}>
              database: {health.database?.ok ? "ok" : "FAILED"}
              {!health.database?.ok && health.database?.error ? ` — ${health.database.error}` : ""}
              {!health.database?.ok && health.database?.code ? ` (${health.database.code})` : ""}
            </li>
            <li className={health.app?.ok ? "text-emerald-700" : "text-hotpink"}>
              app: {health.app?.ok ? "ok" : `FAILED${health.app?.error ? ` — ${health.app.error}` : ""}`}
            </li>
            {health.env ? (
              <li className="text-content-muted">
                env: {Object.entries(health.env)
                  .map(([key, present]) => `${key}=${present ? "set" : "MISSING"}`)
                  .join(", ")}
              </li>
            ) : null}
            {health.error ? <li className="text-hotpink">health route: {health.error}</li> : null}
            {health.checkedAt ? (
              <li className="text-content-muted">checked at: {health.checkedAt}</li>
            ) : null}
          </ul>
        ) : (
          <p className="mt-2 font-mono text-[11px] text-hotpink">Health check returned nothing.</p>
        )}
      </div>

      {stack ? (
        <details className="mt-4 border-t border-ink/10 pt-3">
          <summary className="cursor-pointer font-mono text-[10px] uppercase tracking-wider text-content-muted">
            Stack trace
          </summary>
          <pre className="mt-2 max-h-64 overflow-auto whitespace-pre-wrap break-words rounded bg-ink/5 p-3 font-mono text-[10px] leading-relaxed text-content-muted">
            {stack}
          </pre>
        </details>
      ) : null}
    </div>
  );
}
