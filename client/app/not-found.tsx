import Link from "next/link";
import { Compass, Home } from "lucide-react";
import { buttonStyles } from "@/components/ui/button-styles";

export default function NotFound() {
  return (
    <main id="main" className="flex flex-1 items-center justify-center bg-canvas px-4 py-20">
      <div className="text-center">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-brand-soft text-brand">
          <Compass className="size-8" aria-hidden />
        </span>
        <p className="mt-5 text-xs font-semibold uppercase tracking-[0.2em] text-brand">404</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
          This page has left the studio
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted">
          The page you are looking for does not exist, or the link has changed. Let us get you back
          on track.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
          <Link href="/" className={buttonStyles("primary", "md")}>
            <Home className="size-4" aria-hidden />
            Back to home
          </Link>
          <Link href="/store" className={buttonStyles("secondary", "md")}>
            Browse the store
          </Link>
        </div>
      </div>
    </main>
  );
}
