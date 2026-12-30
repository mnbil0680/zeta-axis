import Image from "next/image";
import {
  BookOpen,
  Coffee,
  Package,
  Shirt,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Tag,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

const categoryIcons: Record<string, LucideIcon> = {
  apparel: Shirt,
  accessories: Tag,
  drinkware: Coffee,
  bags: ShoppingBag,
  tech: Smartphone,
  home: Sparkles,
  office: BookOpen,
  limited: Sparkles,
};

const gradients = [
  "from-[#efe7fd] via-[#f6f1ff] to-[#e4ecff]",
  "from-[#f3ecff] via-[#fbf7ff] to-[#eae2fb]",
  "from-[#e8eefc] via-[#f5f8ff] to-[#efe7fd]",
  "from-[#f7f0fb] via-[#fdfaff] to-[#e9e4ff]",
];

function hashIndex(value: string, length: number) {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) >>> 0;
  }
  return hash % length;
}

/**
 * Renders a product image. Local paths are rendered directly; bare Drive file
 * IDs are routed through the media proxy described in docs/04 §8.
 */
export function ProductImage({
  src,
  alt,
  sizes,
  priority = false,
  categoryId = "apparel",
  name = "",
  className,
  imageClassName,
}: {
  src?: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  categoryId?: string;
  name?: string;
  className?: string;
  imageClassName?: string;
}) {
  const Icon = categoryIcons[categoryId] ?? Package;

  if (!src) {
    const gradient = gradients[hashIndex(name || alt, gradients.length)];
    return (
      <div
        role="img"
        aria-label={alt}
        className={cn(
          "relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br",
          gradient,
          className,
        )}
      >
        <span
          aria-hidden
          className="absolute -right-6 -top-6 size-24 rounded-full bg-white/50 blur-xl"
        />
        <span
          aria-hidden
          className="absolute -bottom-8 -left-4 size-28 rounded-full bg-brand/10 blur-2xl"
        />
        <Icon className="relative size-12 text-brand/45" aria-hidden />
        <span className="absolute bottom-2 right-2 text-[9px] font-bold uppercase tracking-[0.2em] text-brand/35">
          ZetaAxis
        </span>
      </div>
    );
  }

  const resolved = src.startsWith("/") ? src : `/api/media/${src}`;

  return (
    <div className={cn("relative h-full w-full overflow-hidden", className)}>
      <Image
        src={resolved}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        className={cn("object-cover", imageClassName)}
      />
    </div>
  );
}
