"use client";

import { SmoothScroll } from "@/components/providers/SmoothScroll";
import { Preloader } from "@/components/layout/Preloader";
import { ScrollProgress } from "@/components/layout/ScrollProgress";

export function StoreEffects() {
  return (
    <>
      <SmoothScroll />
      <ScrollProgress />
      <Preloader />
    </>
  );
}
