"use client";

import { useRef } from "react";
import Link from "next/link";
import { ArrowRight, Play, ShoppingBag, Sparkles } from "lucide-react";
import { heroActions } from "./hero-data";
import { HowItWorksDialog } from "./HowItWorksDialog";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/45 focus-visible:ring-offset-2 focus-visible:ring-offset-white";

export function HeroActions() {
  const dialogRef = useRef<HTMLDialogElement>(null);

  return (
    <>
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-3">
        <Link
          href={heroActions.primary.href}
          className={`group inline-flex h-[46px] items-center gap-2.5 rounded-btn bg-[linear-gradient(90deg,#5622EA_0%,#7A3CF4_100%)] px-[22px] text-[15px] font-semibold text-white shadow-[0_12px_28px_-16px_rgba(86,34,234,0.7)] transition-[transform,box-shadow,filter] duration-250 hover:-translate-y-0.5 hover:shadow-[0_18px_36px_-16px_rgba(86,34,234,0.55)] hover:brightness-105 ${focusRing}`}
        >
          <Sparkles className="size-[18px]" aria-hidden="true" />
          <span>{heroActions.primary.label}</span>
          <ArrowRight
            className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>

        <Link
          href={heroActions.secondary.href}
          className={`inline-flex h-[46px] items-center gap-2.5 rounded-btn border-[1.5px] border-ink-950 bg-white px-[22px] text-[15px] font-semibold text-ink-950 transition-[background-color,border-color,color,box-shadow] duration-200 hover:border-brand hover:bg-brand-50 hover:text-brand ${focusRing}`}
        >
          <ShoppingBag className="size-[18px]" aria-hidden="true" />
          {heroActions.secondary.label}
        </Link>

        <button
          type="button"
          onClick={() => dialogRef.current?.showModal()}
          aria-haspopup="dialog"
          className={`inline-flex h-[46px] items-center gap-2.5 rounded-full px-1.5 text-[15px] font-semibold text-ink-950 transition-colors hover:text-brand ${focusRing}`}
        >
          <span className="grid size-7 place-items-center rounded-full border border-[#D9D5E8] bg-white/80 shadow-[0_8px_18px_-14px_rgba(16,16,47,0.55)]">
            <Play className="ml-0.5 size-3 fill-current" aria-hidden="true" />
          </span>
          {heroActions.video.label}
        </button>
      </div>

      <HowItWorksDialog dialogRef={dialogRef} />
    </>
  );
}
