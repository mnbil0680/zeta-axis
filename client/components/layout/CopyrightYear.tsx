"use client";

import { useHydrated } from "@/lib/hooks/use-hydrated";

/** Renders the current year after hydration to avoid build-time clock access. */
export function CopyrightYear({ fallback = 2026 }: { fallback?: number }) {
  const hydrated = useHydrated();

  return <>{hydrated ? new Date().getFullYear() : fallback}</>;
}
