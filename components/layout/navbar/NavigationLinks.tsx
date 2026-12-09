"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MarketplaceDropdown } from "./MarketplaceDropdown";
import { navItems } from "./nav-config";
import { cn, isActive } from "./utils";

const linkBase =
  "relative inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40";

const activeClasses =
  "bg-brand-soft text-foreground after:absolute after:-bottom-0.5 after:left-1/2 after:h-0.5 after:w-4 after:-translate-x-1/2 after:rounded-full after:bg-brand";

const idleClasses = "text-foreground hover:bg-brand-soft/70 hover:text-brand";

export function NavigationLinks({ className }: { className?: string }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Main" className={cn("items-center gap-0.5 xl:gap-1", className)}>
      {navItems.map((item) => {
        if (item.kind === "menu") {
          return (
            <MarketplaceDropdown key={item.label} active={isActive(pathname, item.href)} />
          );
        }

        const active = isActive(pathname, item.href);
        const Icon = item.icon;

        if (item.href === "/store") {
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className="ml-1 inline-flex shrink-0 items-center whitespace-nowrap rounded-full bg-gradient-to-r from-brand to-brand-bright px-4 py-2 text-sm font-semibold text-brand-foreground shadow-sm transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:ring-offset-2"
            >
              {item.label}
            </Link>
          );
        }

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(linkBase, active ? activeClasses : idleClasses)}
          >
            {Icon ? <Icon className="size-3.5 text-brand" aria-hidden /> : null}
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
