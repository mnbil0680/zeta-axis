import Link from "next/link";
import {
  Coffee,
  Home,
  Pencil,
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
  const featured = categories.slice(0, 4);

  return (
    <section aria-label="Shop by category" className="bg-canvas">
      <div className="mx-auto w-full max-w-[1536px] px-4 pt-3 sm:px-6 lg:px-8">
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
          {featured.map((category) => {
            const Icon = categoryIcons[category.id] ?? Sparkles;
            return (
              <li key={category.id}>
                <Link
                  href={`/store?category=${category.slug}`}
                  className="group flex h-[63px] items-center gap-3 rounded-2xl border border-card-line bg-surface px-3 transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-brand/25 hover:shadow-card"
                >
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-white text-brand shadow-sm">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[14px] font-bold text-foreground">
                      {category.name}
                    </span>
                    <span className="mt-0.5 line-clamp-2 block text-[11px] leading-[13px] text-muted">
                      {category.subtitle}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}

          <li>
            <Link
              href="/services/custom-order"
              className="group flex h-[63px] items-center gap-3 rounded-2xl border border-brand-200 bg-brand-200/70 px-3 transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-card"
            >
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand text-white shadow-sm">
                <Pencil className="size-5" aria-hidden />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-[14px] font-bold text-foreground">
                  Custom Design
                </span>
                <span className="mt-0.5 block truncate text-[11px] leading-[13px] text-ink-700">
                  Create your own
                </span>
              </span>
            </Link>
          </li>

          <li>
            <Link
              href="/services"
              className="group flex h-[63px] items-center gap-3 rounded-2xl border border-info-bg bg-wash-blue px-3 transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-card"
            >
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-white text-brand shadow-sm">
                <Wrench className="size-5" aria-hidden />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-[14px] font-bold text-foreground">
                  Services
                </span>
                <span className="mt-0.5 block truncate text-[11px] leading-[13px] text-muted">
                  Printing & embroidery
                </span>
              </span>
            </Link>
          </li>
        </ul>
      </div>
    </section>
  );
}
