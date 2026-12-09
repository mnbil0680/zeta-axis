"use client";

import { useEffect, useRef, useState } from "react";
import { Menu, Search } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { CartButton } from "./CartButton";
import { MobileNavigation, MOBILE_NAV_ID } from "./MobileNavigation";
import { NavigationLinks } from "./NavigationLinks";
import { SearchBar } from "./SearchBar";
import { UserMenu } from "./UserMenu";
import { WishlistButton } from "./WishlistButton";
import { actionButtonClass, cn } from "./utils";

const SEARCH_POPOVER_ID = "nav-search-popover";
const MOBILE_SEARCH_ID = "nav-mobile-search";

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchPopoverRef = useRef<HTMLDivElement>(null);
  const searchButtonRef = useRef<HTMLButtonElement>(null);
  const hamburgerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!searchOpen) return;

    function handlePointerDown(event: PointerEvent) {
      if (!searchPopoverRef.current?.contains(event.target as Node)) {
        setSearchOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setSearchOpen(false);
        searchButtonRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [searchOpen]);

  function openMobileMenu() {
    setMobileSearchOpen(false);
    setSearchOpen(false);
    setMobileOpen(true);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background">
      <div className="mx-auto flex h-16 w-full max-w-[1680px] items-center gap-2 px-4 sm:px-6 xl:gap-4 xl:px-8 2xl:px-14">
        <BrandLogo />

        <NavigationLinks className="hidden shrink-0 lg:flex" />

        <div className="ml-auto flex items-center gap-0.5 sm:gap-1">
          <SearchBar className="nav-search-inline w-[320px] 2xl:w-[355px]" />

          <div ref={searchPopoverRef} className="nav-search-popover relative">
            <button
              ref={searchButtonRef}
              type="button"
              aria-label="Search"
              aria-expanded={searchOpen}
              aria-controls={SEARCH_POPOVER_ID}
              onClick={() => setSearchOpen((value) => !value)}
              className={actionButtonClass}
            >
              <Search className="size-5" aria-hidden />
            </button>
            <div
              id={SEARCH_POPOVER_ID}
              hidden={!searchOpen}
              className="absolute right-0 top-full z-50 mt-2 w-[22rem] rounded-2xl border border-border bg-background p-3 shadow-xl shadow-brand/10"
            >
              <SearchBar autoFocus={searchOpen} onSubmitted={() => setSearchOpen(false)} />
            </div>
          </div>

          <SearchBar className="hidden w-72 md:block lg:hidden" />

          <button
            type="button"
            aria-label={mobileSearchOpen ? "Close search" : "Search"}
            aria-expanded={mobileSearchOpen}
            aria-controls={MOBILE_SEARCH_ID}
            onClick={() => setMobileSearchOpen((value) => !value)}
            className={cn(actionButtonClass, "md:hidden")}
          >
            <Search className="size-5" aria-hidden />
          </button>

          <WishlistButton className="hidden md:grid" />
          <CartButton />
          <UserMenu className="hidden md:grid" />

          <button
            ref={hamburgerRef}
            type="button"
            aria-label="Open menu"
            aria-expanded={mobileOpen}
            aria-controls={MOBILE_NAV_ID}
            onClick={openMobileMenu}
            className={cn(actionButtonClass, "lg:hidden")}
          >
            <Menu className="size-5" aria-hidden />
          </button>
        </div>
      </div>

      <div
        id={MOBILE_SEARCH_ID}
        hidden={!mobileSearchOpen}
        className="border-t border-border px-4 pb-3 pt-3 md:hidden"
      >
        <SearchBar
          autoFocus={mobileSearchOpen}
          onSubmitted={() => setMobileSearchOpen(false)}
        />
      </div>

      <MobileNavigation
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        triggerRef={hamburgerRef}
      />
    </header>
  );
}
