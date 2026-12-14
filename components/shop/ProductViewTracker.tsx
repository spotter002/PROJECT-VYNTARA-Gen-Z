"use client";

import { useEffect } from "react";

export function ProductViewTracker({ name }: { name: string }) {
  useEffect(() => {
    try {
      const raw = localStorage.getItem("vyntara_recent");
      const list: string[] = raw ? JSON.parse(raw) : [];
      const next = [name, ...list.filter((item) => item !== name)].slice(0, 8);
      localStorage.setItem("vyntara_recent", JSON.stringify(next));
    } catch {
      // ignore
    }
  }, [name]);
  return null;
}
