"use client";

import Link from "next/link";
import { useId } from "react";

export function BrandLogo() {
  const gradientId = `zeta-mark-${useId().replace(/:/g, "")}`;

  return (
    <Link
      href="/"
      aria-label="ZetaAxis home"
      className="flex shrink-0 items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
    >
      <svg viewBox="0 0 32 32" className="size-8" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id={gradientId} x1="5" y1="4" x2="27" y2="28" gradientUnits="userSpaceOnUse">
            <stop stopColor="#8B2BEF" />
            <stop offset="1" stopColor="#7118E8" />
          </linearGradient>
        </defs>
        <path
          d="M5 4h22v5H5z M5 23h22v5H5z M27 9L10 23H5L22 9h5z"
          fill={`url(#${gradientId})`}
        />
      </svg>
      <span className="text-[18px] font-bold tracking-[-0.02em] text-foreground sm:text-[19px]">
        ZetaAxis
      </span>
    </Link>
  );
}
