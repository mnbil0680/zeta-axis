import type { Metadata } from "next";
import Link from "next/link";
import { Paintbrush, PackageCheck, ShoppingBag, Sparkles, Truck, UserRound } from "lucide-react";
import { ProsePage, ProseSection } from "@/components/layout/ProsePage";
import { buttonStyles } from "@/components/ui/button-styles";

export const metadata: Metadata = {
  title: "How it works",
  description: "From browsing to delivery — how ZetaAxis works.",
};

const steps = [
  {
    title: "Browse or brief",
    description:
      "Shop ready-made products in the official store, or send a brief for something custom.",
    icon: ShoppingBag,
  },
  {
    title: "Design & confirm",
    description:
      "For custom orders we confirm materials, print specs and a quote before anything is made.",
    icon: Paintbrush,
  },
  {
    title: "We manufacture",
    description:
      "Our team and vetted partner ateliers produce your order and check it against the brief.",
    icon: Sparkles,
  },
  {
    title: "Quality check",
    description: "Every piece is inspected and packed before it leaves the workshop.",
    icon: PackageCheck,
  },
  {
    title: "Delivered to you",
    description: "We ship across Egypt and keep the status of your order up to date.",
    icon: Truck,
  },
];

export default function HowItWorksPage() {
  return (
    <ProsePage
      breadcrumb="How it works"
      eyebrow="The process"
      title="From your idea to your doorstep"
      description="ZetaAxis brings design, manufacturing and delivery into one order — whether you are buying a ready-made product or making something new."
    >
      <ol className="grid gap-3 sm:grid-cols-2">
        {steps.map((step, index) => {
          const Icon = step.icon;
          return (
            <li
              key={step.title}
              className="rounded-3xl border border-border bg-white p-5 shadow-card last:sm:col-span-2"
            >
              <div className="flex items-center justify-between">
                <span className="grid size-10 place-items-center rounded-xl bg-brand-soft text-brand">
                  <Icon className="size-5" aria-hidden />
                </span>
                <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted">
                  Step {index + 1}
                </span>
              </div>
              <h2 className="mt-3 text-base font-bold text-foreground">{step.title}</h2>
              <p className="mt-1 text-sm leading-6 text-muted">{step.description}</p>
            </li>
          );
        })}
      </ol>

      <ProseSection title="Guest checkout, no account needed">
        <p className="flex items-start gap-2">
          <UserRound className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden />
          You can order without creating an account. Keep your order ID — you will need it, plus
          your phone number, to track the order later.
        </p>
      </ProseSection>

      <div className="flex flex-wrap gap-2.5">
        <Link href="/store" className={buttonStyles("primary", "md")}>
          Shop ready-made
        </Link>
        <Link href="/services/custom-order" className={buttonStyles("secondary", "md")}>
          Start a custom order
        </Link>
      </div>
    </ProsePage>
  );
}
