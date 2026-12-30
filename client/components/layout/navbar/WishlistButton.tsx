import Link from "next/link";
import { Heart } from "lucide-react";
import { actionButtonClass, cn } from "./utils";

export function WishlistButton({ className }: { className?: string }) {
  return (
    <Link href="/favorites" aria-label="Wishlist" className={cn(actionButtonClass, className)}>
      <Heart className="size-5" aria-hidden />
    </Link>
  );
}
