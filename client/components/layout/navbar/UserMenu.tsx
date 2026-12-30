import Link from "next/link";
import { UserRound } from "lucide-react";
import { cn } from "./utils";

export function UserMenu({ className }: { className?: string }) {
  return (
    <Link
      href="/dashboard"
      aria-label="Your account"
      className={cn(
        "grid size-10 place-items-center rounded-full bg-profile text-brand-foreground transition-transform hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:ring-offset-2",
        className,
      )}
    >
      <UserRound className="size-5" aria-hidden />
    </Link>
  );
}
