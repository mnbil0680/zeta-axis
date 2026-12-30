import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, Check } from "lucide-react";
import { BrandLogo } from "@/components/layout/navbar/BrandLogo";

export function AuthShell({
  eyebrow,
  title,
  description,
  highlights,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  highlights: string[];
  children: ReactNode;
}) {
  return (
    <main id="main" className="grid min-h-screen bg-canvas lg:grid-cols-[1.05fr_0.95fr]">
      <section className="relative isolate hidden overflow-hidden bg-[linear-gradient(145deg,#0e122a_0%,#161642_48%,#3b1d7a_100%)] p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <span
          aria-hidden
          className="absolute -left-24 top-24 size-96 rounded-full bg-brand/35 blur-3xl"
        />
        <span
          aria-hidden
          className="absolute -bottom-32 -right-24 size-96 rounded-full bg-brand-blue/25 blur-3xl"
        />
        <div className="relative">
          <Link href="/" className="inline-flex items-center gap-2.5 text-white">
            <span className="grid size-9 place-items-center rounded-xl bg-white/10 text-lg font-extrabold ring-1 ring-white/20">
              Z
            </span>
            <span className="text-xl font-extrabold tracking-[-0.03em]">ZetaAxis</span>
          </Link>
        </div>

        <div className="relative max-w-xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-200">
            {eyebrow}
          </p>
          <h1 className="mt-4 text-4xl font-bold leading-[1.1] tracking-[-0.03em]">
            {title}
          </h1>
          <p className="mt-4 text-base leading-7 text-white/70">{description}</p>
          <ul className="mt-8 space-y-3">
            {highlights.map((item) => (
              <li key={item} className="flex items-start gap-3 text-sm text-white/85">
                <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-white/12 text-brand-200">
                  <Check className="size-3" aria-hidden />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-white/45">
          Secure role-based access · ZetaAxis operations platform
        </p>
      </section>

      <section className="flex flex-col px-4 py-8 sm:px-8 lg:px-12">
        <div className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center">
          <div className="mb-8 flex items-center justify-between">
            <div className="lg:hidden">
              <BrandLogo />
            </div>
            <Link
              href="/"
              className="ml-auto inline-flex items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-brand"
            >
              <ArrowLeft className="size-4" aria-hidden />
              Back to store
            </Link>
          </div>
          {children}
        </div>
      </section>
    </main>
  );
}
