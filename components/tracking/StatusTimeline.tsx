import { Check } from "lucide-react";
import type { TimelineStep } from "@/lib/domain/status";
import { cn, formatDateTime } from "@/lib/utils";

const stateStyles = {
  done: {
    circle: "border-success bg-success text-white",
    line: "bg-success",
    label: "text-foreground",
  },
  current: {
    circle: "border-brand bg-brand text-white shadow-glow",
    line: "bg-border",
    label: "text-foreground",
  },
  upcoming: {
    circle: "border-border bg-background text-muted",
    line: "bg-border",
    label: "text-muted",
  },
} as const;

export function StatusTimeline({ steps }: { steps: TimelineStep[] }) {
  return (
    <ol className="flex flex-col">
      {steps.map((step, index) => {
        const styles = stateStyles[step.state];
        const last = index === steps.length - 1;
        return (
          <li key={step.key} className="flex gap-3.5">
            <div className="flex flex-col items-center">
              <span
                className={cn(
                  "grid size-7 shrink-0 place-items-center rounded-full border-2 text-[11px] font-bold",
                  styles.circle,
                )}
                aria-current={step.state === "current" ? "step" : undefined}
              >
                {step.state === "done" ? (
                  <Check className="size-3.5" aria-hidden />
                ) : (
                  <span aria-hidden>{index + 1}</span>
                )}
              </span>
              {!last ? <span className={cn("w-0.5 flex-1", styles.line)} aria-hidden /> : null}
            </div>
            <div className={cn("pb-6", last && "pb-0")}>
              <p className={cn("flex flex-wrap items-center gap-2 text-sm font-semibold", styles.label)}>
                {step.label}
                {step.state === "current" ? (
                  <span className="rounded-full bg-brand px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                    Now
                  </span>
                ) : null}
              </p>
              <p className="mt-0.5 text-[13px] leading-5 text-muted">{step.description}</p>
              {step.at ? (
                <p className="mt-1 text-[11px] font-medium uppercase tracking-wide text-muted/80">
                  {formatDateTime(step.at)}
                </p>
              ) : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
