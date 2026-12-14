"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

function getSessionId() {
  try {
    let id = sessionStorage.getItem("vyntara:sid");
    if (!id) {
      id = crypto.randomUUID();
      sessionStorage.setItem("vyntara:sid", id);
    }
    return id;
  } catch {
    return undefined;
  }
}

export function Analytics() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin")) return;
    const timer = setTimeout(() => {
      void fetch("/api/analytics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "page_view",
          path: pathname,
          sessionId: getSessionId(),
        }),
        keepalive: true,
      }).catch(() => undefined);
    }, 400);
    return () => clearTimeout(timer);
  }, [pathname]);

  return null;
}
