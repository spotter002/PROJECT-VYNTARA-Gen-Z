"use client";

import { useEffect } from "react";

const MONO = "ui-monospace, SFMono-Regular, Menlo, monospace";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[global]", error);
  }, [error]);

  const message = error?.message?.trim() || "The server returned no error message.";

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          background: "#0B0B0F",
          color: "#F5F3EE",
          padding: "48px 20px",
          fontFamily:
            "Inter, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif",
        }}
      >
        <div style={{ maxWidth: 760, margin: "0 auto" }}>
          <p
            style={{
              fontFamily: MONO,
              fontSize: 11,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "#C6FF3D",
              margin: 0,
            }}
          >
            Fatal error
          </p>
          <h1 style={{ fontSize: 34, lineHeight: 1.1, margin: "12px 0 0" }}>
            The app layout failed to render.
          </h1>
          <p style={{ marginTop: 12, fontSize: 14, color: "rgba(245,243,238,0.65)" }}>
            This error happened before the page shell could load, so the full diagnostics panel
            is unavailable. The exact message is below.
          </p>

          <div
            style={{
              marginTop: 24,
              border: "1px solid rgba(245,243,238,0.18)",
              borderRadius: 16,
              padding: 16,
              background: "rgba(245,243,238,0.04)",
            }}
          >
            <p
              style={{
                fontFamily: MONO,
                fontSize: 11,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                color: "#FF3D8B",
                margin: 0,
              }}
            >
              Exact error
            </p>
            <p style={{ fontFamily: MONO, fontSize: 12, lineHeight: 1.6, marginTop: 12 }}>
              <strong style={{ color: "#FF3D8B" }}>{error?.name ?? "Error"}:</strong> {message}
            </p>
            {error?.digest ? (
              <p
                style={{
                  fontFamily: MONO,
                  fontSize: 11,
                  color: "rgba(245,243,238,0.55)",
                  marginTop: 8,
                  wordBreak: "break-all",
                }}
              >
                digest: {error.digest}
              </p>
            ) : null}
            {error?.stack ? (
              <pre
                style={{
                  fontFamily: MONO,
                  fontSize: 10,
                  lineHeight: 1.6,
                  marginTop: 16,
                  maxHeight: 260,
                  overflow: "auto",
                  whiteSpace: "pre-wrap",
                  wordBreak: "break-word",
                  color: "rgba(245,243,238,0.6)",
                }}
              >
                {error.stack}
              </pre>
            ) : null}
          </div>

          <button
            type="button"
            onClick={reset}
            style={{
              marginTop: 24,
              border: 0,
              borderRadius: 999,
              padding: "12px 22px",
              background: "#C6FF3D",
              color: "#0B0B0F",
              fontFamily: MONO,
              fontSize: 12,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              cursor: "pointer",
            }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
