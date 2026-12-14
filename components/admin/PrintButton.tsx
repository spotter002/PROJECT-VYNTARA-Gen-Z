"use client";

import { Printer } from "lucide-react";

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex items-center gap-2 rounded-full border-2 border-black bg-[#C6FF3D] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-black"
    >
      <Printer className="h-4 w-4" /> Print invoice
    </button>
  );
}
