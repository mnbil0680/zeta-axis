"use client";

import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { buttonStyles } from "@/components/ui/button-styles";

export default function ErrorBoundary({ reset }: { error: Error; reset: () => void }) {
  return (
    <main id="main" className="flex flex-1 items-center justify-center bg-canvas px-4 py-20">
      <div className="text-center">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-danger-bg text-danger">
          <AlertTriangle className="size-8" aria-hidden />
        </span>
        <h1 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">
          Something went wrong
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted">
          We could not load this page right now. Please try again — if it keeps happening, contact
          support.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
          <button type="button" onClick={reset} className={buttonStyles("primary", "md")}>
            Try again
          </button>
          <Link href="/" className={buttonStyles("secondary", "md")}>
            Back to home
          </Link>
        </div>
      </div>
    </main>
  );
}
