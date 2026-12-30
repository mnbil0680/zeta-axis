"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState, type RefObject } from "react";
import { ChevronDown, Heart, UserRound, X } from "lucide-react";
import { marketplaceItems, navItems } from "./nav-config";
import { SearchBar } from "./SearchBar";
import { cn, isActive } from "./utils";

type MobileNavigationProps = {
  open: boolean;
  onClose: () => void;
  triggerRef: RefObject<HTMLButtonElement | null>;
};

export const MOBILE_NAV_ID = "mobile-navigation";

export function MobileNavigation({ open, onClose, triggerRef }: MobileNavigationProps) {
  const pathname = usePathname();
  const [marketOpen, setMarketOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const previousPathname = useRef(pathname);
  const wasOpen = useRef(false);
  const marketId = useId();

  useEffect(() => {
    if (previousPathname.current === pathname) return;
    previousPathname.current = pathname;
    onClose();
  }, [pathname, onClose]);

  useEffect(() => {
    if (open) {
      wasOpen.current = true;
      closeRef.current?.focus();
      return;
    }
    if (wasOpen.current) {
      wasOpen.current = false;
      triggerRef.current?.focus();
    }
  }, [open, triggerRef]);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
        return;
      }
      if (event.key !== "Tab" || !panelRef.current) return;

      const focusable = panelRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])',
      );
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  return (
    <div
      className={cn(
        "fixed inset-0 z-[60] lg:hidden",
        open ? "pointer-events-auto" : "pointer-events-none",
      )}
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close menu"
        onClick={onClose}
        className={cn(
          "absolute inset-0 bg-[#10102F]/45 backdrop-blur-[2px] transition-opacity duration-300",
          open ? "opacity-100" : "opacity-0",
        )}
      />

      <div
        id={MOBILE_NAV_ID}
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        aria-hidden={!open}
        inert={!open}
        className={cn(
          "absolute inset-y-0 right-0 flex w-80 max-w-[calc(100vw-3rem)] flex-col overflow-y-auto bg-background shadow-2xl transition-transform duration-300 ease-out",
          open ? "translate-x-0" : "translate-x-full",
        )}
      >
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
            Menu
          </span>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="grid size-9 place-items-center rounded-full text-foreground transition-colors hover:bg-brand-soft hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
          >
            <X className="size-5" aria-hidden />
          </button>
        </div>

        <div className="px-5 pt-4">
          <SearchBar onSubmitted={onClose} />
        </div>

        <nav aria-label="Mobile" className="flex flex-col gap-0.5 px-3 py-3">
          {navItems.map((item) => {
            if (item.kind === "menu") {
              return (
                <div key={item.label}>
                  <button
                    type="button"
                    onClick={() => setMarketOpen((value) => !value)}
                    aria-expanded={marketOpen}
                    aria-controls={marketId}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-3 text-left text-base font-semibold text-foreground transition-colors hover:bg-brand-soft/60 hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
                  >
                    {item.label}
                    <ChevronDown
                      className={cn(
                        "size-4 text-muted transition-transform duration-200",
                        marketOpen && "rotate-180",
                      )}
                      aria-hidden
                    />
                  </button>

                  <ul
                    id={marketId}
                    hidden={!marketOpen}
                    className="mb-1 ml-2 flex flex-col gap-0.5 border-l border-border pl-3"
                  >
                    {marketplaceItems.map((entry) => {
                      const Icon = entry.icon;
                      return (
                        <li key={entry.href}>
                          <Link
                            href={entry.href}
                            onClick={onClose}
                            className="flex items-center gap-2.5 rounded-lg px-2 py-2.5 text-sm font-medium text-muted transition-colors hover:bg-brand-soft/60 hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
                          >
                            <Icon className="size-4 shrink-0 text-brand" aria-hidden />
                            {entry.label}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            }

            if (item.href === "/store") {
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  aria-current={isActive(pathname, item.href) ? "page" : undefined}
                  className="mx-1 mt-1 inline-flex items-center justify-center rounded-full bg-gradient-to-r from-brand to-brand-bright px-4 py-3 text-base font-semibold text-brand-foreground shadow-sm transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:ring-offset-2"
                >
                  {item.label}
                </Link>
              );
            }

            const Icon = item.icon;
            const active = isActive(pathname, item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-2 rounded-xl px-3 py-3 text-base font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40",
                  active
                    ? "bg-brand-soft text-foreground"
                    : "text-foreground hover:bg-brand-soft/60 hover:text-brand",
                )}
              >
                {Icon ? <Icon className="size-4 text-brand" aria-hidden /> : null}
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto border-t border-border px-3 py-3">
          <Link
            href="/favorites"
            onClick={onClose}
            className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-brand-soft/60 hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
          >
            <Heart className="size-4 text-brand" aria-hidden />
            Wishlist
          </Link>
          <Link
            href="/dashboard"
            onClick={onClose}
            className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-brand-soft/60 hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
          >
            <UserRound className="size-4 text-brand" aria-hidden />
            Your account
          </Link>
        </div>
      </div>
    </div>
  );
}
