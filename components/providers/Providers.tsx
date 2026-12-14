"use client";

import type { ReactNode } from "react";
import { Toaster } from "sonner";
import { ThemeProvider } from "@/components/providers/ThemeProvider";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      {children}
      <Toaster
        position="top-center"
        offset={96}
        toastOptions={{
          style: {
            background: "#0B0B0F",
            color: "#F5F3EE",
            border: "1px solid rgba(198,255,61,0.35)",
            borderRadius: "16px",
            fontFamily: "var(--font-body)",
          },
        }}
      />
    </ThemeProvider>
  );
}
