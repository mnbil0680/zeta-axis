import Link from "next/link";
import { ArrowRight, Paintbrush, PackageCheck, Sparkles, Truck } from "lucide-react";
import { buttonStyles } from "@/components/ui/button-styles";

const steps = [
  { title: "Design", description: "Bring an idea or pick a product to customise.", icon: Paintbrush },
  { title: "Manufacture", description: "We produce it with vetted partners in Egypt.", icon: Sparkles },
  { title: "Quality check", description: "Every piece is inspected before it ships.", icon: PackageCheck },
  { title: "Deliver", description: "Track it from production floor to your door.", icon: Truck },
];

export function JourneyBand() {
  return (
    <section aria-labelledby="journey-heading" className="bg-canvas pb-14 lg:pb-20">
      <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="relative isolate overflow-hidden rounded-[2rem] bg-[linear-gradient(115deg,#12102c_0%,#1c1547_45%,#3a1c76_100%)] px-6 py-10 text-white sm:px-10 lg:px-12 lg:py-14">
          <span
            aria-hidden
            className="absolute -right-20 -top-24 size-72 rounded-full bg-brand/30 blur-3xl"
          />
          <span
            aria-hidden
            className="absolute -bottom-24 left-1/4 size-72 rounded-full bg-brand-blue/20 blur-3xl"
          />

          <div className="relative grid gap-8 lg:grid-cols-[1.1fr_1.6fr] lg:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-200">
                Your creation&apos;s journey
              </p>
              <h2 id="journey-heading" className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                From your idea to your doorstep
              </h2>
              <p className="mt-3 max-w-md text-sm leading-6 text-white/70">
                One team, one order, one timeline. You always know what is happening and what comes
                next — whether it is ready-made or made just for you.
              </p>
              <div className="mt-6 flex flex-wrap gap-2.5">
                <Link href="/store" className={buttonStyles("onDark", "md")}>
                  Shop ready-made
                </Link>
                <Link
                  href="/services/custom-order"
                  className="inline-flex h-11 items-center gap-2 rounded-full border border-white/25 px-5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
                >
                  Request a custom order
                  <ArrowRight className="size-4" aria-hidden />
                </Link>
              </div>
            </div>

            <ol className="grid gap-3 sm:grid-cols-2">
              {steps.map((step, index) => {
                const Icon = step.icon;
                return (
                  <li
                    key={step.title}
                    className="rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="grid size-8 place-items-center rounded-lg bg-white/10 text-brand-200">
                        <Icon className="size-4" aria-hidden />
                      </span>
                      <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/45">
                        Step {index + 1}
                      </span>
                    </div>
                    <h3 className="mt-2.5 text-sm font-semibold">{step.title}</h3>
                    <p className="mt-1 text-[13px] leading-5 text-white/65">{step.description}</p>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
