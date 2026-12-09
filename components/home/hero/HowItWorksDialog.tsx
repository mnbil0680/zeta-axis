"use client";

import type { RefObject } from "react";
import { Play, Sparkles, X } from "lucide-react";
import { howItWorksSteps } from "./hero-data";

type HowItWorksDialogProps = {
  dialogRef: RefObject<HTMLDialogElement | null>;
};

export function HowItWorksDialog({ dialogRef }: HowItWorksDialogProps) {
  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="how-it-works-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
      className="m-auto w-[min(92vw,42rem)] rounded-3xl border-0 bg-white p-0 text-foreground shadow-[0_40px_120px_-40px_rgba(9,7,30,0.65)] backdrop:bg-[#0B0820]/60 backdrop:backdrop-blur-sm"
    >
      <div className="p-5 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-brand">
              <Sparkles className="size-3.5" aria-hidden="true" />
              How it works
            </p>
            <h2
              id="how-it-works-title"
              className="mt-1.5 text-xl font-bold tracking-[-0.02em]"
            >
              From idea to doorstep in four steps
            </h2>
          </div>
          <form method="dialog">
            <button
              type="submit"
              aria-label="Close dialog"
              className="grid size-9 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-surface hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </form>
        </div>

        <div className="relative mt-5 aspect-video overflow-hidden rounded-2xl bg-[linear-gradient(135deg,#1A1440_0%,#2A1160_55%,#7118E8_100%)]">
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-30 [background-image:linear-gradient(rgba(255,255,255,0.14)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.14)_1px,transparent_1px)] [background-size:38px_38px]"
          />
          <div
            aria-hidden="true"
            className="absolute -right-10 -top-10 size-48 rounded-full bg-white/10 blur-2xl"
          />
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2.5">
            <span className="grid size-14 place-items-center rounded-full border border-white/30 bg-white/15 text-white backdrop-blur">
              <Play className="ml-0.5 size-5 fill-current" aria-hidden="true" />
            </span>
            <p className="text-[13px] font-medium text-white/85">
              Studio walkthrough &middot; coming soon
            </p>
          </div>
        </div>

        <ol className="mt-5 grid gap-3 sm:grid-cols-2">
          {howItWorksSteps.map((step, index) => (
            <li
              key={step.title}
              className="rounded-2xl border border-border/70 bg-surface/60 p-3.5"
            >
              <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-brand">
                Step {index + 1}
              </span>
              <h3 className="mt-1 text-sm font-semibold text-foreground">{step.title}</h3>
              <p className="mt-0.5 text-[13px] leading-snug text-muted">
                {step.description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </dialog>
  );
}
