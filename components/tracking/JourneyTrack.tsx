import { cn } from "@/lib/utils";
import type { TimelineStep } from "@/lib/domain/status";

/** Compact horizontal version of the journey, hidden on small screens. */
export function JourneyTrack({ steps }: { steps: TimelineStep[] }) {
  return (
    <ol className="hidden items-start justify-between gap-1 md:flex" aria-label="Order journey">
      {steps.map((step, index) => {
        const done = step.state === "done";
        const current = step.state === "current";
        return (
          <li key={step.key} className="relative flex flex-1 flex-col items-center text-center">
            {index < steps.length - 1 ? (
              <span
                aria-hidden
                className={cn(
                  "absolute left-1/2 top-4 h-0.5 w-full",
                  done ? "bg-success" : "bg-border",
                )}
              />
            ) : null}
            <span
              className={cn(
                "relative z-10 grid size-8 place-items-center rounded-full border-2 text-[11px] font-bold",
                done && "border-success bg-success text-white",
                current && "border-brand bg-brand text-white shadow-glow",
                step.state === "upcoming" && "border-border bg-background text-muted",
              )}
              aria-current={current ? "step" : undefined}
            >
              {done ? "✓" : index + 1}
            </span>
            <span
              className={cn(
                "mt-2 max-w-[12ch] text-[11px] font-semibold leading-tight",
                current ? "text-brand" : done ? "text-foreground" : "text-muted",
              )}
            >
              {step.label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
