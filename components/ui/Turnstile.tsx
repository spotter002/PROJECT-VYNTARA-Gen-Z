"use client";

import { useEffect, useRef } from "react";

declare global {
  interface Window {
    turnstile?: {
      render: (
        element: HTMLElement,
        options: {
          sitekey: string;
          callback: (token: string) => void;
          "expired-callback"?: () => void;
          theme?: "dark" | "light" | "auto";
          size?: "normal" | "compact" | "invisible";
        }
      ) => string;
      reset: (widgetId?: string) => void;
    };
  }
}

/**
 * Renders only when NEXT_PUBLIC_TURNSTILE_SITE_KEY is configured.
 * The token is verified server-side in lib/security.ts.
 */
export function Turnstile({
  onToken,
  theme = "dark",
}: {
  onToken: (token: string | undefined) => void;
  theme?: "dark" | "light" | "auto";
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  useEffect(() => {
    if (!siteKey || !containerRef.current) return;
    const container = containerRef.current;
    let widgetId: string | undefined;

    const render = () => {
      if (!window.turnstile) return;
      widgetId = window.turnstile.render(container, {
        sitekey: siteKey,
        theme,
        size: "invisible",
        callback: (token) => onToken(token),
        "expired-callback": () => onToken(undefined),
      });
    };

    if (window.turnstile) {
      render();
    } else {
      const script = document.createElement("script");
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      script.defer = true;
      script.onload = render;
      document.head.appendChild(script);
    }

    return () => {
      if (widgetId && window.turnstile) {
        try {
          window.turnstile.reset(widgetId);
        } catch {
          // widget already removed
        }
      }
    };
  }, [siteKey, theme, onToken]);

  if (!siteKey) return null;
  return <div ref={containerRef} className="mt-2" aria-hidden="true" />;
}
