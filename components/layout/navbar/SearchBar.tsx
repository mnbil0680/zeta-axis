"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useEffect, useRef } from "react";
import { Search } from "lucide-react";
import { cn } from "./utils";

type SearchBarProps = {
  className?: string;
  autoFocus?: boolean;
  onSubmitted?: () => void;
};

export function SearchBar({ className, autoFocus = false, onSubmitted }: SearchBarProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus();
  }, [autoFocus]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = new FormData(event.currentTarget).get("q");
    const query = typeof value === "string" ? value.trim() : "";
    router.push(query ? `/search?q=${encodeURIComponent(query)}` : "/search");
    onSubmitted?.();
  }

  return (
    <form role="search" onSubmit={handleSubmit} className={cn("relative", className)}>
      <Search
        className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted"
        aria-hidden
      />
      <input
        ref={inputRef}
        type="search"
        name="q"
        placeholder="Search products, shops, or services..."
        aria-label="Search products, shops, or services"
        className="h-10 w-full rounded-full border border-border bg-surface pl-10 pr-11 text-sm text-foreground outline-none transition placeholder:text-muted focus:border-brand/40 focus:ring-2 focus:ring-brand/15"
      />
      <button
        type="submit"
        aria-label="Search"
        className="absolute right-1.5 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-full text-muted transition-colors hover:bg-brand-soft hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
      >
        <Search className="size-3.5" aria-hidden />
      </button>
    </form>
  );
}
