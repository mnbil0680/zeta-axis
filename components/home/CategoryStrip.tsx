import Link from "next/link";
import {
  Coffee,
  Home,
  Shirt,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Tag,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import type { Category } from "@/lib/data/types";

const categoryIcons: Record<string, LucideIcon> = {
  apparel: Shirt,
  accessories: Tag,
  drinkware: Coffee,
  bags: ShoppingBag,
  tech: Smartphone,
  home: Home,
  office: Sparkles,
  limited: Sparkles,
};

export function CategoryStrip({ categories }: { categories: Category[] }) {
  return (
    <section aria-labelledby="categories-heading" className="bg-white">
      <div className="mx-auto w-full max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8 lg:py-14">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">Browse</p>
            <h2 id="categories-heading" className="mt-1.5 text-2xl font-bold tracking-tight sm:text-3xl">
              Shop by category
            </h2>
          </div>
          <Link
            href="/store"
            className="text-sm font-semibold text-brand transition-colors hover:text-brand-700"
          >
            View all products →
          </Link>
        </div>

        <div className="mt-7 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {categories.map((category) => {
            const Icon = categoryIcons[category.id] ?? Sparkles;
            const featured = category.id === "limited";
            return (
              <Link
                key={category.id}
                href={`/store?category=${category.slug}`}
                className={`group flex min-w-[150px] snap-start flex-col gap-3 rounded-3xl border p-4 transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-1 hover:shadow-float ${
                  featured
                    ? "border-brand/20 bg-[linear-gradient(150deg,#f1e9ff,#e4d6fd)]"
                    : "border-border bg-surface/70 hover:border-brand/25"
                }`}
              >
                <span
                  className={`grid size-11 place-items-center rounded-2xl ${
                    featured ? "bg-brand text-white" : "bg-white text-brand shadow-sm"
                  }`}
                >
                  <Icon className="size-5" aria-hidden />
                </span>
                <span>
                  <span className="block text-sm font-bold text-foreground">{category.name}</span>
                  <span className="mt-0.5 block text-[11px] leading-4 text-muted">
                    {category.subtitle}
                  </span>
                </span>
              </Link>
            );
          })}

          <Link
            href="/services/custom-order"
            className="group flex min-w-[150px] snap-start flex-col gap-3 rounded-3xl border border-brand/20 bg-[linear-gradient(150deg,#651BE0,#801FEF)] p-4 text-white transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-float"
          >
            <span className="grid size-11 place-items-center rounded-2xl bg-white/15">
              <Sparkles className="size-5" aria-hidden />
            </span>
            <span>
              <span className="block text-sm font-bold">Custom Design</span>
              <span className="mt-0.5 block text-[11px] leading-4 text-white/80">
                Create your own
              </span>
            </span>
          </Link>

          <Link
            href="/services"
            className="group flex min-w-[150px] snap-start flex-col gap-3 rounded-3xl border border-border bg-surface/70 p-4 transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-1 hover:border-brand/25 hover:shadow-float"
          >
            <span className="grid size-11 place-items-center rounded-2xl bg-white text-brand shadow-sm">
              <Wrench className="size-5" aria-hidden />
            </span>
            <span>
              <span className="block text-sm font-bold text-foreground">Services</span>
              <span className="mt-0.5 block text-[11px] leading-4 text-muted">
                Printing & embroidery
              </span>
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
